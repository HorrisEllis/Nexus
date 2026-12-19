/**
 * idearium/repo/build-plan.js — the build plan: every phase in build order, its gates as progress, its event ledger.
 * §0.39.280 BS6.
 * UUID: nexus-idearium-repo-build-plan-v1-0000-2026-0929-jamesbrooks-001
 * Map: docs/2026-09-29-build-surface-phasemap.spec (BS6).
 *
 * James: "the plan, can you have something like that, showing progress, and expandable tasks, to show the event
 * ledger and activity. maybe use the gates as progress also?"
 *
 * A projection (§10.2, invariant I4): computed from the phases (idearium/repo/phases.js managerView) and the phase
 * runs (idearium_phase_runs, one row per state change) on every read; it stores nothing.
 *
 * GATES, in order — a step's progress is how many it has passed:
 *   mapped      the phase is in a phasemap
 *   snapshot    a Versionium snapshot was taken before building it (nothing is built without one, I2)
 *   dispatched  the repo's agent was given it
 *   replied     the agent answered
 *   landed      its changes came back as injects (files)
 *   closed      the phasemap marks it complete
 * A run that failed or was refused stops at the gate it reached and says why.
 *
 * buildPlan({ phases, runs, order }) → { steps:[{ key, map, title, layer, status, gates:[{gate, passed, at}], gate,
 *                                         progress, current, times, ledger:[…] }], summary }
 *
 * §0.39.361 SB50 — James: "tasks need time stamped." Every step carries its times:
 *   mapped     its map's date (phase.mappedOn, from the map's meta)
 *   started    its first run began (ms)
 *   lastRun    its newest run row (ms)
 *   closed     complete: its last proven run (ms), else the date its status was written (phase.statusDate)
 *   runningMs  how long its current run has gone, while it builds
 * Each ledger row carries startedAt — when its run began — so the panel can say how far into the run it came.
 */
import { createRequire } from 'module';
const _req = createRequire(import.meta.url);
// 0.60.27 AG1a — each phase says what it cost in agent calls and tokens (lib/phase-cost.js, pure, over the same rows)
let _PC = null; try { _PC = _req('../../../../lib/phase-cost.js'); } catch (_) { _PC = null; }

export const GATES = ['mapped', 'snapshot', 'dispatched', 'replied', 'landed', 'closed'];

function _gatesFor(phase, runs) {
  const done = phase.status === 'complete' || phase.status === 'done';
  const last = runs[0] || null;   // newest first
  const passed = { mapped: phase.createdAt || true };
  if (last) {
    if (last.snapshot) passed.snapshot = last.startedAt || last.ts;
    const started = runs.find(r => r.runId === last.runId && r.state === 'building');
    if (last.state !== 'refused' && (started || last.state === 'building' || last.state === 'replied' || last.state === 'failed')) passed.dispatched = last.startedAt || last.ts;
    if (last.state === 'replied') passed.replied = last.ts;
    if (last.state === 'replied' && last.injects && (last.injects.injected || []).length) passed.landed = last.ts;
  }
  if (done) for (const g of GATES) if (!passed[g]) passed[g] = true;
  if (done) passed.closed = true;
  const gates = GATES.map(g => ({ gate: g, passed: !!passed[g], at: typeof passed[g] === 'number' ? passed[g] : null }));
  const n = gates.filter(g => g.passed).length;
  const failed = last && (last.state === 'failed' || last.state === 'refused') && !done ? { state: last.state, error: last.error || null } : null;
  return { gates, progress: +(n / GATES.length).toFixed(3), gate: n < GATES.length ? GATES[n] : null, failed, run: last };
}

/** the times of one step (SB50); a date-only value (YYYY-MM-DD from the map) is kept as that string */
export function timesOf(phase, runs = [], now = Date.now()) {
  const done = phase.status === 'complete' || phase.status === 'done';
  const ms = (x) => (typeof x === 'number' && x > 0 ? x : null);
  const starts = runs.map(r => ms(r.startedAt) || ms(r.ts)).filter(Boolean);
  const lasts = runs.map(r => ms(r.ts)).filter(Boolean);
  const proven = runs.filter(r => r.state === 'proven').map(r => ms(r.ts)).filter(Boolean);
  const last = runs[0] || null;
  return {
    mapped: ms(phase.createdAt) || phase.mappedOn || null,
    started: starts.length ? Math.min(...starts) : null,
    lastRun: lasts.length ? Math.max(...lasts) : null,
    closed: done ? (proven.length ? Math.max(...proven) : phase.statusDate || null) : null,
    runningMs: last && last.state === 'building' && !done ? Math.max(0, now - (ms(last.startedAt) || ms(last.ts) || now)) : null,
  };
}

// ── §0.60.123 PP1/PP2 — James: "each chunk/dependancy a piece of the progress indication. progress shows for each task
// with a full run history, and log to make it explicit." Pure, over the raw rows buildPlan already gets (0.60.27).
let _RW = null, _PPL = null;
try { _RW = _req('../../../../lib/run-watch.js'); } catch (_) { _RW = null; }
try { _PPL = _req('../../../../lib/phase-plan.js'); } catch (_) { _PPL = null; }
const _FAIL = new Set(['failed', 'incomplete', 'blocked']);
const _MOVING = new Set(['retrying', 'escalating']);
const _baseRun = (id) => String(id || '').replace(/-(review|proof)$/, '');
const _cut = (s, n) => { s = String(s == null ? '' : s); return s.length > n ? `${s.slice(0, n - 1)}…` : s; };

