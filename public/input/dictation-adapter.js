// Focus-safe DictationInputAdapter for Wispr Flow and system dictation tools.
// Never steals focus from user forms/canvases; tracks IME composition, paste, and focus loss.

export class DictationInputAdapter {
  constructor({ input, onTranscript = () => {}, onStatus = () => {}, idleMs = 700, minChars = 4, autoSend = false } = {}) {
    this.input = input;
    this.onTranscript = onTranscript;
    this.onStatus = onStatus;
    this.idleMs = idleMs;
    this.minChars = minChars;
    this.autoSend = autoSend;
    this.timer = null;
    this.enabled = false;
    this.composing = false;
    this.lastLength = 0;
    this.burst = false;
    this.state = 'disabled';
  }

  setState(next) {
    if (this.state === next) return;
    this.state = next;
    this.onStatus(next);
  }

  setAutoSend(value) {
    this.autoSend = Boolean(value);
  }

  enable() {
    if (this.enabled || !this.input) return;
    this.enabled = true;
    this.lastLength = this.input.value.length;
    this.burst = false;
    this.input.addEventListener('compositionstart', this.onCompStart);
    this.input.addEventListener('compositionend', this.onCompEnd);
    this.input.addEventListener('input', this.onInput);
    this.input.addEventListener('paste', this.onPaste);
    this.input.addEventListener('focus', this.onFocus);
    this.input.addEventListener('blur', this.onBlur);
    this.setState(typeof document !== 'undefined' && document.activeElement === this.input ? 'focused' : 'ready');
  }

  disable() {
    if (!this.enabled || !this.input) return;
    this.enabled = false;
    clearTimeout(this.timer);
    this.burst = false;
    this.composing = false;
    this.input.removeEventListener('compositionstart', this.onCompStart);
    this.input.removeEventListener('compositionend', this.onCompEnd);
    this.input.removeEventListener('input', this.onInput);
    this.input.removeEventListener('paste', this.onPaste);
    this.input.removeEventListener('focus', this.onFocus);
    this.input.removeEventListener('blur', this.onBlur);
    this.setState('disabled');
  }

  cancelPending() {
    clearTimeout(this.timer);
    this.burst = false;
    if (this.enabled) this.setState('ready');
  }

  syncLength() {
    this.lastLength = this.input ? this.input.value.length : 0;
    this.burst = false;
    clearTimeout(this.timer);
  }

  onFocus = () => {
    if (this.enabled) this.setState('focused');
  };

  onBlur = () => {
    clearTimeout(this.timer);
    this.burst = false;
    if (this.enabled) this.setState('unfocused');
  };

  onCompStart = () => {
    this.composing = true;
  };

  onCompEnd = () => {
    this.composing = false;
    this.onInput({ isComposing: false, inputType: 'insertCompositionText' });
  };

  onPaste = () => {
    if (!this.enabled) return;
    this.burst = true;
    this.scheduleCapture('paste');
  };

  onInput = (event) => {
    if (!this.enabled || this.composing || event?.isComposing) return;
    const value = this.input.value;
    const delta = value.length - this.lastLength;
    this.lastLength = value.length;
    if (delta >= 6) this.burst = true;
    if (!value.trim()) {
      clearTimeout(this.timer);
      this.burst = false;
      this.setState('focused');
      return;
    }
    if (this.burst) {
      this.scheduleCapture(event?.inputType || 'input');
    }
  };

  scheduleCapture(source) {
    clearTimeout(this.timer);
    this.setState('receiving');
    this.timer = setTimeout(() => {
      if (!this.enabled) return;
      const text = this.input.value.trim();
      const wasBurst = this.burst;
      this.burst = false;
      if (!wasBurst || text.length < this.minChars || !/\s/.test(text)) {
        this.setState('focused');
        return;
      }
      this.setState('transcript_ready');
      this.onTranscript({ text, source, autoSend: this.autoSend });
    }, this.idleMs);
  }
}
