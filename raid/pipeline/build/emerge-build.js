'use strict';
/**
 * raid/pipeline/build/emerge-build.js — a phase built in Emerge by the local models, run by COS, outside Idearium (DB5's first slice).
 * Map: docs/2026-11-20-pipeline-components-to-pillar-phasemap.spec DB5 (the build moves to COS); docs/2026-10-17-pieces-not-order-phasemap.spec EMB3.
 *
 * James, 2026-11-21: "okay. get it to code from end to end. we need that proof that its working." · on taking Idearium out of the path for the
 * proof (it froze mid-build at 08:01 and 13:05, its thread waiting with no CPU and no child): "okay. do it."
 *
 * Nothing here is new behaviour: each step is Nexus's own module, called the way Idearium's _phaseBuild calls it.
 *   plan       lib/phase-plan.js derivePlan        the phase's own words give the file and its signatures; no model
 *   test       lib/test-first.js fromExamples      the phase's examples become its test; no model
 *   code       cos/build/rung.cjs (PC33 slice 2) skeleton, one gap per function, the ladder smallest first (Ollama's job route)
 *   expect     lib/expectation-tests.js run         the rung's check: the module's exports, as planned
 *   proof      the examples test, run against what the rung built, in a scratch folder (nothing written into Nexus unless --land)
 * Every step is a row in cos/data/build/<run>.jsonl (persistence: the run resumes from its rows and the gap files, never from memory).
 *
 *   node cos/build/emerge-build.js --map docs/….spec --phase EMB3_the_autocorrect [--ladder m1,m2,m3] [--land] [--repo nexus-id-repo-50f0890c]
 */
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http');
const { spawnSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..', '..');
const arg = (k, d = null) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : (process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : true); };
// 2026-11-29: a build whose examples pass lands its module into Nexus unless told --land off. Before, it landed only with --land, which the
// build pipeline never passed: PC37 passed its examples on 11-27 and its chain.eg stayed in a temp folder, so nothing the pipeline built was kept.
const MAP = arg('map'), PHASE = arg('phase'), REPO = arg('repo', 'nexus-id-repo-50f0890c'), LAND = String(arg('land', 'on')) !== 'off';
const LADDER = String(arg('ladder', 'huihui_ai/qwen2.5-coder-abliterate:3b,huihui_ai/llama3.2-abliterate:3b,huihui_ai/smallthinker-abliterated:3b')).split(',').map((s) => s.trim()).filter(Boolean);
// James, 2026-11-23: "each step builds upon the last". --pieces <file.json>: the phase's small pieces, each [{ name, sig, ret, does, body }], already written and passed: no model is asked again
const PIECES = arg('pieces') ? JSON.parse(fs.readFileSync(arg('pieces'), 'utf8')) : null, pieceBody = (gap) => { const p = (PIECES || []).find((x) => x.name === gap); if (!p) throw new Error('no piece ' + gap); return p.body; };
const OLLAMA = Number(arg('ollama-port', 3749)), TASKS = arg('tasks', path.join(ROOT, 'raid', 'data', 'build', 'tasks'));
const ADVERSARIES = String(arg('adversaries', '')).split(',').map((x) => x.trim()).filter(Boolean);
if (!MAP || !PHASE) { console.error('usage: --map <docs/….spec> --phase <PHASE_ID> [--ladder a,b,c] [--land]'); process.exit(2); }

// 2026-11-29: the time alone collided: builds the pipeline starts together began in the same millisecond and wrote into one record
// (cbuild-mx1o8z98 held PC39, RQ1 and PC41 at once, and PC39 "failed" on RQ1's test). The process id and a random tail make it one build's.
// · then his "Wouldn't UUIDs and ids work better for the backend": a real UUID (the prefix kept, every reader matches cbuild-*.jsonl);
// one id per build, the one the id ledger (RQ2) joins on
const RUN = `cbuild-${require('crypto').randomUUID()}`, LOG = path.join(ROOT, 'raid', 'data', 'build', RUN + '.jsonl');
// the phase, read the way Idearium reads it (2026-11-26, the first scheduled run: GW0's and OL1's maps each had one loose line elsewhere,
// strict YAML refused the whole map, and the phase was never read): the whole map strictly first; failing that, Loom's phase reader finds
// the phase's own lines and only that block is parsed; failing that, Loom's fields (its sentence, its files, its spec modules) stand in
function readPhase(mapText) {
  const Y = require('js-yaml');
  try { const doc = Y.load(mapText); const ph = ((doc && (doc.spec || doc).phases) || (doc && doc.phases) || {})[PHASE]; if (ph) return ph; } catch (_) {}
  let lp = null; try { lp = require(path.join(ROOT, 'loom', 'scanners', 'phasemap-map.js')).parsePhasemapText(mapText, MAP).find((p) => p.id === PHASE); } catch (_) {}
  if (!lp) return null;
  try { const lines = mapText.split(/\r?\n/).slice(lp.line - 1, lp.bodyEnd); const ind = (lines[0].match(/^\s*/) || [''])[0].length;
    const doc = Y.load(lines.map((l) => l.slice(Math.min(ind, (l.match(/^\s*/) || [''])[0].length))).join('\n')); if (doc && doc[PHASE]) return doc[PHASE]; } catch (_) {}
  return { does: lp.name || '', files: lp.files || [], blocks: lp.blocks || [], depends_on: lp.dependsOn || [], readBy: 'loom' };
}
fs.mkdirSync(path.dirname(LOG), { recursive: true });
const row = (state, o = {}) => { const r = { run: RUN, map: MAP, phase: PHASE, state, ...o, ts: Date.now() }; fs.appendFileSync(LOG, JSON.stringify(r) + '\n'); console.log(`[${new Date().toLocaleTimeString()}] ${state}${o.note ? ' — ' + o.note : ''}`); };
// EMB8 (2026-12-01) — James: "like it shouldn't contintinue without solving soft, constraints and hard ones when applicable. iterative action
// only" · then: "that should be a gate condition option. not hardcoded. faults and failure modes are first priority data" · "the gates are
// supposed to be the most intelligent part". The builder only MEASURES each step (cos/build/steps.eg: examples unread, what the plan lacks, red
// pieces, unwritten names). Whether the step goes on is its GATE's: a COS gate type chosen per step (shipped: cos/pipeline/types/build-*.gatetype;
// or --gates '{"pieces":"<type>"}', or the phase's own gates: map; "none" skips a step's gate, said), decided by COS for real through
// POST /api/cos/gates/decide: its context kept (the same reason twice is a gap), and a closed gate files its fault with Cortex first. COS not
// answering: the step stops, said, never passed unchecked. Every gate is a row of the build's record.
const GATE_DEFAULTS = { read: 'build-read', plan: 'build-plan', pieces: 'build-pieces', defined: 'build-defined', constraints: 'build-constraints' };
const GATE_ARG = (() => { try { return arg('gates') ? JSON.parse(String(arg('gates'))) : {}; } catch (_) { return {}; } })();
let GATE_TYPES = { ...GATE_DEFAULTS, ...GATE_ARG };
const setPhaseGates = (ph) => { if (ph && ph.gates && typeof ph.gates === 'object' && !Array.isArray(ph.gates)) GATE_TYPES = { ...GATE_DEFAULTS, ...ph.gates, ...GATE_ARG }; };
// EMB8 / PC40a (2026-12-02) — James: "yes and i want the method listed when they solve a problem with my framework methods, a agent tool or a
// system." The way this build was asked (--way, from build-phase.js: his framework step, a tool, a system, a model) and its method (--method
// <framework>:<step>, resolved by COS's method.eg: the text reaches the heal's diagnosis and every piece's context). What solved it is listed:
// the way, the agent tools the models used (from the tool door's log), the systems, the models that wrote the passed pieces (cos/build/ways.eg).
const WAY = (() => { try { return arg('way') ? JSON.parse(String(arg('way'))) : null; } catch (_) { return null; } })();
const METHOD = arg('method') ? String(arg('method')) : null;
let METHOD_TEXT = '';
const TOOLS_USED = new Set(), SYSTEMS_USED = new Set();
// 2026-12-02 — James: "if a system is down and causes a failure mode, it needs to be included in the failuremode log. rfr2 is meant to track the
// cause and the effect". The system this build saw down (declared from what it saw, never guessed: RFR2's C-1) rides on the next red gate's
// fault as its cause; COS itself not answering is filed straight with Cortex (COS cannot file it), its cause COS.
let CAUSE = null;
const CORTEX_PORT = Number(arg('cortex-port', 3748));
const fileWithCortex = (body) => new Promise((res) => { const b = JSON.stringify(body); const q = http.request({ host: '127.0.0.1', port: CORTEX_PORT, path: '/api/failure-modes', method: 'POST', timeout: 20000, headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(b) } }, (r) => { let t = ''; r.on('data', (c) => t += c); r.on('end', () => { try { res(JSON.parse(t)); } catch (_) { res({ ok: false, error: 'not JSON' }); } }); }); q.on('error', (e) => res({ ok: false, error: e.code || e.message })); q.on('timeout', () => { q.destroy(); res({ ok: false, error: 'no answer in 20 s' }); }); q.write(b); q.end(); });
const WAYS_EG = { _w: null, get w() { if (!this._w) { const RT = require(path.join(ROOT, 'emerge', 'emerge', 'lang', 'runtime.js')); this._w = require('./eg-build/ways.js')(RT.createRuntime({ file: path.join(__dirname, 'ways.eg') })); } return this._w; } };
const plainOf = (v) => JSON.parse(JSON.stringify(v, (k, x) => (x instanceof Map ? Object.fromEntries(x) : x)));
const methodsOf = (models) => plainOf(WAYS_EG.w.methods_of(WAY || (METHOD ? { kind: 'framework', ref: METHOD } : null), [...TOOLS_USED], [...SYSTEMS_USED], models || []));
// EMB8 (2026-12-02): the gate's tools and context (build-pieces.gatetype, his own copy in COS's data first) and the budget (cos/build/context.eg)
const CONTEXT_EG = { _x: null, get x() { if (!this._x) { const RT = require(path.join(ROOT, 'emerge', 'emerge', 'lang', 'runtime.js')); this._x = require('./eg-build/context.js')(RT.createRuntime({ file: path.join(__dirname, 'context.eg') })); } return this._x; } };
function gateType(id) { for (const f of [path.join(ROOT, 'cos', 'data', 'manager', 'pipeline', 'gate-types', id + '.gatetype'), path.join(ROOT, 'raid', 'pipeline', 'types', id + '.gatetype')]) { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (_) {} } return null; }
// the gate's work surface: one node file per gap (cos/data/build/surface/<phase>/<gap>.surface): what the tools found, and each ask's size
const SURF_DIR = path.join(ROOT, 'raid', 'data', 'build', 'surface', String(PHASE || 'phase').replace(/[^\w.-]/g, '_'));
const surfFile = (gap) => path.join(SURF_DIR, String(gap || 'gap').replace(/[^\w.:-]/g, '_').replace(/:/g, '~') + '.surface');
function surfaceOf(gap) { try { const n = JSON.parse(fs.readFileSync(surfFile(gap), 'utf8')); return n.payload || { entries: [], asks: [] }; } catch (_) { return { entries: [], asks: [] }; } }
function surfaceAdd(gap, entries, ask) {
  try { const s = surfaceOf(gap); s.entries = [...(s.entries || []), ...entries.map((e) => ({ ...e, at: Date.now(), run: RUN }))].slice(-200); s.asks = [...(s.asks || []), { ...ask, at: Date.now(), run: RUN }].slice(-200);
    fs.mkdirSync(SURF_DIR, { recursive: true }); const env = require(path.join(ROOT, 'lib', 'node-export.js')).wrap('gate', `${PHASE}/${gap}`, s, { context: `the work surface of ${gap} (${PHASE})`, intent: 'what the tools found for this piece, and each ask\'s size', system: 'cos' });
    const f = surfFile(gap), tmp = f + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(env)); fs.renameSync(tmp, f); } catch (e) { row('surface-not-written', { gap, note: e.message }); } }
function toolPlan(prompt) {
  const ty = gateType('build-pieces') || {}, tools = Array.isArray(ty.tools) ? ty.tools : [], c = ty.context || {};
  const size = Number(arg('context', c.size || 4096)), per = Number(c.perToolCall || 300), calls = Number(c.maxToolCalls || 3), room = Number(c.answerRoom || 1024) + per * calls;
  if (!tools.length) return { tools: [], why: 'the gate names no tools', budget: size - room, used: 0, maxCalls: calls, perCallChars: per * 4 };
  const X = CONTEXT_EG.x, plain = (v) => JSON.parse(JSON.stringify(v, (k, x) => (x instanceof Map ? Object.fromEntries(x) : x)));
  const items = [{ id: '__brief', required: true, text: prompt }, ...tools.map((t) => ({ id: t.name, tokens: Number(t.tokens) || 400, relevance: plain(X.relevance(String(t.about || t.name), prompt)) }))];
  const f = plain(X.fit(items, size, room, 0));
  const take = f.take.filter((id) => id !== '__brief');
  const why = !f.fits ? `the brief alone (${f.used} tokens) is over the budget (${f.budget}): asked plainly` : take.length ? '' : `no tool fits beside the brief (${f.used} of ${f.budget} tokens): ${f.kept.map((k) => k.id + ' ' + k.why).join(', ')}`;
  return { tools: f.fits ? take : [], why, budget: f.budget, used: f.used, kept: f.kept, maxCalls: calls, perCallChars: per * 4 };
}
const STEPS = { _g: null, _c: null, _k: null,
  get gates() { if (!this._g) { const RT = require(path.join(ROOT, 'emerge', 'emerge', 'lang', 'runtime.js')); this._g = require('./eg-build/steps.js')(RT.createRuntime({ file: path.join(__dirname, 'steps.eg'), loadModule: (abs, r) => require(abs.replace(/\.eg$/, '.js'))(r) })); } return this._g; },   // its use of gate.eg loads gate.js beside it
  get check() { if (!this._c) { const RT = require(path.join(ROOT, 'emerge', 'emerge', 'lang', 'runtime.js')); this._c = require(path.join(ROOT, 'raid', 'automation', 'eg-build', 'constraints.js'))(RT.createRuntime({ file: path.join(ROOT, 'raid', 'automation', 'constraints.eg') })); } return this._c; },
  known() { if (!this._k) { const RT = require(path.join(ROOT, 'emerge', 'emerge', 'lang', 'runtime.js')); this._k = Object.keys(RT.createRuntime({ file: path.join(__dirname, 'steps.eg') }).b || {}); } return this._k; } };
