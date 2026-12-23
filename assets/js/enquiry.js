// Step-by-step enquiry flow on contact.html. To change questions or settings, edit the two blocks below.
const CONFIG = {
  endpoint: 'https://formspree.io/f/xpwzgvqk', // Formspree stores each enquiry and emails it on
  replyBy: 'within 24 hours',
  email: 'hello@tockitagency.com',
  maxPerHour: 3,
  timeoutMs: 15000,
};

// Choice screens. Each tap moves on. `id` is the label used in the summary and in analytics.
const QUESTIONS = {
  service: [
    ['Affiliates', 'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm8 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM2.5 19a5.5 5.5 0 0 1 11 0m1-4.7A5.5 5.5 0 0 1 21.500 19'],
    ['Shop management', 'M5 8h14l-1 12H6L5 8Zm4 0V7a3 3 0 0 1 6 0v1'],
    ['Content', 'M3 6h12v12H3V6Zm12 4 6-3v10l-6-3'],
    ['Paid ads', 'M4 10v4h3l8 5V5l-8 5H4Zm15-1a4 4 0 0 1 0 6'],
    ['Live selling', 'M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM7.8 7.8a6 6 0 0 0 0 8.400m8.400 0a6 6 0 0 0 0-8.400M5 5a10 10 0 0 0 0 14m14 0a10 10 0 0 0 0-14'],
    ['Other', 'M6 12h.01M12 12h.01M18 12h.01'],
  ],
  timing: [
    ['As soon as possible', 'M13 3 5 13h6l-1 8 8-10h-6l1-8Z'],
    ['Within a month', 'M4 6h16v14H4V6Zm0 4h16M8 3v4m8-4v4'],
    ['Just getting prices', 'M4 12V4h8l8 8-8 8-8-8Zm4-4h.01'],
  ],
};

