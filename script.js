(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const year = $('#year'); if (year) year.textContent = new Date().getFullYear();

  // Header border, showcase tilt, sticky mobile CTA
  const header = $('.header');
  const tilt = $('.showcase__frame');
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

  /* ---------- Cursor spotlight + 3D tilt (mouse only) ---------- */
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (fine && !reduce) {
    $$('.tile, .door, .team, .benefit, .price, .ba__col, .plan, .steps, .mini, .stat').forEach(el => {
      el.classList.add('spot');
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', `${e.clientX - r.left}px`);
        el.style.setProperty('--my', `${e.clientY - r.top}px`);
      });
    });
    $$('.tile, .door').forEach(el => {
      el.addEventListener('pointerenter', () => { el.style.transition = 'transform .2s ease-out, box-shadow .3s'; });
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(1000px) rotateX(${(-y * 4).toFixed(2)}deg) rotateY(${(x * 5).toFixed(2)}deg) translateY(-4px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transition = 'transform .6s cubic-bezier(.22,.7,.2,1), box-shadow .3s'; el.style.transform = ''; });
    });
    const hero = $('.hero'), heroBg = $('.hero__bg');
    if (hero && heroBg) hero.addEventListener('pointermove', e => {
      const r = heroBg.getBoundingClientRect();
      heroBg.style.setProperty('--hx', `${e.clientX - r.left}px`);
      heroBg.style.setProperty('--hy', `${e.clientY - r.top}px`);
    });
  }

  /* ---------- Workflow progress line ---------- */
  const flow = $('.flow');
  if (flow) {
    const flowSteps = $$('li', flow);
    const update = () => flow.style.setProperty('--fill', (flowSteps.filter(li => li.classList.contains('is-visible')).length - 1) / (flowSteps.length - 1));
    new MutationObserver(update).observe(flow, { subtree: true, attributes: true, attributeFilter: ['class'] });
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
