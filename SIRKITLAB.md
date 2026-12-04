# SirkitLab

SirkitLab is a self-hosted IoT learning platform in Bahasa Melayu, built on
[Velxio](https://github.com/davidmonterocrespo24/velxio). It adds four things
to the Velxio simulator:

| Feature | What learners get | Where the code lives |
| --- | --- | --- |
| Bahasa Melayu interface | Editor menus, toolbar, canvas, Serial Monitor and labs in Malay, with technical terms kept in English | `frontend/src/i18n/locales/ms/` |
| Guided labs with auto-check | A lab panel beside the simulator; each step ticks itself off when the wiring, code or Serial output is right | `frontend/src/makmal/` (labs in `labs.ts`) |
| IoT cloud lab | A built-in MQTT broker and a live dashboard at `/ms/makmal/dashboard` | `backend/app/makmal/mqtt_hub.py`, `MakmalDashboardPage.tsx` |
| AI tutor (optional) | Hints in Malay from a local LLM, in three help levels; never the full answer | `backend/app/makmal/tutor.py`, `TutorChat.tsx` |

The AI tutor is **off by default**. Without it, the platform needs no GPU and
no LLM, and the tutor tab does not appear.

---

## 1. Run it

Requirements: a Linux server with Docker 23+ and Docker Compose, 4 CPU cores,
8 GB RAM and 30 GB disk. The image includes the ESP32 toolchain, so the first
build downloads several GB.

```bash
git clone https://github.com/mdhafeez/viot.git sirkitlab
cd sirkitlab
cp .env.example .env            # edit if needed (see section 3)
docker compose -f docker-compose.sirkitlab.yml up -d --build
```

Open `http://<server-ip>:3080`. First-time visitors land in Bahasa Melayu.
Click the **Makmal** tab on the right edge of the editor to start a lab.

`Dockerfile.sirkitlab` builds on Velxio's published image
(`ghcr.io/davidmonterocrespo24/velxio:master`), which already contains the
QEMU libraries for ESP32 emulation. That is why no Velxio licence key is
needed. If your network blocks `ghcr.io`, pull the image on another machine,
`docker save` it, and `docker load` it on the server.

### Check it is working

```bash
curl http://localhost:3080/api/makmal/config
```

`"mqtt": {"connected": true}` means the broker is up. `"ai_tutor":
{"enabled": false}` is expected until you turn the tutor on.

---

## 2. The guided labs

Ten labs in four modules ship with the platform, following the course
syllabus. Labs are grouped by module in the panel; each step has numbered
instructions, and most have a **Petua** (tip) box for a common mistake.

| Module | Lab | Board | Tutor level |
| --- | --- | --- | --- |
| 1 Asas microcontroller dan litar | M1 LED Berkelip, M2 Butang Tekan, M3 Lampu Isyarat | Arduino Uno | up to 3 |
| 2 Sensor dan data | M4 Sensor Cahaya LDR, M5 Sensor Suhu DHT22, M6 Paparan LCD | Arduino Uno | up to 2 |
| 3 Sambungan dan IoT | M7 ESP32 dan WiFi, M8 ESP32 ke Papan Pemuka, M9 Kawalan Jauh | ESP32 | up to 2 |
| 4 Projek mini | M10 Pemantauan Bilik Server | ESP32 | 1 only |

ESP32 labs join the WiFi network `SirkitLab-WiFi` (an alias of the
simulator's guest network) and the broker at `192.168.4.2:1883`.

Each step has automatic checks:

| Check | Passes when |
| --- | --- |
| `component` | A part (for example `led`, `dht22`) is on the canvas |
| `connected` | Two pins are on the same net (a resistor in series counts; a push button's legs on one side count as joined) |
| `code` | A regular expression matches the code, ignoring comments |
| `serial` | A regular expression matches Serial output since the lab started |
| `mqtt` | A topic matching the pattern has reached the broker |

Progress is saved in the learner's browser. To add or edit a lab, change
`frontend/src/makmal/labs.ts` (each step: `title`, `instructions`, optional
`tip`, `checks`). Never change a published lab's `id`: progress is stored
under it. The unit test `src/__tests__/makmal-checks.test.ts` checks every
pattern, that starter code does not already pass the code checks, and that
model solutions for M1, M2 and M10 pass every check.

---

## 3. Settings

All settings are environment variables (in `.env` or the compose file).

| Variable | Default | Meaning |
| --- | --- | --- |
| `MAKMAL_DEFAULT_LOCALE` | `ms` | Language for first-time visitors (`ms` or `en`) |
| `MAKMAL_PORT` | `3080` | Port the platform is served on |
| `AI_TUTOR_ENABLED` | `false` | Turns the optional AI tutor on |
| `LLM_BASE_URL` | `http://ollama:11434/v1` | Any OpenAI-compatible endpoint |
| `LLM_MODEL` | `tutor-iot` | Model name exactly as `ollama list` shows it |
| `LLM_API_KEY` | `ollama` | Ignored by Ollama; set it for a server that needs one |
| `TUTOR_MAX_HINT_LEVEL` | `3` | Highest help level any lab may unlock (1 to 3) |
| `TUTOR_RATE_LIMIT_PER_MINUTE` | `20` | Questions per learner IP per minute |
| `MQTT_ENABLED` | `true` | Turns the IoT cloud lab (hub + dashboard) on |

---

## 4. Optional: the AI tutor on a local LLM

Skip this section if you do not have a GPU server. Everything else works
without it.

The tutor runs on [Ollama](https://github.com/ollama/ollama), which serves
models through an OpenAI-compatible API. SirkitLab talks only to the address
in `LLM_BASE_URL`, so no learner code or question leaves your network.

### 4.1 Choose a model for your GPU

| GPU memory | Model | Ollama tag | Download |
| --- | --- | --- | --- |
| 8 GB | Granite 4.2 8B | `granite4.2:8b` | 5.3 GB |
| 16 GB | Gemma 4 12B | `gemma4:12b` | 8 GB |
| 24 to 32 GB | Qwen3.8 27B (recommended) | `qwen3.8:27b` | 18 GB |
| 48 GB+ (vLLM) | Qwen-SEA-LION v4.5 27B, tuned for Malay | `aisingapore/Qwen-SEA-LION-v4.5-27B-IT` | 34.4 GB |

Tags change often: check [ollama.com/library](https://ollama.com/library)
before pulling. Sizes are from late 2026.

### 4.2 Option A: Ollama on the same server (compose profile `ai`)

The server needs the NVIDIA driver and the
[NVIDIA Container Toolkit](https://docs.nvidia.com/datacenter/cloud-native/container-toolkit/install-guide.html).
Check with `nvidia-smi`.

1. In `.env`, set:

   ```ini
   AI_TUTOR_ENABLED=true
   LLM_BASE_URL=http://ollama:11434/v1
   LLM_MODEL=tutor-iot
   ```

2. Start everything, including Ollama:

   ```bash
   docker compose -f docker-compose.sirkitlab.yml --profile ai up -d --build
   ```

3. Download the base model, then create the tutor model. If you chose another
   model in 4.1, edit the `FROM` line in `docker/ollama/Modelfile` first.

   ```bash
   docker compose -f docker-compose.sirkitlab.yml --profile ai exec ollama ollama pull qwen3.8:27b
   docker compose -f docker-compose.sirkitlab.yml --profile ai exec ollama ollama create tutor-iot -f /makmal/Modelfile
   ```

4. Check that it answers in Malay and runs on the GPU:

   ```bash
   docker compose -f docker-compose.sirkitlab.yml --profile ai exec ollama \
     ollama run tutor-iot "Terangkan fungsi pin GPIO pada ESP32 dalam 3 ayat."
   docker compose -f docker-compose.sirkitlab.yml --profile ai exec ollama ollama ps
   ```

   The `PROCESSOR` column should show **100% GPU**. If it shows CPU, use a
   smaller model.

5. Reload the editor. A **Tutor AI** tab appears in the Makmal panel.

### 4.3 Option B: Ollama on another GPU server

1. On the GPU server (Ubuntu 24.04):

   ```bash
   curl -fsSL https://ollama.com/install.sh | sh
   ollama pull qwen3.8:27b
   ```

2. Copy `docker/ollama/Modelfile` to it and create the tutor model:

   ```bash
   ollama create tutor-iot -f Modelfile
   ```

3. Let Ollama listen on the network (`sudo systemctl edit ollama`):

   ```ini
   [Service]
   Environment="OLLAMA_HOST=0.0.0.0:11434"
   Environment="OLLAMA_NUM_PARALLEL=4"
   Environment="OLLAMA_KEEP_ALIVE=24h"
   ```

   ```bash
   sudo systemctl daemon-reload && sudo systemctl restart ollama
   ```

4. **Security:** Ollama has no login of its own. Allow only the SirkitLab
   server:

   ```bash
   sudo ufw allow from <sirkitlab-server-ip> to any port 11434
   sudo ufw deny 11434
   ```

5. On the SirkitLab server, set in `.env` and restart:

   ```ini
   AI_TUTOR_ENABLED=true
   LLM_BASE_URL=http://<gpu-server-ip>:11434/v1
   LLM_MODEL=tutor-iot
   ```

   ```bash
   docker compose -f docker-compose.sirkitlab.yml up -d
   ```

### 4.4 Option C: vLLM with the Malay-tuned model

For larger classes or the best Malay, serve Qwen-SEA-LION with vLLM (48 GB+ of
GPU memory). Its model card notes it has not been safety-aligned; SirkitLab's
tutor rules and topic limits still apply.

```bash
pip install vllm
vllm serve "aisingapore/Qwen-SEA-LION-v4.5-27B-IT" --port 8000
```

```ini
AI_TUTOR_ENABLED=true
LLM_BASE_URL=http://<gpu-server-ip>:8000/v1
LLM_MODEL=aisingapore/Qwen-SEA-LION-v4.5-27B-IT
```

### 4.5 How the tutor behaves

The backend sends the tutor's rules with every question
(`backend/app/makmal/tutor.py`): reply in correct Malaysian Malay with English
technical terms, guide rather than give full code, and stay within the help
level. Each question carries the current lab step, the learner's code (with
line numbers), the wiring and the latest Serial output.

| Level | Learner sees | Allowed when |
| --- | --- | --- |
| 1 Petunjuk | A general hint about the direction | Always |
| 2 Tunjuk lokasi | Which line or part is wrong, and why | Lab `maxHintLevel` ≥ 2 |
| 3 Contoh kecil | A 5-line example of a similar case | Lab `maxHintLevel` = 3 |

The server uses the lowest of the learner's choice, the lab's limit and
`TUTOR_MAX_HINT_LEVEL`.

### 4.6 Acceptance checklist

- [ ] Replies are in correct Malaysian Malay, with no Indonesian terms
- [ ] The tutor gives hints, not full solutions, across 10 sample mistakes per lab
- [ ] `ollama ps` shows 100% GPU during a class
- [ ] Replies start quickly enough with a full class asking at once (measure in the pilot)
- [ ] Port 11434 cannot be reached from outside the SirkitLab server
- [ ] Off-topic questions are politely redirected to the lab

---

## 5. The IoT cloud lab (MQTT)

`docker-compose.sirkitlab.yml` runs Eclipse Mosquitto inside the `sirkitlab`
container's network. Nothing outside the container can reach it.

- The backend's hub subscribes to `makmal/#` on `127.0.0.1:1883` and keeps
  the last 2,000 messages for the dashboard.
- A simulated ESP32 reaches the same broker at **`192.168.4.2:1883`**, the
  address QEMU's user-mode network gives the host.
- The dashboard (`/ms/makmal/dashboard`) charts numeric topics live and can
  publish commands to `makmal/...` topics.

API, all under `/api/makmal`:

| Endpoint | Purpose |
| --- | --- |
| `GET /config` | What the frontend should show (no LLM address is exposed) |
| `POST /tutor` | Streams the tutor's reply (404 when the tutor is off) |
| `GET /mqtt/status`, `/mqtt/topics`, `/mqtt/messages` | Broker status and recent data |
| `GET /mqtt/stream` | Server-Sent Events, one event per message |
| `POST /mqtt/publish` | Publish to a `makmal/...` topic |

---

## 6. Development

```bash
# backend
cd backend && pip install -r requirements.txt
AI_TUTOR_ENABLED=false uvicorn app.main:app --reload --port 8001
pytest tests/test_makmal.py

# frontend
cd frontend && npm install
npx vite                      # http://localhost:5173/ms/editor
npx vitest run src/__tests__/makmal-checks.test.ts
```

Run a local broker for the dashboard (`mosquitto -p 1883`). Compiling ESP32
sketches needs the full Docker image.

---

## 7. Keeping up with Velxio

SirkitLab keeps its changes in new files wherever it can. Only a few upstream
files are edited, each in a small, commented block:

- `backend/app/main.py`: registers the `/api/makmal` router
- `backend/requirements.txt`: adds `paho-mqtt`
- `docker/nginx.conf`: adds the unbuffered `/api/makmal/` location
- `frontend/src/App.tsx`: dashboard route, `MakmalBoot`, language-aware root redirect
- `frontend/src/pages/EditorPage.tsx`: mounts `MakmalPanel`
- `frontend/src/i18n/config.ts`, `index.ts`: adds the `ms` locale and the optional `makmal.json` bundle

To pull Velxio's updates, use **Sync fork** on GitHub (or
`git fetch upstream && git merge upstream/master`), then rebuild. Use the
Velxio image built from the same upstream commit as `VELXIO_BASE_IMAGE`, so
the backend code and the image's toolchain match.

---

## 8. Branding (SirkitLab)

The interface is branded **SirkitLab**. Everything comes from a few files:

| What | File | Notes |
| --- | --- | --- |
| Name, organisation, source link | `frontend/src/makmal/brand.ts` | `VITE_MAKMAL_BRAND_NAME` and `VITE_MAKMAL_SOURCE_URL` override at build time |
| Logo (header, About page) | `frontend/public/makmal/logo.png` | The INTAN logo (256 px) |
| Browser and app icons | `frontend/public/makmal/favicon-*.png`, `apple-touch-icon.png`, `frontend/public/favicon.ico` | Made from the INTAN logo |
| Brand colours | `frontend/src/makmal/brand.css` | From the INTAN logo: indigo `#2e3192`, navy `#011e6e`, sky `#25aae2`, yellow `#fef200` |
| App name when installed | `frontend/public/manifest.webmanifest`, `frontend/index.html` | Name, description, theme colour |
| About page and credit line | `MakmalAboutPage.tsx`, `MakmalCredit.tsx` | Texts in `locales/*/makmal.json` |

The header shows "SirkitLab" with the logo, and the full "SirkitLab"
on wide screens (1680 px and up) so the editor toolbar never wraps.

Before using the INTAN name and logo publicly, get approval from INTAN's
corporate communications unit.

**What users see.** The platform presents as INTAN's own: the header, panel,
dashboard, Help menu, tab titles and example texts show SirkitLab and
never the upstream project's name. The upstream "star us on GitHub" prompt is
switched off (`MAKMAL_SHOW_STAR_BANNER` in `EditorPage.tsx`). Labs name the
simulator's WiFi `SirkitLab-WiFi`, an alias of its built-in guest network.
Upstream example sketches still use the network's real name, `Velxio-GUEST`.

**What must stay (AGPLv3 obligations):**

- The About page (`/makmal/perihal`), reachable from **Bantuan > Perihal
  SirkitLab**, with the licence notice, the no-warranty text and the
  upstream copyright line ("Velxio, Copyright (C) 2025 David Montero Crespo").
  This is the only place the upstream name appears, and it may not be removed.
- The "Kod sumber" link (Help menu, About page, panel footer), pointing at
  the public repository this server runs.
- `LICENSE`, `COMMERCIAL_LICENSE.md`, `docs/THIRD_PARTY.md` and the copyright
  headers in the source files.

INTAN may present the platform as its own product and own the copyright of
its changes; it may not claim authorship of the original code. Velxio's
`COMMERCIAL_LICENSE.md` lists "white-labeling or rebranding Velxio for
clients" as needing a commercial licence. INTAN uses this for its own training
and keeps the source public, which is the AGPLv3 route; still, write to the
developer (davidmonterocrespo24@gmail.com) to confirm in writing.

---

## 9. Licence

Velxio is licensed under **AGPLv3**, and so is this fork. Anyone who uses
SirkitLab over a network must be able to get its source code: keep this
repository public, or link to it from the platform. A closed-source version
needs Velxio's commercial licence (see `COMMERCIAL_LICENSE.md`).
