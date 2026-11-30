# Solly — AI screen coach

Solly watches your screen in real time, speaks step-by-step instructions, and guides you through any software — from Canva to Salesforce to DaVinci Resolve — exactly where to click, one action at a time.

## Quick start (Docker)

**Prerequisites:** Docker Desktop running, a free [Groq API key](https://console.groq.com/keys).

```sh
# 1. Copy env template and add your key
cp .env.example .env
# Edit .env — paste your Groq key after GROQ_API_KEY=

# 2. Build and start
docker compose up --build

# 3. Open in Chrome or Edge
open http://localhost:3000
```

That's it. No Node or Python install required on the host machine.

## What you can demo

### Practice mode
Interactive exercises for Canva (design), Salesforce / Zoho (CRM), and DaVinci / Premiere (video editing). No API key needed — Solly coaches you entirely locally with step detection and wrong-click correction.

1. Click **Practice** and choose a workflow tab (e.g. Design · Canva).
2. Click **Start practice** — Solly speaks the first instruction and highlights the target control.
3. Follow each step. Solly detects correct actions and advances automatically.

### Reference image coaching
Upload any design screenshot and describe your own twist. Solly generates a custom step-by-step plan to help you recreate it in your chosen tool.

1. In Practice mode, click **Reference image** to expand the panel.
2. Drop or upload a JPEG / PNG / WebP design reference.
3. Type your customisation in the twist field (e.g. "but make it a birthday card with flowers").
4. Click **Analyse** — Solly returns a 5-8 step coaching plan tailored to your image and goal.
5. Start a session. Solly walks you through each step in order.

### Live screen mode
Share any browser tab or window. Solly watches for changes and gives spoken guidance in real time.

1. Click **Live screen** and then **Share a screen**.
2. Pick the tab or window you want coaching on.
3. Type or speak your goal. Solly analyses the screen and tells you exactly what to click next.

### Multilingual coaching
Switch the **Coaching language** dropdown at any time. Supported: English, Tamil, Tanglish, Hindi, Hinglish, Kannada, Malayalam, Telugu, Marathi, Bengali, Gujarati, Punjabi, Odia, Urdu.

## API key setup

| Variable | Purpose | Where to get it |
|---|---|---|
| `GROQ_API_KEY` | Primary vision and coaching (required for live and reference features) | [console.groq.com/keys](https://console.groq.com/keys) |
| `GEMINI_API_KEY` | Fallback when Groq rate-limits | [aistudio.google.com/apikey](https://aistudio.google.com/apikey) |

Copy `.env.example` to `.env`, fill in your keys, and restart:

```sh
docker compose up --build
```

Keys stay on your machine. `.env` is in `.gitignore` and never committed. The ZIP / repo contains placeholders only.

## Groq model note

`SOLLY_GROQ_MODEL` defaults to `llama-3.2-11b-vision-preview` — a vision-capable model required for screen analysis and reference image coaching. Do not change it to a text-only model.

## Software questions and YouTube tutorials

Choose **Ask about software** with screen sharing off. Open **Groq key and software guides**, pick a built-in lesson or paste a YouTube link, then click **Learn**. Solly indexes captions and retrieves relevant passages when you ask questions or share your screen.

## Point at a control

After sharing a window, choose **Point at something** to freeze the preview. Click the control in the frozen frame. Choose **Explain point** to ask Groq about it, or **Find a label** to match visible English text locally. **Back to live** resumes.

## Verification

```sh
npm test   # requires Node 22+
```

Checks coaching logic, session lifecycle, and API contracts with deterministic mock responses. The Docker build has no runtime dependency on Node or Tesseract being installed on the host.
