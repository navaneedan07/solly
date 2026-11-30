import {mountPreview} from './studio-preview.js';
import { lookupLesson,starterLessons } from './tutorials.js';
import {playbooks} from './knowledge.js';
import { DictationInputAdapter } from './input/dictation-adapter.js';
import { mountPractice } from './practice.js';
import { mountCrm, mountVideo } from './workshops.js';
import { mountLive } from './live.js';
import { workflows, getSteps, getMilestones, phrase, newSession, copyKey, detectLanguage, parseCommand, explainHover, reactToClick, creativeReaction, answerQuestion, instruction, acceptReply, observe } from './coach.js';
import { createVoice } from './voice.js';

const $ = id => document.getElementById(id);
const paths = {
  globe: 'M3 12h18 M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18 M12 3c4 4 4 14 0 18c-4-4-4-14 0-18',
  help: 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18 M9.5 9a2.5 2.5 0 0 1 5 .5c0 2-2.5 2-2.5 4 M12 16.5v.1',
  layers: 'm12 3 9 5-9 5-9-5z M3 12l9 5 9-5 M3 16l9 5 9-5',
  screen: 'M3 4h18v13H3z M8 21h8 M12 17v4',
  layout: 'M3 4h18v16H3z M3 9h18 M9 9v11',
  pointer: 'm5 3 13 9-6 1-3 6z',
  volume: 'M3 9h4l5-5v16l-5-5H3z M15 8q4 4 0 8 M18 5q7 7 0 14',
  mute: 'M3 9h4l5-5v16l-5-5H3z M16 9l5 6 M21 9l-5 6',
  play: 'm8 4 11 8-11 8z',
  mic: 'M9 6a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0z M5 11v1a7 7 0 0 0 14 0v-1 M12 19v3 M9 22h6',
  list: 'm3 6 1 1 3-3 M10 6h10 m-17 7 1 1 3-3 M10 13h10 M3 19h4 M10 19h10',
  repeat: 'M4 10a8 8 0 1 1 2 8 M4 4v6h6',
  send: 'm3 3 18 9-18 9 3-9z M6 12h15',
};
function icons(root = document) {
  root.querySelectorAll('[data-icon]').forEach(el => {
    el.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + paths[el.dataset.icon] + '"/></svg>';
  });
}
icons();
for (const height of [5, 9, 14, 7, 19, 24, 14, 9, 18, 11, 6, 12, 5]) {
  const bar = document.createElement('i'); bar.style.height = height + 'px'; document.querySelector('.wave').append(bar);
}