/**
 * piecesOf(phase, rows) → { pieces: [{ path, state, attempts, agent, uses, why, at }], from, open }
 *   the pieces: the latest plan's files, else the phase's files:; neither → one 'whole phase' piece (from: 'whole')
 *   state: pending · running · written (proposed or written) · failed · proven · done (the phase is complete)
 *   uses: what the piece imports among the others (lib/phase-plan.js depsOf over the latest plan)
 */
export function piecesOf(phase = {}, rows = []) {
  const rs = [...(rows || [])].sort((a, b) => (a.ts || 0) - (b.ts || 0));
  const planRow = [...rs].reverse().find(r => r.state === 'planned' && r.plan && Array.isArray(r.plan.files) && r.plan.files.length);
  let paths = planRow ? planRow.plan.files.map(f => f.path).filter(Boolean) : [];
  let from = planRow ? (planRow.derived ? 'the plan Nexus wrote' : 'the plan') : 'the phase\'s files';
  if (!paths.length) paths = [...new Set((phase.files || []).map(f => String(f).split(/[\s(]/)[0]).filter(f => f && /[\w-]\.[\w]+$/.test(f)))];
  const whole = !paths.length;
  if (whole) { paths = ['(whole phase)']; from = 'whole'; }
  let deps = new Map();
  if (planRow && _PPL) { try { deps = _PPL.depsOf(planRow.plan); } catch (_) { deps = new Map(); } }
  const P = new Map(paths.map(p => [p, { path: p, state: 'pending', attempts: 0, agent: null, uses: (deps.get && deps.get(p)) || [], why: null, at: null }]));
  const touch = (pc, st, r) => { pc.state = st; pc.at = r.ts || pc.at; if (r.provider) pc.agent = r.provider; if (st === 'failed') pc.why = _cut(r.error || r.state, 200); if (st === 'written') pc.why = null; };
  // §0.60.141 TF2 — the test written first is a piece, first in the bar: written when it was seen failing and shaped the
  // plan, failed when no usable test came; its piece is proven with the phase (its run is the first condition)
  const tf = rs.filter(r => r.state === 'test-first' && r.file && ['shaped', 'refused', 'invalid', 'no-answer'].includes(r.step));
  if (tf.length && !whole) {
    const tp = tf[tf.length - 1].file;
    { const own = P.get(tp) || { path: tp, state: 'pending', attempts: 0, agent: null, uses: [], why: null, at: null }; const rest = [...P].filter(([k]) => k !== tp); P.clear(); P.set(tp, own); for (const [k, v] of rest) P.set(k, v); }   // first, always
    const pc = P.get(tp);
    for (const r of tf.filter(x => x.file === tp)) {
      pc.attempts += r.step === 'shaped' || r.step === 'invalid' ? 1 : 0; pc.at = r.ts || pc.at; if (r.provider) pc.agent = r.provider;
      if (r.step === 'shaped') { pc.state = 'written'; pc.why = null; } else { pc.state = 'failed'; pc.why = _cut(r.error || r.note || r.step, 200); }
    }
  }
  for (const r of rs) {
    if (/-proof$/.test(r.runId || '')) continue;
    if (r.state === 'test-first') continue;
    const injected = (r.injects && r.injects.injected) || [];
    if (whole) {
      const pc = P.get('(whole phase)');
      if (r.state === 'replied' && r.provider) { pc.attempts++; touch(pc, injected.length ? 'written' : 'failed', r); }
      else if (_FAIL.has(r.state) && r.provider) { pc.attempts++; touch(pc, 'failed', r); }
      else if (_MOVING.has(r.state) || r.state === 'building') touch(pc, 'running', r);
      continue;
    }
    if (r.file && P.has(r.file)) {
      const pc = P.get(r.file);
      if (r.state === 'replied' && r.provider) { pc.attempts++; touch(pc, 'written', r); }
      else if (_FAIL.has(r.state) && r.provider) { pc.attempts++; touch(pc, 'failed', r); }
      else if (_MOVING.has(r.state)) touch(pc, 'running', r);
      continue;
    }
    if (r.provider && (r.state === 'replied' || _FAIL.has(r.state))) {   // a whole-phase attempt: what it brought back, what it left out
      const absent = new Set(r.absent || []);
      for (const [p, pc] of P) {
        if (injected.includes(p)) { pc.attempts++; touch(pc, 'written', r); }
        else if (absent.has(p) || (_FAIL.has(r.state) && pc.state !== 'written')) { pc.attempts++; touch(pc, 'failed', r); }
      }
    }
  }
  // the proof: a proven run after the last write proves what was written; a complete phase is done
  const proofs = rs.filter(r => /-proof$/.test(r.runId || '') && ['proven', 'unproven', 'no-proof'].includes(r.state));
  const lastProof = proofs[proofs.length - 1];
  for (const pc of P.values()) {
    if (lastProof && lastProof.state === 'proven' && pc.state === 'written' && (lastProof.ts || 0) >= (pc.at || 0)) pc.state = 'proven';
    if ((phase.status === 'complete' || phase.status === 'done') && pc.state !== 'proven') pc.state = 'done';
  }
  // a run still open: what has not landed in it is running
  let open = false;
  if (_RW && rs.length) {
    const runs = [..._RW.runsOf(rs.filter(r => !/-(review|proof)$/.test(r.runId || ''))).values()].sort((a, b) => (b.last.ts || 0) - (a.last.ts || 0));
    const latest = runs[0];
    open = !!(latest && !_RW.isFinal(latest) && latest.last.state !== 'paused');
    if (open) for (const pc of P.values()) if (pc.state === 'pending' || (pc.state === 'failed' && (pc.at || 0) < (latest.rows[0].ts || 0))) pc.state = 'running';
  }
  return { pieces: [...P.values()], from, open };
}

/** historyOf(rows) → every run of the phase, newest first, each with its log (every row in time order); cut and said */
export function historyOf(rows = [], { maxRuns = 12, maxRows = 80 } = {}) {
  const by = new Map();
  for (const r of rows || []) { if (!r || !r.runId) continue; const k = _baseRun(r.runId); if (!by.has(k)) by.set(k, []); by.get(k).push(r); }
  const runs = [...by.entries()].map(([runId, rs]) => {
    rs.sort((a, b) => (a.ts || 0) - (b.ts || 0));
    const last = rs[rs.length - 1];
    const proof = [...rs].reverse().find(r => /-proof$/.test(r.runId || ''));
    const agents = [...new Set(rs.map(r => r.provider || r.reviewer).filter(Boolean))];
    const starter = (rs.find(r => r.startedBy) || {}).startedBy || null;   // 0.60.188 RC7 — who started the run; an older row has none (said as such)
    const rebuild = rs.some(r => r.rebuild);   // §0.60.226 SL7 — a complete phase built again on request
    const mappedBy = (rs.find(r => r.mappedBy) || {}).mappedBy || null;   // §0.60.228 SL8 — the graph came from the agent's checked mapping
    return { runId, startedAt: rs[0].ts || null, endedAt: last.ts || null, end: proof ? proof.state : last.state, agents, startedBy: starter, total: rs.length,
      ...(rebuild ? { rebuild: true } : {}), ...(mappedBy ? { mappedBy } : {}),
      cut: rs.length > maxRows ? rs.length - maxRows : 0,
      log: rs.slice(-maxRows).map(r => ({ ts: r.ts || null, state: r.state, part: /-review$/.test(r.runId || '') ? 'review' : /-proof$/.test(r.runId || '') ? 'proof' : null,
        provider: r.provider || r.reviewer || null, file: r.file || null, rung: r.rung || null, attempt: r.attempt || null,
        // §0.60.145 TL2a — the row says when the gate's kept reply was reused instead of asking again, and when its context went with it
        note: _cut((r.reused ? `reused job ${String(r.reused.jobId).slice(0, 12)}'s reply${r.reused.waitedMs ? ` (waited ${Math.round(r.reused.waitedMs / 1000)} s for it)` : ''} — not asked again · ` : '') + (r.gateContext ? `carried this gate's context (${r.gateContext}ch) · ` : '') + (r.error || r.note || r.planSummary || (r.ready && r.ready.line) || (r.injects && (r.injects.injected || []).length ? `wrote ${(r.injects.injected || []).join(', ')}` : '')), 240), ...(r.reused ? { reused: true } : {}) })) };
  }).sort((a, b) => (b.endedAt || 0) - (a.endedAt || 0));
  return { runs: runs.slice(0, maxRuns), more: Math.max(0, runs.length - maxRuns) };
}

export function buildPlan({ phases = [], runs = [], rows = null, order = null, now = Date.now() } = {}) {
  // 0.60.27 AG1a — the cost counts every call's own row (rows, unmerged); merged runs (one row per run) undercount
  const rowsBy = new Map();
  for (const r of rows || runs) { const k = `${r.map}::${r.phase}`; if (!rowsBy.has(k)) rowsBy.set(k, []); rowsBy.get(k).push(r); }
  const runsBy = new Map();
  for (const r of [...runs].sort((a, b) => (b.ts || 0) - (a.ts || 0))) {
    const k = `${r.map}::${r.phase}`;
    if (!runsBy.has(k)) runsBy.set(k, []);
    runsBy.get(k).push(r);
  }
  const list = order ? order.map(k => phases.find(p => p.phase_key === k || p.uuid === k)).filter(Boolean) : phases;
  const steps = list.map(p => {
    const rs = runsBy.get(`${p.map}::${p.phase_key}`) || [];
    const g = _gatesFor(p, rs);
    const times = timesOf(p, rs, now);
    if (g.gates[0] && !g.gates[0].at && typeof times.mapped === 'number') g.gates[0].at = times.mapped;
    if (times.closed && typeof times.closed === 'number') { const c = g.gates.find(x => x.gate === 'closed'); if (c && !c.at) c.at = times.closed; }
    return {
      key: p.phase_key, uuid: p.uuid || null, map: p.map, title: p.title || p.name || p.phase_key, layer: p.layer || null, status: p.status, ...(p.shelf ? { shelf: true } : {}),
      ...g, runs: rs.length, times,
      // §0.60.123 PP1/PP2 — its pieces (the progress) and every run with its log
      ...(() => { const raw = rowsBy.get(`${p.map}::${p.phase_key}`) || []; const pc = piecesOf(p, raw); return { pieces: pc.pieces, piecesFrom: pc.from, open: pc.open, history: historyOf(raw) }; })(),
      ...(_PC && (rowsBy.get(`${p.map}::${p.phase_key}`) || []).length ? (() => { const c = _PC.costOf(rowsBy.get(`${p.map}::${p.phase_key}`)); return c.calls ? { cost: { calls: c.calls, byRole: c.byRole, local: c.local, remote: c.remote, tokensIn: c.tokensIn, tokensOut: c.tokensOut, runs: c.runs.length, method: c.method, line: _PC.line(c) } } : {}; })() : {}),
      ledger: rs.slice().reverse().map(r => ({ ts: r.ts, startedAt: r.startedAt || null, runId: r.runId, ...(r.chunk ? { chunk: r.chunk, chunks: r.chunks, file: r.file || null } : {}), state: r.state, snapshot: r.snapshot || null, provider: r.provider || null, ...(r.route ? { route: r.route } : {}), ...(r.precedent ? { precedent: r.precedent } : {}), ...(r.context ? { context: r.context } : {}), ...(r.against ? { against: r.against, overlaid: r.overlaid || [], againstNote: r.againstNote || null, leverage: r.leverage || null } : {}), ...(r.rung ? { rung: r.rung, rungs: r.rungs, attempt: r.attempt } : {}),
        // §0.60.0 PC1/PC2 — plan, then code: what the planner read and mapped, why a plan was refused, what a coder dropped
        ...(r.planning ? { planning: r.planning } : {}), ...(r.system ? { system: r.system } : {}), ...(r.grounding ? { grounding: r.grounding } : {}),
        ...(r.planSummary ? { planSummary: r.planSummary, plan: r.plan ? { system: r.plan.system || null, read: r.plan.read || [], intent: r.plan.intent, order: r.plan.order, files: (r.plan.files || []).map(f => ({ path: f.path, component: f.component, new: f.new, layer: f.layer, exports: (f.exports || []).map(e => e.name) })), conditions: (r.plan.conditions || []).map(c => c.says) } : null, warnings: r.warnings || [] } : {}),
        ...(r.problems ? { problems: r.problems } : {}), ...(r.missingExports ? { missingExports: r.missingExports } : {}), ...(r.planned ? { planned: true } : {}), ...(r.coderOrder ? { coderOrder: r.coderOrder, note: r.note || null } : {}),
        // 0.60.28 PF1/PF2 — what was ready before the run, and a plan Nexus wrote without a model
        ...(r.ready ? { ready: r.ready } : {}), ...(r.derived ? { derived: true, derivedNote: r.note || null } : {}),
        error: r.error || null, injected: r.injects ? r.injects.injected || [] : [], reply: r.reply ? String(r.reply).slice(0, 600) : null })),
    };
  });
  const cur = steps.find(s => s.status !== 'complete' && s.status !== 'done' && (s.run && s.run.state === 'building'))
    || steps.find(s => s.status !== 'complete' && s.status !== 'done') || null;
  if (cur) cur.current = true;
  const complete = steps.filter(s => s.status === 'complete' || s.status === 'done').length;
  return { steps, summary: { total: steps.length, complete, building: steps.filter(s => s.run && s.run.state === 'building').length,
    failed: steps.filter(s => s.failed).length, current: cur ? cur.key : null,
    progress: steps.length ? +(steps.reduce((a, s) => a + s.progress, 0) / steps.length).toFixed(3) : 0 }, gates: GATES };
}

// ── the pipeline, from a project's Build button (PL20) ──────────────────────────────────────────────────────────────────────────────────────────
// James Brooks, 2026-12-17: "i need idearium coding end to end. every project starts with the slotted core and spec." · "i just want it working end to
// end. pipeline. workflow." The pipeline's core (raid/canvas/canvas.exe) does the work: it lays the slotted core, drafts the spec, splits it into
// tasks and does them one at a time. This only starts it, asks for the next step until none is ready, and keeps what it says, step by step. The core
// holds one project at a time, so builds queue. The project's folder is Emergence's zips-src/<name>, where a piece is packed and proven from.
import fs from 'fs';
import path from 'path';
import { execFile, execFileSync, spawn } from 'child_process';

const MAX_STEPS = 400;
const _line = [];            // the repos waiting or being built, the first one working
const _live = new Map();     // repoUuid -> its run

export const slugOf = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40).replace(/-+$/, '');
const _file = (d, uuid) => path.join(d.dataDir, 'pipeline-runs', `${uuid}.json`);