async function stepGate(step, g, extra = {}) {
  const type = GATE_TYPES[step];
  if (type === 'none') { row('gate-skipped', { step, note: `${step}: its gate is set to none (measured: ${g.why})`, measured: g, ...extra }); return true; }
  if (!type) { row('gate-refused', { step, note: `${step}: no gate type is set for this step; nothing goes on unchecked`, measured: g, ...extra }); return false; }
  const output = g.counts ? { ...g.counts, why: g.why, ...(g.methods ? { methods: g.methods } : {}) } : { missing: g.solved ? 0 : Math.max(1, (g.missing || g.red || g.holes || []).length), why: g.why, ...(g.methods ? { methods: g.methods } : {}),
    ...(g.missing ? { lacks: g.missing } : {}), ...(g.red ? { red: g.red } : {}), ...(g.holes ? { holes: g.holes, by: g.by } : {}) };
  if (!g.solved && CAUSE) output.cause = CAUSE;
  const r = await cosCall('POST', '/api/cos/gates/decide', { gate: { type }, output, pipeline: `cos-build:${PHASE}`, task: `${PHASE}:${step}`, run: RUN });
  const d = r && r.decision;
  if (!d) { const why = `COS did not decide the gate ${type} (${(r && r.error) || 'no answer on :' + COS_PORT})`;
    const f = await fileWithCortex({ faultClass: 'gate-undecided', where: `${PHASE}:${step}`, source: 'cos.build', system: 'raid/pipeline/build', summary: why, cause: { system: 'cos', kind: r && r.error ? 'error' : 'down', why }, effect: { system: 'raid/pipeline/build', where: `${PHASE}:${step}` }, evidence: { measured: g, run: RUN } });
    row('fault-filed', { step, note: `${why}: filed with Cortex, its cause COS (${f && f.ok ? 'answered' : 'not filed: ' + ((f && f.error) || '?')})` });
    row('gate-refused', { step, gate: type, note: `${step}: COS did not decide its gate ${type} (${(r && r.error) || 'no answer on :' + COS_PORT}); the step stops here, never passed unchecked`, measured: g, ...extra }); return false; }
  const open = d.outcome === 'open'; STEPS.last = d.outcome;   // a gap holds: the caller does not heal the same way again
  row(open ? 'gate-passed' : 'gate-refused', { step, gate: type, outcome: d.outcome, note: `${step} (${type}): ${g.why}${open ? '' : ' — ' + d.outcome + ': ' + d.why}`, saw: d.saw, actions: d.actions, measured: g, ...extra });
  return open;
}

// the Ollama system's job route (its door records every call on the tape): post, then poll until it answers
const call = (method, p, body, ms = 30000) => new Promise((res, rej) => { const b = body ? JSON.stringify(body) : null;
  const q = http.request({ host: '127.0.0.1', port: OLLAMA, path: p, method, timeout: ms, headers: b ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(b) } : {} }, (r) => { let t = ''; r.on('data', (c) => t += c); r.on('end', () => { try { res(JSON.parse(t)); } catch (_) { res(null); } }); });
  q.on('timeout', () => { q.destroy(); rej(new Error('the Ollama system did not answer in ' + ms + ' ms')); }); q.on('error', rej); if (b) q.write(b); q.end(); });