const root = document.getElementById('enquiry');
if (root) {
  const KEY = 'tockit-enquiry';
  const STEPS = ['service', 'timing', 'note', 'contact'];
  const screens = [...root.querySelectorAll('[data-step]')];
  const form = root.querySelector('form');
  const bar = root.querySelector('.q-progress');
  const failure = root.querySelector('.q-failure');
  const limit = root.querySelector('.q-limit');
  const submit = form.querySelector('[type=submit]');
  const seen = new Set();
  let state = {};
  try { state = JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch (e) { console.warn('Could not read saved answers', e); }
  let current = 0;
  let sent = false;
  let partialSent = false;

  const track = (event, props = {}) => {
    window.plausible?.(event, { props });
    window.gtag?.('event', event.toLowerCase().replace(/ /g, '_'), props);
    document.dispatchEvent(new CustomEvent('enquiry', { detail: { event, ...props } }));
  };
  const save = () => {
    try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { console.warn('Could not save answers', e); }
  };

  const show = (index, direction = 1, focus = true) => {
    current = index;
    screens.forEach((s, i) => { s.hidden = i !== index; });
    const screen = screens[index];
    screen.style.setProperty('--from', `${direction * 2.5}rem`);
    const done = index >= STEPS.length;
    bar.hidden = done;
    if (!done) {
      bar.querySelector('span').textContent = `Step ${index + 1} of ${STEPS.length}`;
      bar.querySelector('progress').value = index + 1;
      if (!seen.has(index)) { seen.add(index); track('Enquiry step', { step: index + 1 }); }
    }
    if (focus) screen.querySelector('h2').focus({ preventScroll: true });
  };

  // Choice cards
  for (const [name, options] of Object.entries(QUESTIONS)) {
    const box = root.querySelector(`[data-choices="${name}"]`);
    for (const [label, path] of options) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'q-card';
      button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg><span></span>`;
      button.querySelector('span').textContent = label;
      button.setAttribute('aria-pressed', state[name] === label);
      button.addEventListener('click', () => {
        if (!Object.keys(state).length) track('Enquiry started');
        state[name] = label;
        save();
        box.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b === button));
        show(current + 1);
      });
      box.append(button);
    }
  }

  // Typed fields keep their value across Back and reloads
  [...form.elements].filter((el) => el.name && el.name !== '_gotcha').forEach((el) => {
    el.value = state[el.name] || '';
    el.addEventListener('input', () => { state[el.name] = el.value; save(); });
  });

  root.querySelectorAll('[data-back]').forEach((b) => b.addEventListener('click', () => show(current - 1, -1)));
  root.querySelector('[data-next]').addEventListener('click', () => show(current + 1));
  root.querySelector('[data-skip]').addEventListener('click', () => {
    state.note = form.elements.note.value = '';
    save();
    show(current + 1);
  });

  const checks = {
    name: (v) => (v.trim() ? '' : 'Please enter your name.'),
    mobile: (v) => (/^\+?\d{10,15}$/.test(v.replace(/[\s()-]/g, '')) ? '' : 'Please enter a phone number we can reach you on.'),
    email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Please enter a valid email address.'),
  };
  const validate = (name) => {
    const input = form.elements[name];
    const message = checks[name](input.value);
    document.getElementById(`err-${name}`).textContent = message;
    input.setAttribute('aria-invalid', Boolean(message));
    return !message;
  };
  Object.keys(checks).forEach((name) => form.elements[name].addEventListener('blur', () => {
    if (form.elements[name].value) validate(name);
  }));

  const recentSends = () => {
    try { return (JSON.parse(localStorage.getItem(`${KEY}-sends`)) || []).filter((t) => Date.now() - t < 3600000); }
    catch (e) { console.warn('Could not read send history', e); return []; }
  };

  // Also tell the owner's AI agent (api/enquiry.js). Formspree is the record, so a failure here never blocks the visitor.
  const alertAgent = (status) => {
    const { service, timing, note, name, mobile, email } = state;
    fetch('/api/enquiry', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status, service, timing, note, name, mobile, email }), keepalive: true })
      .then((res) => { if (!res.ok) console.warn(`Agent alert failed: ${res.status}`); })
      .catch((e) => console.warn('Agent alert failed', e));
  };

  const post = (status) => {
    const summary = [
      `Needs: ${state.service || 'not answered'}`,
      `When: ${state.timing || 'not answered'}`,
      `Notes: ${state.note?.trim() || 'none'}`,
      `Name: ${state.name?.trim() || 'not given'}`,
      `Mobile: ${state.mobile?.trim() || 'not given'}`,
      `Email: ${state.email?.trim() || 'not given'}`,
    ].join('\n');
    const data = new FormData();
    data.append('_subject', `${status === 'partial' ? 'Unfinished enquiry' : 'New enquiry'}: ${state.service || 'general'}, ${state.timing || 'timing not given'}`);
    data.append('status', status);
    data.append('summary', summary);
    if (!checks.email(state.email || '')) data.append('email', state.email.trim()); // sets reply-to
    alertAgent(status);
    return fetch(CONFIG.endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' }, keepalive: true, signal: AbortSignal.timeout?.(CONFIG.timeoutMs) })
      .then((res) => { if (!res.ok) throw new Error(`Send failed: ${res.status}`); });
  };

  // Someone who leaves after giving contact details is still a lead: send it once
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'hidden' || sent || partialSent || form.elements._gotcha.value) return;
    if (checks.email(state.email || '') && checks.mobile(state.mobile || '')) return;
    if (recentSends().length >= CONFIG.maxPerHour) return;
    partialSent = true;
    post('partial').catch((e) => { partialSent = false; console.warn(e); });
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (current !== STEPS.length - 1) return show(current + 1); // Enter on an earlier screen
    const invalid = Object.keys(checks).filter((name) => !validate(name));
    if (invalid.length) return form.elements[invalid[0]].focus();
    failure.hidden = true;
    const history = recentSends();
    limit.hidden = history.length < CONFIG.maxPerHour;
    if (!limit.hidden) return;
    submit.disabled = true;
    submit.textContent = 'Sending…';
    try {
      if (!form.elements._gotcha.value) { // bots fill the hidden field: thank them and send nothing
        await post('complete');
        localStorage.setItem(`${KEY}-sends`, JSON.stringify([...history, Date.now()]));
        track('Enquiry completed', { service: state.service, timing: state.timing });
      }
      sent = true;
      root.querySelector('.q-thanks').textContent = `Thanks ${state.name.trim().split(/\s+/)[0]}, we'll be in touch ${CONFIG.replyBy}.`;
      sessionStorage.removeItem(KEY);
      show(STEPS.length);
    } catch (e) {
      console.error(e);
      failure.hidden = false;
      submit.disabled = false;
      submit.textContent = 'Send';
    }
  });

  root.querySelectorAll('[data-email]').forEach((a) => { a.href = `mailto:${CONFIG.email}`; a.textContent = CONFIG.email; });
  show(0, 1, false);
}
