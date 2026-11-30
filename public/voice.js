const locales = {
  en: 'en-IN', ta: 'ta-IN', tanglish: 'en-IN', hi: 'hi-IN', hinglish: 'en-IN',
  kn: 'kn-IN', ml: 'ml-IN', te: 'te-IN', mr: 'mr-IN', bn: 'bn-IN',
  gu: 'gu-IN', pa: 'pa-IN', or: 'or-IN', ur: 'ur-IN',
};
const voiceStrings = {
  unavailable: ['Voice input is unavailable in this browser. Type or dictate with Wispr Flow below.', 'இந்த உலாவியில் குரல் உள்ளீடு இல்லை. கீழே தட்டச்சு செய்யவும்.', 'इस ब्राउज़र में वॉइस इनपुट उपलब्ध नहीं है। नीचे टाइप करें।'],
  twoFailures: ['Take your time — you can keep speaking, dictate with Wispr Flow, or type below.', 'நிதானமாகப் பேசுங்கள் அல்லது கீழே தட்டச்சு செய்து Send அழுத்தவும்.', 'आराम से बोलें या नीचे टाइप करके Send दबाएँ।'],
  silence: ['Still listening whenever you’re ready, or type below.', 'நான் கேட்கத் தயாராக இருக்கிறேன், பேசுங்கள் அல்லது கீழே எழுதவும்.', 'मैं सुनने के लिए तैयार हूँ, जब चाहें बोलें या नीचे टाइप करें।'],
  listening: ['Listening… take your time (auto-sends after a short pause)', 'கேட்கிறேன்… நிதானமாகப் பேசுங்கள்', 'सुन रहा हूँ… आराम से पूरा बोलें'],
  waitingMic: ['Starting microphone…', 'மைக்ரோஃபோன் தொடங்குகிறது…', 'माइक्रोफ़ोन शुरू हो रहा है…'],
  lowConf: ['Check the transcript below and press Send if it looks right.', 'உரையைச் சரிபார்த்து Send அழுத்தவும்.', 'नीचे टेक्स्ट जाँच लें और सही हो तो Send दबाएँ।'],
  micError: ['Microphone unavailable. Type or dictate with Wispr Flow below.', 'மைக்ரோஃபோன் கிடைக்கவில்லை. கீழே தட்டச்சு செய்யவும்.', 'माइक्रोफ़ोन उपलब्ध नहीं है। नीचे टाइप करें।'],
  startError: ['Voice input could not start. Type below.', 'குரல் உள்ளீட்டைத் தொடங்க முடியவில்லை. கீழே எழுதவும்.', 'वॉइस इनपुट शुरू नहीं हो सका। नीचे टाइप करें।'],
};
const vMsg = (key, lang) => voiceStrings[key][{ en: 0, ta: 1, hi: 2 }[lang] ?? 0];
export function cleanSpeech(raw) {
  return String(raw || '')
    .replace(/\b(uh+|um+|erm+|hmm+)\b/gi, ' ')
    .replace(/\s+/gu, ' ')
    .trim();
}
let clipLookup;
export function setClipLookup(lookup) { clipLookup = lookup; }

