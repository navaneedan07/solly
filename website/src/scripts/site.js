// Solly Official Website — Interactive Simulator, Video Chapters, Menu & Copy
(function () {
  // 1. Mobile navigation toggle
  const header = document.querySelector('.site-header');
  const toggle = document.querySelector('.menu-toggle');
  if (header && toggle) {
    toggle.addEventListener('click', () => {
      const open = header.classList.toggle('menu-open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.textContent = open ? 'Close' : 'Menu';
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && header.classList.contains('menu-open')) {
        header.classList.remove('menu-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.textContent = 'Menu';
        toggle.focus();
      }
    });
  }

  // 2. Interactive Hero Coaching Simulator (Canva / CRM / Video)
  const SIM_DATA = {
    canva: {
      app: 'Canva · Diwali Poster',
      voice: '“Diwali sale poster venum, heading enga add pannanum?”',
      controls: [
        { id: 'elements', label: 'Elements', target: false },
        { id: 'text', label: 'Text', target: true },
        { id: 'uploads', label: 'Uploads', target: false },
        { id: 'download', label: 'Download PNG', target: false },
      ],
      okReply: 'Solly: “Open Text on the left — I’ve highlighted it. Then click Add a heading.”',
      wrongReply: 'Mistake caught: “That’s Elements. We need Text right below it — click the lime highlight.”',
      doneReply: 'Step complete: “Great! Now say your heading and I’ll read it back before you type.”',
    },
    crm: {
      app: 'CRM · New Customer Lead',
      voice: '“Naya customer add karna hai, phone number kahan daalu?”',
      controls: [
        { id: 'reports', label: 'Reports Tab', target: false },
        { id: 'email', label: 'Email Field', target: false },
        { id: 'phone', label: 'Phone Field', target: true },
        { id: 'save', label: 'Save Lead', target: false },
      ],
      okReply: 'Solly: “Enter the customer’s phone number in the highlighted Phone Field.”',
      wrongReply: 'Mistake caught: “That’s not the Phone box. Use the highlighted Phone Field instead.”',
      doneReply: 'Step complete: “Phone captured cleanly. Ready to review and click Save Lead.”',
    },
    video: {
      app: 'DaVinci · Timeline Cut',
      voice: '“First drum beat la clip cut pannanum.”',
      controls: [
        { id: 'select', label: 'Selection Tool (A)', target: false },
        { id: 'blade', label: 'Blade Tool (B)', target: true },
        { id: 'zoom', label: 'Timeline Zoom', target: false },
        { id: 'export', label: 'Export 1080p MP4', target: false },
      ],
      okReply: 'Solly: “Switch to the highlighted Blade Tool (B) to split right on the first transient.”',
      wrongReply: 'Mistake caught: “That’s the Selection tool — it moves clips. Pick Blade Tool (B) to cut.”',
      doneReply: 'Step complete: “Blade active! Click on the playhead to split cleanly without touching audio.”',
    },
  };

  const simTabs = Array.from(document.querySelectorAll('.sim-tab'));
  const simAppLabel = document.getElementById('sim-app-label');
  const simVoice = document.getElementById('sim-voice');
  const simControls = document.getElementById('sim-controls');
  const simReply = document.getElementById('sim-reply');

  function renderSim(key) {
    const d = SIM_DATA[key];
    if (!d || !simControls) return;
    simAppLabel.textContent = d.app;
    simVoice.textContent = d.voice;
    simReply.textContent = d.okReply;
    simReply.className = 'sim-reply';
    simControls.innerHTML = '';
    d.controls.forEach((c) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sim-ctrl' + (c.target ? ' is-target' : '');
      btn.innerHTML = `<span>${c.label}</span>${c.target ? '<span class="sim-tag">TARGET</span>' : ''}`;
      btn.addEventListener('click', () => {
        simControls.querySelectorAll('.sim-ctrl').forEach((el) => el.classList.remove('is-wrong'));
        if (c.target) {
          simReply.textContent = d.doneReply;
          simReply.className = 'sim-reply';
        } else {
          btn.classList.add('is-wrong');
          simReply.textContent = d.wrongReply;
          simReply.className = 'sim-reply is-err';
        }
      });
      simControls.appendChild(btn);
    });
  }

  if (simTabs.length) {
    simTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        simTabs.forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
        renderSim(tab.dataset.sim);
      });
    });
    renderSim('canva');
  }

  // 3. Video Theater (Tabs + Chapters)
  const video = document.getElementById('solly-demo-video');
  const chapterBtns = Array.from(document.querySelectorAll('.chapter-btn'));
  const tabBtns = Array.from(document.querySelectorAll('.demo-tab'));
  const chaptersWrap = document.getElementById('demo-chapters-wrap');
  const videoStatus = document.getElementById('demo-video-note');

  if (video && chapterBtns.length) {
    const syncActiveChapter = () => {
      const t = video.currentTime || 0;
      let activeIdx = 0;
      chapterBtns.forEach((btn, i) => {
        if (t >= Number(btn.dataset.time || 0) - 0.3) activeIdx = i;
      });
      chapterBtns.forEach((btn, i) => btn.classList.toggle('is-active', i === activeIdx));
    };
    chapterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        video.currentTime = Number(btn.dataset.time || 0);
        video.play().catch(() => {});
        syncActiveChapter();
      });
    });
    video.addEventListener('timeupdate', syncActiveChapter);
  }

  if (video && tabBtns.length) {
    tabBtns.forEach((tab) => {
      tab.addEventListener('click', () => {
        tabBtns.forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
        const src = tab.dataset.src;
        if (src && video.getAttribute('src') !== src) {
          video.pause();
          video.setAttribute('src', src);
          if (tab.dataset.poster) video.setAttribute('poster', tab.dataset.poster);
          video.load();
        }
        if (chaptersWrap) chaptersWrap.hidden = tab.dataset.chapters !== 'true';
        if (videoStatus && tab.dataset.note) videoStatus.textContent = tab.dataset.note;
      });
    });
  }

  // 4. Copy-to-clipboard
  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const targetText = btn.dataset.copy || btn.closest('.code-block')?.querySelector('pre')?.innerText?.trim();
      if (!targetText) return;
      try {
        await navigator.clipboard.writeText(targetText);
        const prev = btn.textContent;
        btn.textContent = 'Copied';
        setTimeout(() => { btn.textContent = prev; }, 1600);
      } catch {
        btn.textContent = 'Copy manually';
      }
    });
  });
})();