let mode = 'practice', workflow = 'canva', creativeMode = false, session = null, surface = null, running = false, starting = false, version = 0;
let pendingCoach, textOnly=false;
let autoLang = 'en', muted = false, timer, lastLine = '', complete = false, serverCoachReady = false, chatHistory = [], liveProgress = 0, inputMode = 'wispr', apiSessionId = null, hudWin = null;
const lang = () => $('language').value === 'auto' ? autoLang : $('language').value;
const boardMeta = {
  canva: { title: 'Design practice · Canva', note: 'Interactive design editor — try wrong clicks (Elements), upgrade pop-ups (Pro), and PNG export.' },
  crm: { title: 'CRM practice · Salesforce / Zoho', note: 'Interactive CRM — practice logging a customer lead, catching wrong fields (Email vs Phone), and saving follow-ups.' },
  video: { title: 'Video editor practice · DaVinci / Premiere', note: 'Interactive NLE timeline — practice picking the Blade tool over Selection, splitting a clip, and exporting 1080p.' },
  any: { title: 'Live screen · Any software', note: 'Share any app tab or window (Canva, Salesforce, Zoho, DaVinci Resolve, Figma, Excel, etc.) and state your goal.' },
};
const voice = createVoice({
  onDraft: text => { $('say').value = text.slice(0, 180); dictation.syncLength(); },
  onFinal: text => { if (running && text) reply(text) },
  onFeedback: text => { $('speech-feedback').textContent = text },
  onListening: active => {
    $('mic').setAttribute('aria-pressed', String(active));
    $('mic-label').textContent = active ? 'Listening hands-free · Tap to pause' : 'Speak hands-free (Alt+V)';
  },
  onSpeaking: active => {
    document.querySelector('.voicebox')?.classList.toggle('speaking', active);
  },
});
const dictation = new DictationInputAdapter({
  input: $('say'),
  autoSend: $('auto-send')?.checked ?? true,
  onStatus: st => {
    const badge = $('wispr-badge');
    if (badge) {
      badge.classList.toggle('active', st === 'focused' || st === 'receiving' || st === 'transcript_ready');
      badge.textContent = st === 'receiving' ? 'Receiving dictation…' : st === 'transcript_ready' ? 'Dictation captured' : st === 'unfocused' ? 'Click box to dictate' : 'Dictation ready';
    }
  },
  onTranscript: ({ text, autoSend }) => {
    if (!running || inputMode !== 'wispr' || !text) return;
    if (autoSend) {
      $('speech-feedback').textContent = 'Dictation captured · sending…';
      reply(text);
    } else {
      $('speech-feedback').textContent = 'Dictation captured. Review above and press Send.';
    }
  },
});
function setInputMode(next) {
  inputMode = next === 'native' ? 'native' : 'wispr';
  $('mode-wispr')?.setAttribute('aria-pressed', String(inputMode === 'wispr'));
  $('mode-mic')?.setAttribute('aria-pressed', String(inputMode === 'native'));
  if (inputMode === 'wispr') {
    voice.endInput();
    dictation.enable();
    if ($('wispr-hint')) $('wispr-hint').innerHTML = '<strong>Wispr Flow mode</strong> (native mic off): click the box above and press your Flow hotkey.';
  } else {
    dictation.disable();
    if ($('wispr-hint')) $('wispr-hint').innerHTML = '<strong>Solly Mic mode</strong> (dictation burst off): press Speak hands-free or Alt+V.';
  }
}
$('mode-wispr')?.addEventListener('click', () => setInputMode('wispr'));
$('mode-mic')?.addEventListener('click', () => setInputMode('native'));
$('auto-send')?.addEventListener('change', () => dictation.setAutoSend($('auto-send').checked));
setInputMode('wispr');

