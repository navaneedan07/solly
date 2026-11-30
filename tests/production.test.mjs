import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from '../server.mjs';
import { CoachingSession, SessionState } from '../src/engine/state-machine.mjs';
import { CONSENT_VERSION, ErrorCode, validateCommand } from '../src/contracts/events.mjs';
import { buildSafePerception, containsSensitiveText, redactDom } from '../public/capture/privacy-gateway.js';

const jpeg = 'data:image/jpeg;base64,/9j/2Q==';

test('session state machine enforces consent before active and terminal stopped state', () => {
  const s = new CoachingSession({ id: 'ses_test1', ownerId: 'u1' });
  assert.throws(() => s.transition(SessionState.ACTIVE), { code: ErrorCode.INVALID_TRANSITION });
  assert.throws(() => s.transition(SessionState.CONSENT_PENDING, { consentVersion: 'wrong-v0' }), { code: ErrorCode.CONSENT_REQUIRED });

  s.transition(SessionState.CONSENT_PENDING, { consentVersion: CONSENT_VERSION });
  assert.equal(s.canCapture(), false);
  s.transition(SessionState.ACTIVE);
  assert.equal(s.canCapture(), true);
  assert.ok(s.consentAt);

  s.transition(SessionState.PAUSED, { reason: 'user_paused' });
  assert.equal(s.canCapture(), false);

  s.transition(SessionState.ACTIVE);
  assert.equal(s.canCapture(), true);

  s.transition(SessionState.STOPPING);
  s.transition(SessionState.STOPPED);
  assert.equal(s.canCapture(), false);
  assert.throws(() => s.transition(SessionState.ACTIVE), { code: ErrorCode.INVALID_TRANSITION });
});

test('validateCommand rejects empty or oversized commands and preserves metadata', () => {
  assert.throws(() => validateCommand({ text: '   ' }), { code: ErrorCode.INVALID_COMMAND_LENGTH });
  assert.throws(() => validateCommand({ text: 'a'.repeat(2001) }), { code: ErrorCode.INVALID_COMMAND_LENGTH });
  const ok = validateCommand({ text: 'Open Customers', inputMode: 'wispr_dictation', language: 'ta' });
  assert.deepEqual(ok, { text: 'Open Customers', inputMode: 'wispr_dictation', language: 'ta' });
});

test('client privacy gateway blocks unauthorized capture, blocked origins, and sensitive DOM/text', () => {
  assert.throws(
    () => buildSafePerception({ session: { id: 's1', userStarted: true, status: 'paused' }, frame: jpeg }),
    { code: 'CAPTURE_NOT_AUTHORIZED' }
  );
  assert.throws(
    () => buildSafePerception({
      session: { id: 's1', userStarted: true, status: 'active' },
      origin: 'https://netbanking.example.com',
      policy: { blockedOrigins: ['netbanking'] },
      frame: jpeg,
    }),
    { code: 'ORIGIN_BLOCKED' }
  );
  assert.throws(
    () => buildSafePerception({
      session: { id: 's1', userStarted: true, status: 'active' },
      pageTitle: 'Enter your OTP and Password',
      frame: jpeg,
    }),
    { code: 'SENSITIVE_CONTENT_BLOCKED' }
  );
  assert.equal(containsSensitiveText('PAN ABCDE1234F'), true);
  assert.equal(containsSensitiveText('Aadhaar 1234 5678 9012'), true);

  const safeDom = redactDom([
    { tag: 'input', type: 'password', label: 'Password', value: 'supersecret' },
    { tag: 'input', type: 'text', autocomplete: 'cc-number', label: 'Card', value: '4111' },
    { tag: 'button', role: 'button', label: 'Create Lead', value: 'should-be-stripped', rect: { x: 10, y: 20, width: 100, height: 40 } },
  ]);
  assert.equal(safeDom.length, 1);
  assert.equal(safeDom[0].label, 'Create Lead');
  assert.equal('value' in safeDom[0], false);
});

