"""Tests for the MakmalIoT layer: config, optional AI tutor, MQTT hub."""

import asyncio
import json

import httpx
import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.api.routes import makmal as makmal_routes
from app.makmal.mqtt_hub import MqttHub
from app.makmal.settings import MakmalSettings
from app.makmal.tutor import (
    RateLimiter,
    TutorRequest,
    build_messages,
    effective_hint_level,
    stream_reply,
)


@pytest.fixture
def client(monkeypatch):
    settings = MakmalSettings(AI_TUTOR_ENABLED=False, MQTT_ENABLED=False)
    monkeypatch.setattr(makmal_routes, "makmal_settings", settings)
    monkeypatch.setattr(makmal_routes, "hub", MqttHub(settings))
    monkeypatch.setattr(makmal_routes, "limiter", RateLimiter())
    app = FastAPI()
    app.include_router(makmal_routes.router, prefix="/api/makmal")
    return TestClient(app), settings


# ── config ───────────────────────────────────────────────────────────────
def test_config_hides_llm_details(client):
    tc, _ = client
    body = tc.get("/api/makmal/config").json()
    assert body["default_locale"] == "ms"
    assert body["ai_tutor"]["enabled"] is False
    assert "LLM_BASE_URL" not in json.dumps(body)
    assert "11434" not in json.dumps(body)


# ── tutor: optional ──────────────────────────────────────────────────────
def test_tutor_returns_404_when_disabled(client):
    tc, _ = client
    r = tc.post("/api/makmal/tutor", json={"question": "Kenapa LED tidak menyala?"})
    assert r.status_code == 404


def test_tutor_streams_when_enabled(client, monkeypatch):
    tc, settings = client
    settings.AI_TUTOR_ENABLED = True

    async def fake_stream(req, s):
        yield "Semak "
        yield "pinMode."

    monkeypatch.setattr(makmal_routes, "stream_reply", fake_stream)
    r = tc.post("/api/makmal/tutor", json={"question": "LED saya tidak menyala", "hint_level": 3, "lab_max_hint_level": 2})
    assert r.status_code == 200
    assert r.text == "Semak pinMode."
    assert r.headers["x-makmal-hint-level"] == "2"


def test_tutor_rate_limit(client, monkeypatch):
    tc, settings = client
    settings.AI_TUTOR_ENABLED = True
    settings.TUTOR_RATE_LIMIT_PER_MINUTE = 2

    async def fake_stream(req, s):
        yield "ok"

    monkeypatch.setattr(makmal_routes, "stream_reply", fake_stream)
    codes = [tc.post("/api/makmal/tutor", json={"question": "q"}).status_code for _ in range(3)]
    assert codes == [200, 200, 429]


def test_hint_level_takes_lowest_cap():
    s = MakmalSettings(TUTOR_MAX_HINT_LEVEL=2)
    assert effective_hint_level(TutorRequest(question="q", hint_level=3, lab_max_hint_level=3), s) == 2
    assert effective_hint_level(TutorRequest(question="q", hint_level=3, lab_max_hint_level=1), s) == 1
    assert effective_hint_level(TutorRequest(question="q", hint_level=1, lab_max_hint_level=3), s) == 1


def test_prompt_is_malay_and_carries_context():
    s = MakmalSettings()
    req = TutorRequest(
        question="LED tidak menyala",
        locale="ms",
        hint_level=2,
        lab_title="LED Berkelip",
        step_title="Tulis kod",
        code="void setup() {\n  pinMode(13, INPUT);\n}",
        serial_tail="x" * 10_000,
        history=[{"role": "user", "content": "hai"}, {"role": "assistant", "content": "Hai!"}],
    )
    msgs = build_messages(req, s)
    assert msgs[0]["role"] == "system"
    assert "Bahasa Melayu Malaysia" in msgs[0]["content"]
    assert "Jangan beri kod lengkap" in msgs[0]["content"]
    ctx = msgs[1]["content"]
    assert "Tahap 2" in ctx
    assert "  2|   pinMode(13, INPUT);" in ctx
    assert len(ctx) < 6_000  # serial tail was trimmed
    assert msgs[-1] == {"role": "user", "content": "LED tidak menyala"}
    assert msgs[2]["content"] == "hai"


