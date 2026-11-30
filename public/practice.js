// The practice and the PNG use the same canvas. All edits originate in user input.
const SIZE = { width: 1080, height: 1350 };
const COLORS = [
  ['Ivory', '#fff2ce'],
  ['Marigold', '#ffbe4e'],
  ['Rose', '#ff9ca6'],
  ['Emerald', '#7ef0c2'],
  ['Sky', '#9ad9ff'],
  ['Coral', '#ff8e6e'],
];

function drawPoster(canvas, design) {
  const ctx = canvas.getContext('2d');
  const { width, height } = SIZE;
  ctx.clearRect(0, 0, width, height);
  const sky = ctx.createLinearGradient(0, 0, width, height);
  sky.addColorStop(0, '#310e28');
  sky.addColorStop(0.52, '#6a1c33');
  sky.addColorStop(1, '#3b1029');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  function curve(draw, fill, stroke, lineWidth = 2) {
    ctx.beginPath();
    draw();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.stroke(); }
  }
  function dot(x, y, radius, fill) {
    curve(() => ctx.arc(x, y, radius, 0, 2 * Math.PI), fill);
  }
  function star(x, y, size, fill) {
    curve(() => {
      ctx.moveTo(x, y - size);
      ctx.quadraticCurveTo(x + size * 0.12, y - size * 0.12, x + size, y);
      ctx.quadraticCurveTo(x + size * 0.12, y + size * 0.12, x, y + size);
      ctx.quadraticCurveTo(x - size * 0.12, y + size * 0.12, x - size, y);
      ctx.quadraticCurveTo(x - size * 0.12, y - size * 0.12, x, y - size);
    }, fill);
  }

  ctx.strokeStyle = '#aa6849';
  ctx.lineWidth = 2;
  ctx.strokeRect(31, 31, width - 62, height - 62);
  ctx.strokeStyle = '#c08156';
  ctx.strokeRect(43, 43, width - 86, height - 86);

  // A row of marigold garlands and hanging brass ornaments.
  for (let i = 0; i < 6; i++) {
    const x = i * 180;
    curve(() => { ctx.moveTo(x, 34); ctx.quadraticCurveTo(x + 90, 194, x + 180, 34); }, null, '#d79b56', 4);
    for (let j = 1; j < 13; j++) {
      const t = j / 13;
      dot(x + 180 * t, 34 + 320 * t * (1 - t), 5 + 2 * Math.sin(Math.PI * t), j % 2 ? '#f28b30' : '#ffc85f');
    }
    const mid = x + 90;
    curve(() => { ctx.moveTo(mid, 114); ctx.lineTo(mid, 146); }, null, '#d79b56');
    star(mid, 155, 13, '#f4c578');
  }

  const artOffset = design.heading || design.offer ? 0 : -212;
  const glow = ctx.createRadialGradient(540, 885 + artOffset, 5, 540, 885 + artOffset, 440);
  glow.addColorStop(0, '#ed9a4c77');
  glow.addColorStop(0.5, '#c7614129');
  glow.addColorStop(1, '#c7614100');
  ctx.fillStyle = glow;
  ctx.fillRect(60, 480 + artOffset, 960, 830);

  // Repeat a few simple stamped motifs in the print's lower border.
  for (const [x, y, scale] of [[125, 374, 13], [942, 370, 20], [175, 730, 18],
    [903, 703, 12], [256, 908, 11], [805, 868, 17], [343, 793, 9], [715, 731, 12]]) {
    star(x, y, scale, '#eeb469');
    dot(x + 20, y - 21, 2.8, '#f5cd88');
  }
  for (let i = 0; i < 9; i++) {
    const x = 110 + i * 108;
    curve(() => {
      ctx.moveTo(x, 1281);
      ctx.bezierCurveTo(x - 23, 1270, x - 26, 1248, x, 1229);
      ctx.bezierCurveTo(x + 24, 1249, x + 24, 1268, x, 1281);
    }, null, '#c9865c', 3);
    dot(x, 1259, 3.5, '#efb572');
  }

  // Diya flame, lip and chased copper bowl.
  ctx.save();
  ctx.translate(0, artOffset);
  for (let ray = 0; ray <= 24; ray++) {
    const angle = Math.PI + Math.PI * ray / 24;
    const near = 149;
    const far = ray % 2 ? 173 : 204;
    curve(() => {
      ctx.moveTo(541 + Math.cos(angle) * near, 914 + Math.sin(angle) * near);
      ctx.lineTo(541 + Math.cos(angle) * far, 914 + Math.sin(angle) * far);
    }, null, '#e6a06588', 3);
  }
  const flame = ctx.createLinearGradient(540, 730, 540, 1006);
  flame.addColorStop(0, '#ffe9a2');
  flame.addColorStop(0.56, '#ffc04d');
  flame.addColorStop(1, '#e76529');
  curve(() => {
    ctx.moveTo(539, 995);
    ctx.bezierCurveTo(423, 937, 524, 848, 566, 731);
    ctx.bezierCurveTo(547, 846, 671, 925, 539, 995);
  }, flame);
  curve(() => {
    ctx.moveTo(539, 989); ctx.bezierCurveTo(495, 956, 541, 908, 549, 871);
    ctx.bezierCurveTo(564, 914, 601, 958, 539, 989);
  }, '#fff2b7');
  const bowl = ctx.createLinearGradient(0, 987, 0, 1160);
  bowl.addColorStop(0, '#ffb557');
  bowl.addColorStop(0.56, '#c65a2d');
  bowl.addColorStop(1, '#8d2c31');
  curve(() => {
    ctx.moveTo(319, 991); ctx.quadraticCurveTo(540, 1081, 761, 991);
    ctx.bezierCurveTo(722, 1144, 627, 1152, 542, 1163);
    ctx.bezierCurveTo(451, 1151, 361, 1138, 319, 991);
  }, bowl, '#efab64', 3);
  curve(() => ctx.ellipse(540, 990, 220, 36, 0, 0, Math.PI * 2), '#a23836', '#ffcd73', 8);
  curve(() => {
    ctx.moveTo(345, 1049); ctx.quadraticCurveTo(541, 1133, 735, 1049);
  }, null, '#ffc06b', 5);
  for (let i = 0; i < 13; i++) {
    const t = i / 12;
    dot(365 + t * 350, 1066 + 45 * Math.sin(Math.PI * t), 4, '#ffcf81');
  }
  curve(() => {
    ctx.moveTo(502, 1160); ctx.lineTo(578, 1160); ctx.lineTo(598, 1181);
    ctx.lineTo(482, 1181); ctx.closePath();
  }, '#dd955a');
  ctx.restore();

  const x = design.centered ? 540 : 112;
  ctx.textAlign = design.centered ? 'center' : 'left';
  ctx.textBaseline = 'middle';
  function write(text, y, size, font, weight, fill) {
    if (!text) return;
    let lines;
    let px = size;
    do {
      ctx.font = weight + ' ' + px + 'px ' + font;
      lines = [''];
      for (const word of text.trim().split(/\s+/u)) {
        const index = lines.length - 1;
        const candidate = lines[index] ? lines[index] + ' ' + word : word;
        if (lines[index] && ctx.measureText(candidate).width > 860) lines.push(word);
        else lines[index] = candidate;
      }
      if (lines.length <= 2 || px <= 22) break;
      px -= 3;
    } while (true);
    ctx.fillStyle = fill;
    const firstY = y - (lines.length - 1) * px * 0.59;
    lines.forEach((line, index) => ctx.fillText(line, x, firstY + index * px * 1.18, 860));
  }
  write(design.heading, 398, design.size * 1.5, 'Georgia, "Nirmala UI", serif', 'bold', design.color);
  write(design.offer, 596, 49, 'Arial, "Nirmala UI", sans-serif', '500', '#ffeacb');
  if (design.badge) {
    ctx.save();
    ctx.fillStyle = '#ffbe4e';
    ctx.beginPath();
    ctx.roundRect(350, 222, 380, 62, 31);
    ctx.fill();
    ctx.fillStyle = '#310e28';
    ctx.font = 'bold 30px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(design.badge, 540, 254, 340);
    ctx.restore();
  }
  canvas.setAttribute('aria-label', [design.heading, design.offer, design.badge, 'Diwali poster with a glowing diya'].filter(Boolean).join('. '));
}

