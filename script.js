(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // Year
  const y = $('#year'); if (y) y.textContent = new Date().getFullYear();

  // Sticky nav shadow + mobile sticky CTA
  const nav = $('.nav');
  const sticky = $('.sticky-cta');
  const quote = $('#quote');
  const onScroll = () => {
    nav.classList.toggle('is-scrolled', window.scrollY > 10);
    if (sticky && quote) {
      const qTop = quote.getBoundingClientRect().top;
      const qBottom = quote.getBoundingClientRect().bottom;
      const inQuote = qTop < window.innerHeight && qBottom > 0;
      sticky.classList.toggle('is-shown', window.scrollY > 600 && !inQuote);
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile menu
  const toggle = $('.nav__toggle');
  const menu = $('#mobile-menu');
  if (toggle && menu) {
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      menu.hidden = open;
    });
    $$('a', menu).forEach(a => a.addEventListener('click', () => {
      toggle.setAttribute('aria-expanded', 'false');
      menu.hidden = true;
    }));
  }

  // Reveal on scroll with sibling stagger
  const reveals = $$('.reveal, .reveal-scale');
  reveals.forEach(el => {
    const siblings = [...el.parentElement.children].filter(c => c.classList.contains('reveal'));
    const i = siblings.indexOf(el);
    if (i > 0) el.style.setProperty('--d', `${Math.min(i, 6) * 0.08}s`);
  });
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('is-visible'));
  }

  // Count-up stats
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const counters = $$('[data-count]');
  const runCount = el => {
    const target = +el.dataset.count;
    const suffix = el.dataset.suffix || '';
    if (reduce) { el.textContent = target + suffix; return; }
    const dur = 1600; const start = performance.now();
    const tick = now => {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased).toLocaleString('en-IN') + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if ('IntersectionObserver' in window) {
    const co = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { runCount(e.target); co.unobserve(e.target); } });
    }, { threshold: 0.5 });
    counters.forEach(c => co.observe(c));
  } else counters.forEach(runCount);

  // Prefill form from occasion chips, collection cards and packages
  const form = $('#quote-form');
  const occ = $('#f-occasion');
  const budget = $('#f-budget');
  const goToForm = () => {
    quote.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    setTimeout(() => $('#f-name')?.focus({ preventScroll: true }), 700);
  };
  $$('[data-occasion]').forEach(el => el.addEventListener('click', e => {
    if (occ) occ.value = el.dataset.occasion;
    if (el.tagName === 'BUTTON') goToForm();
  }));
  $$('[data-budget]').forEach(el => el.addEventListener('click', () => {
    if (budget) budget.value = el.dataset.budget;
  }));

  // Minimum date = today
  const date = $('#f-date');
  if (date) date.min = new Date().toISOString().split('T')[0];

  // Validation
  const rules = {
    name: v => v.trim().length >= 2 || 'Please enter your name',
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Please enter a valid work email',
    company: v => v.trim().length >= 2 || 'Please enter your company name',
    phone: v => v.replace(/[^\d]/g, '').length >= 10 || 'Please enter a valid phone number',
    quantity: v => !!v || 'Please select how many gifts',
    budget: v => !!v || 'Please select a budget per gift',
  };
  const setErr = (input, msg) => {
    const field = input.closest('.field');
    const err = field?.querySelector('.err');
    field?.classList.toggle('has-error', !!msg);
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (err) err.textContent = msg || '';
  };
  const check = input => {
    const rule = rules[input.name];
    if (!rule) return true;
    const res = rule(input.value);
    setErr(input, res === true ? '' : res);
    return res === true;
  };
  if (form) {
    $$('input, select', form).forEach(i => {
      i.addEventListener('blur', () => check(i));
      i.addEventListener('input', () => { if (i.closest('.field')?.classList.contains('has-error')) check(i); });
    });

    form.addEventListener('submit', e => {
      e.preventDefault();
      const inputs = $$('input, select', form).filter(i => rules[i.name]);
      const results = inputs.map(check);
      const consent = form.consent;
      const consentErr = $('.err--consent', form);
      consentErr.textContent = consent.checked ? '' : 'Please tick the box so we can contact you';
      const firstBad = inputs[results.indexOf(false)];
      if (firstBad) { firstBad.focus(); return; }
      if (!consent.checked) { consent.focus(); return; }

      const btn = $('button[type="submit"]', form);
      btn.classList.add('is-loading');
      btn.firstChild.textContent = 'Sending… ';

      // Placeholder: lead is not sent anywhere yet.
      // Hook this up to the CRM / email / webhook later (see README).
      const lead = Object.fromEntries(new FormData(form).entries());
      window.dispatchEvent(new CustomEvent('lead:submitted', { detail: lead }));

      setTimeout(() => {
        form.hidden = true;
        const ok = $('.form-success');
        ok.hidden = false;
        ok.focus();
        btn.classList.remove('is-loading');
        btn.firstChild.textContent = 'Get my free quote ';
      }, 900);
    });

    $('#form-reset')?.addEventListener('click', () => {
      form.reset();
      form.hidden = false;
      $('.form-success').hidden = true;
      $('#f-name').focus();
    });
  }
})();