def test_prompt_english():
    msgs = build_messages(TutorRequest(question="Why?", locale="en"), MakmalSettings())
    assert "Reply in clear English" in msgs[0]["content"]
    assert "Level 1" in msgs[1]["content"]


def test_stream_reply_parses_openai_sse():
    chunks = [
        {"choices": [{"delta": {"role": "assistant"}}]},
        {"choices": [{"delta": {"content": "Cuba "}}]},
        {"choices": [{"delta": {"content": "semak pin 13."}}]},
    ]
    body = "".join(f"data: {json.dumps(c)}\n\n" for c in chunks) + "data: [DONE]\n\n"
    seen = {}

    def handler(request: httpx.Request) -> httpx.Response:
        seen["url"] = str(request.url)
        seen["json"] = json.loads(request.content)
        return httpx.Response(200, text=body, headers={"content-type": "text/event-stream"})

    s = MakmalSettings(LLM_BASE_URL="http://llm.local:11434/v1/", LLM_MODEL="tutor-iot")

    async def run():
        async with httpx.AsyncClient(transport=httpx.MockTransport(handler)) as c:
            return [x async for x in stream_reply(TutorRequest(question="q"), s, client=c)]

    out = asyncio.run(run())
    assert "".join(out) == "Cuba semak pin 13."
    assert seen["url"] == "http://llm.local:11434/v1/chat/completions"
    assert seen["json"]["model"] == "tutor-iot"
    assert seen["json"]["stream"] is True


def test_stream_reply_reports_unreachable_llm_in_malay():
    def handler(request):
        raise httpx.ConnectError("refused", request=request)

    async def run():
        async with httpx.AsyncClient(transport=httpx.MockTransport(handler)) as c:
            return "".join([x async for x in stream_reply(TutorRequest(question="q"), MakmalSettings(), client=c)])

    assert "tidak dapat dihubungi" in asyncio.run(run())


def test_rate_limiter_window():
    rl = RateLimiter()
    assert rl.allow("a", 1, now=0.0)
    assert not rl.allow("a", 1, now=30.0)
    assert rl.allow("a", 1, now=61.0)
    assert rl.allow("b", 1, now=30.0)


# ── MQTT hub ─────────────────────────────────────────────────────────────
def test_hub_records_and_filters():
    hub = MqttHub(MakmalSettings(MQTT_ENABLED=False, MQTT_HISTORY_SIZE=10))
    hub.record("makmal/abc/suhu", "28.5", ts=1.0)
    hub.record("makmal/abc/suhu", "29.0", ts=2.0)
    hub.record("makmal/xyz/lembapan", "60", ts=3.0)
    assert [m.payload for m in hub.since(0, "makmal/abc/")] == ["28.5", "29.0"]
    assert [m.payload for m in hub.since(2)] == ["60"]
    topics = {t["topic"]: t for t in hub.topics()}
    assert topics["makmal/abc/suhu"]["count"] == 2
    assert topics["makmal/abc/suhu"]["last_payload"] == "29.0"


def test_mqtt_messages_endpoint(client):
    tc, _ = client
    makmal_routes.hub.record("makmal/lab3/suhu", "27")
    body = tc.get("/api/makmal/mqtt/messages", params={"since": 0}).json()
    assert body["messages"][0]["topic"] == "makmal/lab3/suhu"
    assert body["latest_seq"] == 1


def test_publish_validates_topic_and_needs_broker(client):
    tc, _ = client
    assert tc.post("/api/makmal/mqtt/publish", json={"topic": "other/x", "payload": "1"}).status_code == 400
    assert tc.post("/api/makmal/mqtt/publish", json={"topic": "makmal/lab3/led", "payload": "1"}).status_code == 503
