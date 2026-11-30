// Explicit deterministic session state machine with consent & terminal-stop invariants.
import crypto from 'node:crypto';
import { CONSENT_VERSION, ErrorCode, EventType, InputMode, createEventEnvelope } from '../contracts/events.mjs';

export const SessionState = Object.freeze({
  IDLE: 'idle',
  CONSENT_PENDING: 'consent_pending',
  ACTIVE: 'active',
  PAUSED: 'paused',
  STOPPING: 'stopping',
  STOPPED: 'stopped',
});

const ALLOWED = Object.freeze({
  [SessionState.IDLE]: new Set([SessionState.CONSENT_PENDING]),
  [SessionState.CONSENT_PENDING]: new Set([SessionState.ACTIVE, SessionState.IDLE, SessionState.STOPPING]),
  [SessionState.ACTIVE]: new Set([SessionState.PAUSED, SessionState.STOPPING]),
  [SessionState.PAUSED]: new Set([SessionState.ACTIVE, SessionState.STOPPING]),
  [SessionState.STOPPING]: new Set([SessionState.STOPPED]),
  [SessionState.STOPPED]: new Set(),
});

export class CoachingSession {
  constructor({ id = `ses_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`, ownerId = 'local', platform = 'web', mode = 'practice', locale = 'en-IN', inputMode = InputMode.WISPR, ttlSeconds = 3600 } = {}) {
    this.id = id;
    this.ownerId = ownerId;
    this.platform = platform;
    this.mode = mode;
    this.locale = locale;
    this.inputMode = inputMode;
    this.state = SessionState.IDLE;
    this.consentVersion = null;
    this.consentAt = null;
    this.startedAt = new Date().toISOString();
    this.endedAt = null;
    this.expiresAt = new Date(Date.now() + ttlSeconds * 1000).toISOString();
    this.sequence = 0;
    this.pauseReason = null;
    this.events = [];
  }

  isExpired(now = Date.now()) {
    return now > Date.parse(this.expiresAt);
  }

  canCapture() {
    return this.state === SessionState.ACTIVE && !this.isExpired();
  }

  nextSequence() {
    this.sequence += 1;
    return this.sequence;
  }

  recordEvent(type, payload = {}) {
    const evt = createEventEnvelope({
      sessionId: this.id,
      sequence: this.nextSequence(),
      type,
      payload,
    });
    this.events.push(evt);
    if (this.events.length > 50) this.events.shift();
    return evt;
  }

  transition(target, { consentVersion = null, reason = null } = {}) {
    if (!ALLOWED[this.state]?.has(target)) {
      const err = new Error(`Invalid transition: ${this.state} -> ${target}`);
      err.code = ErrorCode.INVALID_TRANSITION;
      throw err;
    }
    if (target === SessionState.CONSENT_PENDING && consentVersion && consentVersion !== CONSENT_VERSION) {
      const err = new Error('Please review the current screen capture notice.');
      err.code = ErrorCode.CONSENT_REQUIRED;
      throw err;
    }
    if (target === SessionState.ACTIVE && !this.consentAt && this.state === SessionState.CONSENT_PENDING) {
      this.consentVersion = consentVersion || CONSENT_VERSION;
      this.consentAt = new Date().toISOString();
    }
    this.state = target;
    if (target === SessionState.PAUSED) {
      this.pauseReason = reason || 'user_paused';
      this.recordEvent(EventType.SESSION_PAUSED, { reason: this.pauseReason });
    } else if (target === SessionState.ACTIVE) {
      const wasPaused = Boolean(this.pauseReason);
      this.pauseReason = null;
      this.recordEvent(wasPaused ? EventType.SESSION_RESUMED : EventType.SESSION_STARTED, { locale: this.locale, inputMode: this.inputMode });
    } else if (target === SessionState.STOPPED) {
      this.endedAt = new Date().toISOString();
      this.pauseReason = null;
      this.recordEvent(EventType.SESSION_STOPPED, { reason: reason || 'user_stopped' });
    }
    return this;
  }

  toPublicJSON() {
    return {
      session_id: this.id,
      platform: this.platform,
      mode: this.mode,
      locale: this.locale,
      input_mode: this.inputMode,
      state: this.state,
      consent_version: this.consentVersion,
      consent_at: this.consentAt,
      started_at: this.startedAt,
      ended_at: this.endedAt,
      expires_at: this.expiresAt,
      sequence: this.sequence,
      pause_reason: this.pauseReason,
    };
  }
}

export class SessionStore {
  constructor() {
    this.sessions = new Map();
    this.idempotency = new Map();
  }

  create({ ownerId = 'local', platform = 'web', mode = 'practice', locale = 'en-IN', inputMode = InputMode.WISPR, consentVersion = CONSENT_VERSION, idempotencyKey = '' } = {}) {
    if (consentVersion !== CONSENT_VERSION) {
      const err = new Error('Please review the current screen capture notice.');
      err.code = ErrorCode.CONSENT_REQUIRED;
      throw err;
    }
    if (idempotencyKey && this.idempotency.has(idempotencyKey)) {
      const existing = this.sessions.get(this.idempotency.get(idempotencyKey));
      if (existing) return existing;
    }
    const session = new CoachingSession({ ownerId, platform, mode, locale, inputMode });
    session.transition(SessionState.CONSENT_PENDING, { consentVersion });
    this.sessions.set(session.id, session);
    if (idempotencyKey) this.idempotency.set(idempotencyKey, session.id);
    if (this.sessions.size > 500) {
      const oldestKey = this.sessions.keys().next().value;
      this.sessions.delete(oldestKey);
    }
    return session;
  }

  get(id) {
    return this.sessions.get(id) || null;
  }

  delete(id) {
    return this.sessions.delete(id);
  }
}
