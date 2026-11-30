# Docker & Self-Hosting Guide for Solly

This guide explains how to build, run, inspect, and troubleshoot Solly locally using Docker and Docker Compose. Every command below is verified against the repository's `Dockerfile`, `docker-compose.yml`, and `.env.example`.

## 1. Prerequisites & Supported Operating Systems

- **Operating systems:** Windows 10/11 (with WSL 2), macOS (Apple Silicon or Intel), or Linux.
- **Browser:** Desktop Google Chrome or Microsoft Edge (required for `getDisplayMedia` screen sharing and Web Speech API).
- **Docker Engine:** `24.0` or newer.
- **Docker Compose:** `v2.20` or newer (`docker compose` plugin).
- **Local Node.js / Tesseract:** Not required when running via Docker — the container image bundles Node.js 22 Alpine, `tesseract-ocr`, `tesseract-ocr-data-eng`, and `yt-dlp`.

Verify your Docker installation:

```bash
docker --version
docker compose version
```

## 2. Clone the Repository

```bash
git clone https://github.com/navaneedan07/solly.git
cd solly
```

## 3. Environment Variable Setup

Copy the example environment file before starting:

```bash
# macOS / Linux / Git Bash
cp .env.example .env

# Windows PowerShell
Copy-Item .env.example .env
```

**Zero-key guarantee:** Solly starts and runs Practice mode and local key-free label search (`Find a label`) with **no API keys** in `.env`. Never commit `.env` (it is listed in `.gitignore`).

### `.env.example` Reference

| Variable | Default in `.env.example` / `docker-compose.yml` | Purpose |
| --- | --- | --- |
| `GROQ_API_KEY` | *(empty)* | Optional Groq API key (`gsk_...`) for live vision and coaching. |
| `SOLLY_GROQ_MODEL` | `qwen/qwen3.8-27b` | Primary Groq model used for `/api/vision` and `/api/coach`. |
| `SOLLY_HOST_PORT` | `3000` | Host port bound on `127.0.0.1` (`127.0.0.1:${SOLLY_HOST_PORT:-3000}:3000`). |
| `SOLLY_GROQ_TEXT_BACKUPS` | `llama-3.1-8b-instant` | Comma-separated backup Groq text models. |
| `SOLLY_GROQ_VISION_BACKUPS` | *(empty)* | Optional comma-separated backup Groq vision models. |
| `OLLAMA_MODEL` | `gemma3:1b` | Optional local Ollama text model on the host machine. |
| `OLLAMA_URL` | `http://host.docker.internal:11434` | Host Ollama endpoint reachable from inside Docker. |
| `SOLLY_OLLAMA_VISION_MODEL` | `qwen3-vl:2b` | Optional local Ollama vision model. |
| `OPENAI_API_KEY` | *(empty, in `docker-compose.yml`)* | Optional OpenAI API key (`sk-...`). |
| `SOLLY_VISION_MODEL` | `gpt-4.1-mini` | OpenAI vision/coach model when `OPENAI_API_KEY` is configured. |
| `GEMINI_API_KEY` | *(empty, in `docker-compose.yml`)* | Optional Gemini API key (`AIza...`). |
| `SOLLY_GEMINI_MODEL` | `gemini-2.5-flash` | Gemini model when `GEMINI_API_KEY` is configured. |

> **Security note:** Never expose API keys via frontend code or commit `.env`. All provider keys stay server-side in `.env` or in temporary in-memory session headers sent directly from the user's browser to their local Solly server.

## 4. Validate, Build, and Start Containers

Validate your resolved Compose configuration:

```bash
docker compose config
```

Build the image and start Solly in the foreground:

```bash
docker compose up --build
```

Or run detached in the background:

```bash
docker compose up --build -d
```

To build the image without starting it:

```bash
docker compose build
```

## 5. Inspect Containers, Logs, and Health

Check running container status:

```bash
docker compose ps
```

Stream application logs:

```bash
docker compose logs -f solly
```

Verify the health and readiness endpoints:

```bash
curl http://127.0.0.1:3000/api/v1/health
curl http://127.0.0.1:3000/api/v1/ready
curl http://127.0.0.1:3000/api/v1/status
```

Open **http://localhost:3000** in desktop Chrome or Edge.

## 6. Stop, Restart, and Rebuild After Changes

Stop and remove containers:

```bash
docker compose down
```

Restart without rebuilding:

```bash
docker compose restart
```

Rebuild after pulling new code or editing `server.mjs`, `src/`, or `public/`:

```bash
docker compose up --build -d
```

## 7. Data Persistence, Reset, and Database Migrations

- **Database / Migrations:** Solly does **not** use a database container or SQL migrations. All active coaching sessions are held in memory in `server.mjs` and cleared when the container stops or restarts.
- **Persistent volumes:** `docker-compose.yml` defines **no Docker volumes**. Screenshots and voice audio are never written to disk.
- **Browser-local data:** Up to 10 recent YouTube tutorial imports are cached in the user's browser `localStorage`.
- **Resetting local state safely:**
  1. Run `docker compose down` to clear all in-memory server sessions.
  2. In the browser, click **Clear imports** (or clear `localhost:3000` site storage) to reset saved tutorial excerpts.

## 8. Port Conflict Resolution

If port `3000` is already in use on your machine, edit `.env`:

```env
SOLLY_HOST_PORT=3005
```

Then restart:

```bash
docker compose up -d
```

Solly will then be available at `http://localhost:3005`.

## 9. Local Development vs. Production Deployment

- **Local pilot (default):** `docker-compose.yml` binds exclusively to `127.0.0.1:3000` so only the local user's browser can reach the server and its configured `.env` keys. Each pilot user runs their own local container.
- **Production / shared hosting considerations:**
  - `server.mjs` only uses `.env` owner keys when requests arrive on `localhost`/`127.0.0.1` (`isLocalHost` guard). On a remote host, users must supply their own session key via `Authorization: Bearer ...` unless you deliberately configure reverse-proxy auth and rate limits.
  - Place Solly behind TLS (HTTPS) because browsers require a secure context (`https://` or `localhost`) for `getDisplayMedia` screen sharing and microphone access.
  - Keep container user non-root (`USER node` is already configured in `Dockerfile`), pin base image digests, and monitor `/api/v1/health`.
