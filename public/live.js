import { buildSafePerception } from './capture/privacy-gateway.js';

const supportedSteps = new Set([
  'text', 'heading', 'headingText', 'size', 'color', 'offer', 'offerText', 'align', 'share', 'download', 'png', 'export',
  'customers', 'newLead', 'leadName', 'leadPhone', 'followup', 'saveLead',
  'media', 'importClip', 'blade', 'cutClip', 'quality', 'exportVideo',
  'custom',
]);
const messages = {
  unknown: "I can't locate that control confidently. Tell me what you see on the screen.",
  popup: 'Close the pop-up first, then return to your workspace.',
  wrongWindow: 'Screen checks are paused. Return to the software window before resuming.',
  sensitive: 'Screen checks are paused. Close the sign-in or payment screen before resuming.'
};

// This fingerprint avoids resending identical frames without keeping a screenshot.
function fingerprint(jpeg) {
  let hash = 2166136261;
  for (let i = 0; i < jpeg.length; i += 8) hash = Math.imul(hash ^ jpeg.charCodeAt(i), 16777619);
  return jpeg.length + '-' + hash;
}

export function mountLive(container, { onAction = () => { }, onMessage = () => { }, onStatus = () => { }, onEnd = () => { }, getTutorialContext = () => '', getExternalKey = () => '' } = {}) {
  const host = document.createElement('section');
  host.className = 'live-workspace';
  host.setAttribute('aria-label', 'Live software coaching session');
  host.innerHTML = `
    <div class="live-surface">
      <p class="live-empty">Your shared app tab or window will appear here.</p>
      <div class="live-picture" hidden><video muted autoplay playsinline aria-label="Mirror of your shared screen"></video>
      <canvas class="point-frame" tabindex="0" aria-label="Frozen preview. Click to set a point, or use arrow keys to move it." hidden></canvas><canvas class="point-lens" width="144" height="90" hidden aria-hidden="true"></canvas><span class="point-pin" hidden aria-hidden="true"></span><div class="live-highlight" hidden><span></span></div>
      <div class="live-tick" hidden aria-hidden="true">✓</div></div>
    </div>
    <p class="live-state" role="status">Ready to share any app tab or window</p>
    <p class="live-help">Keep your software (Miro, Canva, CRM, video editor, or any app) and Solly side by side. Follow the highlight here and click the control in your app.</p>
    <div class="live-controls" hidden>
      <label>Screen guidance <select class="live-engine"><option value="groq">Groq vision</option></select></label>
      <p class="live-destination"></p>
      <p class="live-goal" hidden></p>
      <div class="live-toolbar"><label class="live-key-label">Vision & LLM API key <input class="live-key" type="password" autocomplete="off" spellcheck="false" placeholder="Groq API key (gsk_…)"></label></div>
      <div class="live-toolbar"><button type="button" class="live-point">Point at something</button><button type="button" class="point-ask" hidden>Explain point</button><button type="button" class="point-clear" hidden>Back to live</button><button type="button" class="live-check">Check this screen</button>
        <button type="button" class="live-auto">Start automatic checks</button>
        <button type="button" class="live-pause">Pause privacy</button>
        <button type="button" class="live-saved" hidden>Mark task complete</button></div>
    </div>`;
  container.replaceChildren(host);
  const el = s => host.querySelector(s);
  const video = el('video'), box = el('.live-highlight'), picture = el('.live-picture'), tick = el('.live-tick');
  const state = el('.live-state'), keyInput = el('.live-key'), autoButton = el('.live-auto'), checkButton = el('.live-check'), pauseButton = el('.live-pause');
  const engine=el('.live-engine');
  function updateEngine(){
    const local=engine.value!=='groq';
    el('.live-key-label').hidden=local || configured && !key();
    el('.live-destination').textContent=engine.value==='labels'
      ? 'Find a visible English label on this installation. Say or type its exact name, such as “Export”. Each check reads one image locally.'

      : 'Each check sends the shared image and goal to Groq. Close sensitive content first.';
    refresh();
  }
  engine.addEventListener('change',()=>{pause();emitted=false;recentSteps=[];updateEngine()});
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d', { alpha: false });
  let stream = null, closed = false, starting = false, configured = false, auto = false, privacyPaused = false, sessionId = null;
  let activeCheck = null, timer, tickTimer, staleTimer, step = 'text', expected = '', baseline = '', generation = 0;
  let lastFingerprint = '', observation = '', emitted = false, currentLang = 'en', recentSteps = [], lastUserMsg = '';
  // Reference-plan custom steps (set via setReferencePlan)
  let refSteps = [], refIdx = 0;
  function status(s) { if (state.textContent !== s) { state.textContent = s; onStatus(s); } }
  function key() { return keyInput.value.trim() || String(getExternalKey() || '').trim(); }
  function hasKey() { return engine.value!=='groq' || configured || Boolean(key()); }
  const frozen=el('.point-frame'),pin=el('.point-pin');
  let point=null;
  function setPoint(x,y){
    point={x:Math.min(1,Math.max(0,x)),y:Math.min(1,Math.max(0,y))};
    pin.style.left=point.x*100+'%';pin.style.top=point.y*100+'%';pin.hidden=false;
    const lens=el('.point-lens');
    const pencil=lens.getContext('2d');
    const width=Math.min(112,frozen.width),height=width*lens.height/lens.width;
    const cx=point.x*frozen.width,cy=point.y*frozen.height;
    pencil.fillStyle='#182d29';pencil.fillRect(0,0,lens.width,lens.height);
    pencil.drawImage(frozen,cx-width/2,cy-height/2,width,height,0,0,lens.width,lens.height);
    pencil.strokeStyle='#813de2';pencil.lineWidth=2;pencil.beginPath();pencil.arc(72,45,7,0,Math.PI*2);pencil.stroke();
    lens.hidden=false;lens.style.left=point.x>.5?'8px':'auto';lens.style.right=point.x>.5?'auto':'8px';
    box.hidden=true;refresh();
  }
  function clearPoint(){
    const lens=el('.point-lens');lens.hidden=true;lens.getContext('2d').clearRect(0,0,lens.width,lens.height);
    point=null;frozen.hidden=true;pin.hidden=true;frozen.width=frozen.height=0;
    el('.point-clear').hidden=true;el('.point-ask').hidden=true;
  }
  el('.live-point').onclick=()=>{
    if(!video.videoWidth || video.readyState<2){status('Waiting for the shared window to appear.');return;}
    pause();
    const scale=Math.min(1,1600/video.videoWidth,1000/video.videoHeight);
    frozen.width=Math.round(video.videoWidth*scale);frozen.height=Math.round(video.videoHeight*scale);
    frozen.getContext('2d').drawImage(video,0,0,frozen.width,frozen.height);
    picture.style.setProperty('--frozen-aspect',frozen.width+' / '+frozen.height);
    frozen.hidden=false;el('.point-clear').hidden=false;el('.point-ask').hidden=false;
    setPoint(.5,.5);frozen.focus();status('Preview frozen. Choose a point, then select Explain point.');
  };
  frozen.onclick=e=>{
    if(activeCheck)return;
    const rect=frozen.getBoundingClientRect();
    setPoint((e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height);
  };
  frozen.onkeydown=e=>{
    if(e.key==='Escape'){el('.point-clear').click();return;}
    if(!point || activeCheck)return;
    if(e.key==='Enter'){e.preventDefault();el('.point-ask').click();return;}
    const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(delta){e.preventDefault();const amount=e.shiftKey ? .05 : .01;setPoint(point.x+delta[0]*amount,point.y+delta[1]*amount);}
  };
  el('.point-clear').onclick=()=>{pause();status('Live preview resumed.');el('.live-point').focus();};
  el('.point-ask').onclick=()=>{if(point)check(true,{...point});};
  function refresh() {
    el('.live-point').disabled=!stream || !sessionId || privacyPaused;
    el('.live-point').hidden=!frozen.hidden;el('.point-ask').disabled=Boolean(activeCheck)||!hasKey();
    const canCheck = Boolean(frozen.hidden && stream && sessionId && !privacyPaused && hasKey() && supportedSteps.has(step) && !emitted);
    checkButton.disabled = !canCheck || Boolean(activeCheck) || auto;
    autoButton.disabled = !auto && !canCheck;
    autoButton.textContent = auto ? 'Pause automatic checks' : 'Start automatic checks';
    pauseButton.textContent = privacyPaused ? 'Resume capture' : 'Pause privacy';
    el('.live-saved').hidden = !stream || !['export', 'saveLead', 'exportVideo', 'custom'].includes(step) || emitted;
    el('.live-saved').textContent = step === 'export' ? 'I downloaded the PNG' : 'Mark task complete';
  }
  function cancelCheck() {
    clearPoint();
    generation++;
    clearTimeout(timer);
    activeCheck?.abort();
    activeCheck = null;
    box.hidden = true;
  }
  function pause() {
    auto = false;
    cancelCheck();
    lastFingerprint = '';
    refresh();
  }
  function clearCapture() {
    pause();
    stream?.getTracks().forEach(track => track.stop());
    stream = null;
    video.srcObject = null;
    canvas.width = canvas.height = 0;
    picture.hidden = true;
    el('.live-empty').hidden = false;
    el('.live-controls').hidden = true;
    keyInput.value = '';
    refresh();
  }
  function showBox(hit, label) {
    clearTimeout(staleTimer);
    box.hidden = !hit;
    if (!hit) return;
    Object.assign(box.style, { left: hit.x * 100 + '%', top: hit.y * 100 + '%', width: hit.w * 100 + '%', height: hit.h * 100 + '%' });
    const tag = box.firstElementChild;
    tag.textContent = label || 'Next control';
    tag.style.bottom = hit.y < 0.08 ? 'auto' : '100%';
    tag.style.top = hit.y < 0.08 ? '100%' : 'auto';
    // Expire stale highlight automatically so outdated boxes never mislead the user
    staleTimer = setTimeout(() => { box.hidden = true; }, 8000);
  }
  const clearStaleOnResize = () => { clearTimeout(staleTimer); box.hidden = true; };
  window.addEventListener('resize', clearStaleOnResize, { passive: true });
  let lastSpoken='';
  function applyResult(result) {
    if (['size','color'].includes(step) && result.observation && !baseline) baseline = result.observation;
    showBox(result.box, result.label);
    if (result.state === 'complete') {
      if (!emitted) {
        emitted = true;
        clearTimeout(tickTimer);
        tick.hidden = false;
        tickTimer = setTimeout(() => { tick.hidden = true; }, 1100);
        status('Step confirmed on screen');
        onAction(step, expected);
        // Reference plan: auto-advance to next custom step
        if (refSteps.length > 0 && refIdx < refSteps.length - 1) {
          refIdx++;
          const next = refSteps[refIdx];
          step = 'custom'; expected = next.instruction; baseline = ''; emitted = false; lastFingerprint = '';
          onMessage(next.instruction, 'customGuide');
          onAction('ref-step-advance', String(refIdx));
        }
      }
      return;
    }
    const changed = observation !== result.state;
    observation = result.state;
    if (['wrongWindow', 'sensitive'].includes(result.state)) { privacyPaused = true; pause(); }
    if (result.state === 'elements' && changed) onAction('elements');
    if(engine.value==='labels' && result.state==='target'){
      const line=currentLang==='ta'? 'திரையில் “'+result.label+'” என்ற சொல்லைக் குறித்துள்ளேன்.' : currentLang==='hi'? 'स्क्रीन पर “'+result.label+'” चिह्नित है।' : 'I highlighted “'+result.label+'” on your shared screen.';
      if(changed || recentSteps.at(-1)!==line)onMessage(line,'customGuide');
      recentSteps=[line];
    }else if(engine.value==='labels' && result.state==='unknown'){
      if(changed)onMessage('No unique match. Give me the exact visible English label, or choose vision guidance for a broader task.','clarifyLabel');
    }else if (step === 'custom' && result.state === 'target' && result.observation) {
      if (recentSteps.at(-1) !== result.observation) {
        recentSteps.push(result.observation);
        if (recentSteps.length > 5) recentSteps.shift();
      }
      if (changed || recentSteps.at(-2)!==result.observation && lastSpoken!==result.observation) onMessage(result.observation, 'customGuide');
      lastSpoken=result.observation;
    }
    else if (messages[result.state] && changed) onMessage(messages[result.state], result.state);
    status(messages[result.state] || (result.box ? 'Control located on your shared screen' : 'Waiting for a clear view of the control'));
  }
  async function check(force = false,selected=null) {
    if (closed || !stream || !sessionId || privacyPaused || (!selected && (!frozen.hidden || !supportedSteps.has(step) || emitted)) || activeCheck || !hasKey()) return;
    const before = generation;
    const controller = new AbortController();
    activeCheck = controller;
    refresh();
    try {
      if (!video.videoWidth || !video.videoHeight || video.readyState < 2) {
        status('Waiting for the shared tab to appear');
        return;
      }
      const scale = Math.min(1, 1600 / video.videoWidth, 1000 / video.videoHeight);
      canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
      canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
      if(selected){canvas.width=frozen.width;canvas.height=frozen.height;}
      context.drawImage(selected?frozen:video, 0, 0, canvas.width, canvas.height);
      const frame = canvas.toDataURL('image/jpeg', 0.62);
      canvas.width = canvas.height = 0;
      // Hard pre-network privacy gateway check before any frame leaves the browser
      const safe = buildSafePerception({
        session: { id: sessionId, userStarted: Boolean(stream), status: privacyPaused ? 'paused' : 'active' },
        frame,
        origin: window.location.origin,
      });
      const hash = fingerprint(safe.frame);
      if (hash === lastFingerprint && !force) return;
      box.hidden = true;
      status(engine.value==='labels'?'Finding the visible label locally…':'Checking this screen with Groq…');
      const headers = { 'Content-Type': 'application/json' };
      if (engine.value==='groq' && key()) headers.Authorization = 'Bearer ' + key();
      const response = await fetch('/api/v1/vision', {
        method: 'POST', headers, cache: 'no-store', signal: controller.signal,
        body: JSON.stringify({
          ...(sessionId ? { session_id: sessionId } : {}),
          point:selected,engine:engine.value,tutorialReference:engine.value==='groq'?getTutorialContext(expected+' '+lastUserMsg):'',step:selected?'custom':step, expectedText: expected, baseline:baseline.slice(0,100), language: currentLang, recentSteps, userMessage: lastUserMsg, frame: safe.frame
        })
      });
      const result = await response.json();
      if (closed || before !== generation) return;
      if (!response.ok) throw new Error(result.error || 'Screen checks are unavailable.');
      lastFingerprint = hash;
      if(selected && !['sensitive','wrongWindow'].includes(result.state)){
        const message=result.state==='target'?(engine.value==='labels'?'The label at your point reads “'+result.label+'”.':result.observation):'I could not identify that spot confidently. Choose a nearby label and try again.';
        showBox(result.box,result.label);onMessage(message,'pointAnswer');status('Frozen preview. Choose another point or return to live.');return;
      }
      applyResult(result);
    } catch (error) {
      if (closed || before !== generation || error.name === 'AbortError') return;
      pause();
      status(error.message || 'Screen check interrupted.');
      onMessage(state.textContent, 'error');
    } finally {
      if (activeCheck === controller) activeCheck = null;
      refresh();
      if (auto && stream && !closed && before === generation && !emitted) schedule();
    }
  }
  function schedule() {
    clearTimeout(timer);
    if (auto && !closed && stream && supportedSteps.has(step)) timer = setTimeout(() => check(), 1800);
  }
  checkButton.addEventListener('click', () => check(true));
  autoButton.addEventListener('click', () => {
    if (auto) { pause(); status('Checks paused. Only the local mirror is active.'); }
    else { privacyPaused = false; auto = true; refresh(); check(true); }
  });
  pauseButton.addEventListener('click', async () => {
    if (!sessionId || pauseButton.disabled) return;
    const resume = privacyPaused;
    privacyPaused = true;
    pause();
    pauseButton.disabled = true;
    try {
      const response = await fetch('/api/v1/sessions/' + sessionId + (resume ? '/resume' : '/pause'), {method:'POST'});
      if (!response.ok) throw new Error('Session update failed');
      if (closed) return;
      privacyPaused = !resume;
      status(resume ? 'Checks ready. Choose when to check the screen.' : 'Privacy pause active.');
    } catch {
      status('Checks remain paused. Retry resume or stop the session.');
    } finally {
      pauseButton.disabled = false;
      refresh();
    }
  });
  el('.live-saved').addEventListener('click', () => {
    if (['export', 'saveLead', 'exportVideo', 'custom'].includes(step) && stream && !emitted) {
      pause(); emitted = true; refresh(); onAction(step, 'user-confirmed');
    }
  });
  keyInput.addEventListener('input', () => { if (auto) pause(); refresh(); });
  async function start(optionalKey = '') {
    if (closed || starting || stream) return false;
    if (!navigator.mediaDevices?.getDisplayMedia) {
      status('Tab sharing needs a supported desktop browser on localhost or HTTPS.');
      onMessage(state.textContent, 'unavailable'); return false;
    }
    starting = true;
    try {
      const chosen = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: { ideal: 10, max: 15 } },
        audio: false,
        selfBrowserSurface: 'exclude',
      });
      if (closed) { chosen.getTracks().forEach(track => track.stop()); return false; }
      const track = chosen.getVideoTracks()[0];
      if (!track) {
        chosen.getTracks().forEach(track => track.stop());
        throw new Error('Choose any browser tab, desktop app window, or screen to share.');
      }
      stream = chosen;
      track.addEventListener('ended', () => {
        if (closed || stream !== chosen) return;
        clearCapture(); status('Screen sharing ended'); onEnd();
      }, { once: true });
      video.srcObject = stream;
      picture.hidden = false;
      el('.live-empty').hidden = true;
      el('.live-controls').hidden = false;updateEngine();
      keyInput.value = typeof optionalKey === 'string' ? optionalKey : '';
      status('Sharing locally. Screen checks are off.');
      refresh();
      fetch('/api/status', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(data => {
        if (closed || stream !== chosen) return;
        configured = Boolean(data?.groqConfigured);
        if(data?.localLabels)engine.add(new Option('Find a label · local','labels'));

        engine.value='groq';
        updateEngine();
        if (!hasKey()) status('Local mirror active. Enter a Groq key or choose Find a label.');
        refresh();
      }).catch(() => { });
      return true;
    } catch (error) {
      if (!closed) {
        clearCapture();
        const msg = error.name === 'NotAllowedError' ? 'Tab sharing was cancelled or blocked. You can retry or use practice.' :
          error.name === 'NotReadableError' ? 'The browser could not read the tab. Reopen Canva and try again.' : error.message;
        status(msg); onMessage(msg, 'captureError');
      }
      return false;
    } finally { starting = false; }
  }
  function setStep(next, expectedText = '') {
    const newText = typeof expectedText === 'string' ? expectedText.slice(0, 300) : '';
    if (step === next && expected === newText) return;
    const keepProgress = step === 'custom' && next === 'custom';
    cancelCheck();
    step = next; expected = newText; baseline = ''; lastFingerprint = ''; observation = ''; emitted = false;
    if (!keepProgress) recentSteps = [];
    el('.live-goal').hidden=!expected;
    el('.live-goal').textContent='Goal · '+expected;
    lastSpoken='';
    refresh(); schedule();
  }
  function setLanguage(next) { if(currentLang!==next){currentLang=next || 'en';cancelCheck();lastFingerprint='';schedule();} }
  function followUp(message){cancelCheck();lastUserMsg=message.slice(0,300);lastFingerprint='';lastSpoken='';schedule();}

  function setSessionId(id) { sessionId = id || null; refresh(); }
  function checkNow(goalText, enableAuto = false) {
    if (!sessionId || privacyPaused) return false;
    if (typeof goalText === 'string' && goalText.trim()) {
      const msg = goalText.trim().slice(0, 300);
      lastUserMsg = msg;
      if (!expected) expected = msg;
      else expected = msg;
      lastFingerprint = '';
    }
    if (!hasKey()) return false;
    if (enableAuto) auto = true;
    refresh();
    check(true);
    return true;
  }
  function destroy() {
    if (closed) return;
    closed = true; clearTimeout(tickTimer); clearTimeout(staleTimer); clearCapture(); host.remove(); expected = ''; baseline = ''; recentSteps = []; sessionId = null;
    window.removeEventListener('resize', clearStaleOnResize);
    window.removeEventListener('pagehide', destroy);
  }
  window.addEventListener('pagehide', destroy, { once: true });
  function setReferencePlan(plan) {
    refSteps = Array.isArray(plan?.steps) && plan.steps.length > 0 ? plan.steps : [];
    refIdx = 0;
    if (refSteps.length > 0) {
      step = 'custom';
      expected = refSteps[0].instruction;
      baseline = ''; lastFingerprint = ''; emitted = false;
    }
  }
  return { start, followUp, engine:()=>engine.value, setStep, setReferencePlan, setLanguage, setSessionId, checkNow, hasKey, refresh, destroy };
}
