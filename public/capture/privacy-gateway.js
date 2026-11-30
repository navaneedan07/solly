// Client-side privacy gateway enforced BEFORE any screen frame or DOM snapshot leaves the browser.

const SENSITIVE_TEXT_PATTERNS = [
  /\b(password|passcode|one[- ]time password|otp|cvv|pin code|recovery phrase|seed phrase)\b/i,
  /\b(credit card|debit card|card number|bank account|netbanking|upi pin)\b/i,
  /\b\d{4}[-\s]?\d{4}[-\s]?\d{4}[-\s]?\d{4}\b/, // 16-digit card pattern
  /\b[A-Z]{5}\d{4}[A-Z]\b/, // Indian PAN format
  /\b\d{4}\s\d{4}\s\d{4}\b/, // 12-digit Aadhaar format
];

const SENSITIVE_DOM_ATTRS = /password|passcode|otp|cc-number|cc-csc|card|cvv|pan|aadhaar|secret|token/i;

export function containsSensitiveText(text) {
  const s = String(text || '');
  return SENSITIVE_TEXT_PATTERNS.some(re => re.test(s));
}

export function redactDom(elements = []) {
  if (!Array.isArray(elements)) return [];
  const safe = [];
  for (const el of elements.slice(0, 120)) {
    if (!el || typeof el !== 'object') continue;
    const type = String(el.type || '').toLowerCase();
    const ac = String(el.autocomplete || '').toLowerCase();
    const label = String(el.label || '').slice(0, 160);
    if (type === 'password' || type === 'hidden') continue;
    if (SENSITIVE_DOM_ATTRS.test(ac) || SENSITIVE_DOM_ATTRS.test(label) || containsSensitiveText(label)) continue;
    // Strip any raw input values — only accessible role, label, and geometry cross the boundary.
    safe.push({
      tag: String(el.tag || '').slice(0, 24),
      role: el.role ? String(el.role).slice(0, 32) : null,
      label,
      rect: el.rect && typeof el.rect === 'object'
        ? { x: Number(el.rect.x) || 0, y: Number(el.rect.y) || 0, width: Number(el.rect.width) || 0, height: Number(el.rect.height) || 0 }
        : null,
    });
  }
  return safe;
}

export function buildSafePerception({ session, domSnapshot = [], frame = null, origin = '', pageTitle = '', policy = {} } = {}) {
  if (!session?.userStarted || session.status !== 'active') {
    const err = new Error('Screen capture is not authorized or is currently paused.');
    err.code = 'CAPTURE_NOT_AUTHORIZED';
    throw err;
  }
  const blocked = Array.isArray(policy.blockedOrigins) ? policy.blockedOrigins : [];
  if (origin && blocked.some(b => origin.toLowerCase().includes(String(b).toLowerCase()))) {
    const err = new Error('Capture is blocked on this domain by privacy policy.');
    err.code = 'ORIGIN_BLOCKED';
    throw err;
  }
  if (containsSensitiveText(pageTitle)) {
    const err = new Error('Sensitive page detected. Screen transmission paused.');
    err.code = 'SENSITIVE_CONTENT_BLOCKED';
    throw err;
  }
  return {
    session_id: session.id || null,
    origin: String(origin || '').slice(0, 200),
    elements: redactDom(domSnapshot),
    frame,
  };
}
