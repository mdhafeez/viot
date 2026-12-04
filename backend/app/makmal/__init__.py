"""MakmalIoT layer on top of Velxio.

Adds three things the upstream OSS image does not have:

* an optional AI tutor that talks to any OpenAI-compatible endpoint
  (Ollama, vLLM, llama.cpp server, ...) — off unless AI_TUTOR_ENABLED=true;
* an MQTT hub that subscribes to a local broker so the dashboard can chart
  what simulated ESP32 boards publish;
* a small config endpoint the frontend reads to decide what to show.

Everything lives in this package plus one router (app/api/routes/makmal.py)
so upstream Velxio files stay untouched and merges from upstream stay easy.
"""
