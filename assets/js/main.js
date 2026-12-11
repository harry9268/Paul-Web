/* Maître Paul Van de Vondel | interactions · Impulsa Digital */
(() => {
  const d = document, root = d.documentElement, body = d.body;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, c = d) => c.querySelector(s);
  const $$ = (s, c = d) => [...c.querySelectorAll(s)];

  /* ---------- Preloader (first visit of the session only) ---------- */
  const pre = $('.preloader');
  const ready = () => { body.classList.add('is-ready'); };
  let seen = false;
  try { seen = sessionStorage.getItem('pvdv-seen') === '1'; sessionStorage.setItem('pvdv-seen', '1'); } catch (e) {}
  if (pre && !seen && !reduce) {
    window.addEventListener('load', () => setTimeout(() => { pre.classList.add('is-done'); setTimeout(ready, 350); }, 1100));
    setTimeout(() => { pre.classList.add('is-done'); ready(); }, 4000); // safety
  } else {
    if (pre) pre.remove();
    requestAnimationFrame(() => requestAnimationFrame(ready));
  }

  /* ---------- Split headings into words ---------- */
  $$('.split').forEach(el => {
    let i = 0;
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = d.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(d.createTextNode(' ')); return; }
            const w = d.createElement('span'); w.className = 'w';
            const s = d.createElement('span'); s.textContent = part; s.style.setProperty('--i', i++);
            w.appendChild(s); frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(el);
  });

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: .15, rootMargin: '0px 0px -60px 0px' });
  $$('.reveal, .split, .img-reveal').forEach(el => io.observe(el));

  /* ---------- Header + progress ---------- */
  const header = $('.header'), progress = $('.progress');
  let lastY = 0;
  const onScroll = () => {
    const y = scrollY, h = root.scrollHeight - innerHeight;
    if (progress) progress.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    if (header) {
      header.classList.toggle('is-scrolled', y > 40);
      header.classList.toggle('is-hidden', y > 500 && y > lastY && !body.classList.contains('menu-open'));
    }
    const wa = $('.wa-float'); if (wa) wa.classList.toggle('show', y > 400);
    lastY = y;
    processLine();
  };
  addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Mobile menu ---------- */
  const burger = $('.burger');
  if (burger) burger.addEventListener('click', () => {
    const open = body.classList.toggle('menu-open');
    burger.setAttribute('aria-expanded', open);
    body.style.overflow = open ? 'hidden' : '';
  });
  $$('.mmenu a').forEach(a => a.addEventListener('click', () => { body.classList.remove('menu-open'); body.style.overflow = ''; }));

  /* ---------- Language dropdown ---------- */
  $$('.lang').forEach(l => {
    const b = $('.lang__btn', l);
    b.addEventListener('click', e => { e.stopPropagation(); const o = l.classList.toggle('is-open'); b.setAttribute('aria-expanded', o); });
  });
  d.addEventListener('click', () => $$('.lang.is-open').forEach(l => l.classList.remove('is-open')));
  d.addEventListener('keydown', e => { if (e.key === 'Escape') { $$('.lang.is-open').forEach(l => l.classList.remove('is-open')); body.classList.remove('menu-open'); body.style.overflow = ''; } });

  /* ---------- Custom cursor ---------- */
  if (fine && !reduce) {
    const c = d.createElement('div'), dot = d.createElement('div');
    c.className = 'cursor'; c.innerHTML = '<span></span>'; dot.className = 'cursor-dot';
    body.append(c, dot);
    let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;
    addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; dot.style.transform = `translate(${mx}px,${my}px)`; body.classList.add('has-cursor'); });
    d.addEventListener('mouseleave', () => body.classList.remove('has-cursor'));
    const loop = () => { cx += (mx - cx) * .18; cy += (my - cy) * .18; c.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(loop); };
    loop();
    d.addEventListener('mouseover', e => {
      const v = e.target.closest('[data-cursor]');
      const h = e.target.closest('a, button, select, input, textarea, label, .chips li, .langs__words span');
      c.classList.toggle('is-view', !!v);
      $('span', c).textContent = v ? v.dataset.cursor : '';
      c.classList.toggle('is-hover', !v && !!h);
    });
  }

  /* ---------- Magnetic buttons ---------- */
  if (fine && !reduce) $$('.btn, .socials a, .area__go').forEach(b => {
    b.addEventListener('mousemove', e => {
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .22}px, ${(e.clientY - r.top - r.height / 2) * .3}px)`;
    });
    b.addEventListener('mouseleave', () => { b.style.transform = ''; });
  });

  /* ---------- Hero parallax + glow ---------- */
  const hero = $('.hero');
  if (hero && fine && !reduce) {
    const glow = $('.hero__glow', hero), layers = $$('[data-depth]', hero);
    hero.addEventListener('mousemove', e => {
      const r = hero.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      if (glow) glow.style.transform = `translate(${x - 320}px, ${y - 320}px)`;
      const nx = x / r.width - .5, ny = y / r.height - .5;
      layers.forEach(l => { const k = +l.dataset.depth; l.style.translate = `${nx * k}px ${ny * k}px`; });
    });
    hero.addEventListener('mouseleave', () => layers.forEach(l => { l.style.translate = '0 0'; }));
  }

  /* ---------- Card tilt + spotlight ---------- */
  $$('.card, .area').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      card.style.setProperty('--mx', x + 'px'); card.style.setProperty('--my', y + 'px');
      if (fine && !reduce && card.classList.contains('card')) {
        const rx = (y / r.height - .5) * -8, ry = (x / r.width - .5) * 8;
        card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-6px)`;
      }
    });
    card.addEventListener('mouseleave', () => { card.style.transform = ''; });
  });

  /* ---------- Counters ---------- */
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, to = +el.dataset.count, from = +(el.dataset.from || 0), dur = 1800, t0 = performance.now();
    const tick = t => { const p = Math.min(1, (t - t0) / dur); el.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 4))); if (p < 1) requestAnimationFrame(tick); };
    reduce ? (el.textContent = to) : requestAnimationFrame(tick);
    cio.unobserve(el);
  }), { threshold: .6 });
  $$('[data-count]').forEach(el => cio.observe(el));

  /* ---------- Process line ---------- */
  const proc = $('.process');
  function processLine() {
    if (!proc) return;
    const r = proc.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight * .75 - r.top) / (r.height + innerHeight * .25)));
    proc.style.setProperty('--p', p.toFixed(3));
    // each step lights up in gold when the progress line reaches it
    const line = proc.querySelector('.process__line');
    const lineOn = line && getComputedStyle(line).display !== 'none';
    const lr = lineOn ? line.getBoundingClientRect() : null;
    proc.querySelectorAll('.step').forEach(st => {
      const c = st.querySelector('.step__n').getBoundingClientRect();
      const on = lineOn
        ? p > 0 && p >= (c.left + c.width / 2 - lr.left) / lr.width - 0.002
        : c.top < innerHeight * .7;
      st.classList.toggle('on', on);
    });
  }

  /* ---------- Language words highlight cycle ---------- */
  const words = $$('.langs__words span');
  if (words.length && !reduce) {
    let k = 0, paused = false;
    words.forEach(w => { w.addEventListener('mouseenter', () => { paused = true; words.forEach(x => x.classList.remove('on')); }); w.addEventListener('mouseleave', () => { paused = false; }); });
    setInterval(() => { if (paused) return; words.forEach((w, i) => w.classList.toggle('on', i === k)); k = (k + 1) % words.length; }, 1800);
  }

  /* ---------- Practice filters ---------- */
  const filters = $('.filters');
  if (filters) {
    const pill = $('.filters__pill', filters), btns = $$('button', filters);
    const move = b => { pill.style.left = b.offsetLeft + 'px'; pill.style.top = b.offsetTop + 'px'; pill.style.width = b.offsetWidth + 'px'; pill.style.height = b.offsetHeight + 'px'; };
    btns.forEach(b => b.addEventListener('click', () => {
      btns.forEach(x => x.classList.toggle('on', x === b)); move(b);
      const f = b.dataset.filter;
      $$('.area, .ncard').forEach(a => {
        const show = f === 'all' || a.dataset.cat === f;
        a.classList.toggle('is-hidden', !show);
        if (show) { a.classList.remove('in'); requestAnimationFrame(() => a.classList.add('in')); }
      });
    }));
    const on = $('button.on', filters); if (on) { move(on); addEventListener('resize', () => move($('button.on', filters))); }
  }

  /* ---------- Map (click to load, no cookies before consent) ---------- */
  const mapBtn = $('[data-load-map]');
  if (mapBtn) mapBtn.addEventListener('click', () => {
    const f = d.createElement('iframe');
    f.src = 'https://www.google.com/maps?q=4+rue+de+Rome,+75008+Paris&z=16&output=embed';
    f.loading = 'lazy'; f.title = 'Google Maps, 4 rue de Rome, 75008 Paris';
    f.referrerPolicy = 'no-referrer-when-downgrade';
    mapBtn.closest('.map').appendChild(f);
    mapBtn.closest('.map__ph').remove();
  });

  /* ---------- Contact form success ---------- */
  const form = $('.form');
  if (form) {
    const t = form.querySelector('[name="t"]'); if (t) t.value = Date.now();
    const sent = /[?&](merci|thanks|gracias)=1/.test(location.search), err = /[?&]erreur=1/.test(location.search);
    if (sent) form.classList.add('is-sent');
    if (err) form.classList.add('is-error');
    if (sent || err) setTimeout(() => form.scrollIntoView({ behavior: 'smooth', block: 'start' }), 300);
    form.addEventListener('submit', () => { const b = form.querySelector('[type="submit"]'); if (b) { b.disabled = true; b.style.opacity = '.6'; } });

    /* Send the same form via WhatsApp */
    const waBtn = $('[data-send-wa]', form);
    if (waBtn) waBtn.addEventListener('click', () => {
      const get = n => (form.elements[n] ? form.elements[n].value.trim() : '');
      for (const n of ['nom', 'message']) { const el = form.elements[n]; if (!el.checkValidity()) { el.reportValidity(); return; } }
      const lab = n => { const l = form.querySelector(`label[for="${form.elements[n].id}"]`); return l ? l.textContent.replace('*', '').trim() : n; };
      const lines = [form.dataset.waIntro, '', `${lab('nom')}: ${get('nom')}`];
      if (get('email')) lines.push(`Email: ${get('email')}`);
      if (get('telephone')) lines.push(`${lab('telephone')}: ${get('telephone')}`);
      if (get('matiere')) lines.push(`${lab('matiere')}: ${get('matiere')}`);
      lines.push('', get('message'));
      window.open(form.dataset.wa + '?text=' + encodeURIComponent(lines.join(String.fromCharCode(10))), '_blank', 'noopener');
    });
  }

  /* ---------- Copy link (article share) ---------- */
  $$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); } catch (e) {
      const ta = d.createElement('textarea'); ta.value = b.dataset.copy; body.appendChild(ta); ta.select();
      try { d.execCommand('copy'); } catch (e2) {}
      body.removeChild(ta);
    }
    b.classList.add('ok'); b.title = b.dataset.copied;
    setTimeout(() => b.classList.toggle('ok', false), 1800);
  }));

  /* ---------- Cookie consent + Google Analytics (loaded only after consent) ---------- */
  const gaMeta = $('meta[name="ga-id"]');
  const gaId = gaMeta ? gaMeta.content : '';
  const CK = 'pvdv-consent';
  const getC = () => { try { return localStorage.getItem(CK); } catch (e) { return null; } };
  const setC = v => { try { localStorage.setItem(CK, v); } catch (e) {} };
  const loadGA = () => {
    if (!gaId || window.__gaLoaded) return;
    window.__gaLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', gaId, { anonymize_ip: true });
    const sc = d.createElement('script'); sc.async = true;
    sc.src = 'https://www.googletagmanager.com/gtag/js?id=' + gaId;
    d.head.appendChild(sc);
  };
  const clearGA = () => {
    document.cookie.split(';').map(c => c.split('=')[0].trim()).filter(n => /^_ga/.test(n)).forEach(n => {
      const host = location.hostname.replace(/^www\./, '');
      ['', '; domain=' + location.hostname, '; domain=.' + host].forEach(dm => { document.cookie = n + '=; Max-Age=0; path=/' + dm; });
    });
  };
  const cookieBar = $('.cookie');
  const consent = getC();
  if (consent === 'yes') loadGA();
  else if (consent !== 'no' && cookieBar) setTimeout(() => cookieBar.classList.add('show'), 1400);
  $$('[data-consent]').forEach(b => b.addEventListener('click', () => {
    const yes = b.dataset.consent === 'yes';
    setC(yes ? 'yes' : 'no');
    cookieBar.classList.toggle('show', false);
    if (yes) loadGA(); else if (window.__gaLoaded) { clearGA(); location.reload(); } else clearGA();
  }));
  $$('[data-cookie-settings]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); if (cookieBar) cookieBar.classList.add('show'); }));
  const track = (name, params) => { if (window.gtag && window.__gaLoaded) window.gtag('event', name, params || {}); };
  d.addEventListener('click', e => {
    const a = e.target.closest('a[href], [data-send-wa]');
    if (!a) return;
    const h = a.getAttribute('href') || '';
    if (a.hasAttribute('data-send-wa')) track('generate_lead', { method: 'whatsapp_form' });
    else if (h.startsWith('tel:')) track('click_phone');
    else if (h.includes('wa.me')) track('click_whatsapp');
    else if (h.startsWith('mailto:')) track('click_email');
    else if (h.includes('consultation.avocat.fr')) track('click_booking');
  });
  const leadForm = $('.form');
  if (leadForm) leadForm.addEventListener('submit', () => track('generate_lead', { method: 'email_form' }));

  /* ---------- Year ---------- */
  $$('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });

  onScroll();
})();
