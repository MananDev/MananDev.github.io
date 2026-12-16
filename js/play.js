/* Muhammad Manan · Portfolio 2026 — creative layer.
   1. Hero letters gain weight near the cursor (Inter variable axis)
   2. A Figma-style dot grid behind the cover that parts around the cursor
   3. Page colour follows the brand of the project in view
   4. Dark mode with a circular reveal from the toggle
   5. Draggable stickers on the Hello section */
(() => {
  const S = window.SITE;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const tintOf = slug => (S.projects.find(p => p.slug === slug) || {}).tint;
  const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };

  /* ───────── 4. Theme (runs first so the page paints in the right mode) ───────── */
  const root = document.documentElement;
  const saved = store.get('theme');
  const sysDark = matchMedia('(prefers-color-scheme: dark)').matches;
  if (saved ? saved === 'dark' : sysDark) root.classList.add('dark');
  const tbtn = document.createElement('button');
  tbtn.className = 'theme-btn'; tbtn.type = 'button';
  tbtn.innerHTML = `<svg class="i-moon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg><svg class="i-sun" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>`;
  const label = () => tbtn.setAttribute('aria-label', root.classList.contains('dark') ? 'Switch to light mode' : 'Switch to dark mode');
  label();
  $('.nav-cta').insertBefore(tbtn, $('.nav-cta .btn-black'));
  tbtn.addEventListener('click', () => {
    const go = () => { root.classList.toggle('dark'); store.set('theme', root.classList.contains('dark') ? 'dark' : 'light'); label(); };
    if (!document.startViewTransition || reduce) return go();
    const r = tbtn.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.classList.add('vt');
    const t = document.startViewTransition(go);
    t.ready.then(() => root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
      { duration: 700, easing: 'cubic-bezier(.16,1,.3,1)', pseudoElement: '::view-transition-new(root)' }));
    t.finished.finally(() => root.classList.remove('vt'));
  });

  /* ───────── 3. Brand colour follows the work ───────── */
  const work = $('#work');
  let inWork = false, active = null;
  const setAmbient = c => { if (c) document.body.style.setProperty('--ambient', c); document.body.classList.toggle('tinted', inWork && !!c); };
  new IntersectionObserver(es => es.forEach(e => { inWork = e.isIntersecting; setAmbient(active); }), { rootMargin: '-35% 0px -35% 0px' }).observe(work);
  const cardIO = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { active = tintOf(e.target.dataset.case); setAmbient(active); }
  }), { rootMargin: '-45% 0px -45% 0px' });
  const watchCards = () => $$('#cards .card').forEach(c => cardIO.observe(c));
  watchCards();
  $$('#list .entry').forEach(r => r.style.setProperty('--row', tintOf(r.dataset.case) || 'transparent'));

  /* ───────── 5. Draggable stickers ───────── */
  const hello = $('.hello-grid');
  if (hello) {
    const top50 = (S.awards || [])[0];
    const stickers = [
      { t: '5+ years designing', c: 'blue', x: 6, y: 4, r: -6 },
      { t: top50 ? 'Global Top 50 · Google Solution Challenge' : 'Award-winning', c: 'yellow', x: 2, y: 78, r: 4 },
      { t: 'Shipped to App Store', c: 'green', x: 58, y: 18, r: 7 },
      { t: 'Figma + AI workflow', c: 'ink', x: 52, y: 66, r: -4 }
    ];
    const wrap = document.createElement('div'); wrap.className = 'stickers'; wrap.setAttribute('aria-hidden', 'true');
    wrap.innerHTML = stickers.map(s => `<span class="sticker s-${s.c}" style="left:${s.x}%;top:${s.y}%;--r:${s.r}deg">${s.t}</span>`).join('') + '<em class="drag-hint">Drag the stickers</em>';
    $('.portrait').appendChild(wrap);
    let z = 5;
    $$('.sticker', wrap).forEach(el => {
      let sx, sy, ox = 0, oy = 0, moved = false;
      el.addEventListener('pointerdown', e => {
        e.preventDefault(); el.setPointerCapture(e.pointerId); el.classList.add('held'); el.style.zIndex = ++z;
        sx = e.clientX - ox; sy = e.clientY - oy; moved = false;
      });
      el.addEventListener('pointermove', e => {
        if (!el.classList.contains('held')) return;
        ox = e.clientX - sx; oy = e.clientY - sy; moved = true;
        el.style.translate = `${ox}px ${oy}px`;
        el.style.setProperty('--tilt', `${Math.max(-12, Math.min(12, e.movementX * 1.5))}deg`);
      });
      const drop = () => { el.classList.remove('held'); el.style.setProperty('--tilt', '0deg'); if (moved) wrap.classList.add('used'); };
      el.addEventListener('pointerup', drop); el.addEventListener('pointercancel', drop);
    });
  }

  if (reduce) return;

  /* ───────── 1. Variable-weight hero letters ───────── */
  const title = $('.cover-title');
  if (title && fine) {
    $$('.w > span, .w-solo', title).forEach(span => {
      if (span.dataset.chars) return; span.dataset.chars = 1;
      span.innerHTML = [...span.textContent].map(ch => `<span class="ch">${ch}</span>`).join('');
    });
    const chars = $$('.ch', title).map(el => ({ el, w: 300, t: 300 }));
    let mx = -1e4, my = -1e4, raf = 0, live = false;
    const tick = () => {
      let busy = false;
      chars.forEach(c => {
        const r = c.el.getBoundingClientRect();
        const d = Math.hypot(mx - (r.left + r.width / 2), my - (r.top + r.height / 2));
        c.t = 300 + 380 * Math.max(0, 1 - d / 260) ** 2;
        c.w += (c.t - c.w) * .18;
        if (Math.abs(c.t - c.w) > .5) busy = true;
        c.el.style.fontWeight = c.w.toFixed(0);
      });
      raf = busy || live ? requestAnimationFrame(tick) : 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
    title.addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; live = true; kick(); });
    title.addEventListener('pointerleave', () => { mx = my = -1e4; live = false; kick(); });
  }

  /* ───────── 2. Dot-grid canvas behind the cover ───────── */
  const cover = $('.cover');
  if (cover && fine) {
    const cv = document.createElement('canvas'); cv.className = 'dotgrid'; cv.setAttribute('aria-hidden', 'true');
    cover.prepend(cv);
    const ctx = cv.getContext('2d');
    const G = 28; let w, h, dpr, pts = [], mx = -1e4, my = -1e4, on = false, raf = 0;
    const size = () => {
      dpr = Math.min(2, devicePixelRatio || 1);
      w = cover.clientWidth; h = Math.min(cover.clientHeight, $('.showcase').offsetTop + 40);
      cv.width = w * dpr; cv.height = h * dpr; cv.style.width = w + 'px'; cv.style.height = h + 'px';
      pts = [];
      for (let y = G / 2; y < h; y += G) for (let x = G / 2; x < w; x += G) pts.push({ x, y, dx: 0, dy: 0 });
    };
    const col = () => getComputedStyle(root).getPropertyValue('--dot').trim() || 'rgba(0,0,0,.14)';
    const acc = () => getComputedStyle(root).getPropertyValue('--select').trim() || '#3B5BFF';
    let base = col(), accent = acc();
    new MutationObserver(() => { base = col(); accent = acc(); kick(); }).observe(root, { attributes: true, attributeFilter: ['class'] });
    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      let busy = false;
      for (const p of pts) {
        const ddx = p.x - mx, ddy = p.y - my, d = Math.hypot(ddx, ddy), R = 150;
        let tx = 0, ty = 0, k = 0;
        if (d < R) { k = 1 - d / R; const f = k * k * 22; tx = ddx / (d || 1) * f; ty = ddy / (d || 1) * f; }
        p.dx += (tx - p.dx) * .14; p.dy += (ty - p.dy) * .14;
        if (Math.abs(tx - p.dx) > .05 || Math.abs(ty - p.dy) > .05) busy = true;
        const near = Math.max(0, 1 - Math.hypot(p.x + p.dx - mx, p.y + p.dy - my) / 120);
        ctx.fillStyle = near > .05 ? accent : base;
        ctx.globalAlpha = near > .05 ? .25 + near * .75 : 1;
        ctx.beginPath(); ctx.arc(p.x + p.dx, p.y + p.dy, 1.1 + near * 1.6, 0, 6.283); ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = (busy || on) && visible ? requestAnimationFrame(draw) : 0;
    };
    const kick = () => { if (!raf && visible) raf = requestAnimationFrame(draw); };
    let visible = true;
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick(); }).observe(cv);
    cover.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; on = true; kick(); });
    cover.addEventListener('pointerleave', () => { mx = my = -1e4; on = false; kick(); });
    addEventListener('resize', () => { size(); kick(); });
    size(); kick();
  }
})();
