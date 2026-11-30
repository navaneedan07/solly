// Interactive practice workshops for CRM (Salesforce/Zoho style) and Video Editing (DaVinci/Premiere style).
function attachHelpers(root, tick, demoTip, getLang, onHover = () => {}) {
  let demoTimer, tickTimer, hoverTimer, lastHover = '';
  root.addEventListener('mouseover', (event) => {
    const ctrl = event.target.closest('[data-act], [data-input], [data-target]');
    const id = ctrl ? (ctrl.dataset.act || ctrl.dataset.input || ctrl.dataset.target || '') : '';
    if (id === lastHover) return;
    lastHover = id;
    clearTimeout(hoverTimer);
    if (!id) { onHover(''); return; }
    hoverTimer = setTimeout(() => onHover(id), 180);
  });
  root.addEventListener('mouseleave', () => {
    lastHover = '';
    clearTimeout(hoverTimer);
    onHover('');
  });
  function clearDemo() {
    clearTimeout(demoTimer);
    demoTip.hidden = true;
    root.querySelectorAll('.sp-demo-pulse').forEach(el => el.classList.remove('sp-demo-pulse'));
  }
  function flashTick() {
    clearTimeout(tickTimer);
    tick.hidden = false;
    tick.classList.remove('sp-tick-pop');
    void tick.offsetWidth;
    tick.classList.add('sp-tick-pop');
    tickTimer = setTimeout(() => { tick.hidden = true; }, 1100);
  }
  function demonstrate() {
    clearDemo();
    const target = root.querySelector('.sp-target');
    if (!target) return;
    target.classList.add('sp-demo-pulse');
    target.scrollIntoView?.({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
    const rootRect = root.getBoundingClientRect();
    const rect = target.getBoundingClientRect();
    const x = Math.min(Math.max(12, rect.left - rootRect.left + rect.width / 2), rootRect.width - 140);
    const below = rect.top - rootRect.top < 54;
    const y = below ? rect.bottom - rootRect.top + 8 : rect.top - rootRect.top - 36;
    const tipText = { en: 'Click here', ta: 'இங்கே கிளிக் செய்க', hi: 'यहाँ क्लिक करें' }[getLang()] || 'Click here';
    demoTip.textContent = (below ? '↑ ' : '↓ ') + tipText;
    demoTip.style.left = Math.round(x) + 'px';
    demoTip.style.top = Math.round(y) + 'px';
    demoTip.hidden = false;
    demoTimer = setTimeout(clearDemo, 3600);
  }
  return { clearDemo, flashTick, demonstrate, cleanup() { clearTimeout(demoTimer); clearTimeout(tickTimer); clearTimeout(hoverTimer); } };
}

export function mountCrm(container, { onAction = () => {}, onHover = () => {}, language = 'en' } = {}) {
  let currentLang = language || 'en';
  let step = '', alive = true;
  const hints = { heading: '', offer: '' };
  const root = document.createElement('section');
  root.className = 'sp-editor ws-crm';
  root.setAttribute('aria-label', 'Interactive CRM practice workspace');
  root.innerHTML = `
    <div class="sp-top ws-crm-top"><span class="sp-appname">SalesCRM</span><span class="sp-document">Customer pipeline</span><button type="button" data-act="newLead">+ New Lead</button></div>
    <div class="sp-work">
      <nav class="sp-rail" aria-label="CRM sections">
        <button type="button" data-act="customers"><span aria-hidden="true" class="sp-symbol">☺</span>Customers</button>
        <button type="button" data-act="reports"><span aria-hidden="true" class="sp-symbol">▤</span>Reports</button>
      </nav>
      <div class="ws-body">
        <div class="ws-view" data-view="home">
          <h3>Dashboard overview</h3>
          <p class="ws-muted">Open Customers on the left sidebar to manage leads and follow-ups.</p>
          <div class="ws-kpis"><div><strong>18</strong><span>Active leads</span></div><div><strong>6</strong><span>Due today</span></div></div>
        </div>
        <div class="ws-view" data-view="customers" hidden>
          <h3>Customers</h3>
          <table class="ws-table"><thead><tr><th>Name</th><th>Phone</th><th>Follow-up</th></tr></thead>
            <tbody class="ws-rows"><tr><td>Ananya Textiles</td><td>98400 11223</td><td>Tomorrow</td></tr></tbody></table>
        </div>
        <div class="ws-view" data-view="form" hidden>
          <h3>New Customer Lead</h3>
          <div class="ws-form">
            <label>Customer Name <input type="text" data-input="leadName" data-target="leadName" placeholder="e.g. Priya Sharma"></label>
            <button type="button" class="ws-small-btn" data-act="applyName">Confirm Name</button>
            <label>Email Address <input type="email" data-input="emailBox" placeholder="Optional email"></label>
            <label>Phone Number <input type="tel" data-input="leadPhone" data-target="leadPhone" placeholder="e.g. 9876543210"></label>
            <button type="button" class="ws-small-btn" data-act="applyPhone">Confirm Phone</button>
            <label>Follow-up Date <select data-input="followup" data-target="followup"><option value="">Choose date…</option><option value="Tomorrow">Tomorrow</option><option value="Next Monday">Next Monday</option><option value="In 3 days">In 3 days</option></select></label>
            <button type="button" class="ws-save-btn" data-act="saveLead">Save Lead</button>
          </div>
        </div>
        <div class="sp-tick" hidden aria-hidden="true">✓</div>
      </div>
    </div>
    <div class="sp-demo-tip" hidden aria-hidden="true"></div>
    <p class="sp-message" role="status"></p>`;
  container.replaceChildren(root);
  const tick = root.querySelector('.sp-tick');
  const demoTip = root.querySelector('.sp-demo-tip');
  const message = root.querySelector('.sp-message');
  const helpers = attachHelpers(root, tick, demoTip, () => currentLang, onHover);

  function showView(name) {
    root.querySelectorAll('.ws-view').forEach(v => { v.hidden = v.dataset.view !== name; });
  }
  function setStep(id) {
    step = id || '';
    helpers.clearDemo();
    for (const el of root.querySelectorAll('[data-act], [data-target]')) {
      el.classList.toggle('sp-target', (el.dataset.target || el.dataset.act) === step);
    }
  }
  root.addEventListener('click', e => {
    const button = e.target.closest('button[data-act]');
    if (!button || button.disabled) return;
    helpers.clearDemo();
    message.textContent = '';
    const act = button.dataset.act;
    if (act === 'customers') { showView('customers'); onAction('customers'); }
    else if (act === 'reports') { onAction('reports'); }
    else if (act === 'newLead') { showView('form'); onAction('newLead'); }
    else if (act === 'applyName') {
      const val = root.querySelector('[data-input="leadName"]').value.trim();
      if (!val) return;
      onAction('leadName', val);
    } else if (act === 'applyPhone') {
      const val = root.querySelector('[data-input="leadPhone"]').value.trim();
      if (!val) return;
      onAction('leadPhone', val);
    } else if (act === 'saveLead') {
      const name = root.querySelector('[data-input="leadName"]').value.trim() || hints.heading || 'New Customer';
      const phone = root.querySelector('[data-input="leadPhone"]').value.trim() || hints.offer || '—';
      const fu = root.querySelector('[data-input="followup"]').value || 'Tomorrow';
      const tr = document.createElement('tr');
      tr.innerHTML = `<td></td><td></td><td></td>`;
      tr.children[0].textContent = name;
      tr.children[1].textContent = phone;
      tr.children[2].textContent = fu;
      root.querySelector('.ws-rows').prepend(tr);
      showView('customers');
      message.textContent = 'Lead saved to CRM.';
      onAction('saveLead');
    }
  });
  root.addEventListener('input', e => {
    if (e.target.dataset.input === 'emailBox' && step === 'leadPhone' && /\d{3,}/.test(e.target.value)) {
      onAction('emailBox');
    }
  });
  root.addEventListener('change', e => {
    if (e.target.dataset.input === 'followup' && e.target.value) onAction('followup', e.target.value);
  });
  root.addEventListener('keydown', e => {
    if (e.key !== 'Enter' || e.isComposing) return;
    if (e.target.dataset.input === 'leadName') { e.preventDefault(); root.querySelector('[data-act="applyName"]').click(); }
    if (e.target.dataset.input === 'leadPhone') { e.preventDefault(); root.querySelector('[data-act="applyPhone"]').click(); }
  });
  return {
    setStep,
    demonstrate: helpers.demonstrate,
    flashTick: helpers.flashTick,
    setLanguage(next) { currentLang = next || 'en'; },
    setCopy(copy = {}) {
      if (typeof copy.heading === 'string') { hints.heading = copy.heading; root.querySelector('[data-input="leadName"]').placeholder = copy.heading || 'e.g. Priya Sharma'; }
      if (typeof copy.offer === 'string') { hints.offer = copy.offer; root.querySelector('[data-input="leadPhone"]').placeholder = copy.offer || 'e.g. 9876543210'; }
    },
    destroy() { helpers.cleanup(); if (alive) root.remove(); alive = false; }
  };
}

export function mountVideo(container, { onAction = () => {}, onHover = () => {}, language = 'en' } = {}) {
  let currentLang = language || 'en';
  let step = '', alive = true, hasClip = false, bladeActive = false, isCut = false;
  const root = document.createElement('section');
  root.className = 'sp-editor ws-video';
  root.setAttribute('aria-label', 'Interactive video editor practice workspace');
  root.innerHTML = `
    <div class="sp-top ws-video-top"><span class="sp-appname">CutStudio</span><span class="sp-document">product-reel-v1.mp4</span>
      <select class="ws-preset" data-input="quality" data-target="quality" aria-label="Export preset"><option value="">Format…</option><option value="720p">720p Web</option><option value="1080p">1080p MP4</option></select>
      <button type="button" data-act="exportVideo">Export Video</button></div>
    <div class="sp-tools ws-video-tools">
      <button type="button" data-act="selectTool" aria-pressed="true">↖ Selection</button>
      <button type="button" data-act="blade" aria-pressed="false">✂ Blade tool</button>
      <span class="ws-timecode">00:00:14:08</span>
    </div>
    <div class="sp-work">
      <nav class="sp-rail ws-video-rail" aria-label="Editor bins">
        <button type="button" data-act="media"><span aria-hidden="true" class="sp-symbol">▶</span>Media Pool</button>
      </nav>
      <div class="ws-video-stage">
        <div class="ws-media-bin" hidden>
          <div class="ws-clip-card"><span>shop-intro-clip.mp4 (0:28)</span><button type="button" data-act="importClip">Add to Timeline</button></div>
        </div>
        <div class="ws-preview">
          <div class="ws-screen"><span class="ws-preview-label">Preview monitor · 16:9</span><strong class="ws-preview-status">Timeline empty</strong></div>
        </div>
        <div class="ws-timeline">
          <div class="ws-track-label">V1</div>
          <div class="ws-track">
            <button type="button" class="ws-clip-bar" data-act="cutClip" hidden>shop-intro-clip.mp4 · 0:28</button>
            <div class="ws-clip-split" hidden><span>Part A · 0:14</span><span>Part B · 0:14</span></div>
          </div>
        </div>
        <div class="sp-tick" hidden aria-hidden="true">✓</div>
      </div>
    </div>
    <div class="sp-demo-tip" hidden aria-hidden="true"></div>
    <p class="sp-message" role="status"></p>`;
  container.replaceChildren(root);
  const tick = root.querySelector('.sp-tick');
  const demoTip = root.querySelector('.sp-demo-tip');
  const message = root.querySelector('.sp-message');
  const helpers = attachHelpers(root, tick, demoTip, () => currentLang, onHover);

  function setStep(id) {
    step = id || '';
    helpers.clearDemo();
    for (const el of root.querySelectorAll('[data-act], [data-target]')) {
      el.classList.toggle('sp-target', (el.dataset.target || el.dataset.act) === step);
    }
  }
  root.addEventListener('click', e => {
    const button = e.target.closest('button[data-act]');
    if (!button || button.disabled) return;
    helpers.clearDemo();
    message.textContent = '';
    const act = button.dataset.act;
    if (act === 'media') {
      root.querySelector('.ws-media-bin').hidden = false;
      onAction('media');
    } else if (act === 'importClip') {
      hasClip = true;
      root.querySelector('.ws-media-bin').hidden = true;
      root.querySelector('.ws-clip-bar').hidden = false;
      root.querySelector('.ws-preview-status').textContent = 'Clip loaded · Ready to edit';
      onAction('importClip');
    } else if (act === 'selectTool') {
      bladeActive = false;
      root.querySelector('[data-act="selectTool"]').setAttribute('aria-pressed', 'true');
      root.querySelector('[data-act="blade"]').setAttribute('aria-pressed', 'false');
      onAction('selectTool');
    } else if (act === 'blade') {
      bladeActive = true;
      root.querySelector('[data-act="selectTool"]').setAttribute('aria-pressed', 'false');
      root.querySelector('[data-act="blade"]').setAttribute('aria-pressed', 'true');
      onAction('blade');
    } else if (act === 'cutClip') {
      if (!hasClip || !bladeActive) { onAction('selectTool'); return; }
      isCut = true;
      root.querySelector('.ws-clip-bar').hidden = true;
      root.querySelector('.ws-clip-split').hidden = false;
      root.querySelector('.ws-preview-status').textContent = 'Clip split at 00:00:14:08';
      onAction('cutClip');
    } else if (act === 'exportVideo') {
      if (!isCut) { onAction('exportVideo'); return; }
      message.textContent = '1080p MP4 export complete.';
      root.querySelector('.ws-preview-status').textContent = 'Exported · product-reel-v1.mp4';
      onAction('exportVideo');
    }
  });
  root.addEventListener('change', e => {
    if (e.target.dataset.input === 'quality' && e.target.value === '1080p') onAction('quality', '1080p');
  });
  return {
    setStep,
    demonstrate: helpers.demonstrate,
    flashTick: helpers.flashTick,
    setLanguage(next) { currentLang = next || 'en'; },
    setCopy() {},
    destroy() { helpers.cleanup(); if (alive) root.remove(); alive = false; }
  };
}