export function createVoice({ onDraft, onFinal = () => {}, onFeedback, onListening, onSpeaking = () => {} }) {
  let current = null, audio = null, silence, commitTimer, resumeTimer;
  let generation = 0, failures = 0, muted = false, utterance = null;
  let handsFree = false, activeLang = 'en', speaking = false;
  let draftText = '', lowConfidence = false;
  const synth = window.speechSynthesis;
  synth?.getVoices();

  function clearTimers() {
    clearTimeout(silence);
    clearTimeout(commitTimer);
    clearTimeout(resumeTimer);
  }
  function quiet() {
    generation++;
    clearTimeout(resumeTimer);
    synth?.cancel();
    utterance = null;
    if (audio) { audio.pause(); audio = null; }
    speaking = false;
    onSpeaking(false);
  }
  function endInput(disableHandsFree = false) {
    if (disableHandsFree) handsFree = false;
    clearTimeout(silence);
    clearTimeout(commitTimer);
    draftText = '';
    lowConfidence = false;
    if (current) {
      const old = current;
      current = null;
      old.onresult = old.onerror = old.onend = null;
      try { old.abort(); } catch {}
    }
    onListening(false);
  }
  function scheduleResume() {
    clearTimeout(resumeTimer);
    if (!handsFree || current || speaking) return;
    resumeTimer = setTimeout(() => {
      if (handsFree && !current && !speaking) startRecognizer(activeLang);
    }, 200);
  }
  function speak(text, lang) {
    activeLang = lang || activeLang;
    // Never interrupt the user if they are actively speaking!
    if (current && draftText) return;
    const wasListening = Boolean(current);
    if (wasListening) endInput(false);
    quiet();
    if (muted) { scheduleResume(); return; }
    const id = generation;
    const finishSpeaking = () => {
      if (id !== generation) return;
      speaking = false;
      onSpeaking(false);
      scheduleResume();
    };
    function playClip() {
      if (id !== generation || muted) return;
      const src = clipLookup?.(text, lang);
      if (!src) { finishSpeaking(); return; }
      audio = new Audio(src);
      audio.onplay = () => { if (id === generation) { speaking = true; onSpeaking(true); } };
      audio.onended = audio.onerror = finishSpeaking;
      audio.play().catch(finishSpeaking);
    }
    const baseLang = (locales[lang] || 'en-IN').split('-')[0].toLowerCase();
    const voice = synth?.getVoices().find(v => v.lang.toLowerCase().split(/[-_]/)[0] === baseLang);
    if (!voice && clipLookup?.(text, lang)) { playClip(); return; }
    if (!synth || !window.SpeechSynthesisUtterance) { playClip(); return; }
    utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = locales[lang] || 'en-IN';
    utterance.rate = 1.04;
    if (voice) utterance.voice = voice;
    utterance.onstart = () => { if (id === generation) { speaking = true; onSpeaking(true); } };
    utterance.onend = finishSpeaking;
    utterance.onerror = e => {
      if (id !== generation) return;
      speaking = false;
      onSpeaking(false);
      if (!['canceled', 'interrupted'].includes(e.error)) playClip();
    };
    synth.speak(utterance);
  }
  function commitDraft(rec) {
    if (current !== rec) return;
    const text = cleanSpeech(draftText);
    const wasLow = lowConfidence;
    clearTimeout(commitTimer);
    draftText = '';
    lowConfidence = false;
    if (!text) return;
    if (wasLow) {
      endInput(false);
      onDraft(text);
      onFeedback(vMsg('lowConf', activeLang));
      return;
    }
    failures = 0;
    // Pause recognizer while Solly processes and replies; handsFree will auto-resume after Solly speaks!
    endInput(false);
    onFeedback('');
    onFinal(text);
  }
  function startRecognizer(lang) {
    activeLang = lang || activeLang;
    const Recognizer = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognizer) { handsFree = false; onFeedback(vMsg('unavailable', lang)); return; }
    const rec = new Recognizer();
    current = rec;
    draftText = '';
    lowConfidence = false;
    rec.lang = locales[lang] || 'en-IN';
    rec.interimResults = true;
    rec.continuous = true;

    function armSilence() {
      clearTimeout(silence);
      if (handsFree) return;
      silence = setTimeout(() => {
        if (current === rec && !draftText) {
          failures++;
          onFeedback(failures >= 2 ? vMsg('twoFailures', lang) : vMsg('silence', lang));
        }
      }, 8000);
    }
    rec.onstart = () => {
      if (current === rec) {
        armSilence();
        onListening(true);
        onFeedback(vMsg('listening', lang));
      }
    };
    rec.onresult = e => {
      if (current !== rec) return;
      clearTimeout(silence);
      const parts = Array.from(e.results);
      const text = cleanSpeech(parts.map(r => r[0].transcript).join(' '));
      draftText = text;
      const last = parts.at(-1);
      const conf = last?.[0]?.confidence ?? 0;
      lowConfidence = Boolean(last?.isFinal && conf > 0 && conf < 0.45);
      onDraft(text);
      // Snappy 1.15s debounce after user pauses speaking: fast like JARVIS, never cuts off mid-sentence
      clearTimeout(commitTimer);
      if (text) {
        commitTimer = setTimeout(() => commitDraft(rec), 1150);
      }
    };
    rec.onerror = e => {
      if (current !== rec) return;
      if (['not-allowed', 'service-not-allowed', 'audio-capture', 'network'].includes(e.error)) {
        endInput(true);
        onFeedback(vMsg('micError', lang));
        return;
      }
      if (e.error === 'no-speech' && handsFree) return;
      if (draftText) commitDraft(rec);
    };
    rec.onend = () => {
      if (current !== rec) return;
      if (draftText) {
        commitDraft(rec);
        return;
      }
      current = null;
      if (handsFree && !speaking) {
        scheduleResume();
      } else {
        onListening(false);
      }
    };
    try {
      rec.start();
      onListening(true);
      onFeedback(vMsg('waitingMic', lang));
    } catch {
      endInput(true);
      onFeedback(vMsg('startError', lang));
    }
  }
  function listen(lang) {
    activeLang = lang || activeLang;
    if (current) {
      // If user already spoke something, commit it; otherwise toggle off hands-free mic.
      if (draftText) { commitDraft(current); return; }
      endInput(true);
      onFeedback('');
      return;
    }
    quiet();
    handsFree = true;
    startRecognizer(activeLang);
  }
  return {
    speak,
    listen,
    endInput: () => endInput(false),
    quiet,
    isListening: () => Boolean(current),
    isSpeaking: () => speaking,
    isHandsFree: () => handsFree,
    setHandsFree(value, lang) {
      handsFree = Boolean(value);
      if (lang) activeLang = lang;
      if (!handsFree) endInput(true);
      else if (!current && !speaking) startRecognizer(activeLang);
    },
    stop() {
      handsFree = false;
      clearTimers();
      endInput(true);
      quiet();
      failures = 0;
    },
    setMuted(value) {
      muted = value;
      if (value) quiet();
    },
  };
}