/** answerOf(text) — the core's printed answer as an object. Dotted ids (rule.total) are read from each field's own line. */
export function answerOf(text) {
  const root = {}, stack = [root];
  for (const raw of String(text || '').replace(/[^\n\t\x20-\x7e]/g, '').split('\n')) {
    const l = raw.trim(); let m;
    if (l === '}') { if (stack.length > 1) stack.pop(); continue; }
    if ((m = /^field (.+?) : \S+ id /.exec(l)) && l.endsWith('{')) { const o = {}; stack[stack.length - 1][m[1]] = o; stack.push(o); continue; }
    if ((m = /^([^=]+?) = (.*)$/.exec(l))) { let v = m[2]; try { v = JSON.parse(v); } catch (_) {} stack[stack.length - 1][m[1]] = v; }
  }
  return root.answer || root;
}

/** what is seen of a run: its tasks in their order, where each is, and what stopped it */
export function pipelineView(r) {
  if (!r) return null;
  return { repoUuid: r.repoUuid, name: r.name, words: r.words, dir: r.dir, state: r.state, why: r.why || null, step: r.step || 0, waiting: Math.max(0, _line.indexOf(r.repoUuid)),
    startedAt: r.startedAt, endedAt: r.endedAt || null, tasks: r.tasks || [], log: (r.log || []).slice(-40), zip: r.zip || null, picture: !!r.picture, now: r.state === 'running' ? r.now || null : null, thoughts: r.thoughts || {}, past: r.past || [] };
}
/** what the model is writing now, thought by thought; the file the pipeline's ask keeps as the words come (work/ask.eg) */
const _typing = (d) => path.join(d.dataDir, 'pipeline-runs', 'typing.txt');
export function typingOf(d) { try { return fs.readFileSync(_typing(d), 'utf8').split('\n=== thought ===\n').slice(1); } catch (_) { return []; } }
const _hush = (d) => { try { fs.writeFileSync(_typing(d), ''); } catch (_) {} };
export function pipelineOf(d, uuid) {
  if (_live.has(uuid)) return _live.get(uuid);
  let r = null; try { r = JSON.parse(fs.readFileSync(_file(d, uuid), 'utf8')); } catch (_) { return null; }
  // Idearium was started again in the middle of it: what was made is on disk, and Build goes on from there
  if (r.state === 'running' || r.state === 'waiting') { r.state = 'stopped'; r.why = 'Idearium was started again while it was building. Press Build to go on from here.'; }
  return r;
}
function _keep(d, r) { const f = _file(d, r.repoUuid); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(r, null, 1)); if (d.emit) d.emit('idearium.repo.pipeline', { repoUuid: r.repoUuid, state: r.state, step: r.step }); }

