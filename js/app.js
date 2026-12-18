/* Muhammad Manan · Portfolio 2027 — rendering and interactions.
   All content lives in js/data.js (window.SITE). */
(() => {
  const S = window.SITE;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pad = n => String(n).padStart(2, '0');
  const clip = (t, n) => t.length <= n ? t : t.slice(0, t.lastIndexOf(' ', n)).replace(/[,;:\s]+$/, '') + '…';
  const icon = d => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = {
    right: '<path d="M9 6l6 6-6 6"/>', left: '<path d="M15 18l-6-6 6-6"/>', ext: '<path d="M7 17 17 7M8 7h9v9"/>',
    layout: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 9v11"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    grid: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>',
    pen: '<path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><circle cx="11" cy="11" r="2"/>'
  };

  // per-project display: best real UI image, tab dot, card tint
  const DISPLAY = {
    'va-claims': { img: 'cover', dot: '#C8102E', kind: 'Healthcare SaaS', dark: true, plate: true },
    'xinix-brand': { img: 'cover', dot: '#4F5BD5', kind: 'Brand & website', dark: true, plate: true },
    'leroovi': { img: 'cover', dot: '#8B6CF6', kind: 'Kids AI app', dark: true, plate: true },
    'hudo': { img: '1', dot: '#7C5CFF', kind: 'Social app', dark: true },
    'hostelbook': { img: 'cover', dot: '#141414', kind: 'Pitch deck', dark: true, plate: true },
    'provelopers': { img: 'cover', dot: '#7B3FF2', kind: 'Agency website', dark: true, plate: true },
    'misty-angelique': { img: 'cover', dot: '#6B3FA0', kind: 'Personal brand kit', dark: true, plate: true },
    'nuraak-gulf': { img: 'cover', dot: '#B08D46', kind: 'Brand identity', dark: true, plate: true },
    'irc-chat': { img: 'cover', dot: '#1D72F2', kind: 'iOS app', dark: true, plate: true },
    'firmly-ai': { img: 'cover', dot: '#6D5EF5', kind: 'HR tech web app', dark: true, plate: true },
    'edkasa': { img: 'cover', dot: '#2F80ED', kind: 'EdTech app', contain: true },
    'roadtronic': { img: '3', dot: '#C0392B', kind: 'Fleet dashboard' },
    'painhunting': { img: '1', dot: '#3D9A33', kind: 'Wellness website' },
    'mantaq': { img: 'cover', dot: '#E8590C', kind: 'Brand identity' },
    'hkdse-cny': { img: 'cover', dot: '#D4A017', kind: 'Print brochure', dark: true, plate: true },
    'team-pursuit': { img: '4', dot: '#D4A017', kind: 'Brand kit' }
  };
  const CATS = {
    'va-claims': ['Mobile', 'Web app'], 'hudo': ['Mobile'], 'xinix-brand': ['Branding', 'Website', 'Social media'], 'leroovi': ['Mobile', 'Web app', 'Website'], 'hostelbook': ['Pitch deck'], 'provelopers': ['Website', 'Branding'],
    'misty-angelique': ['Branding'], 'edkasa': ['Mobile'], 'roadtronic': ['Web app', 'Mobile'], 'firmly-ai': ['Web app'],
    'painhunting': ['Website'], 'mantaq': ['Branding', 'Website', 'Social media'], 'irc-chat': ['Mobile'], 'nuraak-gulf': ['Branding'],
    'hkdse-cny': ['Print'], 'team-pursuit': ['Branding', 'Social media']
  };
  const shot = p => { const d = DISPLAY[p.slug] || {}; return d.img && d.img !== 'cover' ? p.images[+d.img - 1] : p.cover; };
  const idx = p => S.projects.indexOf(p) + 1;

  /* ───────── Cover + showcase tabs ───────── */
  $('#heroStatus').textContent = S.availability;
  const SHOW = ['va-claims', 'xinix-brand', 'leroovi', 'provelopers'].map(s => S.projects.find(p => p.slug === s));
  let cur = 0;
  $('#tabs').innerHTML = SHOW.map((p, i) => `<button class="tab" role="tab" type="button" aria-selected="${!i}" data-i="${i}"><i style="background:${DISPLAY[p.slug].dot}"></i>${esc(p.name)}</button>`).join('');
  $('#stage').innerHTML = `
    <button class="arrow prev" type="button" aria-label="Previous project">${icon(I.left)}</button>
    <div class="stage-media"><img alt=""></div>
    <div class="stage-cap"><b></b><p></p></div>
    <button class="arrow next" type="button" aria-label="Next project">${icon(I.right)}</button>`;
  function show(i) {
    cur = (i + SHOW.length) % SHOW.length; const p = SHOW[cur], im = shot(p), img = $('.stage-media img');
    $$('#tabs .tab').forEach((t, k) => t.setAttribute('aria-selected', k === cur));
    const swap = () => { img.src = im.src; img.width = im.w; img.height = im.h; img.alt = `${p.name}, ${p.tagline}`; img.classList.remove('fade'); };
    if (reduce || !img.getAttribute('src')) swap(); else { img.classList.add('fade'); setTimeout(swap, 200); }
    $('.stage-cap b').innerHTML = `${esc(p.name)} ${icon(I.ext).replace('width="18" height="18"', 'width="14" height="14"')}`;
    $('.stage-cap p').textContent = p.tagline;
    $('#stageTags').innerHTML = p.tags.slice(0, 4).map(t => `<span class="chip">${esc(t)}</span>`).join('');
    $('#stageOpen').dataset.case = p.slug;
  }
  $$('#tabs .tab').forEach(t => t.addEventListener('click', () => show(+t.dataset.i)));
  $('#tabs').addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { show(cur + (e.key === 'ArrowRight' ? 1 : -1)); $$('#tabs .tab')[cur].focus(); } });
  $('.arrow.prev').onclick = () => show(cur - 1); $('.arrow.next').onclick = () => show(cur + 1);
  $('.stage-cap').style.cursor = 'pointer';
  $('.stage-cap').onclick = () => openCase(SHOW[cur].slug);
  show(0);

  /* ───────── Hello ───────── */
  const c = S.contact;
  $('#aboutCopy').innerHTML = `<p>I'm a <strong>UI/UX and visual designer</strong> with 4 years of design experience across B2B SaaS, web and mobile apps, for clients in the US, UK and Pakistan.</p><p>I've shipped apps to the App Store and Google Play, built brand identities and design systems from scratch, and redesigned websites to turn visitors into leads. I care about clarity, including for low-literacy and non-technical users, and I hand off Figma files engineers enjoy.</p>`;
  $('#contactLine').innerHTML = [
    [c.email, 'mailto:' + c.email], ['LinkedIn', c.linkedin], ['Behance', c.behance], [c.phone, 'https://wa.me/' + c.phone.replace(/\D/g, '')]
  ].map(([t, h]) => `<li><a class="btn btn-white" href="${h}" ${h.startsWith('http') ? 'target="_blank" rel="noopener"' : ''}>${esc(t)}</a></li>`).join('');
  $('#stats').innerHTML = S.stats.map(s => `<div class="reveal"><dt>${esc(s.label)}</dt><dd>${esc(s.num)}</dd></div>`).join('');

  /* ───────── Contents index ───────── */
  const filters = ['All', 'Mobile', 'Web app', 'Website', 'Branding', 'Social media', 'Pitch deck', 'Print'];
  $('#filters').innerHTML = filters.map((f, i) => {
    const n = f === 'All' ? S.projects.length : S.projects.filter(p => (CATS[p.slug] || []).includes(f)).length;
    return `<button role="tab" type="button" aria-selected="${!i}" data-filter="${f}">${f}<span class="n">${n}</span></button>`;
  }).join('');
  $('#list').innerHTML = S.projects.map(p => `
    <li class="entry reveal" tabindex="0" role="link" data-case="${p.slug}" data-cats="${(CATS[p.slug] || []).join('|')}" data-cover="${shot(p).src}" aria-label="Open case study ${idx(p)}: ${esc(p.name)}">
      <span class="num">${pad(idx(p))}</span>
      <span class="name">${esc(p.name)}</span>
      <span class="leader" aria-hidden="true"></span>
      <span class="kind">${esc(DISPLAY[p.slug].kind)}</span>
      <time>${p.year}</time>
    </li>`).join('');
  $$('#filters button').forEach(b => b.addEventListener('click', () => {
    $$('#filters button').forEach(x => x.setAttribute('aria-selected', x === b));
    const f = b.dataset.filter;
    $$('#list .entry').forEach(r => r.classList.toggle('hide', f !== 'All' && !r.dataset.cats.split('|').includes(f)));
  }));

  /* ───────── Featured numbered cards ───────── */
  $('#cards').innerHTML = S.projects.slice(0, 4).map(p => {
    const d = DISPLAY[p.slug], im = shot(p);
    return `<article class="card reveal ${d.dark ? 'dark' : ''}" style="--tint:${p.tint}" tabindex="0" role="link" data-case="${p.slug}" aria-label="Read case study: ${esc(p.name)}">
      <div class="card-num"><b>${pad(idx(p))}</b><span>${esc(p.name)}</span></div>
      <div class="card-media ${d.contain ? 'contain' : ''} ${d.plate ? 'plate' : ''}"><img src="${im.src}" width="${im.w}" height="${im.h}" alt="${esc(p.name)} screens" loading="lazy"></div>
      <div class="card-meta"><div><b>${esc(p.tagline)}</b><span>${esc(clip(p.summary && p.summary !== p.tagline ? p.summary : p.problem, 110))}</span></div><time>${p.year}</time></div>
    </article>`;
  }).join('');

  /* ───────── What I do ───────── */
  const W = ['UI/UX design', 'Visual design', 'Social media design', 'AI-assisted workflows', 'Web design', 'Mobile apps', 'Design systems', 'Brand identity', 'Prototyping', 'User research'];
  $('#words').innerHTML = [...W, ...W].map((w, i) => `<li${i >= W.length ? ' aria-hidden="true"' : ''}>${w}</li>`).join('');
  const sIcons = [I.layout, I.globe, I.grid, I.pen];
  $('#services').innerHTML = S.services.map((s, i) => `<div class="service reveal">${icon(sIcons[i])}<div><b>${esc(s.title)}</b><p>${esc(s.items.join(', '))}</p></div></div>`).join('');
  $('#tools').innerHTML = S.stack.map(t => `<li><img src="${t.icon}" alt="" width="24" height="24" loading="lazy"><div><b>${esc(t.name)}</b><span>${esc(t.role)}</span></div></li>`).join('');

  /* ───────── Resume (3 columns) ───────── */
  const item = (title, org, dates, note, now) => `<div class="r-item ${now ? 'now' : ''}"><b>${esc(title)}</b><div class="meta"><span>${esc(org)}</span><time>${esc(dates)}</time></div>${note ? `<p>${esc(note)}</p>` : ''}</div>`;
  $('#xp').innerHTML = `
    <div class="reveal"><h3>Education</h3>${S.education.map(e => item(e.title, e.org, e.dates, e.note)).join('')}
      <h3 style="margin-top:40px">Community</h3>${S.community.map(e => item(e.title, e.org, e.dates, e.note)).join('')}</div>
    <div class="reveal"><h3>Experience</h3>${S.experience.map(x => `<div class="r-item xp ${/Present/.test(x.dates) ? 'now' : ''}"><div class="r-head">${x.logo ? `<span class="logo-tile" title="${esc(x.company)}"><img src="${x.logo}" alt="${esc(x.company)}" style="height:${x.logoH || 26}px" loading="lazy"></span>` : `<b>${esc(x.company)}</b>`}${/Present/.test(x.dates) ? '<span class="now-tag">Current</span>' : ''}<time>${esc(x.dates.replace(' — ', ' – '))}</time></div><div class="meta"><span>${esc(x.role)} · ${esc(x.type)}</span></div><ul>${x.points.slice(0, 2).map(p => `<li>${esc(p)}</li>`).join('')}</ul></div>`).join('')}</div>
    <div class="reveal"><h3>Achievements</h3>${S.awards.map(a => item(a.title, a.org, a.dates, a.note)).join('')}
      ${item('Top Rated Visual Designer', 'Upwork', '2020 – 2022', 'Brand, illustration and visual design for international clients')}
      ${item('App Store and Google Play launches', 'HUDO, VACME, HostelBook, VA Claims Made Easy', '2025', '')}</div>`;

  /* ───────── Recommendations ───────── */
  $('#quotes').innerHTML = S.testimonials.map((t, i) => `
    <figure class="quote reveal ${i ? '' : 'lead'}"><blockquote>${esc(t.quote)}</blockquote>
      <a class="who" href="${t.linkedin}" target="_blank" rel="noopener"><img src="${t.photo}" alt="" width="36" height="36" loading="lazy"><div><b>${esc(t.name)}</b><span>${esc(t.title)}</span></div></a>
    </figure>`).join('');

  /* ───────── Contact + footer ───────── */
  $('#contactCopy').textContent = `${S.availability}. I usually reply within a day.`;
  $('#mailBtn').href = 'mailto:' + c.email;
  $('#year').textContent = new Date().getFullYear();
  $('#footCols').innerHTML = `
    <div class="brand"><b>Muhammad Manan</b><p>UI/UX and visual designer for apps, websites, brands and social media. Based in Lahore, working remotely.</p></div>
    <div><h4>Work</h4><ul>${S.projects.slice(0, 5).map(p => `<li><a href="#/work/${p.slug}">${esc(p.name)}</a></li>`).join('')}</ul></div>
    <div><h4>Portfolio</h4><ul><li><a href="#about">About</a></li><li><a href="#contents">Contents</a></li><li><a href="#experience">Resume</a></li><li><a href="${S.resume}" target="_blank" rel="noopener">Resume PDF</a></li></ul></div>
    <div><h4>Connect</h4><ul><li><a href="mailto:${c.email}">Email</a></li><li><a href="${c.linkedin}" target="_blank" rel="noopener">LinkedIn</a></li><li><a href="${c.behance}" target="_blank" rel="noopener">Behance</a></li><li><a href="${c.github}" target="_blank" rel="noopener">GitHub</a></li></ul></div>`;

  /* ───────── Case study page ───────── */
  const caseEl = $('#case'), caseBody = $('#caseBody');
  function caseHTML(p) {
    const i = S.projects.indexOf(p), next = S.projects[(i + 1) % S.projects.length], L = p.links || {};
    const links = [
      L.live && `<a class="btn btn-black" href="${L.live}" target="_blank" rel="noopener">Visit live product</a>`,
      L.figma && `<a class="btn btn-white" href="${L.figma}" target="_blank" rel="noopener">Open Figma file</a>`,
      L.behance && `<a class="btn btn-white" href="${L.behance}" target="_blank" rel="noopener">View on Behance</a>`
    ].filter(Boolean).join('');
    const im = shot(p);
    return `<article class="cs">
      <div class="cs-head">
        <div><p class="eyebrow">${pad(i + 1)} · ${esc(DISPLAY[p.slug].kind)}</p><h1 id="caseTitle" class="display">${esc(p.name)}</h1></div>
        <p class="sec-copy">${esc(p.summary && p.summary !== p.tagline ? p.summary : p.tagline)}</p>
      </div>
      <dl class="cs-meta">
        <div><dt>Industry</dt><dd>${esc(p.industry)}</dd></div>
        <div><dt>Timeline</dt><dd>${esc(p.duration)}</dd></div>
        <div><dt>Year</dt><dd>${esc(p.year)}</dd></div>
        <div><dt>Role</dt><dd>UI/UX & visual designer</dd></div>
      </dl>
      <figure class="cs-cover ${DISPLAY[p.slug].plate ? 'plate' : ''}" style="background:${DISPLAY[p.slug].dark ? (p.tint || '#1B1D22') : p.tint}"><img src="${im.src}" width="${im.w}" height="${im.h}" alt="${esc(p.name)} screens"></figure>
      <section class="cs-sec reveal"><h2>The problem</h2><p class="lead">${esc(clip(p.problem, 240))}</p></section>
      ${p.problem.length > 240 ? `<section class="cs-sec reveal"><h2>Context</h2><p>${esc(p.problem)}</p></section>` : ''}
      <section class="cs-sec reveal"><h2>Challenges</h2><ol class="steps">${p.challenges.map((x, k) => `<li><span class="n">${pad(k + 1)}</span><div>${x.title ? `<b>${esc(x.title)}</b>` : ''}<span>${esc(x.text)}</span></div></li>`).join('')}</ol></section>
      <section class="cs-sec reveal"><h2>What I designed</h2><div class="sol">${p.solutions.map(x => `<div>${x.title ? `<b>${esc(x.title)}</b>` : ''}<span>${esc(x.text)}</span></div>`).join('')}</div></section>
      <section class="gallery reveal" aria-label="Project images">${p.images.map((m, k) => `<button type="button" data-lb="${k}" aria-label="Enlarge image ${k + 1}"><img loading="lazy" src="${m.src}" width="${m.w}" height="${m.h}" alt="${esc(p.name)} screen ${k + 1}"></button>`).join('')}</section>
      ${links ? `<div class="cs-links">${links}</div>` : ''}
      <div class="cs-next" role="link" tabindex="0" data-case="${next.slug}"><div><p class="eyebrow">Next · ${pad(S.projects.indexOf(next) + 1)}</p><p class="h2">${esc(next.name)}</p></div><span class="btn btn-black">Read case study</span></div>
    </article>`;
  }
  let open = null, lastFocus = null;
  function openCase(slug, push = true) {
    const p = S.projects.find(x => x.slug === slug); if (!p) return;
    if (!open) lastFocus = document.activeElement;
    open = p;
    caseBody.innerHTML = caseHTML(p); caseBody.scrollTop = 0;
    $('#casePath').textContent = `Portfolio 2027 / ${pad(idx(p))} ${p.name}`;
    observe(caseBody); wire(caseBody);
    $$('[data-lb]', caseBody).forEach(b => b.addEventListener('click', () => openLB(p, +b.dataset.lb)));
    caseEl.hidden = false; document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => requestAnimationFrame(() => caseEl.classList.add('open')));
    if (lastFocus && lastFocus !== document.body) $('[data-close-case]').focus({ preventScroll: true });
    if (push && location.hash !== '#/work/' + slug) history.pushState(null, '', '#/work/' + slug);
    document.title = `${p.name} · Muhammad Manan`;
  }
  function closeCase(push = true) {
    if (!open) return; open = null;
    caseEl.classList.remove('open'); document.body.style.overflow = '';
    setTimeout(() => { if (!open) caseEl.hidden = true; }, reduce ? 0 : 420);
    if (push) history.pushState(null, '', '#contents');
    document.title = 'Muhammad Manan · UI/UX & Visual Designer';
    lastFocus?.focus?.({ preventScroll: true });
  }
  $('[data-close-case]').addEventListener('click', () => closeCase());
  window.__openCase = openCase;
  addEventListener('popstate', () => { const m = location.hash.match(/^#\/work\/([\w-]+)/); m ? openCase(m[1], false) : closeCase(false); });
  $$('.foot a[href^="#/work/"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); openCase(a.getAttribute('href').split('/').pop()); }));

  /* ───────── Wiring ───────── */
  function wire(root) {
    $$('[data-case]', root).forEach(el => {
      if (el._w) return; el._w = 1;
      const go = () => openCase(el.dataset.case);
      el.addEventListener('click', go);
      el.addEventListener('keydown', e => { if (el.tagName !== 'BUTTON' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); go(); } });
    });
    $$('.copy-email', root).forEach(b => { if (!b._w) { b._w = 1; b.addEventListener('click', copyEmail); } });
  }

  /* ───────── Hover preview on the index ───────── */
  const pv = $('#hoverPreview'), pvImg = $('img', pv);
  if (fine && !reduce) $$('#list .entry').forEach(r => {
    r.addEventListener('mouseenter', () => { pvImg.src = r.dataset.cover; pv.classList.add('on'); });
    r.addEventListener('mousemove', e => { pv.style.left = e.clientX + 'px'; pv.style.top = e.clientY + 'px'; });
    r.addEventListener('mouseleave', () => pv.classList.remove('on'));
  });

  /* ───────── Lightbox ───────── */
  const lb = $('#lightbox'); let lbP, lbK;
  function openLB(p, k) { lbP = p; lbK = k; showLB(); lb.hidden = false; $('.lb-close', lb).focus(); }
  function showLB() { const m = lbP.images[lbK], img = $('img', lb); img.src = m.src; img.alt = `${lbP.name} screen ${lbK + 1}`; }
  const stepLB = d => { lbK = (lbK + d + lbP.images.length) % lbP.images.length; showLB(); };
  $('.lb-close').onclick = () => lb.hidden = true; $('.lb-prev').onclick = () => stepLB(-1); $('.lb-next').onclick = () => stepLB(1);
  lb.addEventListener('click', e => { if (e.target === lb) lb.hidden = true; });

  /* ───────── Toast / email ───────── */
  const toast = $('#toast'); let tt;
  const say = m => { toast.textContent = m; toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('on'), 2000); };
  async function copyEmail() { try { await navigator.clipboard.writeText(c.email); say('Email copied'); } catch { location.href = 'mailto:' + c.email; } }

  /* ───────── Inspect mode ───────── */
  const guides = document.createElement('div'); guides.className = 'guides'; guides.setAttribute('aria-hidden', 'true'); document.body.appendChild(guides);
  function drawGuides() {
    const f = $('.frame').getBoundingClientRect(), padX = parseFloat(getComputedStyle($('.cover')).paddingLeft);
    const x0 = f.left + padX, x1 = f.right - padX, cols = 12, g = (x1 - x0) / cols;
    guides.innerHTML = Array.from({ length: cols + 1 }, (_, k) => `<i style="left:${x0 + g * k}px"></i>`).join('') + `<b style="left:${(x0 + x1) / 2}px">${Math.round(x1 - x0)} · 12 columns</b>`;
  }
  const inspectBtn = $('#inspectBtn');
  function toggleInspect(on = !document.body.classList.contains('inspect')) {
    document.body.classList.toggle('inspect', on); inspectBtn.setAttribute('aria-pressed', on);
    if (on) { drawGuides(); say('Inspect on. Press I to turn off'); }
  }
  inspectBtn.addEventListener('click', () => toggleInspect());
  addEventListener('resize', () => document.body.classList.contains('inspect') && drawGuides());

  /* ───────── Keyboard ───────── */
  document.addEventListener('keydown', e => {
    if (e.target.closest('input,textarea,[contenteditable]')) return;
    if (!lb.hidden) { if (e.key === 'Escape') lb.hidden = true; if (e.key === 'ArrowRight') stepLB(1); if (e.key === 'ArrowLeft') stepLB(-1); return; }
    if (e.key === 'Escape' && open) return closeCase();
    if ((e.key === 'i' || e.key === 'I') && !e.metaKey && !e.ctrlKey && !e.altKey && !open) toggleInspect();
  });

  /* ───────── Nav ───────── */
  const nav = $('#nav');
  const onScroll = () => nav.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const secIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) $$('.links a').forEach(a => a.classList.toggle('on', a.dataset.nav === e.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
  ['about', 'contents', 'work', 'experience'].forEach(id => secIO.observe($('#' + id)));
  const menuBtn = $('#menuBtn'), links = $('.links');
  menuBtn.addEventListener('click', () => { const o = !links.classList.contains('open'); links.classList.toggle('open', o); menuBtn.setAttribute('aria-expanded', o); });
  links.addEventListener('click', e => { if (e.target.closest('a')) { links.classList.remove('open'); menuBtn.setAttribute('aria-expanded', false); } });

  /* ───────── Reveal on scroll (one gentle fade) ───────── */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px', threshold: .08 });
  const observe = root => $$('.reveal', root).forEach((el, k) => { el.style.transitionDelay = Math.min(k % 4, 3) * 60 + 'ms'; io.observe(el); });

  wire(document); observe(document);
  const m = location.hash.match(/^#\/work\/([\w-]+)/);
  if (m) openCase(m[1], false);
})();
