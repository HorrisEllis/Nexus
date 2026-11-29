// ═══════════════════════════════════════════════════════════════════
//  ADHD Toolbox — core
//  Shared by every page: store, event bus, shell (header/nav/toast/alert),
//  kernel client, appointment alerts, audio output routing.
//
//  Pages never call each other. They talk only through the bus:
//    TB.emit('dump.added', {...})  →  every open page (any tab) hears it
//    TB.on('dump.*', fn)
//  State mutations go through TB.update(fn, topic, payload), which reloads
//  the latest state first (another tab may have written), applies fn,
//  saves, then emits — so the bus is also the "re-render" signal.
// ═══════════════════════════════════════════════════════════════════
(function () {
  const KEY = 'adhd-toolbox-v1';
  const BUS_LOG_KEY = 'adhd-toolbox-bus';
  const LEADER_KEY = 'adhd-toolbox-leader';
  const TAB = Math.random().toString(36).slice(2, 8);

  const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
  const now = () => Date.now();
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const js = v => esc(JSON.stringify(v)); // safe value inside an onclick="" attribute
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const $ = id => document.getElementById(id);
  const icon = (name, cls = '') => `<svg class="i ${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`;

  // ── shared vocab ───────────────────────────────────────────────────
  const CUES = [
    { id: 'hungry',   icon: 'utensils',    t: 'Hungry' },
    { id: 'thirsty',  icon: 'droplet',     t: 'Thirsty' },
    { id: 'bathroom', icon: 'door',        t: 'Bathroom break' },
    { id: 'tired',    icon: 'moon',        t: 'Tired / foggy' },
    { id: 'restless', icon: 'zap',         t: 'Restless' },
    { id: 'bored',    icon: 'hourglass',   t: 'Bored' },
    { id: 'anxious',  icon: 'waves',       t: 'Anxious / looping' },
    { id: 'stuck',    icon: 'wall',        t: 'Stuck on a task' },
    { id: 'finished', icon: 'checkCircle', t: 'Just finished something' },
    { id: 'kettle',   icon: 'coffee',      t: 'Kettle / coffee' },
    { id: 'laptop',   icon: 'laptop',      t: 'Opening laptop' },
    { id: 'home',     icon: 'home',        t: 'Getting home' },
    { id: 'phone',    icon: 'phone',       t: 'Picked up phone' },
  ];
  const cueById = id => CUES.find(c => c.id === id) || { id, icon: 'diamond', t: id };

  const BUCKETS = {
    task:    { label: 'Task',        cls: 'y' },
    appt:    { label: 'Appointment', cls: 'o' },
    message: { label: 'Message',     cls: 'p' },
    idea:    { label: 'Idea',        cls: 'v' },
    worry:   { label: 'Worry',       cls: '' },
    someday: { label: 'Someday',     cls: 'c' },
  };
  const DAY_RE = /\b(mon|tue|tues|wed|thu|thur|thurs|fri|sat|sun)(day)?\b|\btoday\b|\btomorrow\b|\btonight\b/i;
  const TIME_RE = /\b\d{1,2}(:\d{2})?\s?(am|pm)\b|\b\d{1,2}:\d{2}\b/i;
  function classify(t) {
    const s = t.toLowerCase();
    if (/\b(appt|appointment|dentist|doctor|gp|meeting|interview|class|session|therapy|flight|train)\b/.test(s) || (DAY_RE.test(s) && TIME_RE.test(s))) return 'appt';
    if (/\b(reply|respond|text|message|msg|dm|email|call|ring|ping|get back to|answer)\b/.test(s)) return 'message';
    if (/\b(worried|worry|anxious|scared|what if|afraid|stress|dread)\b/.test(s)) return 'worry';
    if (/^(idea|what about|could|maybe build)|\bidea\b|\bwhat if we\b/.test(s)) return 'idea';
    if (/\b(someday|one day|eventually|would be nice|at some point)\b/.test(s)) return 'someday';
    return 'task';
  }

  // ── seed ───────────────────────────────────────────────────────────
  function seed() {
    return {
      dump: [],
      piggy: [
        { id: uid(), cue: 'hungry',   action: 'check in with a friend while the food cooks', who: 'a friend', link: '', why: 'eating is already a pause — pair it with connection', fired: 0 },
        { id: uid(), cue: 'kettle',   action: 'do 10 squats or stretch while it boils', who: '', link: '', why: 'dead time → body time', fired: 0 },
        { id: uid(), cue: 'bathroom', action: 'refill water on the way back', who: '', link: '', why: 'already walking past the tap', fired: 0 },
        { id: uid(), cue: 'laptop',   action: 'read the top 3 of my brain dump before anything else', who: '', link: '', why: 'catch the thread before the internet does', fired: 0 },
        { id: uid(), cue: 'finished', action: 'run the Shutdown ritual', who: '', link: '', why: 'close the tab in my head, not just the screen', fired: 0 },
        { id: uid(), cue: 'anxious',  action: 'brain-dump for 2 minutes, no editing', who: '', link: '', why: 'loops spin less once they are written down', fired: 0 },
      ],
      rituals: [
        { id: uid(), name: 'Launch sequence', anchor: 'after first coffee', runs: 0, steps: [
          { text: 'Water + meds', mins: 2 }, { text: 'Open brain dump, pick ONE thing', mins: 3 },
          { text: 'Prime it (Prime page)', mins: 3 }, { text: 'Two-minute start on that one thing', mins: 2 } ] },
        { id: uid(), name: 'Shutdown', anchor: 'end of a work block', runs: 0, steps: [
          { text: 'Dump every open thread', mins: 3 }, { text: 'Write the very next step for tomorrow', mins: 2 },
          { text: 'Check Inbox for appointments', mins: 1 }, { text: 'Close every tab', mins: 1 }, { text: 'Stand up, stretch, leave the room', mins: 1 } ] },
        { id: uid(), name: 'Reset when stuck', anchor: 'stuck cue', runs: 0, steps: [
          { text: 'Stand up. Shake out hands.', mins: 1 }, { text: 'Cold water on face or drink', mins: 1 },
          { text: 'Say the task out loud in one sentence', mins: 1 }, { text: 'Make it 10x smaller', mins: 2 } ] },
      ],
      fuel: ['You have shipped things before. They started as a mess too.', 'Future-you wakes up with this already done.'],
      gaps: [
        { id: uid(), label: 'Sample — people to thank', size: 4, members: [
          { id: uid(), text: 'Jonathan', done: true }, { id: uid(), text: 'mum', done: true }, { id: uid(), text: 'the guy at the hardware store', done: false } ] },
      ],
      appts: [],
      msgs: [],
      primeLog: [],
      stats: { cuesFired: 0, ritualSteps: 0, ritualsRun: 0, primed: 0, starts: 0, dumped: 0, replied: 0 },
      settings: {
        url: 'http://127.0.0.1:7820', token: 'adhd-local-token', sync: false, push: false, forward: false,
        baitMode: 'mix', msgFilter: 'open', dumpFilter: 'all',
        sinkId: '', micId: '', camId: '', speakAlerts: false,
        roomUrl: 'https://meet.jit.si/', roomName: '',
        hrBaseline: 70, hrDelta: 25, hrNudge: false,
      },
    };
  }

  // ── store ──────────────────────────────────────────────────────────
  let S;
  function load() {
    let d = null;
    try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    const base = seed();
    if (!d) d = base;
    for (const k of Object.keys(base)) if (d[k] === undefined) d[k] = base[k];
    d.stats = { ...base.stats, ...d.stats };
    d.settings = { ...base.settings, ...d.settings };
    S = d;
    return S;
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); }
    catch (e) { toast('Could not save — storage blocked?'); }
  }
  function update(fn, topic, payload) {
    load();
    const r = fn(S);
    save();
    if (topic) emit(topic, payload ?? r ?? null);
    return r;
  }
  const bump = (s, k, n = 1) => { s.stats[k] = (s.stats[k] || 0) + n; };

  // ── event bus ──────────────────────────────────────────────────────
  // Same-origin tabs share one BroadcastChannel. Each envelope is
  // { topic, payload, ts, tab }. Local subscribers fire synchronously.
  const subs = [];
  let chan = null;
  try { chan = new BroadcastChannel('adhd-toolbox'); chan.onmessage = e => deliver(e.data, true); } catch (e) {}

  function on(pattern, fn) { subs.push({ pattern, fn }); return () => subs.splice(subs.findIndex(s => s.fn === fn), 1); }
  function matches(p, t) { return p === '*' || p === t || (p.endsWith('.*') && t.startsWith(p.slice(0, -1))); }
  function deliver(env, remote) {
    if (!env || !env.topic) return;
    if (remote) load(); // another tab changed things — pick up its state first
    for (const s of subs.slice()) if (matches(s.pattern, env.topic)) {
      try { s.fn(env.payload, env); } catch (e) { console.error('[bus]', env.topic, e); }
    }
  }
  function emit(topic, payload = null) {
    const env = { topic, payload, ts: now(), tab: TAB, page: PAGE_ID };
    try {
      const log = JSON.parse(localStorage.getItem(BUS_LOG_KEY) || '[]');
      log.unshift({ topic, ts: env.ts, page: PAGE_ID, p: summarize(payload) });
      localStorage.setItem(BUS_LOG_KEY, JSON.stringify(log.slice(0, 120)));
    } catch (e) {}
    try { chan && chan.postMessage(env); } catch (e) {}
    deliver(env, false);
    if (S && S.settings.forward && kernel.online && !topic.startsWith('kernel.')) {
      kernel.req('POST', '/event', { type: 'toolbox_event', src: 'toolbox', topic, payload }).catch(() => {});
    }
    return env;
  }
  function summarize(p) {
    if (p == null) return '';
    if (typeof p !== 'object') return String(p).slice(0, 60);
    return Object.entries(p).slice(0, 3).map(([k, v]) => `${k}=${typeof v === 'object' ? '…' : String(v).slice(0, 24)}`).join(' ');
  }
  const busLog = () => { try { return JSON.parse(localStorage.getItem(BUS_LOG_KEY) || '[]'); } catch (e) { return []; } };

  // ── leader tab (only one tab polls the kernel) ─────────────────────
  function heartbeat() {
    let cur = null; try { cur = JSON.parse(localStorage.getItem(LEADER_KEY)); } catch (e) {}
    if (!cur || cur.tab === TAB || now() - cur.ts > 25e3) {
      try { localStorage.setItem(LEADER_KEY, JSON.stringify({ tab: TAB, ts: now() })); } catch (e) {}
      return true;
    }
    return false;
  }
  const isLeader = () => { try { return JSON.parse(localStorage.getItem(LEADER_KEY)).tab === TAB; } catch (e) { return true; } };
  window.addEventListener('beforeunload', () => { if (isLeader()) try { localStorage.removeItem(LEADER_KEY); } catch (e) {} });

  // ── kernel client ──────────────────────────────────────────────────
  const kernel = {
    online: false,
    async req(method, path, body) {
      const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 4000);
      try {
        const r = await fetch(S.settings.url.replace(/\/$/, '') + path, {
          method, signal: ctrl.signal,
          headers: { 'Content-Type': 'application/json', 'X-Auth-Token': S.settings.token },
          body: body ? JSON.stringify(body) : undefined,
        });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return await r.json();
      } finally { clearTimeout(t); }
    },
    async pull(manual) {
      if (!S.settings.sync && !manual) return;
      try {
        const [loops, commits] = await Promise.all([kernel.req('GET', '/loops'), kernel.req('GET', '/commitments')]);
        let added = 0;
        update(s => {
          const knownM = new Set(s.msgs.map(m => m.kernelId).filter(Boolean));
          for (const l of loops) {
            // Only listener-sourced loops (DMs, SMS) become messages.
            if (!l.source || l.source === 'manual' || l.source === 'toolbox' || knownM.has(l.id)) continue;
            const meta = l.meta || {};
            s.msgs.unshift({ id: uid(), kernelId: l.id, from: meta.from || meta.author || meta.sender || meta.number || '—',
              platform: String(l.source).replace(/^(dm_|bridge_)/, ''), number: meta.number || '',
              text: l.text, url: meta.url || '', ts: l.created_at || now(), status: l.status === 'open' ? 'open' : 'replied', source: 'listener' });
            added++;
          }
          const knownA = new Set(s.appts.map(a => a.kernelId).filter(Boolean));
          for (const c of commits) {
            if (knownA.has(c.id)) continue;
            // The kernel's _alerted only means it logged to its console — the toolbox owns the real alert.
            s.appts.push({ id: uid(), kernelId: c.id, title: c.title, when: c.when, loc: c.location || '', lead: c.reminder_lead_minutes || 30,
              alerted: c.when < now() - 5 * 60e3, source: c.source === 'ai_captured' ? 'listener' : 'kernel' });
            added++;
          }
        });
        if (added) emit('kernel.pulled', { added });
        setKernel(true);
        if (added) toast(`${added} new from the listener`); else if (manual) toast('Up to date');
      } catch (e) {
        setKernel(false);
        if (manual) toast('Kernel not reachable — is it running?');
      }
    },
  };
  function setKernel(on) {
    const changed = kernel.online !== on;
    kernel.online = on;
    paintKernel();
    if (changed) emit('kernel.status', { online: on });
  }
  function paintKernel() {
    const d = $('kdot'), m = $('kmsg'); if (!d) return;
    d.className = 'dot ' + (kernel.online ? 'on' : S.settings.sync ? 'off' : '');
    m.textContent = kernel.online ? 'listener live' : S.settings.sync ? 'listener offline' : 'listener off';
  }
  on('kernel.status', p => { kernel.online = !!(p && p.online); paintKernel(); });

  // ── audio out (Bluetooth-aware) ────────────────────────────────────
  // Everything audible goes AudioContext → MediaStreamDestination → <audio>,
  // and the <audio> element is pointed at the chosen output with setSinkId.
  // Paired Bluetooth headphones/earbuds show up as an output device once the
  // OS has connected them — the browser can't pair them itself.
  const audio = {
    ctx: null, dest: null, el: null, noiseNode: null, noiseGain: null,
    supportsSink: typeof HTMLMediaElement !== 'undefined' && 'setSinkId' in HTMLMediaElement.prototype,
    async ensure() {
      if (!audio.ctx) {
        audio.ctx = new (window.AudioContext || window.webkitAudioContext)();
        audio.dest = audio.ctx.createMediaStreamDestination();
        audio.el = new Audio(); audio.el.srcObject = audio.dest.stream; audio.el.autoplay = true;
        await audio.setSink(S.settings.sinkId, true);
      }
      if (audio.ctx.state === 'suspended') await audio.ctx.resume().catch(() => {});
      audio.el.play().catch(() => {});
      return audio.ctx;
    },
    async setSink(id, quiet) {
      if (!audio.el || !audio.supportsSink) return false;
      try { await audio.el.setSinkId(id || ''); return true; }
      catch (e) { if (!quiet) toast('Could not switch output: ' + e.message); return false; }
    },
    async chime(freq = 660, delay = 0) {
      try {
        const ctx = await audio.ensure();
        const t0 = ctx.currentTime + delay;
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.value = freq; o.connect(g); g.connect(audio.dest);
        g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.25, t0 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.9); o.start(t0); o.stop(t0 + 1);
      } catch (e) {}
    },
    // Generated focus noise: 'white' | 'pink' | 'brown'
    async noise(kind, vol = 0.3) {
      audio.stopNoise();
      const ctx = await audio.ensure();
      const len = ctx.sampleRate * 4, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, last = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        if (kind === 'brown') { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
        else if (kind === 'pink') { b0 = 0.99765 * b0 + w * 0.099046; b1 = 0.963 * b1 + w * 0.2965164; b2 = 0.57 * b2 + w * 1.0526913; d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.11; }
        else d[i] = w * 0.5;
      }
      const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
      const g = ctx.createGain(); g.gain.value = vol;
      src.connect(g); g.connect(audio.dest); src.start();
      audio.noiseNode = src; audio.noiseGain = g;
    },
    setNoiseVol(v) { if (audio.noiseGain) audio.noiseGain.gain.value = v; },
    stopNoise() { try { audio.noiseNode && audio.noiseNode.stop(); } catch (e) {} audio.noiseNode = null; audio.noiseGain = null; },
  };
  // Output picked on Devices applies in every open tab.
  on('devices.output', p => { if (audio.el) audio.setSink(p && p.sinkId, true); });
  // Heart-rate nudge from Devices: one quiet offer on whatever page is open, nothing logged.
  on('body.nudge', p => { if (PAGE_ID !== 'now') toast(`Pulse is up${p && p.bpm ? ' (' + p.bpm + ')' : ''} — your Restless links are on Now, if you want them`); });
  // Browsers only allow audio after a gesture — unlock on the first one.
  ['pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, () => { if (audio.ctx) audio.ctx.resume(); }, { once: true }));

  function say(text) {
    try { if (!('speechSynthesis' in window)) return; const u = new SpeechSynthesisUtterance(text); u.rate = 1; speechSynthesis.speak(u); } catch (e) {}
  }

  // ── time helpers ───────────────────────────────────────────────────
  function fmtWhen(ts) {
    const d = new Date(ts), t = new Date();
    const tmr = new Date(t); tmr.setDate(t.getDate() + 1);
    const day = d.toDateString() === t.toDateString() ? 'Today' : d.toDateString() === tmr.toDateString() ? 'Tomorrow'
      : d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
    return `${day} ${d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}`;
  }
  function relTime(ts) {
    const m = Math.round((ts - now()) / 60000);
    if (m === 0) return 'just now';
    if (Math.abs(m) < 60) return m >= 0 ? `in ${m} min` : `${-m} min ago`;
    const h = Math.round(m / 60);
    if (Math.abs(h) < 48) return h >= 0 ? `in ${h} hr` : `${-h} hr ago`;
    const d = Math.round(h / 24); return d >= 0 ? `in ${d} days` : `${-d} days ago`;
  }
  const fmtSec = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  const safeLink = l => /^(https?:|sms:|tel:|mailto:|discord:)/i.test(l) ? l : 'https://' + String(l).replace(/^\/+/, '');
  const smsLink = (number, body) => {
    const n = String(number || '').replace(/[^\d+]/g, '');
    // iOS wants "&body", everyone else "?body"; "?" is the RFC 5724 form and what Windows Phone Link reads.
    return `sms:${n}${body ? '?body=' + encodeURIComponent(body) : ''}`;
  };

  // ── toast ──────────────────────────────────────────────────────────
  function toast(msg) {
    const t = $('toast'); if (!t) return;
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2600);
  }

  // ── dump (shared by Now + Brain dump pages) ────────────────────────
  function addDump(lines) {
    const items = lines.map(l => l.replace(/^[-*•\d.)\s]+/, '').trim()).filter(Boolean)
      .map(text => ({ id: uid(), text, ts: now(), bucket: classify(text), done: false }));
    if (!items.length) return [];
    update(s => { s.dump.unshift(...items); bump(s, 'dumped', items.length); }, 'dump.added', { count: items.length, buckets: items.map(i => i.bucket) });
    if (S.settings.push && kernel.online) items.forEach(i => kernel.req('POST', '/loops', { text: i.text }).catch(() => {}));
    return items;
  }

  // ── appointment alerts (the one place the toolbox nags) ────────────
  function checkAlerts() {
    let due = null;
    update(s => {
      const t = now();
      due = s.appts.find(a => !a.alerted && a.when >= t - 5 * 60e3 && a.when - a.lead * 60e3 <= t) || null;
      if (due) due.alerted = true;
    });
    if (due) { emit('appt.alert', due); audio.chime(660); audio.chime(880, 0.6); if (S.settings.speakAlerts) say(`${due.title}, ${relTime(due.when)}`); }
  }
  on('appt.alert', a => {
    const box = $('ov-alert-box'); if (!box || !a) return;
    box.innerHTML = `
      <div class="ov-kicker" style="color:var(--neon4)">${icon('bell')} appointment · ${relTime(a.when)}</div>
      <div class="ov-step">${esc(a.title)}</div>
      <div class="ov-timer" style="color:var(--neon4);font-size:clamp(1.6rem,6vw,2.6rem)">${fmtWhen(a.when)}</div>
      <div class="ov-next">${a.loc ? icon('pin') + ' ' + esc(a.loc) : ''}</div>
      <div class="ov-actions">
        <button class="btn o" onclick="TB.dismissAlert()">${icon('check')} Got it</button>
        <button class="btn ghost" onclick="TB.snoozeAlert(${js(a.id)})">Remind me in 10 min</button>
      </div>`;
    $('ov-alert').classList.add('show');
    try { if ('Notification' in window && Notification.permission === 'granted' && isLeader()) new Notification(a.title, { body: fmtWhen(a.when) + (a.loc ? ' · ' + a.loc : ''), requireInteraction: true, tag: a.id }); } catch (e) {}
  });
  on('appt.dismissed', () => { const o = $('ov-alert'); o && o.classList.remove('show'); });
  function dismissAlert() { emit('appt.dismissed'); }
  function snoozeAlert(id) {
    update(s => { const a = s.appts.find(x => x.id === id); if (a) { a.alerted = false; a.lead = Math.max(1, Math.round((a.when - now()) / 60e3) - 10); } }, 'appt.snoozed', { id });
    emit('appt.dismissed');
  }

  // ── shell ──────────────────────────────────────────────────────────
  const PAGES = [
    { id: 'now',      href: 'index.html',     icon: 'compass',   t: 'Now' },
    { id: 'dump',     href: 'dump.html',      icon: 'tray',      t: 'Brain dump', badge: s => s.dump.filter(x => !x.done).length },
    { id: 'piggy',    href: 'piggyback.html', icon: 'link',      t: 'Piggyback' },
    { id: 'rituals',  href: 'rituals.html',   icon: 'repeat',    t: 'Rituals' },
    { id: 'prime',    href: 'prime.html',     icon: 'flame',     t: 'Prime' },
    { id: 'gaps',     href: 'gaps.html',      icon: 'grid',      t: 'Gaps' },
    { id: 'inbox',    href: 'inbox.html',     icon: 'mail',      t: 'Inbox', badge: s => s.msgs.filter(x => x.status === 'open').length },
    { id: 'devices',  href: 'devices.html',   icon: 'bluetooth', t: 'Devices' },
    { id: 'settings', href: 'settings.html',  icon: 'sliders',   t: 'Settings' },
  ];
  let PAGE_ID = 'unknown';

  function paintBadges() {
    for (const p of PAGES) if (p.badge) { const el = $('n-' + p.id); if (el) { const n = p.badge(S); el.textContent = n || ''; } }
  }

  function mount(pageId, page = {}) {
    PAGE_ID = pageId;
    load(); save();
    document.body.insertAdjacentHTML('afterbegin', TB_ICONS.sprite + `
      <header>
        <div>
          <div class="logo">ADHD Toolbox<span class="accent">.</span></div>
          <div class="sub">Rituals · Piggybacking · Priming · Gaps · Dump · Inbox · Devices</div>
        </div>
        <div class="hdr-r">
          <span class="chip" id="clock">--:--</span>
          <a class="chip" href="settings.html" title="Open Loops kernel / listener" style="text-decoration:none"><span class="dot" id="kdot"></span><span id="kmsg">listener off</span></a>
        </div>
      </header>
      <nav>${PAGES.map(p => `<a class="tab ${p.id === pageId ? 'active' : ''}" href="${p.href}">${icon(p.icon)}${p.t}${p.badge ? `<span class="n" id="n-${p.id}"></span>` : ''}</a>`).join('')}</nav>`);
    document.body.insertAdjacentHTML('beforeend', `
      <div class="overlay" id="ov-alert"><div class="ov-box alert" id="ov-alert-box"></div></div>
      <div id="toast"></div>`);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('ov-alert').classList.contains('show')) dismissAlert(); });
    // Static markup declares icons as data-i="name"; dynamic markup calls TB.icon() directly.
    document.querySelectorAll('[data-i]').forEach(el => el.insertAdjacentHTML('afterbegin', icon(el.dataset.i)));

    const tick = () => { $('clock').textContent = new Date().toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }); };
    tick(); setInterval(tick, 15e3);

    // Re-render this page whenever something it cares about happens on the bus — in this tab or any other.
    const watch = page.watch || ['*'];
    let raf = 0;
    const rerender = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { paintBadges(); page.render && page.render(); }); };
    watch.forEach(w => on(w, rerender));
    on('*', () => paintBadges());
    window.addEventListener('storage', e => { if (e.key === KEY) { load(); rerender(); } });

    paintBadges(); paintKernel();
    page.render && page.render();

    // Background duties: one leader tab polls the kernel; every tab checks alerts
    // (update() re-reads state first and marks alerted, so only one tab fires it).
    heartbeat(); setInterval(heartbeat, 10e3);
    setTimeout(checkAlerts, 500 + Math.random() * 1500); setInterval(checkAlerts, 20e3 + Math.random() * 2e3);
    // Non-leader tabs still need to know the kernel is up (for bus mirroring, pushes, discharges).
    if (S.settings.sync) kernel.req('GET', '/health').then(() => setKernel(true), () => setKernel(false));
    const poll = () => { if (isLeader()) kernel.pull(); };
    setTimeout(poll, 800); setInterval(poll, 30e3);

    emit('page.opened', { page: pageId });
  }

  window.TB = {
    get S() { return S; }, load, save, update, bump, seed,
    on, emit, busLog, TAB,
    kernel, setKernel, audio, say, toast, mount, PAGES,
    uid, now, esc, js, pick, $, icon,
    CUES, cueById, BUCKETS, classify, addDump,
    fmtWhen, relTime, fmtSec, safeLink, smsLink,
    checkAlerts, dismissAlert, snoozeAlert,
  };
})();
