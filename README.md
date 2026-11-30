<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/navaneedan07/solly/main/public/logo-dark.png">
  <img alt="Solly" src="https://raw.githubusercontent.com/navaneedan07/solly/main/public/logo.png" height="60">
</picture>

# Solly &mdash; Voice-first AI screen coach

> **Solly watches your screen, speaks step-by-step instructions, and guides you through any software &mdash; from Canva to Salesforce to DaVinci Resolve &mdash; one click at a time.**

---

## Get started in 60 seconds

**You need:** Docker Desktop &nbsp;+&nbsp; a free [Groq API key](https://console.groq.com/keys)

```sh
# 1. Add your key
cp .env.example .env
#    open .env and paste your key after GROQ_API_KEY=

# 2. Start
docker compose up --build

# 3. Open
open http://localhost:3000
```

No Node. No Python. No dependencies on your host machine.

---

## Features

### 🎯 &nbsp;Practice mode
Step-by-step interactive exercises for real software workflows. No API key required &mdash; coaching runs locally with automatic step detection and wrong-click correction.

| App | Workflows |
|-----|-----------|
| **Canva** | Design basics, layouts, brand kits |
| **Salesforce / Zoho** | CRM pipelines, contacts, deals |
| **DaVinci Resolve / Premiere** | Cuts, colour grades, exports |

1. Click **Practice** and pick a workflow tab
2. Hit **Start practice** &mdash; Solly speaks the first instruction and highlights the target
3. Click the right control. Solly detects it and advances automatically

---

### 🖼️ &nbsp;Reference image coaching
Upload any design screenshot, describe your twist, and get a custom coaching plan built around your image.

1. In Practice mode, expand the **Reference image** panel
2. Drop a JPEG / PNG / WebP reference
3. Describe your goal (e.g. *"but make it a birthday card with flowers"*)
4. Click **Analyse** &mdash; Solly returns a 5&ndash;8 step plan tailored to your image
5. Start a session and follow each step in order

---

### 🖥️ &nbsp;Live screen mode
Share any tab or window. Solly watches for changes and gives spoken, real-time guidance.

1. Click **Live screen** then **Share a screen**
2. Pick the tab or window you want coaching on
3. Type or speak your goal &mdash; Solly tells you exactly what to click next

---

### 🌐 &nbsp;Multilingual coaching
Switch language at any time from the **Coaching language** dropdown.

`English` &nbsp;`Tamil` &nbsp;`Tanglish` &nbsp;`Hindi` &nbsp;`Hinglish` &nbsp;`Kannada` &nbsp;`Malayalam` &nbsp;`Telugu` &nbsp;`Marathi` &nbsp;`Bengali` &nbsp;`Gujarati` &nbsp;`Punjabi` &nbsp;`Odia` &nbsp;`Urdu`

---

### 💬 &nbsp;Software Q&A from YouTube
Not sure how something works? Choose **Ask about software**, paste a YouTube tutorial link, and ask questions. Solly indexes the captions and retrieves relevant passages &mdash; with or without screen sharing.

---

### 🔍 &nbsp;Point at a control
After sharing a window, choose **Point at something** to freeze the preview. Click any control in the frozen frame, then choose **Explain point** (Groq-powered explanation) or **Find a label** (local text match). **Back to live** resumes the feed.

---

## API keys

| Variable | Required | Purpose | Get one |
|----------|----------|---------|---------|
| `GROQ_API_KEY` | **Yes** | Vision analysis, live screen, reference image, chat | [console.groq.com/keys](https://console.groq.com/keys) |
| `GEMINI_API_KEY` | No | Fallback when Groq is rate-limited | [aistudio.google.com/apikey](https://aistudio.google.com/apikey) |

Keys live only in your `.env` file. `.env` is in `.gitignore` and is never committed. The repo and ZIP contain empty placeholders only.

> **Model note:** `SOLLY_GROQ_MODEL` defaults to `llama-3.2-11b-vision-preview`, a vision-capable model. Do not swap it for a text-only model &mdash; screen analysis and reference image coaching will stop working.

---

## Running tests

```sh
npm test   # Node 22+ required
```

Covers coaching logic, session lifecycle, and API contracts with deterministic mock responses. The Docker build itself has no host-side Node or Tesseract dependency.

---

<sub>Built for a live demo — download the ZIP, `cp .env.example .env`, add your Groq key, and run `docker compose up --build`.</sub>
