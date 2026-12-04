"""MQTT hub: subscribes to the local broker and keeps recent messages.

The dashboard reads from here (REST snapshot + Server-Sent Events stream),
and the guided labs ask it whether a board has published yet. paho-mqtt runs
its network loop in its own thread; readers poll the ring buffer by sequence
number, so no asyncio/thread hand-off is needed beyond a lock.
"""

from __future__ import annotations

import logging
import threading
import time
from collections import deque
from dataclasses import asdict, dataclass

from app.makmal.settings import MakmalSettings

logger = logging.getLogger(__name__)

try:  # paho is optional: without it the IoT cloud lab is simply off.
    import paho.mqtt.client as mqtt  # type: ignore[import-not-found]
except ImportError:  # pragma: no cover - exercised only without the dependency
    mqtt = None  # type: ignore[assignment]


@dataclass
class MqttMessage:
    seq: int
    ts: float
    topic: str
    payload: str

    def to_dict(self) -> dict:
        return asdict(self)


class MqttHub:
    def __init__(self, settings: MakmalSettings) -> None:
        self.settings = settings
        self._lock = threading.Lock()
        self._messages: deque[MqttMessage] = deque(maxlen=max(10, settings.MQTT_HISTORY_SIZE))
        self._seq = 0
        self._client = None
        self.connected = False
        self.last_error: str | None = None

    # ── lifecycle ────────────────────────────────────────────────────────
    @property
    def available(self) -> bool:
        return mqtt is not None and self.settings.MQTT_ENABLED

    def start(self) -> None:
        if not self.available or self._client is not None:
            return
        client = mqtt.Client(
            mqtt.CallbackAPIVersion.VERSION2,
            client_id=f"makmal-hub-{int(time.time())}",
        )
        client.on_connect = self._on_connect
        client.on_disconnect = self._on_disconnect
        client.on_message = self._on_message
        client.reconnect_delay_set(min_delay=1, max_delay=30)
        try:
            # connect_async + loop_start retries in the background, so a broker
            # that starts after the backend is picked up without a restart.
            client.connect_async(self.settings.MQTT_HOST, self.settings.MQTT_PORT, keepalive=30)
            client.loop_start()
            self._client = client
            logger.info("MakmalIoT MQTT hub connecting to %s:%s", self.settings.MQTT_HOST, self.settings.MQTT_PORT)
        except Exception as exc:  # noqa: BLE001 - never let MQTT stop the API
            self.last_error = str(exc)
            logger.warning("MakmalIoT MQTT hub could not start: %s", exc)

    def stop(self) -> None:
        if self._client is not None:
            try:
                self._client.loop_stop()
                self._client.disconnect()
            except Exception:  # noqa: BLE001
                pass
            self._client = None
            self.connected = False

    # ── paho callbacks (run on paho's thread) ───────────────────────────
    def _on_connect(self, client, _userdata, _flags, reason_code, _props=None) -> None:
        if getattr(reason_code, "is_failure", False):
            self.connected = False
            self.last_error = str(reason_code)
            return
        self.connected = True
        self.last_error = None
        client.subscribe(self.settings.MQTT_TOPIC_FILTER)

    def _on_disconnect(self, _client, _userdata, _flags, reason_code, _props=None) -> None:
        self.connected = False
        self.last_error = str(reason_code)

    def _on_message(self, _client, _userdata, msg) -> None:
        try:
            payload = msg.payload.decode("utf-8", errors="replace")
        except Exception:  # noqa: BLE001
            payload = repr(msg.payload)
        self.record(msg.topic, payload[:2_000])

    # ── data access ──────────────────────────────────────────────────────
    def record(self, topic: str, payload: str, ts: float | None = None) -> MqttMessage:
        with self._lock:
            self._seq += 1
            m = MqttMessage(seq=self._seq, ts=ts if ts is not None else time.time(), topic=topic, payload=payload)
            self._messages.append(m)
            return m

    def since(self, seq: int = 0, topic_prefix: str = "", limit: int = 500) -> list[MqttMessage]:
        with self._lock:
            out = [m for m in self._messages if m.seq > seq and m.topic.startswith(topic_prefix)]
        return out[-limit:]

    def latest_seq(self) -> int:
        with self._lock:
            return self._seq

    def topics(self) -> list[dict]:
        """One entry per topic: last payload, time and message count."""
        summary: dict[str, dict] = {}
        with self._lock:
            for m in self._messages:
                entry = summary.setdefault(m.topic, {"topic": m.topic, "count": 0})
                entry["count"] += 1
                entry["last_payload"] = m.payload
                entry["last_ts"] = m.ts
        return sorted(summary.values(), key=lambda e: e["topic"])

    def publish(self, topic: str, payload: str, retain: bool = False) -> bool:
        if self._client is None or not self.connected:
            return False
        info = self._client.publish(topic, payload, qos=0, retain=retain)
        return info.rc == 0

    def status(self) -> dict:
        return {
            "enabled": self.available,
            "connected": self.connected,
            "broker": f"{self.settings.MQTT_HOST}:{self.settings.MQTT_PORT}",
            "topic_filter": self.settings.MQTT_TOPIC_FILTER,
            "broker_address_for_boards": self.settings.MQTT_BROKER_ADDRESS_FOR_BOARDS,
            "last_error": self.last_error,
        }