/** EMB26 e: the pipeline's core runs one at a time. A project made while another was building started it twice over one database and the build stopped with no reason given; now each start waits for the one before it. */
let _coreLine = Promise.resolve();
function _runCore(d, what, f, timeout, then) {
  const run = () => new Promise((done) => execFile(path.join(d.root, 'raid', 'canvas', 'canvas.exe'), [what, f], { cwd: d.root, windowsHide: true, timeout, maxBuffer: 64e6, encoding: 'latin1' }, (e, out, se) => { try { then(e, out, se); } finally { done(); } }));
  _coreLine = _coreLine.then(run, run);
}

function _ask(d, what, fields) {
  const f = path.join(d.dataDir, 'pipeline-runs', 'ask.eg');
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, `field ask : ask id "ask.idearium" uuid "${d.uuid()}" {\n${Object.entries(fields).map(([k, v]) => `  ${k} = ${JSON.stringify(v)}\n`).join('')}}\n`);
  return new Promise((resolve) => _runCore(d, what, f, 900000,
    (e, out, se) => { const a = answerOf(out); resolve(a && a.held ? a : { ok: false, why: String((e && e.message) || se || out || 'the pipeline gave no answer').slice(0, 400), held: {} }); }));
}

/** the folder: the repo's own from before, else zips-src/<name>, with a number when that name is another project's */
function _dirFor(d, uuid, name) {
  const base = path.join(d.emergence, 'zips-src');
  for (let n = 1; ; n++) {
    const nm = n === 1 ? name : `${name}-${n}`, dir = path.join(base, nm);
    if (!fs.existsSync(dir)) return { name: nm, dir };
    if (n > 50) throw new Error('no free name for this project');
  }
}

