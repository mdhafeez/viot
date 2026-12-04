"""MakmalIoT settings, read from environment variables (or backend/.env).

Kept separate from app.core.config so the upstream Settings class stays
untouched (the velxio-prod overlay replaces that file at build time).
"""

from pydantic_settings import BaseSettings


class MakmalSettings(BaseSettings):
    # ── Interface ────────────────────────────────────────────────────────
    # Locale the SPA switches a first-time visitor to. "ms" = Bahasa Melayu.
    MAKMAL_DEFAULT_LOCALE: str = "ms"

    # ── Optional AI tutor ────────────────────────────────────────────────
    # Off by default: the platform runs fully without a GPU or an LLM.
    AI_TUTOR_ENABLED: bool = False
    # Any OpenAI-compatible endpoint. Ollama: http://<host>:11434/v1
    LLM_BASE_URL: str = "http://127.0.0.1:11434/v1"
    LLM_MODEL: str = "tutor-iot"
    # Ollama ignores the key but the OpenAI wire format expects one.
    LLM_API_KEY: str = "ollama"
    LLM_TIMEOUT_SECONDS: float = 120.0
    LLM_TEMPERATURE: float = 0.3
    LLM_MAX_TOKENS: int = 800
    # Highest hint level any lab may unlock (1 = hint, 2 = clue,
    # 3 = small worked example). Trainers lower this to keep the tutor strict.
    TUTOR_MAX_HINT_LEVEL: int = 3
    # Requests per client IP per minute, to protect a shared GPU.
    TUTOR_RATE_LIMIT_PER_MINUTE: int = 20

    # ── IoT cloud lab (MQTT) ─────────────────────────────────────────────
    MQTT_ENABLED: bool = True
    # The broker runs in the same network namespace as this container (see
    # docker-compose.sirkitlab.yml), so loopback reaches it. Simulated ESP32
    # boards reach the same broker at 192.168.4.2 (the QEMU slirp host alias).
    MQTT_HOST: str = "127.0.0.1"
    MQTT_PORT: int = 1883
    MQTT_TOPIC_FILTER: str = "makmal/#"
    # Address the labs tell learners to put in their sketch.
    MQTT_BROKER_ADDRESS_FOR_BOARDS: str = "192.168.4.2"
    MQTT_HISTORY_SIZE: int = 2000

    model_config = {
        "env_file": ".env",
        "env_file_encoding": "utf-8",
        "extra": "ignore",
    }


makmal_settings = MakmalSettings()
