'use strict';
/**
 * cos/pipeline/index.js — COS's pipeline module: its one door (PC1, PC5; cos/spec/pipeline-canvas.spec, cos/pipeline/registry.json).
 * James, 2026-11-09: "No. Terrible folder structure. This needs to be a module." · "follow claude.md i thought we chose to move on and use .eg,
 * emerge for code?"
 *
 * The module is Emerge: box.eg (the box shape, the DAG), gate.eg (a gate decides; its types), runs.eg (a request kept as files until its contract
 * is met), cli.eg (their one command line), types/*.gatetype, test/*.test.eg. This door holds no logic. It does only what Emerge cannot yet:
 *   - start Emerge (cli.eg) and read its one line of JSON (until COS's manager is Emerge, CIE13);
 *   - make the HTTP calls a gate asks for or acts with, on each owner's declared address (no sockets in Emerge until CIE10, §5.15);
 *   - take the engine's events and gates in order, one at a time, so a request's files change in the order the run did.
 *
 *   createPipeline({ automation, idearium, call, dataDir }) → { boxes, gates, runs, decideGate(q), onEvent(type, data), request(q), resume(id, q), retry(engineRun, q) }
 */
const fs = require('fs'), os = require('os'), path = require('path'), { execFile } = require('child_process');

function createPipeline({ automation, idearium = null, call = null, dataDir } = {}) {
  const root = path.join(__dirname, '..', '..');   // Emerge and this module are where Nexus is, whatever data root COS was given
  const EG = path.join(root, 'emerge/emerge/lang/eg.js'), CLI = path.join(__dirname, 'cli.eg');
  const shipped = path.join(__dirname, 'types'), mine = path.join(dataDir, 'pipeline', 'gate-types');
  // the node types Nexus defines and the fields each requires (lib/node-schemas, YAML): read here because Emerge has no YAML reader yet (CIE14)
  let _schemas = null;
  const schemas = () => {
    if (_schemas) return _schemas;
    const dir = path.join(root, 'lib', 'node-schemas'), out = {};
    try { const y = require('js-yaml'); for (const f of fs.readdirSync(dir)) if (f.startsWith('schema.')) { try { const d = y.load(fs.readFileSync(path.join(dir, f), 'utf8')); const fl = (d && d.payload && d.payload.fields) || {}; out[f.slice(7)] = Object.keys(fl).filter(k => fl[k] && fl[k].required); } catch (_) {} } } catch (_) {}
    return (_schemas = out);
  };
  const eg = (cmd, obj) => new Promise((resolve) => {
    const f = path.join(os.tmpdir(), `cos-pipeline-${process.pid}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}.json`);
    fs.writeFileSync(f, JSON.stringify(obj));
    execFile(process.execPath, [EG, 'run', CLI, cmd, f], { cwd: root, timeout: 60000, maxBuffer: 16 << 20, windowsHide: true }, (err, out, errOut) => {
      try { fs.unlinkSync(f); } catch (_) {}
      try { resolve(JSON.parse(String(out).trim().split('\n').pop())); }
      catch (_) { resolve({ ok: false, code: 500, error: `Emerge did not answer (${cmd}): ${String(errOut || (err && err.message) || out).trim().split('\n').pop()}` }); }
    });
  });
  let line = Promise.resolve();   // one at a time: the request's files change in the order the run did
  const inOrder = (fn) => { const p = line.then(fn, fn); line = p.catch(() => {}); return p; };
  const ask = async (owner, route, body, max) => {
    if (!call) return { error: 'this COS was given no way to call a system' };
    const [method, p] = String(route).split(' ');
    try { return await call(owner, method, p, method === 'GET' ? undefined : body, max); } catch (e) { return { error: e.message }; }
  };
  // RAID's contract, by Cortex's route (Cortex keeps the books); Cortex down breaks nothing: what it did not take is said in the request's files
  const raid = async (method, p, body) => { const a = await ask('cortex', `${method} /api/raid/contracts/v2${p}`, body); if (a.error) return { ok: false, why: `Cortex did not answer: ${a.error}` }; let j = {}; try { j = JSON.parse(a.body || '{}'); } catch (_) {} return a.status < 400 ? { ok: true, ...j } : { ok: false, why: `Cortex answered ${a.status}${j.error ? `: ${j.error}` : ''}` }; };
  const book = async (id, payload) => { const b = await raid('POST', '', { id, payload, by: 'system:cos' }); await eg('booked', { base: dataDir, id, ok: !!b.ok, why: b.ok ? 'booked with Cortex (RAID)' : b.why }); return b; };
  const answer = async (asks) => { const a = {}; for (const x of asks) a[x.id] = await ask(x.owner, x.route, x.body); return a; };
  const getPipeline = async (id) => {
    const r = await automation.handle({ method: 'GET', url: `/automation/pipelines/${encodeURIComponent(id)}`, body: {}, headers: {} });
    const p = r && r.body && (r.body.pipeline || r.body); return r && r.status < 400 && p && Array.isArray(p.tasks) ? p : null;
  };
  const engineP = async () => { const E = automation.engine(); if (!E.pipelines) await automation.handle({ method: 'GET', url: '/automation/pipelines', body: {}, headers: {} }); return E.pipelines; };

  // ── the box shape: a pipeline or a procedure as boxes, or as an ERAVOS project ──
  const boxes = {
    async of({ pipeline = null, procedure = null, as = 'boxes' } = {}) {
      const cmd = as === 'erv' ? 'erv' : 'boxes';
      let p = null, source;
      if (pipeline) { p = await getPipeline(pipeline); if (!p) return { ok: false, code: 404, error: `no pipeline "${pipeline}"` }; source = { pipeline, name: p.name || pipeline }; }
      else if (procedure) {
        try { const r = await idearium(`/api/procedures/${encodeURIComponent(procedure)}`); p = r && (r.procedure || r); } catch (e) { return { ok: false, code: 502, error: `Idearium did not answer for procedure "${procedure}": ${e.message}` }; }
        if (!p || !Array.isArray(p.steps)) return { ok: false, code: 404, error: `no procedure "${procedure}"` }; source = { procedure, name: p.name || procedure };
      } else return { ok: false, code: 400, error: 'name one: ?pipeline=<id> or ?procedure=<id>' };
      const f = path.join(os.tmpdir(), `cos-pipeline-src-${process.pid}-${Math.random().toString(36).slice(2)}.json`); fs.writeFileSync(f, JSON.stringify(p));
      const out = await new Promise((resolve) => execFile(process.execPath, [EG, 'run', CLI, cmd, f], { cwd: root, timeout: 30000, maxBuffer: 16 << 20, windowsHide: true }, (err, o, e) => {
        try { fs.unlinkSync(f); } catch (_) {}
        try { resolve(JSON.parse(String(o).trim().split('\n').pop())); } catch (_) { resolve({ ok: false, code: 500, error: `Emerge's box shape did not answer: ${String(e || (err && err.message)).trim().split('\n').pop()}` }); }
      }));
      return cmd === 'erv' ? { ok: true, erv: out, name: source.name } : { ok: true, ...out, source };
    },
    async procedures() {
      try { const r = await idearium('/api/procedures'); return { ok: true, procedures: (r && r.procedures) || [] }; }
      catch (e) { return { ok: false, code: 502, error: `Idearium did not answer: ${e.message}` }; }
    },
  };

  // ── the gates ──
  async function gate(q, { dry = false, context = null } = {}) {
    const base = { base: dataDir, shipped, mine, q, at: Date.now(), dry, schemas: schemas(), ...(context ? { context } : {}) };
    let r = await eg('gate', base);
    if (r.ok && r.asks) r = await eg('gate', { ...base, answers: await answer(r.asks), at: Date.now() });
    if (!r.ok) return { outcome: 'closed', open: false, why: r.error, saw: [], actions: [] };
    const v = r.verdict; v.actions = (v.actions || []).map(a => ({ ...a, ...(a.do === 'route' ? {} : { ok: true }) }));
    if (dry) { v.actions = v.actions.map(a => ({ do: a.do, said: 'not done: a try' })); return v; }
    // EMB8 (2026-12-02, his "if a system is down and causes a failure mode, it needs to be included in the failuremode log"): a fault a gate files
    // carries the cause the step reported (the system that was down, declared by the step from what it saw) and its effect (this step, in COS)
    const _out = (() => { let o = q.output; if (typeof o === 'string') { try { o = JSON.parse(o); } catch (_) { return null; } } return o && typeof o === 'object' ? o : null; })();
    for (const c of v.calls || []) if (c.owner === 'cortex' && /failure-modes$/.test(String(c.ref || '')) && c.body && typeof c.body === 'object') {
      c.body = { ...c.body, effect: { system: 'cos', where: q.task }, ...(_out && _out.cause && _out.cause.system ? { cause: _out.cause } : {}) }; }
    for (const c of v.calls || []) { const a = await ask(c.owner, c.ref, c.body); const said = { do: 'route', to: `${c.owner} ${c.ref}`, ok: !a.error && a.status < 400, said: a.error || `answered ${a.status}` }; v.actions = v.actions.map(x => (x === c || (x.do === 'route' && x.ref === c.ref && x.owner === c.owner && !x.to) ? said : x)); }
    for (const u of v.unbuilt || []) v.actions.push({ do: 'said', ok: false, said: u });
    if ((v.calls || []).length || (v.unbuilt || []).length) await eg('gate-actions', { base: dataDir, runId: q.runId, task: q.task, actions: v.actions });
    return v;
  }
  const gates = {
    async types() { const r = await eg('types', { shipped, mine }); return r.types || []; },
    async get(id) { return (await gates.types()).find(t => t.id === id) || null; },
    save: (type, { by } = {}) => eg('save-type', { shipped, mine, type, by }),
    decide: ({ pipelineId = 'try', task = 'try', gate: g = {}, output = '', context = {} } = {}) => gate({ pipelineId, task, runId: null, gate: g, output }, { dry: true, context }),
  };
  // 2026-11-09 — James: "Also conditions, triggers, events, etc. migrate BrainOS' features to the engine." What the module sees is an event the
  // engine's triggers hear (a workflow "When something happens"): a gate that closed or found a gap, a request met, held or not met.
  const fire = (name, payload) => { try { const E = automation.engine(); if (E && typeof E.emitEvent === 'function') E.emitEvent(name, payload); } catch (_) {} };
  // EMB8 (2026-12-01) — James: "Each node, step, gate, needs to have its history contained within its respective node" · "faults and failure
  // modes are first priority data". A gate decided outside a request (the builder's steps) keeps its own node file, <data>/pipeline/gates/
  // <pipeline>/<task>.gate (the NEXUS envelope): its context (so the same reason twice becomes a gap) and every verdict, appended as it happens
  // (persistence, his 2026-11-14 law). One writer: this door.
  const _gateNodeFile = (pipelineId, task) => path.join(dataDir, 'pipeline', 'gates', String(pipelineId).replace(/[^\w.:-]/g, '_').replace(/:/g, '~'), `${String(task).replace(/[^\w.:-]/g, '_').replace(/:/g, '~')}.gate`);
  const decideOutside = (q0) => inOrder(async () => {
    const q = { ...q0, runId: q0.runId ? String(q0.runId) : `outside:${q0.pipelineId}` };   // no run given (the command): still a string, never null
    const NX = require(path.join(__dirname, '..', '..', 'lib', 'node-export.js')), file = _gateNodeFile(q.pipelineId, q.task);
    let node = null; try { node = NX.fromYaml(fs.readFileSync(file, 'utf8')); } catch (_) { node = null; }
    const was = (node && node.payload) || { pipeline: q.pipelineId, task: q.task, context: {}, verdicts: [] };
    const v = await gate(q, { context: was.context || {} });
    const stepSaid = (() => { let o = q.output; if (typeof o === 'string') { try { o = JSON.parse(o); } catch (_) { return null; } } return o && typeof o === 'object' && o.why ? String(o.why).slice(0, 600) : null; })();
    const verdict = { at: Date.now(), run: q.runId || null, type: q.gate && q.gate.type, outcome: v.outcome, why: v.why || null, stepSaid, saw: v.saw || [], actions: (v.actions || []).map((a) => ({ do: a.do, to: a.to || null, ok: a.ok !== false, said: a.said || null })) };
    // EMB8 (2026-12-02) — James: "i want the method listed when they solve a problem with my framework methods, a agent tool or a system." A gate
    // that opens after it was closed or a gap solved that problem: the solution is kept in the gate's own node (the problem, the methods the step
    // reported, when) and the fault it filed is marked solved in Cortex with those methods (its one writer, by route)
    const prev = (was.verdicts || [])[(was.verdicts || []).length - 1], solutions = [...(was.solutions || [])];
    if (v.outcome === 'open' && prev && prev.outcome !== 'open') {
      let out = q.output; if (typeof out === 'string') { try { out = JSON.parse(out); } catch (_) { out = {}; } }
      const methods = Array.isArray(out && out.methods) ? out.methods.filter((m) => m && m.kind && m.ref) : [];
      const sol = { at: Date.now(), run: q.runId, problem: prev.stepSaid || prev.why || null, methods, said: methods.length ? 'solved by ' + methods.map((m) => `${m.kind} ${m.ref}`).join(', ') : 'solved, no method named' };
      let ty = null; try { ty = await gates.get(String(q.gate && q.gate.type)); } catch (_) { ty = null; }
      const filed = ty && ty.on && [].concat(ty.on.closed || []).find((a) => a && a.do === 'route' && a.owner === 'cortex' && a.body && a.body.faultClass);
      if (filed) { const a = await ask('cortex', 'POST /api/failure-modes/solved', { faultClass: filed.body.faultClass, where: q.task, methods, by: 'cos.gate', summary: sol.said });
        sol.cortex = a.error ? `not marked: ${a.error}` : `answered ${a.status}`; verdict.actions.push({ do: 'route', to: 'cortex POST /api/failure-modes/solved', ok: !a.error && a.status < 400, said: sol.cortex }); }
      solutions.push(sol); v.solved = sol;
    }
    const payload = { ...was, type: q.gate && q.gate.type, context: v.next || was.context || {}, verdicts: [...(was.verdicts || []), verdict].slice(-200), solutions: solutions.slice(-100) };
    try { fs.mkdirSync(path.dirname(file), { recursive: true }); const env = NX.wrap('gate', `${q.pipelineId}/${q.task}`, payload, { context: `COS's gate for ${q.task} (${q.pipelineId})`, intent: `the step ${q.task} goes on only when its gate is open`, system: 'cos' });
      const tmp = file + '.tmp'; fs.writeFileSync(tmp, NX.toYaml(env)); fs.renameSync(tmp, file); v.node = path.relative(path.join(__dirname, '..', '..'), file).replace(/\\/g, '/'); } catch (e) { v.nodeError = e.message; }
    if (v.outcome === 'gap' || v.outcome === 'closed') fire(`pipeline.gate.${v.outcome}`, { name: `${q.pipelineId}/${q.task}`, pipelineId: q.pipelineId, task: q.task, type: v.type, why: v.why });
    return v;
  });
  const decideGate = (q) => inOrder(async () => {
    const v = await gate(q);
    if (v && (v.outcome === 'gap' || v.outcome === 'closed')) fire(`pipeline.gate.${v.outcome}`, { name: `${q.pipelineId}/${q.task}`, pipelineId: q.pipelineId, task: q.task, type: v.type, why: v.why });
    return v;
  });

  // ── a request, kept as files ──
  // 0.60.587 the build profile (cos/pipeline/profile.eg) — James, 2026-11-18: "make it happen. everything that can help improve ollama and the
  // pipeline" · "Compartments. Raid gates. Also make sure to use emerge". A run whose steps build a phase starts: Emerge decides which running
  // compartments it does not call are paused while memory is tight; they are resumed, exactly those, when the run ends. Beside the run's own
  // handling, never in its way: a failure here is said and the run goes on.
  const _profiled = new Map();   // engine run id → the compartments this profile paused
  const _json = (r) => { try { return JSON.parse(r && r.body); } catch (_) { return null; } };
  const profileHook = async (type, data) => {
    try {
      if (type === 'automation.pipeline.start') {
        const p = await getPipeline(data.pipelineId); const tasks = (p && p.tasks) || [];
        const urls = tasks.map((t) => String((t.step && t.step.config && t.step.config.url) || ''));
        if (!urls.some((u) => /\/phases\/build\b/.test(u))) return;
        const called = [...new Set(urls.map((u) => (/^nexus:\/\/([a-z0-9-]+)/i.exec(u) || [])[1]).filter(Boolean))];
        const sj = _json(await call('cos', 'GET', '/api/cos/systems', undefined, 1 << 20)), uj = _json(await call('cos', 'GET', '/api/cos/usage', undefined, 1 << 20));
        const use = (uj && uj.usage && uj.usage.systems) || {};
        const systems = ((sj && sj.systems) || []).map((s) => ({ name: s.name, state: s.state, critical: !!s.critical, rssMB: (use[s.name] && use[s.name].rssMB) || 0 }));
        let linePct = 25; try { const PV = require('../../lib/prevention.js'); linePct = Math.round(PV.lineFor(PV.all()._baseline).line * 100); } catch (_) {}
        const freePct = Math.round(os.freemem() / os.totalmem() * 100);
        // 0.60.597 lean build mode: the run's var lean (or the pipeline's settings.lean) asks for it; the build's own models from RAID's routing
        const lean = String((data.vars && data.vars.lean) || (p && p.settings && p.settings.lean) || '') === 'on' || (p && p.settings && p.settings.lean === true);
        let loaded = [], need = [];
        if (lean) {
          try { const ps = _json(await call('ollama-bridge', 'GET', '/ollama/api/ps', undefined, 1 << 16)); loaded = ((ps && ps.models) || []).map((m) => m.name); } catch (_) {}
          try { const rt = _json(await call('cortex', 'GET', '/api/raid/routing', undefined, 1 << 18)); const pol = (rt && rt.policy) || {};
            need = String(pol.escalation || '').split(',').map((x) => x.trim()).filter((x) => /^ollama:/.test(x)).map((x) => x.slice(7)).slice(0, 1); } catch (_) {}
        }
        const d = await eg('profile', { systems, called, freePct, linePct, lean, loaded, need });
        if (!d || !Array.isArray(d.pause)) return;
        const proof = { kind: 'measured', decidedBy: 'raid/pipeline/profile.eg', freePct, linePct, called, lean, why: d.why, runId: data.runId, at: Date.now() };
        const todo = [...d.pause, ...(d.stop || [])];
        console.log(`[cos/pipeline] build profile: ${d.why}${todo.length ? ' — ' + todo.join(', ') : ''}`);
        const done = [], stopped = [];
        for (const n of d.pause) { const r = _json(await call('cos', 'POST', `/api/cos/systems/${encodeURIComponent(n)}/pause`, { by: 'rule:build-profile', reason: `a build holds the model: ${d.why}`, proof })); if (r && r.ok !== false) done.push(n); else console.log(`[cos/pipeline] build profile: ${n} not paused — ${(r && r.error) || 'no answer'}`); }   // a pause is RAID's to approve (CP5b): refused, it stays running, said
        for (const n of (d.stop || [])) { const r = _json(await call('cos', 'POST', `/api/cos/systems/${encodeURIComponent(n)}/stop`, { by: 'rule:build-profile', reason: d.why, proof })); if (r && r.ok !== false) stopped.push(n); else console.log(`[cos/pipeline] lean build: ${n} not stopped — ${(r && r.error) || 'no answer'}`); }   // RAID's to approve, as a pause
        for (const m of (d.unload || [])) { const r = _json(await call('ollama-bridge', 'POST', '/api/models/unload', { model: m, by: 'rule:build-profile' })); console.log(`[cos/pipeline] lean build: ${m} ${r && r.ok !== false ? 'unloaded' : 'not unloaded'}`); }
        if (done.length || stopped.length) { _profiled.set(data.runId, { paused: done, stopped }); fire('pipeline.profile.paused', { runId: data.runId, paused: done, stopped, unloaded: d.unload || [], why: d.why }); }
      } else if (type === 'automation.pipeline.done' && _profiled.has(data.runId)) {
        const v = _profiled.get(data.runId); _profiled.delete(data.runId); const names = Array.isArray(v) ? v : (v.paused || []), stopped = Array.isArray(v) ? [] : (v.stopped || []);
        for (const n of names) await call('cos', 'POST', `/api/cos/systems/${encodeURIComponent(n)}/resume`, { by: 'system:cos (build profile: undoing its own pause)' });
        for (const n of stopped) await call('cos', 'POST', `/api/cos/systems/${encodeURIComponent(n)}/start`, { by: 'system:cos (lean build: undoing its own stop)' });
        console.log(`[cos/pipeline] build profile: the run ended, resumed ${[...names, ...stopped].join(', ')}`); fire('pipeline.profile.resumed', { runId: data.runId, resumed: names, started: stopped });
      }
    } catch (e) { console.warn(`[cos/pipeline] build profile: ${e.message} — the run goes on unchanged`); }
  };
  const onEvent = (type, data) => { profileHook(type, data); return _onEvent(type, data); };
  const _onEvent = (type, data) => inOrder(async () => {
    const needsPipeline = type === 'automation.pipeline.start' && !(data.meta && data.meta.request);
    const pipeline = needsPipeline ? await getPipeline(data.pipelineId) : null;
    // the run's end: RAID's verdict first (its evidence went in with each step met), then the files
    let raidView = null;
    if (type === 'automation.pipeline.done') { const id = (await eg('read-id', { base: dataDir, engineRun: data.runId })).request; if (id) { const v = await raid('GET', `/${id}`); if (v.ok) raidView = { complete: !!v.complete, why: v.why || [] }; } }
    const r = await eg('event', { base: dataDir, kind: type, data: raidView ? { ...data, raid: raidView } : data, pipeline, at: Date.now() });
    if (type === 'automation.pipeline.start' && r && r.ok && r.contract) await book(r.request, r.contract);
    if (type === 'automation.pipeline.task' && r && r.ok && r.met) await raid('POST', `/${r.request}/evidence`, { key: `step:${r.task}`, value: 'met', by: 'system:cos' });
    // a request's end is an event the engine's triggers hear: pipeline.request.met | held | not_met | cancelled (subject: the pipeline's name)
    if (type === 'automation.pipeline.done' && r && r.ok && r.phase) fire(`pipeline.request.${String(r.phase).replace(/ /g, '_')}`, { name: r.name, pipelineId: r.pipeline, request: r.request, why: r.why || null });
    // PC8 slice stall (2026-11-18) — James: "okay, needs to detect when it's not running". A run ended and its request is not met: Emerge decides
    // (cos/pipeline/stall.eg) resume-after-a-wait (transient, at most 3) or held as stalled; said in the console and as an event. Out of this queue.
    if (type === 'automation.pipeline.done' && r && r.ok && r.request && r.phase && r.phase !== 'met') stallCheck(r.request);
  });
  const _stallFile = path.join(dataDir, 'stall-resumed.json');
  const _stallRead = () => { try { return JSON.parse(fs.readFileSync(_stallFile, 'utf8')); } catch (_) { return {}; } };
  const _stallWrite = (o) => { try { fs.writeFileSync(_stallFile, JSON.stringify(o)); } catch (_) {} };
  const stallCheck = (id) => setTimeout(async () => {
    try {
      const rr = await eg('read', { base: dataDir, id }); if (!rr || !rr.ok || !rr.request) return;
      const steps = (rr.request.steps || []).map((s) => { const p = s.payload || s; return { task: p.task, status: p.status, why: p.why || p.error || null }; });
      const counts = _stallRead();
      const d = await eg('stall', { request: id, steps, resumed: counts[id] || 0 });
      if (!d || !d.action || d.action === 'none') return;
      console.log(`[cos/pipeline] ${d.action === 'resume' ? 'resuming' : 'stalled'}: ${id} — ${d.why}`);
      fire(`pipeline.request.${d.action === 'resume' ? 'retried' : 'stalled'}`, { request: id, step: d.step, why: d.why });
      if (d.action === 'resume') { counts[id] = (counts[id] || 0) + 1; _stallWrite(counts); setTimeout(() => { resume(id, { by: 'system:cos (stall check)' }).catch((e) => console.warn(`[cos/pipeline] resume of ${id} failed: ${e.message}`)); }, d.waitMs || 30000); }
    } catch (e) { console.warn(`[cos/pipeline] stall check of ${id} failed: ${e.message}`); }
  }, 0);
  const runs = {
    // reads wait their turn too, so they see every event that came before them
    list: ({ state = 'active' } = {}) => inOrder(async () => (await eg('list', { base: dataDir, which: state })).requests || []),
    read: (id) => inOrder(async () => { const r = await eg('read', { base: dataDir, id }); if (!r.ok) return null; const v = await raid('GET', `/${id}`); return { ...r.request, raid: v.ok ? { complete: v.complete, why: v.why, gates: v.gates } : { reached: false, why: v.why } }; }),
  };
  async function request({ pipeline, vars = {}, by } = {}) {
    if (!by) return { ok: false, code: 400, error: 'say who asks: { "by": "person" }' };
    const p = await getPipeline(pipeline); if (!p) return { ok: false, code: 404, error: `no pipeline "${pipeline}"` };
    const made = await inOrder(async () => { const m = await eg('request', { base: dataDir, pipeline: p, vars, by, at: Date.now() }); if (m.ok) await book(m.request, m.contract); return m; }); if (!made.ok) return made;
    const r = await (await engineP()).run(p.id, { vars, wait: false, meta: { request: made.request } });
    return r.ok ? { ok: true, request: made.request, engineRun: r.runId } : { ok: false, code: 400, error: r.error, request: made.request };
  }
  async function resume(id, { by } = {}) {
    if (!by) return { ok: false, code: 400, error: 'say who asks: { "by": "person" }' };
    const q = await inOrder(() => eg('resume-of', { base: dataDir, id })); if (!q.ok) return q;
    const r = await (await engineP()).run(q.pipeline, { vars: q.vars, wait: false, done: q.done, meta: { request: id } });
    return r.ok ? { ok: true, request: id, engineRun: r.runId, alreadyMet: Object.keys(q.done) } : { ok: false, code: 400, error: r.error };
  }
  // SW0 (2026-11-13), his: "We need each system sovereign." The scorecard (cos/sovereign/card.eg): what each system holds in its own folder,
  // against the last reading kept (cos/sovereign/baseline.json) — each part may only improve. write: keep this reading (refused while worse).
  const SOV_SYSTEMS = ['architect', 'clear-glass', 'copilot', 'cortex', 'cos', 'diagnostic', 'emerge/emerge', 'guardian', 'idearium', 'intelligence', 'loom', 'ollama', 'orchestrator', 'versionium'];
  async function sovereign({ write = false, treeRoot = root, baselineFile = path.join(root, 'cos', 'sovereign', 'baseline.json'), systems = SOV_SYSTEMS } = {}) {
    let baseline = null; try { baseline = JSON.parse(fs.readFileSync(baselineFile, 'utf8')); } catch (_) {}
    const r = await eg('sovereign-card', { root: treeRoot, systems, baseline }); if (!r.ok) return r;
    if (write) { if (r.worse.length) return { ...r, ok: false, code: 409, error: `not kept: ${r.worse.length} part(s) got worse: ${r.worse.join('; ')}` };
      fs.writeFileSync(baselineFile, JSON.stringify({ systems: r.systems, totals: r.totals }, null, 1) + '\n'); return { ...r, kept: true }; }
    return r;
  }
  // GR0 (2026-11-13), his "find them." then "yes. then the highest leverage.": every graph in Nexus, read from the tree (cos/census/graph.eg);
  // rows from data (NEXUS_DATA_ROOT, else <root>/data); markdown: the atlas page as well
  // CA7 slice a (2026-11-13), his "can be moved anbd changed in each systems individual settings": where each system lives and whether it can move
  async function locations({ treeRoot = root, systems = SOV_SYSTEMS } = {}) { return eg('locations', { root: treeRoot, systems }); }
  // SC19 slice a (2026-11-22) — James: "first give cos ui a tab for storage and data, like location of nexus, reinstall tools, verifify integrity tools,
  // manage nexus". This door only runs the OS's commands; what they mean is Emerge's (cos/sovereign/storage.eg).
  const sh = (cmd, args, opts = {}) => new Promise(r => execFile(cmd, args, { cwd: opts.cwd || root, timeout: opts.timeout || 120000, maxBuffer: 64 << 20, windowsHide: true }, (e, o, x) => r({ ok: !e, code: e ? e.code : 0, out: String(o || ''), err: String(x || (e && e.message) || '') })));
  const gitIn = (treeRoot) => ['-c', `safe.directory=${String(treeRoot).replace(/\\/g, '/')}`, '-c', 'core.quotepath=off'];
  const driveOf = (p) => { try { const s = fs.statfsSync(p); return { at: path.parse(path.resolve(p)).root, total: s.blocks * s.bsize, free: s.bavail * s.bsize }; } catch (_) { return null; } };
  async function storageRead({ treeRoot = root, cosRoot = null } = {}) {
    const [st, lock] = await Promise.all([sh('git', [...gitIn(treeRoot), 'status', '--porcelain', '--no-renames', '-z'], { cwd: treeRoot }), sh(process.execPath, ['scripts/emerge-lock.js', '--check'], { cwd: treeRoot })]);
    if (!st.ok) return { ok: false, code: 500, error: `git could not read this folder: ${st.err.trim().split('\n').pop()}` };
    const seen = new Set(), drives = [treeRoot, cosRoot, process.env.SystemDrive ? process.env.SystemDrive + path.sep : null].filter(Boolean).map(driveOf).filter(d => d && !seen.has(d.at) && seen.add(d.at));
    const v = await eg('storage', { entries: st.out.split('\0').filter(Boolean), lock_ok: lock.ok, lock_says: (lock.out + lock.err).trim().split('\n').pop() || '', drives });
    return v.ok ? { ...v, root: treeRoot, cosRoot } : { ok: false, code: 500, error: v.error || 'Emerge gave no verdict' };
  }
  // restores only what git says the working tree lost, and only code: read again here, never from what a page last saw
  async function storageRepair({ treeRoot = root } = {}) {
    const v = await storageRead({ treeRoot }); if (!v.ok) return v;
    const files = v.integrity.missing_code; if (!files.length) return { ok: true, restored: [] };
    const r = await new Promise((resolve) => { const c = execFile('git', [...gitIn(treeRoot), 'restore', '--source=HEAD', '--worktree', '--pathspec-from-file=-', '--pathspec-file-nul'], { cwd: treeRoot, windowsHide: true, timeout: 120000 }, (e, o, x) => resolve({ ok: !e, err: String(x || (e && e.message) || '') })); c.stdin.end(files.join('\0')); });
    return r.ok ? { ok: true, restored: files } : { ok: false, code: 500, error: `git could not restore them: ${r.err.trim().split('\n').pop()}` };
  }
  // what each system's data holds: measured on request, kept on disk, one measure at a time
  const sizesFile = path.join(dataDir, 'storage-sizes.json'); let measuring = null;
  const bytesIn = async (dir) => { let n = 0; const st = [dir]; while (st.length) { const d = st.pop(); let es = []; try { es = await fs.promises.readdir(d, { withFileTypes: true }); } catch (_) { continue; }
    for (const e of es) { const p = path.join(d, e.name); if (e.isDirectory()) st.push(p); else if (e.isFile()) { try { n += (await fs.promises.stat(p)).size; } catch (_) {} } } } return n; };
  function storageSizes({ treeRoot = root, again = false } = {}) {
    let last = null; try { last = JSON.parse(fs.readFileSync(sizesFile, 'utf8')); } catch (_) {}
    if (!measuring && (again || !last || Date.now() - last.at > 3600000)) measuring = (async () => { const names = new Set(); try { for (const e of await fs.promises.readdir(path.join(treeRoot, 'data'), { withFileTypes: true })) if (e.isDirectory()) names.add(e.name); } catch (_) {}
      for (const e of await fs.promises.readdir(treeRoot, { withFileTypes: true })) if (e.isDirectory() && !/^(\.|node_modules$|data$|_archive$)/.test(e.name) && fs.existsSync(path.join(treeRoot, e.name, 'data'))) names.add(e.name);
      const folders = []; for (const n of names) folders.push({ name: n, bytes: await bytesIn(path.join(treeRoot, 'data', n)) + await bytesIn(path.join(treeRoot, n, 'data')) });
      folders.sort((a, b) => b.bytes - a.bytes); fs.mkdirSync(dataDir, { recursive: true }); fs.writeFileSync(sizesFile, JSON.stringify({ at: Date.now(), folders })); })().catch(() => {}).finally(() => { measuring = null; });
    return { ok: true, measuring: !!measuring, ...(last || { at: null, folders: [] }) };
  }
  async function graphCensus({ treeRoot = root, data = process.env.NEXUS_DATA_ROOT || path.join(root, 'data'), markdown = false } = {}) {
    return eg('graph-census', { root: treeRoot, data, markdown });
  }
  // PC8 slice b (2026-11-11): a failed engine run retried — its request resumed (runs.eg retry_of); from: that step and every step after it again
  async function retry(engineRun, { from = null, by } = {}) {
    if (!by) return { ok: false, code: 400, error: 'say who asks: { "by": "person" }' };
    const q = await inOrder(() => eg('retry-of', { base: dataDir, run: engineRun, from })); if (!q.ok) return q;
    const r = await (await engineP()).run(q.pipeline, { vars: q.vars, wait: false, done: q.done, meta: { request: q.request } });
    return r.ok ? { ok: true, request: q.request, engineRun: r.runId, retryOf: engineRun, alreadyMet: Object.keys(q.done), again: q.again } : { ok: false, code: 400, error: r.error };
  }
  // ── frameworks: a .framework that declares its steps compiles to a .pipeline (framework.eg), which runs as a step of any other (PC2 slice b) ──
  const fwDir = process.env.COS_FRAMEWORKS_DIR || path.join(root, 'docs');   // where .framework files are (docs/ in Nexus); a test points it at its own
  const frameworks = {
    list: async () => (await eg('frameworks', { dir: fwDir })).frameworks || [],
    // a framework, and every framework its steps run (any depth, children first), kept in the engine as pipelines — made, or brought up to
    // date by name; a loop, a missing one, or one that only describes is refused, named. → { ok, framework, pipeline: { id, name, steps }, tree }
    async tree(id) {
      const t = await eg('framework-tree', { dir: fwDir, id });
      if (!t.ok) return { ok: false, code: t.problems ? 409 : 500, error: t.problems ? `${id} cannot run as a step: ${t.problems.join('; ')}` : t.error, problems: t.problems };
      const P = await engineP(); let last = null; const tree = [];
      for (const n of t.order) {
        const v = P.validate(n.pipeline); if (!v.ok) return { ok: false, code: 400, error: `${n.file}: ${v.problems.join('; ')}`, problems: v.problems };
        const file = writeNode(n.pipeline, { from: 'cos (framework)' });   // the node file first; the engine's copy is imported from it
        const sy = await syncFile(file, { from: 'cos (framework)' }); if (!sy.ok) return { ok: false, code: 400, error: `${n.file}: ${sy.why}` };
        last = { id: sy.pipelineId, name: n.pipeline.name, steps: n.pipeline.tasks.length, file: sy.file }; tree.push({ framework: n.id, file: n.file, status: n.status, pipeline: last.name, node: sy.file, made: sy.action === 'imported' });
      }
      return { ok: true, framework: { id, status: tree[tree.length - 1].status }, pipeline: last, tree };
    },
    async compile(file, { by } = {}) {
      if (!by) return { ok: false, code: 400, error: 'say who asks: { "by": "person" }' };
      if (!/^[\w.-]+\.framework$/.test(String(file))) return { ok: false, code: 400, error: 'name a .framework file' };
      const c = await eg('framework', { dir: fwDir, file });
      if (!c.ok) return { ok: false, code: c.problems ? 409 : 500, error: c.problems ? `${file} cannot run as a step: ${c.problems.join('; ')}` : c.error, problems: c.problems };
      return frameworks.tree(c.framework.id);
    },
  };
  // ── every pipeline a physical .pipeline node file, imported into the engine (his, 2026-11-09: "Every pipeline should be in the automation tab
  // imported by a physical node fil"). Sources: COS's shipped folder, COS's own nodes folder (what it writes: planned phases, compiled frameworks, and
  // a copy of each system's own, fetched by its route — registry.json pipelineSources). A file new or changed is imported (made, or updated by name,
  // keeping its id); one unchanged is left. JavaScript here because the files are YAML and Emerge has no YAML reader yet (CIE14).
  const NE = require(path.join(root, 'lib/node-export.js')), AN = require(path.join(root, 'raid/automation/nodes.js'));
  const shippedDir = path.join(__dirname, 'pipelines'), nodesDir = path.join(dataDir, 'pipeline', 'nodes'), syncedFile = path.join(nodesDir, '.synced.json');
  const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80) || 'pipeline';
  const sha = (t) => require('crypto').createHash('sha256').update(t).digest('hex');
  // a pipeline COS made, written as its node file first (the file is the pipeline; the engine's copy is imported from it)
  function writeNode(p, { from = 'cos' } = {}) {
    const id = slug(p.name); fs.mkdirSync(nodesDir, { recursive: true });
    const file = path.join(nodesDir, `${id}.pipeline`);
    fs.writeFileSync(file, NE.toYaml(NE.wrap('pipeline', id, { id, format: 'nexus-pipeline', version: 1, ...p }, { context: `written by COS's pipeline module (${from})`, intent: p.description || p.name, tags: ['pipeline', from] })));
    return file;
  }
  async function syncFile(file, { from = 'cos', state = null } = {}) {
    const st = state || (() => { try { return JSON.parse(fs.readFileSync(syncedFile, 'utf8')); } catch (_) { return {}; } })();
    const text = fs.readFileSync(file, 'utf8'); const key = path.relative(root, file);
    let doc; try { doc = AN.parse(text); } catch (e) { return { file: key, ok: false, why: `not a node file: ${e.message}` }; }
    const h = sha(JSON.stringify(doc.payload));   // the pipeline itself, not the envelope's export time: a file fetched again is unchanged unless it is
    if (doc.type !== 'pipeline') return { file: key, ok: false, why: `a .${doc.type}, not a .pipeline` };
    const P = await engineP(); const name = doc.payload.name;
    const have = P.list({ includeArchived: true }).find(x => x.name === name);
    let out;
    if (have && st[key] && st[key].sha === h) out = { file: key, ok: true, name, pipelineId: have.id, action: 'unchanged' };
    else if (have) { const r = P.update(have.id, doc.payload); out = r && r.ok === false ? { file: key, ok: false, name, why: r.error } : { file: key, ok: true, name, pipelineId: have.id, action: 'updated' }; }
    else { const r = await AN.importNode(automation.engine(), text, {}); const id = r && (r.pipeline ? (r.pipeline.id || r.pipeline) : r.id); out = r && r.ok !== false ? { file: key, ok: true, name, pipelineId: id || (P.list().find(x => x.name === name) || {}).id, action: 'imported' } : { file: key, ok: false, name, why: (r && r.error) || 'the engine refused it' }; }
    if (out.ok) { st[key] = { sha: h, name, pipelineId: out.pipelineId, from, at: Date.now() }; if (!state) { fs.mkdirSync(nodesDir, { recursive: true }); fs.writeFileSync(syncedFile, JSON.stringify(st, null, 2) + '\n'); } }
    return { ...out, from };
  }
  async function sync() {
    const st = (() => { try { return JSON.parse(fs.readFileSync(syncedFile, 'utf8')); } catch (_) { return {}; } })();
    const results = [], fetched = [];
    // each system's own pipelines, by its route, kept as a file first (a system down is said, its files kept from last time)
    let reg = {}; try { reg = JSON.parse(fs.readFileSync(path.join(__dirname, 'registry.json'), 'utf8')).pipelineSources || {}; } catch (_) {}
    for (const src of reg.systems || []) {
      // 0.60.517: read whole (4 MB). The call cut every answer at 4,096 bytes, so a pipeline larger than that (Idearium's is 5,704) failed
      // to parse and was skipped without a word: the Automation tab showed 0. A pipeline that cannot be fetched or read is now named.
      const [lm, lp] = src.list.split(' '); const l = await ask(src.system, `${lm} ${lp}`, undefined, 4 * 1024 * 1024);
      if (l.error || l.status >= 400) { fetched.push({ system: src.system, ok: false, why: l.error || `answered ${l.status}` }); continue; }
      let list = []; try { list = (JSON.parse(l.body || '{}')[src.listKey || 'pipelines']) || []; } catch (_) {}
      let n = 0; const skipped = [];
      for (const it of list) {
        const id = it.id || it.name; if (!id) continue;
        const [nm, np] = src.node.split(' '); const g = await ask(src.system, `${nm} ${np.replace(':id', encodeURIComponent(id))}`, undefined, 4 * 1024 * 1024);
        if (g.error || g.status >= 400) { skipped.push({ id, why: g.error || `answered ${g.status}` }); continue; }
        let j = {}; try { j = JSON.parse(g.body || '{}'); } catch (e) { skipped.push({ id, why: `not JSON${g.cut ? ' (cut at ' + (g.body || '').length + ' of ' + g.length + ' bytes)' : ''}: ${e.message}` }); continue; }
        // PC12a (0.60.522): a source whose items are not pipelines yet (RAID's contracts) is turned into one by COS's Emerge (src.convert), its
        // owner's answer read as it is; the pipeline is written as a node file first, like every other
        let text;
        if (src.convert) {
          const c = await eg(src.convert, j); if (!c.ok) { skipped.push({ id, why: c.why || c.error || `${src.convert} refused it` }); continue; }
          text = NE.toYaml(NE.wrap('pipeline', `${slug(src.system)}-${slug(id)}`, { id: `${slug(src.system)}-${slug(id)}`, format: 'nexus-pipeline', version: 1, ...c.pipeline },
            { context: `${src.system}'s ${id}, made a pipeline by COS (${src.convert})`, intent: c.pipeline.description, tags: ['pipeline', src.system, 'converted'] }));
        } else text = String(src.textAt).split('.').reduce((o, k) => (o ? o[k] : undefined), j);
        if (typeof text !== 'string') { skipped.push({ id, why: `no text at ${src.textAt}` }); continue; }
        const dir = path.join(nodesDir, `from-${slug(src.system)}`); fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, `${slug(id)}.pipeline`), text); n++;
      }
      fetched.push({ system: src.system, ok: true, files: n, listed: list.length, ...(skipped.length ? { skipped } : {}) });
    }
    const files = [];
    const walk = (d, from) => { let names = []; try { names = fs.readdirSync(d, { withFileTypes: true }); } catch (_) {} for (const e of names) { if (e.isDirectory()) walk(path.join(d, e.name), e.name.replace(/^from-/, '')); else if (e.name.endsWith('.pipeline')) files.push({ file: path.join(d, e.name), from }); } };
    walk(shippedDir, 'cos (shipped)'); walk(nodesDir, 'cos');
    for (const f of files) results.push(await syncFile(f.file, { from: f.from, state: st }));
    fs.mkdirSync(nodesDir, { recursive: true }); fs.writeFileSync(syncedFile, JSON.stringify(st, null, 2) + '\n');
    return { ok: true, files: results, systems: fetched, imported: results.filter(r => r.action === 'imported').length, updated: results.filter(r => r.action === 'updated').length, failed: results.filter(r => !r.ok) };
  }
  const sources = () => { try { return Object.entries(JSON.parse(fs.readFileSync(syncedFile, 'utf8'))).map(([file, v]) => ({ file, ...v })); } catch (_) { return []; } };
  // ── PC12 slice e (2026-11-15) — James: "just make every pipeline a .pipeline executable. enforce it." ──
  // census(): every .pipeline file in Nexus (COS's shipped folder, COS's nodes folder with each system's fetched copy, the engine's own folder),
  // each read, typed and passed through the engine's validator here (YAML and the validator are JavaScript; Emerge has no YAML reader yet, CIE14),
  // with PC12's sequences that are no .pipeline yet (registry.json pipelineSources.unfiled); the verdict is Emerge's (executable.eg).
  // exec(file): the file runs as it is: its verdict first (refused with the reasons), then it is made the engine's copy (imported, or the copy
  // updated from the file) and run.
  const fileFacts = (file, { from, kind }, P) => {
    const rel = path.relative(root, file).split(path.sep).join('/'), out = { file: rel.startsWith('..') ? file : rel, from, kind, read: false };
    let text; try { text = fs.readFileSync(file, 'utf8'); } catch (e) { return { ...out, readError: e.message }; }
    let doc; try { doc = AN.parse(text); } catch (e) { return { ...out, readError: `not a node file: ${e.message}` }; }
    const p = (doc && doc.payload) || {};
    const v = doc.type === 'pipeline' ? P.validate(p) : { ok: true, problems: [] };
    let shape = p; try { shape = P._clean(p); } catch (_) {}
    return { ...out, read: true, type: doc.type || null, name: p.name || null, archived: !!p.archived, problems: v.problems || [], sha: sha(JSON.stringify(shape)) };
  };
  const pipelineFiles = (P) => {
    const out = [];
    const walk = (d, from, kind) => { let names = []; try { names = fs.readdirSync(d, { withFileTypes: true }); } catch (_) {}
      for (const e of names) { if (e.isDirectory()) { if (!/^(runs|_archive)$/.test(e.name)) walk(path.join(d, e.name), e.name.replace(/^from-/, ''), kind); } else if (e.name.endsWith('.pipeline')) out.push({ file: path.join(d, e.name), from, kind }); } };
    walk(shippedDir, 'cos (shipped)', 'source'); walk(nodesDir, 'cos', 'source'); walk(P.dir, 'the engine', 'engine');
    return out;
  };
  // a .pipeline file named by a person: inside Nexus or COS's data only, and there
  const pipelinePath = (file) => {
    if (!file || !/\.pipeline$/i.test(String(file))) return { ok: false, code: 400, error: 'name a .pipeline file: { "file": "idearium/pipelines/idearium-build.pipeline" }' };
    const abs = path.resolve(root, String(file));
    const inside = (d) => { const r = path.relative(d, abs); return r && !r.startsWith('..') && !path.isAbsolute(r); };
    if (!inside(root) && !inside(dataDir)) return { ok: false, code: 403, error: `${file} is outside Nexus and COS's data` };
    if (!fs.existsSync(abs)) return { ok: false, code: 404, error: `no file ${file}` };
    return { ok: true, abs };
  };
  async function census({ name = null, file = null } = {}) {
    const P = await engineP();
    let files, unfiled = [];
    if (file) { const at = pipelinePath(file); if (!at.ok) return at; files = [fileFacts(at.abs, { from: 'asked', kind: 'source' }, P)]; }   // one file's verdict, nothing run
    else { files = pipelineFiles(P).map(x => fileFacts(x.file, x, P));
      try { unfiled = (JSON.parse(fs.readFileSync(path.join(__dirname, 'registry.json'), 'utf8')).pipelineSources.unfiled || {}).items || []; } catch (_) {} }
    const v = await eg('executable', { files, unfiled, ...(name ? { name } : {}) });
    if (v.ok === false) return { ok: false, code: v.code || 500, error: v.error || 'the verdict was not given' };
    return v;
  }
  async function exec({ file, vars = {}, by = null } = {}) {
    if (!by) return { ok: false, code: 400, error: 'say who asks: { "by": "person" }' };
    const at = pipelinePath(file); if (!at.ok) return { ...at, error: at.error + ': not run' };
    const abs = at.abs, P = await engineP();
    const v = await census({ file });
    const verdict = (v.pipelines || [])[0], facts = { file: verdict && verdict.files[0] ? verdict.files[0].file : file };
    if (!verdict || !verdict.executable) return { ok: false, code: 409, error: `${file} is not an executable .pipeline: ${((verdict && verdict.why) || [v.error || 'no verdict']).join('; ')}`, why: (verdict && verdict.why) || [] };
    const doc = AN.parse(fs.readFileSync(abs, 'utf8')), have = P.list({ includeArchived: true }).find(x => x.name === doc.payload.name);
    let id;
    if (have) { const u = P.update(have.id, doc.payload); if (u && u.ok === false) return { ok: false, code: 409, error: u.error }; id = have.id; }
    else { const r = await AN.importNode(automation.engine(), fs.readFileSync(abs, 'utf8'), {}); if (!r || r.ok === false) return { ok: false, code: 409, error: (r && r.error) || 'not imported' };
      id = r.pipeline ? (r.pipeline.id || r.pipeline) : r.id; if (!id) id = (P.list().find(x => x.name === doc.payload.name) || {}).id; }
    const run = await P.run(id, { vars, wait: false });
    if (!run || run.ok === false) return { ok: false, code: run && run.needs ? 400 : 409, error: (run && run.error) || 'not run', ...(run && run.needs ? { needs: run.needs } : {}), pipelineId: id };
    return { ok: true, file: facts.file, name: doc.payload.name, pipelineId: id, runId: run.runId, status: run.status, by };
  }


  // ── a request planned into its own .pipeline, end state first (plan.eg) — his "They build upon request, dynamically" ──
  const ideariumRoute = async (method, p, body) => { const a = await ask('idearium', `${method} ${p}`, body, 4 * 1024 * 1024); if (a.error) return { ok: false, why: `Idearium did not answer: ${a.error}` }; let j = {}, unread = null; try { j = JSON.parse(a.body || '{}'); } catch (e) { unread = e.message; }
    // 0.60.489 — his "the pipeline says no phase selected": Idearium's list of phases (about 38,000 characters) was cut to 4,096, did not parse, and was
    // passed on as an empty answer. An answer that cannot be read is said (§1.2), never taken as empty.
    if (unread && a.status < 400) return { ok: false, why: `Idearium's answer could not be read (${a.length || (a.body || '').length} characters${a.cut ? ', cut short' : ''}): ${unread}` };
    return a.status < 400 ? { ok: true, ...j } : { ok: false, why: `Idearium answered ${a.status}${j.error ? `: ${j.error}` : ''}` }; };
  // PC31 slice a (his, 2026-12-03: "all the context first. then each gate holds it"): the planned pipeline's work area step. Emerge indexes the
  // context found (each piece an id) and gives each gate the ids its checklist needs (cos/pipeline/workarea.eg); a required row nothing answers
  // comes back ok: false, named, so the run waits at the work area instead of building blind.
  async function workarea({ request = 'request', found = null, gates = [], floor = 0.3 } = {}) {
    if (!Array.isArray(gates)) return { ok: false, code: 400, error: 'gates is a list of { id, rows }' };
    const out = await eg('workarea', { request: String(request), found, gates, floor: Number(floor) || 0.3 });
    return out && typeof out === 'object' ? out : { ok: false, code: 500, error: 'Emerge did not answer (workarea)' };
  }
  async function planPhase({ key, repo = '', chunks = false, framework = null, run = false, by } = {}) {
    if (!by) return { ok: false, code: 400, error: 'say who asks: { "by": "person" }' };
    // 2026-12-04 (L1 / RQ13) — his: "all files, context and etc. collected before the pipeline forms. not api calls unless its using a capabiliy
    // thats not stored in data." The phase is read from its map and its compartment gathered from disk by Emerge (cos/pipeline/phase.eg,
    // gather.eg), not asked of Idearium (GET /api/phases/one, kept for nothing else here); a dependency not built or a gate's gap stops it forming.
    const id = String(key || '').split('::').pop().replace(/[^\w.-]/g, '_');
    const dir = path.relative(root, path.join(dataDir, 'pipeline', 'compartments', id)).split(path.sep).join('/');
    const out = await eg('plan-phase', { key: String(key || ''), dir, opts: { repo, chunks: !!chunks, ...(framework ? { framework } : {}) } });
    if (!out.ok) return { ok: false, code: out.unmet || out.gaps ? 409 : 500, error: out.error || 'Emerge did not plan it', unmet: out.unmet, gaps: out.gaps, compartment: out.compartment };
    const ph = { key: out.phase.key };
    const v = (await engineP()).validate(out.pipeline); if (!v.ok) return { ok: false, code: 400, error: `the planned pipeline is not valid: ${v.problems.join('; ')}`, problems: v.problems };
    const file = writeNode(out.pipeline, { from: 'cos (planned)' });   // the node file first; the engine's copy is imported from it
    const sy = await syncFile(file, { from: 'cos (planned)' }); if (!sy.ok) return { ok: false, code: 400, error: sy.why };
    const pipeline = { id: sy.pipelineId, name: out.pipeline.name, endState: out.pipeline.endState, steps: out.pipeline.tasks.map(t => t.id), file: sy.file };
    if (!run) return { ok: true, phase: ph.key, pipeline };
    const r = await request({ pipeline: pipeline.id, vars: { repo }, by });
    return r.ok ? { ok: true, phase: ph.key, pipeline, request: r.request, engineRun: r.engineRun } : { ...r, phase: ph.key, pipeline };
  }
  // the next phase Nexus can build (Idearium's queue), planned and run: the pipeline building Nexus, one request at a time
  async function buildNext({ repo = '', chunks = false, framework = null, by } = {}) {
    const q = await ideariumRoute('GET', '/api/phases/next?limit=1');
    if (!q.ok) return { ok: false, code: 502, error: q.why };
    const next = (q.queue || [])[0]; if (!next) return { ok: false, code: 409, error: 'nothing can be built now', blocked: (q.counts || {}).byGroup || null };
    return planPhase({ key: next.key, repo, chunks, framework, run: true, by });
  }
  // 2026-11-12 — James: "the pipeline says no phase selected". The phases Nexus can build now (Idearium's queue, by its route), for the tab to offer
  async function ready({ limit = 20 } = {}) {
    const q = await ideariumRoute('GET', `/api/phases/next?limit=${Math.max(1, Math.min(50, Number(limit) || 20))}`);
    if (!q.ok) return { ok: false, code: 502, error: q.why };
    return { ok: true, phases: (q.queue || []).map(x => ({ id: x.id, key: x.key, map: x.map, does: x.does || null, layer: x.layer ?? null, unlocks: x.unlocks ?? null, files: x.files || [] })), counts: q.counts || null };
  }
  // IF13 (2026-11-15) — James: "i want to be able to see the code being formed, like in idearium." A phase's code as its builds wrote it: Idearium's
  // work surface (one card per file: its diff, status, who wrote it, the run) by its route, kept to this phase's runs; never Idearium's files (§5.15)
  async function phaseCode({ phase, repo = '' } = {}) {
    if (!phase) return { ok: false, code: 400, error: 'name a phase: ?phase=<id>' };
    const r = String(repo || 'nexus');
    const w = await ideariumRoute('GET', `/api/repos/${encodeURIComponent(r)}/worksurface`);
    if (!w.ok) return { ok: false, code: 502, error: w.why || w.error || 'Idearium did not give its work surface' };
    const mine = (x) => x && (x.phase === phase || String(x.phase || '').endsWith('::' + phase));
    const files = (w.files || []).filter(x => mine(x.run)).map(x => ({ path: x.path, status: x.status, op: x.op, creates: !!x.creates, added: x.added, removed: x.removed,
      diff: String(x.diff || '').slice(0, 40000), cut: String(x.diff || '').length > 40000, by: x.by || null, at: x.at || null, run: x.run, undone: !!x.undone }));
    const runs = (w.runs || []).filter(mine);
    return { ok: true, phase, repo: r, files, runs, totals: { files: files.length, added: files.reduce((a, x) => a + (x.undone ? 0 : x.added || 0), 0), removed: files.reduce((a, x) => a + (x.undone ? 0 : x.removed || 0), 0) } };
  }
  // the engine's framework step: compile the tree, name the pipeline to run
  const frameworkStep = async ({ id }) => { const r = await frameworks.tree(id); return r.ok ? { ok: true, pipeline: r.pipeline.name } : { ok: false, error: r.error }; };
  // 2026-11-10 — James: "Also needs to be able to create pipelines. That's what the canvas is for." · "I want to program it myself using the pipeline
  // instead of needing you." A pipeline drawn on ERAVOS's canvas (its .erv: Step tools and wires) comes back as a .pipeline: Emerge reads it
  // (box.eg from_erv), the node file is written first and imported from it (the same as every pipeline). The .erv is YAML; it is read here
  // because Emerge has no YAML reader yet (CIE14). A name already used updates that pipeline (keeping its id).
  async function fromErv({ text = null, erv = null, name = null, by = 'person' } = {}) {
    let e = erv;
    if (!e) { try { e = require('js-yaml').load(String(text || '')); } catch (err) { return { ok: false, code: 400, error: `not an .erv (YAML): ${err.message}` }; } }
    if (!e || typeof e !== 'object' || !Array.isArray(e.layers)) return { ok: false, code: 400, error: 'not an .erv: it has no layers (save it from ERAVOS: Start › Save as .erv)' };
    if (name) e = { ...e, name };
    const r = await eg('from-erv', e);
    if (!r || r.ok !== true) return { ok: false, code: 422, error: (r && r.problems && r.problems.length) ? r.problems.join('; ') : (r && r.error) || 'Emerge could not read the canvas', problems: (r && r.problems) || [], skipped: (r && r.skipped) || [] };
    const file = writeNode(r.pipeline, { from: 'canvas' });
    const s = await syncFile(file, { from: 'canvas' });
    if (!s.ok) return { ok: false, code: 422, error: s.why || 'the engine refused it', file: path.relative(root, file) };
    return { ok: true, pipeline: { id: s.pipelineId, name: s.name }, action: s.action, file: path.relative(root, file), steps: r.pipeline.tasks.length, skipped: r.skipped, by };
  }

  // PC8 slice a (2026-11-10) — James: "each step measured by a delta, which could be used for the timing in between each step agnostically, to
  // establish a baseline." The engine keeps each run (lib/automation/pipeline.js: a step's ms, startedAt, finishedAt, waitMs, and the decisions
  // taken during it); Emerge (baseline.eg) gives each step its baseline: mean, sigma (from three runs), the latest delta and its z.
  async function baseline({ pipeline: id, limit = 200 } = {}) {
    if (!id) return { ok: false, code: 400, error: 'name the pipeline: ?pipeline=<id>' };
    const P = await engineP(); const runs = P && typeof P.runs === 'function' ? P.runs(id, Math.min(Number(limit) || 200, 1000)) : [];
    const out = await eg('baseline', { runs: runs.map(r => ({ startedAt: r.startedAt, status: r.status, tasks: r.tasks || {} })) });
    if (!out || out.ok === false) return out || { ok: false, code: 500, error: 'Emerge gave no baseline' };
    const latest = runs[0] || null;   // newest first from the engine
    return { ...out, pipeline: id, latestRun: latest ? { id: latest.id, status: latest.status, decisions: latest.decisions || [] } : null };
  }

  return { boxes, gates, runs, frameworks, frameworkStep, decideGate, decideOutside, onEvent, request, resume, retry, ready, sovereign, graphCensus, locations, storageRead, storageRepair, storageSizes, planPhase, workarea, buildNext, sync, sources, fromErv, baseline };
}

module.exports = { createPipeline, MODULE_ID: 'cos.pipeline', VERSION: '1.0.0' };