/** its files into the repo, chunked like any other code: what is read by a person or the agent. The core's own copy stays in the folder. */
function _intoRepo(d, r) {
  const take = (rel) => { for (const e of fs.readdirSync(path.join(r.dir, rel), { withFileTypes: true })) {
    const p = rel ? `${rel}/${e.name}` : e.name;
    if (e.isDirectory()) { if (!/^(crf-cie-eg|.*\.database)$/.test(e.name)) take(p); }
    else if (/\.(eg|js|md|task)$/.test(e.name) && !/\.world\.eg$/.test(e.name)) { const t = fs.readFileSync(path.join(r.dir, p), 'utf8'); if ((r.sent || (r.sent = {}))[p] !== t.length + ':' + d.sum(t)) { const w = d.layer.writeTextFile(r.repoUuid, p, t, { defer: true, preserveWhitespace: true }); if (w.error) r.log.push({ at: Date.now(), text: `${p} was not put in the repo: ${w.error}` }); else { r.sent[p] = t.length + ':' + d.sum(t); n++; } } }
  } };
  let n = 0; try { take(''); } catch (e) { r.log.push({ at: Date.now(), text: `the files were not read: ${e.message}` }); }
  if (n) d.layer.refresh(r.repoUuid);
  return n;
}

function _read(r, held) {
  const B = held.Build || {}, P = held.Project || {}, specId = `spec.${r.name}`, system = P.name === r.name && !!P.road && P.road !== 'numbers', mine = !system && String(B.file || '').toLowerCase().includes(`/${r.name.toLowerCase()}/`);
  const at = (held.Run && held.Run.at) || {}, isMine = P.name === r.name;
  const drafted = fs.existsSync(path.join(r.dir, 'spec', `${r.name}.spec.eg`));
  // EMB16 (James, 2026-12-18: "even the understanding, logic, building, coding, everything is a .task"): what the words mean is tasks too, each shown with what came of it
  const mineU = isMine && P.tasks && Object.keys(P.tasks).length > 0, U = mineU ? Object.values(P.tasks) : [];
  const tasks = mineU ? [] : [{ id: specId, does: `its spec, from the words`, is: drafted ? 'done' : 'ready', needs: [] }];
  for (let left = U, last = -1; left.length; ) {
    const given = new Set(tasks.flatMap((t) => t.gives || [])), stuck = left.length === last; last = left.length;
    const now = stuck ? left : left.filter((t) => (t.needs || []).every((x) => given.has(x)));
    for (const t of now) tasks.push({ id: t.id, does: t.does, gives: t.gives, needs: t.needs || [], came: (P.came || {})[t.id] || '', gap: (P.gaps || {})[t.id] || '', is: (P.done || {})[t.id] === true ? 'done' : at[t.id] === 'failed' ? 'failed' : 'ready' });
    left = left.filter((t) => !now.includes(t));
  }
  if (mine && drafted) {
    const have = B.tasks || {}, done = B.done || {}, seen = new Set(); let left = Object.values(have), last = -1;
    while (left.length && left.length !== last) { last = left.length; const given = new Set(tasks.flatMap((t) => t.gives || [])); left = left.filter((t) => { if ((t.needs || []).every((x) => given.has(x)) && !seen.has(t.id)) { seen.add(t.id); tasks.push({ id: t.id, does: t.does, gives: t.gives, needs: t.needs || [], is: done[t.id] === true ? 'done' : at[t.id] === 'failed' ? 'failed' : 'ready' }); return false; } return true; }); }
    for (const t of left) tasks.push({ id: t.id, does: t.does, gives: t.gives, needs: t.needs || [], is: done[t.id] === true ? 'done' : 'ready' });
  }
  r.tasks = tasks;
  // EMB23: a system that keeps things is the Project's from its spec to its piece; nothing of it is Build's
  if (system) return { whole: tasks.length > 1 && tasks.every((t) => t.is === 'done'), why: P.stopped || '' };
  return { whole: drafted && mine && tasks.length > 1 && tasks.every((t) => t.is === 'done'), why: (mine && drafted && (B.stopped || B.refused)) || (isMine && !drafted && P.stopped) || '' };
}

