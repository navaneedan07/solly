import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

let CSS_FILE = 'main.css';
let JS_FILE = 'site.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const DIST = path.join(__dirname, 'dist');
const VERCEL_HOST = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
const SITE_URL = (process.env.SITE_URL || (VERCEL_HOST ? `https://${VERCEL_HOST}` : 'https://navaneedan07.github.io/solly')).replace(/\/$/, '');
const REPO_URL = 'https://github.com/navaneedan07/solly';

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function codeBlock(label, code) {
  return `<div class="code-block">
  <div class="code-header"><span>${esc(label)}</span><button type="button" class="copy-btn" aria-label="Copy ${esc(label)}">Copy</button></div>
  <pre><code>${esc(code.trim())}</code></pre>
</div>`;
}

function layout({ title, description, relRoot, activeNav, pagePath, body }) {
  const r = relRoot; // './' for root, '../' for 1-level, '../../' for 2-level
  const canonical = `${SITE_URL}${pagePath}`;
  const ogImg = `${SITE_URL}/assets/studio-desktop.png`;
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <link rel="canonical" href="${esc(canonical)}" />
  <link rel="icon" type="image/png" href="${r}assets/solly-logo.png" />
  <link rel="shortcut icon" type="image/png" href="${r}assets/solly-logo.png" />
  <link rel="apple-touch-icon" href="${r}assets/solly-logo.png" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:url" content="${esc(canonical)}" />
  <meta property="og:image" content="${esc(ogImg)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(description)}" />
  <meta name="twitter:image" content="${esc(ogImg)}" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="${r}assets/${CSS_FILE}" />
</head>
<body>
  <a class="skip-link" href="#main-content">Skip to main content</a>
  <header class="site-header">
    <div class="container header-inner">
      <a class="brand" href="${r}">
        <img src="${r}assets/solly-logo.png" alt="Solly logo" width="32" height="32" />
        <span>Solly</span>
      </a>
      <button type="button" class="menu-toggle" aria-expanded="false" aria-label="Toggle navigation menu">Menu</button>
      <nav aria-label="Primary navigation">
        <ul class="nav-links">
          <li><a href="${r}#demo"${activeNav === 'home' ? ' aria-current="page"' : ''}>Demo</a></li>
          <li><a href="${r}#how-it-works">How it works</a></li>
          <li><a href="${r}#features">Features</a></li>
          <li><a href="${r}docs/docker/"${activeNav === 'docker' ? ' aria-current="page"' : ''}>Docker Guide</a></li>
          <li><a href="${r}docs/architecture/"${activeNav === 'architecture' ? ' aria-current="page"' : ''}>Architecture</a></li>
          <li><a href="${r}docs/api/"${activeNav === 'api' ? ' aria-current="page"' : ''}>API</a></li>
          <li><a href="${r}privacy/"${activeNav === 'privacy' ? ' aria-current="page"' : ''}>Privacy</a></li>
        </ul>
      </nav>
      <div class="header-actions">
        <a class="btn btn-secondary btn-sm" href="${REPO_URL}" target="_blank" rel="noopener noreferrer">GitHub</a>
        <a class="btn btn-primary btn-sm" href="${r}docs/docker/">Run with Docker</a>
      </div>
    </div>
  </header>

  <main id="main-content">
    ${body}
  </main>

  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-col">
          <a class="brand" href="${r}">
            <img src="${r}assets/solly-logo.png" alt="Solly logo" width="28" height="28" />
            <span>Solly</span>
          </a>
          <p style="margin-top:0.75rem;max-width:34ch;">An AI-powered, multilingual, voice-first, screen-aware software coach. Built to teach real software one step at a time while keeping the user in control.</p>
        </div>
        <div class="footer-col">
          <h4>Product</h4>
          <ul>
            <li><a href="${r}#demo">Product Demo</a></li>
            <li><a href="${r}#how-it-works">How Solly Works</a></li>
            <li><a href="${r}#features">Feature Status</a></li>
            <li><a href="${r}#use-cases">Use Cases</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h4>Documentation</h4>
          <ul>
            <li><a href="${r}docs/docker/">Docker &amp; Self-Hosting</a></li>
            <li><a href="${r}docs/architecture/">Architecture</a></li>
            <li><a href="${r}docs/api/">REST API Reference</a></li>
            <li><a href="${r}docs/environment/">Environment Variables</a></li>
            <li><a href="${r}docs/troubleshooting/">Troubleshooting</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h4>Project &amp; Legal</h4>
          <ul>
            <li><a href="${REPO_URL}" target="_blank" rel="noopener noreferrer">GitHub Repository</a></li>
            <li><a href="${r}privacy/">Privacy &amp; Security</a></li>
            <li><a href="${r}terms/">Terms of Use</a></li>
          </ul>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© 2026 Solly · Built by Team Supreme Bots (Navaneedan S &amp; Hitesh Venugopalan).</span>
        <span>Solly works alongside third-party software and claims no vendor affiliation.</span>
      </div>
    </div>
  </footer>
  <script src="${r}assets/${JS_FILE}" defer></script>
</body>
</html>`;
}

function docsShell({ relRoot, activeDoc, title, lead, content }) {
  const r = relRoot;
  const links = [
    ['docker', 'Docker & Self-Hosting', `${r}docs/docker/`],
    ['architecture', 'Architecture', `${r}docs/architecture/`],
    ['api', 'REST API Reference', `${r}docs/api/`],
    ['environment', 'Environment Variables', `${r}docs/environment/`],
    ['troubleshooting', 'Troubleshooting', `${r}docs/troubleshooting/`],
  ];
  return `<div class="container docs-layout">
    <aside class="docs-sidebar" aria-label="Documentation navigation">
      <p class="docs-nav-title">Developer Docs</p>
      <ul class="docs-nav">
        ${links.map(([id, label, href]) => `<li><a href="${href}"${activeDoc === id ? ' aria-current="page"' : ''}>${label}</a></li>`).join('\n        ')}
      </ul>
    </aside>
    <article class="docs-content">
      <span class="eyebrow">Documentation</span>
      <h1>${esc(title)}</h1>
      <p class="lead">${esc(lead)}</p>
      ${content}
    </article>
  </div>`;
}

const ARCH_SVG = `<svg viewBox="0 0 980 350" role="img" aria-label="Solly system architecture diagram showing browser client, local Docker Node 22 server, local OCR and tutorial RAG, and optional external model providers" xmlns="http://www.w3.org/2000/svg">
  <rect x="0" y="0" width="980" height="350" rx="12" fill="#fcfaf2" />
  <!-- Browser Client -->
  <rect x="20" y="28" width="270" height="292" rx="12" fill="#ffffff" stroke="#034f46" stroke-width="1.8" />
  <text x="40" y="58" font-family="IBM Plex Sans, sans-serif" font-size="14" font-weight="700" fill="#034f46">1. BROWSER CLIENT (public/)</text>
  <rect x="38" y="76" width="234" height="44" rx="8" fill="#e3f0ed" />
  <text x="52" y="96" font-family="IBM Plex Sans, sans-serif" font-size="12.5" font-weight="600" fill="#1a1a1a">Screen Share (getDisplayMedia)</text>
  <text x="52" y="112" font-family="IBM Plex Sans, sans-serif" font-size="11" fill="#57544d">Explicit consent · Mirrored highlights</text>
  <rect x="38" y="132" width="234" height="44" rx="8" fill="#f2eee2" />
  <text x="52" y="152" font-family="IBM Plex Sans, sans-serif" font-size="12.5" font-weight="600" fill="#1a1a1a">Voice &amp; Dictation Input</text>
  <text x="52" y="168" font-family="IBM Plex Sans, sans-serif" font-size="11" fill="#57544d">Wispr Flow adapter · Web Speech · Text</text>
  <rect x="38" y="188" width="234" height="44" rx="8" fill="#f2eee2" />
  <text x="52" y="208" font-family="IBM Plex Sans, sans-serif" font-size="12.5" font-weight="600" fill="#1a1a1a">Practice Workshops</text>
  <text x="52" y="224" font-family="IBM Plex Sans, sans-serif" font-size="11" fill="#57544d">Design (PNG), CRM, Video (key-free)</text>
  <rect x="38" y="244" width="234" height="58" rx="8" fill="#f2eee2" />
  <text x="52" y="264" font-family="IBM Plex Sans, sans-serif" font-size="12.5" font-weight="600" fill="#1a1a1a">Point-at-Control &amp; Local Cache</text>
  <text x="52" y="280" font-family="IBM Plex Sans, sans-serif" font-size="11" fill="#57544d">Frozen magnifier · localStorage (10</text>
  <text x="52" y="294" font-family="IBM Plex Sans, sans-serif" font-size="11" fill="#57544d">recent tutorial imports on device)</text>

  <!-- Arrow 1 -> 2 -->
  <line x1="290" y1="174" x2="342" y2="174" stroke="#034f46" stroke-width="2" />
  <polygon points="342,168 354,174 342,180" fill="#034f46" />

  <!-- Local Docker Server -->
  <rect x="356" y="28" width="286" height="292" rx="12" fill="#101a17" stroke="#034f46" stroke-width="1.8" />
  <text x="376" y="58" font-family="IBM Plex Sans, sans-serif" font-size="14" font-weight="700" fill="#7cc9ba">2. LOCAL SERVER (Docker · Node 22)</text>
  <rect x="374" y="76" width="250" height="46" rx="8" fill="#172622" stroke="#264038" />
  <text x="388" y="96" font-family="IBM Plex Sans, sans-serif" font-size="12.5" font-weight="600" fill="#ffffeb">HTTP API &amp; Session State Machine</text>
  <text x="388" y="113" font-family="IBM Plex Sans, sans-serif" font-size="11" fill="#c6d4cf">server.mjs · src/engine/state-machine.mjs</text>
  <rect x="374" y="134" width="250" height="46" rx="8" fill="#172622" stroke="#264038" />
  <text x="388" y="154" font-family="IBM Plex Sans, sans-serif" font-size="12.5" font-weight="600" fill="#ffffeb">Local OCR ("Find a label")</text>
  <text x="388" y="171" font-family="IBM Plex Sans, sans-serif" font-size="11" fill="#c6d4cf">tesseract-ocr inside Alpine container</text>
  <rect x="374" y="192" width="250" height="46" rx="8" fill="#172622" stroke="#264038" />
  <text x="388" y="212" font-family="IBM Plex Sans, sans-serif" font-size="12.5" font-weight="600" fill="#ffffeb">Tutorial &amp; Playbook Retrieval</text>
  <text x="388" y="229" font-family="IBM Plex Sans, sans-serif" font-size="11" fill="#c6d4cf">yt-dlp captions · 12 bundled playbooks</text>
  <rect x="374" y="250" width="250" height="52" rx="8" fill="#172622" stroke="#264038" />
  <text x="388" y="270" font-family="IBM Plex Sans, sans-serif" font-size="12.5" font-weight="600" fill="#ffffeb">Security &amp; Privacy Guards</text>
  <text x="388" y="287" font-family="IBM Plex Sans, sans-serif" font-size="11" fill="#c6d4cf">Same-site · rate limits · in-memory only</text>

  <!-- Arrow 2 -> 3 -->
  <line x1="642" y1="174" x2="694" y2="174" stroke="#034f46" stroke-width="2" stroke-dasharray="5,4" />
  <polygon points="694,168 706,174 694,180" fill="#034f46" />

  <!-- Optional Providers -->
  <rect x="708" y="28" width="252" height="292" rx="12" fill="#ffffff" stroke="#c9c2b2" stroke-width="1.8" />
  <text x="728" y="58" font-family="IBM Plex Sans, sans-serif" font-size="14" font-weight="700" fill="#1a1a1a">3. OPTIONAL AI PROVIDERS</text>
  <rect x="726" y="76" width="216" height="50" rx="8" fill="#f2eee2" />
  <text x="740" y="98" font-family="IBM Plex Sans, sans-serif" font-size="12.5" font-weight="600" fill="#1a1a1a">Groq Vision &amp; Coach</text>
  <text x="740" y="114" font-family="IBM Plex Sans, sans-serif" font-size="11" fill="#57544d">Primary BYOK multimodal route</text>
  <rect x="726" y="138" width="216" height="50" rx="8" fill="#f2eee2" />
  <text x="740" y="160" font-family="IBM Plex Sans, sans-serif" font-size="12.5" font-weight="600" fill="#1a1a1a">OpenAI / Gemini</text>
  <text x="740" y="176" font-family="IBM Plex Sans, sans-serif" font-size="11" fill="#57544d">Optional .env or Bearer key</text>
  <rect x="726" y="200" width="216" height="50" rx="8" fill="#e3f0ed" />
  <text x="740" y="222" font-family="IBM Plex Sans, sans-serif" font-size="12.5" font-weight="600" fill="#034f46">Local Ollama (Host)</text>
  <text x="740" y="238" font-family="IBM Plex Sans, sans-serif" font-size="11" fill="#57544d">host.docker.internal:11434</text>
  <text x="728" y="280" font-family="IBM Plex Sans, sans-serif" font-size="11" fill="#57544d">No database container.</text>
  <text x="728" y="296" font-family="IBM Plex Sans, sans-serif" font-size="11" fill="#57544d">No Docker volumes required.</text>
</svg>`;

// ---------------------------------------------------------------------------
// Page 1: Linear/Vercel-Grade Dark B2B SaaS Home Page
// ---------------------------------------------------------------------------
function homePage() {
  const body = `
  <section class="hero">
    <div class="container hero-split">
      <div>
        <span class="eyebrow">B2B Software Enablement · Voice &amp; Screen Coaching</span>
        <h1>Onboard users onto complex software. Without rebuilding your UI.</h1>
        <p class="lead">Solly watches an explicitly shared screen, listens via Wispr Flow in 14 Indian languages, speaks one grounded instruction at a time, and catches wrong clicks before users drop off.</p>
        <div class="hero-actions">
          <a class="btn btn-primary" href="#demo">Watch Voice + Wispr Flow Film</a>
          <a class="btn btn-secondary" href="./docs/docker/">Deploy with Docker</a>
        </div>
        <div class="cli-pill">
          <span class="prompt">$</span>
          <span>docker compose up --build</span>
          <button type="button" class="copy-btn" data-copy="docker compose up --build" aria-label="Copy Docker command">Copy</button>
        </div>
      </div>

      <div class="sim-shell" aria-label="Interactive Solly coaching simulator">
        <div class="sim-topbar">
          <span>INTERACTIVE PREVIEW · CLICK ANY CONTROL</span>
          <div class="sim-tabs" role="tablist" aria-label="Choose workflow">
            <button type="button" class="sim-tab" role="tab" aria-selected="true" data-sim="canva">Canva</button>
            <button type="button" class="sim-tab" role="tab" aria-selected="false" data-sim="crm">CRM</button>
            <button type="button" class="sim-tab" role="tab" aria-selected="false" data-sim="video">DaVinci</button>
          </div>
        </div>
        <div class="sim-body">
          <div class="sim-app">
            <div class="sim-app-label" id="sim-app-label">Canva · Diwali Poster</div>
            <div id="sim-controls"></div>
          </div>
          <div class="sim-coach">
            <div class="sim-wf">
              <span class="sim-wf-tag">WISPR FLOW · VOICE INPUT</span>
              <span id="sim-voice"></span>
            </div>
            <div class="sim-reply" id="sim-reply"></div>
            <div class="sim-hint">Try clicking a non-highlighted button to test live mistake recovery.</div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="spec-strip" aria-label="Verified technical specifications">
    <div class="container">
      <div class="spec-grid">
        <div class="spec-cell">
          <div class="spec-val">Zero Required Keys</div>
          <div class="spec-lbl">Single-container Node.js 22 + Tesseract OCR</div>
        </div>
        <div class="spec-cell">
          <div class="spec-val">14 Indian Languages</div>
          <div class="spec-lbl">+ Tanglish, Hinglish, English &amp; Wispr Flow</div>
        </div>
        <div class="spec-cell">
          <div class="spec-val">35 / 35 Passing Tests</div>
          <div class="spec-lbl">Session state machine, API &amp; coaching suite</div>
        </div>
        <div class="spec-cell">
          <div class="spec-val">Human-in-Control</div>
          <div class="spec-lbl">Highlights controls · Never automates clicks</div>
        </div>
      </div>
    </div>
  </section>

  <section id="demo" class="section section-alt">
    <div class="container">
      <span class="eyebrow">Product Films &amp; Live Demo</span>
      <h2>Hear Solly coach live with Wispr Flow</h2>
      <p class="lead">Watch the two-voice Wispr Flow + Solly 3D motion explainer, the 2-minute After Hours launch film, or the raw Practice workspace walkthrough.</p>

      <div class="demo-tabs" role="tablist" aria-label="Select video">
        <button type="button" class="demo-tab" role="tab" aria-selected="true"
          data-src="./assets/Solly-WisprFlow-Explainer.mp4"
          data-poster="./assets/wispr-poster.jpg"
          data-chapters="true"
          data-note="Creative 3D + Canvas motion-graphics launch film (0m 51s, 1920×1080): Kinetic typography, Wispr Flow voice portal, Solly speaking back live, 3D app carousel &amp; 120 BPM sidechain BGM.">
          Wispr Flow + Solly (0:51)
        </button>
        <button type="button" class="demo-tab" role="tab" aria-selected="false"
          data-src="./assets/Solly-Launch-Explainer-Ultimate.mp4"
          data-poster="./assets/launch-poster.jpg"
          data-chapters="false"
          data-note="After Hours Launch Film (2m 00s, 1920×1080): Video edit &amp; Canva poster coaching with HUD overlays and studio BGM.">
          Launch Film (2:00)
        </button>
        <button type="button" class="demo-tab" role="tab" aria-selected="false"
          data-src="./assets/Solly-Demo.mp4"
          data-poster="./assets/demo-poster.jpg"
          data-chapters="false"
          data-note="Raw Practice workspace walkthrough (1m 35s, 1600×900): Real Diwali poster exercise &amp; privacy notice.">
          App Walkthrough (1:35)
        </button>
      </div>

      <div class="demo-layout">
        <div>
          <div class="video-shell">
            <video id="solly-demo-video" controls preload="metadata" playsinline poster="./assets/wispr-poster.jpg" src="./assets/Solly-WisprFlow-Explainer.mp4">
              Your browser does not support embedded MP4 playback. <a href="./assets/Solly-WisprFlow-Explainer.mp4">Download the explainer video</a>.
            </video>
          </div>
          <p id="demo-video-note" style="font-size:0.84rem;color:var(--ink-muted);margin:0.65rem 0 0;">3D motion-graphics product explainer (1m 11s, 1920×1080): User dictating with Wispr Flow + Solly speaking back live + sidechain BGM.</p>
        </div>

        <div id="demo-chapters-wrap">
          <h3 style="margin-bottom:0.75rem;font-family:var(--font-mono);font-size:0.78rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--lime);">Dialogue Beats</h3>
          <div class="chapter-list" role="list">
            <button type="button" class="chapter-btn is-active" data-time="0">
              <span class="chapter-time">0:00</span>
              <span>
                <span class="chapter-title">Meet Solly</span>
                <span class="chapter-desc">Voice-first, screen-aware software coaching without English barriers.</span>
              </span>
            </button>
            <button type="button" class="chapter-btn" data-time="10">
              <span class="chapter-time">0:10</span>
              <span>
                <span class="chapter-title">User Speaks via Wispr Flow</span>
                <span class="chapter-desc">Glowing Wispr Flow voice portal streams the user’s Canva Diwali poster goal.</span>
              </span>
            </button>
            <button type="button" class="chapter-btn" data-time="17">
              <span class="chapter-time">0:17</span>
              <span>
                <span class="chapter-title">Solly Speaks Back &amp; Catches Mistake</span>
                <span class="chapter-desc">3D camera swoop highlights Text, glitches on Elements click, and guides back.</span>
              </span>
            </button>
            <button type="button" class="chapter-btn" data-time="34">
              <span class="chapter-time">0:34</span>
              <span>
                <span class="chapter-title">3D Multi-App Carousel &amp; Outro</span>
                <span class="chapter-desc">Canva → CRM → DaVinci across 14 Indian languages, one Docker command.</span>
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section id="use-cases" class="section">
    <div class="container">
      <span class="eyebrow">B2B Enablement &amp; Everyday Access</span>
      <h2>Built for software companies and people learning new tools</h2>
      <p class="lead">Works alongside existing web and desktop software immediately — zero SDK integration required.</p>

      <div class="bento">
        <div class="bento-card span-7">
          <span class="eyebrow" style="margin-bottom:0.5rem;">Real Application · Screen Studio</span>
          <h3>Side-by-side coaching without taking over</h3>
          <p style="margin:0;color:var(--ink-muted);">Users keep their eyes on the real tool and their hands on the mouse. Every instruction appears as speech and readable text.</p>
          <div class="screenshot-wrap">
            <img src="./assets/studio-desktop.png" alt="Solly Screen Studio running locally on localhost:3000" width="1280" height="800" />
          </div>
        </div>

        <div class="bento-card span-5" style="display:flex;flex-direction:column;justify-content:space-between;gap:1.5rem;">
          <div>
            <span class="eyebrow" style="margin-bottom:0.5rem;">B2B Product Teams</span>
            <h3>Cut day-one drop-off &amp; repetitive tickets</h3>
            <p style="margin:0;color:var(--ink-muted);">Businesses selling CRMs, design tools, and SaaS dashboards use Solly to guide regional-language users through real workflows — grounded in your tutorial transcripts.</p>
          </div>
          <div>
            <span class="eyebrow" style="margin-bottom:0.5rem;">Multilingual + Wispr Flow</span>
            <h3>14 Indian languages + code-mixing</h3>
            <div class="chip-row">
              <span class="chip hi">Wispr Flow</span>
              <span class="chip hi">Tanglish</span>
              <span class="chip hi">Hinglish</span>
              <span class="chip">Tamil</span>
              <span class="chip">Hindi</span>
              <span class="chip">Kannada</span>
              <span class="chip">Telugu</span>
              <span class="chip">Malayalam</span>
              <span class="chip">Marathi</span>
              <span class="chip">Bengali</span>
              <span class="chip">English</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section id="architecture" class="section section-alt">
    <div class="container">
      <span class="eyebrow">Developer Architecture</span>
      <h2>Local-first Node.js 22 runtime with BYOK AI routing</h2>
      <p class="lead">Zero external runtime dependencies in <code>server.mjs</code>. Practice workshops and local Tesseract OCR run completely offline inside Docker.</p>
      <div class="arch-split">
        <div class="diagram-box">${ARCH_SVG}</div>
        <div>
          ${codeBlock('GET /api/v1/status', `curl -s http://127.0.0.1:3000/api/v1/status\n\n{\n  "visionConfigured": false,\n  "coachConfigured": false,\n  "localLabels": true,\n  "groqConfigured": false\n}`)}
          ${codeBlock('POST /api/v1/sessions', `curl -X POST http://127.0.0.1:3000/api/v1/sessions \\\n  -H "Content-Type: application/json" \\\n  -d '{"mode":"live","locale":"ta-IN","consent_version":"v1"}'`)}
          <div style="display:flex;flex-wrap:wrap;gap:0.65rem;margin-top:0.5rem;">
            <a class="btn btn-primary btn-sm" href="./docs/docker/">Docker Guide</a>
            <a class="btn btn-secondary btn-sm" href="./docs/architecture/">Architecture</a>
            <a class="btn btn-secondary btn-sm" href="./docs/api/">Full REST API</a>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section id="features" class="section">
    <div class="container">
      <span class="eyebrow">Capability Matrix</span>
      <h2>Verified implementation status</h2>
      <p class="lead">Every capability is audited against the repository — planned items are explicitly labelled.</p>
      <div class="table-wrap">
        <table>
          <thead>
            <tr><th>Capability</th><th>Status</th><th>Verified Codebase Implementation</th></tr>
          </thead>
          <tbody>
            <tr><td><strong>Live screen-aware coaching</strong></td><td><span class="badge badge-available">Available</span></td><td><code>getDisplayMedia</code> mirror with manual or changed-frame vision checks via Groq, OpenAI, Gemini, or local Ollama.</td></tr>
            <tr><td><strong>Point-at-control &amp; local OCR</strong></td><td><span class="badge badge-available">Available</span></td><td>Freeze frame, magnifier, arrow-key nudge, and key-free Docker Tesseract <code>Find a label</code> (<code>src/engine/screen-labels.mjs</code>).</td></tr>
            <tr><td><strong>Wispr Flow &amp; multilingual voice</strong></td><td><span class="badge badge-available">Available</span></td><td>Auto-focused burst dictation (<code>public/input/dictation-adapter.js</code>) + Web Speech fallback across 14 Indian languages.</td></tr>
            <tr><td><strong>Key-free Practice workshops</strong></td><td><span class="badge badge-available">Available</span></td><td>Design/Canva poster (real PNG export), CRM lead form, and Video editor with live mistake catching.</td></tr>
            <tr><td><strong>YouTube caption &amp; playbook RAG</strong></td><td><span class="badge badge-available">Available</span></td><td><code>yt-dlp</code> caption extraction (<code>src/engine/video-captions.mjs</code>) + 12 bundled playbooks; caches 10 recent imports in browser storage.</td></tr>
            <tr><td><strong>Desktop &amp; browser companions</strong></td><td><span class="badge badge-partial">Partially available</span></td><td>Prototypes in <code>apps/desktop/</code> (Electron) and <code>apps/extension/</code> (Chrome MV3); not yet packaged as end-user installers.</td></tr>
            <tr><td><strong>Pre-send sensitive-field masking</strong></td><td><span class="badge badge-partial">Partially available</span></td><td>Auto-pauses when provider flags <code>sensitive</code>; local pre-send pixel redaction before cloud calls is planned.</td></tr>
            <tr><td><strong>Accounts &amp; cloud analytics</strong></td><td><span class="badge badge-planned">Planned</span></td><td>No server database or user accounts yet; sessions live in memory and clear on container stop.</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>

  <section id="privacy-summary" class="section section-alt">
    <div class="container">
      <span class="eyebrow">Security &amp; Privacy Boundaries</span>
      <h2>Transparent about every frame and key</h2>
      <p class="lead">No "100% private" marketing claims — only verifiable runtime guarantees.</p>
      <div class="grid-3">
        <div class="panel">
          <h3>Explicit capture lifecycle</h3>
          <p>Live capture requires recorded consent and browser approval, shows a persistent status indicator, and releases streams immediately on Stop.</p>
        </div>
        <div class="panel">
          <h3>Stateless local server</h3>
          <p>Screenshots and audio are never saved to disk. Owner <code>.env</code> keys are restricted to localhost requests; OpenAI calls set <code>store: false</code>.</p>
        </div>
        <div class="panel">
          <h3>Clear cloud boundaries</h3>
          <p>Cloud vision sends shared frames to your chosen provider. Use Practice mode or local Docker Tesseract OCR for zero cloud transmission.</p>
        </div>
      </div>
      <p style="margin-top:1.5rem;"><a href="./privacy/" style="font-weight:600;">Read full Privacy &amp; Security documentation →</a></p>
    </div>
  </section>`;

  return layout({
    title: 'Solly — Voice-First, Screen-Aware Software Enablement',
    description: 'Onboard users onto complex software without rebuilding your UI. Solly guides real workflows one step at a time across 14 Indian languages.',
    relRoot: './',
    activeNav: 'home',
    pagePath: '/',
    body,
  });
}

// ---------------------------------------------------------------------------
// Page 2: /docs/docker/
// ---------------------------------------------------------------------------
function dockerPage() {
  const content = `
    <div class="callout">
      <strong>Zero-key quickstart:</strong> Solly boots and runs Practice workshops and local Tesseract label search (<code>Find a label</code>) with no API keys configured.
    </div>

    <h2>1. Prerequisites &amp; Supported Operating Systems</h2>
    <ul>
      <li><strong>Operating systems:</strong> Windows 10/11 (WSL 2 backend), macOS (Apple Silicon or Intel), or Linux.</li>
      <li><strong>Browser:</strong> Desktop Google Chrome or Microsoft Edge (needed for <code>getDisplayMedia</code> screen sharing and Web Speech API).</li>
      <li><strong>Docker Engine:</strong> 24.0+ and <strong>Docker Compose</strong> v2.20+.</li>
      <li><strong>No local Node or Tesseract needed:</strong> The image (<code>node:22-alpine</code>) installs <code>tesseract-ocr</code>, <code>tesseract-ocr-data-eng</code>, and <code>yt-dlp</code> automatically.</li>
    </ul>
    ${codeBlock('Verify Docker versions', 'docker --version\ndocker compose version')}

    <h2>2. Clone the Repository</h2>
    ${codeBlock('Clone Solly', `git clone ${REPO_URL}.git\ncd solly`)}

    <h2>3. Environment Variable Setup (.env.example)</h2>
    <p>Copy <code>.env.example</code> to <code>.env</code>. Never commit <code>.env</code> or put secrets in client-side code.</p>
    ${codeBlock('Create local .env', '# macOS / Linux / Git Bash\ncp .env.example .env\n\n# Windows PowerShell\nCopy-Item .env.example .env')}
    <p>Key variables in <code>.env.example</code> and <code>docker-compose.yml</code> (see full <a href="../environment/">Environment Reference</a>):</p>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Variable</th><th>Default</th><th>Role</th></tr></thead>
        <tbody>
          <tr><td><code>GROQ_API_KEY</code></td><td><em>empty</em></td><td>Optional Groq key (<code>gsk_...</code>) for live vision &amp; coaching.</td></tr>
          <tr><td><code>SOLLY_GROQ_MODEL</code></td><td><code>qwen/qwen3.8-27b</code></td><td>Primary Groq model.</td></tr>
          <tr><td><code>SOLLY_HOST_PORT</code></td><td><code>3000</code></td><td>Host port bound to <code>127.0.0.1</code>.</td></tr>
          <tr><td><code>SOLLY_GROQ_TEXT_BACKUPS</code></td><td><code>llama-3.1-8b-instant</code></td><td>Fallback Groq text models.</td></tr>
          <tr><td><code>SOLLY_GROQ_VISION_BACKUPS</code></td><td><em>empty</em></td><td>Optional fallback Groq vision models.</td></tr>
          <tr><td><code>OLLAMA_MODEL</code></td><td><code>gemma3:1b</code></td><td>Optional host Ollama text model.</td></tr>
          <tr><td><code>OLLAMA_URL</code></td><td><code>http://host.docker.internal:11434</code></td><td>Host Ollama URL from Docker.</td></tr>
          <tr><td><code>SOLLY_OLLAMA_VISION_MODEL</code></td><td><code>qwen3-vl:2b</code></td><td>Optional host Ollama vision model.</td></tr>
        </tbody>
      </table>
    </div>

    <h2>4. Validate, Build &amp; Start Containers</h2>
    ${codeBlock('Validate Compose config', 'docker compose config')}
    ${codeBlock('Build image and start Solly (detached)', 'docker compose up --build -d')}
    <p>To build the image without starting containers, run <code>docker compose build</code>. To run attached in the foreground, omit <code>-d</code>.</p>

    <h2>5. Inspect Containers, Logs &amp; Health</h2>
    ${codeBlock('Inspect status & stream logs', 'docker compose ps\ndocker compose logs -f solly')}
    ${codeBlock('Check health & readiness', 'curl http://127.0.0.1:3000/api/v1/health\ncurl http://127.0.0.1:3000/api/v1/ready\ncurl http://127.0.0.1:3000/api/v1/status')}
    <p>Open <strong>http://localhost:3000</strong> in desktop Chrome or Edge.</p>

    <h2>6. Stop, Restart &amp; Rebuild After Code Changes</h2>
    ${codeBlock('Lifecycle commands', '# Stop and remove container\ndocker compose down\n\n# Restart existing container\ndocker compose restart\n\n# Rebuild after editing server.mjs, src/, or public/\ndocker compose up --build -d')}

    <h2>7. Database Migrations, Volumes &amp; Resetting Data</h2>
    <ul>
      <li><strong>No database or migrations:</strong> Solly has no SQL/NoSQL database container and requires no schema migrations.</li>
      <li><strong>No Docker volumes:</strong> <code>docker-compose.yml</code> defines no persistent volumes. Frames and audio are never saved to disk.</li>
      <li><strong>Safe reset:</strong> Run <code>docker compose down</code> to clear all in-memory server sessions. Clear browser site storage on <code>localhost:3000</code> (or click <em>Clear imports</em>) to remove the up to 10 cached YouTube tutorial excerpts in <code>localStorage</code>.</li>
    </ul>

    <h2>8. Port Conflict Resolution</h2>
    <p>If port <code>3000</code> is already bound by another process, set <code>SOLLY_HOST_PORT</code> in <code>.env</code> and restart:</p>
    ${codeBlock('Change host port in .env', 'SOLLY_HOST_PORT=3005')}
    ${codeBlock('Apply port change', 'docker compose up -d')}

    <h2>9. Local Development vs. Production Deployment</h2>
    <div class="callout callout-warn">
      <strong>Important distinction:</strong> By default, <code>docker-compose.yml</code> binds to <code>127.0.0.1:3000</code> so only your local machine can use keys in <code>.env</code>. In <code>server.mjs</code>, owner keys in <code>.env</code> are restricted to localhost requests via <code>isLocalHost()</code>.
    </div>
    <ul>
      <li>For remote/shared deployment, place Solly behind HTTPS (browsers require TLS for <code>getDisplayMedia</code> and microphone access).</li>
      <li>Keep the container running as non-root (<code>USER node</code> in <code>Dockerfile</code>).</li>
      <li>Monitor <code>GET /api/v1/health</code> and enforce reverse-proxy rate limiting alongside Solly's built-in concurrency limit (4 in-flight requests).</li>
    </ul>`;

  return layout({
    title: 'Docker & Self-Hosting Guide — Solly Documentation',
    description: 'Complete verified instructions to build, configure, run, inspect, and troubleshoot Solly using Docker and Docker Compose.',
    relRoot: '../../',
    activeNav: 'docker',
    pagePath: '/docs/docker/',
    body: docsShell({
      relRoot: '../../',
      activeDoc: 'docker',
      title: 'Docker & Self-Hosting',
      lead: 'Verified commands and configuration details for running Solly locally in Docker with zero required API keys.',
      content,
    }),
  });
}

// ---------------------------------------------------------------------------
// Page 3: /docs/architecture/
// ---------------------------------------------------------------------------
function architecturePage() {
  const content = `
    <div class="diagram-box">${ARCH_SVG}</div>

    <h2>Repository Components</h2>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Path</th><th>Role</th><th>Runtime</th></tr></thead>
        <tbody>
          <tr><td><code>server.mjs</code></td><td>Zero-dependency HTTP server, static file hardening, session lifecycle API, provider proxy (Groq, OpenAI, Gemini, Ollama), rate limiting.</td><td>Node.js 22</td></tr>
          <tr><td><code>src/engine/state-machine.mjs</code></td><td>Explicit session state transitions (<code>CREATED</code> → <code>ACTIVE</code> → <code>PAUSED</code> → <code>STOPPING</code> → <code>STOPPED</code>) with consent enforcement and expiry.</td><td>Node.js 22</td></tr>
          <tr><td><code>src/engine/screen-labels.mjs</code></td><td>Runs <code>tesseract-ocr</code> locally inside Docker to locate visible English UI labels without external APIs.</td><td>Node.js + Tesseract</td></tr>
          <tr><td><code>src/engine/video-captions.mjs</code></td><td>Extracts public YouTube captions (English, Tamil, Hindi) using <code>yt-dlp</code> for tutorial retrieval.</td><td>Node.js + yt-dlp</td></tr>
          <tr><td><code>public/</code></td><td>Browser workspace: Screen Studio, Practice workshops (<code>practice.js</code>, <code>workshops.js</code>), Voice engine (<code>voice.js</code>), Wispr Flow dictation adapter (<code>input/dictation-adapter.js</code>), 12-app playbooks (<code>knowledge.js</code>), Live mirror (<code>live.js</code>).</td><td>Browser ES Modules</td></tr>
          <tr><td><code>apps/desktop/</code> &amp; <code>apps/extension/</code></td><td>Experimental companion prototypes (Electron security baseline + Chrome MV3 highlight-only content script). Not required for Docker judging.</td><td>Experimental</td></tr>
        </tbody>
      </table>
    </div>

    <h2>Key Architectural Decisions</h2>
    <ul>
      <li><strong>No frontend build step required for the core app:</strong> <code>public/</code> serves native ES modules directly from <code>server.mjs</code>, keeping the Docker image minimal and auditable.</li>
      <li><strong>Strict static file safety:</strong> <code>server.mjs</code> validates paths with <code>realpath()</code>, blocks dotfiles, path traversal, and null bytes, and enforces same-site checks on mutating API routes.</li>
      <li><strong>Bounded concurrency:</strong> Vision, coaching, and YouTube imports cap in-flight requests to 4 simultaneous operations and abort upstream calls when the client disconnects.</li>
    </ul>`;

  return layout({
    title: 'Architecture — Solly Documentation',
    description: 'Technical architecture of Solly: browser client, local Docker Node.js 22 server, local Tesseract OCR, YouTube caption RAG, and optional AI providers.',
    relRoot: '../../',
    activeNav: 'architecture',
    pagePath: '/docs/architecture/',
    body: docsShell({
      relRoot: '../../',
      activeDoc: 'architecture',
      title: 'System Architecture',
      lead: 'How the browser workspace, local Node.js 22 server, local OCR, and optional AI providers fit together.',
      content,
    }),
  });
}

// ---------------------------------------------------------------------------
// Page 4: /docs/api/
// ---------------------------------------------------------------------------
function apiPage() {
  const content = `
    <p>All endpoints below are implemented directly in <code>server.mjs</code>. Mutating endpoints enforce same-site origin checks (<code>sameSite(req)</code>).</p>

    <h2>Health, Readiness &amp; Status</h2>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Method &amp; Path</th><th>Purpose</th><th>Response Summary</th></tr></thead>
        <tbody>
          <tr><td><code>GET /api/v1/health</code></td><td>Liveness probe</td><td><code>{ status: "ok", uptime_s }</code></td></tr>
          <tr><td><code>GET /api/v1/ready</code></td><td>Readiness &amp; mode check</td><td><code>{ status: "ready", mode: "ai_enabled" | "practice_only" }</code></td></tr>
          <tr><td><code>GET /api/v1/status</code><br/><code>GET /api/status</code></td><td>Configured provider capabilities (never returns keys)</td><td><code>{ visionConfigured, coachConfigured, model, geminiModel, localLabels, groqConfigured, ollamaVisionConfigured }</code></td></tr>
          <tr><td><code>GET /api/v1/knowledge/search?q=&amp;workflow=</code></td><td>Search bundled 12-app software playbooks</td><td><code>{ results: [playbook] }</code></td></tr>
        </tbody>
      </table>
    </div>

    <h2>Session Lifecycle</h2>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Method &amp; Path</th><th>Purpose</th><th>Notes</th></tr></thead>
        <tbody>
          <tr><td><code>POST /api/v1/sessions</code></td><td>Create a practice or live coaching session</td><td>Live mode requires <code>consent_version</code>. Supports <code>Idempotency-Key</code> header. Returns <code>201</code>.</td></tr>
          <tr><td><code>GET /api/v1/sessions/:id</code></td><td>Read session state &amp; event log</td><td>Returns public session object plus <code>events</code>.</td></tr>
          <tr><td><code>POST /api/v1/sessions/:id/activate</code></td><td>Transition session to <code>ACTIVE</code></td><td>Allows live capture once activated.</td></tr>
          <tr><td><code>POST /api/v1/sessions/:id/pause</code></td><td>Pause active capture</td><td>Transitions to <code>PAUSED</code> (<code>user_paused</code>).</td></tr>
          <tr><td><code>POST /api/v1/sessions/:id/resume</code></td><td>Resume paused session</td><td>Transitions back to <code>ACTIVE</code>.</td></tr>
          <tr><td><code>POST /api/v1/sessions/:id/stop</code></td><td>End session cleanly</td><td>Transitions through <code>STOPPING</code> to <code>STOPPED</code>.</td></tr>
          <tr><td><code>DELETE /api/v1/sessions/:id</code></td><td>Stop and remove session from memory</td><td>Returns <code>204 No Content</code>.</td></tr>
        </tbody>
      </table>
    </div>

    <h2>Coaching, Vision &amp; Tutorials</h2>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Method &amp; Path</th><th>Purpose</th><th>Auth &amp; Limits</th></tr></thead>
        <tbody>
          <tr><td><code>POST /api/v1/coach</code><br/><code>POST /api/coach</code></td><td>Answer software questions or return structured coach actions</td><td>Optional <code>Authorization: Bearer &lt;key&gt;</code>; 25s timeout; rate-limited; max 4 in-flight.</td></tr>
          <tr><td><code>POST /api/v1/vision</code><br/><code>POST /api/vision</code></td><td>Inspect a shared frame (cloud vision or local OCR label search)</td><td>Requires active live <code>session_id</code>; 35s timeout; auto-pauses session if <code>state === "sensitive"</code>.</td></tr>
          <tr><td><code>POST /api/v1/tutorials</code><br/><code>POST /api/learn-youtube</code></td><td>Import public YouTube captions or manual transcript for RAG</td><td>35s timeout; max 4 in-flight; retrieval only (no model weight changes).</td></tr>
        </tbody>
      </table>
    </div>

    <h2>Example Request</h2>
    ${codeBlock('Check server status locally', 'curl -s http://127.0.0.1:3000/api/v1/status')}`;

  return layout({
    title: 'REST API Reference — Solly Documentation',
    description: 'Verified REST API endpoints implemented in Solly server.mjs: health, sessions, vision, coach, knowledge search, and YouTube tutorials.',
    relRoot: '../../',
    activeNav: 'api',
    pagePath: '/docs/api/',
    body: docsShell({
      relRoot: '../../',
      activeDoc: 'api',
      title: 'REST API Reference',
      lead: 'Every HTTP endpoint exposed by server.mjs, including session state controls, vision checks, and tutorial ingestion.',
      content,
    }),
  });
}

// ---------------------------------------------------------------------------
// Page 5: /docs/environment/
// ---------------------------------------------------------------------------
function envPage() {
  const content = `
    <p>Solly requires <strong>zero environment variables</strong> to start and run Practice workshops or local Tesseract label search. Add provider keys only if you want cloud vision or hosted LLM coaching.</p>

    <h2>All Supported Environment Variables</h2>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Variable</th><th>Default</th><th>Scope &amp; Behavior</th></tr></thead>
        <tbody>
          <tr><td><code>SOLLY_HOST_PORT</code></td><td><code>3000</code></td><td>Host port mapped by <code>docker-compose.yml</code> on <code>127.0.0.1</code>.</td></tr>
          <tr><td><code>PORT</code> / <code>HOST</code></td><td><code>3000</code> / <code>0.0.0.0</code></td><td>Container listen port and bind address set in <code>Dockerfile</code>.</td></tr>
          <tr><td><code>SOLLY_LOCAL_LABELS</code></td><td><code>1</code> (in Docker)</td><td>Enables local Tesseract OCR (<code>Find a label</code>) inside the container.</td></tr>
          <tr><td><code>GROQ_API_KEY</code></td><td><em>empty</em></td><td>Groq key (<code>gsk_...</code>) for primary live vision and coaching.</td></tr>
          <tr><td><code>SOLLY_GROQ_MODEL</code></td><td><code>qwen/qwen3.8-27b</code></td><td>Primary Groq model ID.</td></tr>
          <tr><td><code>SOLLY_GROQ_VISION_BACKUPS</code></td><td><em>empty</em></td><td>Optional comma-separated backup Groq vision models.</td></tr>
          <tr><td><code>SOLLY_GROQ_TEXT_BACKUPS</code></td><td><code>llama-3.1-8b-instant</code></td><td>Backup Groq text models.</td></tr>
          <tr><td><code>OPENAI_API_KEY</code></td><td><em>empty</em></td><td>Optional OpenAI key (<code>sk-...</code>). Requests set <code>store: false</code>.</td></tr>
          <tr><td><code>SOLLY_VISION_MODEL</code></td><td><code>gpt-4.1-mini</code></td><td>OpenAI vision/coach model when <code>OPENAI_API_KEY</code> is set.</td></tr>
          <tr><td><code>GEMINI_API_KEY</code></td><td><em>empty</em></td><td>Optional Google Gemini key (<code>AIza...</code>).</td></tr>
          <tr><td><code>SOLLY_GEMINI_MODEL</code></td><td><code>gemini-2.5-flash</code></td><td>Gemini model when <code>GEMINI_API_KEY</code> is set.</td></tr>
          <tr><td><code>OLLAMA_MODEL</code></td><td><code>gemma3:1b</code></td><td>Optional local Ollama text model on the host.</td></tr>
          <tr><td><code>SOLLY_OLLAMA_VISION_MODEL</code></td><td><code>qwen3-vl:2b</code></td><td>Optional local Ollama vision model on the host.</td></tr>
          <tr><td><code>OLLAMA_URL</code></td><td><code>http://host.docker.internal:11434</code></td><td>Ollama base URL reachable from inside Docker.</td></tr>
        </tbody>
      </table>
    </div>

    <h2>Secret Hygiene</h2>
    <ul>
      <li>Never commit <code>.env</code> to Git. It is ignored by <code>.gitignore</code>.</li>
      <li><code>server.mjs</code> only applies server-side <code>.env</code> keys when the request host is <code>localhost</code> or <code>127.0.0.1</code>.</li>
      <li>Browser session keys are sent in the <code>Authorization: Bearer</code> header to your local Solly server and cleared when the session stops.</li>
    </ul>`;

  return layout({
    title: 'Environment Variables — Solly Documentation',
    description: 'Reference for all environment variables in Solly .env.example, docker-compose.yml, and Dockerfile.',
    relRoot: '../../',
    activeNav: 'environment',
    pagePath: '/docs/environment/',
    body: docsShell({
      relRoot: '../../',
      activeDoc: 'environment',
      title: 'Environment Variables',
      lead: 'Complete configuration reference from .env.example and docker-compose.yml, with localhost secret boundaries.',
      content,
    }),
  });
}

// ---------------------------------------------------------------------------
// Page 6: /docs/troubleshooting/
// ---------------------------------------------------------------------------
function troubleshootingPage() {
  const content = `
    <h2>Port 3000 is already in use</h2>
    <p>Set <code>SOLLY_HOST_PORT=3005</code> in <code>.env</code> and run <code>docker compose up -d</code>, then open <code>http://localhost:3005</code>.</p>

    <h2>Screen sharing button fails or is unavailable</h2>
    <ul>
      <li>Use desktop <strong>Google Chrome</strong> or <strong>Microsoft Edge</strong>.</li>
      <li>Open Solly via <code>http://localhost:3000</code> (or <code>https://</code> on a remote host). Browsers block <code>getDisplayMedia</code> on non-HTTPS remote origins.</li>
      <li>On macOS, grant Screen Recording permission to Chrome/Edge in System Settings and restart the browser.</li>
    </ul>

    <h2>Vision check returns 401 or provider error</h2>
    <ul>
      <li>Verify your key prefix matches the selected provider (Groq: <code>gsk_...</code>, OpenAI: <code>sk-...</code>, Gemini: <code>AIza...</code>).</li>
      <li>After editing <code>.env</code>, restart the container with <code>docker compose up -d</code> so Docker reloads environment variables.</li>
      <li>Confirm server visibility with <code>curl http://127.0.0.1:3000/api/v1/status</code>.</li>
    </ul>

    <h2>Local "Find a label" does not find a control</h2>
    <p>Local OCR uses English Tesseract (<code>tesseract-ocr-data-eng</code>) inside Docker. It locates visible English text labels (such as <em>Export</em> or <em>Match case</em>), not icon-only buttons or tiny low-contrast text. Use <em>Point at something</em> with a configured vision model for icon-only controls.</p>

    <h2>YouTube link import has no captions</h2>
    <p>Some videos disable or lack public captions. Paste the transcript manually into the transcript field inside <em>Groq key and software guides</em>, or select one of the bundled reference lessons.</p>

    <h2>Browser speech recognition or voice is missing for a language</h2>
    <p>Web Speech API recognition and TTS voices depend on your browser and operating system. Every spoken instruction also appears as text, and Wispr Flow dictation or typing remains available at all times.</p>`;

  return layout({
    title: 'Troubleshooting — Solly Documentation',
    description: 'Diagnose Docker ports, screen sharing permissions, API key errors, local OCR, YouTube captions, and browser voice issues in Solly.',
    relRoot: '../../',
    activeNav: 'troubleshooting',
    pagePath: '/docs/troubleshooting/',
    body: docsShell({
      relRoot: '../../',
      activeDoc: 'troubleshooting',
      title: 'Troubleshooting',
      lead: 'Practical fixes for common Docker, browser capture, API key, OCR, and speech issues.',
      content,
    }),
  });
}

// ---------------------------------------------------------------------------
// Page 7: /privacy/
// ---------------------------------------------------------------------------
function privacyPage() {
  const body = `<div class="container" style="padding:var(--space-7) 0 var(--space-9);max-width:860px;">
    <span class="eyebrow">Privacy &amp; Security</span>
    <h1>Privacy &amp; Security</h1>
    <p class="lead">This page describes what Solly actually does in code today — without unsupported claims.</p>

    <h2>Explicit screen-sharing consent</h2>
    <p>Solly never captures your screen automatically. Starting a live session requires accepting the screen-sharing notice (<code>consent_version</code>) and explicitly choosing a browser tab or window in your browser's native <code>getDisplayMedia</code> prompt.</p>

    <h2>Visible capture status &amp; stopping</h2>
    <p>While live screen sharing is active, Solly displays a persistent status indicator in the header alongside your browser's own sharing banner. Clicking <strong>Stop session</strong> (or ending sharing in the browser) immediately releases the media stream and transitions the server session to <code>STOPPED</code>.</p>

    <h2>Data minimisation &amp; zero disk retention</h2>
    <ul>
      <li>The local Solly server processes frames in memory and discards them after returning a response.</li>
      <li>No screenshots and no voice recordings are saved to disk by <code>server.mjs</code>.</li>
      <li>No server-side database is used; session state is held in memory and cleared when the container stops or when <code>DELETE /api/v1/sessions/:id</code> is called.</li>
      <li>Browser <code>localStorage</code> stores up to 10 recent YouTube tutorial imports on your device until you clear them.</li>
    </ul>

    <h2>AI provider processing &amp; sensitive screens</h2>
    <div class="callout callout-warn">
      <strong>Honest boundary:</strong> When you enable a cloud vision provider (Groq, OpenAI, or Gemini), each vision check sends the shared frame, your goal, language, and recent guidance through your local server to that provider using your API key. Sensitive-screen detection can occur only after a frame reaches the provider.
    </div>
    <ul>
      <li>Preview the shared window before running checks, and click <strong>Pause</strong> before opening password managers, OTPs, banking, or payment pages.</li>
      <li>When a provider returns <code>state: "sensitive"</code>, <code>server.mjs</code> automatically transitions the active session to <code>PAUSED</code>.</li>
      <li>OpenAI API requests explicitly set <code>store: false</code>.</li>
      <li>For zero cloud frame transmission, use <strong>Practice</strong> mode or local Docker <strong>Find a label</strong> OCR.</li>
    </ul>

    <h2>Account &amp; data deletion</h2>
    <p>Solly does not require user accounts and stores no personal data on remote Solly servers. Stopping your Docker container and clearing browser site data for <code>localhost:3000</code> removes all local session and tutorial state.</p>
  </div>`;

  return layout({
    title: 'Privacy & Security — Solly',
    description: 'Honest documentation of Solly screen-sharing consent, data retention, sensitive screens, and AI provider processing.',
    relRoot: '../',
    activeNav: 'privacy',
    pagePath: '/privacy/',
    body,
  });
}

// ---------------------------------------------------------------------------
// Page 8: /terms/
// ---------------------------------------------------------------------------
function termsPage() {
  const body = `<div class="container" style="padding:var(--space-7) 0 var(--space-9);max-width:860px;">
    <span class="eyebrow">Terms</span>
    <h1>Terms of Use</h1>
    <p class="lead">Plain-language terms for using the Solly open-source software and documentation website.</p>

    <h2>Software provided as-is</h2>
    <p>Solly is an early-stage software coaching project provided "as is", without warranty of any kind. AI-generated guidance and visual highlights can occasionally be inaccurate when software layouts change.</p>

    <h2>User responsibility</h2>
    <p>Solly coaches you step by step and does not click or type on your behalf. You remain responsible for reviewing every action, confirmation, and input before submitting forms, exporting files, or modifying data in third-party software.</p>

    <h2>Third-party software &amp; AI providers</h2>
    <p>Solly works alongside third-party applications (such as design editors, CRMs, and video editors) and is not affiliated with, endorsed by, or officially integrated with those vendors. When you supply an API key for Groq, OpenAI, or Gemini, your usage is governed by that provider's terms and quota limits.</p>
  </div>`;

  return layout({
    title: 'Terms of Use — Solly',
    description: 'Terms of use for Solly software and documentation.',
    relRoot: '../',
    activeNav: 'terms',
    pagePath: '/terms/',
    body,
  });
}

// ---------------------------------------------------------------------------
// Build & Verify
// ---------------------------------------------------------------------------
async function writeFileEnsured(relPath, content) {
  const full = path.join(DIST, relPath);
  await fs.mkdir(path.dirname(full), { recursive: true });
  await fs.writeFile(full, content, 'utf8');
}

async function copyAsset(src, destName) {
  const dest = path.join(DIST, 'assets', destName);
  await fs.mkdir(path.dirname(dest), { recursive: true });
  await fs.copyFile(src, dest);
}

async function verifyLinks() {
  const htmlFiles = [];
  async function walk(dir) {
    for (const ent of await fs.readdir(dir, { withFileTypes: true })) {
      const p = path.join(dir, ent.name);
      if (ent.isDirectory()) await walk(p);
      else if (ent.name.endsWith('.html')) htmlFiles.push(p);
    }
  }
  await walk(DIST);

  const missing = [];
  for (const file of htmlFiles) {
    const html = await fs.readFile(file, 'utf8');
    const dir = path.dirname(file);
    const re = /(?:href|src|poster)="([^"]+)"/g;
    let m;
    while ((m = re.exec(html)) !== null) {
      const raw = m[1];
      if (/^(https?:|mailto:|#)/i.test(raw)) continue;
      const clean = raw.split('#')[0].split('?')[0];
      if (!clean) continue;
      let target = path.resolve(dir, clean);
      try {
        const st = await fs.stat(target);
        if (st.isDirectory()) {
          await fs.stat(path.join(target, 'index.html'));
        }
      } catch {
        missing.push(`${path.relative(DIST, file)} -> ${raw}`);
      }
    }
  }
  if (missing.length) {
    throw new Error(`Broken internal links/assets:\n  ${missing.join('\n  ')}`);
  }
  return htmlFiles.length;
}

async function main() {
  await fs.rm(DIST, { recursive: true, force: true });
  await fs.mkdir(path.join(DIST, 'assets'), { recursive: true });

  // Content-hash CSS and JS so browsers never load stale cached styles/scripts
  const cssRaw = await fs.readFile(path.join(__dirname, 'src', 'styles', 'main.css'));
  const jsRaw  = await fs.readFile(path.join(__dirname, 'src', 'scripts', 'site.js'));
  const cssHash = crypto.createHash('sha256').update(cssRaw).digest('hex').slice(0, 8);
  const jsHash  = crypto.createHash('sha256').update(jsRaw).digest('hex').slice(0, 8);
  CSS_FILE = `main.${cssHash}.css`;
  JS_FILE  = `site.${jsHash}.js`;
  await fs.writeFile(path.join(DIST, 'assets', CSS_FILE), cssRaw);
  await fs.writeFile(path.join(DIST, 'assets', JS_FILE), jsRaw);
  await copyAsset(path.join(REPO_ROOT, 'public', 'solly-logo.png'), 'solly-logo.png');
  await copyAsset(path.join(REPO_ROOT, 'public', 'mark.svg'), 'favicon.svg');
  await copyAsset(path.join(__dirname, 'src', 'assets', 'studio-desktop.png'), 'studio-desktop.png');
  await copyAsset(path.join(__dirname, 'src', 'assets', 'demo-poster.jpg'), 'demo-poster.jpg');
  await copyAsset(path.join(__dirname, 'src', 'assets', 'launch-poster.jpg'), 'launch-poster.jpg');
  await copyAsset(path.join(__dirname, 'src', 'assets', 'wispr-poster.jpg'), 'wispr-poster.jpg');
  await copyAsset(path.join(REPO_ROOT, 'submission', 'Solly-Demo.mp4'), 'Solly-Demo.mp4');
  await copyAsset(path.join(REPO_ROOT, 'submission', 'Launch', 'Solly-Launch-Explainer-Ultimate.mp4'), 'Solly-Launch-Explainer-Ultimate.mp4');
  await copyAsset(path.join(REPO_ROOT, 'submission', 'Solly-WisprFlow-Explainer.mp4'), 'Solly-WisprFlow-Explainer.mp4');

  // Generate all pages
  const pages = [
    ['index.html', homePage()],
    ['docs/docker/index.html', dockerPage()],
    ['docs/architecture/index.html', architecturePage()],
    ['docs/api/index.html', apiPage()],
    ['docs/environment/index.html', envPage()],
    ['docs/troubleshooting/index.html', troubleshootingPage()],
    ['privacy/index.html', privacyPage()],
    ['terms/index.html', termsPage()],
  ];
  for (const [rel, html] of pages) {
    await writeFileEnsured(rel, html);
  }

  // Sitemap & robots.txt
  const routes = ['/', '/docs/docker/', '/docs/architecture/', '/docs/api/', '/docs/environment/', '/docs/troubleshooting/', '/privacy/', '/terms/'];
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes.map((u) => `  <url><loc>${SITE_URL}${u}</loc></url>`).join('\n')}\n</urlset>\n`;
  await writeFileEnsured('sitemap.xml', sitemap);
  await writeFileEnsured('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`);

  const count = await verifyLinks();
  console.log(`Built ${count} pages into website/dist with 0 broken links or assets.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
