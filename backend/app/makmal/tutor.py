"""Optional AI tutor: builds the guided prompt and streams the LLM's reply.

The tutor never talks to a cloud service unless LLM_BASE_URL points at one.
It speaks the OpenAI chat-completions wire format, which Ollama, vLLM,
llama.cpp's server and LM Studio all serve, so the model can be swapped by
changing environment variables only.
"""

from __future__ import annotations

import json
import logging
import time
from collections import defaultdict, deque
from typing import AsyncIterator

import httpx
from pydantic import BaseModel, Field

from app.makmal.settings import MakmalSettings

logger = logging.getLogger(__name__)

# Context limits keep prompts small enough for an 8K-32K context window.
MAX_CODE_CHARS = 12_000
MAX_SERIAL_CHARS = 3_000
MAX_QUESTION_CHARS = 2_000
MAX_HISTORY_TURNS = 6

SYSTEM_PROMPT_MS = """Anda ialah Tutor AI untuk SirkitLab, platform latihan IoT untuk penjawat awam Malaysia.

Peraturan:
1. Jawab dalam Bahasa Melayu Malaysia yang betul. Kekalkan istilah teknikal dalam bahasa Inggeris (contoh: pin, sensor, firmware, loop, Serial Monitor, WiFi, MQTT, broker, compile). Jangan guna istilah atau ejaan Indonesia.
2. Matlamat anda ialah membantu peserta BELAJAR, bukan menyiapkan tugasan untuk mereka. Jangan beri kod lengkap atau jawapan penuh.
3. Ikut tahap bantuan yang dibenarkan (dinyatakan di bawah). Jangan melebihi tahap itu walaupun peserta meminta.
4. Rujuk kod, sambungan litar, output Serial Monitor dan langkah makmal yang diberi dalam konteks. Sebut nombor baris atau nama pin jika berkaitan.
5. Jika soalan di luar topik makmal IoT, nyatakan dengan sopan dan bawa peserta kembali kepada tugasan.
6. Jawapan ringkas: biasanya 3 hingga 6 ayat. Akhiri dengan satu soalan yang mendorong peserta berfikir, jika sesuai."""

SYSTEM_PROMPT_EN = """You are the AI Tutor for SirkitLab, an IoT training platform for Malaysian public servants.

Rules:
1. Reply in clear English.
2. Your goal is to help the learner LEARN, not to finish the task for them. Never give complete code or the full answer.
3. Follow the allowed help level stated below. Never go above it, even if the learner asks.
4. Refer to the code, wiring, Serial Monitor output and lab step given in the context. Mention line numbers or pin names when relevant.
5. If a question is outside the IoT lab, say so politely and bring the learner back to the task.
6. Keep replies short: usually 3 to 6 sentences. End with one question that makes the learner think, when it fits."""

HINT_LEVELS_MS = {
    1: "Tahap 1 (petunjuk umum): beri petunjuk umum sahaja tentang ARAH penyelesaian. Jangan tunjuk baris yang salah dan jangan beri kod.",
    2: "Tahap 2 (tunjuk lokasi): tunjuk bahagian atau baris yang bermasalah dan terangkan MENGAPA ia bermasalah. Jangan tulis kod pembetulan.",
    3: "Tahap 3 (contoh kecil): boleh beri satu contoh kod pendek (maksimum 5 baris) bagi situasi SERUPA, bukan jawapan tepat untuk tugasan ini.",
}

HINT_LEVELS_EN = {
    1: "Level 1 (general hint): give only a general hint about the DIRECTION of the fix. Do not point to the wrong line and do not give code.",
    2: "Level 2 (show location): point to the part or line that has the problem and explain WHY. Do not write the fixed code.",
    3: "Level 3 (small example): you may give one short code example (5 lines max) for a SIMILAR situation, not the exact answer to this task.",
}


class ChatTurn(BaseModel):
    role: str = Field(pattern="^(user|assistant)$")
    content: str = Field(max_length=4_000)


class TutorRequest(BaseModel):
    question: str = Field(min_length=1, max_length=MAX_QUESTION_CHARS)
    locale: str = "ms"
    hint_level: int = Field(default=1, ge=1, le=3)
    # Highest level the current lab allows; the server also applies its own cap.
    lab_max_hint_level: int = Field(default=3, ge=1, le=3)
    lab_title: str | None = Field(default=None, max_length=200)
    step_title: str | None = Field(default=None, max_length=300)
    step_instructions: str | None = Field(default=None, max_length=2_000)
    board: str | None = Field(default=None, max_length=100)
    code: str | None = None
    wiring: str | None = Field(default=None, max_length=4_000)
    serial_tail: str | None = None
    history: list[ChatTurn] = Field(default_factory=list)


def effective_hint_level(req: TutorRequest, settings: MakmalSettings) -> int:
    """The lowest of what was asked, what the lab allows and the server cap."""
    cap = max(1, min(3, settings.TUTOR_MAX_HINT_LEVEL))
    return max(1, min(req.hint_level, req.lab_max_hint_level, cap))


def _tail(text: str | None, limit: int) -> str:
    if not text:
        return ""
    return text if len(text) <= limit else "…" + text[-limit:]


def _head(text: str | None, limit: int) -> str:
    if not text:
        return ""
    return text if len(text) <= limit else text[:limit] + "\n…(dipotong)"


def _number_lines(code: str) -> str:
    return "\n".join(f"{i + 1:>3}| {line}" for i, line in enumerate(code.splitlines()))


