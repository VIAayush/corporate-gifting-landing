(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');

  const year = $('#year'); if (year) year.textContent = new Date().getFullYear();

  /* ---------- Split headline words for the rise-in animation ---------- */
  $$('.split-words').forEach(el => {
    let i = 0;
    const wrap = node => {
      [...node.childNodes].forEach(child => {
        if (child.nodeType === 3) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const w = document.createElement('span'); w.className = 'w';
            const inner = document.createElement('span'); inner.textContent = part; inner.style.setProperty('--i', i++);
            w.appendChild(inner); frag.appendChild(w);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1) wrap(child);
      });
    };
    wrap(el);
  });

  /* ---------- Reveal on scroll ---------- */
  const revealEls = $$('.reveal, .reveal-scale, .split-words');
  revealEls.forEach(el => {
    if (!el.classList.contains('reveal')) return;
    const sibs = [...el.parentElement.children].filter(c => c.classList.contains('reveal'));
    const i = sibs.indexOf(el);
    if (i > 0) el.style.setProperty('--d', `${Math.min(i, 6) * 0.07}s`);
  });
  const show = el => el.classList.add(el.classList.contains('split-words') ? 'is-in' : 'is-visible');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { show(e.target); if (e.target.classList.contains('split-words')) e.target.classList.add('is-visible'); io.unobserve(e.target); }
    }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(el => io.observe(el));
  } else revealEls.forEach(el => { show(el); el.classList.add('is-visible'); });
  // hero headline animates on load
  requestAnimationFrame(() => $('.hero__title')?.classList.add('is-in'));

  /* ---------- Background tone per section + active nav ---------- */
  const sections = $$('[data-tone]').filter(s => s.tagName === 'SECTION');
  const navLinks = $$('.nav__links a');
  if ('IntersectionObserver' in window) {
    const to = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      document.body.dataset.tone = e.target.dataset.tone;
      const id = e.target.id;
      navLinks.forEach(a => a.classList.toggle('is-active', id && a.getAttribute('href') === '#' + id));
    }), { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(s => to.observe(s));
  }

  /* ---------- Scroll progress + sticky CTA ---------- */
  const bar = $('.progress span');
  const sticky = $('.sticky-cta');
  const contact = $('#contact');
  const onScroll = () => {
    const h = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.setProperty('--p', h > 0 ? (scrollY / h).toFixed(4) : 0);
    if (sticky && contact) {
      const r = contact.getBoundingClientRect();
      sticky.classList.toggle('is-shown', scrollY > innerHeight * .9 && !(r.top < innerHeight && r.bottom > 0));
    }
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- Mobile menu ---------- */
  const toggle = $('.nav__toggle'), menu = $('#mobile-menu');
  if (toggle && menu) {
    const set = open => { toggle.setAttribute('aria-expanded', String(open)); menu.hidden = !open; };
    toggle.addEventListener('click', () => set(toggle.getAttribute('aria-expanded') !== 'true'));
    $$('a', menu).forEach(a => a.addEventListener('click', () => set(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
  }

  /* ---------- Tabs ---------- */
  const tabs = $$('[role="tab"]');
  const activate = tab => {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      const p = document.getElementById(t.getAttribute('aria-controls'));
      if (p) { p.hidden = !on; if (on) p.classList.add('is-visible'); }
    });
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => activate(t));
    t.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
      n.focus(); activate(n);
    });
  });

  /* ---------- Gift box builder ---------- */
  const BOX = 250;
  const items = $$('#items .item');
  const qty = $('#qty'), qtyOut = $('#qty-out'), qtyEcho = $('#qty-echo');
  const list = $('#receipt-list'), perEl = $('#per-gift'), totalEl = $('#total'), countEl = $('#box-count'), box = $('.box');
  let shown = { per: 0, total: 0 };
  const tween = (el, from, to) => {
    if (reduce) { el.textContent = inr(to); return; }
    const t0 = performance.now(), d = 500;
    const step = now => { const p = Math.min((now - t0) / d, 1); el.textContent = inr(from + (to - from) * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  const renderBuilder = bump => {
    const picked = items.filter(b => b.getAttribute('aria-pressed') === 'true');
    const n = +qty.value;
    const per = BOX + picked.reduce((s, b) => s + +b.dataset.price, 0);
    const total = per * n;
    list.innerHTML = picked.length
      ? picked.map(b => `<li><span>${b.dataset.name}</span><span>${inr(+b.dataset.price)}</span></li>`).join('')
      : '<li class="empty">Pick at least one item</li>';
    qtyOut.textContent = n.toLocaleString('en-IN');
    qtyEcho.textContent = n.toLocaleString('en-IN');
    qty.style.setProperty('--fill', ((n - qty.min) / (qty.max - qty.min) * 100) + '%');
    tween(perEl, shown.per, per); tween(totalEl, shown.total, total);
    shown = { per, total };
    countEl.textContent = picked.length;
    if (bump && box && !reduce) { box.classList.remove('bump'); void box.offsetWidth; box.classList.add('bump'); }
  };
  if (qty) {
    items.forEach(b => b.addEventListener('click', () => {
      b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
      renderBuilder(true);
    }));
    qty.addEventListener('input', () => renderBuilder(false));
    renderBuilder(false);
    $('#builder-cta')?.addEventListener('click', () => {
      const picked = items.filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.dataset.name);
      const n = +qty.value;
      const per = BOX + items.filter(b => b.getAttribute('aria-pressed') === 'true').reduce((s, b) => s + +b.dataset.price, 0);
      const msg = $('#f-msg');
      if (msg) msg.value = `Gift box: ${picked.join(', ') || '—'} + custom box & card. About ${inr(per)} per gift for ${n.toLocaleString('en-IN')} people.`;
      const q = $('#f-qty');
      if (q) q.value = n <= 50 ? '20 – 50' : n <= 200 ? '51 – 200' : n <= 500 ? '201 – 500' : '500+';
      const bud = $('#f-budget');
      if (bud) bud.value = per < 500 ? 'Under ₹500' : per <= 1500 ? '₹500 – ₹1,500' : per <= 4000 ? '₹1,500 – ₹4,000' : '₹4,000+';
    });
  }

  /* ---------- Logo preview ---------- */
  const logoInput = $('#logo-text');
  const logos = $$('[data-logo]');
  if (logoInput) {
    const paint = () => { const v = logoInput.value.trim() || 'Your Company'; logos.forEach(l => l.textContent = v); };
    logoInput.addEventListener('input', paint);
    $$('.swatch').forEach(s => s.addEventListener('click', () => {
      $$('.swatch').forEach(x => { x.classList.toggle('is-on', x === s); x.setAttribute('aria-checked', String(x === s)); });
      logos.forEach(l => {
        if (l.classList.contains('mock__logo--engrave')) return;
        l.style.setProperty('--logo', s.dataset.color);
        l.classList.toggle('is-white', s.dataset.color === '#ffffff');
      });
    }));
  }

  /* ---------- Prefill from collections / packages ---------- */
  $$('[data-occasion]').forEach(el => el.addEventListener('click', () => { const o = $('#f-occasion'); if (o) o.value = el.dataset.occasion; }));
  $$('[data-budget]').forEach(el => el.addEventListener('click', () => { const b = $('#f-budget'); if (b) b.value = el.dataset.budget; }));
  const date = $('#f-date'); if (date) date.min = new Date().toISOString().split('T')[0];

  /* ---------- Hero quick form (placeholder: not sent anywhere yet) ---------- */
  const qf = $('#quick-form');
  if (qf) qf.addEventListener('submit', e => {
    e.preventDefault();
    const msg = $('.quick-form__msg', qf);
    const fields = { name: qf.name, phone: qf.phone, quantity: qf.quantity, budget: qf.budget };
    const bad = [];
    if (fields.name.value.trim().length < 2) bad.push(fields.name);
    if (fields.phone.value.replace(/\D/g, '').length !== 10) bad.push(fields.phone);
    if (!fields.quantity.value) bad.push(fields.quantity);
    if (!fields.budget.value) bad.push(fields.budget);
    Object.values(fields).forEach(f => (f.closest('.qf__phone') || f).classList.toggle('is-bad', bad.includes(f)));
    if (bad.length) {
      msg.className = 'quick-form__msg bad';
      msg.textContent = bad.includes(fields.phone) && bad.length === 1 ? 'Please enter a 10-digit WhatsApp number.' : 'Please fill in all four fields.';
      bad[0].focus(); return;
    }
    window.dispatchEvent(new CustomEvent('lead:submitted', { detail: { source: 'hero', ...Object.fromEntries(new FormData(qf)) } }));
    msg.className = 'quick-form__msg ok';
    msg.textContent = `Thanks, ${fields.name.value.trim().split(' ')[0]}! A gifting expert will WhatsApp you within 24 working hours. 🎁`;
    qf.reset();
  });

  /* ---------- Full quote form (placeholder: not sent anywhere yet) ---------- */
  const form = $('#quote-form');
  const rules = {
    name: v => v.trim().length >= 2 || 'Please enter your name',
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Please enter a valid work email',
    company: v => v.trim().length >= 2 || 'Please enter your company name',
    phone: v => v.replace(/\D/g, '').length >= 10 || 'Please enter a valid phone number',
    quantity: v => !!v || 'Please select how many gifts',
    budget: v => !!v || 'Please select a budget per gift',
  };
  const check = input => {
    const rule = rules[input.name]; if (!rule) return true;
    const res = rule(input.value), field = input.closest('.field');
    field?.classList.toggle('has-error', res !== true);
    input.setAttribute('aria-invalid', String(res !== true));
    const err = field?.querySelector('.err'); if (err) err.textContent = res === true ? '' : res;
    return res === true;
  };
  if (form) {
    const inputs = $$('input, select', form).filter(i => rules[i.name]);
    inputs.forEach(i => {
      i.addEventListener('blur', () => check(i));
      i.addEventListener('input', () => { if (i.closest('.field')?.classList.contains('has-error')) check(i); });
    });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const ok = inputs.map(check);
      const consentErr = $('.err--consent', form);
      consentErr.textContent = form.consent.checked ? '' : 'Please tick the box so we can contact you';
      const first = inputs[ok.indexOf(false)];
      if (first) { first.focus(); return; }
      if (!form.consent.checked) { form.consent.focus(); return; }
      const btn = $('button[type="submit"]', form);
      btn.classList.add('is-loading');
      window.dispatchEvent(new CustomEvent('lead:submitted', { detail: { source: 'contact', ...Object.fromEntries(new FormData(form)) } }));
      setTimeout(() => {
        btn.classList.remove('is-loading');
        form.hidden = true;
        const done = $('.form-success'); done.hidden = false; done.focus();
      }, 800);
    });
    $('#form-reset')?.addEventListener('click', () => { form.reset(); form.hidden = false; $('.form-success').hidden = true; $('#f-name').focus(); });
  }
})();
