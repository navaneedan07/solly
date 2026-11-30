// Solly Chrome/Edge MV3 content script: accessible DOM snapshot + highlight-only overlay.
// NEVER reads input values, passwords, cookies, or storage. NEVER clicks or mutates page state.

const SENSITIVE_PATTERN = /password|passcode|otp|cc-number|cc-csc|cvv|card|pan|aadhaar|secret|token/i;

function collectVisibleControls() {
  const selectors = 'button,a,input,textarea,select,[role=button],[role=link]';
  return [...document.querySelectorAll(selectors)]
    .filter(el => {
      const type = (el.getAttribute('type') || '').toLowerCase();
      const ac = (el.getAttribute('autocomplete') || '').toLowerCase();
      if (type === 'password' || type === 'hidden' || SENSITIVE_PATTERN.test(ac)) return false;
      const r = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none';
    })
    .slice(0, 120)
    .map((el, index) => {
      const r = el.getBoundingClientRect();
      const rawLabel = (
        el.getAttribute('aria-label') ||
        el.getAttribute('placeholder') ||
        el.innerText ||
        el.getAttribute('title') ||
        ''
      ).trim().slice(0, 160);
      if (SENSITIVE_PATTERN.test(rawLabel)) return null;
      return {
        index,
        tag: el.tagName.toLowerCase(),
        role: el.getAttribute('role'),
        label: rawLabel,
        rect: { x: Math.round(r.x), y: Math.round(r.y), width: Math.round(r.width), height: Math.round(r.height) },
      };
    })
    .filter(Boolean);
}

function showHighlight(rect, label) {
  document.getElementById('solly-highlight')?.remove();
  if (!rect || rect.width <= 0 || rect.height <= 0) return;
  const node = document.createElement('div');
  node.id = 'solly-highlight';
  node.textContent = String(label || '').slice(0, 55);
  Object.assign(node.style, {
    position: 'fixed',
    zIndex: '2147483647',
    pointerEvents: 'none',
    left: `${rect.x}px`,
    top: `${rect.y}px`,
    width: `${rect.width}px`,
    height: `${rect.height}px`,
    border: '3px solid #16a34a',
    borderRadius: '8px',
    boxShadow: '0 0 0 9999px rgba(15,23,42,.10)',
    color: '#0f5148',
    font: '600 12px/1.2 system-ui, sans-serif',
  });
  document.documentElement.appendChild(node);
}

function clearHighlight() {
  document.getElementById('solly-highlight')?.remove();
}

window.addEventListener('scroll', clearHighlight, { passive: true });
window.addEventListener('resize', clearHighlight, { passive: true });

if (typeof chrome !== 'undefined' && chrome.runtime?.onMessage) {
  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg?.type === 'SOLLY_GET_VISIBLE_CONTROLS') {
      sendResponse({ controls: collectVisibleControls() });
    } else if (msg?.type === 'SOLLY_SHOW_HIGHLIGHT') {
      showHighlight(msg.rect, msg.label);
      sendResponse({ ok: true });
    } else if (msg?.type === 'SOLLY_CLEAR_HIGHLIGHT') {
      clearHighlight();
      sendResponse({ ok: true });
    }
  });
}