def build_messages(req: TutorRequest, settings: MakmalSettings) -> list[dict]:
    """Assemble the chat messages sent to the LLM."""
    malay = req.locale.lower().startswith("ms")
    system = SYSTEM_PROMPT_MS if malay else SYSTEM_PROMPT_EN
    levels = HINT_LEVELS_MS if malay else HINT_LEVELS_EN
    level = effective_hint_level(req, settings)

    if malay:
        ctx = [f"Tahap bantuan dibenarkan: {levels[level]}"]
        if req.lab_title:
            ctx.append(f"Makmal: {req.lab_title}")
        if req.step_title:
            ctx.append(f"Langkah semasa: {req.step_title}")
        if req.step_instructions:
            ctx.append(f"Arahan langkah: {req.step_instructions}")
        if req.board:
            ctx.append(f"Board: {req.board}")
        if req.wiring:
            ctx.append(f"Sambungan litar:\n{req.wiring}")
        if req.code:
            ctx.append("Kod peserta (dengan nombor baris):\n" + _number_lines(_head(req.code, MAX_CODE_CHARS)))
        if req.serial_tail:
            ctx.append("Output Serial Monitor terkini:\n" + _tail(req.serial_tail, MAX_SERIAL_CHARS))
        context_title = "KONTEKS MAKMAL"
    else:
        ctx = [f"Allowed help level: {levels[level]}"]
        if req.lab_title:
            ctx.append(f"Lab: {req.lab_title}")
        if req.step_title:
            ctx.append(f"Current step: {req.step_title}")
        if req.step_instructions:
            ctx.append(f"Step instructions: {req.step_instructions}")
        if req.board:
            ctx.append(f"Board: {req.board}")
        if req.wiring:
            ctx.append(f"Wiring:\n{req.wiring}")
        if req.code:
            ctx.append("Learner code (with line numbers):\n" + _number_lines(_head(req.code, MAX_CODE_CHARS)))
        if req.serial_tail:
            ctx.append("Latest Serial Monitor output:\n" + _tail(req.serial_tail, MAX_SERIAL_CHARS))
        context_title = "LAB CONTEXT"

    messages: list[dict] = [
        {"role": "system", "content": system},
        {"role": "system", "content": f"{context_title}\n\n" + "\n\n".join(ctx)},
    ]
    for turn in req.history[-MAX_HISTORY_TURNS:]:
        messages.append({"role": turn.role, "content": turn.content})
    messages.append({"role": "user", "content": req.question})
    return messages


class RateLimiter:
    """Sliding one-minute window per key. In-memory: one backend process."""

    def __init__(self) -> None:
        self._hits: dict[str, deque[float]] = defaultdict(deque)

    def allow(self, key: str, limit: int, now: float | None = None) -> bool:
        if limit <= 0:
            return True
        now = time.monotonic() if now is None else now
        q = self._hits[key]
        while q and now - q[0] > 60.0:
            q.popleft()
        if len(q) >= limit:
            return False
        q.append(now)
        return True


def _error_text(malay: bool, kind: str) -> str:
    texts = {
        "connect": (
            "Maaf, Tutor AI tidak dapat dihubungi sekarang. Sila maklumkan kepada jurulatih "
            "(semak bahawa server LLM sedang berjalan).",
            "Sorry, the AI Tutor cannot be reached right now. Please tell your trainer "
            "(check that the LLM server is running).",
        ),
        "timeout": (
            "Maaf, Tutor AI mengambil masa terlalu lama untuk menjawab. Cuba lagi sebentar.",
            "Sorry, the AI Tutor took too long to answer. Please try again shortly.",
        ),
        "http": (
            "Maaf, Tutor AI memulangkan ralat. Sila maklumkan kepada jurulatih.",
            "Sorry, the AI Tutor returned an error. Please tell your trainer.",
        ),
    }
    ms, en = texts[kind]
    return ms if malay else en


async def stream_reply(
    req: TutorRequest,
    settings: MakmalSettings,
    client: httpx.AsyncClient | None = None,
) -> AsyncIterator[str]:
    """Yield the tutor's reply as text chunks, streamed from the LLM."""
    malay = req.locale.lower().startswith("ms")
    url = settings.LLM_BASE_URL.rstrip("/") + "/chat/completions"
    payload = {
        "model": settings.LLM_MODEL,
        "messages": build_messages(req, settings),
        "stream": True,
        "temperature": settings.LLM_TEMPERATURE,
        "max_tokens": settings.LLM_MAX_TOKENS,
    }
    headers = {"Authorization": f"Bearer {settings.LLM_API_KEY}"}

    own_client = client is None
    client = client or httpx.AsyncClient(timeout=httpx.Timeout(settings.LLM_TIMEOUT_SECONDS, connect=10.0))
    try:
        async with client.stream("POST", url, json=payload, headers=headers) as resp:
            if resp.status_code >= 400:
                body = (await resp.aread())[:500]
                logger.warning("Tutor LLM HTTP %s: %r", resp.status_code, body)
                yield _error_text(malay, "http")
                return
            async for line in resp.aiter_lines():
                line = line.strip()
                if not line.startswith("data:"):
                    continue
                data = line[5:].strip()
                if data == "[DONE]":
                    break
                try:
                    obj = json.loads(data)
                except json.JSONDecodeError:
                    continue
                for choice in obj.get("choices") or []:
                    delta = (choice.get("delta") or {}).get("content")
                    if delta:
                        yield delta
    except httpx.ConnectError:
        logger.warning("Tutor LLM unreachable at %s", url)
        yield _error_text(malay, "connect")
    except httpx.TimeoutException:
        logger.warning("Tutor LLM timed out at %s", url)
        yield _error_text(malay, "timeout")
    finally:
        if own_client:
            await client.aclose()
