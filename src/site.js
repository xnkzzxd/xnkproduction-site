/* XNK — site behaviour. Small, no dependencies.
   Motion rules: transform/opacity only, nothing runs off-screen,
   loops stop after a while, everything still under reduced motion. */
(() => {
  const d = document, root = d.documentElement;
  const $ = (s, el = d) => el.querySelector(s);
  const $$ = (s, el = d) => [...el.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
  const data = JSON.parse(($('#i18n') || {}).textContent || '{"en":[],"wa":{}}');

  // ---------- reveal (mark what is already on screen first, so nothing flashes) ----------
  const inView = (el) => { const r = el.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; };
  $$('.rv').forEach((el) => { if (inView(el)) el.classList.add('in'); });
  root.classList.add('js');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    $$('.rv:not(.in)').forEach((el) => io.observe(el));
  } else $$('.rv').forEach((el) => el.classList.add('in'));

  // ---------- language ----------
  const orig = new Map();
  function setLang(lang) {
    root.lang = lang;
    $$('[data-t]').forEach((el) => {
      if (!orig.has(el)) orig.set(el, el.textContent);
      el.textContent = lang === 'en' ? data.en[+el.dataset.t] : orig.get(el);
    });
    $$('[data-th]').forEach((el) => {
      if (!orig.has(el)) orig.set(el, el.innerHTML);
      if (lang === 'en') {
        const [a, b] = data.en[+el.dataset.th].split('|').map((x) => x.trim());
        const soft = d.createElement('span'); soft.className = 'soft'; soft.textContent = a;
        const key = d.createElement('span'); key.className = 'key'; key.textContent = b;
        el.replaceChildren(soft, ' ', key);
      } else el.innerHTML = orig.get(el);
    });
    $$('[data-split]').forEach((el) => {
      if (!orig.has(el)) orig.set(el, el.innerHTML);
      if (lang === 'en') el.innerHTML = data.en[+el.dataset.split].split(' ').map((w) => `<span class="w"><span>${w.replace(/[&<>]/g, '')}</span></span>`).join(' ');
      else el.innerHTML = orig.get(el);
      $$('.w > span', el).forEach((s) => { s.style.animation = 'none'; s.style.transform = 'none'; });
    });
    $$('[data-wa]').forEach((a) => {
      const m = data.wa[a.dataset.wa];
      if (m) a.href = `https://wa.me/${data.phone}?text=${encodeURIComponent(m[lang] || m.id)}`;
    });
    const og = $('meta[property="og:locale"]'); if (og) og.content = lang === 'en' ? 'en_US' : 'id_ID';
    store.set('xnk_lang', lang);
  }
  const want = new URLSearchParams(location.search).get('lang') || store.get('xnk_lang');
  if (want === 'en') setLang('en');
  const lb = $('.lang'); if (lb) lb.addEventListener('click', () => setLang(root.lang === 'en' ? 'id' : 'en'));

  // ---------- nav ----------
  const nav = $('.nav');
  let ticking = false;
  const onScroll = () => { if (ticking) return; ticking = true; requestAnimationFrame(() => { nav.classList.toggle('solid', scrollY > 8); ticking = false; }); };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const menu = $('#menu'), mb = $('.menu-btn');
  const closeMenu = () => { if (!menu || menu.hidden) return; menu.hidden = true; mb.setAttribute('aria-expanded', 'false'); d.body.style.overflow = ''; mb.focus(); };
  if (menu && mb) {
    mb.addEventListener('click', () => { menu.hidden = false; mb.setAttribute('aria-expanded', 'true'); d.body.style.overflow = 'hidden'; $('nav a', menu).focus(); });
    $('.menu-x', menu).addEventListener('click', closeMenu);
    $$('a', menu).forEach((a) => a.addEventListener('click', closeMenu));
    addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });
  }

  // ---------- loops that run only while visible, and stop after a while ----------
  function liveWhileVisible(el, maxMs) {
    if (!el || reduce || !('IntersectionObserver' in window)) return;
    let timer = 0;
    new IntersectionObserver(([e]) => {
      clearTimeout(timer);
      if (e.isIntersecting) { el.classList.add('live'); timer = setTimeout(() => el.classList.remove('live'), maxMs); }
      else el.classList.remove('live');
    }, { threshold: 0.05 }).observe(el);
  }
  liveWhileVisible($('.hero:not(.hero-sm)'), 45000);
  liveWhileVisible($('.marquee'), 40000);
  liveWhileVisible($('.reel'), 64000);

  // ---------- hero parallax (desktop, only while hero is on screen) ----------
  const montage = $('.montage');
  if (montage && !reduce && innerWidth >= 900) {
    let on = false, raf = 0;
    new IntersectionObserver(([e]) => { on = e.isIntersecting; }).observe(montage);
    addEventListener('scroll', () => {
      if (!on || raf) return;
      raf = requestAnimationFrame(() => { raf = 0; montage.style.transform = `translateY(${scrollY * 0.25}px) rotate(-8deg) scale(1.15)`; });
    }, { passive: true });
  }

  // ---------- count up the proof numbers once ----------
  if (!reduce) $$('[data-count]').forEach((el) => {
    const m = /^(\d+)(\D*)$/.exec(el.dataset.count); if (!m || +m[1] >= 1900) return;
    const n = +m[1], suf = m[2];
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; io.disconnect();
      const t0 = performance.now();
      const step = (t) => { const p = Math.min(1, (t - t0) / 1100); el.textContent = Math.round(n * (1 - Math.pow(1 - p, 3))) + suf; if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
    io.observe(el);
  });

  // ---------- sticky product tour: the step in the middle of the screen picks the screenshot ----------
  $$('.app').forEach((app) => {
    const steps = $$('.step', app), shots = $$('[data-shot]', app);
    const pick = (i) => {
      steps.forEach((s, k) => s.classList.toggle('on', k === i));
      shots.forEach((s, k) => s.classList.toggle('on', k === Math.min(i, shots.length - 1)));
    };
    pick(0);
    if (!('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) pick(+e.target.dataset.step); }), { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach((s) => io.observe(s));
    steps.forEach((s) => s.addEventListener('click', () => pick(+s.dataset.step)));
  });

  // ---------- magnetic buttons (fine pointers only) ----------
  if (fine && !reduce) $$('.mag').forEach((b) => {
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
    });
    b.addEventListener('pointerleave', () => { b.style.transform = ''; });
  });

  // ---------- work filter ----------
  $$('.chip').forEach((c) => c.addEventListener('click', () => {
    $$('.chip').forEach((x) => { x.classList.toggle('on', x === c); x.setAttribute('aria-pressed', x === c); });
    $('.work-grid').classList.toggle('filtered', c.dataset.f !== 'all');
    $$('.site').forEach((s) => { s.hidden = c.dataset.f !== 'all' && s.dataset.tag !== c.dataset.f; if (!s.hidden) s.classList.add('in'); });
  }));

  // ---------- video cards: hovering plays the video's real frames (loaded on first hover) ----------
  if (fine && !reduce) $$('.vid-frames').forEach((box) => {
    const card = box.closest('.vid'); let imgs = null, k = 0, timer = 0;
    const show = () => { imgs.forEach((im, j) => im.classList.toggle('on', j === k)); k = (k + 1) % imgs.length; };
    card.addEventListener('pointerenter', () => {
      if (!imgs) imgs = box.dataset.frames.split(',').map((f) => { const im = new Image(); im.alt = ''; im.decoding = 'async'; im.src = `/assets/img/frames/${f}.webp`; box.appendChild(im); return im; });
      k = 0; show(); timer = setInterval(show, 900);
    });
    card.addEventListener('pointerleave', () => { clearInterval(timer); imgs && imgs.forEach((im) => im.classList.remove('on')); });
  });

  // ---------- video: load the YouTube player only on tap ----------
  const dlg = $('dialog.yt');
  if (dlg) {
    const box = $('.yt-box', dlg);
    const open = (id) => {
      box.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0&playsinline=1" title="YouTube" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
      dlg.showModal();
    };
    const close = () => { dlg.close(); };
    dlg.addEventListener('close', () => { box.innerHTML = ''; });
    dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });
    $('.yt-x', dlg).addEventListener('click', close);
    $$('[data-yt]').forEach((b) => { b.addEventListener('click', () => open(b.dataset.yt)); if (b.classList.contains('reel')) b.style.cursor = 'pointer'; });
  }
})();
