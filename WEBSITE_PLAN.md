# Solly Official Website — Implementation Plan

## 1. Repository Audit Summary

Inspected `c:\git\solly` before writing any website code:

- **Application stack:** Zero-dependency Node.js 22 HTTP server (`server.mjs`) serving a browser workspace (`public/`) with modular client engines (`src/engine/`, `src/contracts/`).
- **Verified implemented features (Available):**
  - Live screen-share coaching (`getDisplayMedia`) with mirrored view, pulsing bounding-box highlights, manual and automatic changed-frame checks.
  - Point-at-something mode: freezes the preview, pauses automatic checks, provides a magnifier + arrow-key nudging, and runs either AI `Explain point` or local `Find a label`.
  - Key-free local OCR (`Find a label`) running Tesseract (`tesseract-ocr` + `tesseract-ocr-data-eng`) inside the Docker container (`SOLLY_LOCAL_LABELS=1`).
  - Interactive Practice workshops (zero keys required): Design/Canva Diwali poster with real PNG export, CRM (Salesforce/Zoho style) lead workflow with wrong-tab/wrong-field catches, and Video Editor (DaVinci/Premiere style) with Selection-vs-Blade catch.
  - Voice-first input: Wispr Flow auto-focus + burst dictation adapter (`public/input/dictation-adapter.js`) and Web Speech API (`SpeechRecognition` + `speechSynthesis`) across 14 Indian languages plus Tanglish/Hinglish, with editable typed fallback.
  - Software Q&A and YouTube tutorial caption ingestion (`POST /api/v1/tutorials`, `yt-dlp` caption extraction + transcript paste) plus 12 bundled software playbooks (`public/knowledge.js`), with up to 10 recent imports stored in browser `localStorage`.
  - Session lifecycle state machine (`src/engine/state-machine.mjs`) with explicit consent (`consent_version`), pause/resume/stop, and sensitive-screen auto-pause.
  - Multi-provider BYOK routing: Groq Vision (primary), OpenAI, Gemini, and optional local Ollama.
  - Automated test suite: 34/34 passing tests (`npm test`).
- **Partially available / experimental:**
  - `apps/desktop/` — Electron companion skeleton (`contextIsolation`, `sandbox`, `desktopCapturer` IPC). Not yet packaged as a click-through native overlay binary.
  - `apps/extension/` — Chrome MV3 highlight-only content script prototype (`manifest.json`, `content.js`).
  - Sensitive-screen detection for cloud vision occurs after a frame reaches the configured vision provider; users preview what they share and can pause before displaying private screens.
- **Planned (not yet implemented):**
  - Packaged native desktop click-through overlay for Windows/macOS.
  - Pre-send local masking of password/payment fields before cloud vision calls.
  - User accounts, cloud-synced learning history, and multi-tenant B2B analytics dashboards.
  - Production database / persistent server-side storage.
- **Verified real media assets:**
  - `public/solly-logo.png` and `public/mark.svg`
  - `tmp/studio-desktop.png` (real Screen Studio desktop screenshot)
  - `submission/Solly-Demo.mp4` (94.8s, 1600×900 H.264/AAC real walkthrough of the Diwali poster practice exercise and live-screen privacy notice)
  - `submission/Solly-Product-Explainer.mp4` (81.9s, 1920×1080 motion-graphics product overview)
- **Docker setup:**
  - `Dockerfile`: `node:22-alpine`, installs `tesseract-ocr`, `tesseract-ocr-data-eng`, `yt-dlp`, sets `SOLLY_LOCAL_LABELS=1`, runs as non-root `USER node` on port `3000`.
  - `docker-compose.yml`: Single `solly` service bound to `127.0.0.1:${SOLLY_HOST_PORT:-3000}:3000`. Zero required secrets, no database container, no Docker volumes.
- **Hosting & deployment discovery:**
  - `gh` CLI is authenticated as `navaneedan07` with `repo` and `workflow` scopes → we can deploy directly and automatically to **GitHub Pages** (`https://navaneedan07.github.io/solly/`) via `.github/workflows/deploy-website.yml` and verify the live URL.
  - Vercel CLI is installed locally (`v50.25.4`) without active login credentials, so we also include `website/vercel.json` and document exact Vercel deployment steps in `DEPLOYMENT.md`.

## 2. Website Architecture & Pages

Dedicated static site generator in `website/` (zero external runtime dependencies, pure semantic HTML5 + custom CSS design tokens + vanilla ES6 JS, built into `website/dist/` via `node website/build.mjs` so existing `server.mjs` and `Dockerfile` remain untouched):

- `/` — Home page (Hero + real Screen Studio screenshot, Interactive Demo Player with `Solly-Demo.mp4` chapters & transcript + Product Explainer tab, How Solly Works 7-step flow, Verified Features classified as `Available` / `Partially available` / `Planned`, Realistic Use Cases, Architecture overview + SVG diagram, Privacy & Security summary, Footer).
- `/docs/docker/` — Full 20-section Docker & self-hosting guide verified against `Dockerfile`, `docker-compose.yml`, and `.env.example`.
- `/docs/architecture/` — Technical architecture deep dive with native SVG diagram.
- `/docs/api/` — REST API reference documenting every real endpoint in `server.mjs`.
- `/docs/environment/` — Environment variable reference (local vs production, secret hygiene).
- `/docs/troubleshooting/` — Diagnostics for ports, API keys, mic/speech, screen sharing, OCR, and captions.
- `/privacy/` — Honest Privacy & Security documentation.
- `/terms/` — Straightforward Terms of Use.
- `sitemap.xml`, `robots.txt`, `favicon.svg`.

## 3. Design Tokens

Aligned with Solly's actual Screen Studio & Wispr Flow editorial aesthetic:
- Surfaces: Warm paper `#FCFAF2`, Parchment `#F2EEE2`, Deep Pine `#034F46`, Dark Slate `#101A17`.
- Ink: Charcoal `#1A1A1A`, Body `#2B2A27`, Muted `#5E5C56`.
- Typography: Editorial serif display (`Georgia`, `Newsreader` fallback) paired with clean sans (`IBM Plex Sans`, system sans) and monospace (`JetBrains Mono`, `Consolas`) for commands/API paths.
- Zero decorative blobs, zero fake testimonials, zero emojis, full reduced-motion support, WCAG AA+ contrast.
