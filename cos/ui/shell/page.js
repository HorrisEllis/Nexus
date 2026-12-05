/**
 * cos/ui/shell/page.js — the frame, the tree, the router, and the bus (MOD-MG-UI-SHELL). MG18, 0.60.337.
 * Map: docs/2026-10-24-cos-manager-phasemap.spec MG18_the_supervisor_screen, MG_D12, MG_D16.
 * James, 2026-10-31: "okay. lets build cos ui. floating, above the event bus. all of the phases, build it."
 *
 * The shell holds the one event stream (GET /api/cos/events) and relays to each page only what that page declares it listens to; a page's
 * emit is honoured only if the contract declares it (GATE-MGUI-SHELL-001: pages from the contract only). Each page runs in its own frame, so
 * one page failing leaves the others. While the stream is down the shell says so and reads /api/cos/systems every 5 s instead (said, never
 * silent); the pages still hear cos.system.state.
 */
(function () {
  'use strict';
  const { h, icon, esc } = COS;
  const $ = (id) => document.getElementById(id);
  const stage = $('stage');
  const S = { contract: null, systems: [], frames: new Map(), listens: new Map(), current: null, es: null, poll: null, events: 0, proposals: 0, last: new Map() };
  const ICON = { overview: 'grid', ledger: 'list', console: 'terminal',   /* SC11 */ proposals: 'inbox', automation: 'pulse', resources: 'cpu',   /* CP6a, expanded 2026-11-05 */ updates: 'download', settings: 'gear',   /* SC7 2026-11-08: Settings, in the rail's foot */ planned: 'compass',   /* SC7: the gear is Updates' (his "With a gear"); Automation takes pulse */ cockpit: 'layers' };
  const THEMES = ['nexus', 'midnight', 'graphite'];

  // ── fetch for the shell's own reads (declared in the contract as the "shell" page) ──
  const get = async (p) => { const r = await fetch(p, { cache: 'no-store' }); const j = await r.json().catch(() => ({})); if (!r.ok || j.ok === false) { const e = new Error(j.error || r.status); e.down = !!j.down || r.status === 502; throw e; } return j; };

  // ── theme ──
  function setTheme(t) {
    document.documentElement.dataset.theme = t; try { localStorage.setItem('cos.theme', t); } catch (_) {}
    $('theme').innerHTML = `${icon('moon')}<span>${t}</span>`;
    for (const f of S.frames.values()) f.contentWindow && f.contentWindow.postMessage({ type: 'cos.theme', theme: t }, location.origin);
    BUS.lanes(S.systems.map(s => s.name));
  }
  $('theme').onclick = () => setTheme(THEMES[(THEMES.indexOf(document.documentElement.dataset.theme) + 1) % THEMES.length]);

  // ── the rail ──
  function renderNav() {
    const pages = S.contract.pages.filter(p => p.built);
    const link = (p) => h('a', { href: p.route, 'data-page': p.id, html: `${icon(ICON[p.id] || 'spark')}<span>${esc(p.title)}</span>${p.id === 'proposals' ? '<span class="badge" hidden></span>' : ''}` });
    $('nav-main').replaceChildren(...pages.filter(p => p.nav === 'main').map(link));
    $('nav-foot').replaceChildren(...pages.filter(p => p.nav === 'foot').map(link));
    renderSystems(); markCurrent();
  }
  function renderSystems() {
    // the models count as one system, the model server (his, 2026-11-26: "these are not systems. inference/model server is")
    // 2026-12-04 (his: "12 systems but says 14..."): counted by system, as the rows are: a system's processes (inference's Copilot, ollama-bridge
    // and models; RAID's idearium) count once, up when any of them is
    { const sysOf = (s) => s.system || s.name, names = [...new Set(S.systems.map(sysOf))], n = names.length,
        up = names.filter((nm) => S.systems.some((s) => sysOf(s) === nm && s.state === 'up')).length;
      $('sys-count').textContent = n ? `${up}/${n}` : ''; }
    const row = (s, label, cls) => h('a', { href: `#/c/${encodeURIComponent(s.name)}`, 'data-sys': s.name, class: cls || '', title: `${s.name} — ${COS.stateLabel(s.state)}` },
      h('span', { class: 'dot', 'data-s': s.state }), h('span', {}, label || s.name), s.port ? h('span', { class: 'port' }, `:${s.port}`) : null);
    // 2026-11-25 (his: "the three models ... need to be under one system. the model server."): processes a system declares beyond its own name
    // (the model server's engines, system "inference") are one row, opened to show them; every other system is a row of its own, as before
    // 2026-12-04 (his: "inference is the name." · "this is a ui, i should be able to do this my self"): a row is named by its system, never by a
    // name written here (was GROUP { inference: 'model server' })
    const groups = new Map(), out = [];
    const per = {}; for (const s of S.systems) if (s.system && s.system !== s.name) per[s.system] = (per[s.system] || 0) + 1;   // one process alone stays a row (ollama-bridge)
    for (const s of S.systems) { const g = s.system && s.system !== s.name && per[s.system] > 1 ? s.system : null; if (g) { if (!groups.has(g)) { groups.set(g, []); out.push({ group: g }); } groups.get(g).push(s); } else out.push(s); }
    let open = {}; try { open = JSON.parse(localStorage.getItem('cos.navGroups') || '{}'); } catch (_) {}
    const best = (xs) => (['up', 'degraded', 'starting', 'idle', 'stopping', 'declared', 'stopped', 'circuit-open'].find(st => xs.some(x => x.state === st))) || (xs[0] && xs[0].state);
    const short = (n) => String(n).replace(/^model-/, '').replace(/^(huihui-ai-|hf-co-[a-z0-9]+-)/, '');
    // 2026-11-26 (his: "the model server needs to be the system in the side panel. not a drop down. like don't show me the models as systems.
    // the model server needs to be compartmentalized"): a system's own processes are inside its compartment, never rows of their own: one row,
    // its state the best of them, opening the system itself
    $('nav-systems').replaceChildren(...out.map(x => {
      if (!x.group) return row(x, x.system && x.system !== x.name ? x.system : null);   // RAID's one process (idearium) shows as raid
      const xs = groups.get(x.group), label = x.group;
      return h('a', { href: `#/c/${encodeURIComponent(x.group)}`, 'data-sys': x.group, title: `${label} — ${xs.filter(s => s.state === 'up').length} of ${xs.length} process(es) up, inside its compartment` },
        h('span', { class: 'dot', 'data-s': best(xs) }), h('span', {}, label), h('span', { class: 'port' }, `${xs.filter(s => s.state === 'up').length}/${xs.length}`));
    }));
    markCurrent();
  }
  function badge() { const b = document.querySelector('[data-page="proposals"] .badge'); if (b) { b.hidden = !S.proposals; b.textContent = S.proposals; } }
  function markCurrent() {
    const r = S.current || {};
    document.querySelectorAll('.nav a').forEach(a => a.removeAttribute('aria-current'));
    const sel = r.page && r.page.id === 'cockpit' ? `[data-sys="${CSS.escape(r.system || '')}"]` : r.page ? `[data-page="${r.page.id}"]` : null;
    const a = sel && document.querySelector(`.nav a${sel}`); if (a) a.setAttribute('aria-current', 'page');
  }

  // ── the router: every page from the contract, each in its own frame ──
  function resolve(hash) {
    const parts = (hash || '#/overview').replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
    if (!parts.length) return resolve('#/overview');
    if (parts[0] === 'c') return { page: S.contract.pages.find(p => p.id === 'cockpit'), system: parts[1], tab: parts[2] || 'overview', key: `cockpit:${parts[1]}` };
    // 2026-12-05 — a page merged into another (his "the three of these need to be merged": Resources into Overview) opens where it went
    const page0 = S.contract.pages.find(p => p.route === `#/${parts[0]}`);
    if (page0 && page0.mergedInto) return resolve(`#/${page0.mergedInto}`);
    const page = S.contract.pages.find(p => p.route === `#/${parts[0]}` && p.built);
    return page ? { page, key: page.id } : { missing: parts.join('/') };
  }
  function route() {
    if (!S.contract) return;
    const r = resolve(location.hash); S.current = r; markCurrent();
    stage.querySelectorAll('.say').forEach(e => e.remove());
    if (r.missing) { for (const f of S.frames.values()) f.classList.remove('on'); $('crumb-eyebrow').textContent = 'COS'; $('crumb-title').textContent = 'No such page';
      const box = h('div'); stage.append(box); COS.say(box, { glyph: 'compass', title: 'No such page', text: `Nothing in the manager's contract answers <code>#/${esc(r.missing)}</code>.` }); return; }
    // 2026-12-05 (his: "okay get inference a real fucking system so i can use it"): a system of several processes (inference, raid) is known by
    // its processes' system, not only by a process of its own name; its cockpit lists them (0.60.720)
    if (r.page.id === 'cockpit' && !S.systems.some(s => s.name === r.system || s.system === r.system)) {
      for (const f of S.frames.values()) f.classList.remove('on'); $('crumb-eyebrow').textContent = 'System'; $('crumb-title').textContent = r.system || '—';
      const box = h('div'); stage.append(box); COS.say(box, { glyph: 'layers', title: `No system "${esc(r.system)}" is declared`, text: 'A system appears here when its declaration names a process (runtime.process).' }); return;
    }
    $('crumb-eyebrow').textContent = r.page.id === 'cockpit' ? 'System' : r.page.nav === 'foot' ? 'COS' : 'Compartment OS';
    $('crumb-title').textContent = r.page.id === 'cockpit' ? r.system : r.page.title;
    document.title = `${r.page.id === 'cockpit' ? r.system : r.page.title} · COS`;
    let f = S.frames.get(r.key);
    if (!f) {
      const qs = r.page.id === 'cockpit' ? `?system=${encodeURIComponent(r.system)}&tab=${encodeURIComponent(r.tab)}` : '';
      f = h('iframe', { src: `../${r.page.path}index.html${qs}`, title: r.page.title, 'data-page': r.page.id });
      f.addEventListener('load', () => f.contentWindow.postMessage({ type: 'cos.theme', theme: document.documentElement.dataset.theme }, location.origin));
      stage.append(f); S.frames.set(r.key, f);
      if (S.frames.size > 8) { const [k, old] = S.frames.entries().next().value; if (old !== f) { old.remove(); S.frames.delete(k); } }
    } else if (r.page.id === 'cockpit') f.contentWindow.postMessage({ type: 'cos.event', event: 'cos.ui.tab', data: { tab: r.tab } }, location.origin);
    for (const x of S.frames.values()) x.classList.toggle('on', x === f);
  }
  addEventListener('hashchange', route);

  // ── the bus: one stream, relayed by declaration ──
  function relay(event, data) {
    for (const [win, listens] of S.listens) { if (!win || win.closed) { S.listens.delete(win); continue; } if (listens.has(event)) win.postMessage({ type: 'cos.event', event, data }, location.origin); }
  }
  // the list as COS holds it now: a system added appears, one removed goes (asked when the stream names a stranger, or reconnects)
  let _refreshing = null;
  function refreshSystems() {
    if (_refreshing) return _refreshing;
    _refreshing = get('/api/cos/systems').then((j) => { S.systems = j.systems; BUS.lanes(S.systems.map(s => s.name)); renderSystems(); })
      .catch(() => {}).finally(() => { _refreshing = null; });
    return _refreshing;
  }
  function onState({ name, state, pid }) {
    // 2026-12-04 (his: "those need to be automatically detected. when adding or removing a system"): a name the shell does not hold is a system
    // added since it loaded; it reads the list again, once, instead of dropping the news
    const s = S.systems.find(x => x.name === name); if (!s || state === 'gone') { refreshSystems(); return; }
    if (s.state !== state) BUS.flash(name, state);
    Object.assign(s, { state, pid }); renderSystems(); relay('cos.system.state', { name, state, pid });
  }
  function busState(kind, label) {
    const el = $('bus-state'); el.querySelector('.dot').dataset.s = kind; el.querySelector('.label').textContent = label;
    $('bus-count').textContent = S.events ? `${S.events}` : '';
  }
  function connect() {
    if (S.es) S.es.close();
    const es = new EventSource('/api/cos/events'); S.es = es;
    es.addEventListener('cos.hello', (m) => { stopPoll(); busState('up', 'live'); const d = JSON.parse(m.data); refreshSystems().then(() => { for (const s of d.systems) onState(s); }); });
    es.addEventListener('cos.ledger', (m) => { const { entry } = JSON.parse(m.data); S.events++; busState('up', 'live');
      BUS.pulse(entry.system, `${entry.kind}${/^person|^agent/.test(entry.by || '') ? ' by-person' : ''}`); relay('cos.ledger', { entry });
      if (/^proposal-/.test(entry.kind)) refreshProposals(); });
    es.addEventListener('cos.system.state', (m) => onState(JSON.parse(m.data)));
    // 2026-12-04 (his: "the ui is not supposed to be static"): the cockpit's own code changed on disk: this window reloads where it was
    es.addEventListener('cos.ui.changed', () => location.reload());
    es.addEventListener('cos.usage', (m) => { try { const d = JSON.parse(m.data); drawTop(d.usage); relay('cos.usage', d); } catch (_) {} });   // PR6 slice a: no timer
    es.addEventListener('cos.console', (m) => { try { relay('cos.console', JSON.parse(m.data)); } catch (_) {} });   // SC11: the Console tab
    es.addEventListener('cos.notice', (m) => { try { dispatchEvent(new CustomEvent('cos-notice', { detail: JSON.parse(m.data) })); } catch (_) {} });   // SC5: the bell (console.js)
    es.onerror = () => { busState('starting', 'reconnecting — reading every 5 s'); startPoll(); };
  }
  function startPoll() {
    if (S.poll) return;
    S.poll = setInterval(async () => { try { const j = await get('/api/cos/systems'); for (const s of j.systems) onState({ name: s.name, state: s.state, pid: s.pid }); }
      catch (e) { busState('down', 'the manager is not answering'); } }, 5000);
  }
  function stopPoll() { if (S.poll) { clearInterval(S.poll); S.poll = null; } }

  // ── messages from pages ──
  addEventListener('message', (m) => {
    if (m.origin !== location.origin || !m.data) return; const d = m.data;
    if (d.type === 'cos.ready') { S.listens.set(m.source, new Set(d.listens || [])); return; }
    if (d.type === 'cos.key' && (d.key === 'k' || d.key === '`')) { dispatchEvent(new KeyboardEvent('keydown', { key: d.key, ctrlKey: true })); return; }   // SC5: a page's frame passes the shell's keys up
    if (d.type === 'cos.confirm') { confirmAsk(d).then(yes => m.source.postMessage({ type: 'cos.confirmed', id: d.id, yes }, location.origin)); return; }
    if (d.type === 'cos.emit') {
      const page = S.contract.pages.find(p => p.id === d.page);
      if (!page || !(page.emits || []).includes(d.event)) { notice('err', `Refused: page "${d.page}" emitted "${d.event}", which the contract does not declare for it.`); return; }
      if (d.event === 'cos.ui.navigate' && d.data && d.data.to) location.hash = d.data.to.replace(/^#?/, '#');
      else if (d.event === 'cos.ui.notice') notice(d.data.level || 'info', d.data.text || '');
      else relay(d.event, d.data);
    }
  });

  // ── confirm, over everything ──
  function confirmAsk({ title, body, act, danger }) {
    const sc = $('confirm'), dlg = sc.querySelector('.dialog');
    $('confirm-title').textContent = title; $('confirm-body').innerHTML = body || ''; $('confirm-yes').textContent = act || 'Confirm';
    $('confirm-ic').innerHTML = icon(danger ? 'bolt' : 'hand'); dlg.classList.toggle('danger', !!danger); sc.hidden = false; $('confirm-yes').focus();
    return new Promise((res) => {
      const done = (v) => { sc.hidden = true; $('confirm-yes').onclick = $('confirm-no').onclick = sc.onclick = null; removeEventListener('keydown', key); res(v); };
      const key = (e) => { if (e.key === 'Escape') done(false); if (e.key === 'Enter') done(true); };
      $('confirm-yes').onclick = () => done(true); $('confirm-no').onclick = () => done(false); sc.onclick = (e) => { if (e.target === sc) done(false); };
      addEventListener('keydown', key);
    });
  }
  function notice(level, text) {
    const n = h('div', { class: `notice ${level}` }, h('span', { class: 'ic', html: icon(level === 'err' ? 'x' : level === 'ok' ? 'check' : level === 'warn' ? 'bolt' : 'spark') }), h('div', { html: esc(text) }));
    $('notices').append(n); setTimeout(() => { n.classList.add('out'); setTimeout(() => n.remove(), 320); }, level === 'err' ? 9000 : 4500);
  }

  // ── the top bar: the manager, the host ──
  async function refreshTop() {
    try {
      const [hl, us] = await Promise.all([get('/api/cos/health'), get('/api/cos/usage')]);
      $('manager').querySelector('.dot').dataset.s = 'up';
      $('manager-text').textContent = $('manager').title = `manager · pid ${hl.pid} · ${hl.systems} systems`;   // CE7: the title holds the full text when the pill is shortened
      drawTop(us.usage);
    } catch (e) { $('manager').querySelector('.dot').dataset.s = 'down'; $('manager-text').textContent = $('manager').title = 'manager not answering'; }
  }
  function drawTop(usage) {   // PR6 slice a: drawn from each sample COS streams (cos.usage), not from a 5 s timer
    try {
      const host = usage.host, cpu = Math.min(1, host.load1 / host.cpus), used = 1 - host.freeMemPct / 100;
      const mc = $('m-cpu'), mm = $('m-mem');
      mc.querySelector('i').style.width = `${Math.round(cpu * 100)}%`; mc.querySelector('.v').textContent = `${Math.round(cpu * 100)}%`; mc.classList.toggle('hot', cpu > 0.85);
      mm.querySelector('i').style.width = `${Math.round(used * 100)}%`; mm.querySelector('.v').textContent = `${Math.round(used * 100)}%`;
      const fl = mm.querySelector('.floor'); if (host.haltPct != null) { fl.style.display = 'block'; fl.style.left = `${(1 - host.haltPct) * 100}%`; }
      mm.classList.toggle('hot', host.haltPct != null && host.freeMemPct / 100 < host.haltPct * 1.5);
      mm.title = `host memory in use: ${host.totalMB - host.freeMB} of ${host.totalMB} MB · the supervisor halts spawns below ${Math.round((host.haltPct || 0) * 100)}% free`;
    } catch (_) { /* a sample it cannot draw leaves the last one shown */ }
  }
  async function refreshProposals() { try { S.proposals = (await get('/api/cos/proposals?open=1')).proposals.length; badge(); } catch (_) {} }

  // ── go to ──
  let sel = 0;
  function gotoOpen() {
    $('goto').hidden = false; $('goto-q').value = ''; gotoList(); $('goto-q').focus();
  }
  function gotoItems(q) {
    const items = [...S.contract.pages.filter(p => p.built && p.nav !== 'systems').map(p => ({ t: p.title, k: 'page', to: p.route, ic: ICON[p.id] })),
      ...S.systems.map(s => ({ t: s.name, k: COS.stateLabel(s.state), to: `#/c/${encodeURIComponent(s.name)}`, ic: 'layers' }))];
    q = q.trim().toLowerCase(); return q ? items.filter(i => i.t.toLowerCase().includes(q)) : items;
  }
  function gotoList() {
    const items = gotoItems($('goto-q').value); sel = Math.min(sel, Math.max(0, items.length - 1));
    $('goto-list').replaceChildren(...items.map((i, n) => h('a', { href: i.to, class: n === sel ? 'sel' : '', html: `${icon(i.ic)}<span>${esc(i.t)}</span><span class="k">${esc(i.k)}</span>`, onclick: () => { $('goto').hidden = true; } })));
    if (!items.length) $('goto-list').replaceChildren(h('div', { class: 'say', style: 'padding:24px' }, h('p', {}, 'Nothing by that name.')));
  }
  $('goto-open').innerHTML = `<span class="ic">${icon('search')}</span><span>Go to</span><kbd>${/Mac/.test(navigator.platform) ? '⌘' : 'Ctrl '}K</kbd>`;
  $('goto-open').onclick = gotoOpen; $('goto-q').oninput = () => { sel = 0; gotoList(); };
  $('goto').onclick = (e) => { if (e.target === $('goto')) $('goto').hidden = true; };
  addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); $('goto').hidden ? gotoOpen() : ($('goto').hidden = true); return; }
    if ($('goto').hidden) return;
    const items = gotoItems($('goto-q').value);
    if (e.key === 'Escape') $('goto').hidden = true;
    if (e.key === 'ArrowDown') { sel = Math.min(items.length - 1, sel + 1); gotoList(); e.preventDefault(); }
    if (e.key === 'ArrowUp') { sel = Math.max(0, sel - 1); gotoList(); e.preventDefault(); }
    if (e.key === 'Enter' && items[sel]) { location.hash = items[sel].to; $('goto').hidden = true; }
  });

  // ── start ──
  async function start() {
    setTheme((() => { try { return localStorage.getItem('cos.theme'); } catch (_) { return null; } })() || 'nexus');
    try {
      S.contract = (await get('/api/cos/contract')).contract;
      S.systems = (await get('/api/cos/systems')).systems;
    } catch (e) {
      stage.replaceChildren(); const box = h('div'); stage.append(box); COS.down(box, e.message);
      $('manager').querySelector('.dot').dataset.s = 'down'; $('manager-text').textContent = $('manager').title = 'manager not answering'; busState('down', 'no manager');
      setTimeout(start, 3000); return;
    }
    stage.replaceChildren(); S.frames.clear();   // SC7: a page opened while the contract was loading was cleared from the stage but kept here, so it never showed again
    BUS.lanes(S.systems.map(s => s.name)); renderNav(); route(); connect(); refreshTop(); refreshProposals();
    // PR6 slice a: the 5 s refresh is gone; the top is drawn from each cos.usage sample on the stream
  }
  // 2026-11-30 — James: "need a nice quit button underneath the planned" · "have a nice prompt asking if i want to exit cos, or shut it down." ·
  // "Yes, build it". Exit COS closes the window only (the COS window's own call; in a browser, the tab); Shut down is POST /api/cos/shutdown
  // (the command `cos shutdown`): every system stopped, then COS. Nothing acts until he picks.
  (function quitPrompt() {
    const veil = $('quit-veil'), say = $('quit-p'), picks = veil.querySelectorAll('[data-pick]');
    const open = () => { say.textContent = 'Choose how. Nothing is stopped until you pick one.'; picks.forEach((b) => { b.disabled = false; }); veil.hidden = false; };
    const close = () => { veil.hidden = true; };
    $('quit').onclick = open; $('quit-cancel').onclick = close;
    veil.addEventListener('click', (e) => { if (e.target === veil) close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !veil.hidden) close(); });
    picks.forEach((b) => b.onclick = async () => {
      picks.forEach((x) => { x.disabled = true; });
      if (b.dataset.pick === 'exit') {
        if (window.cosStart && window.cosStart.exit) { say.textContent = 'Closing the window. Nexus keeps running.'; await window.cosStart.exit(); return; }
        say.textContent = 'This is a browser tab: close it. Nexus keeps running.'; window.close(); picks.forEach((x) => { x.disabled = false; }); return;
      }
      say.textContent = 'Shutting down: every system stops, then COS…';
      try { const r = await COS.call('POST', '/api/cos/shutdown', { by: 'person' }); say.textContent = `Shutting down: ${r.how || 'every system stops, then COS'}. This window can be closed.`; }
      catch (e) { say.textContent = `It did not shut down: ${e.message}`; picks.forEach((x) => { x.disabled = false; }); }
    });
  })();
  start();
})();
