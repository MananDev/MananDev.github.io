/* Muhammad Manan · Portfolio 2026 — motion layer.
   Text reveals, count-ups, pointer-aware cards, magnetic buttons, a contextual cursor,
   scroll progress, and an Ask palette (Cmd/Ctrl + K) that searches the work.
   Everything respects prefers-reduced-motion and only runs pointer effects on fine pointers. */
(() => {
  const S = window.SITE;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const lerp = (a, b, t) => a + (b - a) * t;
  document.documentElement.classList.add('js-motion');

  /* ───────── 1. Split headings into words that rise in ───────── */
  function split(el) {
    if (el.dataset.split) return; el.dataset.split = '1';
    let i = 0;
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const parts = n.textContent.split(/(\s+)/);
          const frag = document.createDocumentFragment();
          parts.forEach(p => {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
            const w = document.createElement('span'); w.className = 'w';
            const inner = document.createElement('span'); inner.textContent = p; inner.style.setProperty('--i', i++);
            w.appendChild(inner); frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && !n.matches('.sel-tag,.name-cursor,svg,i,b')) {
          if (n.matches('.year')) { n.classList.add('w-solo'); n.style.setProperty('--i', i++); }
          else walk(n);
        }
      });
    };
    walk(el);
    el.classList.add('split');
  }
  const heads = $$('.cover-title, .cover-role, .big-name, .h-xl, .sec-head .h2');
  heads.forEach(split);
  const headIO = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('words-in'); headIO.unobserve(e.target); }
  }), { threshold: .25 });
  heads.forEach(h => reduce ? h.classList.add('words-in') : headIO.observe(h));
  requestAnimationFrame(() => document.body.classList.add('loaded'));

  /* ───────── 2. Count-up stats ───────── */
  const countIO = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; countIO.unobserve(e.target);
    const el = e.target, m = el.textContent.match(/^(\D*)(\d+)(.*)$/);
    if (!m || reduce) return;
    const [, pre, num, post] = m, end = +num, t0 = performance.now(), dur = 1100;
    const tick = now => {
      const p = Math.min(1, (now - t0) / dur), v = Math.round(end * (1 - Math.pow(1 - p, 3)));
      el.textContent = pre + v + post; if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }), { threshold: .6 });
  const watchStats = () => $$('#stats dd').forEach(d => countIO.observe(d));
  watchStats();

  /* ───────── 3. Scroll progress + showcase depth ───────── */
  const bar = document.createElement('div'); bar.className = 'progress'; bar.setAttribute('aria-hidden', 'true');
  $('#nav').appendChild(bar);
  const stage = $('.stage-media');
  let ticking = false;
  const onScroll = () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      const h = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`;
      if (stage && !reduce && fine) {
        const r = stage.getBoundingClientRect(), c = Math.max(-1, Math.min(1, (r.top + r.height / 2 - innerHeight / 2) / innerHeight));
        stage.style.setProperty('--py', (c * -24).toFixed(1) + 'px');
      }
      ticking = false;
    });
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  if (!fine || reduce) return finishWithoutPointer();

  /* ───────── 4. Pointer-aware surfaces: spotlight + tilt ───────── */
  const surface = el => {
    if (el._s) return; el._s = 1;
    const tilt = el.matches('.card');
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); el.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      if (tilt) el.style.transform = `perspective(1200px) rotateX(${((.5 - y) * 4).toFixed(2)}deg) rotateY(${((x - .5) * 5).toFixed(2)}deg)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  };
  const wireSurfaces = root => $$('.card, .service, .quote, .cta-panel, .gallery button, .cs-next, .sol div', root).forEach(surface);
  wireSurfaces(document);

  /* ───────── 5. Magnetic buttons ───────── */
  const magnet = el => {
    if (el._m) return; el._m = 1;
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      el.style.translate = `${((e.clientX - r.left - r.width / 2) * .25).toFixed(1)}px ${((e.clientY - r.top - r.height / 2) * .35).toFixed(1)}px`;
    });
    el.addEventListener('pointerleave', () => { el.style.translate = ''; });
  };
  const wireMagnets = root => $$('.cover .btn, .cta-panel .btn, .stage-foot .btn, .nav-cta .btn-black, .cs-links .btn', root).forEach(magnet);
  wireMagnets(document);

  /* ───────── 6. Contextual cursor ───────── */
  const cur = document.createElement('div'); cur.className = 'cursor'; cur.setAttribute('aria-hidden', 'true');
  cur.innerHTML = '<span></span>'; document.body.appendChild(cur);
  const label = $('span', cur);
  let mx = -100, my = -100, cx = -100, cy = -100;
  addEventListener('pointermove', e => {
    mx = e.clientX; my = e.clientY;
    const t = e.target.closest?.('[data-case], .gallery button, .stage-media, .lightbox img');
    const text = !t ? '' : t.matches('.gallery button') ? 'Enlarge' : t.matches('.stage-media') ? 'Open' : t.matches('.lightbox img') ? '' : 'View case';
    cur.classList.toggle('on', !!text);
    if (text && label.textContent !== text) label.textContent = text;
  }, { passive: true });
  document.addEventListener('pointerleave', () => cur.classList.remove('on'));
  const loop = () => {
    cx = lerp(cx, mx, .2); cy = lerp(cy, my, .2);
    cur.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
    requestAnimationFrame(loop);
  };
  loop();
  $('.stage-media')?.addEventListener('click', () => $('#stageOpen').click());

  /* ───────── 7. Multiplayer cursor drifts over the cover title ───────── */
  const nc = $('.name-cursor');
  if (nc) {
    const title = $('.cover-title');
    let t = 0, hover = false, hx = 0, hy = 0, px = 0, py = 0;
    title.addEventListener('pointermove', e => {
      const r = title.getBoundingClientRect(); hover = true;
      hx = Math.max(-r.width * .55, Math.min(0, e.clientX - r.right + r.width * .04 + 20));
      hy = Math.max(-r.height * .9, Math.min(24, e.clientY - r.bottom + 44 + 28));
    });
    title.addEventListener('pointerleave', () => { hover = false; });
    const drift = () => {
      t += .006;
      const tx = hover ? hx : Math.sin(t) * 64 - 40, ty = hover ? hy : Math.sin(t * 1.7) * 14;
      px = lerp(px, tx, hover ? .12 : .04); py = lerp(py, ty, hover ? .12 : .04);
      nc.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0)`;
      requestAnimationFrame(drift);
    };
    drift();
  }

  /* Re-wire when a case study renders */
  new MutationObserver(() => { const b = $('#caseBody'); wireSurfaces(b); wireMagnets(b); }).observe($('#caseBody'), { childList: true });

  finishWithoutPointer();

  /* ───────── 8. Ask palette (Cmd/Ctrl + K) — works on every device ───────── */
  function finishWithoutPointer() {
    if (finishWithoutPointer.done) return; finishWithoutPointer.done = true;
    const pal = document.createElement('div');
    pal.className = 'ask'; pal.hidden = true;
    pal.setAttribute('role', 'dialog'); pal.setAttribute('aria-modal', 'true'); pal.setAttribute('aria-label', 'Ask about my work');
    pal.innerHTML = `<div class="ask-box">
      <label class="ask-in"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
        <input type="text" placeholder="Ask about my work, e.g. healthcare, mobile apps, branding" autocomplete="off" spellcheck="false" aria-label="Ask about my work">
        <kbd>Esc</kbd></label>
      <p class="ask-answer" aria-live="polite"></p>
      <ul class="ask-list" role="listbox"></ul>
      <div class="ask-foot"><span><kbd>↑</kbd><kbd>↓</kbd> to move</span><span><kbd>↵</kbd> to open</span></div>
    </div>`;
    document.body.appendChild(pal);
    const input = $('input', pal), list = $('.ask-list', pal), ans = $('.ask-answer', pal);

    const P = S.projects.map((p, i) => ({
      type: 'Case study', title: p.name, sub: p.tagline, n: String(i + 1).padStart(2, '0'),
      hay: [p.name, p.tagline, p.summary, p.industry, ...(p.tags || [])].join(' ').toLowerCase(),
      go: () => window.__openCase ? window.__openCase(p.slug) : (location.hash = '#/work/' + p.slug)
    }));
    const A = [
      { type: 'Section', title: 'About me', sub: '5+ years in product design', hay: 'about who bio hello manan designer', go: () => jump('#about') },
      { type: 'Section', title: 'Resume and experience', sub: 'Provelopers, Xinix, Mantaq, OneByte', hay: 'resume experience work history jobs career cv education', go: () => jump('#experience') },
      { type: 'Section', title: 'Recommendations', sub: 'What people say', hay: 'recommendations testimonials reviews quotes', go: () => jump('#words-sec') },
      { type: 'Action', title: 'Copy email', sub: S.contact.email, hay: 'email contact hire mail copy', go: () => { navigator.clipboard?.writeText(S.contact.email); close(); } },
      { type: 'Action', title: 'Download resume PDF', sub: 'Muhammad-Manan-Resume.pdf', hay: 'resume pdf download cv', go: () => { open(S.resume || 'assets/docs/Muhammad-Manan-Resume.pdf', '_blank'); close(); } },
      { type: 'Action', title: 'Open LinkedIn', sub: 'linkedin.com/in/itsmanan7175', hay: 'linkedin social profile', go: () => { open(S.contact.linkedin, '_blank'); close(); } }
    ];
    const jump = sel => { close(); $(sel)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); };
    let items = [], sel = 0, typer;

    function type(text) {
      clearInterval(typer); ans.textContent = '';
      if (reduce || !text) { ans.textContent = text; return; }
      let k = 0; typer = setInterval(() => { ans.textContent = text.slice(0, ++k); if (k >= text.length) clearInterval(typer); }, 12);
    }
    function render(q) {
      q = q.trim().toLowerCase();
      const words = q.split(/\s+/).filter(w => w.length > 1 && !/^(the|and|for|any|show|me|you|your|have|did|what|work|projects?|about|do)$/.test(w));
      const score = it => words.length ? words.reduce((s, w) => s + (it.hay.includes(w) ? (it.title.toLowerCase().includes(w) ? 3 : 1) : 0), 0) : 1;
      const proj = P.map(it => [it, score(it)]).filter(([, s]) => s > 0).sort((a, b) => b[1] - a[1]).map(([it]) => it);
      const act = A.map(it => [it, score(it)]).filter(([, s]) => s > 0).map(([it]) => it);
      items = q ? [...proj, ...act] : [...P.slice(0, 5), ...A.slice(0, 4)];
      sel = 0;
      if (!q) type('Search my 11 case studies, jump to a section, or grab my contact details');
      else if (!words.length) type('Try a topic, for example healthcare, mobile apps or branding');
      else if (proj.length && proj.length < P.length) type(`${proj.length} ${proj.length === 1 ? 'case study matches' : 'case studies match'} “${q}”: ${proj.slice(0, 3).map(p => p.title).join(', ')}${proj.length > 3 ? ' and more' : ''}`);
      else if (act.length) type(`Here is what I found for “${q}”`);
      else type(`Nothing matches “${q}” yet. Email me and I can share more work`);
      list.innerHTML = items.map((it, i) => `<li role="option" aria-selected="${i === sel}" data-i="${i}">
        <span class="ask-n">${it.n || '↗'}</span><span class="ask-t"><b>${esc(it.title)}</b><small>${esc(it.sub)}</small></span><span class="ask-type">${it.type}</span></li>`).join('');
    }
    const mark = () => $$('li', list).forEach((li, i) => { li.setAttribute('aria-selected', i === sel); if (i === sel) li.scrollIntoView({ block: 'nearest' }); });
    let last;
    function openPal() { last = document.activeElement; pal.hidden = false; requestAnimationFrame(() => pal.classList.add('open')); input.value = ''; render(''); input.focus(); document.body.style.overflow = 'hidden'; }
    function close() { pal.classList.remove('open'); document.body.style.overflow = $('#case').hidden ? '' : 'hidden'; setTimeout(() => { pal.hidden = true; }, reduce ? 0 : 200); last?.focus?.({ preventScroll: true }); }
    input.addEventListener('input', () => render(input.value));
    input.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(items.length - 1, sel + 1); mark(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); mark(); }
      else if (e.key === 'Enter' && items[sel]) { e.preventDefault(); const it = items[sel]; close(); setTimeout(it.go, 60); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
    });
    list.addEventListener('pointermove', e => { const li = e.target.closest('li'); if (li && +li.dataset.i !== sel) { sel = +li.dataset.i; mark(); } });
    list.addEventListener('click', e => { const li = e.target.closest('li'); if (li) { const it = items[+li.dataset.i]; close(); setTimeout(it.go, 60); } });
    pal.addEventListener('click', e => { if (e.target === pal) close(); });
    document.addEventListener('keydown', e => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); pal.hidden ? openPal() : close(); }
      else if (e.key === '/' && pal.hidden && !e.target.closest('input,textarea')) { e.preventDefault(); openPal(); }
    }, true);
    $$('[data-ask]').forEach(b => b.addEventListener('click', openPal));
    const mac = /Mac|iPhone|iPad/.test(navigator.platform);
    $$('[data-ask] kbd').forEach(k => { k.textContent = mac ? '⌘K' : 'Ctrl K'; });
  }
})();
