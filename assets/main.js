(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const desktop = matchMedia('(min-width: 861px)');

  // mobile menu
  const toggle = $('.nav-toggle'), nav = $('#nav');
  const setNav = open => { nav.classList.toggle('open', open); toggle.setAttribute('aria-expanded', open); };
  toggle.addEventListener('click', () => setNav(!nav.classList.contains('open')));
  nav.addEventListener('click', e => e.target.closest('a') && setNav(false));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setNav(false); toggle.focus(); }
  });

  // current section in the menu
  const links = $$('#nav li a'), sections = $$('main > section');
  const mark = () => {
    let current = 'top';
    for (const s of sections) if (s.id && s.getBoundingClientRect().top < innerHeight * .4) current = s.id;
    links.forEach(a => a.hash === '#' + current ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  };
  addEventListener('scroll', mark, { passive: true });
  mark();

  // services: one open at a time
  const items = $$('.service');
  const openService = (item, on = true) => items.forEach(i => {
    const open = i === item && on;
    i.classList.toggle('is-open', open);
    $('.service-name', i).setAttribute('aria-expanded', open);
  });
  items.forEach(i => $('.service-name', i).addEventListener('click', () => {
    openService(i, desktop.matches || !i.classList.contains('is-open'));
    // keep the tapped name in view when a panel above it closes
    if (!desktop.matches) requestAnimationFrame(() => { if (i.getBoundingClientRect().top < 80) i.scrollIntoView(); });
  }));
  const fromHash = () => {
    const item = location.hash.startsWith('#service-') && $(location.hash);
    if (item) { openService(item); item.scrollIntoView(); }
  };
  addEventListener('hashchange', fromHash);
  fromHash();

  // booking request: built in the browser, sent by the patient through the app they choose
  const form = $('#booking'), send = $('#send'), f = form.elements;
  const showForm = on => { form.hidden = !on; send.hidden = on; };
  $$('[data-service]').forEach(a => a.addEventListener('click', () => { f.service.value = a.dataset.service; showForm(true); }));
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Manila' }).format(new Date());
  f.date.min = today;
  const rules = {
    name: v => v.trim().length > 1 ? '' : 'Please enter your name.',
    phone: v => /^(\+?63|0)9\d{9}$/.test(v.replace(/[\s()-]/g, '')) ? '' : 'Enter a Philippine mobile number, such as 0917 123 4567.',
    date: v => !v ? 'Please choose a date.' : v < today ? 'Please choose today or a later date.' : ''
  };
  const check = k => {
    const msg = rules[k](f[k].value);
    $('#e-' + k).textContent = msg;
    f[k].setAttribute('aria-invalid', !!msg);
    return !msg;
  };
  Object.keys(rules).forEach(k => f[k].addEventListener('input', () => f[k].getAttribute('aria-invalid') === 'true' && check(k)));

  let message = '';
  form.addEventListener('submit', e => {
    e.preventDefault();
    const bad = Object.keys(rules).filter(k => !check(k));
    if (bad.length) return f[bad[0]].focus();
    const date = new Date(f.date.value + 'T12:00:00').toLocaleDateString('en-PH', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
    message = [
      'Hello Prestige Dental Clinic Lahug! I would like to book an appointment.',
      'Name: ' + f.name.value.trim(),
      'Mobile: ' + f.phone.value.trim(),
      'Service: ' + f.service.value,
      'Date: ' + date,
      'Time: ' + f.time.value,
      f.note.value.trim() && 'Note: ' + f.note.value.trim()
    ].filter(Boolean).join('\n');
    const body = encodeURIComponent(message);
    $('#send-text').textContent = message;
    $('#send-sms').href = 'sms:+639941363840?body=' + body;
    $('#send-email').href = 'mailto:prestigecebu@gmail.com?subject=' + encodeURIComponent('Appointment request, Lahug Branch') + '&body=' + body;
    $('#send-status').textContent = '';
    showForm(false);
    send.focus({ preventScroll: true });
    $('.form-panel').scrollIntoView({ block: desktop.matches ? 'nearest' : 'start' });
  });
  $('#send-edit').addEventListener('click', () => { showForm(true); f.name.focus(); });
  $('#send-messenger').addEventListener('click', () => {
    const status = $('#send-status');
    const fail = () => { status.textContent = 'Please copy the message above and paste it into Messenger.'; };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(message).then(() => { status.textContent = 'Copied. Paste it into the Messenger chat and send.'; }, fail);
  });

  $('#year').textContent = new Date().getFullYear();

  // gentle reveal for content below the first screen
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    $$('.about-photo,.about-copy,.why-intro,.reasons>div,.quotes blockquote').forEach(el => {
      if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('reveal'); io.observe(el); }
    });
  }
})();