async function _work(d, r) {
  const say = (text) => r.log.push({ at: Date.now(), text });
  const up = await d.modelUp(); if (!up.ok) throw new Error(`the local model did not start: ${up.why}`);
  say('the slotted core'); _keep(d, r);
  let a = await _ask(d, 'Project.begin', { dir: r.dir.replace(/\\/g, '/'), name: r.name, words: r.words, door: d.door });
  if (a.ok === false) throw new Error(a.why || 'the project was not begun');
  if (r.again) { r.again = false; const b = await _ask(d, 'Project.redraft', {}); if (b.ok === false) throw new Error(b.why || 'the spec was not put by'); a = b; say('its old spec put by, to be written again'); }
  _read(r, a.held || {}); _intoRepo(d, r); _keep(d, r);
  while (r.step < MAX_STEPS) {
    if (r.cancel) { r.state = 'stopped'; r.why = 'stopped here by you'; return; }
    await d.modelUp();
    const was = new Set(r.tasks.filter((t) => t.is === 'done').map((t) => t.id)), t0 = Date.now();
    r.now = (r.tasks.find((t) => t.is !== 'done') || {}).id || null; _hush(d); _keep(d, r);
    a = await _ask(d, 'automation.Run.next', {});
    const now = _read(r, a.held || {});
    const thought = typingOf(d).map((x) => x.slice(0, 1600)), whose = (r.tasks.find((t) => t.is === 'done' && !was.has(t.id)) || {}).id || r.now;
    if (thought.length && whose) (r.thoughts || (r.thoughts = {}))[whose] = [...(r.thoughts[whose] || []), ...thought].slice(-12);
    if (a.ok === false) {
      if (now.whole) { r.state = 'done'; const z = path.join(d.emergence, 'dist', 'zips', `${r.name}.zip`), p = path.join(d.emergence, 'build', `${r.name}.bmp`); if (fs.existsSync(z)) r.zip = z; if (fs.existsSync(p)) r.picture = p; return; }
      r.state = 'stopped'; r.why = now.why || (/something_is_ready/.test(a.why || '') ? 'no step is ready and it is not finished' : a.why) || 'it stopped and gave no reason'; return;
    }
    r.step++;
    const fresh = r.tasks.filter((t) => t.is === 'done' && !was.has(t.id));
    for (const t of fresh) say(`${t.id} done in ${Math.max(1, Math.round((Date.now() - t0) / 1000))} s${t.came ? ': ' + t.came : ''}${t.gap && t.gap !== t.came ? ' · gap: ' + t.gap : ''}`);
    if (!fresh.length) say(now.why ? `not right yet: ${String(now.why).slice(0, 300)}` : `step ${r.step}: ${Math.max(1, Math.round((Date.now() - t0) / 1000))} s`);
    _intoRepo(d, r); _keep(d, r);
  }
  r.state = 'stopped'; r.why = `${MAX_STEPS} steps and not finished`;
}
async function _pump(d) {
  if (_pump.on) return; _pump.on = true;
  try { while (_line.length) {
    const r = _live.get(_line[0]);
    await Promise.allSettled([..._laying.values()].map((x) => x.p));   // EMB24 (b) ii: one pipeline at a time, a lay included
    if (r && !r.cancel) { r.state = 'running'; _keep(d, r); try { await _work(d, r); } catch (e) { r.state = 'stopped'; r.why = e.message; } } else if (r) { r.state = 'stopped'; r.why = 'stopped here by you'; }
    if (r) { r.endedAt = Date.now(); try { _intoRepo(d, r); _keep(d, r); } catch (e) { console.error(`[idearium/pipeline] ${r.name}: ${e.message}`); } }
    _line.shift();
  } } finally { _pump.on = false; }
}
/** whether a text is a spec that says what it keeps, as Emerge's spec compiler reads it (EMB23a) */
function reads(d, text) {
  if (!/\n/.test(text)) return false;
  const f = path.join(d.dataDir, 'pipeline-runs', 'reads.spec');
  try { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); return JSON.parse(execFileSync(path.join(d.root, 'emerge/emerge/lang/native/bin/from-spec.exe'), ['read', f], { windowsHide: true, timeout: 20000, maxBuffer: 64e6, encoding: 'latin1' }).replace(/\0/g, '').trim()).ok === true; } catch (_) { return false; }
}
/** the spec an imported project came with: of its spec and text files, the shallowest the compiler reads; "" when it has none */
export function specOf(d, uuid) {
  let files = []; try { files = d.specs(uuid); } catch (_) { return ''; }
  const l = files.filter((x) => /\.(spec|spec\.eg|md|txt)$/i.test(x.path) && !/(^|\/)\d\d-[a-z_]+\.md$/.test(x.path)).sort((a, b) => (/spec/i.test(b.path) - /spec/i.test(a.path)) || a.path.split('/').length - b.path.split('/').length).slice(0, 24);
  for (const x of l) { const t = String(x.text() || ''); if (reads(d, t)) return t; }
  return '';
}
/** pipelineLay(d, repo, words) — EMB24 (b) ii, James 2026-12-18: "each new project uses a slotted core which also the default core. then the rest of the
 * tabs can hook into the cores database." The project's core and his words laid in its folder when it is made, by the pipeline's own Project.lay; Build
 * finds them there. Its own ask file, so a build that is running keeps its own. Nothing laid (the pipeline busy or refusing): Build lays it, as before. */