// a retry is asked less deterministically (2026-11-24: at 0.1 the 3b wrote one refused body 9 times in a row): try 1 at 0.1, then 0.5, then 0.9
// 2026-11-24: COS puts the Ollama system to sleep when idle and wakes it on its own schedule; a job in flight was lost with the process and the
// builder waited out its 15 minutes. So the system is woken through COS before each question, and a job that disappears is asked again.
const COS_PORT = Number(arg('cos-port', 7799));
const cosCall = (method, p, body) => new Promise((res) => { const b = body ? JSON.stringify(body) : null; const q = http.request({ host: '127.0.0.1', port: COS_PORT, path: p, method, timeout: 60000, headers: b ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(b) } : {} }, (r) => { let t = ''; r.on('data', (c) => t += c); r.on('end', () => { try { res(JSON.parse(t)); } catch (_) { res(null); } }); }); q.on('error', () => res(null)); q.on('timeout', () => { q.destroy(); res(null); }); if (b) q.write(b); q.end(); });
// 2026-12-03 — James: "we need the pipeline building consistencly, or end to end at all ... end state firsy". EMB3's build (cbuild-bb76557b) lost
// the bridge twice mid-run ("ollama-woken", "job-lost"): COS stops an on-demand system after 10 min with no activity, and activity is counted only
// when COS is asked (start, touch), never when the build talks to :3749 itself. Each ask now tells COS the bridge and the asked model's engine are
// in use (a touch, at most once a minute each), so a build in progress is never idle.
let AWAKE_MODEL = null; const _touchedAt = {};
const keepAwake = () => { const now = Date.now(), names = (VIA === 'bridge' ? ['ollama-bridge'] : []).concat(AWAKE_MODEL ? ['model-' + String(AWAKE_MODEL).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')] : []);
  for (const n of names) { if (_touchedAt[n] && now - _touchedAt[n] < 60000) continue; _touchedAt[n] = now; cosCall('POST', '/api/cos/systems/' + n + '/touch', { by: 'rule:emerge-build' }).catch(() => null); } };
async function wakeOllama() {
  if (await call('GET', '/health', null, 3000).catch(() => null)) { keepAwake(); return true; }
  // through RAID, with its evidence (his, 2026-11-25: "everything should be routing through raid"): the start a rule asks for is RAID's to
  // approve, and a start with no proof was refused, which left the bridge down mid-run (EMB10 run e1968c61); the proof is what was measured
  const proof = { kind: 'measured', decidedBy: 'raid/pipeline/build/emerge-build.js', health: 'no answer from the bridge on :3749/health within 3 s', waiting: 'a model call of this build', map: MAP, phase: PHASE, runId: RUN, why: 'the build needs the model bridge to ask its next model; it is down', at: Date.now() };
  // 2026-11-29 — James: "it needs to fucking figure it out". Found: the bridge is put to sleep when idle, and its start needs RAID's yes; with
  // Cortex under memory pressure RAID did not answer, and every model call of the build stopped there (RF0b, cbuild-0c305543). A sleeping
  // system is woken by COS's own touch (what lib/nexus-client.js does for the same case): first that; the RAID-approved start only if touch fails.
  const t = await cosCall('POST', '/api/cos/systems/ollama-bridge/touch', { by: 'rule:emerge-build' }).catch(() => null);
  let r = t && t.ok ? t : null;
  if (!r) { r = await cosCall('POST', '/api/cos/systems/ollama-bridge/start', { by: 'rule:emerge-build', reason: proof.why, proof }).catch((e) => ({ ok: false, error: e.message }));
    if (r && r.ok === false) row('raid-refused', { note: 'RAID did not approve waking the bridge: ' + (r.error || 'no answer') }); }
  for (let i = 0; i < 30; i++) { await new Promise((r) => setTimeout(r, 2000)); if (await call('GET', '/health', null, 3000).catch(() => null)) { row('ollama-woken', { note: 'the Ollama system was asleep; woken through COS' }); return true; } }
  // 2026-12-02 (his "if a system is down and causes a failure mode, it needs to be included in the failuremode log"): the cause, as seen
  CAUSE = { system: 'ollama-bridge', kind: 'down', why: `no answer on :${OLLAMA}/health, and waking it through COS did not bring it up` };
  row('system-down', { note: `the model server (ollama-bridge) is down: ${CAUSE.why}`, cause: CAUSE });
  return false;
}
// 2026-11-26: a short answer is asked for with a cap (DeepSeek wrote 29,776 characters for "one line per function" and held the build 20 minutes)
const SHORT = /(^|:)(signatures|examples)$/;
// 2026-11-26 — James: "Yes, wire the build" (after the 3b found and used read_file through inference). A piece's question goes through the
// model server's tool door in discover mode: the model may search the tools ("read file", "axiom") and read what it needs, up to 4 steps,
// before it answers. Short asks (signatures, examples) and diagnoses stay plain; a tool run that fails or answers nothing falls back to the
// plain ask, said, so a build is never worse off. --tools off turns it off.
const TOOLS_ON = String(arg('tools', 'on')) !== 'off';
// text that is the model server's own error, never a model's answer (2026-12-02: it reached a body and broke the compile)
const SERVER_ERR = /context size has been exceeded|exceeds the available context size|model produced output that does not match/i;
// 2026-12-03 — James: "dont need the bridge decouple otr" (read as "decouple it"; said while the coder was fixing the bridge's lost jobs). Each
// model already runs as its own engine under COS (system model-<slug>, a llama-server on its own port, SR2/PC20); the bridge only relayed to it.
// So the build asks the engine itself: COS wakes it (touch, the system registry's door) and names its port; the ask goes to the engine's own
// route (/v1/chat/completions). Nothing in between to stop, lose a job or eat RAM. --via bridge keeps the old path (§0.3, nothing lost).
const VIA = String(arg('via', process.env.NEXUS_BUILD_VIA || 'engine'));
const engineOf = (model) => 'model-' + String(model || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const _enginePort = {};
const httpJson = (port, method, p, body, ms) => new Promise((res, rej) => { const b = body ? JSON.stringify(body) : null;
  const q = http.request({ host: '127.0.0.1', port, path: p, method, timeout: ms, headers: b ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(b) } : {} }, (r) => { let t = ''; r.on('data', (c) => t += c); r.on('end', () => { let j = null; try { j = JSON.parse(t); } catch (_) {} res({ status: r.statusCode, json: j, text: t }); }); });
  q.on('timeout', () => { q.destroy(); rej(new Error('the engine did not answer in ' + ms + ' ms')); }); q.on('error', rej); if (b) q.write(b); q.end(); });
/** the model's engine up, through COS: its port from the system registry, woken by a touch, waited for on its own /health */
async function wakeEngine(model) {
  const name = engineOf(model);
  // 2026-12-03 (run daa09a89): COS answered slowly once and the qwen coder's engine was taken for unknown, so the ladder's first model was skipped.
  // The lookup is asked up to three times, then from COS's whole list, before an engine is said unknown
  for (let k = 0; k < 3 && !_enginePort[name]; k++) {
    const v = await cosCall('GET', '/api/cos/systems/' + encodeURIComponent(name)).catch(() => null); const s = v && (v.system || v); if (s && s.port) { _enginePort[name] = Number(s.port); break; }
    const all = await cosCall('GET', '/api/cos/systems').catch(() => null); const hit = all && (all.systems || []).find((x) => x && x.name === name); if (hit && hit.port) { _enginePort[name] = Number(hit.port); break; }
    await new Promise((r) => setTimeout(r, 5000));
  }
  const port = _enginePort[name]; if (!port) { CAUSE = { system: name, kind: 'unknown', why: `COS knows no engine ${name} for ${model}` }; row('system-down', { note: CAUSE.why, cause: CAUSE }); return null; }
  const up = async () => { try { const h = await httpJson(port, 'GET', '/health', null, 3000); return h.status === 200; } catch (_) { return false; } };
  if (await up()) { keepAwake(); return port; }
  await cosCall('POST', '/api/cos/systems/' + encodeURIComponent(name) + '/touch', { by: 'rule:emerge-build' }).catch(() => null); _touchedAt[name] = Date.now();
  for (let i = 0; i < 90; i++) { await new Promise((r) => setTimeout(r, 2000)); if (await up()) { row('engine-woken', { model, note: `${name} was asleep; woken through COS (:${port})` }); return port; } }
  CAUSE = { system: name, kind: 'down', why: `no answer on :${port}/health after a touch through COS and 3 minutes` }; row('system-down', { note: `the engine ${name} is down: ${CAUSE.why}`, cause: CAUSE });
  return null;
}
const _ctx = {};
async function engineCtx(model) { const name = engineOf(model); if (_ctx[name]) return _ctx[name]; const port = await wakeEngine(model); if (!port) return 0;
  try { const r = await httpJson(port, 'GET', '/props', null, 5000); const n = Number((((r.json || {}).default_generation_settings) || {}).n_ctx) || 0; if (n) _ctx[name] = n; return n; } catch (_) { return 0; } }
// EMB11 d (his "Both", 2026-12-03: the stream mid-answer too). The engine's answer is read as it streams; the first finished line that a promoted
// rule (cos/build/stream.eg first_hit) would rewrite stops it, and the engine continues from everything before it with that line corrected,
// given as the start of its own answer (an assistant prefix it carries on), not as a comment (2026-11-23: a comment changed nothing). Said each
// time; at most two stops an answer. Resolves { text, hit } or { text } when it ran to the end.
function streamUntilHit(port, body, rules, S, ms) {
  return new Promise((res, rej) => { const b = JSON.stringify({ ...body, stream: true }); let text = '', buf = '', done = false, lineAt = 0, pre = (() => { const m = (body.messages || []).slice(-1)[0] || {}; return m.role === 'assistant' ? String(m.content || '') : ''; })(), fence = (pre.match(/^\s*```/gm) || []).length % 2 === 1, seenFence = /^\s*```/m.test(pre);
    const q = http.request({ host: '127.0.0.1', port, path: '/v1/chat/completions', method: 'POST', timeout: ms, headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(b) } }, (r) => {
      if (r.statusCode >= 400) { let t = ''; r.on('data', (c) => t += c); r.on('end', () => rej(new Error('the model server answered with an error, not code: ' + t.slice(0, 200)))); return; }
      r.on('data', (c) => { if (done) return; buf += c; let k;
        while ((k = buf.indexOf('\n')) >= 0) { const ln = buf.slice(0, k).trim(); buf = buf.slice(k + 1); if (!ln.startsWith('data:')) continue; const d = ln.slice(5).trim(); if (d === '[DONE]') continue;
          let j = null; try { j = JSON.parse(d); } catch (_) { continue; } text += String(((((j.choices || [])[0]) || {}).delta || {}).content || '');
          let nl; while ((nl = text.indexOf('\n', lineAt)) >= 0) { const line = text.slice(lineAt, nl);
            // only code is read: inside a fence, or (no fence yet) an indented or keyword line; prose ("Here's the body") never spends a stop
            if (/^\s*```/.test(line)) { fence = !fence; seenFence = true; lineAt = nl + 1; continue; }
            const code = fence || (!seenFence && /^(\s+\S|(var|let|if|for|while|return|fn)\b)/.test(line));
            const hit = code ? S.first_hit(line, rules) : null;
            if (hit) { done = true; q.destroy(); return res({ text: text.slice(0, lineAt), line, fixed: String(S.apply_rules(line, rules)), hit: { before: String(hit.before), after: String(hit.after) } }); }
            lineAt = nl + 1; } } });
      r.on('end', () => { if (!done) { done = true; res({ text }); } }); });
    q.on('timeout', () => { q.destroy(); if (!done) rej(new Error('the engine did not answer in ' + ms + ' ms')); }); q.on('error', (e) => { if (!done) rej(e); }); q.write(b); q.end(); });
}
/** the contract with the engine: one question, one answer; a dropped call is asked again (twice), and a server error is never taken for code */
async function askEngine(prompt, model, gap, tryNo, again = 0) {
  const port = await wakeEngine(model); if (!port) throw new Error('the engine for ' + model + ' is not up and COS could not wake it');
  const t0 = Date.now(), short = SHORT.test(String(gap || ''));
  const body = { model, messages: [{ role: 'user', content: prompt }], temperature: Math.min(0.9, 0.1 + 0.4 * Math.max(0, (Number(tryNo) || 1) - 1)), max_tokens: short ? 600 : 1500, ...(short ? { repeat_penalty: 1.15 } : {}) };
  // EMB11 d: a piece's body, with rules promoted, is read as it streams (not signatures, examples or diagnoses: those are not Emerge)
  const SN = (() => { try { return process.env.EMERGE_RUNG_STREAM === '0' || short || /^diagnose:/.test(String(gap || '')) ? null : require('./rung.cjs').streamNow(); } catch (_) { return null; } })();
  if (SN && SN.S && SN.rules.length) {
    let prefix = '';
    try {
      for (let stop = 0; ; stop++) {
        const msgs = prefix ? [{ role: 'user', content: prompt }, { role: 'assistant', content: prefix }] : body.messages;
        const s = await streamUntilHit(port, { ...body, messages: msgs }, stop < 2 ? SN.rules : [], SN.S, 15 * 60000);
        if (!s.hit) { const text = prefix + s.text; if (SERVER_ERR.test(text)) throw new Error('the model server answered with an error, not code: ' + text.slice(0, 200));
          row('gap-answered', { gap, model, ms: Date.now() - t0, chars: text.length, via: 'engine', stops: stop }); return text; }
        prefix = prefix + s.text + s.fixed + '\n';
        row('stream-stopped', { gap, model, note: `stopped mid-answer at "${s.line.trim().slice(0, 80)}" (${s.hit.before} → ${s.hit.after}); asked to go on from it corrected` });
        SN.up({ kind: 'stopped', piece: String(gap || ''), model, before: s.hit.before, after: s.hit.after });
      }
    } catch (e) { if (/an error, not code/.test(e.message)) throw e; row('engine-retried', { gap, model, note: `the streamed answer failed (${e.message}); asked whole` }); }
  }
  let r; try { r = await httpJson(port, 'POST', '/v1/chat/completions', body, 15 * 60000); } catch (e) {
    if (again < 2) { row('engine-retried', { gap, model, note: `the call was dropped (${e.message}); asked again` }); return askEngine(prompt, model, gap, tryNo, again + 1); } throw e; }
  const err = r.json && r.json.error ? String(r.json.error.message || r.json.error) : (r.status >= 400 ? r.text.slice(0, 200) : '');
  if (err || r.status >= 400) throw new Error('the model server answered with an error, not code: ' + err.slice(0, 200));
  const text = String((((r.json || {}).choices || [])[0] || {}).message ? r.json.choices[0].message.content : '');
  if (SERVER_ERR.test(text)) throw new Error('the model server answered with an error, not code: ' + text.slice(0, 200));
  row('gap-answered', { gap, model, ms: Date.now() - t0, chars: text.length, via: 'engine' });
  return text;
}
async function ask(prompt, model, gap, tryNo = 1, again = 0) {
  AWAKE_MODEL = model || AWAKE_MODEL;
  if (VIA !== 'bridge') {
    // the gate holds the context (EMB8, his 2026-12-03 "gates hold the context"): what this gap's gate already knows rides with the ask, in the room left
    const surf = surfaceOf(gap), dg = surf.entries.length ? plainOf(CONTEXT_EG.x.digest(surf.entries, 600)) : null;
    let asked = dg && dg.text ? `What this gate already knows (its work surface, ${dg.facts} of ${dg.of} facts):\n${dg.text}\n\n${prompt}` : prompt;
    // the engine's own window (its /props n_ctx), never an assumed number (the bridge's gate assumed 4,096; the 3b's engine has 8,192): an ask
    // that would not fit with its answer's room drops the digest first, said; the brief itself is never cut blind, and one too big is said
    const room = (await engineCtx(model)) - (SHORT.test(String(gap || '')) ? 600 : 1500), tok = (s) => Math.ceil(s.length / 3.5);
    if (room > 0 && tok(asked) > room && asked !== prompt) { row('context-trimmed', { gap, model, note: `the digest left out: ${tok(asked)} tokens against the engine's room of ${room}` }); asked = prompt; }
    if (room > 0 && tok(asked) > room) row('context-over', { gap, model, note: `the brief alone is about ${tok(asked)} tokens; the engine has room for ${room}` });
    row('gap-asked', { gap, model, promptChars: asked.length, via: 'engine' });
    return askEngine(asked, model, gap, tryNo);
  }
  // EMB8 (2026-12-02) — James: "when it requests data should be injected into the gate not the model ... use dynamic context allocation per
  // gate". The gate (build-pieces.gatetype: tools, context) chooses which tools the model is offered, by relevance to the piece, within the
  // model's context (cos/build/context.eg fit): the brief first, then each tool while it fits, each tool call's answer reserved. Found on RQ2's
  // build the same day: discover mode offered the whole catalogue and every ask was 4,109-4,226 tokens against the 3b's 4,096, so it never
  // had the tools. What does not fit is said; a brief too big for any tool is asked plainly, said.
  const plan = TOOLS_ON && !SHORT.test(String(gap || '')) && !/^diagnose:/.test(String(gap || '')) && !again ? toolPlan(prompt) : null;
  if (plan && !plan.tools.length) row('tools-left-out', { gap, model, note: plan.why });
  if (plan && plan.tools.length) {
    row('gap-asked', { gap, model, promptChars: prompt.length, tools: plan.tools, budget: plan.budget, used: plan.used });
    if (await wakeOllama()) {
      const t0 = Date.now();
      // 2026-12-02 — James: "using the gates as work surfaces, and mental models as working memory ... have it learn to reduce context". What
      // earlier asks of this gap found with the tools is on the gate's work surface; the ask carries its digest (context.eg) in the room left
      const surf = surfaceOf(gap), room = Math.max(0, plan.budget - plan.used), dg = surf.entries.length ? plainOf(CONTEXT_EG.x.digest(surf.entries, Math.min(room, 600))) : null;
      const asked = dg && dg.text ? `What this gate already knows (its work surface, ${dg.facts} of ${dg.of} facts):\n${dg.text}\n\n${prompt}` : prompt;
      const r = await call('POST', '/api/jobs/tools', { prompt: asked, model, maxIterations: plan.maxCalls, tools: plan.tools, agent: 'cos.emerge-build', maxToolChars: plan.perCallChars }, 900000).catch((e) => ({ ok: false, error: e.message }));
      const used = ((r && r.toolCallLog) || []).map((c) => c.name + (c.result && c.result.error ? ' (error)' : ''));
      // every tool result lands on the gate's work surface (his "everything from the agent tools langs in the gate"), with the ask's size, to learn from
      surfaceAdd(gap, ((r && r.toolCallLog) || []).map((c) => ({ tool: String(c.name || '?'), said: String(c.result && (c.result.error || c.result.text || c.result.output || JSON.stringify(c.result)) || '').slice(0, 1500) })), { model, promptTokens: Math.ceil(asked.length / 4), digestFacts: dg ? dg.facts : 0, answered: !!(r && r.ok && String(r.text || '').trim()) });
      if (r && r.ok && SERVER_ERR.test(String(r.text || ''))) r.ok = false, r.error = 'the model server answered with an error: ' + String(r.text).slice(0, 160);
      if (r && r.ok && String(r.text || '').trim()) { for (const u of ((r && r.toolCallLog) || [])) if (u && u.name && !(u.result && u.result.error)) TOOLS_USED.add(String(u.name)); row('gap-answered', { gap, model, ms: Date.now() - t0, chars: String(r.text).length, tools: used }); return String(r.text); }
      row('tools-fell-back', { gap, model, note: `the tool run gave no answer (${(r && r.error) || 'empty'}${used.length ? '; used ' + used.join(', ') : ''}); asked plainly`, tools: used });
    }
  }
  row('gap-asked', { gap, model, promptChars: prompt.length });
  if (!(await wakeOllama())) throw new Error('the Ollama system is not up and COS could not wake it');
  const capped = SHORT.test(String(gap || '')) ? { num_predict: 600, repeat_penalty: 1.15 } : {};
  const q = await call('POST', '/api/jobs', { prompt, model, intent: 'build', meta: { source: 'cos.emerge-build', gap, phase: PHASE, run: RUN }, options: { temperature: Math.min(0.9, 0.1 + 0.4 * Math.max(0, (Number(tryNo) || 1) - 1)), ...capped } });
  const id = q && (q.jobId || (q.data && q.data.jobId)); if (!id) throw new Error('the Ollama system did not take the job: ' + JSON.stringify(q).slice(0, 200));
  let missing = 0;
  for (const until = Date.now() + 15 * 60000; Date.now() < until;) {
    await new Promise((r) => setTimeout(r, 3000));
    const g = await call('GET', '/api/jobs/' + encodeURIComponent(id), null, 10000).catch(() => null), j = g && (g.job || (g.data && g.data.job));
    // 2026-12-03 (OL5b; his "each contract to an agent needs to be fullfulled"): the bridge keeps its jobs on disk now (a running one is asked
    // again after a restart, under the same id; a waiting one is found while queued). So a job that does not answer is waited for through a
    // wake, never asked twice: it is lost only when the bridge is up and has no record of it at all (an answered 404, five times)
    if (!j) {
      const up = await wakeOllama().catch(() => false), known404 = g && g.ok === false && /not found/.test(String(g.error || ''));
      if (up && known404 && ++missing >= 5 && again < 2) { row('job-lost', { gap, note: 'the bridge is up and has no record of the job; asked again' }); return ask(prompt, model, gap, tryNo, again + 1); }
      continue;
    }
    missing = 0; keepAwake();   // a long job keeps the bridge and its model in use (at most a touch a minute each)
    if (j.status === 'complete' && SERVER_ERR.test(String(j.result || ''))) throw new Error('the model server answered with an error, not code: ' + String(j.result).slice(0, 200));   // 2026-12-02: "Context size has been exceeded" was written into lineage's body
    if (j.status === 'complete') { row('gap-answered', { gap, model, ms: j.durationMs || null, chars: String(j.result || '').length }); return String(j.result || ''); }
    if (j.status === 'failed' || j.status === 'cancelled') throw new Error('the Ollama job ' + j.status + ': ' + (j.error || ''));
  }
  throw new Error('the Ollama job did not finish in 15 minutes');
}

// EMB6, the end state first. James, 2026-11-23: "Every step can be broken down using end state first and a dag." · asked who writes it: "The 3b, I approve"
// · on the first run (0 of 25 guessed answers agreed with the code that exists), asked whether answers come from running that code: "Yes, record from code"
// --end-state: where the phase's file exists, the 3b writes only the calls (inputs); Nexus runs the existing code on each, in a throwaway folder, and
// records what it returns as the expected value, then runs the whole line again as a test (kept only if it agrees: no clock, no randomness).
// A call the code refuses, or one that says nothing a kept line has not, goes back to the 3b with what the code said: the next try's lesson.
// Where no file exists yet, the 3b writes the whole line (call == expected). Every answer is saved before it is checked; the form checks are
// test-first's own (examplesFrom, fromExamples, contradictions). Kept lines wait for his yes in the Lab; nothing enters the map here.
// A plan read from a file that exists names its exports only. Each export's parameters (never its body) are read from that file, or from its
// Emerge twin (<file>.eg, where the .js is only the adapter), so the rung can write the skeleton (EMB6, then EMB7: without it the rung fell back
// to the whole module at once and no template was ever asked). Deterministic, no model.
function withParams(srcPath, exports) {
  const read = (p) => { try { return fs.readFileSync(path.join(ROOT, p), 'utf8'); } catch (_) { return ''; } };
  const js = read(srcPath), eg = read(srcPath.replace(/\.[cm]?js$/, '.eg'));
  // James, 2026-11-24: "3b needs to do it's pices use nexus' systems and agent tools to outsource the reasoning". What a function is made of is
  // read by Nexus, not guessed by the 3b: the module's own functions its existing Emerge code calls, innermost first, go into its "does" line
  // (fix_code was broken down six deep as character work; its code is fix_semi(fix_bang(fix_logic(fix_equal(t)))), four pieces that pass)
  const names = exports.map((x) => String(x.name || '')).filter(Boolean);
  const usesOf = (n) => { const at = eg.search(new RegExp(`^[ \\t]*(?:pub[ \\t]+)?fn[ \\t]+${n}[ \\t]*\\(`, 'm')); if (at < 0) return [];
    const rest = eg.slice(at), nl = rest.indexOf('\n'), after = nl < 0 ? '' : rest.slice(nl + 1), end = after.search(/^[ \t]*(?:pub[ \t]+)?fn[ \t]+\w+[ \t]*\(/m), body = (end < 0 ? after : after.slice(0, end)).split('\n').filter((l) => !/^\s*\/\//.test(l)).join('\n');
    const hits = names.filter((m) => m !== n && new RegExp(`\\b${m}\\s*\\(`).test(body)); return hits.sort((a, b) => body.lastIndexOf(b + '(') - body.lastIndexOf(a + '(')); };
  // the module's own one-line spec above each fn (written from the phase's words: "// name(t: string) -> string — what it does") is the
  // piece's "does" when the plan gave none: Nexus reads its spec to the gate; the 3b is not left to guess from weak examples (fix_outside)
  const specOf = (n) => { const m = new RegExp(`^[ \\t]*//[ \\t]*${n}\\([^\\n]*?\\)[^\\n]*?—[ \\t]*([^\\n]+)\\n[ \\t]*(?:pub[ \\t]+)?fn[ \\t]+${n}[ \\t]*\\(`, 'm').exec(eg); return m ? m[1].trim() : ''; };
  exports = exports.map((e) => { const s = specOf(String(e.name || '')); return s && !e.does ? { ...e, does: s } : e; });
  exports = exports.map((e) => { const u = usesOf(String(e.name || '')); return u.length ? { ...e, does: (e.does ? String(e.does).replace(/\.?\s*$/, '. ') : '') + 'It is built from ' + u.join(', ') + ' (in that order: the first is applied first), functions of this module that already exist', uses: u } : e; });
  return exports.map((e) => {
    if (/\(/.test(e.signature || '')) return e; const n = String(e.name || '').replace(/[^\w$]/g, ''); if (!n) return e;
    const f = new RegExp(`^\\s*(?:pub\\s+)?fn\\s+${n}\\s*\\(([^)]*)\\)\\s*(?::\\s*(\\w+))?`, 'm').exec(eg);
    if (f) return { ...e, signature: `${n}(${f[1].replace(/\s+/g, ' ').trim()}) -> ${f[2] || 'any'}` };
    const m = new RegExp(`(?:function\\s*\\*?\\s*${n}|\\b${n}\\s*[:=]\\s*(?:async\\s+)?(?:function\\s*)?|^\\s*(?:async\\s+)?${n})\\s*\\(([^)]*)\\)`, 'm').exec(js);
    return m ? { ...e, signature: `${n}(${m[1].replace(/\s+/g, ' ').trim()})` } : e;
  });
}
// EMB8 (THE_CONTRACT_JOINS_THEM): each export's contract, its own examples, from the phase's end-state file (EMB6, recorded from the code);
// the rung puts them in that piece's brief. Waiting lines are used in a build that does not land; landing needs his yes on them (EMB6).
function withContracts(exports) {
  let lines = [];
  try { const rec = JSON.parse(fs.readFileSync(path.join(ROOT, 'raid', 'data', 'build', 'end-state', PHASE + '.json'), 'utf8'));
    lines = (rec.examples || []).filter((x) => x.status === 'waiting' || x.status === 'accepted').map((x) => x.line); } catch (_) {}
  // 2026-11-25 (his: "Passed but useful?" · "you need to be checking. And then it needs to be checking its own work"): a phase with no end-state
  // record gave its pieces no contract, so the rung's contract gate (EMB8: each piece run in Emerge against its own examples) never ran, and a
  // body that only compiled was called passed (EMB10's served_by, wrong 16 times). The phase's own example lines are each piece's contract.
  if (!lines.length) { try { lines = require(path.join(ROOT, 'lib', 'test-first.js')).examplesFrom(fs.readFileSync(path.join(ROOT, MAP), 'utf8'), PHASE) || []; } catch (_) { lines = []; } }
  // 2026-11-25: each piece's own sentence from its phase's does-text, when it has none: the 3b, told only a signature and examples full of JSON
  // text, tried to parse JSON (models.data, six parse_json helpers); the phase says served_by is true when the model list (its text) names the
  // file. The sentence runs from "name(" to where the next function's "name(" begins (a sentence may hold semicolons), or the paragraph's end.
  try { const ph = readPhase(fs.readFileSync(path.join(ROOT, MAP), 'utf8'));
    const t = String((ph && ph.does) || ''), names = exports.map((e) => e.name).filter(Boolean);
    const own = (n) => { const i = t.indexOf(n + '('); if (i < 0) return ''; let j = t.length;
      for (const m of names) { if (m === n) continue; const k = t.indexOf(m + '(', i + n.length); if (k > i && k < j) j = k; }
      const stop = /\.\s+[A-Z]/.exec(t.slice(i)); if (stop && i + stop.index + 1 < j) j = i + stop.index + 1;
      return t.slice(i, j).replace(/\s+/g, ' ').replace(/[;,\s]+$/, '').trim(); };
    // its own sentence wins: the plan gives every function the whole phase paragraph as its does (found in the prompt, run 9d326b0d)
    exports = exports.map((e) => { const o = own(e.name); return o ? { ...e, does: o } : e; }); } catch (_) {}
  if (!lines.length) return exports;
  return exports.map((e) => { const ex = lines.filter((l) => new RegExp(`^${e.name}\\s*\\(`).test(l)); return ex.length ? { ...e, contract: { ...(e.contract || {}), examples: ex } } : e; });
}
const END_STATE = !!arg('end-state'), ES_DIR = path.join(ROOT, 'raid', 'data', 'build', 'end-state');
function runCall(mod, line, want) {   // one child per call, cwd a throwaway folder; prints one JSON line
  const k = want === undefined ? line.length : line.search(/\)\s*==/), call = line.slice(0, want === undefined ? line.length : k + 1);
  // an Emerge build (<file>.eg.cjs) exports a loader, not its functions: it is loaded the way its adapter loads it, with Emerge's runtime
  // (the nearest _emerge/lang/runtime.js above it), and its values made plain (2026-11-24: required bare, every call was "not defined")
  const rt = (() => { for (let d = path.dirname(mod); d !== path.dirname(d); d = path.dirname(d)) { const f = path.join(d, '_emerge', 'lang', 'runtime.js'); if (fs.existsSync(f)) return f; } return null; })();
  const js = `const assert=require('assert');let m=require(${JSON.stringify(mod)});
if(typeof m==='function'&&${JSON.stringify(!!rt)}){const {createRuntime}=require(${JSON.stringify(rt || '')});m=m(createRuntime({file:${JSON.stringify(path.basename(mod).replace(/\.cjs$/, ''))},loadModule:(abs,r)=>require(abs.replace(/\\.eg$/,'.cjs'))(r)}));}
const plain=(v)=>Array.isArray(v)?v.map(plain):(v&&typeof v==='object'&&!(v instanceof Date)?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,plain(x)])):v);
for(const k of Object.keys(m||{})){const f=m[k];globalThis[k]=typeof f==='function'?(...a)=>plain(f(...a)):plain(f);}
const out=(o)=>process.stdout.write('\\n@@'+JSON.stringify(o));
Promise.resolve().then(()=>(${call})).then((a)=>{${want === undefined ? "out(a===undefined?{undef:true}:{v:a,json:JSON.stringify(a)})" : `try{assert.deepStrictEqual(a,(${want}));out({agrees:true})}catch(e){out({agrees:false})}`}},(e)=>out({err:String(e&&e.message||e).slice(0,300)}));`;
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'es-run-')), o = spawnSync(process.execPath, ['-e', js], { cwd: tmp, encoding: 'utf8', timeout: 15000 });
  const last = String(o.stdout || '').split('\n@@').pop(); try { return JSON.parse(last); } catch (_) { return { err: o.error ? 'did not finish in 15 s' : String(o.stderr || 'no answer').trim().split('\n').slice(-1)[0].slice(0, 300) }; }
}
async function endState({ ph, plan, src, mapText }) {
  const TF = require(path.join(ROOT, 'lib', 'test-first.js')), vm = require('vm'), file = path.join(ES_DIR, PHASE + '.json'),
    // EMB8: where the planned file is only an adapter (an ES module over an Emerge build), the built twin <file>.eg.cjs is what answers
    mod = (() => { const tw = path.join(ROOT, src.path.replace(/\.[cm]?js$/, '.eg.cjs')); return fs.existsSync(tw) ? tw : path.join(ROOT, src.path); })();
  // EMB8, --per-fn N: every function gets N examples of its own (its contract), not 3 for the whole phase
  const PER = Math.max(0, Number(arg('per-fn', 0)) || 0), fnOf = (l) => (/^(\w+)\s*\(/.exec(String(l)) || [])[1];
  fs.mkdirSync(ES_DIR, { recursive: true });
  const recorded = fs.existsSync(mod) && /\.c?js$/.test(src.path) && !runCall(mod, 'Object.keys(m)').err;   // the code exists and loads: its answers are recorded
  let rec = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null;
  if (rec && rec.method !== (recorded ? 'recorded' : 'guessed')) { fs.renameSync(file, file.replace(/\.json$/, `.${rec.method || 'guessed'}-${Date.now().toString(36)}.json`)); rec = null; }   // kept, never deleted
  rec = rec || { map: MAP, phase: PHASE, file: src.path, method: recorded ? 'recorded' : 'guessed', examples: [], answers: [] };
  const save = () => fs.writeFileSync(file, JSON.stringify(rec, null, 1));
  // what an answer says: its top-level plain fields (status, reason, ok, why…); two answers that say the same are one example, whatever else they echo
  const gist = (json) => { let v; try { v = JSON.parse(json); } catch (_) { return json; } if (!v || typeof v !== 'object' || Array.isArray(v)) return json;
    const s = Object.keys(v).sort().filter((k) => v[k] === null || typeof v[k] !== 'object').map((k) => [k, v[k]]); return s.length ? JSON.stringify(s) : json; };
  const saysOf = (x) => gist(String(x.line).replace(/^.*?\)\s*==\s*/, '')), live = () => rec.examples.filter((x) => x.status === 'waiting' || x.status === 'accepted');
  if (recorded) { const seen = new Set(); for (const x of rec.examples) { if (x.status !== 'waiting') continue; const g = saysOf(x); if (seen.has(g)) { x.status = 'nothing-new'; x.why = 'says what an earlier kept line says (checked again 2026-11-23)'; } else seen.add(g); } save(); }
  if (!PER && live().length >= 3) { row('end-state-kept', { note: `${live().length} examples already on disk; no model asked`, file }); return 0; }
  // a plan read from a file that exists names its exports only: each function's parameters are read from that same file (no model)
  const code = (() => { try { return fs.readFileSync(mod, 'utf8'); } catch (_) { return ''; } })();
  const fns = withParams(src.path, (src.exports || []).filter((e) => !/^_/.test(e.name || ''))).filter((e) => /\(/.test(e.signature || '')), names = new Set(fns.map((e) => e.name)), already = TF.examplesFrom(mapText, PHASE);
  if (!fns.length) { row('refused', { note: 'the plan gives no function signatures to write examples for' }); return 1; }
  const quote = (l) => `      - '${l.replace(/'/g, "''")}'`, TRIES = Math.max(1, Number(arg('tries', 4)) || 4);
  // the start of a function's code, from its own file (no model)
  function srcOf(nm) { const i = code.search(new RegExp(`(?:function\\s*\\*?\\s*${nm}\\s*\\(|\\b${nm}\\s*[:=]\\s*(?:async\\s+)?(?:function\\s*)?\\()`)); return i < 0 ? '' : code.slice(i, i + 900); }
  const liveOf = (nm) => live().filter((x) => fnOf(x.line) === nm), need = () => (PER ? fns.filter((e) => liveOf(e.name).length < PER) : fns), done = () => (PER ? !need().length : live().length >= 3);
  // deterministic first (2026-11-24, his "the primitives are the boundaries for the structure"): before asking the model, each function short
  // of examples is probed at its boundaries from a call it already has: one argument at a time made empty ("" / [] / 0), or a string replaced
  // by a value its list argument already holds. The code answers each; only an answer that says something new is kept. No model.
  if (recorded && PER) {
    const lit = (v) => JSON.stringify(v), probes = [];
    for (const e of need()) {
      for (const x of liveOf(e.name).slice(0, 2)) {
        const head = String(x.line).replace(/\s*==[\s\S]*$/, ''), inner = head.slice(head.indexOf('(') + 1, head.lastIndexOf(')'));
        let args; try { args = vm.runInNewContext(`[${inner}]`, {}, { timeout: 50 }); } catch (_) { continue; }
        if (!Array.isArray(args)) continue;
        args.forEach((a, i) => {
          const set = (v) => probes.push(`${e.name}(${args.map((b, j) => lit(j === i ? v : b)).join(', ')})`);
          if (typeof a === 'string') { set(''); for (const b of args) if (Array.isArray(b)) for (const el of b.slice(0, 2)) if (typeof el === 'string' && el !== a) set(el); }
          else if (Array.isArray(a)) set([]); else if (typeof a === 'number') set(0);
        });
      }
    }
    let kept = 0;
    for (const p of [...new Set(probes)]) { if (!need().some((e) => p.startsWith(e.name + '('))) continue; const { why, line } = judge(p); if (!why) { rec.examples.push({ line, by: 'nexus: a boundary probe', method: rec.method, status: 'waiting' }); kept++; } }
    if (kept) { save(); row('end-state', { note: `${kept} example(s) from boundary probes (no model); ${live().length} waiting for his yes`, file }); }
  }
  if (PER && done()) { row('end-state-kept', { note: `every function has ${PER} examples on disk; no model asked`, file }); return 0; }
  for (let n = rec.answers.length + 1; n <= TRIES && !done(); n++) {
    const lessons = rec.answers.flatMap((a) => a.refused || []).slice(-8);
    // the start of the code of a function that keeps refusing goes into the next prompt
    const stuck = [...new Set(lessons.filter((x) => /^(the code refused|says nothing new)/.test(x.why)).map((x) => (/^(\w+)/.exec(x.line) || [])[1]))].filter((x) => names.has(x)).slice(0, 2);
    const prompt = [`Phase ${PHASE}, file ${src.path}.`, `What it must do: ${String(ph.does || '').trim()}`, `How it is proven: ${String(ph.proof || '').trim()}`,
      (PER ? 'Write calls of these functions (they still need examples):' : 'Its functions:'), ...need().map((e) => '  ' + e.signature + (e.does ? ' — ' + e.does : '')), '',
      // upstream, the good kind of copying: calls the code already accepted, each with what it answered
      ...(recorded && live().length ? ['Calls the code already accepted (write different ones in the same style):', ...live().slice(-3).map((x) => '  ' + x.line.replace(/\s*==.*$/, '').slice(0, 300)), ''] : []),
      ...(recorded ? ['Write 3 to 6 calls of these functions that show what the phase must do, one per line, exactly in this form and nothing else:', '  name(args)',
        'The code already exists: Nexus runs each call and records what it returns. Choose arguments the code accepts, each call showing something different.']
        : ['Write 3 to 6 examples of what these functions return, one per line, exactly in this form and nothing else:', '  name(args) == expected']),
      'Arguments are plain literals: numbers, true/false/null, strings in double quotes, arrays, objects' + (recorded ? '; a parameter that is a hook may be a short arrow function.' : '.') + ' No variables, no comments, no code fence.',
      'Only call the functions listed. Never write the same call twice.',
      ...(lessons.length ? ['', 'Earlier calls and what happened (learn from them, do not repeat them):', ...[...new Map(lessons.map((x) => [x.why, x])).values()].map((x) => `  ${x.line.length > 70 ? x.line.slice(0, 60) + ' …)' : x.line}  -> ${x.why}`)] : []),   // one line per distinct reason, the call cut short: a small model copies what it is shown
      ...(recorded && stuck.length ? ['', 'The start of the code of the functions that keep refusing, so you can see what shape they accept:', ...stuck.flatMap((nm) => { const s = srcOf(nm), helpers = [...new Set((s.match(/\b_\w+(?=\s*\()/g) || []))].filter((h) => h !== nm).slice(0, 2);   // its edges: the private helpers it calls, one level
          return ['--- ' + nm + '\n' + s, ...helpers.map((h) => srcOf(h)).filter(Boolean).map((h) => '--- (it calls)\n' + h.slice(0, 600))]; })] : [])].join('\n');
    let said; try { said = await ask(prompt, LADDER[0], 'end-state:' + PHASE); } catch (e) { row('end-state-failed', { note: e.message }); return 1; }
    const a = { n, at: new Date().toISOString(), model: LADDER[0], promptChars: prompt.length, said: String(said || ''), kept: [], refused: [] }; rec.answers.push(a); save();   // saved before it is checked
    // calls are read by matching brackets, so a call written over several lines is still one call
    const callsIn = (s) => { const out = [], re = new RegExp(`\\b(${[...names].join('|')})\\s*\\(`, 'g'); let m;
      while ((m = re.exec(s))) { let d = 0, q = null, i = m.index + m[0].length - 1;
        for (; i < s.length; i++) { const c = s[i]; if (q) { if (c === '\\') i++; else if (c === q) q = null; continue; } if (c === '"' || c === "'" || c === '`') q = c; else if (c === '(') d++; else if (c === ')' && --d === 0) break; }
        if (d === 0 && i < s.length) { out.push(s.slice(m.index, i + 1).replace(/\s*\n\s*/g, ' ')); re.lastIndex = i + 1; } else break; }
      return out; };
    const lines = recorded ? callsIn(a.said) : a.said.split(/\r?\n/).map((l) => l.trim().replace(/^[-*\d.)\s]+(?=\w)/, '').replace(/^[`'"]+|[`'"]+$/g, '').replace(/;\s*$/, '').trim())
      .filter((l) => (recorded ? /^\w+\s*\(.*\)$/.test(l) : /\)\s*==/.test(l))).map((l) => (recorded ? l.replace(/\s*==.*$/, '') : l));
    for (const l0 of lines) {
      const { why, line } = judge(l0);
      if (why) a.refused.push({ line, why }); else { a.kept.push(line); rec.examples.push({ line, by: LADDER[0], answer: n, method: rec.method, status: 'waiting' }); }
    }
    save(); row('end-state', { note: `answer ${n} (${rec.method}): ${a.kept.length} kept, ${a.refused.length} refused; ${live().length} waiting for his yes`, kept: a.kept, refused: a.refused, file });
    // the split (RAID's rule, cortex/core/raid/contract-gates.js shouldSplit: after two failures, smaller pieces): a function whose calls failed
    // twice splits into its required parameters, one saved piece each, then composes back into one call that is judged like any other
    if (recorded && !done()) for (const nm of need().map((e) => e.name)) {
      const fails = rec.answers.flatMap((x) => x.refused || []).filter((x) => (/^(\w+)/.exec(x.line) || [])[1] === nm && /^(the code refused|says nothing new)/.test(x.why)).length;
      const sp = (rec.splits = rec.splits || {})[nm] = rec.splits[nm] || { pieces: [], composed: [] };
      if (fails >= 2 && live().filter((x) => x.line.startsWith(nm + '(')).length < 3 && sp.composed.length < 3) await splitCall(fns.find((e) => e.name === nm), sp, n);
    }
  }
  return done() ? 0 : 1;

  // one call, judged: the code answers it (recorded) and its line passes test-first's own checks → { why: null, line } kept, or { why, line }
  function judge(l0) {
    let line = l0;
    const why = (() => {
        const nm = (/^(\w+)\s*\(/.exec(line) || [])[1]; if (!names.has(nm)) return `${nm || 'it'} is not one of the planned functions`;
        if (recorded) {
          try { new vm.Script(`(${line})`); } catch (e) { return 'does not parse: ' + e.message; }
          const r = runCall(mod, line); if (r.err) return 'the code refused it: ' + r.err; if (r.undef) return 'the code returns nothing (undefined)';
          if (r.json === undefined || r.json.length > 600) return 'its answer is too large to read (' + String(r.json || '').length + ' chars)';
          if ([...live(), ...already.map((l2) => ({ line: l2 }))].filter((x) => fnOf(x.line) === nm).some((x) => saysOf(x) === gist(r.json))) return 'says nothing new: the code answers ' + r.json.slice(0, 160) + ', as a kept call already shows';
          line = `${line} == ${r.json}`; if (!runCall(mod, line, r.json).agrees) return 'its answer changes from run to run';
        }
        if (!TF.examplesFrom(`  ${PHASE}:\n    examples:\n${quote(line)}\n`, PHASE).length) return 'not in the form name(args) == expected';
        const k = line.search(/\)\s*==/); try { new vm.Script(`(${line.slice(0, k + 1)}, ${line.slice(k + 1).replace(/^\s*==\s*/, '')})`); } catch (e) { return 'does not parse: ' + e.message; }
        if ([...rec.examples.map((x) => x.line), ...already].some((x) => x === line)) return 'already kept';
        const t = TF.fromExamples({ plan, testPath: 'x.test.js', examples: [...rec.examples.map((x) => x.line), line] }); const c = TF.contradictions(t || '');
        return c.length ? 'contradicts a kept line: ' + c[0] : null; })();
    return { why, line };
  }

  // a stuck call, split: each required parameter is one piece the 3b writes alone; a piece passes when the code, called with the pieces so
  // far, answers something it has not answered before. Upstream: the piece's prompt opens with the shape the code named in its refusal.
  async function splitCall(fn, sp, n) {
    const inner = (/\((.*)\)/.exec(fn.signature) || [])[1] || '', params = []; let d = 0, cur = '';
    for (const c of inner) { if ('([{'.includes(c)) d++; if (')]}'.includes(c)) d--; if (c === ',' && d === 0) { params.push(cur.trim()); cur = ''; } else cur += c; } if (cur.trim()) params.push(cur.trim());
    // a parameter's name only: "body: any" is body (2026-11-24: the type was read as part of the name, "body:any")
    const need = params.filter((p) => !/=/.test(p) && !/^\.\.\./.test(p)).map((p) => p.replace(/:.*$/, '').replace(/[{}\[\]\s]/g, '') || p); if (!need.length) return;
    const reasons = rec.answers.flatMap((x) => x.refused || []).filter((x) => x.line.startsWith(fn.name + '(')).map((x) => x.why);
    const shape = (reasons.map((w) => /must be (\{[^"]*?\]\s*\}|\{[^"]*?\}|\[[^"]*?\]|[a-z ]+?)(?:"|,|$)/i.exec(w)).find(Boolean) || [])[1] || null;
    const seen = new Set(live().filter((x) => x.line.startsWith(fn.name + '(')).map(saysOf)), body = srcOf(fn.name), helpers = [...new Set((body.match(/\b_\w+(?=\s*\()/g) || []))].slice(0, 2).map(srcOf).filter(Boolean);
    const values = [];
    for (const p of need) {
      const have = sp.pieces.find((x) => x.param === p && x.status === 'passed' && !sp.composed.includes(x.value)); if (have) { values.push(have.value); continue; }
      let got = null;
      for (let t = 1; t <= 3 && !got; t++) {
        const before = sp.pieces.filter((x) => x.param === p && x.status !== 'passed').slice(-3);
        // a schema for this parameter (named beside it in the file's own header, "chain : … (schema.step_chain)", or a node type of the
        // same name) gives a frame: the structure written by Nexus from the schema, the 3b fills only the holes (his: "Using schemas,
        // templates, and schematics or specs. For reusable structure.")
        const NS = require(path.join(ROOT, 'lib', 'node-schemas.js')), named = new RegExp(`\\b${p}\\s*:[^\\n]*\\(schema\\.(\\w+)\\)`).exec(code), stype = named ? named[1] : (NS.get(p) ? p : null);
        const fr = stype && NS.frame(stype, { items: 3 });
        if (fr && fr.holes.length) {
          const fields = [...new Map(fr.holes.map((h) => [h.path.replace(/\[\d+\]/, '[]'), h])).values()];
          const fprompt = [`Fill this template: it is the parameter ${p} of ${fn.signature}, written from its schema (schema.${stype}).`,
            'Copy it exactly and replace each "__n__", quotes included, with a value. Keep every other character.', '', fr.text, '', 'What goes in each hole:',
            ...fields.map((h) => `  ${h.path.replace(/\[\d+\]/, '[each]')}: ${h.choices ? 'one of ' + h.choices.join(', ') : h.about || 'a value'}`), '',
            `What the phase must show: ${String(ph.proof || ph.does || '').trim().slice(0, 500)}`,
            ...(before.length ? ['', 'Earlier fillings and what the code said:', ...before.map((x) => `  -> ${x.why}`)] : []),
            ...(sp.composed.length ? ['', 'A filling was already used; write a different one.'] : []), '', 'Answer with the filled template only.'].join('\n');
          var framePrompt = fprompt;   // eslint-disable-line no-var
        } else framePrompt = null;
        const prompt = framePrompt || [...(shape && p === need[0] ? [`${p} must be ${shape}  (the code's own words)`, ''] : []),
          `One piece of a call to ${fn.signature}: write only the value of the parameter ${p}.`, `What the phase must show: ${String(ph.proof || ph.does || '').trim().slice(0, 600)}`,
          ...(values.length ? [`The parameters before it are already written: ${values.join(', ')}`] : []), '',
          // only the check, never the function's body: a small model copies the lines it is shown (2026-11-23: it answered with walk's own "{ id: chain.id, … }")
          ...(helpers.length ? ['The code that checks it:', ...helpers.map((h) => h.slice(0, 600)), ''] : []),
          ...(before.length ? ['Values already refused (do not repeat them):', ...before.map((x) => `  ${x.value.slice(0, 80)}  -> ${x.why}`), ''] : []),
          ...(sp.composed.length ? ['Values already used (write a different one):', ...sp.composed.map((v) => '  ' + v.slice(0, 80)), ''] : []),
          `Answer with the value only: one literal (object, array, string, number), no name, no "=", no comment, no code fence.`].join('\n');
        let s; try { s = String(await ask(prompt, LADDER[0], `end-state:${PHASE}:${fn.name}.${p}`) || ''); } catch (e) { row('end-state-failed', { note: e.message }); return; }
        s = s.replace(/```\w*\n?|```/g, '').replace(/^\s*(?:const|let|var)?\s*\w+\s*[:=]\s*/, '').trim();
        const st = s.search(/[{["'\d-]|true|false|null/); let v = st < 0 ? s : s.slice(st);
        if (/^[{[]/.test(v)) { let k = 0, q = null, i = 0; for (; i < v.length; i++) { const c = v[i]; if (q) { if (c === '\\') i++; else if (c === q) q = null; continue; } if (c === '"' || c === "'" || c === '`') q = c; else if ('{['.includes(c)) k++; else if ('}]'.includes(c) && --k === 0) break; } v = v.slice(0, i + 1); } else v = v.split('\n')[0].replace(/[;,]\s*$/, '');
        v = v.replace(/\s*\n\s*/g, ' ').trim();
        const piece = { param: p, value: v, by: LADDER[0], answer: n, try: t, at: new Date().toISOString(), status: 'refused', why: '' };
        sp.pieces.push(piece); save();   // saved before it is checked
        if (framePrompt) { piece.frame = stype; const left = v.match(/__\d+__/g); if (left) { piece.why = `holes left unfilled: ${[...new Set(left)].slice(0, 6).join(', ')}`; save(); continue; } }
        try { new vm.Script(`(${v})`); } catch (e) { piece.why = 'does not parse: ' + e.message; save(); continue; }
        const r = runCall(mod, `${fn.name}(${[...values, v].join(', ')})`);
        if (r.err && / is not defined$/.test(r.err)) piece.why = `it uses a name (${r.err.replace(/ is not defined$/, '')}) instead of data: write the data itself`;
        else if (r.err) piece.why = 'the code refused it: ' + r.err; else if (r.undef) piece.why = 'the code returns nothing';
        else if (seen.has(gist(r.json || ''))) piece.why = 'the code answers as before: ' + String(r.json).slice(0, 140);
        else { piece.status = 'passed'; piece.why = 'the code answers something new: ' + String(r.json).slice(0, 140); got = v; }
        save(); row('end-state-piece', { note: `${fn.name}.${p}, try ${t}: ${piece.status} — ${piece.why.slice(0, 160)}`, piece });
      }
      if (!got) return; values.push(got);
    }
    const { why, line } = judge(`${fn.name}(${values.join(', ')})`); sp.composed.push(values[0]);
    if (why) row('end-state-composed', { note: `${fn.name}: the pieces composed, refused — ${why.slice(0, 160)}` });
    else { rec.examples.push({ line, by: LADDER[0], answer: n, method: rec.method, split: true, status: 'waiting' }); row('end-state-composed', { note: `${fn.name}: the pieces composed into a kept line` }); }
    save();
  }
}

(async () => {
  row('started', { note: `ladder ${LADDER.join(' → ')}${LAND ? '; lands when the examples pass' : ''}`, ladder: LADDER });
  // 1. the phase, from its map
  const mapText = fs.readFileSync(path.join(ROOT, MAP), 'utf8'), ph = readPhase(mapText);
  setPhaseGates(ph);   // EMB8: the phase's own gates: map, when it sets one
  if (WAY) row('way', { note: `asked again the way ${WAY.id} (${WAY.kind}${WAY.ref ? ' ' + WAY.ref : ''})`, way: WAY });
  if (METHOD) { let r; try { r = require(path.join(ROOT, 'raid', 'automation', 'pipeline.js')).resolveMethod(METHOD); } catch (e) { r = { ok: false, problems: [e.message] }; }
    if (!r.ok) { row('refused', { note: `the method ${METHOD} is not one COS has: ${(r.problems || []).join('; ')}` }); process.exit(1); }
    METHOD_TEXT = String(r.method || '').slice(0, 1500); row('method', { note: `${METHOD}: ${METHOD_TEXT.slice(0, 300)}`, method: METHOD }); }
  if (!ph) { row('refused', { note: `no phase ${PHASE} in ${MAP}` }); process.exit(1); }
  const files = [].concat(ph.files || []), body = require('js-yaml').dump({ [PHASE]: ph });
  // 2. the plan: deterministic, from the phase's own words (Idearium's planner does the same first)
  const PP = require(path.join(ROOT, 'lib', 'phase-plan.js')), codeOf = (p) => { try { return fs.readFileSync(path.join(ROOT, p), 'utf8'); } catch (_) { return null; } };
  const dv = PP.derivePlan({ phaseKey: PHASE, body, does: String(ph.does || ''), proof: String(ph.proof || ''), files, registry: [], system: 'idearium', codeOf });
  const plan = dv && (dv.plan || dv);
  let src = plan && (plan.files || []).find((f) => f.path && !/\.test\.[cm]?js$/.test(f.path) && /\.[cm]?js$/.test(f.path));
  // 2026-11-26 — a pure Emerge phase (his: "get the pipeline working asap so it can build nexus"; GW0 and OL1 were refused: the planner
  // only plans JavaScript). Its target is its own .eg file; its functions come from its spec module (exports, description) or, when the
  // file exists, from its own fn lines. Built and judged in Emerge only (eg test), no JavaScript written.
  let PURE = false;
  if (!src) {
    const target = files.find((f) => /\.eg$/.test(f) && !/(^|\/)test\//.test(f) && !/\.test\.eg$/.test(f));
    if (target) {
      let exps = [], desc = '';
      for (const mod of [].concat(ph.blocks || [])) {
        const specFile = ph.spec || null; const cands = specFile ? [specFile] : [];
        for (const sf of cands) { const t = codeOf(sf) || ''; const at = t.indexOf('- id: ' + mod); if (at < 0) continue;
          const end = t.indexOf('\n    - id:', at + 5); const blk = t.slice(at, end < 0 ? t.length : end);
          const ex = /exports:\s*\[(.*)\]\s*$/m.exec(blk);   // the whole line: an export's own text may hold brackets (GW0's "[{ id, … }]")
          desc =((/description:\s*>?-?\s*\n?([\s\S]*?)\n\s{6}[a-z_]+:/.exec(blk) || [])[1] || '').replace(/\s+/g, ' ').trim();
          if (ex) exps = (ex[1].match(/"(?:[^"\\]|\\.)*"/g) || []).map((s) => s.slice(1, -1)); }
      }
      const fromSpec = exps.map((s) => /^([A-Za-z_]\w*)\s*\(([^)]*)\)/.exec(s)).filter(Boolean).map((m) => ({ name: m[1], signature: `${m[1]}(${m[2]})`, params: m[2].split(',').map((x) => x.trim().split(/[:\s]/)[0]).filter(Boolean), does: desc || String(ph.does || '') }));
      const have = codeOf(target) || ''; const fromFile = [...have.matchAll(/^fn\s+([A-Za-z_]\w*)\s*\(([^)]*)\)/gm)].map((m) => ({ name: m[1], signature: `${m[1]}(${m[2]})`, params: m[2].split(',').map((x) => x.trim().split(/[:\s]/)[0]).filter(Boolean), does: String(ph.does || '') }));
      let exports = fromSpec.length ? fromSpec : fromFile;
      // 2026-11-26 — RQ1's examples named enqueue(list, map), take_next(list), move(map, string, string); the 3b, asked from the words, proposed
      // enqueue(id, words), take_next(), view(), and every test failed at once. Where the phase has examples, its functions are read from them:
      // each name and how many it takes (deterministic, no model, the examples are his and agree with themselves).
      if (!exports.length) {
        const exs = (() => { try { return require(path.join(ROOT, 'lib', 'test-first.js')).examplesFrom(mapText, PHASE) || []; } catch (_) { return []; } })();
        const arity = new Map();
        for (const e of exs.map(String)) { const m = /^\s*([A-Za-z_]\w*)\s*\(/.exec(e); if (!m) continue; let i = m[0].length, depth = 1, n = 0, any = false, q = null;
          for (; i < e.length && depth; i++) { const c = e[i]; if (q) { if (c === '\\') i++; else if (c === q) q = null; continue; } if (c === '"' || c === "'") { q = c; any = true; continue; }
            if ('([{'.includes(c)) { depth++; any = true; } else if (')]}'.includes(c)) depth--; else if (c === ',' && depth === 1) n++; else if (!/\s/.test(c)) any = true; }
          if (!arity.has(m[1])) arity.set(m[1], any ? n + 1 : 0); }
        if (arity.size) { const P = ['a', 'b', 'c', 'd', 'e', 'f'];
          // 2026-11-26 — the names come from the sentence when it writes the call (cos/build/names.eg, Emerge): a, b, c only when it does not
          const NM = (() => { try { const { createRuntime } = require(path.join(ROOT, '_emerge', 'lang', 'runtime.js')); return require('./names.eg.cjs')(createRuntime({ file: 'names.eg', loadModule: () => null })); } catch (_) { return null; } })();
          // 2026-11-29 — RQ2's lineage, 53 tries as lineage(a, b): with no names in the sentence, the first example's values name them (rows, id)
          const fromEx = (name, k) => { try { const ex = exs.map(String).find((e) => new RegExp('^\\s*' + name + '\\s*\\(').test(e)); return ex && NM && NM.names_from_example ? Array.from(NM.names_from_example(ex, name, k)).map(String) : []; } catch (_) { return []; } };
          const namesOf = (name, k) => { try { const n = NM ? Array.from(NM.names_from(String(ph.does || ''), name, k)).map(String) : []; if (n.length === k) return n; const e = fromEx(name, k); return e.length === k ? e : P.slice(0, k); } catch (_) { return P.slice(0, k); } };
          exports = [...arity].map(([name, k]) => { const ps = namesOf(name, k); return { name, signature: `${name}(${ps.join(', ')})`, params: ps, does: String(ph.does || '') }; });
          row('signatures-from-examples', { note: `${target}: ${exports.map((x) => x.signature).join('; ')}, read from its ${exs.length} examples (no model)` }); }
      }
      // 2026-11-26 — James: "i want to be able to have the pipeline build specs" · "the pipeline is worthless until that happens end to end".
      // No spec module and no file: the strongest reader proposes the functions from the phase's own words (a line each, Emerge fn shape),
      // kept beside the build (<PHASE>.signatures.json, not confirmed by James) and said as a row; the examples and the test still judge them.
      if (!exports.length && ph.does) {
        // 2026-11-26 — James: "have it fix it if possible" (OL6 refused 20 times: DeepSeek answered 10,469 characters and not one line read as
        // name(params) — description). The builder repairs an unread answer itself: any shape is read (fn/def/function, bullets, backticks, bold,
        // a description or none); when nothing reads, the model is asked again with its own answer shown and the form it missed, climbing from
        // the smallest model (his: "a bigger model, only if we hit an actual wall"). Each unread answer is kept on disk as the evidence.
        const writers = [...new Set(['huihui_ai/qwen2.5-coder-abliterate:3b', String(arg('spec-writer', 'huihui_ai/qwen2.5-coder-abliterate:3b'))]   /* no 7b (his, 2026-11-30) */)];
        const SKIP = new Set(['if', 'for', 'while', 'return', 'print', 'len', 'range', 'map', 'filter', 'sum', 'max', 'min', 'example', 'name']);
        const readSigs = (t) => { const seen = new Set(), out = [];
          for (const x of String(t || '').matchAll(/^[ \t]*(?:[-*•]|\d+[.)])?[ \t]*[`*]*[ \t]*(?:(?:pub[ \t]+)?(?:fn|def|function|export[ \t]+function)[ \t]+)?([a-z_]\w*)[ \t]*\(([^)\n]*)\)[ \t]*[`*]*[ \t]*(?:->[^—–:\n]*)?[ \t]*(?:[—–:-]+[ \t]*(.*))?$/gim)) {
            if (SKIP.has(x[1].toLowerCase()) || seen.has(x[1])) continue; seen.add(x[1]); out.push(x); }
          return out.slice(0, 5); };
        const base = ['A module to write in a small functional language. Its file: ' + target, 'What it must do: ' + String(ph.does).slice(0, 1500),
          // 2026-11-26: OL6's first answer was scoreChunk(chunk, tree, tape) "returns a decision": whole structures in, a vague result out,
          // and no reader of any size could write one literal case for it (every rung: "no readable case was written"). EMB9, his "always
          // break it down": small functions, one idea each, plain inputs a test can write, the result said exactly.
          'Break it into small pure functions (2 to 5), one idea each, inputs in, result out, no files, no network.',
          'Every input is a number, a string, a list of numbers or strings, or a small map with named fields; never a whole tree, file or object.',
          'Say exactly what each returns (a number, true/false, a list ...), so a test can be written as one line: name(literals) == literal.',
          'One per line, exactly: name(param1, param2) — one sentence of what it returns. Only the lines.'].join('\n');
        // 2026-11-26: the gate, not the prompt (asked for plain inputs, the 3b still wrote scoreChunk(chunk, tree, tape) five times over). A
        // function whose inputs are whole structures cannot get one literal test case; it is refused and the writer is told why.
        const WHOLE = /^(tree|tape|node|nodes|chunk|graph|state|context|ctx|config|data|file|files|obj|object|system|module|repo|store|registry|dag|pipeline|primitive|dependency|component)s?$/i;
        const whole = (x) => x[2].split(',').map((p) => p.trim().split(/[:\s=]/)[0]).filter(Boolean).some((p) => WHOLE.test(p));
        let found = [], said = '', m = writers[0], why = '';
        for (let t = 0; t < writers.length && !found.length; t++) {
          m = writers[t];
          const q = t === 0 ? base : base + '\n\n' + (why || 'Your last answer could not be read; it began:\n' + String(said).slice(0, 300)) +
            '\nAnswer again with only lines like these:\nreach(edges, id) — how many ids can be reached from id, a number\nslope(values) — the average change between neighbours, a number';
          try { said = await ask(q, m, 'signatures', t + 1); } catch (e) { said = ''; }
          found = readSigs(said); why = '';
          const refused = found.filter(whole);
          if (refused.length) {
            found = found.filter((x) => !whole(x));
            if (found.length < 2) { why = `These take whole structures, so no test can be written for them: ${refused.map((x) => `${x[1]}(${x[2]})`).join('; ')}. Break each into smaller functions whose inputs are numbers, strings or short lists.`;
              row('signatures-refused', { note: `${m}: ${refused.length} function(s) take whole structures (${refused.map((x) => x[1]).join(', ')}); ${t + 1 < writers.length ? 'asked again, the reason shown, on ' + writers[t + 1] : 'no writer left'}`, model: m });
              found = []; continue; }
          }
          if (!found.length) { try { fs.mkdirSync(TASKS, { recursive: true }); fs.appendFileSync(path.join(TASKS, `${PHASE}.signatures.unread.txt`), `--- ${new Date().toISOString()} ${m}\n${String(said).slice(0, 4000)}\n`); } catch (_) {}
            row('signatures-unread', { note: `${m} answered ${String(said).length} characters and no line read as name(params); ${t + 1 < writers.length ? 'asked again, its answer shown, on ' + writers[t + 1] : 'no writer left'}`, model: m }); }
        }
        exports = found.map((x) => ({ name: x[1], signature: `${x[1]}(${x[2]})`, params: x[2].split(',').map((p) => p.trim().split(/[:\s]/)[0]).filter(Boolean), does: String(x[3] || x[1]).trim() + ' (part of: ' + String(ph.does).slice(0, 400) + ')' }));
        if (exports.length) { try { fs.mkdirSync(TASKS, { recursive: true }); fs.writeFileSync(path.join(TASKS, `${PHASE}.signatures.json`), JSON.stringify({ phase: PHASE, map: MAP, target, by: m, confirmedByJames: false, at: Date.now(), exports }, null, 1)); } catch (_) {}
          row('signatures-proposed', { note: `${target}: ${exports.map((e) => e.signature).join('; ')} — proposed by ${m} from the phase's words, not confirmed by James` }); }
      }
      if (exports.length) { src = { path: target, exports }; PURE = true; row('planned-emerge', { note: `${target}: ${exports.length} function(s) from ${fromSpec.length ? 'its spec module (' + [].concat(ph.blocks || []).join(', ') + ')' : 'its own file'} (no model)` }); }
    }
  }
  if (!src) { row('refused', { note: 'the phase’s words gave no file with signatures, and no Emerge file with a spec module or functions: ' + JSON.stringify(dv).slice(0, 300) }); process.exit(1); }
  row('planned', { note: `${src.path}: ${(src.exports || []).map((e) => e.signature || e.name).join('; ')} (no model)`, file: src.path, exports: src.exports });
  if (END_STATE) process.exit(await endState({ ph, plan, src, mapText }));
  // 3. the test, from the phase's examples (no model)
  const TF = require(path.join(ROOT, 'lib', 'test-first.js')), moduleType = TF.moduleTypeFor(ROOT, src.path);
  const testPath = PURE ? path.posix.join(path.posix.dirname(src.path), 'test', path.posix.basename(src.path).replace(/\.eg$/, '') + '.build.test.eg') : TF.pathFor(plan, PHASE);
  let examples = TF.examplesFrom(mapText, PHASE);
  // EMB8 gate 1 (2026-12-01): every example the phase lists was read, or the build stops here and says how many (RQ1's reader saw 5 of 9)
  if (!(await stepGate('read', STEPS.gates.read_gate(examples.length, STEPS.gates.examples_listed(mapText, PHASE))))) process.exit(1);
  // UD23 (his: "It needs to never need you at somepoint. Follows the axioms. Inside nexus first."): no examples in the map, so three readers
  // agree on them from each function's own sentence; only agreed ones are used, written down as agreed-not-confirmed (his yes may confirm)
  // the spec before any model (his, 2026-11-26: "the specs are what the examples should be i feel like. spec engin"): the spec module whose
  // path is this file (or its .eg twin) gives its acceptance, behavioral contracts and error paths; a line already in example form is an
  // example, used as it is; the rest is the sentence the readers work from, so their examples come from his spec, not the phase's summary
  let specText = '';
  if (!examples.length) {
    try {
      const want = [src.path, src.path.replace(/\.[cm]?js$/, '.eg')];
      const hits = require('child_process').spawnSync('git', ['grep', '-l', '-E', `^\\s+path:\\s+(${want.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\s*$`, '--', '*.spec', ':!_archive'], { cwd: ROOT, encoding: 'utf8', timeout: 30000 }).stdout.split('\n').filter(Boolean);
      for (const sf of hits.slice(0, 2)) {
        const t = fs.readFileSync(path.join(ROOT, sf), 'utf8'), at = t.search(new RegExp(`^\\s+path:\\s+(${want.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\s*$`, 'm'));
        if (at < 0) continue;
        const start = t.lastIndexOf('\n    - id:', at), end = t.indexOf('\n    - id:', at); const block = t.slice(start < 0 ? at : start, end < 0 ? t.length : end);
        const lines = block.split('\n').map((l) => l.replace(/^\s*-\s*/, '').replace(/^["']|["'],?$/g, '').trim());
        const asExamples = lines.filter((l) => /^[A-Za-z_]\w*\(.*\)\s*==\s*\S/.test(l));
        if (asExamples.length) { examples = asExamples; row('examples-from-spec', { note: `${asExamples.length} example(s) from ${sf}`, examples: asExamples }); }
        specText = (block.match(/(acceptance|behavioral_contracts|error_paths|description):[\s\S]*?(?=\n\s{6}[a-z_]+:|$)/g) || []).join('\n').replace(/\s+/g, ' ').slice(0, 900);
        if (specText) row('spec-read', { note: `${sf}: the module for ${src.path}; its contracts are the readers' sentence` });
        break;
      }
    } catch (_) {}
  }
  if (!examples.length) {
    const READERS = String(arg('readers', '')).split(',').map((x) => x.trim()).filter(Boolean);   // the loop's "strong-readers" way (build-phase.js)
    const three = READERS.length >= 3 ? READERS : ADVERSARIES.length >= 3 ? ADVERSARIES : ['huihui_ai/qwen2.5-coder-abliterate:3b', 'huihui_ai/llama3.2-abliterate:3b', 'huihui_ai/smallthinker-abliterated:3b'];
    // 2026-11-26 — James: "cheap first, as long as thats noted" · "the pipeline is worthless until that happens end to end with something real".
    // The small readers first; where they agree on nothing, the readers climb once (the strongest writes, two others check) and the climb is a row.
    const STRONG = String(arg('strong-readers', 'huihui_ai/llama3.2-abliterate:3b,huihui_ai/qwen2.5-coder-abliterate:3b,huihui_ai/smallthinker-abliterated:3b')).split(',').map((x) => x.trim()).filter(Boolean);
    const readersOf = (ms) => ms.map((m) => ({ name: m, ask: (message, { gap } = {}) => ask(message, m, (gap || '') + ':examples', 1) }));
    const agreed = [];
    for (const e of (src.exports || []).filter((x) => /\(/.test(x.signature || ''))) {
      const does = (String(e.does || ph.does || '').slice(0, 600) + (specText ? ' — its spec: ' + specText : '')).slice(0, 1400);   // the spec's contracts, his, before any model's guess
      let r = await require('./rung.cjs').agreedExamples({ name: e.name, signature: e.signature, does, readers: readersOf(three) });
      row('examples-agreed', { gap: e.name, note: r.why, examples: r.examples, tension: r.tension.slice(0, 6) });
      // 2026-11-26 — James: "why is it asking the deepseek model if the 3b is capable?" The climb went straight from the 3b readers to DeepSeek
      // (6.6 GB on his 16 GB: memory fell to 0.3 GB and the run was interrupted), on "no readable case was written": an unread answer, not a
      // wall. Now one rung at a time: the small readers again (warmer), then the 7b leading, DeepSeek only last. Each rung is a row.
      // James, 2026-11-26: "Should try another 3b. There is 3 for a reason." (EMB9: "no escalation until we know its possible or not"): each
      // 3b writes in turn, the other two checking, before any bigger model is asked.
      const turn = (k) => [...three.slice(k), ...three.slice(0, k)];
      const RUNGS = [{ id: 'small-again', ms: three }, ...three.slice(1).map((m, i) => ({ id: '3b:' + m.split('/').pop(), ms: turn(i + 1) })),
        { id: 'strongest', ms: STRONG }];   // the 7b rung is gone: only 3b (his, 2026-11-30)
      for (const rung of RUNGS) {
        if (r.examples.length || rung.ms.length < 3) break;
        row('climbed', { gap: e.name, rung: rung.id, note: `no case agreed for ${e.name} (${String(r.why || '').slice(0, 120)}); next rung ${rung.id}: ${rung.ms.join(', ')}` });
        const rd = rung.id === 'small-again' ? rung.ms.map((m) => ({ name: m, ask: (message, { gap } = {}) => ask(message, m, (gap || '') + ':examples', 2) })) : readersOf(rung.ms);
        r = await require('./rung.cjs').agreedExamples({ name: e.name, signature: e.signature, does, readers: rd });
        row('examples-agreed', { gap: e.name, note: r.why + ` (rung ${rung.id})`, examples: r.examples, tension: r.tension.slice(0, 6), climbed: rung.id });
      }
      agreed.push(...r.examples);
    }
    if (agreed.length) {
      examples = agreed;
      try { fs.mkdirSync(TASKS, { recursive: true }); fs.writeFileSync(path.join(TASKS, `${PHASE}.examples.json`), JSON.stringify({ phase: PHASE, map: MAP, agreedBy: three, confirmedByJames: false, at: Date.now(), examples: agreed }, null, 1)); } catch (_) {}
    }
  }
  // EMB8 gate 2 (2026-12-01): the plan holds every function the examples call and every one the phase requires, before any model is asked
  { const planned = (src.exports || []).map((e) => e.name), lines = examples.map((e) => String((e && (e.line || e.call)) || e)), required = Array.isArray(ph.requires) ? ph.requires.map(String) : [];
    if (!(await stepGate('plan', STEPS.gates.plan_gate(planned, lines, required)))) process.exit(1); }
  // a pure Emerge target is tested in Emerge: each example a line of one test block, its call made on the module (M.)
  const egTest = () => { const names = new Set((src.exports || []).map((e) => e.name)); const lines = examples.map((l) => String(l).trim()).filter((l) => names.has((/^([A-Za-z_]\w*)\s*\(/.exec(l) || [])[1]));
    if (!lines.length) return null; return `use "../${path.posix.basename(src.path)}" as M\n\ntest "${PHASE}: its examples (built by the pipeline)" {\n${lines.map((l) => '  expect M.' + l.replace(/"(?:[^"\\]|\\.)*"/g, (s) => s.replace(/[{}]/g, (m) => '\\' + m))).join('\n')}\n}\n`; };
  const tf = PURE ? egTest() : TF.fromExamples({ plan, testPath, examples, moduleType }), testText = PURE ? tf : tf && (tf.content || tf.text || tf.test || (typeof tf === 'string' ? tf : null));
  if (!testText) { row('refused', { note: 'no test from the examples: ' + JSON.stringify(tf).slice(0, 300) }); process.exit(1); }
  row('test-written', { note: `${testPath} from ${examples.length} examples (no model)`, testPath, examples: examples.length });
  // 4. the code: the Emerge rung, its ladder smallest first, each call through the Ollama system
  const ER = require('./rung.cjs'), EXT = require(path.join(ROOT, 'lib', 'expectation-tests.js'));
  const contract = `${REPO}/${MAP.split('/').pop().replace(/\.spec$/, '').replace(/[^A-Za-z0-9._-]/g, '_')}.${PHASE}`;
  // EMB12: the adversary gate's readers, three different models (--adversaries a,b,c); none given, the building model reads
  // PC32 (2026-12-03) — James: "retry logic for each gate. each request or contract has its own retry logic gate tpyes have their own": the tries
  // a piece gets come from the build-pieces gate type's retry policy, then the request's (--retry, from the step's input), then the contract's
  // (the phase's own retry:, when it names one); the most specific wins (cos/pipeline/gate.eg retry_policy, Emerge). Said on the run's first row.
  const RETRY = (() => { try { const RT = require(path.join(ROOT, 'emerge', 'emerge', 'lang', 'runtime.js'));
    const G = require(path.join(ROOT, 'raid', 'automation', 'eg-build', 'gate.js'))(RT.createRuntime({ file: path.join(ROOT, 'raid', 'pipeline', 'gate.eg') }));
    const req = (() => { try { const r = arg('retry', null); return r ? { retry: JSON.parse(String(r)) } : {}; } catch (_) { return {}; } })();
    return JSON.parse(JSON.stringify(G.retry_policy(gateType('build-pieces') || {}, req, {}), (k, x) => (x instanceof Map ? Object.fromEntries(x) : x))); } catch (e) { return { max: 2, from: { max: 'default (the policy could not be read: ' + e.message + ')' } }; } })();
  row('retry-policy', { note: `a piece gets ${1 + (Number(RETRY.max) || 0)} tries (max from the ${(RETRY.from || {}).max || 'default'})`, policy: RETRY });
  const rung = ER.createRung({ root: ROOT, maxTries: 1 + (Number(RETRY.max) || 0), tasksDir: TASKS, model: LADDER[0], method: null,
    adversaries: PIECES ? null : ADVERSARIES.map((m) => ({ name: m, ask: (message, { gap, tryNo } = {}) => ask(message, m, (gap || '') + ':adversary', tryNo) })),
    ladder: LADDER.map((m) => ({ name: PIECES ? 'the passed pieces' : m, ask: (message, { gap, tryNo } = {}) => (PIECES ? Promise.resolve(pieceBody(gap)) : ask(message, m, gap, tryNo)) })), ask: (message, { gap } = {}) => (PIECES ? Promise.resolve(pieceBody(gap)) : ask(message, LADDER[0], gap)),
    expect: async ({ file: f0, files: fs2 }) => {
      // 2026-11-26 — RQ1's move "passed" after 38 tries as `if a.id == "r1" and a.state == "queued" { … } else { return { error } }`: the
      // example's own values hard-coded. Deterministic, no model: a body that compares an input to a value that the examples' arguments hold
      // but the phase's sentence never names fits the examples, not the sentence, and is refused with that reason (domain words the sentence
      // names, like "queued", stay allowed).
      { const exLits = new Set([].concat(typeof examples !== 'undefined' ? examples : []).flatMap((e) => [...String((e && (e.call || e.line || e)) || '').split('==')[0].matchAll(/"([^"\\]+)"/g)].map((m) => m[1])));
        const words = String(ph.does || '') + ' ' + String(ph.proof || '');
        const texts = []; const grab = (v) => { if (typeof v === 'string') texts.push(v); else if (v && typeof v === 'object') for (const x of Object.values(v)) grab(x); }; grab(f0); grab(fs2);
        const fit = [...texts.join('\n').matchAll(/==\s*"([^"\\]+)"/g)].map((m) => m[1]).find((l) => exLits.has(l) && !words.includes(l));
        if (fit) return { ok: false, why: `it compares an input to "${fit}", a value from the examples that the sentence never names: it fits the examples instead of doing what the sentence says. Write it for any input.` }; }
      if (!EXT.forFile(plan, src.path)) return { ok: true, why: 'no expectation test for this file' }; const r = await EXT.run({ root: ROOT, plan, path: src.path, overlays: fs2 }); return r.ok ? { ok: true, why: `its expectation passed (${r.checks || 0} checks)` } : { ok: false, why: EXT.feedback(r, src.path) }; } });
  // 5. heal, then build again (his, 2026-11-21: "It needs to be fixing it. Nexus is an autonomous system ... Have it fix gaps when it enounters
  // them, then run the pipeline again"). A held gap is diagnosed by the strongest model on the ladder from its own refused tries, and the
  // diagnosis is kept in the gap's file as its first lesson: a mechanical repair (data, OS_D5 (c): applies on its own), never code. Bounded.
  const ROUNDS = Math.max(1, Number(arg('rounds', 3)) || 3), store = ER.gapStore(ER.taskDirOf(TASKS, contract, src.path), src.path, { contract });
  const topName = ((src.exports || [])[0] || {}).name || 'autocorrect';
  async function heal(name, why, evidence, built) {
    const rec = store && store.read(name); if (!rec) { row('heal-skipped', { note: `no gap file for ${name}` }); return false; }
    // a module that compiled but failed the examples: what it was and what it returned go in as a refused try, so the next is told not to repeat it
    if (built) rec.attempts = (rec.attempts || []).concat({ n: 'test', at: new Date().toISOString(), model: 'the examples test', body: String(built).slice(0, 2500), said: 'compiled, but the examples test failed:\n' + String(evidence || '').slice(0, 900), fix: '', ok: false });
    const refused = (rec.attempts || []).filter((a) => !a.ok && a.n !== 'diagnosis').slice(-4);
    const prompt = [ER.CARD, '', METHOD_TEXT ? `Work it through this method first (his framework, ${METHOD}):
${METHOD_TEXT}
` : '', `This Emerge function keeps failing: ${rec.signature || name}${rec.does ? ' — ' + rec.does : ''}.`, why ? `Where it stopped: ${why}` : '',
      built ? 'The module that compiled (all of it):\n' + String(built).slice(0, 2500) : '',
      evidence ? 'What the test said (actual against expected):\n' + String(evidence).slice(0, 1500) : '', '', 'Its last refused tries, each with what refused it:',
      ...refused.map((a, i) => `--- try ${i + 1} (${a.model || '?'}): ${a.said}\n${String(a.body || '').slice(0, 700)}`), '',
      'In five lines or fewer: why does every try fail, and what exactly must the next try do instead (which Emerge builtins or which functions of this module to use)? Plain words, no code fence.'].filter((x) => x !== '').join('\n');
    // 2026-11-26 — his "what ever the 3bs can do, should be doing": the diagnosis is the smallest model's first (DeepSeek held the bridge 7 min on
    // diagnose:move while the 3b's next piece waited); the strongest only when the ladder has nothing else
    const DX = LADDER[0];
    let d; try { d = await ask(prompt, DX, 'diagnose:' + name); } catch (e) { row('heal-failed', { note: `${name}: the diagnosis was not answered (${e.message})` }); return false; }
    d = String(d || '').trim().slice(0, 1200); if (!d) { row('heal-failed', { note: `${name}: an empty diagnosis` }); return false; }
    rec.attempts = (rec.attempts || []).concat({ n: 'diagnosis', at: new Date().toISOString(), model: DX, body: '(a diagnosis, not a body)', said: `diagnosed after ${refused.length} refused tries`, fix: d, ok: false });
    rec.diagnosis = { at: new Date().toISOString(), by: LADDER[LADDER.length - 1], text: d, run: RUN }; rec.status = 'open'; store.write(name, rec);
    row('repaired', { kind: 'mechanical', gap: name, note: `${name}: a diagnosis kept as its first lesson — ${d.replace(/\s+/g, ' ').slice(0, 220)}` });
    return true;
  }
  let res = null, t = null, out = '', T = null;
  for (let round = 1; round <= ROUNDS; round++) {
    row('round', { note: `round ${round} of ${ROUNDS}`, round });
    try { res = await rung.build({ file: src.path, exports: PIECES ? PIECES.map((p) => ({ name: p.name, signature: `${p.name}(${p.sig}) -> ${p.ret}`, does: p.does })) : withContracts(withParams(src.path, src.exports || [])), expectation: testText, context: String(ph.does || '') + (METHOD_TEXT ? `
Method (his framework, ${METHOD}): ${METHOD_TEXT}` : ''), contract, only: arg('only', null) || null }); } catch (e) { res = { ok: false, why: e.message, tries: [] }; }
    row(res.ok ? 'emerge-passed' : 'emerge-held', { note: res.why, tries: (res.tries || []).length, gapFiles: res.gapFiles || [], round });
    // the lab view (his "i need to see pipeline"): each piece's outcome kept in this build's own rows, so COS shows it without reading Idearium's files
    const ps = [];   // EMB8 gate 4 reads them too
    try { const pre = require(path.join(ROOT, 'lib', 'node-export.js')).fileIdOf(src.path + '#');
      for (const fn of (store && fs.existsSync(store.dir) ? fs.readdirSync(store.dir) : []).filter((x) => x.startsWith(pre) && x.endsWith('.gap'))) { const nm = fn.slice(pre.length, -4), r = store.read(nm); if (!r) continue; const a = Array.isArray(r.attempts) ? r.attempts : [];
        ps.push({ name: nm, status: r.status || 'open', tries: a.length, models: [...new Set(a.map((x) => String(x.model || '').replace(/.*\//, '')).filter(Boolean))], last: String((a[a.length - 1] || {}).said || '').slice(0, 140), body: r.status === 'passed' ? String(r.body || '').slice(0, 1200) : null }); }
      row('pieces', { note: `${ps.filter((x) => x.status === 'passed').length} of ${ps.length} pieces passed`, pieces: ps, round }); } catch (e) { row('pieces', { note: 'the pieces were not read: ' + e.message, round }); }
    // 2026-12-02 (RQ2's run: the rung held, the round healed and went again, and no gate ever saw it): the rung's own hold goes through the
    // pieces gate first, so the red is named (which piece, why, its cause), filed as a fault, and the same red twice is a gap that holds
    if (!res.ok) { const m = /gap (\w+) did not fill/.exec(String(res.why || '')); const stuck = m ? m[1] : topName;
      const planned = (src.exports || []).map((e) => e.name), pg = plainOf(STEPS.gates.pieces_gate(planned, ps.map((x) => ({ name: x.name, status: x.status }))));
      const g = pg.solved ? { solved: false, why: `the rung held: ${String(res.why || '').slice(0, 300)}`, red: [stuck + ' (held)'] } : { ...pg, why: `${pg.why}; the rung held: ${String(res.why || '').slice(0, 200)}` };
      await stepGate('pieces', g, { round });
      if (STEPS.last === 'gap') { row('held', { step: 'pieces', note: `the same red twice: a gap, held for a new way (PC40a), not healed again: ${g.why}` }); process.exit(1); }
      if (round < ROUNDS && await heal(stuck, res.why)) continue; process.exit(1); }
    // EMB8 gate 3 (2026-12-01, his "It should be branching off to fix anything red before moving on"): before the examples test, every name a
    // function calls is written; a hole is healed at the function that calls it and the round goes again (iterative), never tested around
    // EMB8 gate 4 (2026-12-01): every planned function has a piece that passed in the gap store, or the round heals the first red one and goes
    // again; a skeleton's empty bodies are never tested as if built (found the same day: four "return null" reported as "every gap passed")
    { const planned = (src.exports || []).map((e) => e.name), g = plainOf(STEPS.gates.pieces_gate(planned, ps.map((x) => ({ name: x.name, status: x.status }))));
      if (g.solved) g.methods = methodsOf([...new Set(ps.filter((x) => planned.includes(x.name)).flatMap((x) => x.models || []))]);
      if (!(await stepGate('pieces', g, { round }))) { if (STEPS.last === 'gap') { row('held', { step: 'pieces', note: `the same red twice: a gap, held for a new way (PC40a), not healed again: ${g.why}` }); process.exit(1); } const first = String((g.red || [])[0] || topName).replace(/\s*\(.*$/, ''); if (round < ROUNDS && await heal(first, g.why, g.why, res.source)) continue; process.exit(1); } }
    { let red = null;
      for (const [rel, c] of Object.entries(res.files || {})) { if (!/\.eg$/.test(rel)) continue;
        const g = plainOf(STEPS.gates.defined_gate(String(c), STEPS.known())); if (g.solved) g.methods = methodsOf([]); if (!(await stepGate('defined', g, { file: rel, round }))) { red = g; break; } }
      if (red && STEPS.last === 'gap') { row('held', { step: 'defined', note: `the same red twice: a gap, held for a new way (PC40a), not healed again: ${red.why}` }); process.exit(1); }
      if (red) { if (round < ROUNDS && await heal(red.by[0], red.why, red.why, res.source)) continue; process.exit(1); } }
    // 6. the proof: the examples test, run against what the rung built, in a scratch copy (nothing in Nexus changes unless --land)
    T = fs.mkdtempSync(path.join(os.tmpdir(), 'cbuild-')); const put = (rel, c) => { const f = path.join(T, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, c); };
    for (const pj of ['package.json', path.join(src.path.split('/')[0], 'package.json')]) { const c = codeOf(pj); if (c) put(pj, c); }
    // a pure Emerge target: its neighbours (its folder and the one above, the .eg files it may use) copied in first, so its "use" lines resolve
    if (PURE) { const d = path.posix.dirname(src.path); for (const dir of [d, path.posix.dirname(d)]) { let xs = []; try { xs = fs.readdirSync(path.join(ROOT, dir)); } catch (_) {}
      for (const x of xs) if (/\.eg$/.test(x)) { const c = codeOf(path.posix.join(dir, x)); if (c != null) put(path.posix.join(dir, x), c); } } }
    for (const [rel, c] of Object.entries(res.files || {})) put(rel, c); put(testPath, testText);
    t = PURE ? spawnSync(process.execPath, [path.join(ROOT, 'emerge', 'emerge', 'lang', 'eg.js'), 'test', path.join(T, testPath)], { cwd: T, encoding: 'utf8', timeout: 120000 })
      : spawnSync(process.execPath, [path.join(T, testPath)], { cwd: T, encoding: 'utf8', timeout: 120000 });
    out = ((t.stdout || '') + (t.stderr || '')).trim();
    row(t.status === 0 ? 'examples-passed' : 'examples-failed', { note: out.split('\n').slice(-6).join(' | ').slice(0, 600), exit: t.status, scratch: T, round });
    if (t.status === 0) break;
    const diff = out.split('\n').filter((l) => /actual|expected|^\s*[+-] |AssertionError|Error:/.test(l)).slice(0, 24).join('\n') || out.split('\n').slice(-20).join('\n');
    if (round < ROUNDS && await heal(topName, 'it compiled, but the examples test failed', diff, res.source)) continue;
    process.exit(1);
  }
  // 2026-11-30 — James: "Tighten, then rebuild." RQ1 landed with its 5 examples passing and ~20 functions nobody asked for (one calling itself
  // forever) and view missing. The landing gate, in Emerge (cos/build/gate.eg, compiled to eg-build/gate.js): of each .eg file only what the
  // examples (and the phase's own requires:) call is kept, transitively; a required function missing, or one that only calls itself, refuses.
  // EMB8 (2026-12-01): the phase's own constraints, soft and hard, held before anything lands, when the phase states them in HN7's form
  // ({ id, kind, solved, why }); one written only as words cannot be checked and is said, never counted as solved
  { const cs = Array.isArray(ph.constraints) ? ph.constraints : [], checkable = cs.filter((c) => c && typeof c === 'object' && (c.kind === 'hard' || c.kind === 'soft'));
    if (cs.length > checkable.length) row('constraints-unchecked', { note: `${cs.length - checkable.length} of the phase's constraints are words, not { id, kind, solved }: not checked`, words: cs.filter((c) => !checkable.includes(c)).map(String).slice(0, 10) });
    if (checkable.length) { const h = STEPS.check.check(checkable), counts = { broken: checkable.filter((c) => c.kind === 'hard' && c.broken === true).length, hard: checkable.filter((c) => c.kind === 'hard' && c.solved !== true).length, soft: checkable.filter((c) => c.kind === 'soft' && c.solved !== true).length };
      if (!(await stepGate('constraints', { solved: h.open, why: h.open ? 'every constraint solved' : h.why, counts }))) process.exit(1); } }
  { const RT = require(path.join(ROOT, 'emerge', 'emerge', 'lang', 'runtime.js')), G = require('./eg-build/gate.js')(RT.createRuntime({ file: path.join(__dirname, 'gate.eg') }));
    const required = Array.isArray(ph.requires) ? ph.requires.map(String) : [];
    for (const [rel, c] of Object.entries(res.files || {})) { if (!/\.eg$/.test(rel)) continue;
      const v = G.judge(String(c), testText, required);
      row(v.ok ? 'gate-passed' : 'gate-refused', { note: v.ok ? `kept ${v.kept.join(', ')}; removed ${v.removed.length}${v.removed.length ? ' (' + v.removed.join(', ') + ')' : ''}` : v.why, file: rel, kept: v.kept, removed: v.removed, missing: v.missing, loops: v.loops });
      if (!v.ok) process.exit(1);
      res.files[rel] = v.source; } }
  if (LAND) { for (const [rel, c] of Object.entries(res.files || {})) { const f = path.join(ROOT, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, c); }
    const tf2 = path.join(ROOT, testPath); fs.mkdirSync(path.dirname(tf2), { recursive: true }); fs.writeFileSync(tf2, testText);
    { const ms = methodsOf([]); row('solved', { note: plainOf(WAYS_EG.w.said(ms)), methods: ms, way: WAY }); }
    row('landed', { note: `${Object.keys(res.files || {}).length} file(s) and ${testPath} written into Nexus`, files: Object.keys(res.files || {}) }); }
  process.exit(0);
})().catch((e) => { row('error', { note: e.stack.split('\n').slice(0, 3).join(' | ') }); process.exit(1); });
