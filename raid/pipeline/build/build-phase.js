'use strict';
// raid/pipeline/build/build-phase.js — a COS pipeline step (his scripts folder holds a one-line door to it: data/ is never committed): build one phase with the local models (cos/build/emerge-build.js), and repair itself.
// James, 2026-11-24: "told you that pipeline is the end state. get it working, and get the system repairing itself. less it needs you the better."
// Input (NEXUS_STEP_INPUT): { map, phase, rounds }. Each round resumes from the run's own gap files on disk; it goes on while a round passes more
// pieces than the one before, and stops when the module passes or a round makes no progress. The last line is the output, as JSON.
const { spawnSync } = require('child_process'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..', '..');
const inp = (() => { try { return JSON.parse(process.env.NEXUS_STEP_INPUT || '{}'); } catch (_) { return {}; } })();
const MAP = inp.map || 'docs/2026-10-17-pieces-not-order-phasemap.spec', PHASE = inp.phase || 'EMB3_the_autocorrect', ROUNDS = Number(inp.rounds) || (inp.retry && Number(inp.retry.max) >= 0 ? 1 + Number(inp.retry.rounds != null ? inp.retry.rounds : inp.retry.max) : 6);   // PC32 2026-12-03: a request's own retry
const BUILD = path.join(ROOT, 'raid', 'data', 'build');
// James, 2026-11-24: "3b needs to do it's pices": the 3b alone; what it cannot do is broken down and asked of Nexus, not of a bigger model
// James, 2026-11-24: "a bigger model, only if we hit an actual wall." The rung climbs only when a piece cannot be broken down any further (no new
// smaller piece can be named, or it loops); each climb is a row in the build's record, a wall to look at.
// 2026-11-30 — James: "yes, only use 3b. using the intelligence system, gates, schemas, templates, framework, etc. and the agent tools to expand their capacity. its all in the gates, models to expand context, and the tools." (HN_D2: "i don't see any reason why it would need a bigger model"): no 7b anywhere
const LADDER = inp.ladder || 'huihui_ai/qwen2.5-coder-abliterate:3b,huihui_ai/llama3.2-abliterate:3b,huihui_ai/smallthinker-abliterated:3b';   // 2026-11-29 his: 'trying different 3b model also': the three 3bs before the 7b
const lastRun = () => fs.readdirSync(BUILD).filter((f) => /^cbuild-.*\.jsonl$/.test(f)).map((f) => ({ f, t: fs.statSync(path.join(BUILD, f)).mtimeMs })).sort((a, b) => b.t - a.t)[0];
const rowsOf = (f) => fs.readFileSync(path.join(BUILD, f), 'utf8').split('\n').filter(Boolean).map((l) => { try { return JSON.parse(l); } catch (_) { return {}; } });
const rounds = []; let best = -1;
// 2026-11-26 — James: "it needs to run end to end, fix itself each time and return to the original request, and retry, until it either does it
// or figures out how." Every way a build ends unbuilt (refused, no progress, the top of the ladder) files its failure and grows one branch back
// to the original request: the same map and phase, built again with the next way not yet tried (stronger readers, a fresh plan, the strongest
// model). When every way is tried, the last branch figures out how: what the builder lacked is written as a phase of the builder's own map
// through Idearium, with the evidence, so the next build has it. Each attempt is a node grown from the one before, on the canvas.
// 2026-11-29 — James: "Memory first". The 7b held 4,080 MB and was never idle 10 minutes (first strong reader, second rung, seven builds), so
// COS's idle rule never put it to sleep. The 3bs read first; the 7b last, woken only when it is reached
const STRONG = 'huihui_ai/llama3.2-abliterate:3b,huihui_ai/qwen2.5-coder-abliterate:3b,huihui_ai/smallthinker-abliterated:3b';
const TOP = 'huihui_ai/qwen2.5-coder-abliterate:3b';   // was the 7b; the strongest is the method, not a bigger model (his, 2026-11-30)
const WAYS = [
  { id: 'strong-readers', what: 'the stronger readers write and check its examples first', input: { readers: STRONG } },
  { id: 'fresh-plan', what: 'planned again from nothing: its functions read again, its examples asked again', input: { fresh: true } },
  { id: 'top-model', what: 'the strongest model builds every piece', input: { ladder: TOP } },
];
// EMB8 / PC40a (2026-12-02) — James: "yes and i want the method listed when they solve a problem with my framework methods, a agent tool or a
// system." The ways past a gap are the gate's (cos/pipeline/types/build-pieces.gatetype ways:, his own copy in COS's data first): his framework's
// steps, then the models; the next one not tried is Emerge's choice (cos/build/ways.eg next_way), never the same way twice. A framework way hands
// the build its method (--method <framework>:<step>); every way rides with the build (--way) so what solved it is named.
const gateWays = () => { for (const f of [path.join(ROOT, 'cos', 'data', 'manager', 'pipeline', 'gate-types', 'build-pieces.gatetype'), path.join(ROOT, 'raid', 'pipeline', 'types', 'build-pieces.gatetype')]) {
  try { const ty = JSON.parse(fs.readFileSync(f, 'utf8')); if (Array.isArray(ty.ways) && ty.ways.length) return ty.ways.map((w) => ({ ...w, input: { ...(w.input || {}), ...(w.kind === 'framework' ? { method: w.ref } : {}) } })); } catch (_) {} }
  return WAYS.map((w) => ({ kind: 'model', ...w })); };
const nextWay = (tried) => { try { const RT = require(path.join(ROOT, 'emerge', 'emerge', 'lang', 'runtime.js')), W = require('./eg-build/ways.js')(RT.createRuntime({ file: path.join(__dirname, 'ways.eg') }));
  const plain = (v) => JSON.parse(JSON.stringify(v, (k, x) => (x instanceof Map ? Object.fromEntries(x) : x))); const w = W.next_way(gateWays(), tried); return w == null ? null : plain(w); }
  catch (e) { const ws = gateWays(); return ws.find((w) => !tried.includes(w.id)) || null; } };
const wayArgs = () => [...(inp.method ? ['--method', String(inp.method)] : []), ...(inp.way ? ['--way', JSON.stringify(inp.way)] : [])];
// 2026-12-02 — the gate's clipboard (cos/build/notes.eg). James: "when it fails, it needs to understand why, the conditions and how to fix it.
// use mental models like a clipboard for mental notes ... save it in the gate so it can reference each one and mark them with a status".
// Each failure is read into its condition and fix and jotted on the phase's clipboard (a node file in COS's build data, kept across attempts).
// A condition (the machine, a system not answering, time) does not spend a way: it is fixed and the SAME way tried again, at most 3 times.
const SYSTEM_PORTS = { idearium: 4800, cortex: 3748, intelligence: 3753, copilot: 3750, diagnostic: 7825, guardian: 7820, loom: 3752, versionium: 3754, architect: 3747, orchestrator: 9000, emerge: 4900, 'ollama-bridge': 3749 };
const plainOf = (v) => JSON.parse(JSON.stringify(v, (k, x) => (x instanceof Map ? Object.fromEntries(x) : x)));
const clipboardAfter = (evidence) => {
  const file = path.join(BUILD, 'notes', `${PHASE}.clipboard.json`);
  try {
    const RT = require(path.join(ROOT, 'emerge', 'emerge', 'lang', 'runtime.js')), N = require('./eg-build/notes.js')(RT.createRuntime({ file: path.join(__dirname, 'notes.eg') }));
    let clip; try { clip = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (_) { clip = plainOf(N.clipboard(PHASE)); }
    const r = plainOf(N.after_failure(clip, evidence));
    fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, JSON.stringify(r.clip, null, 1));
    return { understood: r.understood, notes: plainOf(N.for_prompt(r.clip, 8)), file: path.relative(ROOT, file).replace(/\\/g, '/') };
  } catch (e) { return { understood: null, notes: [], file: null, error: e.message }; }
};
// 2026-12-02 — James: "everything through raid, then raid to the drawbridge." Each piece's words read word for word by Emerge's say, asked of RAID
// (POST /api/raid/read), which reaches Emerge through its drawbridge. Synchronous (this planner is), through a child that asks; RAID or Emerge
// not answering gives no readings, said, and the map falls back to the vocabulary alone.
const raidReadSync = (sentences) => {
  const ask = "let t='';process.stdin.on('data',c=>t+=c).on('end',()=>{const b=t;const r=require('http').request({host:'127.0.0.1',port:3748,path:'/api/raid/read',method:'POST',timeout:300000,headers:{'content-type':'application/json','content-length':Buffer.byteLength(b)}},(s)=>{let o='';s.on('data',c=>o+=c);s.on('end',()=>process.stdout.write(o));});r.on('error',()=>process.stdout.write('{}'));r.on('timeout',()=>{r.destroy();process.stdout.write('{}');});r.end(b);});";
  try { const o = spawnSync(process.execPath, ['-e', ask], { input: JSON.stringify({ sentences }), encoding: 'utf8', timeout: 320000, windowsHide: true });
    const j = JSON.parse(String(o.stdout || '{}')); return Array.isArray(j.readings) ? j.readings : null; } catch (_) { return null; }
};
// one note on the phase's clipboard (a question the map raised, …), kept with the rest
const clipboardJot = (n) => {
  const file = path.join(BUILD, 'notes', `${PHASE}.clipboard.json`);
  try { const RT = require(path.join(ROOT, 'emerge', 'emerge', 'lang', 'runtime.js')), N = require('./eg-build/notes.js')(RT.createRuntime({ file: path.join(__dirname, 'notes.eg') }));
    let clip; try { clip = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (_) { clip = plainOf(N.clipboard(PHASE)); }
    if ((clip.notes || []).some((x) => x.text === n.text && x.status === 'open')) return;
    fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, JSON.stringify(plainOf(N.jot(clip, n)).clip, null, 1)); } catch (_) {}
};
// the vocabulary a piece is mapped to (what Nexus already has; never invented): Pillar's primitive contracts, Emerge's own operations whose
// names are not everyday words (signal to noise: "get", "has", "range" would match any sentence), and the Emerge functions Nexus already has
// whose names are compounds (a_b), each with its own comment line. Kept ten minutes.
let VOCAB = null;
const primitiveVocab = () => {
  if (VOCAB && Date.now() - VOCAB.at < 600000) return VOCAB.items;
  const items = [];
  try { const s = fs.readFileSync(path.join(ROOT, 'pillar', 'contracts', 'contracts.eg'), 'utf8'); const re = /id: "pillar:([a-z]+)"[\s\S]{0,400}?meaning: "([^"]{0,200})/g; let m;
    while ((m = re.exec(s))) items.push({ id: 'pillar:' + m[1], kind: 'pillar', title: m[1], text: m[2] }); } catch (_) {}
  try { const s = fs.readFileSync(path.join(ROOT, 'raid', 'pipeline', 'idearium', 'lib', 'gaps.eg'), 'utf8'), b = /let BUILTINS = \[([^\]]+)\]/.exec(s);
    for (const n of (b ? b[1].match(/"([a-z_0-9]+)"/g) || [] : []).map((x) => x.slice(1, -1))) if (n.includes('_') || ['json', 'sha256', 'hex', 'utf8', 'split', 'join', 'keys', 'values', 'sqrt', 'floor'].includes(n)) items.push({ id: 'emerge:' + n, kind: 'emerge', title: n, text: '' }); } catch (_) {}
  const walk = (d, depth) => { if (depth > 5) return; let es = []; try { es = fs.readdirSync(d, { withFileTypes: true }); } catch (_) { return; }
    for (const e of es) { if (e.isDirectory()) { if (!/^(node_modules|data|phases|_archive|\.git|eg-build|test|tests|build|bench)$/.test(e.name)) walk(path.join(d, e.name), depth + 1); }
      else if (e.name.endsWith('.eg') && !e.name.endsWith('.test.eg')) { let s = ''; try { s = fs.readFileSync(path.join(d, e.name), 'utf8'); } catch (_) { continue; }
        const rel = path.relative(ROOT, path.join(d, e.name)).replace(/\\/g, '/'); const re = /(?:^\/\/\s*(.*)\n)?^fn ([a-z][a-z0-9]*_[a-z0-9_]+)\(/gm; let m;
        while ((m = re.exec(s))) items.push({ id: `${rel}#${m[2]}`, kind: 'nexus', title: m[2], text: (m[1] || '').slice(0, 160) }); } } };
  walk(ROOT, 0);
  VOCAB = { at: Date.now(), items }; return items;
};
const systemNamed = (text) => { const t = String(text || '').toLowerCase();
  for (const [s, port] of Object.entries(SYSTEM_PORTS)) if (t.includes(s) || t.includes(`:${port}`)) return s; return null; };
