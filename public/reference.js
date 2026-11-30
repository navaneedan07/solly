// Reference image upload, analysis, and plan injection for Solly.
// Emits a 'solly:reference-plan' CustomEvent on window when a plan is ready.

(function () {
  'use strict';

  const $ = id => document.getElementById(id);

  let referenceDataUrl = null;
  let currentPlan = null;

  // ── Show / hide the panel based on workflow ─────────────────────────────────
  function syncPanelVisibility() {
    const pressed = document.querySelector('.wf-tab[aria-pressed="true"]');
    const wf = pressed?.dataset?.wf || 'canva';
    const show = ['canva', 'any'].includes(wf);
    $('ref-panel').hidden = !show;
  }

  document.querySelectorAll('.wf-tab').forEach(btn => {
    btn.addEventListener('click', () => setTimeout(syncPanelVisibility, 0));
  });
  syncPanelVisibility();

  // ── File drop zone ──────────────────────────────────────────────────────────
  const drop = $('ref-drop');
  const fileInput = $('ref-file');

  drop.addEventListener('click', e => { if (e.target !== fileInput) fileInput.click(); });
  drop.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') fileInput.click(); });

  drop.addEventListener('dragover', e => { e.preventDefault(); drop.classList.add('drag-over'); });
  drop.addEventListener('dragleave', () => drop.classList.remove('drag-over'));
  drop.addEventListener('drop', e => {
    e.preventDefault();
    drop.classList.remove('drag-over');
    const file = e.dataTransfer?.files?.[0];
    if (file) loadFile(file);
  });

  fileInput.addEventListener('change', () => {
    const file = fileInput.files?.[0];
    if (file) loadFile(file);
    fileInput.value = '';
  });

  function loadFile(file) {
    if (!file.type.startsWith('image/')) { setStatus('Please upload a JPEG, PNG or WebP image.', 'error'); return; }
    if (file.size > 4_000_000) { setStatus('Image too large — please use an image under 4 MB.', 'error'); return; }
    const reader = new FileReader();
    reader.onload = e => {
      referenceDataUrl = e.target.result;
      showPreview(referenceDataUrl);
      clearPlan();
      setStatus('Image loaded. Add your twist and click Analyse →');
      $('ref-twist-row').hidden = false;
      $('ref-clear').hidden = false;
    };
    reader.readAsDataURL(file);
  }

  function showPreview(dataUrl) {
    const thumb = $('ref-thumb');
    thumb.src = dataUrl;
    thumb.hidden = false;
    $('ref-drop-label').hidden = true;
  }

  // ── Analyse ─────────────────────────────────────────────────────────────────
  $('ref-analyze').addEventListener('click', analyse);
  $('ref-twist').addEventListener('keydown', e => { if (e.key === 'Enter') analyse(); });

  async function analyse() {
    if (!referenceDataUrl) { setStatus('Upload a reference image first.', 'error'); return; }

    const twist = $('ref-twist').value.trim();
    const lang = document.getElementById('language')?.value || 'en';
    const pressed = document.querySelector('.wf-tab[aria-pressed="true"]');
    const tool = pressed?.dataset?.wf || 'canva';
    const apiKey = document.getElementById('coach-key')?.value?.trim() || '';

    setStatus('Analysing reference…', 'loading');
    $('ref-analyze').disabled = true;

    // Resize image to max 800px wide to keep payload small
    const compressed = await resizeImage(referenceDataUrl, 800, 0.82);

    try {
      const headers = { 'Content-Type': 'application/json' };
      if (apiKey) headers['Authorization'] = 'Bearer ' + apiKey;

      const res = await fetch('/api/v1/analyze-reference', {
        method: 'POST',
        headers,
        body: JSON.stringify({ reference: compressed, userTwist: twist, tool, language: lang }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Analysis failed');

      currentPlan = data;
      showPlan(data);
      emitPlan(data);
    } catch (err) {
      setStatus('Error: ' + err.message, 'error');
    } finally {
      $('ref-analyze').disabled = false;
    }
  }

  function showPlan(plan) {
    setStatus('Plan ready — ' + plan.steps.length + ' steps. Start your session to follow it.', 'ok');

    const list = $('ref-steps');
    list.replaceChildren(
      ...plan.steps.map((s, i) => {
        const li = document.createElement('li');
        li.className = 'ref-step-item';
        li.innerHTML = `<span class="ref-step-num">${i + 1}</span><span class="ref-step-text">${escHtml(s.instruction)}</span>`;
        return li;
      })
    );
    list.hidden = false;

    $('ref-badge').hidden = false;
    $('ref-details').open = true;
  }

  function emitPlan(plan) {
    window.dispatchEvent(new CustomEvent('solly:reference-plan', { detail: plan }));
  }

  function clearPlan() {
    currentPlan = null;
    $('ref-steps').replaceChildren();
    $('ref-steps').hidden = true;
    $('ref-badge').hidden = true;
    setStatus('');
    window.dispatchEvent(new CustomEvent('solly:reference-plan', { detail: null }));
  }

  // ── Clear button ─────────────────────────────────────────────────────────────
  $('ref-clear').addEventListener('click', () => {
    referenceDataUrl = null;
    clearPlan();
    $('ref-thumb').hidden = true;
    $('ref-thumb').src = '';
    $('ref-drop-label').hidden = false;
    $('ref-twist-row').hidden = true;
    $('ref-twist').value = '';
    $('ref-clear').hidden = true;
  });

  // ── Helpers ──────────────────────────────────────────────────────────────────
  function setStatus(msg, type = '') {
    const el = $('ref-status');
    el.textContent = msg;
    el.className = 'ref-status' + (type ? ' ref-status--' + type : '');
  }

  function escHtml(str) {
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function resizeImage(dataUrl, maxWidth, quality) {
    return new Promise(resolve => {
      const img = new Image();
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = w; canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = dataUrl;
    });
  }

  // Expose current plan for app.js to read
  window.__sollyReferencePlan = () => currentPlan;
})();
