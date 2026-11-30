// Solly Official Website — Progressive Enhancement (Menu, Video Chapters, Copy)
(function () {
  // 1. Accessible mobile navigation toggle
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

  // 2. Interactive Demo Video Player (Chapters + Tab switcher)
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
        const start = Number(btn.dataset.time || 0);
        if (t >= start - 0.3) activeIdx = i;
      });
      chapterBtns.forEach((btn, i) => btn.classList.toggle('is-active', i === activeIdx));
    };

    chapterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = Number(btn.dataset.time || 0);
        video.currentTime = target;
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
        const poster = tab.dataset.poster;
        const note = tab.dataset.note;
        const showChapters = tab.dataset.chapters === 'true';

        if (src && video.getAttribute('src') !== src) {
          video.pause();
          video.setAttribute('src', src);
          if (poster) video.setAttribute('poster', poster);
          video.load();
        }
        if (chaptersWrap) chaptersWrap.hidden = !showChapters;
        if (videoStatus && note) videoStatus.textContent = note;
      });
    });
  }

  // 3. Copy-to-clipboard for code blocks and inline CLI pills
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