const labels = {
  text: 'Text', elements: 'Elements', heading: 'Add a heading', offer: 'Add offer text',
  size: 'Font size', color: 'Text colour', align: 'Centre align', share: 'Share',
  download: 'Download', png: 'PNG', export: 'Download PNG',
};

export function mountPractice(container, { onAction = () => {}, onHover = () => {}, language = 'en' } = {}) {
  let currentLang = language || 'en';
  const root = document.createElement('section');
  root.className = 'sp-editor';
  root.setAttribute('aria-label', 'Interactive practice editor');
  root.innerHTML = `
    <div class="sp-top"><span class="sp-appname">Practice editor</span><span class="sp-document">Diwali sale poster</span><button type="button" data-act="share">Share</button></div>
    <div class="sp-tools" aria-label="Text formatting"><label><span>Font size</span><select data-input="size" data-target="size" aria-label="Font size"><option value="48">48</option><option value="64">64</option><option value="72">72</option><option value="96">96</option></select></label><button type="button" data-act="palette" data-target="color"><span class="sp-color-dot"></span>Text colour</button><button type="button" data-act="align" aria-pressed="false">Centre align</button></div>
    <div class="sp-work"><nav class="sp-rail" aria-label="Editor panels"><button type="button" data-act="text"><span aria-hidden="true" class="sp-symbol">T</span>Text</button><button type="button" data-act="elements"><span aria-hidden="true" class="sp-symbol">◇</span>Elements</button><button type="button" data-act="pro"><span aria-hidden="true" class="sp-symbol">♛</span>Pro</button></nav><div class="sp-canvas"><canvas width="1080" height="1350" role="img"></canvas><div class="sp-tick" hidden aria-hidden="true">✓</div></div></div>
    <div class="sp-panel" hidden></div>
    <div class="sp-popup" hidden role="dialog" aria-label="Upgrade banner">
      <div class="sp-popup-card">
        <button type="button" class="sp-popup-close" data-act="closePopup" aria-label="Close upgrade pop-up">×</button>
        <p class="sp-popup-badge">CANVA PRO</p>
        <strong>Unlock premium Diwali templates</strong>
        <p>Start a free 30-day trial to access Pro graphics and fonts.</p>
      </div>
    </div>
    <div class="sp-demo-tip" hidden aria-hidden="true"></div>
    <p class="sp-message" role="status"></p>`;
  container.replaceChildren(root);
  const canvas = root.querySelector('canvas');
  const panel = root.querySelector('.sp-panel');
  const popup = root.querySelector('.sp-popup');
  const demoTip = root.querySelector('.sp-demo-tip');
  const tick = root.querySelector('.sp-tick');
  const message = root.querySelector('.sp-message');
  const design = { heading: '', offer: '', size: 48, color: COLORS[0][1], centered: false, badge: '' };
  const hints = { heading: '', offer: '' };
  let step = '';
  let panelName = '';
  let alive = true;
  let fileType = '';
  let demoTimer, tickTimer, hoverTimer, lastHover = '';

  function paint() { drawPoster(canvas, design); }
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
  function btn(action, title = labels[action]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.act = action;
    button.textContent = title;
    return button;
  }
  function setStep(id) {
    step = id || '';
    clearDemo();
    for (const element of root.querySelectorAll('[data-act], [data-target]')) {
      element.classList.toggle('sp-target', !popup.hidden ? element.dataset.act === 'closePopup' : (element.dataset.target || element.dataset.act) === step);
    }
    if (!popup.hidden) return;
    // Reopen the control panel intentionally if the user dismissed it.
    const reopenText = key => panelName === 'text' ? key : 'text';
    const reopenDownload = panelName === 'share' ? 'download' : 'share';
    const fallback = {
      heading: 'text', offer: 'text', headingText: reopenText('heading'), offerText: reopenText('offer'),
      download: 'share', png: reopenDownload, export: reopenDownload,
    };
    if (!root.querySelector('.sp-target') && fallback[step]) {
      root.querySelector('[data-act="' + fallback[step] + '"]')?.classList.add('sp-target');
    }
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
    const tipText = { en: 'Click here', ta: 'இங்கே கிளிக் செய்க', hi: 'यहाँ क्लिक करें' }[currentLang] || 'Click here';
    demoTip.textContent = (below ? '↑ ' : '↓ ') + tipText;
    demoTip.style.left = Math.round(x) + 'px';
    demoTip.style.top = Math.round(y) + 'px';
    demoTip.hidden = false;
    demoTimer = setTimeout(clearDemo, 3600);
  }
  function dismiss(restoreFocus = false) {
    const previous = panelName;
    panel.hidden = true;
    panelName = '';
    panel.replaceChildren();
    if (restoreFocus) {
      const control = {text:'text',elements:'elements',color:'palette',share:'share',download:'share',heading:'text',offer:'text'}[previous];
      root.querySelector('[data-act="' + control + '"]')?.focus();
    }
    setStep(step);
  }
  function show(name, title, children) {
    panelName = name;
    const header = document.createElement('header');
    const head = document.createElement('strong');
    head.textContent = title;
    const close = btn('close', '×');
    close.setAttribute('aria-label', 'Close ' + title);
    header.append(head, close);
    panel.replaceChildren(header, ...children);
    panel.hidden = false;
    setStep(step);
  }
  function editText(key) {
    const field = document.createElement('input');
    field.type = 'text';
    field.maxLength = 180;
    field.lang = currentLang;
    field.dataset.input = key;
    field.dataset.target = key + 'Text';
    field.setAttribute('aria-label', key === 'heading' ? 'Poster heading' : 'Poster offer text');
    field.placeholder = hints[key] || (key === 'heading' ? 'Type your heading' : 'Type your offer');
    field.value = design[key];
    show(key, key === 'heading' ? 'Poster heading' : 'Offer text', [field, btn(key + 'Text', 'Apply text')]);
    field.focus();
  }
  function applyText(key) {
    const field = panel.querySelector('input');
    if (!field) return;
    const value = field.value.trim();
    if (!value) { field.focus(); field.required = true; field.reportValidity(); return; }
    design[key] = value;
    paint();
    dismiss();
    onAction(key + 'Text', value);
  }
  function downloadPanel() {
    const type = btn('png', fileType === 'PNG' ? 'PNG ✓' : 'PNG');
    type.setAttribute('aria-pressed', String(fileType === 'PNG'));
    const save = btn('export');
    save.disabled = fileType !== 'PNG';
    show('download', 'Download options', [type, save]);
  }
  function downloadPng() {
    if (fileType !== 'PNG') return;
    const anchor = document.createElement('a');
    anchor.download = 'diwali-sale-poster.png';
    anchor.href = canvas.toDataURL('image/png');
    root.append(anchor);
    anchor.click();
    anchor.remove();
    dismiss();
    message.textContent = 'PNG download started.';
    onAction('export');
  }
  root.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-act]');
    if (!button || button.disabled || !root.contains(button)) return;
    message.textContent = '';
    const action = button.dataset.act;
    clearDemo();
    switch (action) {
      case 'close': dismiss(true); return;
      case 'pro':
        popup.hidden = false;
        setStep(step);
        onAction('popup');
        return;
      case 'closePopup':
        popup.hidden = true;
        setStep(step);
        root.querySelector('[data-act="pro"]')?.focus();
        return;
      case 'text': show('text', 'Text', [btn('heading'), btn('offer')]); break;
      case 'elements': {
        const badges = [
          ['★ FESTIVE SALE', 'Sale Badge'],
          ['✦ LIMITED OFFER', 'Sparkle Ribbon'],
          ['● FREE DELIVERY', 'Delivery Tag'],
        ];
        show('elements', 'Elements', badges.map(([text, label]) => {
          const b = btn('badge', label);
          b.dataset.badge = text;
          return b;
        }));
        break;
      }
      case 'badge':
        design.badge = design.badge === button.dataset.badge ? '' : button.dataset.badge;
        paint(); dismiss(); onAction('badge', design.badge); return;
      case 'heading': case 'offer': editText(action); break;
      case 'headingText': case 'offerText': applyText(action === 'headingText' ? 'heading' : 'offer'); return;
      case 'palette':
        show('color', 'Text colour', COLORS.map(([name, hex]) => {
          const swatch = btn('color', name);
          swatch.dataset.hex = hex;
          swatch.style.setProperty('--swatch', hex);
          return swatch;
        }));
        return;
      case 'color':
        design.color = button.dataset.hex;
        root.querySelector('.sp-color-dot').style.backgroundColor = design.color;
        paint(); dismiss(); onAction('color', design.color); return;
      case 'align':
        design.centered = true;
        button.setAttribute('aria-pressed','true');
        paint(); dismiss(); break;
      case 'share': show('share', 'Share design', [btn('download')]); break;
      case 'download': downloadPanel(); break;
      case 'png': fileType = 'PNG'; downloadPanel(); break;
      case 'export': downloadPng(); return;
      default: return;
    }
    onAction(action);
  });
  root.addEventListener('change', (event) => {
    if (event.target.dataset.input === 'size') {
      design.size = Number(event.target.value);
      paint(); dismiss(); onAction('size', design.size);
    }
  });
  root.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !popup.hidden) { popup.hidden = true; setStep(step); return; }
    if (event.key === 'Escape' && !panel.hidden) { dismiss(true); return; }
    const key = event.target.dataset.input;
    if (!event.isComposing && event.key === 'Enter' && ['heading', 'offer'].includes(key)) {
      event.preventDefault(); applyText(key);
    }
  });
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
  paint();
  return {
    setStep,
    demonstrate,
    flashTick,
    setLanguage(next) { currentLang = next || 'en'; },
    setCopy(copy = {}) {
      for (const key of ['heading', 'offer']) {
        if (typeof copy[key] === 'string') hints[key] = copy[key];
      }
      const field = panel.querySelector('input');
      if (field && hints[field.dataset.input]) field.placeholder = hints[field.dataset.input];
    },
    destroy() {
      clearTimeout(demoTimer);
      clearTimeout(tickTimer);
      clearTimeout(hoverTimer);
      if (alive) root.remove();
      alive = false;
    }
  };
}
