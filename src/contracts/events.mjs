// Shared event types, error codes, and request/command validators.

export const EventType = Object.freeze({
  SESSION_STARTED: 'session.started',
  COMMAND_RECEIVED: 'command.received',
  PERCEPTION_UPDATED: 'perception.updated',
  GUIDANCE_READY: 'guidance.ready',
  TARGET_GROUNDED: 'target.grounded',
  STEP_VERIFIED: 'step.verified',
  SESSION_PAUSED: 'session.paused',
  SESSION_RESUMED: 'session.resumed',
  SESSION_STOPPED: 'session.stopped',
});

export const ErrorCode = Object.freeze({
  SESSION_EXPIRED: 'SESSION_EXPIRED',
  SESSION_NOT_FOUND: 'SESSION_NOT_FOUND',
  CONSENT_REQUIRED: 'CONSENT_REQUIRED',
  CAPTURE_BLOCKED: 'CAPTURE_BLOCKED',
  INVALID_COMMAND: 'INVALID_COMMAND',
  INVALID_COMMAND_LENGTH: 'INVALID_COMMAND_LENGTH',
  INVALID_TRANSITION: 'INVALID_TRANSITION',
  PROVIDER_TIMEOUT: 'PROVIDER_TIMEOUT',
  INVALID_MODEL_OUTPUT: 'INVALID_MODEL_OUTPUT',
});

export const CONSENT_VERSION = 'solly-screen-consent-v1';

export const InputMode = Object.freeze({
  WISPR: 'wispr_dictation',
  NATIVE: 'solly_native_voice',
  TYPED: 'typed',
  DISABLED: 'disabled',
});

export function validateCommand(payload) {
  if (!payload || typeof payload.text !== 'string') {
    const err = new Error('Command text is required.');
    err.code = ErrorCode.INVALID_COMMAND;
    throw err;
  }
  const text = payload.text.trim();
  if (!text || text.length > 2000) {
    const err = new Error('Command text must be between 1 and 2000 characters.');
    err.code = ErrorCode.INVALID_COMMAND_LENGTH;
    throw err;
  }
  const allowedModes = Object.values(InputMode);
  const inputMode = allowedModes.includes(payload.inputMode) ? payload.inputMode : InputMode.TYPED;
  return {
    text,
    inputMode,
    language: typeof payload.language === 'string' && payload.language.trim() ? payload.language.trim() : 'auto',
  };
}

export function createEventEnvelope({ sessionId, sequence, type, payload = {} }) {
  return {
    event_id: `evt_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`,
    session_id: sessionId,
    sequence,
    type,
    created_at: new Date().toISOString(),
    payload,
  };
}
