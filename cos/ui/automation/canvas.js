/* cos/ui/automation/canvas.js — the pipeline canvas in COS's Automation tab (PC4 slice 1, 0.60.536; docs/2026-11-08-pipeline-canvas-phasemap.spec).
   James, 2026-11-14: "okay. thats more like it. and this lives in the cos ui when you click edit pipeline." · "the pipeline runs in the canvas. the
   workshop only edits one gate or step at a time" · "better but the tabs slide out from the side like ideariums ui." · "Vital. The pipeline."
   The look he approved: cos/ui/pipeline-editor/preview-11 and preview-9. Reads and writes only through COS's door, /api/cos/automation/*
   (the engine, cos/automation/routes.js): GET a pipeline and its layers, PUT it, run, pause, continue, cancel, retry from a step. The pipeline
   stays one agnostic .pipeline (cos/spec/pipeline.spec addendum e): what is edited here is what Clear Glass's settings and the CLI see.
   UI code in JavaScript: COS's pages are JavaScript today (said, §17.13). */
(function () {
  'use strict';
  const el = (t, a = {}, kids = []) => { const e = document.createElement(t); for (const [k, v] of Object.entries(a)) { if (k === 'text') e.textContent = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (v != null) e.setAttribute(k, v); } for (const c of [].concat(kids)) if (c) e.append(c); return e; };
  const api = async (method, p, body) => { const r = await fetch(p, { method, headers: { 'Content-Type': 'application/json' }, ...(body !== undefined ? { body: JSON.stringify(body) } : {}) }); const j = await r.json().catch(() => ({ ok: false, error: `not JSON (${r.status})` })); if (!r.ok || j.ok === false) throw new Error(j.error || `HTTP ${r.status}`); return j; };
  const A = (p) => '/api/cos/automation' + p;
  const secs = (ms) => ms == null ? '' : ms < 60000 ? (ms / 1000).toFixed(1) + ' s' : Math.floor(ms / 60000) + ' min ' + Math.round(ms % 60000 / 1000) + ' s';
  const W = 176, H = 56, GX = 92, GY = 104, X0 = 300, Y0 = 70;
  const C = { root: null, p: null, layers: [], run: null, sel: null, dirty: false, tab: null, poll: null, hooks: {} };

  function build() {
    if (C.root) return;
    C.root = el('div', { class: 'pc', id: 'pc', role: 'dialog', 'aria-label': 'pipeline canvas' });
    C.top = el('div', { class: 'pc-top' }, [el('button', { class: 'pc-btn', 'data-act': 'map', onclick: () => openMap(C.hooks), text: '◂ Map', title: 'every pipeline, in flight' }), el('b', { text: 'PIPELINE' }), C.name = el('span', { class: 'nm' }),
      el('button', { class: 'pc-btn', 'data-act': 'add', onclick: addStep, text: '＋ Add' }), el('span', { class: 'pc-sp' }),
      C.saveBtn = el('button', { class: 'pc-btn save', 'data-act': 'save', onclick: save, text: 'Save', disabled: '' }),
      el('button', { class: 'pc-btn', 'data-act': 'close', onclick: close, text: '✕ Close' })]);
    C.field = el('div', { class: 'pc-field' });
    C.rail = el('nav', { class: 'pc-rail' }, ['OUTPUTS', 'EDIT', 'RUNS'].map(t => el('span', { class: 'pc-vt', 'data-tab': t, onclick: () => tab(C.tab === t ? null : t), text: t })));
    C.drawer = el('aside', { class: 'pc-drawer' }, [el('div', { class: 'pc-dh' }, [C.dt = el('b'), C.ds = el('small'), el('button', { class: 'x', onclick: () => tab(null), text: '⇥', title: 'slide back' })]), C.db = el('div', { class: 'pc-db' })]);
    C.hint = el('div', { class: 'pc-hint', text: 'double-click a step or gate to edit it · the right tabs slide out' });
    C.root.append(C.top, C.field, C.drawer, C.rail, C.hint);
    document.body.append(C.root);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && C.root.classList.contains('open')) { if (C.tab) tab(null); else close(); } });
  }


  // ── the flight map (2026-11-18) — James: "i hate the pipline tab. like it shouldn't be a list, it should be visual in the canvas with each system
  // in the canvas also showing from where to where, like a flight map. like each pipeline, in realtime, to what system, where, and recent ones fade
  // over a span over a couple of days." · "nope. in the canvas." The canvas's own view: every system a place, every run of the last two days a flight
  // along the systems its steps call (nexus://<system>), live ones moving; a flight opens its pipeline on this canvas. Heard on COS's stream, not polled.
  const NS = 'http://www.w3.org/2000/svg';
  const sv = (n, a = {}, p) => { const e = document.createElementNS(NS, n); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); if (p) p.appendChild(e); return e; };
  const COLOR = { done: '#2ee6a6', met: '#2ee6a6', running: '#2ee6a6', failed: '#ff5c7a', cancelled: '#5b6378', paused: '#ffb347', held: '#ffb347', waiting: '#ffb347' };
  const sysOf = (task) => { const u = String((task && task.step && task.step.config && task.step.config.url) || ''); const m = /^nexus:\/\/([a-z0-9-]+)/i.exec(u); return m ? m[1] : null; };
  function place(names) {   // COS at the centre, the others on two rings
    const out = { cos: { x: 500, y: 330 } }; const rest = names.filter(n => n !== 'cos');
    rest.forEach((n, i) => { const ring = i % 2 ? 300 : 210, a = (i / rest.length) * Math.PI * 2 - Math.PI / 2; out[n] = { x: 500 + Math.cos(a) * ring * 1.35, y: 330 + Math.sin(a) * ring * 0.95 }; });
    return out;
  }
  async function openMap(hooks = {}) {
    build(); C.hooks = hooks; C.mode = 'map'; C.p = null; C.run = null; C.sel = null; C.dirty = false; C.tab = null;
    clearInterval(C.poll); clearInterval(C.clock);
    C.name.textContent = 'every pipeline, in flight · the last two days';
    C.root.classList.add('open', 'map'); live(); tab(null); await drawMap();
  }
  let _mapT = null; const mapSoon = () => { clearTimeout(_mapT); _mapT = setTimeout(() => { if (C.mode === 'map' && C.root.classList.contains('open')) drawMap(); }, 400); };
  async function drawMap() {
    let systems = [], pipes = [], runs = [];
    try { systems = ((await api('GET', '/api/cos/systems')).systems || []); } catch (_) {}
    try { pipes = ((await api('GET', A('/pipelines'))).pipelines || []); } catch (_) {}
    try { runs = ((await api('GET', A('/pipeline-runs?limit=120'))).runs || []); } catch (_) {}
    const byP = new Map(pipes.map(p => [p.id, p]));
    const names = ['cos', ...new Set([...systems.map(s => s.name === 'ollama-bridge' ? 'ollama' : s.name), ...pipes.flatMap(p => (p.tasks || []).map(sysOf)).filter(Boolean)])];
    const P = place(names), now = Date.now(), DAY2 = 48 * 3600 * 1000;
    const svg = sv('svg', { viewBox: '0 0 1000 660', class: 'pc-map', role: 'img', 'aria-label': 'every system, every pipeline run of the last two days as a flight between them' });
    const gF = sv('g', {}, svg), gS = sv('g', {}, svg);
    const latest = new Map(); for (const r of runs) { const at = r.startedAt || 0; if (now - at > DAY2 && r.status !== 'running') continue; const k = r.pipelineId; if (!latest.has(k) || (latest.get(k).startedAt || 0) < at) latest.set(k, r); }
    let i = 0;
    for (const r of latest.values()) {
      const p = byP.get(r.pipelineId); const legs = ['cos'];
      for (const t of (p ? p.tasks : [])) { const s = sysOf(t); if (s && legs[legs.length - 1] !== s && P[s]) legs.push(s); }
      if (legs.length < 2) legs.push('cos');
      const age = now - (r.finishedAt || r.startedAt || now), live = r.status === 'running', col = COLOR[r.status] || '#8b93a8';
      const g = sv('g', { class: 'pc-flight', tabindex: 0, role: 'button', 'aria-label': (r.pipelineName || r.pipelineId) + ' — ' + r.status, style: 'cursor:pointer;opacity:' + (live ? 1 : Math.max(0.14, 1 - age / DAY2)) }, gF);
      const title = sv('title', {}, g); title.textContent = (r.pipelineName || r.pipelineId) + ' · ' + r.status + (r.error ? ' · ' + String(r.error).slice(0, 120) : '');
      for (let k = 0; k < legs.length - 1; k++) {
        const A1 = P[legs[k]], B1 = P[legs[k + 1]]; if (!A1 || !B1) continue;
        const mx = (A1.x + B1.x) / 2, my = (A1.y + B1.y) / 2, dx = B1.x - A1.x, dy = B1.y - A1.y, L = Math.hypot(dx, dy) || 1, bend = 30 + (i % 5) * 16;
        const d = 'M' + A1.x + ',' + A1.y + ' Q' + (mx - dy / L * bend) + ',' + (my + dx / L * bend) + ' ' + B1.x + ',' + B1.y;
        sv('path', { d, fill: 'none', stroke: col, 'stroke-width': live ? 3.2 : 2, 'stroke-linecap': 'round', 'stroke-dasharray': /paused|held|waiting/.test(r.status) ? '7 6' : '' }, g);
        if (live) { const dot = sv('circle', { r: 4.5, fill: col }, g); sv('animateMotion', { dur: (2.2 + k * 0.6) + 's', repeatCount: 'indefinite', path: d }, dot); }
      }
      g.addEventListener('click', () => open(r.pipelineId, C.hooks)); g.addEventListener('keydown', (e) => { if (e.key === 'Enter') open(r.pipelineId, C.hooks); });
      i++;
    }
    const stateOf = (n) => { const s = systems.find(x => x.name === n || (n === 'ollama' && x.name === 'ollama-bridge')); return s ? s.state : (n === 'cos' ? 'up' : null); };
    for (const n of names) { const pt = P[n]; if (!pt) continue; const st = stateOf(n);
      const ring = st === 'up' ? '#2ee6a6' : /down|crash|circuit/.test(String(st)) ? '#ff5c7a' : '#3a4258';
      sv('circle', { cx: pt.x, cy: pt.y, r: n === 'cos' ? 28 : 19, fill: '#121828', stroke: ring, 'stroke-width': 2 }, gS);
      const t = sv('text', { x: pt.x, y: pt.y + (n === 'cos' ? 47 : 37), 'text-anchor': 'middle', fill: '#c6cbe0', 'font-size': 13, 'font-family': 'ui-monospace, Consolas, monospace' }, gS); t.textContent = n; }
    const note = el('div', { class: 'pc-mapnote', text: latest.size ? latest.size + ' pipeline(s) in the last two days · click a flight to open it on this canvas' : 'no pipeline ran in the last two days' });
    C.field.replaceChildren(svg, note);
  }
  async function open(id, hooks = {}) {
    build(); C.hooks = hooks; C.mode = 'pipe'; C.root.classList.remove('map'); C.sel = null; C.dirty = false; C.tab = null;
    const d = await api('GET', A('/pipelines/' + encodeURIComponent(id)));
    C.p = JSON.parse(JSON.stringify(d.pipeline)); C.layers = d.layers || [];
    C.root.classList.add('open'); live(); await refreshRun(); draw(); tab(null);
    clearInterval(C.clock); C.clock = setInterval(() => { if (C.run && C.run.status === 'running' && C.root.classList.contains('open') && !C.root.querySelector('.pc-drawer.open [data-f]:focus')) draw(); }, 1000);
    clearInterval(C.poll); C.poll = setInterval(async () => { if (!C.root.classList.contains('open')) return; const was = JSON.stringify(C.run && C.run.tasks); await refreshRun(); if (JSON.stringify(C.run && C.run.tasks) !== was) { draw(); if (C.tab === 'OUTPUTS') tab('OUTPUTS'); } }, 1500);
  }
  // 0.60.537 — James, 2026-11-14: "okay clicking play should show it running in real time". The engine's events on COS's stream
  // (/api/cos/events: automation.pipeline.task, one per step change) light each step as it happens; the 1.5 s read stays as the fallback.
  function live() {
    if (C.es || typeof EventSource === 'undefined') return;
    try { C.es = new EventSource('/api/cos/events'); } catch (_) { return; }
    C.es.addEventListener('open', () => { C.liveOn = true; });
    C.es.addEventListener('error', () => { C.liveOn = false; });
    for (const k of ['automation.pipeline.start', 'automation.pipeline.done']) C.es.addEventListener(k, () => mapSoon());   // the map hears every run start and end
    C.es.addEventListener('automation.pipeline.task', async (ev) => {
      mapSoon();
      let d; try { d = JSON.parse(ev.data); } catch (_) { return; }
      if (!C.p || d.pipelineId !== C.p.id || !C.root.classList.contains('open')) return;
      if (!C.run || C.run.id !== d.runId) { await refreshRun(); draw(); return; }
      const t = C.run.tasks[d.task] || (C.run.tasks[d.task] = {});
      t.status = d.status; if (d.error) t.error = d.error; if (d.gate) t.gate = d.gate; if (d.note) t.note = d.note;
      if (d.status === 'running') t.startedAt = t.startedAt || Date.now();
      if (d.status === 'running' && C.run.status !== 'running') C.run.status = 'running';
      C.lastEvent = Date.now(); draw(); if (C.tab === 'OUTPUTS') { await refreshRun(); tab('OUTPUTS'); }
    });
  }
  function close() { if (C.dirty && !confirm('Close without saving the changes?')) return; C.root.classList.remove('open'); clearInterval(C.poll); if (C.hooks.onClose) C.hooks.onClose(); }
  async function refreshRun() { try { const r = await api('GET', A('/pipeline-runs?pipelineId=' + encodeURIComponent(C.p.id) + '&limit=1')); const last = (r.runs || [])[0]; C.run = last ? (await api('GET', A('/pipeline-runs/' + encodeURIComponent(last.id)))).run : null; } catch (_) { C.run = null; } }

  // the layers the engine gives (a task depends only on earlier layers); recomputed locally after an edit
  function layersOf(tasks) {
    const ids = new Set(tasks.map(t => t.id)), level = {}, seen = new Set();
    const lv = (t, stack = new Set()) => { if (level[t.id] != null) return level[t.id]; if (stack.has(t.id)) return 0; stack.add(t.id);
      const deps = (t.depends_on || []).filter(x => ids.has(x)).map(x => lv(tasks.find(y => y.id === x), stack)); return (level[t.id] = deps.length ? Math.max(...deps) + 1 : 0); };
    tasks.forEach(t => lv(t)); const out = []; for (const t of tasks) { (out[level[t.id]] = out[level[t.id]] || []).push(t.id); seen.add(t.id); } return out.filter(Boolean);
  }
  const pos = {};
  function draw() {
    const tasks = C.p.tasks || []; const L = C.dirty ? layersOf(tasks) : (C.layers.length ? C.layers : layersOf(tasks));
    for (const k in pos) delete pos[k];
    L.forEach((ids, col) => ids.forEach((id, row) => { pos[id] = { x: X0 + col * (W + GX), y: Y0 + row * GY + (col % 2 ? 18 : 0) }; }));
    tasks.filter(t => !pos[t.id]).forEach((t, i) => { pos[t.id] = { x: X0 + L.length * (W + GX), y: Y0 + i * GY }; });
    const maxX = Math.max(900, ...Object.values(pos).map(p => p.x + W + 60)), maxY = Math.max(500, ...Object.values(pos).map(p => p.y + H + 80));
    const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'pc-svg'); svg.setAttribute('width', maxX); svg.setAttribute('height', maxY);
    const st = (id) => (C.run && C.run.tasks && C.run.tasks[id] && C.run.tasks[id].status) || '';
    const kids = [svg];
    for (const t of tasks) {
      const p = pos[t.id];
      for (const dep of t.depends_on || []) { const q = pos[dep]; if (!q) continue;
        const x1 = q.x + W, y1 = q.y + H / 2, x2 = p.x, y2 = p.y + H / 2, mx = (x1 + x2) / 2;
        const path = document.createElementNS(NS, 'path'); path.setAttribute('d', `M${x1} ${y1} C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`); path.setAttribute('fill', 'none'); path.setAttribute('stroke-width', '2');
        const s = st(dep); path.setAttribute('stroke', s === 'done' ? '#00ff88' : s === 'failed' ? '#ff3355' : s === 'running' ? '#00d4ff' : '#2d3f57'); if (!s) path.setAttribute('stroke-dasharray', '5 5'); path.setAttribute('opacity', s === 'done' ? '.7' : '1'); svg.append(path); }
      const r = (C.run && C.run.tasks && C.run.tasks[t.id]) || {};
      kids.push(el('div', { class: 'pc-node' + (C.sel && C.sel.id === t.id && C.sel.kind === 'step' ? ' sel' : ''), 'data-step': t.id, 'data-state': st(t.id), title: r.error || r.note || '',
        onclick: () => select('step', t.id), ondblclick: () => { select('step', t.id); tab('EDIT'); } },
        [el('b', { text: t.label || t.id }), el('small', { text: st(t.id) === 'running' && r.startedAt ? 'running · ' + secs(Date.now() - r.startedAt) : r.ms != null && st(t.id) ? `${st(t.id)} · ${secs(r.ms)}` : kindOf(t) })]));
      if (t.gate) { const gx = p.x + W + 12, gy = p.y + H / 2 - 9, g = r.gate || null;
        kids.push(el('div', { class: 'pc-gate' + (C.sel && C.sel.id === t.id && C.sel.kind === 'gate' ? ' sel' : ''), 'data-gate': t.id, 'data-outcome': g ? g.outcome : '', style: `left:${gx}px;top:${gy}px`, title: g && g.why ? g.why : 'gate',
          onclick: () => select('gate', t.id), ondblclick: () => { select('gate', t.id); tab('EDIT'); } }));
        kids.push(el('div', { class: 'pc-gl', style: `left:${gx - 51}px;top:${gy + 24}px`, text: gateText(t.gate) })); }
      kids[kids.length - (t.gate ? 3 : 1)].style.cssText = `left:${p.x}px;top:${p.y}px`;
    }
    kids.push(runWin());
    C.field.replaceChildren(...kids);
    C.name.textContent = C.p.name || C.p.id; C.saveBtn.toggleAttribute('disabled', !C.dirty);
  }
  const kindOf = (t) => { const s = t.step || {}; const c = s.config || {}; if (s.type === 'api') { const u = String(c.url || ''); const m = u.match(/^nexus:\/\/([^/]+)/); return `${(c.method || 'GET')} · ${m ? m[1] : u.replace(/^https?:\/\//, '').split('/')[0]}`; } return s.type || t.kind || 'step'; };
  const gateText = (g) => g.contains ? `has ${String(g.contains).slice(0, 18)}` : g.type ? g.type : Object.keys(g).join(' ') || 'gate';

  function runWin() {
    const run = C.run, tasks = C.p.tasks || [], done = run ? tasks.filter(t => (run.tasks[t.id] || {}).status === 'done').length : 0;
    const on = run && run.tasks ? tasks.find(t => (run.tasks[t.id] || {}).status === 'running') : null;
    const status = run ? run.status : 'not run';
    const b = (act, text, fn, cls = '') => el('button', { class: 'pc-btn ' + cls, 'data-act': act, onclick: fn, text });
    const h = C.hooks;
    const btns = [];
    if (run && run.status === 'running') btns.push(b('pause', '❚❚ Pause', () => h.ctl && h.ctl(run.id, 'pause').then(tick)), b('stop', '■ Stop', () => h.stop && h.stop(run.id).then(tick)));
    else if (run && run.status === 'paused') btns.push(b('continue', '▶ Continue', () => h.ctl && h.ctl(run.id, 'continue').then(tick), 'go'));
    else { if (run && (run.status === 'failed' || run.status === 'cancelled')) btns.push(b('retry', C.sel && C.sel.kind === 'step' ? '↻ from here' : '↻ Retry', () => h.retry && h.retry(run.id, C.sel && C.sel.kind === 'step' ? C.sel.id : undefined).then(tick)));
      btns.push(b('run', '▶ Run', () => { if (C.dirty) { say('bad', 'Save first: a run runs the saved pipeline.'); tab('EDIT'); return; } h.run && Promise.resolve(h.run(C.p.id)).then(tick); }, 'go')); }
    return el('div', { class: 'pc-run' }, [el('h3', {}, [el('span', { text: C.p.name || C.p.id }), el('small', { class: status, text: '● ' + status })]),
      el('div', { class: 'pc-row' }, [el('span', { text: 'step' }), el('em', { text: run ? `${done} of ${tasks.length}${on ? ' · ' + (on.label || on.id) : ''}` : `${tasks.length} steps` })]),
      run && run.startedAt ? el('div', { class: 'pc-row' }, [el('span', { text: run.status === 'running' ? 'running for' : 'took' }), el('em', { 'data-elapsed': '', text: secs((run.finishedAt || Date.now()) - run.startedAt) })]) : null,
      el('div', { class: 'pc-row' }, [el('span', { text: 'updates' }), el('em', { 'data-live': C.liveOn ? 'on' : 'off', text: C.liveOn ? '● live' : 'every 1.5 s' })]),
      el('div', { class: 'pc-btns' }, btns)]);
  }
  async function tick() { await refreshRun(); draw(); if (C.tab) tab(C.tab); }
  function select(kind, id) { C.sel = { kind, id }; draw(); if (C.tab) tab(C.tab); }

  // ── the right tabs, sliding out ──
  function tab(t) {
    C.tab = t; C.rail.querySelectorAll('.pc-vt').forEach(v => v.classList.toggle('on', v.dataset.tab === t)); C.drawer.classList.toggle('open', !!t);
    if (!t) return; C.dt.textContent = t;
    const task = C.sel ? (C.p.tasks || []).find(x => x.id === C.sel.id) : null;
    C.ds.textContent = task ? (C.sel.kind === 'gate' ? '◇ gate after ' : '') + (task.label || task.id) : 'pick a step';
    if (t === 'OUTPUTS') return outputs(task);
    if (t === 'EDIT') return task ? (C.sel.kind === 'gate' ? editGate(task) : editStep(task)) : C.db.replaceChildren(el('p', { class: 'pc-say', text: 'Click a step or gate on the canvas, then edit it here. ＋ Add makes a new step.' }));
    if (t === 'RUNS') return runsList();
  }
  function outputs(task) {
    const r = task && C.run && C.run.tasks ? C.run.tasks[task.id] || {} : null;
    if (!task) return C.db.replaceChildren(el('p', { class: 'pc-say', text: 'Click a step to see what it gave.' }));
    if (!r || !r.status) return C.db.replaceChildren(el('p', { class: 'pc-say', text: C.run ? 'This step has not run in the last run.' : 'Not run yet.' }));
    const out = r.error ? String(r.error) : r.held ? 'waits for you: ' + r.held.why : typeof r.output === 'string' ? r.output : JSON.stringify(r.output, null, 2);
    C.db.replaceChildren(...[el('div', { class: 'pc-row' }, [el('span', { text: r.status }), el('em', { text: r.ms != null ? (r.ms / 1000).toFixed(1) + ' s' : '' })]),
      el('div', { class: 'pc-term' + (r.error ? ' err' : ''), 'data-out': task.id, text: out || '(nothing)' }),
      r.gate ? el('p', { class: 'pc-say ' + (r.gate.outcome === 'open' ? 'ok' : 'bad'), text: `gate ${r.gate.outcome}${r.gate.why ? ': ' + r.gate.why : ''}` }) : null,
      ...(r.decisions || []).map(d => el('p', { class: 'pc-say', text: `${(d.by || 'decision').toUpperCase()} ${d.kind || ''} ${d.chose || ''}${d.why ? ' — ' + d.why : ''}` })),
      // 0.60.539 — his "track each file moving through the backend": the files this step named; click one for its trail across runs
      (r.files || []).length ? el('div', { class: 'pc-dh', style: 'padding:12px 0 6px;border:0' }, [el('b', { text: 'FILES' }), el('small', { text: 'click one for its trail' })]) : null,
      (r.files || []).length ? el('div', { class: 'pc-list' }, r.files.map(f => el('div', { 'data-file': f, style: 'cursor:pointer;color:#00d4ff', onclick: () => trail(f), text: f }))) : null,
      // 0.60.538 — his "an event ledger per step … so we can debug it": every change to this step, in order
      (r.events || []).length ? el('div', { class: 'pc-dh', style: 'padding:12px 0 6px;border:0' }, [el('b', { text: 'LEDGER' }), el('small', { text: `${r.events.length} event${r.events.length === 1 ? '' : 's'}, oldest first` })]) : null,
      (r.events || []).length ? el('div', { class: 'pc-list', 'data-ledger': task.id }, r.events.map(e => el('div', { text: [new Date(e.at).toLocaleTimeString(), e.status, e.attempts ? 'attempt ' + e.attempts : '', e.ms != null ? secs(e.ms) : '', e.gate ? 'gate ' + e.gate.outcome + (e.gate.why ? ': ' + e.gate.why : '') : '', e.held ? 'held: ' + e.held : '', e.decision ? 'decision: ' + (e.decision.chose || e.decision.kind || '') : '', e.note || '', e.error || ''].filter(Boolean).join(' · ') }))) : null].filter(Boolean));
  }
  async function trail(f) { let t = []; try { t = (await api('GET', A('/pipeline-trail?file=' + encodeURIComponent(f)))).trail || []; } catch (e) { return C.db.replaceChildren(el('p', { class: 'pc-say bad', text: e.message })); }
    C.dt.textContent = 'TRAIL'; C.ds.textContent = f;
    C.db.replaceChildren(el('div', { class: 'pc-list', 'data-trail': f }, t.length ? t.map(x => el('div', { text: [x.at ? new Date(x.at).toLocaleString() : '', x.pipelineName || x.pipeline, x.label || x.step, x.status, x.gate ? 'gate ' + x.gate : '', x.error || ''].filter(Boolean).join(' · ') })) : [el('div', { text: 'No step has named this file yet.' })]),
      el('button', { class: 'pc-btn', style: 'margin-top:10px', onclick: () => tab('OUTPUTS'), text: '← back to the step' })); }
  async function runsList() { let rs = []; try { rs = (await api('GET', A('/pipeline-runs?pipelineId=' + encodeURIComponent(C.p.id) + '&limit=20'))).runs || []; } catch (e) { return C.db.replaceChildren(el('p', { class: 'pc-say bad', text: e.message })); }
    // PC8 slice d (his 2026-12-01: "i need though to know the pipelines history. I have no idea what is has actually done"): each run opens to
    // its entry in the pipeline's ledger: the work, the models, what was learned, the constraints, what it solved, and its trajectory
    let led = {}; try { for (const e of ((await api('GET', A('/pipeline-ledger?pipelineId=' + encodeURIComponent(C.p.id) + '&limit=50'))).entries || [])) led[e.run] = e; } catch (_) {}
    const items = (title, xs) => el('div', {}, [el('b', { text: `${title} (${(xs || []).length})` }), ...(xs || []).slice(0, 30).map(x => el('div', { text: '· ' + (typeof x === 'string' ? x : (x.step ? x.step + ': ' : '') + x.what) }))]);
    const entry = (e) => { const d = (e.trajectory && e.trajectory.drift) || {}, s = e.trajectory && e.trajectory.since_last;
      return el('div', { 'data-ledger-run': e.run, style: 'padding:6px 0 8px 12px' }, [
        el('div', { text: 'Work: ' + ((e.work && e.work.summary) || '') + (e.ms != null ? ' in ' + secs(e.ms) : '') }),
        el('div', { text: 'Models: ' + ((e.models || []).join(', ') || 'none named') }),
        items('Learned', e.learned), items('Constraints', e.constraints), items('Solved', e.solved),
        el('b', { text: 'Trajectory' }),
        el('div', { text: `${(e.trajectory && e.trajectory.path || []).length} events · ${d.branches || 0} branch(es), deepest ${d.max_depth || 0}` + (d.mean_alignment != null ? ` · on course ${Math.round(d.mean_alignment * 100)}%` : '') + (d.bda ? ` · drift regime ${d.bda.regime} (${d.bda.trend}; BDA confidence ${Math.round((d.bda.confidence || 0) * 100)}% on ${d.bda.n} point${d.bda.n === 1 ? '' : 's'})` : '') }),
        (d.drifted || []).length ? el('div', { class: 'pc-say bad', text: 'Drifted from the intent and end state: ' + d.drifted.join(', ') }) : null,
        ...((e.trajectory && e.trajectory.branches) || []).map(b => el('div', { text: `↳ ${b.id} from ${b.from}${b.why ? ': ' + b.why : ''} · ${b.status}${b.alignment != null ? ' · on course ' + Math.round(b.alignment * 100) + '%' : ''}` })),
        s ? el('div', { text: `Since the run before: it was ${s.status_was}` + (s.ms_change != null ? `, ${s.ms_change > 0 ? 'slower' : 'faster'} by ${secs(Math.abs(s.ms_change))}` : '') }) : null].filter(Boolean)); };
    C.db.replaceChildren(el('div', { class: 'pc-list' }, rs.length ? rs.map(r => { const line = `${String(r.id).slice(0, 8)} · ${r.status} · ${r.startedAt ? new Date(r.startedAt).toLocaleString() : ''}`; const e = led[r.id];
      if (!e) return el('div', { text: line + (r.finishedAt ? ' · no ledger entry (ran before the ledger)' : '') });
      return el('details', {}, [el('summary', { text: line + ' · ' + ((e.work && e.work.summary) || '') }), entry(e)]); }) : [el('div', { text: 'No runs yet.' })])); }
  const field = (label, input) => el('div', { class: 'pc-kv' }, [el('label', { text: label }), input]);
  function editStep(t) {
    const s = t.step || (t.step = { type: 'api', config: {} }); const c = s.config || (s.config = {});
    const f = { id: el('input', { value: t.id, 'data-f': 'id' }), label: el('input', { value: t.label || '', 'data-f': 'label' }),
      deps: el('input', { value: (t.depends_on || []).join(', '), 'data-f': 'depends_on', placeholder: 'ids of the steps before it, comma separated' }),
      type: el('select', { 'data-f': 'type' }, [...new Set([s.type, 'api', 'agent', 'command', 'macro', 'workflow', 'pipeline', 'delay', 'set'].filter(Boolean))].map(x => { const o = el('option', { value: x, text: x }); if (x === s.type) o.selected = true; return o; })),
      url: el('input', { value: c.url || '', 'data-f': 'url', placeholder: 'nexus://<system>/api/…' }), method: el('input', { value: c.method || 'GET', 'data-f': 'method' }),
      body: el('textarea', { 'data-f': 'body' }), other: el('textarea', { 'data-f': 'config' }) };
    f.body.value = c.body || ''; const rest = { ...c }; delete rest.url; delete rest.method; delete rest.body; f.other.value = Object.keys(rest).length ? JSON.stringify(rest, null, 2) : '';
    const said = el('p', { class: 'pc-say' });
    const apply = () => { try {
      const id = f.id.value.trim(); if (!id) throw new Error('a step needs an id'); if (id !== t.id && (C.p.tasks || []).some(x => x.id === id)) throw new Error(`another step is already ${id}`);
      if (id !== t.id) { for (const x of C.p.tasks) x.depends_on = (x.depends_on || []).map(d => d === t.id ? id : d); t.id = id; C.sel.id = id; }
      t.label = f.label.value.trim() || undefined; t.depends_on = f.deps.value.split(',').map(x => x.trim()).filter(Boolean);
      const extra = f.other.value.trim() ? JSON.parse(f.other.value) : {};
      t.step = { type: f.type.value, config: { ...extra, ...(f.url.value.trim() ? { url: f.url.value.trim(), method: f.method.value.trim() || 'GET' } : {}), ...(f.body.value.trim() ? { body: f.body.value } : {}) } };
      C.dirty = true; draw(); said.className = 'pc-say ok'; said.textContent = 'Applied on the canvas. Save writes it to the pipeline.';
    } catch (e) { said.className = 'pc-say bad'; said.textContent = e.message; } };
    const remove = () => { if (!confirm(`Remove ${t.label || t.id}?`)) return; C.p.tasks = C.p.tasks.filter(x => x !== t); for (const x of C.p.tasks) x.depends_on = (x.depends_on || []).filter(d => d !== t.id); C.sel = null; C.dirty = true; draw(); tab('EDIT'); };
    C.db.replaceChildren(field('id', f.id), field('label', f.label), field('runs after', f.deps), field('kind', f.type), field('address', f.url), field('method', f.method), field('body', f.body), field('other settings (JSON)', f.other),
      el('div', { class: 'pc-btns', style: 'display:flex;gap:8px' }, [el('button', { class: 'pc-btn go', 'data-act': 'apply', onclick: apply, text: 'Apply' }), el('button', { class: 'pc-btn', onclick: () => { t.gate = t.gate || { contains: '"ok":true' }; C.dirty = true; select('gate', t.id); tab('EDIT'); }, text: t.gate ? '◇ its gate' : '＋ gate after it' }), el('button', { class: 'pc-btn', onclick: remove, text: 'Remove' })]), said);
  }
  function editGate(t) {
    const g = t.gate || {}; const f = { contains: el('input', { value: g.contains || '', 'data-f': 'contains', placeholder: 'what the step\'s output must contain' }), other: el('textarea', { 'data-f': 'gate' }) };
    const rest = { ...g }; delete rest.contains; f.other.value = Object.keys(rest).length ? JSON.stringify(rest, null, 2) : '';
    const said = el('p', { class: 'pc-say' });
    const apply = () => { try { const extra = f.other.value.trim() ? JSON.parse(f.other.value) : {}; t.gate = { ...extra, ...(f.contains.value ? { contains: f.contains.value } : {}) }; if (!Object.keys(t.gate).length) throw new Error('an empty gate passes everything: remove it instead'); C.dirty = true; draw(); said.className = 'pc-say ok'; said.textContent = 'Applied. Save writes it.'; } catch (e) { said.className = 'pc-say bad'; said.textContent = e.message; } };
    C.db.replaceChildren(el('p', { class: 'pc-say', text: 'The gate stands after the step: the run goes on only when it holds. Nothing passes by default.' }),
      field('passes when the output contains', f.contains), field('other conditions (JSON)', f.other),
      el('div', { style: 'display:flex;gap:8px' }, [el('button', { class: 'pc-btn go', 'data-act': 'apply', onclick: apply, text: 'Apply' }), el('button', { class: 'pc-btn', onclick: () => { delete t.gate; C.dirty = true; select('step', t.id); tab('EDIT'); }, text: 'Remove gate' })]), said);
  }
  function addStep() {
    const tasks = C.p.tasks || (C.p.tasks = []); let n = tasks.length + 1; while (tasks.some(t => t.id === 'step-' + n)) n++;
    const after = C.sel ? C.sel.id : (tasks.length ? tasks[tasks.length - 1].id : null);
    tasks.push({ id: 'step-' + n, label: 'New step', depends_on: after ? [after] : [], step: { type: 'api', config: { url: '', method: 'GET' } } });
    C.dirty = true; select('step', 'step-' + n); tab('EDIT');
  }
  function say(cls, t) { if (C.tab !== 'EDIT') tab('EDIT'); const p = el('p', { class: 'pc-say ' + cls, text: t }); C.db.prepend(p); }
  async function save() {
    try { const body = { ...C.p, by: 'person' }; const r = await api('PUT', A('/pipelines/' + encodeURIComponent(C.p.id)), body);
      C.p = JSON.parse(JSON.stringify(r.pipeline || C.p)); C.dirty = false; try { C.layers = (await api('GET', A('/pipelines/' + encodeURIComponent(C.p.id)))).layers || []; } catch (_) {}
      draw(); say('ok', 'Saved: the pipeline file is updated; Clear Glass and the CLI see the same.'); if (C.hooks.onSaved) C.hooks.onSaved(C.p);
    } catch (e) { say('bad', 'Not saved: ' + e.message); }
  }
  // open the canvas on a run just started (the page's ▶ Run): the run is drawn live from its first step
  async function watch(id, runId, hooks) { await open(id, hooks); if (runId && (!C.run || C.run.id !== runId)) { try { C.run = (await api('GET', A('/pipeline-runs/' + encodeURIComponent(runId)))).run; } catch (_) {} draw(); } }
  window.PipelineCanvas = { open, openMap, close, watch, _state: C };
})();