const _laying = new Map();   // EMB24 (b) ii: the projects being laid, uuid -> { name, dir, p }
export function pipelineLay(d, repo, words) {
  if (pipelineOf(d, repo.uuid)) return Promise.resolve(null);
  const said = String(words || repo.name || '').replace(/\s+/g, ' ').trim();
  const at = _dirFor(d, repo.uuid, slugOf(repo.name) || 'app');
  const f = path.join(d.dataDir, 'pipeline-runs', `${repo.uuid}.lay.eg`);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, `field ask : ask id "ask.idearium.lay" uuid "${d.uuid()}" {\n  dir = ${JSON.stringify(at.dir.replace(/\\/g, '/'))}\n  name = ${JSON.stringify(at.name)}\n  words = ${JSON.stringify(said)}\n}\n`);
  const p = new Promise((resolve) => _runCore(d, 'Project.lay', f, 300000, (e, out, se) => {
    try { fs.unlinkSync(f); } catch (_) {}
    const a = answerOf(out);
    if (!(a && a.ok === true)) return resolve({ error: String((a && a.why) || (e && e.message) || se || 'the pipeline gave no answer').slice(0, 300) });
    const r = { repoUuid: repo.uuid, name: at.name, dir: at.dir, words: said, state: 'laid', step: 0, startedAt: Date.now(), tasks: [], log: [{ at: Date.now(), text: 'its core and his words, laid when the project was made' }] };
    if (!_live.has(repo.uuid)) _keep(d, r);   // Build was pressed meanwhile: its run is the one kept, in this same folder
    resolve(r);
  }));
  _laying.set(repo.uuid, { name: at.name, dir: at.dir, p });
  p.finally(() => _laying.delete(repo.uuid));
  return p;
}
/** chainInto(d, repo, rel, text) — EMB24 (b) iii: what a tab makes, written in the project's core and chained: the file in its slot, then the core asked its
 * tables once, in the background, so the file is an event of its line. No core yet, or a system of Nexus: nothing, null. The core held (a build running):
 * it notices the file on its next run. */
export function chainInto(d, repo, rel, text) {
  if (repo.nexusSelf) return null;
  const r = pipelineOf(d, repo.uuid);
  if (!(r && r.dir && fs.existsSync(r.dir))) return null;
  const f = path.join(r.dir, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, text);
  const exe = path.join(r.dir, `${r.name}.exe`);
  if (fs.existsSync(exe)) execFile(exe, ['tables'], { cwd: r.dir, windowsHide: true, timeout: 60000, maxBuffer: 64e6 }, (e) => { if (e) console.warn(`[idearium/pipeline] ${r.name}: ${rel} written, its core will chain it on its next run (${e.message.slice(0, 120)})`); });
  return f;
}
/** _putBy(was) → every run before this one, oldest first: when, how it ended, what was said, each task with what came of it (EMB26 a). James Brooks, 2026-12-19:
 * "It should show the build history. Like this needs to work for all projects." A folder only laid, never built, is not a run. */