test('versioned /api/v1 health, ready, knowledge provenance, and session lifecycle gate vision capture', async t => {
  const server = createServer({
    env: { OPENAI_API_KEY: 'test-key' },
    fetchImpl: async () => Response.json({
      output: [{ type: 'message', content: [{ type: 'output_text', text: JSON.stringify({ state: 'target', confidence: 0.95, box: { x: 0.1, y: 0.1, w: 0.1, h: 0.05 }, label: 'New Lead', observation: '' }) }] }],
    }),
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => { server.close(resolve); server.closeAllConnections(); }));
  const base = `http://127.0.0.1:${server.address().port}`;

  // Health & readiness
  const health = await (await fetch(`${base}/api/v1/health`)).json();
  assert.equal(health.status, 'ok');
  const ready = await (await fetch(`${base}/api/v1/ready`)).json();
  assert.equal(ready.status, 'ready');

  // Knowledge provenance
  const kb = await (await fetch(`${base}/api/v1/knowledge/search?q=sticky+note+miro`)).json();
  assert.equal(kb.results.length, 1);
  assert.equal(kb.results[0].app, 'Miro');
  assert.equal(kb.results[0].provenance.version, '2026-11');

  // Create session requires valid consent version
  const badConsent = await fetch(`${base}/api/v1/sessions`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ platform: 'web', mode: 'live', locale: 'ta-IN', consent_version: 'old' }),
  });
  assert.equal(badConsent.status, 400);

  // Create with Idempotency-Key returns same session_id
  const createHeaders = { 'Content-Type': 'application/json', 'Idempotency-Key': 'idem-123' };
  const body = JSON.stringify({ platform: 'web', mode: 'live', locale: 'ta-IN', consent_version: CONSENT_VERSION });
  const s1 = await (await fetch(`${base}/api/v1/sessions`, { method: 'POST', headers: createHeaders, body })).json();
  const s2 = await (await fetch(`${base}/api/v1/sessions`, { method: 'POST', headers: createHeaders, body })).json();
  assert.equal(s1.session_id, s2.session_id);
  assert.equal(s1.state, 'consent_pending');

  // Vision blocked before activate
  const preActivate = await fetch(`${base}/api/v1/vision`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ session_id: s1.session_id, step: 'customers', frame: jpeg }),
  });
  assert.equal(preActivate.status, 409);

  // Activate -> Vision succeeds
  await fetch(`${base}/api/v1/sessions/${s1.session_id}/activate`, { method: 'POST' });
  const okVision = await fetch(`${base}/api/v1/vision`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ session_id: s1.session_id, step: 'customers', frame: jpeg }),
  });
  assert.equal(okVision.status, 200);

  // Pause -> Vision blocked with 409 CAPTURE_BLOCKED
  await fetch(`${base}/api/v1/sessions/${s1.session_id}/pause`, { method: 'POST' });
  const pausedVision = await fetch(`${base}/api/v1/vision`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ session_id: s1.session_id, step: 'customers', frame: jpeg }),
  });
  assert.equal(pausedVision.status, 409);
  assert.equal((await pausedVision.json()).code, ErrorCode.CAPTURE_BLOCKED);

  // Delete session -> 204
  const del = await fetch(`${base}/api/v1/sessions/${s1.session_id}`, { method: 'DELETE' });
  assert.equal(del.status, 204);
});

test('sets CSP, X-Frame-Options, X-Request-ID, enforces per-IP rate limits, and ingests user-supplied transcripts', async t => {
  const server = createServer({
    env: { OPENAI_API_KEY: 'test-key' },
    rateLimitPerMin: 2,
    fetchImpl: async (url) => {
      if (String(url).includes('oembed')) {
        return Response.json({ title: 'Figma Auto Layout Deep Dive', author_name: 'DesignCourse' });
      }
      return Response.json({
        output: [{ type: 'message', content: [{ type: 'output_text', text: JSON.stringify({ answer: 'Unsure which button you mean.', action: 'hint', language: 'en', confidence: 0.35 }) }] }],
      });
    },
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => { server.close(resolve); server.closeAllConnections(); }));
  const base = `http://127.0.0.1:${server.address().port}`;

  // Security headers
  const home = await fetch(`${base}/`);
  assert.equal(home.headers.get('x-frame-options'), 'DENY');
  assert.match(home.headers.get('content-security-policy'), /frame-ancestors 'none'/);
  assert.ok(home.headers.get('x-request-id'));

  // Low-confidence coach output is downgraded to clarify
  const c1 = await fetch(`${base}/api/v1/coach`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question: 'click that thing', workflow: 'any', language: 'en' }),
  });
  assert.equal(c1.status, 200);
  const d1 = await c1.json();
  assert.equal(d1.action, 'clarify');

  // Second request succeeds, third hits per-IP rate limit (429 RATE_LIMITED)
  const c2 = await fetch(`${base}/api/v1/coach`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question: 'second call', workflow: 'any', language: 'en' }),
  });
  assert.equal(c2.status, 200);
  const c3 = await fetch(`${base}/api/v1/coach`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question: 'third call', workflow: 'any', language: 'en' }),
  });
  assert.equal(c3.status, 429);
  assert.equal((await c3.json()).code, 'RATE_LIMITED');

  // User-supplied YouTube transcript ingestion
  const yt = await fetch(`${base}/api/v1/tutorials`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      url: 'https://www.youtube.com/watch?v=az7lowfa5kM',
      transcript: 'Step 1: Select both buttons and press Shift+A to enable Auto Layout in Figma.',
    }),
  });
  assert.equal(yt.status, 200);
  const ytData = await yt.json();
  assert.equal(ytData.source_type, 'youtube_user_supplied');
  assert.match(ytData.summary, /Shift\+A/);
  assert.ok(ytData.ingested_at);
});