function log(who, text) {
  const li = document.createElement('li');
  const tag = document.createElement('strong'); tag.textContent = who + ' · ';
  li.append(tag, document.createTextNode(text)); $('lines').append(li);
  if ($('lines').childElementCount > 80) $('lines').firstElementChild.remove();
  chatHistory.push({ role: who === 'You' ? 'user' : 'assistant', text });
  if (chatHistory.length > 10) chatHistory.shift();
}
function syncHud(text) {
  if (!hudWin || hudWin.closed) return;
  const msgEl = hudWin.document.getElementById('hud-msg');
  if (msgEl) msgEl.textContent = text;
  const stEl = hudWin.document.getElementById('hud-state');
  if (stEl) stEl.textContent = $('session-state').textContent;
}
async function openFloatingHud() {
  if (hudWin && !hudWin.closed) { hudWin.focus(); return; }
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>Solly HUD</title><style>
    body{margin:0;background:#162238;color:#fff;font-family:"Segoe UI",Arial,sans-serif;padding:12px;display:flex;flex-direction:column;gap:9px;height:100vh;box-sizing:border-box}
    .top{display:flex;justify-content:space-between;align-items:center;font-size:11px;letter-spacing:.08em;color:#9db4f9;font-weight:700}
    .dot{display:inline-block;width:7px;height:7px;border-radius:50%;background:#18b884;margin-right:5px}
    #hud-msg{font-size:14.5px;line-height:1.4;background:#223457;border-radius:10px;padding:11px 12px;flex:1;overflow:auto;margin:0}
    .row{display:flex;gap:6px}
    button{background:#294aca;color:#fff;border:0;border-radius:7px;padding:7px 10px;font:600 12px/1.2 inherit;cursor:pointer}
    button.sec{background:#2a3c61}
    form{display:flex;gap:6px}
    input{flex:1;min-width:0;padding:8px 9px;border-radius:7px;border:1px solid #3c527e;background:#0f192b;color:#fff;font:13px inherit}
  </style></head><body>
    <div class="top"><span><i class="dot"></i>SOLLY FLOATING COACH</span><span id="hud-state">${running ? 'Solly is watching · Active' : 'Session idle'}</span></div>
    <p id="hud-msg">${(lastLine || 'Ready to guide your screen.').replace(/</g, '&lt;')}</p>
    <form id="hud-form"><input id="hud-in" placeholder="Dictate with Wispr Flow or type…" autocomplete="off"><button type="submit">Send</button></form>
    <div class="row"><button type="button" id="hud-check">Check screen</button><button type="button" id="hud-mic" class="sec">Speak</button><button type="button" id="hud-repeat" class="sec">Repeat</button></div>
  </body></html>`;
  try {
    if (window.documentPictureInPicture?.requestWindow) {
      hudWin = await window.documentPictureInPicture.requestWindow({ width: 370, height: 255 });
    } else {
      hudWin = window.open('', 'solly-hud', 'width=370,height=275,popup=yes');
    }
    if (!hudWin) { $('speech-feedback').textContent = 'Allow pop-ups to open the Floating Coach HUD.'; return; }
    hudWin.document.open();
    hudWin.document.write(html);
    hudWin.document.close();syncHud(lastLine);
    hudWin.document.getElementById('hud-check').hidden=textOnly||mode!=='live';
    hudWin.document.getElementById('hud-form')?.addEventListener('submit', e => {
      e.preventDefault();
      const inp = hudWin.document.getElementById('hud-in');
      const v = inp?.value?.trim();
      if (v) { inp.value = ''; if (running) reply(v); }
    });
    hudWin.document.getElementById('hud-check')?.addEventListener('click', () => { surface?.checkNow?.(); });
    hudWin.document.getElementById('hud-mic')?.addEventListener('click', () => { if (inputMode !== 'native') setInputMode('native'); voice.listen(lang()); });
    hudWin.document.getElementById('hud-repeat')?.addEventListener('click', () => voice.speak(lastLine, lang()));
    hudWin.addEventListener('pagehide', () => { hudWin = null; });
  } catch {
    $('speech-feedback').textContent = 'Could not open Floating HUD in this browser.';
  }
}
$('popout-hud')?.addEventListener('click', openFloatingHud);

function tell(text, read = true) {
  lastLine = text; $('message').textContent = text; $('message').lang = lang();
  syncHud(text);
  if (running || complete) log('Solly', text);
  if (read) voice.speak(text, lang());
}
function checklist() {
  const activeSteps = session ? getSteps(session) : workflows[workflow].steps;
  const group = complete ? 5 : (mode === 'live' && workflow === 'any' && running) ? Math.min(4, liveProgress) : session ? activeSteps[session.index]?.[1] ?? 5 : 0;
  $('progress').textContent = group + ' of 5 complete';
  $('milestones').replaceChildren(...getMilestones(workflow, lang()).map((name, i) => {
    const li = document.createElement('li');
    li.dataset.state = i < group ? 'done' : running && group === i ? 'current' : 'pending';
    if (li.dataset.state === 'current') li.setAttribute('aria-current', 'step');
    const n = document.createElement('span'); n.className = 'stepno'; n.textContent = i < group ? '✓' : String(i + 1).padStart(2, '0');
    li.append(n, document.createTextNode(name)); return li;
  }));
}
function idleTimer() {
  clearTimeout(timer); $('show-hint').hidden = true;
  if (creativeMode || !running || session?.phase !== 'work') return;
  timer = setTimeout(() => {
    if (creativeMode || !running || session?.phase !== 'work') return;
    $('show-hint').hidden = false;
    if (mode === 'practice' && !document.hidden && !voice.isListening() && !$('say').value && $('mic').getAttribute('aria-pressed') !== 'true' && !document.activeElement?.matches('input,textarea,select')) {
      tell(phrase('hint', lang()) + ' ' + instruction(session, lang()));
    }
  }, 10000);
}
function updateWorkflowButtons() {
  document.querySelectorAll('.wf-tab[data-wf]').forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.wf === workflow));
    btn.disabled = starting;
  });
  const ct = $('creative-toggle');
  if (ct) {
    ct.setAttribute('aria-pressed', String(creativeMode));
    ct.textContent = creativeMode ? '✦ Creative Freeform: ON' : '✦ Creative Freeform: OFF';
  }
}
function controls() {
  document.body.dataset.mode=mode;
  document.body.dataset.session=textOnly?'questions':running?'active':'idle';
  document.querySelector('.workflow-bar').hidden=mode!=='practice';
  document.querySelector('.checklist').hidden=!running || textOnly;
  $('popout-hud').hidden=!running;
  $('start').hidden = running;
  $('ask-only').hidden=running || starting || mode!=='live';
  $('start').disabled = starting;
  $('start-label').textContent = complete ? 'Start another session' : mode === 'practice' ? (creativeMode ? 'Start creative session' : 'Start practice') : 'Share a screen';
  $('quick-goal').textContent = workflows[workflow].quickGoal;
  $('session-tools').hidden = !running;
  $('preflight').hidden = running || complete;
  $('stop').hidden = !running && !starting;
  $('repeat').hidden = !running && !complete;
  $('quick-goal').hidden = creativeMode || !running || session.phase !== 'goal';
  $('confirm').hidden = creativeMode || !running || session.phase !== 'confirm';
  $('session-state').textContent = running ? (creativeMode ? 'Creative Freeform · Solly is ready' : mode === 'practice' ? 'Solly is watching (Practice)' : 'Solly is watching') : starting ? 'Choosing a screen…' : complete ? 'Session complete' : 'Session idle';
  if(textOnly)$('session-state').textContent='Software Q&A · screen sharing off';
  $('watching-pill').hidden = !running || textOnly;
  $('watching-text').textContent = mode === 'live' ? 'Solly is watching · Live screen' : creativeMode ? 'Creative Freeform · Ask anytime' : 'Solly is watching · Local practice';
  $('indicator').classList.toggle('active', running);
  if (mode === 'practice') $('stage').inert = creativeMode ? false : (!running || session?.phase !== 'work');
  $('live-mode').disabled = starting; $('practice-mode').disabled = starting;
  updateWorkflowButtons();
  checklist();
}
function refresh() {
  if (!session) return;
  if (textOnly){controls();return;}
  if (creativeMode && mode === 'practice') {
    surface?.setStep(null);
    controls();
    tell(phrase('creativeReady', lang()));
    return;
  }
  if (session.phase === 'done') {
    complete = true; running = false; clearTimeout(timer); voice.stop(); $('show-hint').hidden = true;
    if (mode === 'live') { endServerSession(); surface?.destroy(); surface = null; liveIntro() }
    else surface?.setStep(null);
  } else {
    surface?.setCopy?.({ heading: session.heading, offer: session.offer });
    const activeSteps = getSteps(session);
    const step = session.phase === 'work' ? activeSteps[session.index][0] : null;
    const expected = step === 'custom' ? session.goalText : (['headingText', 'leadName'].includes(step) ? session.heading : ['offerText', 'leadPhone'].includes(step) ? session.offer : '');
    surface?.setStep(step, expected);
  }
  controls(); tell(instruction(session, lang())); idleTimer();
}
function onHover(controlId) {
  if (mode !== 'practice') return;
  const meta = boardMeta[workflow] || boardMeta.canva;
  if (!controlId) { $('surface-note').textContent = meta.note; return; }
  const tip = explainHover(controlId, creativeMode ? null : session, lang());
  $('surface-note').textContent = tip || meta.note;
}
function onAction(action, value) {
  if (creativeMode && mode === 'practice') {
    if (action === 'popup') { tell(phrase('popup', lang())); return; }
    const cheer = creativeReaction(action, value, lang());
    if (cheer) { surface?.flashTick?.(); tell(cheer, running); }
    return;
  }
  if (!running) return;
  const result = observe(session, action, value);
  if (result === true) { $('speech-feedback').textContent = ''; surface?.flashTick?.(); refresh(); return }
  if (!result) return;
  if (result === 'tryAgain') { tell(reactToClick(action, session, lang())); idleTimer(); return }
  const detail = phrase(result, lang(), { copy: session[copyKey(session)] });
  tell(detail);
  idleTimer();
}
function getCoachKey() {
  return $('coach-key')?.value?.trim() || document.querySelector('.live-key')?.value?.trim() || '';
}
function updateBrainBadge() {
  const el = $('ai-brain-summary');
  if (!el) return;
  const k = getCoachKey();
  if (k) el.textContent = 'Groq key entered';
  else if (serverCoachReady) el.textContent = 'Groq coach configured';
  else el.textContent = 'Groq key and software guides';
}
fetch('/api/status', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(d => {
  serverCoachReady = Boolean(d?.groqConfigured);
  updateBrainBadge();
}).catch(() => { });
$('coach-key')?.addEventListener('input', () => { updateBrainBadge(); surface?.refresh?.(); });
let library=[];
try{library=JSON.parse(localStorage.getItem('sollyTutorials') || '[]').filter(l=>Array.isArray(l.passages)&&typeof l.title==='string' && typeof l.app==='string' && /^[a-zA-Z0-9_-]{11}$/.test(l.videoId)).slice(0,10);}catch{}
function sourceFor(query){
  const named=playbooks.find(p=>p.app.toLowerCase().split(' / ').some(alias=>query.toLowerCase().includes(alias)));
  const contextApp=named?.app.split(' / ')[0] || (mode==='practice' && workflow==='canva'?'Canva':'');
  const match=lookupLesson(query,library,contextApp);
  const link=$('lesson-source');link.hidden=!match;
  if(match){link.href=match.url;link.textContent=match.title;}
  return match;
}
function lessonContext(query){
  const hit=sourceFor(query);
  return hit?hit.title+' — '+hit.text:'';
}
const presets=$('yt-presets');
for(const lesson of starterLessons)presets.add(new Option(lesson.title,lesson.videoId));
presets.onchange=()=>{if(presets.value)$('yt-url').value='https://youtu.be/'+presets.value;};
function libraryStatus(){
  $('library-count').textContent=library.length+' imported tutorials on this device';
  $('clear-lessons').hidden=!library.length;
}
$('clear-lessons').onclick=()=>{library=[];localStorage.removeItem('sollyTutorials');libraryStatus();$('lesson-source').hidden=true;$('yt-status').textContent='Imported tutorials cleared.'};
libraryStatus();
$('yt-learn')?.addEventListener('click', async () => {
  const url = $('yt-url')?.value?.trim();
  if (!url) return;
  $('yt-learn').disabled=true;
  $('yt-status').textContent = 'Learning from YouTube tutorial…';
  try {
    const transcript = $('yt-transcript')?.value?.trim() || '';
    const res = await fetch('/api/v1/tutorials', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, cache: 'no-store',
      body: JSON.stringify({ url, transcript }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Could not learn from that URL.');
    const next=[data,...library.filter(l=>l.videoId!==data.videoId)].slice(0,10);
    localStorage.setItem('sollyTutorials',JSON.stringify(next));library=next;libraryStatus();
    $('yt-url').value = '';
    if ($('yt-transcript')) $('yt-transcript').value = '';
    $('yt-status').textContent = `Indexed ${data.passages.length} passages · ${data.title} · ${data.source_type.replaceAll("_"," ")}`;
    if (running) tell(`Got it — I’ve loaded the tutorial “${data.title}”. Tell me where you are in ${data.app} and I’ll guide you step by step!`);
  } catch (err) {
    $('yt-status').textContent = err.message || 'Paste a valid YouTube link.';
  }finally{$('yt-learn').disabled=false;}
});

async function askExpert(raw) {
  pendingCoach?.abort();
  const controller=new AbortController(); pendingCoach=controller;
  const lesson=sourceFor(raw);
  const current=()=>running && pendingCoach===controller && !controller.signal.aborted;
  const key = getCoachKey();
  const hasLlm = Boolean(key || serverCoachReady);
  if (hasLlm) {
    try {
      $('speech-feedback').textContent = 'Thinking…';
      const activeSteps = session ? getSteps(session) : [];
      const step = session ? (activeSteps[session.index]?.[0] || '') : '';
      const stateSummary = session ? [session.heading && `heading="${session.heading}"`, session.offer && `offer="${session.offer}"`].filter(Boolean).join(', ') : '';
      const headers = { 'Content-Type': 'application/json' };
      if (key) headers.Authorization = 'Bearer ' + key;
      const res = await fetch('/api/coach', {signal:controller.signal,
        method: 'POST', headers, cache: 'no-store',
        body: JSON.stringify({
          provider:'groq',question: raw, workflow, step, creativeMode, stateSummary,
          history: chatHistory.slice(0, -1), language: lang(), learnedContext:lesson?lesson.title+' — '+lesson.text:'',
        }),
      });
      if(!current())return;
      $('speech-feedback').textContent = '';
      if (res.ok) {
        const data = await res.json();
        if(!current())return;
        if (data?.action === 'switch_lang' && data.language) {
          $('language').value = data.language;
          surface?.setLanguage?.(data.language);
          checklist();
        } else if (data?.action === 'creative' && !creativeMode) {
          creativeMode = true;
          surface?.setStep?.(null);
          controls();
        } else if (data?.action === 'hint' && mode === 'practice') {
          surface?.demonstrate?.();
        } else if (data?.action === 'stop') {
          stop();
          return;
        }
        if (data?.answer) { tell(data.answer); return; }
      } else {
        let errMsg = `API error (${res.status})`;
        try { const e = await res.json(); if (e?.error) errMsg = e.error; } catch {}
        $('speech-feedback').textContent = errMsg;
      }
    } catch {
      if(!current())return;
      $('speech-feedback').textContent = 'Could not reach live AI coach. Using local playbook.';
    }
  }
  if(lesson){tell(lesson.text);return;}
  const local = answerQuestion(raw, session, lang(), creativeMode);
  if (local?.text) tell(local.text);
  else tell(instruction(session, lang()));
}
function looksLikeQuestion(raw) {
  return /\?$|^(what|why|how|can i|could i|wait|hold on|explain|tell me|enna|epdi|yen|kya|kaise|kyun)\b/i.test(raw.trim());
}
function reply(raw) {
  dictation.cancelPending();
  if (!running || !raw.trim()) return;
  voice.endInput(); $('speech-feedback').textContent = '';
  if ($('language').value === 'auto') autoLang = detectLanguage(raw, autoLang);
  log('You', raw); $('say').value = ''; dictation.syncLength();
  const key = getCoachKey();
  const hasLlm = Boolean(key || serverCoachReady);
  // When a live LLM is active, let the LLM dynamically understand commands, creative pivots, and questions
  {
    const cmd = parseCommand(raw);
    if (cmd) {
      if (cmd.type === 'repeat') { tell(instruction(session, lang())); return }
      if (cmd.type === 'hint') {
        if (mode === 'practice' && surface?.demonstrate) { surface.demonstrate(); tell(phrase('hint', lang()) + ' ' + instruction(session, lang())); return }
        tell(phrase('hint', lang()) + ' ' + instruction(session, lang())); return;
      }
      if (cmd.type === 'stop') { stop(); return }
      if (cmd.type === 'lang') { $('language').value = cmd.lang; surface?.setLanguage?.(cmd.lang); refresh(); return }
    }
  }
  if (textOnly || creativeMode && mode === 'practice') { askExpert(raw); return; }
  if (mode === 'live' && workflow === 'any' && session) {
    if(looksLikeQuestion(raw) && !/this screen|my screen|highlight|what.{0,10}see|where.{0,12}click/i.test(raw)){
      askExpert(raw);return;
    }
    const replaceGoal=!session.goalText || surface.engine()==='labels' || /^new goal\s*:/i.test(raw);
    if(replaceGoal){
      session.goalText=raw.replace(/^new goal\s*:\s*/i,'') || raw;
      surface.setStep('custom',session.goalText);
    }else{surface.followUp(raw);}
    session.phase='work';liveProgress=Math.max(liveProgress,2);controls();
    tell(surface.hasKey()?'Choose Check this screen, or enable automatic checks while you work.':'Choose a local guidance option or add your vision key, then check the screen.');
    return;
  }
  if (session?.phase === 'work' || (session?.phase === 'ask' && looksLikeQuestion(raw))) {
    askExpert(raw);
    return;
  }
  const result = acceptReply(session, raw);
  if (result === true) { refresh(); return }
  if (result === 'scope') { askExpert(raw); return }
  if (result) { tell(phrase(result, lang())); return }
  askExpert(raw);
}
function liveIntro() {
  $('stage').inert = false;
  mountPreview($('stage'),text=>tell(text,running));

}
function mountPracticeForWorkflow() {
  const opts = { onAction, onHover, language: lang() };
  if (workflow === 'crm') return mountCrm($('stage'), opts);
  if (workflow === 'video') return mountVideo($('stage'), opts);
  return mountPractice($('stage'), opts);
}
function endServerSession(id = apiSessionId) {
  if (!id) return;
  if (id === apiSessionId) apiSessionId = null;
  fetch('/api/v1/sessions/' + id + '/stop', { method: 'POST', keepalive: true }).catch(() => {});
}
function showMode(next, nextWorkflow = workflow) {
  if(hudWin && !hudWin.closed)hudWin.close();
  textOnly=false;$('lesson-source').hidden=true;
  pendingCoach?.abort();
  if($('coach-key'))$('coach-key').value='';
  endServerSession();
  version++; running = false; starting = false; complete = false; session = null; autoLang = 'en'; chatHistory = []; liveProgress = 0; clearTimeout(timer); dictation.cancelPending();
  surface?.destroy(); surface = null; voice.stop(); mode = next;
  workflow = next === 'practice' && nextWorkflow === 'any' ? 'canva' : nextWorkflow;
  $('show-hint').hidden = true; $('history').open = false; $('say').value = ''; $('lines').replaceChildren(); $('speech-feedback').textContent = '';
  $('practice-mode').setAttribute('aria-pressed', String(mode === 'practice'));
  $('live-mode').setAttribute('aria-pressed', String(mode === 'live'));
  const meta = boardMeta[mode === 'live' ? 'any' : workflow] || boardMeta.canva;
  $('board-title').textContent = mode === 'practice' ? meta.title : 'Screen preview';
  $('surface-status').textContent = mode === 'practice' ? 'Local practice' : 'Screen sharing off';
  $('surface-note').textContent = mode === 'practice' ? meta.note : 'Highlights appear on this mirror. Perform your actions in your real software.';
  $('preflight').textContent = mode === 'practice' ? 'Start practice to hear one instruction at a time. You stay in full control.' : 'Choose a window for live guidance, or ask a software question.';
  if (mode === 'practice') surface = mountPracticeForWorkflow(); else liveIntro();
  tell(mode==='live'?'What would you like to do?':phrase('ready', lang()), false); controls();
}
async function start() {
  if (running || starting) return;
  const token = ++version;
  complete = false; session = newSession(workflow); chatHistory = []; $('say').value = ''; $('lines').replaceChildren(); $('speech-feedback').textContent = '';
  if (mode === 'live') {
    starting = true; controls(); surface?.destroy();
    surface = mountLive($('stage'), {
      onAction,
      onMessage: (text, code) => {
        if (token !== version) return;
        if (code === 'customGuide') { liveProgress = Math.min(4, Math.max(3, liveProgress + 1)); checklist(); }
        if (code === 'ref-step-advance') { liveProgress = Math.min(4, Math.max(3, liveProgress + 1)); checklist(); }
        tell(localLive(text, code), running);
      },
      onStatus: () => { }, onEnd: () => { if (token === version) stop() },
      getTutorialContext:lessonContext,
      getExternalKey: () => $('coach-key')?.value?.trim() || '',
    });
    surface.setLanguage?.(lang());
    // Apply reference plan if one exists
    const refPlan = typeof window.__sollyReferencePlan === 'function' ? window.__sollyReferencePlan() : null;
    if (refPlan) surface.setReferencePlan?.(refPlan);
    const ok = await surface.start();
    if (token !== version) return;
    if (!ok) { starting = false; session = null; controls(); return }
    liveProgress = 1;
    $('surface-status').textContent = 'Screen shared';
    try {
      const sRes = await fetch('/api/v1/sessions', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ platform: 'web', mode: 'live', locale: lang(), input_mode: inputMode === 'wispr' ? 'wispr_dictation' : 'solly_native_voice', consent_version: 'solly-screen-consent-v1' }),
      });
      if (!sRes.ok) throw new Error('Session creation failed');
      const {session_id: id} = await sRes.json();
      if (!id) throw new Error('Missing session ID');
      if (token !== version) { endServerSession(id); return; }
      apiSessionId = id;
      const activation = await fetch('/api/v1/sessions/' + id + '/activate', { method: 'POST' });
      if (token !== version) { endServerSession(id); return; }
      if (!activation.ok) throw new Error('Session activation failed');
      surface.setSessionId(id);
      starting = false;
    } catch {
      if (token === version) {
        showMode('live', workflow);
        tell('Sharing stopped because the coaching session could not start. Please try again.', false);
      }
      return;
    }
  } else {
    surface?.destroy(); surface = mountPracticeForWorkflow();
  }
  running = true; refresh();
}
function localLive(text, code) {
  const map = {
    popup: ['முதலில் இந்த பாப்-அப்பை மூடவும், பிறகு பணிக்குத் திரும்பவும்.', 'पहले यह पॉप-अप बंद करें, फिर अपने काम पर लौटें।'],
    unknown: ['பொத்தான் தெளிவாக இல்லை. திரையில் என்ன தெரிகிறது?', 'बटन साफ़ दिखाई नहीं दे रहा। स्क्रीन पर क्या दिख रहा है?'],
    wrongWindow: ['திரைச் சரிபார்ப்பு நிறுத்தப்பட்டது. மென்பொருள் சாளரத்திற்குத் திரும்பவும்.', 'स्क्रीन जाँच रुकी है। अपने सॉफ़्टवेयर विंडो पर लौटें।'],
    sensitive: ['திரைச் சரிபார்ப்பு நிறுத்தப்பட்டது. தனிப்பட்ட தகவலை மூடவும்.', 'स्क्रीन जाँच रुकी है। निजी जानकारी बंद करें।'],
  };
  return map[code]?.[{ ta: 0, hi: 1 }[lang()]] || text;
}
function stop() {
  showMode(mode, workflow);
  tell(phrase('stopped', lang()), false);
}
for (const next of ['practice', 'live']) {
  $(next + '-mode').addEventListener('click', () => { if (next !== mode) showMode(next, next === 'live' && workflow === 'canva' ? 'any' : workflow) });
}
document.querySelectorAll('.wf-tab[data-wf]').forEach(btn => {
  btn.addEventListener('click', () => {
    const targetWf = btn.dataset.wf;
    if (targetWf === 'any') showMode('live', 'any');
    else showMode('practice', targetWf);
  });
});
$('creative-toggle')?.addEventListener('click', () => {
  creativeMode = !creativeMode;
  if (mode === 'live' && creativeMode) showMode('practice', workflow === 'any' ? 'canva' : workflow);
  else {
    controls();
    if (creativeMode) {
      surface?.setStep?.(null);
      tell(phrase('creativeReady', lang()), running);
    } else if (running && session) {
      refresh();
    }
  }
});
$('ask-only').onclick=()=>{
  session=newSession('any');session.phase='work';running=true;textOnly=true;complete=false;chatHistory=[];
  controls();tell('Which app are you using, and what are you trying to do?');$('say').focus();
};
$('start').addEventListener('click', start);
$('stop').addEventListener('click', stop);
$('language').addEventListener('change', () => {
  voice.stop();
  surface?.setLanguage?.(lang());
  if (session && (running || complete)) refresh();
  else { tell(phrase('ready', lang()), false); checklist() }
});
$('sound').addEventListener('click', () => {
  muted = !muted; voice.setMuted(muted); $('sound').setAttribute('aria-pressed', String(muted));
  const label = muted ? 'Unmute coach' : 'Mute coach'; $('sound').title = label; $('sound').setAttribute('aria-label', label);
  $('sound').firstElementChild.dataset.icon = muted ? 'mute' : 'volume'; icons($('sound'));
  if (!muted && running) voice.speak(lastLine, lang());
});
$('repeat').onclick = () => voice.speak(lastLine, lang());
$('mic').onclick = () => { if (inputMode !== 'native') setInputMode('native'); voice.listen(lang()); };
$('reply').onsubmit = e => { e.preventDefault(); reply($('say').value); };
$('quick-goal').onclick = () => reply($('quick-goal').textContent);
$('confirm-yes').onclick = () => reply('Yes');
$('confirm-no').onclick = () => { reply('No'); $('say').focus() };
$('help').onclick = () => $('guide').showModal();
$('close-help').onclick = () => $('guide').close();
$('show-hint').onclick = () => {
  if (mode === 'practice' && surface?.demonstrate) { surface.demonstrate(); voice.speak(instruction(session, lang()), lang()) }
  else $('guide').showModal();
};
window.addEventListener('keydown', e => {
  if (!running) return;
  if (e.altKey && e.key.toLowerCase() === 'v') { e.preventDefault(); if (inputMode !== 'native') setInputMode('native'); voice.listen(lang()); }
});
window.addEventListener('pagehide', () => { version++; endServerSession(); clearTimeout(timer); voice.stop(); surface?.destroy(); if (hudWin && !hudWin.closed) hudWin.close(); });
window.addEventListener('pageshow', e => { if (e.persisted) showMode(mode, workflow) });
if(new URLSearchParams(location.search).get('mode')==='practice')showMode('practice','canva');else showMode('live','any');