const backToRequest = (why, extra = {}) => {
  const tried = [].concat(inp.tried || []), attempt = Number(inp.attempt) || 1;
  const clip = clipboardAfter([why, ...rounds.map((r) => r && r.last).filter(Boolean)].join(' | '));
  const u = clip.understood, fixes = Number(inp.conditionFixes) || 0;
  if (u && !u.spends_a_way && u.kind !== 'unknown' && fixes < 3) {
    const sys = u.kind === 'system' ? systemNamed(why) : null;
    const fix = sys ? { id: `${PHASE}:fix-${fixes + 1}`, label: `fix the condition first: start ${sys} through COS`, why: u.condition,
      step: { type: 'http', config: { method: 'POST', url: `http://127.0.0.1:7799/api/cos/systems/${sys}/start`, failOnHttpError: false, body: JSON.stringify({ by: `the build of ${PHASE}: ${u.condition}` }) } } } : null;
    const same = { id: `${PHASE}:same-way-${fixes + 1}`, label: `the condition fixed, the same way again: build ${PHASE}`, why: `${u.condition} → ${u.fix}`,
      ...(fix ? { depends_on: [fix.id] } : {}),
      step: { type: 'script', config: { script: 'build-phase.js', input: { ...inp, conditionFixes: fixes + 1 }, timeoutMs: 3600000 } } };
    console.log(JSON.stringify({ ok: false, phase: PHASE, why, attempt, tried, understood: u, notes: clip.notes, clipboard: clip.file, ...extra, branches: [...(fix ? [fix] : []), same] }));
    process.exit(1);
  }
  const way = nextWay(tried);
  extra = { ...extra, understood: u, notes: clip.notes, clipboard: clip.file };
  const origin = { map: MAP, phase: PHASE, rounds: inp.rounds, ...(inp.steps ? { steps: true } : {}), origLadder: inp.origLadder || LADDER, ladder: inp.origLadder || LADDER };
  const failure = { id: `${PHASE}:failure-${attempt}`, label: `file the failure: ${PHASE}, attempt ${attempt}`, recovers: false, why: 'the evidence goes to Cortex, counted (anomaly, coincidence, invariant)',
    step: { type: 'http', config: { method: 'POST', url: 'http://127.0.0.1:3748/api/failure-modes', failOnHttpError: false,
      body: JSON.stringify({ faultClass: 'not-built', where: PHASE, system: 'raid/pipeline/build', summary: `${PHASE} attempt ${attempt} (${tried.join(', ') || 'first way'}): ${why}`.slice(0, 600), evidence: rounds }) } } };
  const next = way
    ? { id: `${PHASE}:attempt-${attempt + 1}`, label: `back to the request: build ${PHASE} again (attempt ${attempt + 1}, ${way.id})`, why: `${why} → ${way.what}`,
      step: { type: 'script', config: { script: 'build-phase.js', input: { ...origin, ...way.input, way: { id: way.id, kind: way.kind || 'model', ref: way.ref || null }, attempt: attempt + 1, tried: [...tried, way.id] }, timeoutMs: 3600000 } } }
    : { id: `${PHASE}:how`, label: `figure out how: what the builder lacked for ${PHASE}, written as a phase`,
      // recovers false (2026-12-09, his: "i want to ground anything"): figuring out how ends the loop but is no build; it counted as recovery,
      // so run fa165b17 ran evidence and ledger and logged PC33c2 "built" when nothing was built
      recovers: false, why: `every way was tried (${tried.join(', ')}): ${why}`,
      // 2026-12-06 (PC33): written by RAID's drawbridge (raid/pipeline/cli.eg add-phase, Emerge), not Idearium's phases/add; url-encoded,
      // because a script step splits its args on spaces
      step: { type: 'script', config: { script: 'raid/pipeline/cli.eg', input: { args: 'add-phase ' + encodeURIComponent(JSON.stringify({ map: 'docs/2026-11-25-break-anything-down-phasemap.spec', prefix: 'UD',
          words:`Found by the pipeline, 2026-11-26 loop (his: "fix itself each time and return to the original request, and retry, until it either does it or figures out how"). ${PHASE} (${MAP}) was not built after ${attempt} attempts (${tried.join(', ')}). The last reason: ${why}. The builder gains what this names; then ${PHASE} is built again from its request.`.slice(0, 1800) })) } } } };
  console.log(JSON.stringify({ ok: false, phase: PHASE, why, attempt, tried, ...extra, branches: [failure, next] }));
  process.exit(1);
};
const readersArg = inp.readers ? ['--readers', String(inp.readers)] : [];
if (inp.fresh) for (const f of [`${PHASE}.examples.json`, `${PHASE}.signatures.json`]) { try { fs.unlinkSync(path.join(ROOT, 'raid', 'data', 'build', 'tasks', f)); } catch (_) {} }
// 2026-11-26 — the queue (his: "What ever gets the pipeline building all of this the quickest. Once that happens, nexus can build in my sleep" ·
// "what if we build per node. then we could have all of the phase nodes build one by one. bottom up?"). Idearium's own queue of ready phases
// (GET /api/phases/next: dependencies closed, files named, no open decision; sorted by what each unlocks) is read by route; the phases the
// Emerge builder can build (an .eg file of their own that is not a test) each become a branch that plans and builds itself piece by piece
// (input.steps). They wait on nothing but this step, and the pipeline's parallel setting runs them one at a time: a phase that sticks files
// its failure and grows its climb, and the next phase still runs.
// 2026-11-29 — James: "Memory first". Seven builds ran at once (the room rule below held only the scheduled queue), COS stalled up to 97 s
// with 2 GB free. Every build waits, never fails, while two others run or free memory is under 2.5 GB, and says so; it checks again each minute.
// the memory held by engines COS already runs for this build's own ladder (model-<name>, as inference.eg's process_of names them), in GB; 0 when
// it cannot be read (said once). Windows: tasklist; elsewhere /proc.
function ladderHeldGB(sp) {
  const proc = (m) => 'model-' + String(m).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const want = new Set(String(LADDER).split(',').map((m) => m.trim()).filter(Boolean).map(proc));
  const ask = "require('http').get({host:'127.0.0.1',port:7799,path:'/api/cos/systems',timeout:60000},r=>{let t='';r.on('data',c=>t+=c);r.on('end',()=>{try{process.stdout.write(JSON.stringify((JSON.parse(t).systems||[]).filter(x=>x.state==='up'&&x.pid).map(x=>[x.name,x.pid])))}catch(e){process.stdout.write('[]')}})}).on('error',()=>process.stdout.write('[]'))";
  let held = 0;
  try {
    const ups = JSON.parse(String((sp(process.execPath, ['-e', ask], { encoding: 'utf8', timeout: 70000 }) || {}).stdout || '[]') || '[]');
    for (const [name, pid] of ups) {
      if (!want.has(name)) continue;
      if (process.platform === 'win32') { const o = String((sp('tasklist', ['/FI', `PID eq ${pid}`, '/FO', 'CSV', '/NH'], { encoding: 'utf8', timeout: 15000 }) || {}).stdout || ''); const kb = Number(((o.split('","')[4] || '').replace(/[^0-9]/g, '')) || 0); held += kb / 1048576; }
      else { try { const kb = Number((/VmRSS:\s+(\d+)/.exec(require('fs').readFileSync(`/proc/${pid}/status`, 'utf8')) || [])[1] || 0); held += kb / 1048576; } catch (_) {} }
    }
  } catch (e) { if (!ladderHeldGB.said) { console.error('[build-phase] the ladder\'s loaded engines could not be read (' + e.message + '): counted as taken'); ladderHeldGB.said = true; } }
  return held;
}
function roomToBuildSync() {   // the single-phase path below runs synchronously, so the wait is synchronous too (a child asks COS; Atomics sleeps)
  const os = require('os'), { spawnSync: sp } = require('child_process'), t0 = Date.now(), nap = new Int32Array(new SharedArrayBuffer(4));
  const ask = "require('http').get({host:'127.0.0.1',port:7799,path:'/api/cos/automation/pipeline-runs?limit=40',timeout:20000},r=>{let t='';r.on('data',c=>t+=c);r.on('end',()=>{try{const j=JSON.parse(t);process.stdout.write(String(j.runs.filter(x=>(x.status==='running'||x.status==='paused')&&/build/i.test(String(x.pipelineName||''))).length))}catch(_){process.stdout.write('0')}})}).on('error',()=>process.stdout.write('0'))";
  for (let said = ''; Date.now() - t0 < 6 * 3600e3;) {
    const n = Number(String((sp(process.execPath, ['-e', ask], { encoding: 'utf8', timeout: 30000 }) || {}).stdout || '0').trim()) || 0;
    // 2026-12-03 (his "Then get the pipeline buildin"): EMB3 waited here with 2.1 GB free while the 2.3 GB held was its own first model
    // (qwen2.5-coder 3b's engine, up and idle): memory the build needs anyway is room it has, not room taken
    const freeGB = os.freemem() / 1073741824 + ladderHeldGB(sp), others = Math.max(0, n - 1);
    if (others < 2 && freeGB >= 2.5) return;
    const why = `waits for room: ${others} other builds running, ${freeGB.toFixed(1)} GB free (a build starts with fewer than 2 others and 2.5 GB free)`;
    if (why !== said) { console.error('[build-phase] ' + PHASE + ' ' + why); said = why; }
    Atomics.wait(nap, 0, 0, 60000); }
}
if (!inp.queue) roomToBuildSync();
if (inp.queue) {
  const http = require('http');
  const get = (port, p) => new Promise((res) => { const q = http.get({ host: '127.0.0.1', port, path: p, timeout: 180000 }, (r) => { let t = ''; r.on('data', (c) => t += c); r.on('end', () => { try { res(JSON.parse(t)); } catch (_) { res(null); } }); }); q.on('timeout', () => { q.destroy(); res(null); }); q.on('error', () => res(null)); });
  (async () => {
    // a scheduled run steps aside while an earlier run of the same pipeline is still going (two at once would double the memory it needs)
    if (inp.pipelineId) { const rs = await get(7799, `/api/cos/automation/pipeline-runs?pipelineId=${encodeURIComponent(inp.pipelineId)}&limit=5`);
      const going = ((rs && rs.runs) || []).filter((r) => r.status === 'running' || r.status === 'paused');
      if (going.length > 1) { console.log(JSON.stringify({ ok: true, skipped: true, why: `an earlier run is still going (${going.slice(1).map((r) => r.id.slice(0, 8)).join(', ')}): this one steps aside`, branches: [] })); process.exit(0); } }
    // 2026-11-29 — the constraint he asked to be acknowledged ("constraints and failure modes need to be acknowledged"): seven builds shared
    // the 3b's three slots (Cortex failure mode slot-contention), each waiting its turn. The scheduled builder also steps aside while three
    // or more builds of any phase already run, saying so; the queue is taken when there is room (his f(slope): contract near instability)
    { const all = await get(7799, '/api/cos/automation/pipeline-runs?limit=40');
      const building = ((all && all.runs) || []).filter((r) => (r.status === 'running' || r.status === 'paused') && /build/i.test(String(r.pipelineName || '')) && r.pipelineId !== inp.pipelineId);
      if (building.length >= 3) { console.log(JSON.stringify({ ok: true, skipped: true, why: `${building.length} builds already share the engine's three slots: the queue waits for room (slot-contention)`, branches: [] })); process.exit(0); } }
    // 2026-12-06 (PC33; his: "there shouldn't be call because your merging them into one?"): a chosen map's ready phases come from RAID's
    // pipeline drawbridge in Emerge (raid/pipeline/cli.eg next), read from the maps and the phase ledger, no call to Idearium
    let q = null;
    if (inp.map) {
      const r = spawnSync(process.execPath, [path.join(ROOT, 'emerge', 'emerge', 'lang', 'eg.js'), 'run', path.join(ROOT, 'raid', 'pipeline', 'cli.eg'), 'next', JSON.stringify({ map: String(inp.map) })], { cwd: ROOT, encoding: 'utf8', env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' }, timeout: 300000, windowsHide: true });
      let a = null; try { a = JSON.parse(String(r.stdout || '').trim().split('\n').pop()); } catch (_) {}
      if (a && a.ok) q = { queue: (a.ready || []).map((x) => ({ id: x.id, map: a.map, status: x.status })) };
    } else q = await get(4800, '/api/phases/next');
    if (!q || !Array.isArray(q.queue)) {
      // 2026-12-02: 19 scheduled runs failed here in one day while Idearium was down; now the condition is jotted, Idearium started through
      // COS, and the queue read again (at most 3 times), instead of failing until someone notices
      const why = 'Idearium did not give its queue of ready phases (GET /api/phases/next)', fixes = Number(inp.conditionFixes) || 0;
      const clip = clipboardAfter(why);
      const branches = fixes < 3 ? [
        { id: `queue:fix-${fixes + 1}`, label: 'fix the condition first: start idearium through COS', why: 'a Nexus system the build needs did not answer',
          step: { type: 'http', config: { method: 'POST', url: 'http://127.0.0.1:7799/api/cos/systems/idearium/start', failOnHttpError: false, body: JSON.stringify({ by: 'the build queue: Idearium did not answer' }) } } },
        { id: `queue:again-${fixes + 1}`, label: 'the queue again, Idearium started', depends_on: [`queue:fix-${fixes + 1}`], why,
          step: { type: 'script', config: { script: 'build-phase.js', input: { ...inp, conditionFixes: fixes + 1 }, timeoutMs: 600000 } } }] : [];
      console.log(JSON.stringify({ ok: false, why, understood: clip.understood, notes: clip.notes, clipboard: clip.file, branches })); process.exit(1);
    }
    // 2026-11-29 — W1 (his: "a way to select phasemaps? phases? in the canvas?"): a chosen map narrows the queue to its own phases, or, for a
    // map of maps (the WARP 2 map), to every phase it names; the queue's own order (dependencies first) is kept
    if (inp.map) { let ids = new Set(); try { ids = new Set((fs.readFileSync(path.join(ROOT, String(inp.map)), 'utf8').match(/\b[A-Z][A-Za-z]*\d+[a-z]?_[A-Za-z0-9_]+/g) || [])); } catch (_) {}
      q.queue = q.queue.filter((x) => x.map === inp.map || ids.has(x.id));
      if (!q.queue.length) { console.log(JSON.stringify({ ok: true, why: `no phase of ${inp.map} is ready (its dependencies not closed, or none open)`, branches: [] })); process.exit(0); } }
    // buildable: an .eg file of its own, and examples the builder can test against, read by the builder's own reader (lib/test-first.js
    // examplesFrom). Found on the first scheduled run (71eefa48): GW0, OL1 and OS3 had none, the builder refused all three, and OS3's 39
    // "pieces" were a JavaScript file's constants
    const TF = require(path.join(ROOT, 'lib', 'test-first.js')), mapText = {};
    const hasExamples = (x) => { try { mapText[x.map] = mapText[x.map] || fs.readFileSync(path.join(ROOT, x.map), 'utf8'); return (TF.examplesFrom(mapText[x.map], x.id) || []).length > 0; } catch (_) { return false; } };
    // UD23: a phase without examples is taken too now: the builder has three readers agree on them first (examples-agreed); those with
    // examples of his go first
    const emerge = (x) => (x.files || []).some((f) => /\.eg$/.test(f) && !/(^|\/)test\//.test(f) && !/\.test\.eg$/.test(f));
    const take = q.queue.filter(emerge).sort((a, b) => Number(hasExamples(b)) - Number(hasExamples(a))).slice(0, Number(inp.limit) || 3);
    const skipped = q.queue.filter((x) => !emerge(x)).slice(0, 10).map((x) => `${x.id} (${(x.files || []).some((f) => /\.eg$/.test(f)) ? 'no examples to build against' : 'no Emerge file of its own'})`);
    const SID = (s) => String(s).replace(/[^\w.:-]/g, '_');
    const branches = take.map((x) => ({ id: `phase:${SID(x.id)}`, label: `build ${x.id}`, why: `ready, unlocks ${x.unlocks}: ${x.why}`, onFail: 'continue',
      step: { type: 'script', config: { script: 'build-phase.js', input: { map: x.map, phase: x.id, steps: true, ladder: inp.ladder || LADDER, ...(inp.adversaries ? { adversaries: inp.adversaries } : {}) }, timeoutMs: 2700000 } } }));
    console.log(JSON.stringify({ ok: true, ready: q.queue.length, building: take.map((x) => x.id), skipped, branches }));
    process.exit(0);
  })();
} else
// 2026-11-26 — one piece, one step (his: "it should not be one box. one box is one step. each step has to build upon the last"). With
// input.steps, the first step plans: one branch per planned piece not yet passed, each waiting on the one before. A piece's step builds only
// that piece (emerge-build --only); a helper it needs becomes its own step, then the piece again after it; held with nothing to break it into,
// the step fails and grows its recovery (the failure filed, the next model up), as a whole build does.
if (inp.steps) {
  const SID = (s) => String(s).replace(/[^\w.:-]/g, '_');
  const builds = () => fs.readdirSync(BUILD).filter((f) => /^cbuild-.*\.jsonl$/.test(f)).map((f) => ({ f, t: fs.statSync(path.join(BUILD, f)).mtimeMs })).sort((a, b) => b.t - a.t)
    .map((x) => ({ f: x.f, rs: rowsOf(x.f) })).filter((b) => (b.rs[0] || {}).phase === PHASE);
  const pieceStep = (name, why, deps) => ({ id: `${PHASE}:${SID(name)}`, label: `build ${name}`, why, ...(deps ? { depends_on: deps } : {}),
    step: { type: 'script', config: { script: 'build-phase.js', input: { ...inp, piece: name }, timeoutMs: 2700000 } } });
  const run1 = (piece) => spawnSync(process.execPath, [path.join(ROOT, 'raid', 'pipeline', 'build', 'emerge-build.js'), '--map', MAP, '--phase', PHASE, '--ladder', LADDER, ...wayArgs(), ...(inp.retry ? ['--retry', JSON.stringify(inp.retry)] : []), ...(piece ? ['--only', piece] : []), ...(inp.adversaries ? ['--adversaries', String(inp.adversaries)] : []), ...readersArg], { cwd: ROOT, stdio: 'ignore', timeout: 3 * 3600 * 1000 });
  if (!inp.piece) {
    let b = inp.fresh ? null : builds()[0]; if (!b || !b.rs.some((r) => r.state === 'planned')) { run1(null); b = builds()[0]; }
    const rs = (b && b.rs) || [];
    // the builder refused the phase (no examples, no plan): said as a failure, never a silent "done" with nothing planned (71eefa48)
    const refusedRow = rs.find((r) => r.state === 'refused');
    if (refusedRow || !rs.some((r) => r.state === 'planned')) backToRequest(refusedRow ? 'the builder refused it: ' + String(refusedRow.note || '').slice(0, 300) : 'the builder planned nothing');
    const planned = (((rs.find((r) => r.state === 'planned') || {}).exports) || []).map((x) => x.name).filter((n) => !/^[A-Z][A-Z0-9_]*$/.test(n));   // a constant is no piece to build
    const pcs = ([...rs].reverse().find((r) => r.state === 'pieces') || {}).pieces || [], ok = new Set(pcs.filter((p) => p.status === 'passed').map((p) => p.name));
    let todo = planned.filter((n) => !ok.has(n)); let prev = null;
    // 2026-12-02 — James: "the pipeline needs to figure out how many pieces it needs with analysis and deomposition using the request, the dag
    // and bidirectional causal chaining." · "yes." Backwards from the end state (cos/build/backplan.eg over cos/pipeline/backward.eg): each
    // planned function a condition of it, each function's needs read from its plan's words, cycles refused by WARP 2's causal layer, passed
    // pieces met; then forward from the leaves. A piece waits only on what it needs, so one failure blocks only what needs it. The old chain
    // (each piece after the one before) stays as the fallback when the analysis cannot run.
    const exportsRow = ((rs.find((r) => r.state === 'planned') || {}).exports || []).filter((x) => planned.includes(x.name));
    let back = null;
    try {
      const qf = path.join(BUILD, 'notes', `${PHASE}.backplan-in.json`); fs.mkdirSync(path.dirname(qf), { recursive: true });
      const ex = exportsRow.map((x) => ({ name: x.name, does: String(x.does || '') }));
      const rd = raidReadSync(ex.map((x) => x.does || x.name)), readings = {};
      if (rd) ex.forEach((x, i) => { const r = rd[i]; if (r && r.meaning) readings[x.name] = r.meaning; });
      fs.writeFileSync(qf, JSON.stringify({ end_state: `${PHASE}: its examples pass`, pass_when: 'the phase\'s own test passes', exports: ex, passed: [...ok], primitives: primitiveVocab(), readings }));
      const o = spawnSync(process.execPath, [path.join(ROOT, 'emerge', 'emerge', 'lang', 'eg.js'), 'run', path.join(__dirname, 'backplan-run.eg'), qf], { encoding: 'utf8', timeout: 60000, windowsHide: true });
      back = JSON.parse(String(o.stdout || '').trim().split('\n').pop());
      if (!back || !Array.isArray(back.pieces)) back = null;
    } catch (_) { back = null; }
    let branches;
    if (back) {
      // all the pieces mapped first (his "all the pieces mapped first. then built"): the map is kept as a node file beside the gate, and a piece
      // that names no primitive is a gap on the clipboard (its question); mapped pieces are built first, unmapped ones after them
      const M = back.map || { pieces: [], unmapped: [], gaps: [] };
      try { fs.writeFileSync(path.join(BUILD, 'notes', `${PHASE}.map.json`), JSON.stringify({ phase: PHASE, at: Date.now(), waves: back.waves, needs: back.needs, ...M }, null, 1)); } catch (_) {}
      { const byPiece = {}; for (const g of M.gaps || []) (byPiece[g.piece] = byPiece[g.piece] || []).push(g);
        for (const [pc, gs] of Object.entries(byPiece)) { const ws = gs.map((x) => x.word).filter(Boolean);
          clipboardJot({ kind: 'question', text: ws.length ? `${pc}: ${ws.length} word(s) not in Nexus's words yet (teach each once: eg teach "<word>" as <a word Nexus has>): ${ws.join(', ')}` : gs[0].question, source: 'the map (Emerge say, through RAID)' }); } }
      const un = new Set(M.unmapped || []);
      todo = [...back.pieces.filter((n) => todo.includes(n) && !un.has(n)), ...back.pieces.filter((n) => todo.includes(n) && un.has(n))];
      const sid = (n) => `${PHASE}:${SID(n)}`;
      branches = todo.map((n) => { const deps = (back.needs[n] || []).filter((d) => todo.includes(d));
        return pieceStep(n, deps.length ? `needs ${deps.join(', ')} (worked back from the end state)` : 'needs nothing not yet built (a leaf of the end state\'s DAG)', deps.length ? deps.map(sid) : null); });
      prev = todo.length ? todo.map(sid) : null;
    } else {
      branches = todo.map((n, i) => { const s = pieceStep(n, i ? `after ${todo[i - 1]}` : 'the first piece not yet built', prev ? [prev] : null); prev = s.id; return s; });
      prev = prev ? [prev] : null;
    }
    // 2026-11-26 — James: "The compiler needs to be a step also in the pipeline." After the last piece, Emerge's own door compiles the module
    // and runs its test: two nodes on the canvas, each its own pass or fail (POST :4900/lang/check and /lang/test, { path }).
    const file = (rs.find((r) => r.state === 'planned') || {}).file;
    if (file && /\.eg$/.test(file)) {
      const testFile = file.replace(/([^/]+)\.eg$/, 'test/$1.test.eg');
      const door = (verb, p, label, why, deps) => ({ id: `${PHASE}:${verb}`, label, why, ...(deps ? { depends_on: deps } : {}),
        step: { type: 'http', config: { method: 'POST', url: `http://127.0.0.1:4900/lang/${verb}`, body: JSON.stringify({ path: p }), timeoutMs: 600000 } } });
      const c = door('check', file, `compile ${file}`, 'Emerge\'s compiler checks the module the pieces made', prev);   // prev: every piece (the DAG's tips), or the chain's last
      branches.push(c, door('test', testFile, `test ${testFile}`, 'the phase\'s own test, run by Emerge', [c.id]));
    }
    console.log(JSON.stringify({ ok: true, phase: PHASE, planned, passed: [...ok].filter((n) => planned.includes(n)), ...(back ? { backplan: { count: back.count, waves: back.waves, needs: back.needs, refused: back.refused } } : { backplan: null }), branches }));
    process.exit(0);
  }
  run1(inp.piece);
  { const r0 = (builds()[0] || {}).rs || [], refusedRow = r0.find((r) => r.state === 'refused');
    // refused before any model was asked (no examples): no model can fix that, so no climb and no failure filed per piece
    if (refusedRow) backToRequest('the builder refused it: ' + String(refusedRow.note || '').slice(0, 300), { piece: inp.piece }); }
  const rs = (builds()[0] || {}).rs || [], pcs = ([...rs].reverse().find((r) => r.state === 'pieces') || {}).pieces || [], me = pcs.find((p) => p.name === inp.piece) || {};
  if (me.status === 'passed') { console.log(JSON.stringify({ ok: true, phase: PHASE, piece: inp.piece, tries: me.tries, models: me.models })); process.exit(0); }
  const helpers = pcs.filter((p) => p.blocks === inp.piece && p.status !== 'passed').map((p) => p.name);
  if (helpers.length) {
    const hs = helpers.map((h) => pieceStep(h, `${inp.piece} needs it first`));
    const again = { ...pieceStep(inp.piece, `again, with ${helpers.join(', ')}`, hs.map((h) => h.id)), id: `${PHASE}:${SID(inp.piece)}:again` };
    console.log(JSON.stringify({ ok: false, phase: PHASE, piece: inp.piece, why: `${inp.piece} needs ${helpers.join(', ')} first`, branches: [...hs, again] }));
    process.exit(1);
  }
  rounds.push({ round: 1, run: null, last: me.status || 'held', passed: 0, of: 1, note: String(me.last || '').slice(0, 300) });
} else {
for (let i = 1; i <= ROUNDS; i++) {
  spawnSync(process.execPath, [path.join(ROOT, 'raid', 'pipeline', 'build', 'emerge-build.js'), '--map', MAP, '--phase', PHASE, '--ladder', LADDER, ...wayArgs(), ...(inp.retry ? ['--retry', JSON.stringify(inp.retry)] : []), ...(inp.adversaries ? ['--adversaries', String(inp.adversaries)] : []), ...readersArg], { cwd: ROOT, stdio: 'ignore', timeout: 3 * 3600 * 1000 });
  const run = lastRun(), rs = run ? rowsOf(run.f) : [], end = rs[rs.length - 1] || {}, pcs = ([...rs].reverse().find((r) => r.state === 'pieces') || {}).pieces || [];
  const planned = new Set((((rs.find((r) => r.state === 'planned') || {}).exports) || []).map((x) => x.name)),
    // 2026-11-25: progress is the planned functions that hold, not every piece: helpers the model invents (six parse_json helpers for EMB10's
    // served_by, passing on compile alone) made each round look like progress
    passed = pcs.filter((p) => p.status === 'passed' && (!planned.size || planned.has(p.name))).length, done = ['examples-passed', 'landed'].includes(end.state);
  rounds.push({ round: i, run: run && run.f.replace(/\.jsonl$/, ''), last: end.state, passed, of: pcs.length, note: String(end.note || '').slice(0, 300) });
  console.log(`round ${i}: ${end.state} · ${passed} of ${pcs.length} pieces passed`);
  if (done) { console.log(JSON.stringify({ ok: true, phase: PHASE, rounds })); process.exit(0); }
  if (passed <= best) break; best = passed;
}
}
if (inp.queue) return;   // the queue answers by itself, above (a module's top level may return)
// 2026-11-25 (his: "Have it expand itself, fix itself, get it working using nexus to get it working if not ... This is meant to be autonoius"):
// a build that made no progress says what to try next, as branches the pipeline grows (PC26): the failure filed with Cortex (evidence, never a
// recovery), and the same build on the next model up (his: "a bigger model, only if we hit an actual wall" — a round with no progress is the
// wall). A retry that fails grows the next one; at the top of the ladder, nothing is left to try and the run fails, said.
const CLIMB = (inp.climb || 'huihui_ai/qwen2.5-coder-abliterate:3b,huihui_ai/llama3.2-abliterate:3b,huihui_ai/smallthinker-abliterated:3b').split(',');
const top = LADDER.split(',').map((m) => CLIMB.indexOf(m.trim())).reduce((a, b) => Math.max(a, b), -1), next = CLIMB[top + 1] || null;
const short = (m) => String(m).split('/').pop().replace(/[^\w.:-]/g, '');
// at the top of the ladder: back to the original request, the next way not yet tried (2026-11-26), never a dead end
if (!next) backToRequest(`no progress at the top of the ladder (${short(LADDER.split(',').pop())}): ${String((rounds[rounds.length - 1] || {}).last || '')} ${String((rounds[rounds.length - 1] || {}).note || '')}`.trim());
const branches = [
  { id: `${PHASE}:failure`, label: `file the failure: ${PHASE} made no progress`, recovers: false, why: 'the evidence goes to Cortex, counted (anomaly, coincidence, invariant)',
    step: { type: 'http', config: { method: 'POST', url: 'http://127.0.0.1:3748/api/failure-modes', failOnHttpError: false,
      body: JSON.stringify({ faultClass: 'no-progress', where: PHASE, system: 'raid/pipeline/build', summary: `${PHASE}: a round made no progress on ${LADDER}`, evidence: rounds.map((r) => ({ run: r.run, passed: r.passed, of: r.of, note: r.note })) }) } } },
  ...(next ? [{ id: `${PHASE}:on-${short(next)}`, label: `build ${PHASE} on ${short(next)}`, why: `no progress on ${short(LADDER.split(',').pop())}: the next model up`,
    step: { type: 'script', config: { script: 'build-phase.js', input: { ...inp, ladder: next, climb: CLIMB.join(',') }, timeoutMs: 2700000 } } }] : []),
];
console.log(JSON.stringify({ ok: false, phase: PHASE, why: next ? `a round made no progress; next: ${short(next)}` : 'a round made no progress, and no model is left to climb to', rounds, branches }));
// 2026-11-25 (his: "nothing in nexus wouldn't be explicit"): a phase not built is a failed step, so its gate holds and its retries run; it exited 0
// and COS showed EMB10's run ff13a979 as done with served_by held
process.exit(1);