function _putBy(was) {
  const past = (was && was.past) || [];
  if (!was || was.state === 'laid' || !(was.tasks || []).length) return past;
  const last = (was.log || [])[(was.log || []).length - 1];
  return [...past, { startedAt: was.startedAt, endedAt: was.endedAt || (last && last.at) || null, state: was.state, why: was.why || null, words: was.words, step: was.step || 0,
    tasks: was.tasks.map((t) => ({ id: t.id, does: t.does, is: t.is, came: t.came || '', gap: t.gap || '' })), log: (was.log || []).slice(-60) }];
}
/** pipelineBuild(d, repo, words) — begin, or go on with, this project's build; it returns at once */
export function pipelineBuild(d, repo, words, again = false) {
  const was = pipelineOf(d, repo.uuid);
  if (was && (was.state === 'running' || was.state === 'waiting')) return was;
  const told = String(words || (was && was.words) || specOf(d, repo.uuid) || d.wordsOf(repo) || '').replace(/\r/g, '').trim();
  // a spec is read line by line: its lines are kept; a sentence is one line
  const said = reads(d, told) ? told : told.replace(/\s+/g, ' ');
  if (said.length < 12) return { error: 'say in a sentence what it should do, and what a person types into it' };
  const lay = _laying.get(repo.uuid);   // being laid now: Build takes that folder, and the queue waits for the lay
  const at = was && was.dir && (was.words === said || was.state === 'laid') ? { name: was.name, dir: was.dir } : lay ? { name: lay.name, dir: lay.dir } : _dirFor(d, repo.uuid, slugOf(repo.name) || 'app');   // EMB24 (b) ii: a project laid when made keeps its folder
  const r = { repoUuid: repo.uuid, name: at.name, dir: at.dir, words: said, state: 'waiting', again: !!(again && was && was.words === said && was.dir), step: 0, startedAt: Date.now(), tasks: (was && was.dir === at.dir && was.tasks) || [], log: [], sent: (was && was.dir === at.dir && was.sent) || {}, thoughts: (was && was.dir === at.dir && was.thoughts) || {} };
  r.past = _putBy(was);   // EMB26 a: the run before is kept, not written over
  _live.set(repo.uuid, r); _line.push(repo.uuid); _keep(d, r); _pump(d);
  return r;
}
// PL21 — the canvas of it, drawn by EGX (Emergence zips-src/flow/watch.eg), a frame at a time. Its program is begun when a page looks and ends by itself when
// none has for a while; what a hand does on the page (its size, a drag, a press) is put in hand.json for it.
const _eyes = new Map();
export function frameOf(d, uuid, hand) {
  const dir = path.join(d.dataDir, 'pipeline-runs', uuid), run = _file(d, uuid), out = path.join(dir, 'frame.bmp'), h = path.join(dir, 'hand.json');
  const exe = path.join(d.emergence, 'build', 'flow-watch.exe');
  if (!fs.existsSync(run)) return { error: 'nothing has been built here yet' };
  if (!fs.existsSync(exe)) return { error: 'the canvas is not built: zips-src/flow/watch.eg' };
  fs.mkdirSync(dir, { recursive: true });
  try { fs.writeFileSync(h + '.new', JSON.stringify({ ...hand, at: Date.now() })); fs.renameSync(h + '.new', h); } catch (_) {}
  const p = _eyes.get(uuid);
  if (!p || p.exitCode != null) {
    const q = spawn(exe, [run, _typing(d), h, out, path.join(d.emergence, 'fonts', 'DMMono-Medium.ttf')], { windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'] });
    q.said = ''; q.stderr.on('data', (x) => { q.said = (q.said + x).slice(-400); }); q.on('error', (e) => { q.said = e.message; q.exitCode = 1; }); q.on('exit', (c) => { if (c && q.said) console.error(`[idearium/pipeline] the canvas ended: ${q.said}`); });
    _eyes.set(uuid, q);
  }
  return { file: out };
}
export function pipelineStop(uuid) { const r = _live.get(uuid); if (!r || !['running', 'waiting'].includes(r.state)) return null; r.cancel = true; return r; }

// ── the repo's line, read from its cores (EMB24 (b) iv, 2026-12-19) ───────────────────────────────────────────────────
// James Brooks, 2026-12-19: "it tracks the entire progress, timeline, phases, changes, lineage, each piece of each core" · "cores only." The cores
// themselves answer: core.exe line (Emerge core.spec.eg LN1) reads every core in the repo's folders, its database checked link by link. Read only.
// Kept until a database of one of those cores changes; while it is read again the last answer is given, said as old.
const _lines = new Map();   // dirs -> { at, stamp, answer, reading }
const _lists = (o) => {
  if (!o || typeof o !== 'object' || Array.isArray(o)) return o;
  if ('_list' in o) { const l = []; for (let i = 0; i < o._list; i++) l.push(_lists(o['i' + i])); return l; }
  const r = {}; for (const k of Object.keys(o)) r[k] = _lists(o[k]); return r;
};
/** the folders whose cores are the repo's: a project's own folder; a system's folders in Nexus (core: raid, which holds the rest) */
export function lineDirs(d, repo) {
  if (repo.nexusSelf) {
    const SYS = _req('../../../../lib/nexus-self/systems.js'), name = repo.nexusSelf.system;
    const s = name && SYS.SYSTEMS.find((x) => x.name === name);
    const dirs = (s && s.dirs && s.dirs.length ? s.dirs : ['raid']);
    return dirs.map((x) => path.join(SYS.ROOT, x)).filter((x) => fs.existsSync(x));
  }
  const r = pipelineOf(d, repo.uuid);
  return r && r.dir && fs.existsSync(r.dir) ? [r.dir] : [];
}
/** when any of the cores last wrote to its database */
function _stamp(cores) {
  let s = 0;
  for (const c of cores || []) { for (const f of ['', '/ledger.now.eg', '/ledger.eg']) { try { s = Math.max(s, fs.statSync(path.join(c.dir, `${c.name}.database`) + f).mtimeMs); } catch (_) {} } }
  return s;
}
function _readLine(d, dirs, key) {
  const was = _lines.get(key) || {};
  if (was.reading) return was.reading;
  const exe = path.join(d.root, 'emerge', 'emerge', 'lang', 'native', 'bin', 'core.exe'), t0 = Date.now();
  const p = new Promise((resolve) => execFile(exe, ['line', ...dirs.map((x) => x.replace(/\\/g, '/')), 'last', '120'], { cwd: d.root, windowsHide: true, timeout: 120000, maxBuffer: 256e6, encoding: 'latin1' }, (e, out, se) => {
    const a = _lists(answerOf(out));
    const ans = a && a.ok === true ? { ok: true, cores: a.cores || [], ms: Date.now() - t0 } : { ok: false, why: String((a && a.why) || (e && e.message) || se || 'core.exe gave no answer').slice(0, 400), cores: [] };
    _lines.set(key, { at: Date.now(), stamp: _stamp(ans.cores), answer: ans, reading: null });
    resolve(ans);
  }));
  _lines.set(key, { ...was, reading: p });
  return p;
}
/** lineOf(d, repo) → { ok, dirs, cores, ms, old } */
export async function lineOf(d, repo, again = false) {
  const dirs = lineDirs(d, repo);
  if (!dirs.length) return { ok: true, dirs, cores: [], why: 'no core yet: Build lays it' };
  const key = dirs.join('|'), was = _lines.get(key);
  if (was && was.answer && !again) {
    if (_stamp(was.answer.cores) === was.stamp) return { ...was.answer, dirs, old: false };
    _readLine(d, dirs, key);
    return { ...was.answer, dirs, old: true };
  }
  return { ...(await _readLine(d, dirs, key)), dirs, old: false };
}
