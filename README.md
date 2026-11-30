<div align="center">

<h1>Solly</h1>

<p><strong>Voice-first, screen-aware AI coaching for any software.</strong><br>
Solly watches your screen, speaks step-by-step instructions, and tells you exactly where to click — one action at a time.</p>

[![Docker](https://img.shields.io/badge/Docker-ready-0db7ed?logo=docker&logoColor=white)](https://www.docker.com/)
[![Groq](https://img.shields.io/badge/Powered%20by-Groq-f55036?logo=data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48Y2lyY2xlIGN4PSIxMiIgY3k9IjEyIiByPSIxMiIgZmlsbD0id2hpdGUiLz48L3N2Zz4=&logoColor=white)](https://groq.com/)
[![Node](https://img.shields.io/badge/Node.js-22-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![License](https://img.shields.io/badge/License-MIT-blue)](LICENSE)

</div>

---

## Overview

Solly is a web-based coaching assistant that combines real-time screen capture, vision AI, and speech synthesis to guide users through software they've never used before. Point it at any application, describe your goal, and Solly narrates every step.

**Key capabilities:**

| Feature | Description |
|---------|-------------|
| Practice mode | Guided exercises for Canva, Salesforce, Zoho, DaVinci Resolve, and Premiere — with automatic step detection and wrong-click correction |
| Reference image coaching | Upload a design screenshot, describe your twist, and get a custom AI-generated coaching plan |
| Live screen mode | Share any browser tab or window; Solly analyses changes in real time and speaks the next action |
| Multilingual coaching | 14 languages including English, Hindi, Tamil, Kannada, Bengali, and more |
| Software Q&A | Paste a YouTube tutorial URL; Solly indexes the captions so you can ask questions against them |

---

## Quick Start

**Prerequisites:** Docker Desktop, a free [Groq API key](https://console.groq.com/keys)

```sh
# 1. Configure
cp .env.example .env
#    Open .env and set GROQ_API_KEY=<your-key>

# 2. Build and run
docker compose up --build

# 3. Open
open http://localhost:3000
```

No Node, Python, or Tesseract required on the host machine.

---

## Configuration

Copy `.env.example` to `.env` and fill in your keys:

```sh
cp .env.example .env
```

| Variable | Required | Purpose | Obtain |
|----------|:--------:|---------|--------|
| `GROQ_API_KEY` | Yes | Vision analysis, live screen, reference image, chat | [console.groq.com/keys](https://console.groq.com/keys) |
| `GEMINI_API_KEY` | No | Fallback when Groq is rate-limited | [aistudio.google.com/apikey](https://aistudio.google.com/apikey) |
| `SOLLY_GROQ_MODEL` | No | Override the Groq model (default: `llama-3.2-11b-vision-preview`) | — |
| `SOLLY_GEMINI_MODEL` | No | Override the Gemini model (default: `gemini-2.5-flash`) | — |
| `SOLLY_HOST_PORT` | No | Host port to bind (default: `3000`) | — |

> **Important:** `SOLLY_GROQ_MODEL` must be a vision-capable model. Switching to a text-only model will disable screen analysis and reference image coaching.

`.env` is listed in `.gitignore` and is never committed. The repo and any ZIP export contain empty placeholders only.

---

## Feature Walkthrough

### Practice Mode

Interactive step-by-step exercises for real software. No API key required — coaching logic runs locally.

1. Click **Practice** and choose a workflow tab (Design, CRM, or Video editing)
2. Click **Start practice** — Solly speaks the first instruction and highlights the target control
3. Perform the action; Solly detects it and advances automatically
4. Wrong clicks are caught and corrected without breaking the flow

### Reference Image Coaching

1. In Practice mode, expand the **Reference image** panel
2. Drop or upload a JPEG, PNG, or WebP screenshot of a design you want to recreate
3. Describe your customisation in the goal field (e.g. *"make it a birthday card with flowers"*)
4. Click **Analyse** — Solly returns a 5–8 step coaching plan built around your image
5. Start a session and follow each step in spoken order

### Live Screen Mode

1. Click **Live screen**, then **Share a screen**
2. Select the tab or window you want guidance on
3. Type or speak your goal — Solly analyses the screen and tells you exactly what to click next

### Point at a Control

After sharing a window, choose **Point at something** to freeze the preview. Click any element in the frozen frame, then:

- **Explain point** — asks Groq to describe the control and its function
- **Find a label** — matches visible English text locally without an API call

**Back to live** resumes the feed.

### Multilingual Coaching

Switch the **Coaching language** dropdown at any time:

English · Tamil · Tanglish · Hindi · Hinglish · Kannada · Malayalam · Telugu · Marathi · Bengali · Gujarati · Punjabi · Odia · Urdu

---

## Running Tests

```sh
npm test   # Node 22+ required on the host
```

Covers coaching logic, session lifecycle, and API contracts using deterministic mock responses. The Docker image has no host-side Node or Tesseract dependency.

---

## Architecture

```
Browser  ──►  public/        Static HTML + JS (no bundler)
              │
              │  HTTP
              ▼
         server.mjs          Plain Node HTTP server (no framework)
              │
              ├──  /api/v1/analyze-reference  ──►  Groq vision  (reference image plan)
              ├──  /api/v1/chat               ──►  Groq / Gemini (coaching messages)
              └──  /api/v1/screen             ──►  Groq vision  (live screen analysis)
```

---

<div align="center">
<sub>Built for live demo — download the ZIP, run <code>cp .env.example .env</code>, add your Groq key, then <code>docker compose up --build</code>.</sub>
</div>
