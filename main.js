// Kunal Mishra portfolio: small, dependency-free interactions.
{
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Header turns solid after the first scroll
  const top = $('.top');
  const onScroll = () => top.classList.toggle('solid', scrollY > 30);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Colour theme switch (light by default, choice remembered)
  const root = document.documentElement, tbtn = $('.theme'), tmeta = $('meta[name=theme-color]');
  const syncTheme = () => {
    const dark = root.dataset.scheme === 'dark';
    tbtn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    tmeta.setAttribute('content', dark ? '#0A0C14' : '#F7F7FB');
  };
  tbtn.addEventListener('click', () => {
    root.dataset.scheme = root.dataset.scheme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('km-scheme', root.dataset.scheme); } catch {}
    syncTheme();
    dispatchEvent(new Event('schemechange'));
  });
  syncTheme();

  // Mobile menu
  const menu = $('.menu'), list = $('#navlist');
  menu.addEventListener('click', () => {
    const open = list.classList.toggle('open');
    menu.setAttribute('aria-expanded', open);
  });
  $$('#navlist a').forEach(a => a.addEventListener('click', () => {
    list.classList.remove('open');
    menu.setAttribute('aria-expanded', 'false');
  }));

  // Rotating word in the hero role line
  const words = ['enterprises', 'markets', 'research', 'new ventures'];
  const rot = $('#rot');
  let wi = 0;
  if (rot && !calm) setInterval(() => {
    rot.classList.add('out');
    setTimeout(() => { wi = (wi + 1) % words.length; rot.textContent = words[wi]; rot.classList.remove('out'); }, 350);
  }, 2600);

  // Split headings into words for the rise-in effect
  $$('.split').forEach(h => {
    h.innerHTML = h.textContent.trim().split(/\s+/).map((w, i) =>
      `<span class="w"><span style="transition-delay:${i * 70}ms">${w}</span></span>`).join(' ');
  });

  // Reveal on view
  const seen = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); }
  }), { threshold: .2 });
  $$('.split, .reveal').forEach(el => seen.observe(el));

  // Count up the hero figures
  const counter = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    counter.unobserve(e.target);
    const end = +e.target.dataset.count;
    if (calm) return;
    const t0 = performance.now();
    const step = t => {
      const p = Math.min(1, (t - t0) / 1200);
      e.target.textContent = Math.round(end * (1 - (1 - p) ** 3));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }), { threshold: .6 });
  $$('[data-count]').forEach(el => counter.observe(el));

  // Story tabs
  const tabs = $$('[role=tab]');
  const show = (tab, focus) => {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      $('#' + t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
    progress();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => show(t));
    t.addEventListener('keydown', e => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (d) { e.preventDefault(); show(tabs[(i + d + tabs.length) % tabs.length], true); }
    });
  });
  // Cards in "Open to" jump to the matching story tab
  $$('[data-tab]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    show($('#' + a.dataset.tab));
    $('#story').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
  }));
  const fromHash = () => {
    const m = { 'panel-pro': 'tab-pro', 'panel-acad': 'tab-acad', 'panel-ent': 'tab-ent' }[location.hash.slice(1)];
    if (m) show($('#' + m));
  };
  addEventListener('hashchange', fromHash);
  fromHash();

  // Work filters
  const cards = $$('.proj');
  $$('.filters button').forEach(b => b.addEventListener('click', () => {
    $$('.filters button').forEach(x => x.setAttribute('aria-pressed', x === b));
    const f = b.dataset.f;
    cards.forEach(c => c.classList.toggle('hide', f !== 'all' && !c.dataset.c.split(' ').includes(f)));
  }));

  // Timeline progress line follows the scroll
  function progress() {
    const tl = $('.panel:not([hidden]) .timeline');
    if (!tl) return;
    const r = tl.getBoundingClientRect();
    const p = Math.max(0, Math.min(1, (innerHeight * .6 - r.top) / r.height));
    tl.style.setProperty('--prog', (p * 100).toFixed(1) + '%');
  }
  addEventListener('scroll', progress, { passive: true });
  progress();

  // Active nav link
  const links = $$('#navlist a[href^="#"]');
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  ['story', 'work', 'approach', 'stack', 'open', 'contact'].forEach(id => { const s = $('#' + id); if (s) spy.observe(s); });

  // Floating contact button hides on the contact section
  const fm = $('.float-mail');
  const nearEnd = new IntersectionObserver(es => es.forEach(e => fm.classList.toggle('away', e.isIntersecting)), { threshold: .1 });
  nearEnd.observe($('#contact'));

  // Copy email
  $$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Copied'; }
    catch { b.textContent = b.dataset.copy; }
    setTimeout(() => { b.textContent = 'Copy email'; }, 2200);
  }));

  // Resume links appear only once assets/resume.pdf exists
  fetch('assets/resume.pdf', { method: 'HEAD' })
    .then(r => { if (r.ok && (r.headers.get('content-type') || '').includes('pdf')) $$('[data-resume]').forEach(a => a.hidden = false); })
    .catch(() => {});

  // Hero canvas: three clusters (enterprise, research, ventures) feeding one centre
  const cv = $('#net');
  if (cv) {
    const ctx = cv.getContext('2d');
    let cols, net;
    const readColours = () => {
      const cs = getComputedStyle(root);
      cols = [cs.getPropertyValue('--a1').trim(), cs.getPropertyValue('--a1t').trim(), cs.getPropertyValue('--a2').trim()];
      net = cs.getPropertyValue('--net').trim();
    };
    readColours();
    addEventListener('schemechange', () => { readColours(); if (calm) draw(); });
    let W, H, nodes = [], t = 0;
    const build = () => {
      const r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
      W = r.width; H = r.height;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const hubs = [[.2, .22], [.84, .3], [.36, .84]];
      nodes = [];
      hubs.forEach(([hx, hy], c) => {
        for (let i = 0; i < 11; i++) {
          const a = Math.random() * Math.PI * 2, d = Math.random() * .14 + .03;
          nodes.push({ x: hx + Math.cos(a) * d, y: hy + Math.sin(a) * d, c, ph: Math.random() * 6, s: Math.random() * 2 + 1.5 });
        }
      });
    };
    const draw = () => {
      t += calm ? 0 : .012;
      ctx.clearRect(0, 0, W, H);
      const cx = W / 2, cy = H / 2;
      const pts = nodes.map(n => ({ ...n, X: (n.x + Math.sin(t + n.ph) * .012) * W, Y: (n.y + Math.cos(t * .8 + n.ph) * .012) * H }));
      ctx.lineWidth = 1;
      for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
        const a = pts[i], b = pts[j], d = Math.hypot(a.X - b.X, a.Y - b.Y);
        if (d < W * .16) { ctx.strokeStyle = `rgba(${net},${.28 * (1 - d / (W * .16))})`; ctx.beginPath(); ctx.moveTo(a.X, a.Y); ctx.lineTo(b.X, b.Y); ctx.stroke(); }
      }
      pts.forEach((p, i) => {
        if (i % 4 === 0) {
          ctx.strokeStyle = `rgba(${net},.14)`;
          ctx.beginPath(); ctx.moveTo(p.X, p.Y); ctx.lineTo(cx, cy); ctx.stroke();
          const k = (t * .5 + p.ph) % 1;
          ctx.fillStyle = cols[p.c];
          ctx.beginPath(); ctx.arc(p.X + (cx - p.X) * k, p.Y + (cy - p.Y) * k, 1.8, 0, 7); ctx.fill();
        }
        ctx.fillStyle = cols[p.c];
        ctx.beginPath(); ctx.arc(p.X, p.Y, p.s, 0, 7); ctx.fill();
      });
      if (!calm) requestAnimationFrame(draw);
    };
    const ro = new ResizeObserver(() => { build(); if (calm) draw(); });
    ro.observe(cv);
    build();
    draw();
  }
}
