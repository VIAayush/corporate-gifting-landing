(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const year = $('#year'); if (year) year.textContent = new Date().getFullYear();

  // Header border, showcase tilt, sticky mobile CTA
  const header = $('.header');
  const tilt = null;
  const demoCard = $('#demo-card');
  const sticky = $('.sticky-cta');
  let ticking = false;
  const onScroll = () => {
    header.classList.toggle('is-scrolled', scrollY > 8);
    if (tilt && !reduce) {
      const r = tilt.getBoundingClientRect();
      const p = Math.min(Math.max(1 - (r.top - innerHeight * 0.25) / (innerHeight * 0.65), 0), 1);
      tilt.style.transform = `rotateX(${(14 * (1 - p)).toFixed(2)}deg) scale(${(0.96 + 0.04 * p).toFixed(3)})`;
    }
    if (sticky && demoCard) {
      const r = demoCard.getBoundingClientRect();
      sticky.classList.toggle('is-shown', r.bottom < 0);
    }
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ---------- Premium layout interactions ---------- */
  // Hero image settles in
  requestAnimationFrame(() => $('.hero__right')?.classList.add('is-in'));

  // Expanding platform panels (hover on desktop, tap/focus anywhere)
  const panels = $$('.panel');
  const openPanel = p => panels.forEach(x => x.classList.toggle('is-open', x === p));
  panels.forEach(p => {
    p.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') openPanel(p); });
    p.addEventListener('click', () => openPanel(p));
    p.addEventListener('focus', () => openPanel(p));
  });

  // Sticky scroll story: swap the pinned photo as each feature step comes into view
  const steps = $$('.story-scroll .step');
  const medias = $$('.story-scroll .media');
  const dots = $$('.media-progress i');
  const setStep = n => {
    steps.forEach(s => s.classList.toggle('is-on', +s.dataset.step === n));
    medias.forEach(m => m.classList.toggle('is-on', +m.dataset.step === n));
    dots.forEach((d, i) => d.classList.toggle('on', i <= n));
  };
  if (steps.length && 'IntersectionObserver' in window) {
    const so = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setStep(+e.target.dataset.step); }), { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach(s => so.observe(s));
    setStep(0);
  }

  // Timeline progress + story band parallax
  const tl = $('.timeline'), tlItems = $$('.timeline li'), bandImg = $('.story-band__img');
  const onScroll2 = () => {
    if (tl) {
      const r = tl.getBoundingClientRect();
      const p = Math.min(Math.max((innerHeight * 0.85 - r.top) / (innerHeight * 0.6), 0), 1);
      tl.style.setProperty('--p', p.toFixed(3));
      tlItems.forEach((li, i) => li.classList.toggle('done', p >= i / (tlItems.length - 1) - 0.001));
    }
    if (bandImg && !reduce) {
      const r = bandImg.parentElement.getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight) bandImg.style.transform = `translateY(${(-(r.top / innerHeight) * 60 - 40).toFixed(1)}px)`;
    }
  };
  addEventListener('scroll', () => requestAnimationFrame(onScroll2), { passive: true });
  onScroll2();

  /* ---------- Hover polish (mouse only) ---------- */
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (fine && !reduce) {
    // Sliding pill behind nav links
    const nav = $('.nav'), pill = $('.nav__pill');
    if (nav && pill) {
      const moveTo = a => {
        const nr = nav.getBoundingClientRect(), r = a.getBoundingClientRect();
        pill.style.width = `${r.width}px`;
        pill.style.transform = `translateX(${r.left - nr.left - 5}px)`;
        pill.style.left = '5px';
        pill.classList.add('is-on');
      };
      $$('a', nav).forEach(a => a.addEventListener('pointerenter', () => moveTo(a)));
      nav.addEventListener('pointerleave', () => {
        const active = $('a.is-active', nav);
        if (active) moveTo(active); else pill.classList.remove('is-on');
      });
    }
    // Soft light that follows the cursor inside red buttons
    $$('.btn--red').forEach(b => b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      b.style.setProperty('--bx', `${e.clientX - r.left}px`);
      b.style.setProperty('--by', `${e.clientY - r.top}px`);
    }));
    // Gentle parallax on the hero product photo
    const vis = $('[data-parallax]');
    if (vis) {
      const layers = $$('[data-depth]', vis);
      vis.addEventListener('pointermove', e => {
        const r = vis.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        layers.forEach(l => { const d = +l.dataset.depth; l.style.transform = `translate(${(x * d).toFixed(1)}px, ${(y * d).toFixed(1)}px)${l.classList.contains('tagpin') ? ' rotate(-6deg)' : ''}`; });
      });
      vis.addEventListener('pointerleave', () => layers.forEach(l => { l.style.transform = ''; }));
    }
  }

  // Count-up stats
  const counters = $$('[data-count]');
  if ('IntersectionObserver' in window && !reduce) {
    const co = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target, target = +el.dataset.count, t0 = performance.now();
      const step = now => { const p = Math.min((now - t0) / 1200, 1); el.textContent = Math.max(1, Math.round(target * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(step); };
      el.textContent = '0'; requestAnimationFrame(step); co.unobserve(el);
    }), { threshold: 0.6 });
    counters.forEach(c => co.observe(c));
  }

  // Mobile menu
  const btn = $('.menu-btn'), nav = $('#mobile-nav');
  if (btn && nav) {
    const set = open => { btn.setAttribute('aria-expanded', String(open)); nav.hidden = !open; };
    btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
    $$('a', nav).forEach(a => a.addEventListener('click', () => set(false)));
    addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
    matchMedia('(min-width: 1081px)').addEventListener('change', e => { if (e.matches) set(false); });
  }

  // Fade-in on scroll (gentle stagger among siblings)
  const fades = $$('.fade');
  fades.forEach(el => {
    const sibs = [...el.parentElement.children].filter(c => c.classList.contains('fade'));
    const i = sibs.indexOf(el);
    if (i > 0) el.style.setProperty('--d', `${Math.min(i, 5) * 0.06}s`);
  });
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
    }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    fades.forEach(el => io.observe(el));
  } else fades.forEach(el => el.classList.add('is-visible'));

  // Active nav link
  const links = $$('.nav a');
  const targets = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const so = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) links.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id));
    }), { rootMargin: '-45% 0px -50% 0px' });
    targets.forEach(t => so.observe(t));
  }

  /* ---------- Hero live demo: quote accepted → order created ---------- */
  const frame = $('.showcase__frame');
  if (frame && !reduce) {
    const lives = $$('[data-live]', frame);
    const setLive = on => lives.forEach(el => { const [a, b] = el.dataset.live.split(':'); el.textContent = on ? b : a; });
    const steps = [
      [0, () => { frame.classList.remove('s1', 's2', 's3', 's4'); setLive(false); }],
      [1400, () => frame.classList.add('s1')],
      [2700, () => frame.classList.add('s2')],
      [3300, () => { frame.classList.remove('s1'); frame.classList.add('s3'); }],
      [4100, () => { frame.classList.remove('s2'); frame.classList.add('s4'); setLive(true); }],
      [8600, () => frame.classList.remove('s3')],
    ];
    const LOOP = 10500;
    let timers = [], running = false;
    const play = () => { steps.forEach(([t, fn]) => timers.push(setTimeout(fn, t))); timers.push(setTimeout(play, LOOP)); };
    const stop = () => { timers.forEach(clearTimeout); timers = []; };
    new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting && !running) { running = true; play(); }
      else if (!e.isIntersecting && running) { running = false; stop(); }
    }), { threshold: 0.25 }).observe(frame);
  }

  /* ---------- Live activity feed ---------- */
  const feedItems = $$('.feed__item');
  if (feedItems.length > 1 && !reduce) {
    let fi = 0;
    setInterval(() => {
      const cur = feedItems[fi]; fi = (fi + 1) % feedItems.length; const next = feedItems[fi];
      cur.classList.remove('is-on'); cur.classList.add('is-out');
      next.classList.remove('is-out'); next.classList.add('is-on');
      setTimeout(() => cur.classList.remove('is-out'), 600);
    }, 3200);
  }

  // Demo form — validates and confirms. Not connected to a backend yet (see README).
  const form = $('#demo-form');
  if (!form) return;
  const rules = {
    name: v => v.trim().length >= 2 || 'Please enter your name',
    company: v => v.trim().length >= 2 || 'Please enter your company name',
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Please enter a valid email',
    phone: v => v.replace(/\D/g, '').length === 10 || 'Please enter a 10-digit WhatsApp number',
    team: v => !!v || 'Please select your team size',
  };
  const fields = $$('input, select', form).filter(i => rules[i.name]);
  const check = input => {
    const res = rules[input.name](input.value);
    const field = input.closest('.field');
    field.classList.toggle('has-error', res !== true);
    input.setAttribute('aria-invalid', String(res !== true));
    field.querySelector('.err').textContent = res === true ? '' : res;
    return res === true;
  };
  fields.forEach(i => {
    i.addEventListener('blur', () => { if (i.value) check(i); });
    i.addEventListener('input', () => { if (i.closest('.field').classList.contains('has-error')) check(i); });
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const results = fields.map(check);
    const first = fields[results.indexOf(false)];
    if (first) { first.focus(); return; }
    const submit = $('button[type="submit"]', form);
    submit.classList.add('is-loading');
    const isBot = form.website && form.website.value.trim() !== '';
    if (!isBot) window.dispatchEvent(new CustomEvent('lead:submitted', { detail: Object.fromEntries(new FormData(form)) }));
    setTimeout(() => {
      form.hidden = true;
      const done = $('.form-done'); done.hidden = false; done.focus();
    }, 700);
  });
})();
