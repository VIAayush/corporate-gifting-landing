(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const year = $('#year'); if (year) year.textContent = new Date().getFullYear();

  // Header border on scroll
  const header = $('.header');
  const onScroll = () => header.classList.toggle('is-scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Mobile menu
  const btn = $('.menu-btn'), nav = $('#mobile-nav');
  if (btn && nav) {
    const set = open => { btn.setAttribute('aria-expanded', String(open)); nav.hidden = !open; };
    btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
    $$('a', nav).forEach(a => a.addEventListener('click', () => set(false)));
    addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
    matchMedia('(min-width: 1081px)').addEventListener('change', e => { if (e.matches) set(false); });
  }

  // Workflow step order for animation
  $$('.flow li').forEach((li, i) => li.style.setProperty('--n', i));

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

  // Demo form — validates and confirms. Not connected to a backend yet (see README).
  const form = $('#demo-form');
  if (!form) return;
  const rules = {
    name: v => v.trim().length >= 2 || 'Please enter your name',
    company: v => v.trim().length >= 2 || 'Please enter your company name',
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Please enter a valid email',
    phone: v => v.replace(/\D/g, '').length >= 10 || 'Please enter a valid WhatsApp number',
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
    window.dispatchEvent(new CustomEvent('lead:submitted', { detail: Object.fromEntries(new FormData(form)) }));
    setTimeout(() => {
      form.hidden = true;
      const done = $('.form-done'); done.hidden = false; done.focus();
    }, 700);
  });
})();
