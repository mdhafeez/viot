"""MakmalIoT API: config, optional AI tutor, and the IoT cloud lab (MQTT).

Mounted at /api/makmal by app.main. Every endpoint works when the AI tutor
is switched off; only /tutor answers 404 then.
"""

from __future__ import annotations

import asyncio
import json
import re

from fastapi import APIRouter, HTTPException, Query, Request
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from app.core.hooks import register_lifespan_startup
from app.makmal.mqtt_hub import MqttHub
from app.makmal.settings import makmal_settings
from app.makmal.tutor import RateLimiter, TutorRequest, effective_hint_level, stream_reply

router = APIRouter()

hub = MqttHub(makmal_settings)
limiter = RateLimiter()


async def _start_hub() -> None:
    hub.start()


register_lifespan_startup(_start_hub)


# ── config ───────────────────────────────────────────────────────────────
@router.get("/config")
def get_config() -> dict:
    """What the frontend should show. Never exposes the LLM address or key."""
    s = makmal_settings
    return {
        "default_locale": s.MAKMAL_DEFAULT_LOCALE,
        "ai_tutor": {
            "enabled": s.AI_TUTOR_ENABLED,
            "max_hint_level": max(1, min(3, s.TUTOR_MAX_HINT_LEVEL)),
        },
        "mqtt": hub.status(),
    }


# ── optional AI tutor ─────────────────────────────────────────────────────
@router.post("/tutor")
async def tutor(req: TutorRequest, request: Request) -> StreamingResponse:
    s = makmal_settings
    if not s.AI_TUTOR_ENABLED:
        raise HTTPException(status_code=404, detail="AI tutor is disabled (AI_TUTOR_ENABLED=false)")
    client_ip = request.headers.get("x-real-ip") or (request.client.host if request.client else "unknown")
    if not limiter.allow(client_ip, s.TUTOR_RATE_LIMIT_PER_MINUTE):
        raise HTTPException(status_code=429, detail="Too many tutor requests, please wait a minute")

    level = effective_hint_level(req, s)
    return StreamingResponse(
        stream_reply(req, s),
        media_type="text/plain; charset=utf-8",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",  # tell nginx not to buffer the stream
            "X-Makmal-Hint-Level": str(level),
        },
    )


# ── IoT cloud lab (MQTT) ─────────────────────────────────────────────────
TOPIC_RE = re.compile(r"^makmal/[A-Za-z0-9_\-/]{1,120}$")


class PublishRequest(BaseModel):
    topic: str = Field(max_length=128)
    payload: str = Field(max_length=1_000)
    retain: bool = False


@router.get("/mqtt/status")
def mqtt_status() -> dict:
    return hub.status()


@router.get("/mqtt/topics")
def mqtt_topics() -> dict:
    return {"topics": hub.topics(), "latest_seq": hub.latest_seq()}


@router.get("/mqtt/messages")
def mqtt_messages(
    since: int = Query(0, ge=0),
    prefix: str = Query("makmal/", max_length=128),
    limit: int = Query(500, ge=1, le=2000),
) -> dict:
    msgs = hub.since(since, prefix, limit)
    return {"messages": [m.to_dict() for m in msgs], "latest_seq": hub.latest_seq()}


@router.get("/mqtt/stream")
async def mqtt_stream(
    request: Request,
    since: int = Query(0, ge=0),
    prefix: str = Query("makmal/", max_length=128),
) -> StreamingResponse:
    """Server-Sent Events: one `data:` line per MQTT message."""

    async def events():
        seq = since
        idle = 0
        while True:
            if await request.is_disconnected():
                break
            msgs = hub.since(seq, prefix)
            if msgs:
                idle = 0
                for m in msgs:
                    seq = m.seq
                    yield f"data: {json.dumps(m.to_dict())}\n\n"
            else:
                idle += 1
                if idle % 30 == 0:  # ~15 s keep-alive comment for proxies
                    yield ": keep-alive\n\n"
            await asyncio.sleep(0.5)

    return StreamingResponse(
        events(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )


@router.post("/mqtt/publish")
def mqtt_publish(req: PublishRequest) -> dict:
    """Let the dashboard send a command to a board (e.g. makmal/<id>/led)."""
    if not TOPIC_RE.match(req.topic):
        raise HTTPException(status_code=400, detail="Topic must start with makmal/ and use letters, digits, _ - /")
    if not hub.publish(req.topic, req.payload, req.retain):
        raise HTTPException(status_code=503, detail="MQTT broker not connected")
    return {"ok": True}
