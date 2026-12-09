'use strict';
/**
 * tests/modules/test-contract-phase-build.test.js — 0.60.18 EX0e — Idearium's Build action through the contract scheduler,
 * end to end on the real route (POST /api/repos/:uuid/phases/build), the real skeleton repo, the real inject path and the
 * real proof run. Only the model is stubbed (the harness of test-chunked-phase-build). James: "make the first real phase
 * build produce an auditable record of every brick, dependency, checkpoint and gate."
 *   CP-01  a planned build runs as a .contract: a brick per planned file, the plan's import edge, a checkpoint per pass
 *   CP-02  the phase passes only through its integration (the proof run): proven → contract-complete
 *   CP-03  building again resumes from the checkpoints: no file is re-sent, only the integration re-checked
 *   CP-03b TL1a: built again, the saved plan is kept (the planner is not asked; nothing re-chunked, nothing re-sent)
 *   CP-04  a changed plan (replan asked) rejects the old checkpoint (archived); a deliberately failed brick recovers on retry
 *   CP-12  TF1: a brick that fails its expectation test (written from the plan) is retried with the failing lines
 */
require('../../lib/test-sandbox.js').ensure();
const assert = require('assert');
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const ROOT = path.join(__dirname, '../..');

let passed = 0, failed = 0;
async function test(id, desc, fn) {
  try { await fn(); console.log(`  ✓ ${id} ${desc}`); passed++; }
  catch (e) { console.error(`  ✗ ${id} ${desc}\n    ${e.stack ? e.stack.split('\n').slice(0, 5).join('\n    ') : e.message}`); failed++; }
}
const listen = (fn, port = 0) => new Promise((res, rej) => {
  const s = http.createServer((q, r) => { let b = ''; q.on('data', d => { b += d; }); q.on('end', () => { r.setHeader('content-type', 'application/json'); const o = fn(q, b ? JSON.parse(b) : {}); r.statusCode = o.status || 200; r.end(JSON.stringify(o.body || {})); }); });
  s.on('error', rej);
  s.listen(port, '127.0.0.1', () => res(s));
});
// a front for the in-process API, so the agent's tool reaches it over HTTP as it does in production
const listen0 = (fn) => new Promise((res) => { const sv = http.createServer((q, r) => { let b = ''; q.on('data', d => { b += d; }); q.on('end', async () => {
  let body = {}; try { body = b ? JSON.parse(b) : {}; } catch (_) {}
  const o = await quiet(() => fn(q, body)); r.statusCode = o.status || 200; r.setHeader('content-type', 'application/json'); r.end(JSON.stringify(o.json || {})); }); });
  sv.listen(0, '127.0.0.1', () => res(sv)); });
const quiet = async (fn) => { const l = console.log, w = console.warn; console.log = () => {}; console.warn = () => {}; try { return await fn(); } finally { console.log = l; console.warn = w; } };
const wait = (ms) => new Promise(r => setTimeout(r, ms));

(async () => {
  // ── the real pipeline ──
  const { treeHashOf } = await import(path.join(ROOT, 'raid/pipeline/idearium/repo/snapshot-files.js'));
  const commits = [];
  const vers = await listen((q, body) => {
    if (q.url.startsWith('/api/versionium/commit')) { const id = `vtm-${commits.length + 1}`; commits.push(body); return { body: { commit: { commitId: id, branch: body.branch || 'x', wall: Date.now() } } }; }
    if (q.url.startsWith('/api/versionium/files/limits')) return { body: { maxRequestBytes: 50e6, maxFileBytes: 20e6, maxFiles: 100000 } };
    if (q.url.startsWith('/api/versionium/files/plan')) return { body: { ok: true, need: [], have: (body.tree || []).map(t => t.path) } };
    if (q.url.startsWith('/api/versionium/files/record')) return { body: { ok: true, recorded: true, treeHash: treeHashOf(body.tree || []) } };
    if (q.url.startsWith('/api/versionium/history')) return { body: { commits: [] } };
    return { status: 404, body: { error: 'stub' } };
  }, require(path.join(ROOT, 'lib/nexus-client.js')).resolve('versionium').port);
  const api = await import(path.join(ROOT, 'raid/pipeline/idearium/api/index.js'));
  const R = (m, p, b) => quiet(() => api._route(m, p, b));

  let made = null;
  for (let i = 0; i < 20; i++) { made = await R('POST', '/api/spec-engine/specs', { name: `chunk-probe-${Date.now()}`, type: 'system', description: 'a probe system' }); if (made.status !== 503) break; await wait(250); }
  const repoUuid = (made.json.data || made.json).repoUuid;
  await R('POST', `/api/repos/${repoUuid}/chunk`, {});
  const ex = await R('POST', `/api/repos/${repoUuid}/expand`, { feature: 'note taking', components: [
    { component: 'notes', path: 'lib/notes.js', purpose: 'keeps notes', capability: 'keep notes', commands: ['add', 'list'] },
  ] });
  const exd = ex.json.data || ex.json;
  const map = exd.phasemap && exd.phasemap.path;
  const ph0 = exd.phasemap && exd.phasemap.phases && exd.phasemap.phases[0];
  // the phase as the Phases tab and the build know it (its full phase key), from the Plan
  const plan = await R('GET', `/api/repos/${repoUuid}/plan?map=${encodeURIComponent(map || '')}`);
  const step = ((plan.json.data || plan.json).steps || []).find(s => s.map === map && ph0 && (s.key === ph0.key || String(s.key).startsWith(`${ph0.key}_`)));
  const ph = ph0 && step ? { ...ph0, key: step.key } : null;
  if (!ph) console.log("  (setup: the expanded phase was not found on the Plan — plan", plan.status, JSON.stringify(plan.json).slice(0, 600), JSON.stringify(ex.json).slice(0, 300));


  const RA = require(path.join(ROOT, 'lib/repo-agent.js'));
  const RI = require(path.join(ROOT, 'lib/repo-inject.js'));
  const CG = require(path.join(ROOT, 'raid/reasoning/contract-gates.js'));
  const realDispatch = RA.dispatch;
  await R('POST', '/api/config', { key: 'routing.planner', value: 'claude' });
  await R('POST', '/api/config', { key: 'routing.test_first', value: 'off' });   // 0.60.141 TF2 has its own test (test-test-first); this one tests the build without it
  const sent = []; let failNotes = 0, variant = '', badNotes = 0;   // badNotes: CP-12 — notes.js names its exports but requires a file that does not exist
  const planOf = () => JSON.stringify({ system: null, read: ['the phase'], intent: 'notes', spec: [],
    files: [
      { path: ph.files[0], new: true, layer: 'engine', purpose: 'keeps notes', exports: [{ name: 'add' }, { name: 'list' }], imports: [], steps: [`keep notes in memory${variant}`] },
      { path: ph.files[1], new: true, layer: 'test', purpose: 'tests notes', exports: [], imports: [`../${ph.files[0]}`], steps: ['require notes and check add'] },
    ], order: ph.files, conditions: [] });
  let dispatchedTotal = 0;   // CP-06: every call the agent saw, never reset
  RA.dispatch = async (a) => {
    dispatchedTotal++;
    if (/-plan\d+$/.test(a.session || '')) return { ok: true, text: '```json\n' + planOf() + '\n```', provider: 'claude', providerUsed: 'claude', elapsedMs: 3 };
    const file = (String(a.message).match(/^Write ONE file: (\S+)/m) || [])[1];
    sent.push({ file, session: a.session, brick: a.brick || null, message: String(a.message) });
    if (file === ph.files[0] && failNotes > 0) { failNotes--; return { ok: false, error: 'deliberate failure — the model fell over' }; }
    if (file === ph.files[0] && badNotes > 0) { badNotes--; sent[sent.length - 1].bad = true; const t = `\`\`\`js ${file}\n'use strict';\nconst store = require('./store.js');\nfunction add(args) { return store.add(args); }\nfunction list() { return { ok: true, notes: [] }; }\nmodule.exports = { add, list };\n\`\`\`\n`; return { ok: true, text: t, injects: await RI.fromReply({ layer: a.layer, repo: a.repo, hat: null, text: t, repoDir: a.repoDir }), provider: 'ollama', providerUsed: 'ollama', elapsedMs: 5 }; }
    const code = /test/.test(file) ? "'use strict';\nconst notes = require('../lib/notes.js');\nif (typeof notes.add !== 'function') throw new Error('add');\n"
      : "'use strict';\nconst _n = [];\nfunction add(args) { _n.push(args.text); return { ok: true }; }\nfunction list() { return { ok: true, notes: _n.slice() }; }\nmodule.exports = { add, list };\n";
    const text = `\`\`\`js ${file}\n${code}\`\`\`\n`;
    const injects = await RI.fromReply({ layer: a.layer, repo: a.repo, hat: null, text, repoDir: a.repoDir });
    return { ok: true, text, injects, provider: 'ollama', providerUsed: 'ollama', elapsedMs: 5 };
  };
  const db = await import(path.join(ROOT, 'raid/pipeline/idearium/lib/db.js'));
  const runRows = (runId) => db.loadTable('idearium_phase_runs').filter(r => r.runId === runId || r.buildRunId === runId);
  const settle = async (runId) => { for (let i = 0; i < 120; i++) { const rs = runRows(runId); if (rs.some(r => /^contract-(complete|incomplete)$/.test(r.state)) || rs.some(r => ['failed', 'plan-failed'].includes(r.state) && !r.chunk)) return rs; await wait(150); } return runRows(runId); };
  const build = async (extra = {}) => { const b = await R('POST', `/api/repos/${repoUuid}/phases/build`, { map, phase: ph.key, backend: 'ollama', rebuild: true, ...extra }); assert.strictEqual(b.status, 200, JSON.stringify(b.json).slice(0, 400)); return settle((b.json.data || b.json).runId); };
  const states = (rs) => rs.map(r => `${r.state}${r.error ? `(${String(r.error).slice(0, 120)})` : ''}`).join(', ');

  let rows = [];
  await test('CP-01', 'a planned build runs as a .contract: a brick per planned file, the import edge, a checkpoint per pass', async () => {
    assert.ok(map && ph && ph.files.length === 2, 'the expansion wrote a two-file phase');
    rows = await build();
    const c = rows.find(r => r.state === 'contract');
    assert.ok(c, states(rows));
    assert.strictEqual(c.contractInfo.bricks, 2); assert.strictEqual(c.contractInfo.resumed, false);
    const end = rows.find(r => /^contract-/.test(r.state));
    assert.ok(end, states(rows));
    const au = end.audit;
    assert.deepStrictEqual(au.bricks.map(b => b.file), ph.files);
    assert.ok(au.bricks.every(b => b.status === 'PASSED' && b.agent && /^ok/.test(b.verified)), JSON.stringify(au.bricks));
    assert.ok(au.dependencies.some(e => e.from === au.bricks[0].id && e.to === au.bricks[1].id), 'the test brick waits on the notes brick');
    assert.ok(au.checkpoints >= 3 && au.gates.length === 3, JSON.stringify({ cp: au.checkpoints, gates: au.gates }));
    assert.ok(fs.existsSync(end.contract) && CG.load(end.contract).payload.state.checkpoints.length >= 3, 'the contract and its checkpoints are saved');
  });
  await test('CP-02', 'the phase passes only through its integration — the proof run — and then the contract is complete', () => {
    const proof = rows.find(r => ['proven', 'unproven', 'no-proof'].includes(r.state));
    const end = rows.find(r => /^contract-/.test(r.state));
    assert.ok(proof && proof.state === 'proven', states(rows));
    assert.strictEqual(end.state, 'contract-complete', states(rows));
    assert.ok(end.audit.gates.find(g => g.id === 'phase').status === 'PASSED');
    assert.ok(rows.filter(r => ['proven', 'unproven', 'no-proof'].includes(r.state)).length === 1, 'proved once, by the integration gate — not again after');
  });
  // §RD1 0.60.37 — the build ran THROUGH RAID: its contract-complete row names RAID's queue row, which is a v2 row that PASSed
  await test('CP-09', 'the build ran through RAID: a v2 row in RAID\'s queue, PASS, the same contract file', () => {
    const end = rows.find(r => r.state === 'contract-complete');
    assert.ok(end && end.raidQueueId, JSON.stringify(end));
    const CI = require(path.join(ROOT, 'raid/reasoning/contract-intake.js'));
    const row = CI.listQueue().find(x => x.uuid === end.raidQueueId);
    assert.ok(row && row.kind === 'v2' && row.status === 'pass' && row.source === 'idearium' && row.contractFile === end.contract, JSON.stringify(row));
  });
  await test('CP-03', 'building again resumes from the checkpoints: no file is re-sent; only the integration is re-checked', async () => {
    sent.length = 0;
    const rs = await build();
    const c = rs.find(r => r.state === 'contract');
    assert.ok(c && c.contractInfo.resumed && c.contractInfo.kept.length === 3 && !c.contractInfo.stale.length, JSON.stringify(c && c.contractInfo) + states(rs));
    assert.strictEqual(sent.length, 0, `files re-sent: ${sent.map(s => s.file).join(', ')}`);
    assert.ok(rs.some(r => r.state === 'contract-complete'), states(rs));
  });
  // §TL1a 0.60.79 — James: "can we not have it chunk everytime it restarts. it needs to persist." A build started again
  // with a planner that would now answer a different plan keeps the saved one: not planned, not re-chunked, resumed.
  await test('CP-03b', 'TL1a: built again while the planner would plan differently: the saved plan is kept, the planner is not asked, nothing re-sent', async () => {
    sent.length = 0; variant = ' (a planner that answers differently today)';
    const before = dispatchedTotal;
    const rs = await build();
    const kept = rs.find(r => r.state === 'planned' && r.kept);
    assert.ok(kept && kept.keptFrom === 'contract' && /not planned again/.test(kept.planSummary), states(rs));
    assert.ok(!rs.some(r => r.state === 'planning'), `the planner was asked: ${states(rs)}`);
    const c = rs.find(r => r.state === 'contract');
    assert.ok(c && c.contractInfo.resumed && !c.error, JSON.stringify(c));
    assert.strictEqual(sent.length, 0, `files re-sent: ${sent.map(s => s.file).join(', ')}`);
    assert.strictEqual(dispatchedTotal - before, 0, 'no agent call at all');
    const saved = CG.load(c.contract).payload;
    assert.ok(saved.plan && saved.plan.files.length === 2 && saved.phase_hash, 'the plan and the phase hash are on the contract');
  });
  await test('CP-04', 'a changed plan (replan asked) rejects the old checkpoint (archived, not deleted); a deliberately failed brick is retried and recovers', async () => {
    sent.length = 0; variant = ' (a changed step)'; failNotes = 1;
    const rs = await build({ replan: true });
    const c = rs.find(r => r.state === 'contract');
    assert.ok(c && !c.contractInfo.resumed && /rejected: the plan changed/.test(c.error || ''), JSON.stringify(c));
    const arch = (c.error.match(/archived at (\S+)\)/) || [])[1];
    assert.ok(arch && fs.existsSync(arch), `archived: ${arch}`);
    assert.ok(sent.filter(s => s.file === ph.files[0]).length >= 2, `notes sent ${sent.filter(s => s.file === ph.files[0]).length} times`);
    const end = rs.find(r => /^contract-/.test(r.state));
    assert.strictEqual(end && end.state, 'contract-complete', states(rs) + JSON.stringify(end && end.audit));
    assert.ok(end.audit.bricks[0].attempts >= 2 || rs.some(r => r.state === 'failed' && r.chunk), 'the failure is on the record');
    // §GW2 0.60.77 — the retry is the same brick: its attempts carry one brick key, so they resume one run whatever the chat
    const tries = sent.filter(s => s.file === ph.files[0]);
    assert.ok(tries.every(s => s.brick && s.brick === tries[0].brick), `one brick key across the retries: ${JSON.stringify(tries)}`);
    // (a contract retry reuses the brick's chat session today; a new chat per attempt is GW0b, his open decision)
    assert.ok(!sent.some(s => s.file !== ph.files[0] && s.brick === tries[0].brick), 'another file is another brick');
  });

  // §0.60.119 TF1 — James: "Tests need to be first." The expectation test, written from the plan before the code, catches what
  // the name check could not (a file that names its exports but does not load), and the retry carries its failing lines.
  // (This plan names exports without signatures, so only presence is checked: a function check needs a signature.)
  await test('CP-12', 'TF1: a brick whose code fails its expectation test is retried with the failing lines, then passes', async () => {
    sent.length = 0; variant = ' (expectations)'; badNotes = 1;
    const rs = await build({ replan: true });
    const tries = sent.filter(s => s.file === ph.files[0]);
    assert.ok(tries.length >= 2 && tries[0].bad, `notes sent ${tries.length} times: ${JSON.stringify(tries.map(t => !!t.bad))}`);
    assert.ok(/YOUR LAST ATTEMPT AT THIS FILE FAILED ITS CHECK/.test(tries[1].message) && /does not load: Cannot find module/.test(tries[1].message), tries[1].message.slice(-600));
    assert.ok(rs.some(r => r.kind === 'code.js' && r.file === ph.files[0]), 'RA1: each attempt row names its kind of job');
    const failedRow = rs.find(r => r.expectFailed);
    assert.ok(failedRow && /failed its expectation test/.test(failedRow.error || ''), states(rs));
    const end = rs.find(r => /^contract-/.test(r.state));
    assert.strictEqual(end && end.state, 'contract-complete', states(rs));
    const ev = CG.load(end.contract).payload.state.evidence;
    const k = Object.keys(ev).find(x => /\.expect$/.test(x));
    assert.ok(k && /^passed \d+ checks/.test(ev[k]), JSON.stringify(ev));
  });

  await test('CP-05', 'the route serves the audit (GET /phases/contract), the command row and the Plan panel show it', async () => {
    const g = await R('GET', `/api/repos/${repoUuid}/phases/contract?phase=${encodeURIComponent(ph.key)}&map=${encodeURIComponent(map)}`, {});
    assert.strictEqual(g.status, 200, JSON.stringify(g.json).slice(0, 300));
    const au = (g.json.data || g.json).audit;
    assert.ok(au && au.bricks.length === 2 && au.complete, JSON.stringify(au).slice(0, 400));
    assert.ok(fs.readFileSync(path.join(ROOT, 'raid/pipeline/idearium/cli/route-commands.js'), 'utf8').includes("key: 'repo.contract'"));
    assert.ok(/contract audit —/.test(fs.readFileSync(path.join(ROOT, 'raid/pipeline/idearium/ui/js/plan-panel.js'), 'utf8')));
  });

  // 0.60.75 GW3 — James: "each contract tracked through the system using the event ledger, tagging and each gate". The
  // same real build, traced: the contract's own log, its checkpoints and this run's ledger moves, in time order, per brick
  await test('CP-05b', 'GW3: ?trace=1 traces the contract end to end — every brick with its agent, files and moves; holes named, never filled', async () => {
    const g = await R('GET', `/api/repos/${repoUuid}/phases/contract?phase=${encodeURIComponent(ph.key)}&map=${encodeURIComponent(map)}&trace=1`, {});
    assert.strictEqual(g.status, 200, JSON.stringify(g.json).slice(0, 300));
    const d = g.json.data || g.json, tr = d.trace;
    assert.ok(tr && tr.bricks.length === 2, JSON.stringify(tr).slice(0, 300));
    assert.ok(d.runId, 'the run it traced is named');
    for (const b of tr.bricks) {
      assert.strictEqual(b.status, 'PASSED', b.id);
      assert.ok(b.files.length >= 1, `${b.id} names its file`);
      assert.ok(b.agents.length >= 1, `${b.id} names who built it: ${JSON.stringify(b)}`);
      assert.ok(tr.steps.some(s => s.gate === b.id && s.source === 'ledger' && /^brick-/.test(s.what)), `${b.id} has a ledger move`);
      assert.ok(tr.steps.some(s => s.gate === b.id && s.source === 'checkpoint'), `${b.id} has a checkpoint`);
    }
    const ats = tr.steps.map(s => s.at || 0); assert.deepStrictEqual(ats, [...ats].sort((x, y) => x - y), 'oldest first');
    for (const h of tr.holes) assert.ok(tr.bricks.some(b => b.id === h.gate) && h.what, JSON.stringify(h));
    assert.ok(d.lines.length === tr.steps.length || d.lines.length === 200);
    assert.ok(/ppTrace/.test(fs.readFileSync(path.join(ROOT, 'raid/pipeline/idearium/ui/js/plan-panel.js'), 'utf8')), 'the Plan panel has the trace button');
    // §GW2 0.60.77 — a brick's own run (the baton) is in the trace: written here as the repo agent writes it, keyed by the brick
    process.env.RUN_STATE_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'cp-runstate-'));
    const RSb = require(path.join(ROOT, 'lib/run-state.js'));
    const bid = tr.bricks[0].id, key = `${map}::${ph.key}::${bid}`;
    const r1 = RSb.begin({ repoUuid: repoUuid, session: 's1', goal: 'g', provider: 'ollama:q', brick: key });
    RSb.step(r1.runId, { name: 'code_write', arguments: { path: tr.bricks[0].file }, ok: true });
    RSb.begin({ repoUuid: repoUuid, session: 's2', goal: 'g + feedback', provider: 'chatgpt', brick: key });
    const g2 = await R('GET', `/api/repos/${repoUuid}/phases/contract?phase=${encodeURIComponent(ph.key)}&map=${encodeURIComponent(map)}&trace=1`, {});
    const b0 = ((g2.json.data || g2.json).trace.bricks || []).find(b => b.id === bid);
    assert.ok(b0 && b0.run && b0.run.attempt === 2 && b0.run.providers.join(',') === 'ollama:q,chatgpt' && b0.run.changed.includes(tr.bricks[0].file), JSON.stringify(b0));
    delete process.env.RUN_STATE_DIR;
  });

  // 0.60.27 AG1a — James: "as little as possible." The builds above, counted: each call's own row, tokens estimated at
  // the source, the same count on the route, the Plan and the command
  await test('CP-06', 'AG1a: the phase\'s agent calls and tokens are counted from the real build rows: route, Plan and command agree', async () => {
    const g = await R('GET', `/api/repos/${repoUuid}/phases/cost?phase=${encodeURIComponent(ph.key)}&map=${encodeURIComponent(map)}`, {});
    assert.strictEqual(g.status, 200, JSON.stringify(g.json).slice(0, 300));
    const d = g.json.data || g.json, c = d.cost;
    assert.ok(c.byRole.plan >= 1 && c.byRole.code >= 2 && c.calls === c.byRole.plan + c.byRole.code + c.byRole.review, JSON.stringify(c).slice(0, 500));
    assert.ok(c.tokensIn > 0 && c.tokensOut > 0 && /estimate-v1/.test(c.method), `tokens estimated at the source: ${JSON.stringify({ i: c.tokensIn, o: c.tokensOut, m: c.method })}`);
    assert.ok(c.runs.length >= 2 && c.runs.every(r => r.calls >= 1), 'each build run has its own count');
    assert.ok(/calls? \(plan \d+ · code \d+/.test(d.line), d.line);
    const all = await R('GET', `/api/repos/${repoUuid}/phases/cost`, {});
    assert.ok(((all.json.data || all.json).phases || []).some(x => x.phase === ph.key && x.calls === c.calls), 'the all-phases view has the same count');
    const plan = await R('GET', `/api/repos/${repoUuid}/plan?map=${encodeURIComponent(map)}`);
    const st = ((plan.json.data || plan.json).steps || []).find(x => x.key === ph.key);
    assert.ok(st && st.cost && st.cost.calls === c.calls, `the Plan shows the same count: ${JSON.stringify(st && st.cost)}`);
    assert.ok(fs.readFileSync(path.join(ROOT, 'raid/pipeline/idearium/cli/route-commands.js'), 'utf8').includes("key: 'repo.cost'") && /agents: \$\{escapeHtml\(s\.cost\.line\)\}/.test(fs.readFileSync(path.join(ROOT, 'raid/pipeline/idearium/ui/js/plan-panel.js'), 'utf8')));
    assert.strictEqual(c.calls, dispatchedTotal, `every dispatch the agent saw is counted once, no more: counted ${c.calls}, dispatched ${dispatchedTotal}`);
    // the failed attempt says who failed (0.60.27: with no ladder it was recorded with no provider)
    assert.ok(db.loadTable('idearium_phase_runs').filter(r => r.phase === ph.key && r.state === 'failed' && r.rung == null && /-c\d+-failed$/.test(r.uuid)).every(r => r.provider), 'every failed coder call names its agent');
  });

  // 0.60.28 PF1 + PF2 — James: "why doesn't this work yet?" → "A then B". Guardian says what is ready; the build reads
  // it before its first agent call (a fake Guardian here: the readiness route's answer).
  let readyAnswer = null;
  const fakeGuardian = await listen((q) => (q.url.startsWith('/api/providers/ready') && readyAnswer ? { body: { ok: true, providers: readyAnswer } } : { status: 404, body: { error: 'stub' } }));
  process.env.GUARDIAN_URL = `http://127.0.0.1:${fakeGuardian.address().port}`;

  await test('CP-07', 'PF1+PF2: the planner is behind a sign-in wall, so no agent can plan — Nexus plans the phase itself and it is still built one file per request, through to proven', async () => {
    readyAnswer = { claude: { ready: false, why: 'claude needs a sign-in in its Clear Glass tab (test)' } };
    const before = dispatchedTotal;
    const sessions = []; const orig = RA.dispatch; RA.dispatch = async (a) => { sessions.push(a.session); return orig(a); };
    const rows = await build({ replan: true });   // the planning path itself is under test: the saved plan is set aside (TL1a)
    RA.dispatch = orig;
    const started = rows.find(r => r.state === 'building');
    assert.ok(started && started.ready && started.ready.checked && started.ready.planner && started.ready.planner.use === null && /sign-in/.test(started.ready.planner.why), JSON.stringify(started && started.ready));
    assert.ok(!rows.some(r => r.state === 'planning'), `no planner was asked: ${states(rows)}`);
    const pl = rows.find(r => r.state === 'planned' && r.derived);
    assert.ok(pl && pl.plan && pl.plan.files.length === 2 && /without a model/.test(pl.planSummary) && /sign-in/.test(pl.note), states(rows));
    assert.ok(rows.some(r => r.state === 'contract-complete'), `the phase still completes through its proof: ${states(rows)}`);
    assert.ok(sessions.length >= 1 && sessions.every(x => !/-plan\d+$/.test(x)) && dispatchedTotal - before === sessions.length, `only coder requests went out: ${sessions.join(', ')}`);
    const plan = await R('GET', `/api/repos/${repoUuid}/plan?map=${encodeURIComponent(map)}`);
    const st = ((plan.json.data || plan.json).steps || []).find(x => x.key === ph.key);
    assert.ok(st && st.ledger.some(l => l.derived) && st.ledger.some(l => l.ready && /without a model/.test(l.ready.line)), 'the Plan shows the readiness and the derived plan');
    const UI = fs.readFileSync(path.join(ROOT, 'raid/pipeline/idearium/ui/js/plan-panel.js'), 'utf8');
    assert.ok(/ready: \$\{escapeHtml\(l\.ready\.line\)\}/.test(UI) && /planned without a model/.test(UI));
  });

  await test('CP-08', 'PF1: every agent on the ladder is not ready → the run does not start: refused before any agent call, with what to fix', async () => {
    readyAnswer = { claude: { ready: false, why: 'claude needs a sign-in in its Clear Glass tab (test)' }, deepseek: { ready: false, why: 'every deepseek account is resting at its limit' } };
    await R('POST', '/api/config', { key: 'routing.escalation', value: 'claude,deepseek' });
    const before = dispatchedTotal;
    const b = await R('POST', `/api/repos/${repoUuid}/phases/build`, { map, phase: ph.key, rebuild: true });
    await R('POST', '/api/config', { key: 'routing.escalation', value: '' });
    assert.strictEqual(b.status, 409, JSON.stringify(b.json).slice(0, 400));
    assert.ok(/no agent on the ladder can take a job now/.test(JSON.stringify(b.json)) && /sign-in/.test(JSON.stringify(b.json)) && /resting/.test(JSON.stringify(b.json)), JSON.stringify(b.json).slice(0, 500));
    assert.strictEqual(dispatchedTotal, before, 'no agent was asked');
    const refused = db.loadTable('idearium_phase_runs').filter(r => r.phase === ph.key && r.state === 'refused').pop();
    assert.ok(refused && refused.ready && refused.ready.dropped.length === 2, JSON.stringify(refused).slice(0, 400));
  });
  // §BR1 0.60.38 — bricks on every path
  await test('CP-10', 'BR1: no plan mode (routing.plan_code: never) → still bricks: planned from the phase itself, run through RAID, proven', async () => {
    readyAnswer = {};
    await R('POST', '/api/config', { key: 'routing.plan_code', value: 'never' });
    const before = dispatchedTotal; sent.length = 0;
    rows = await build({ replan: true });   // TL1a: planned again on purpose
    await R('POST', '/api/config', { key: 'routing.plan_code', value: 'auto' });
    assert.ok(!rows.some(r => r.state === 'planning'), `no planner was asked: ${states(rows)}`);
    assert.ok(rows.some(r => r.state === 'planned' && r.derived), `planned from the phase itself: ${states(rows)}`);
    const end = rows.find(r => r.state === 'contract-complete');
    assert.ok(end && end.raidQueueId, `bricks, through RAID, complete: ${states(rows)}`);
    assert.ok(!rows.some(r => r.chunkStopped) && dispatchedTotal - before === sent.length, 'no old chunked/whole path, only brick requests');
  });
  await test('CP-11', 'BR1: routing.contract_build: off keeps the old path (no contract, no RAID row)', async () => {
    await R('POST', '/api/config', { key: 'routing.plan_code', value: 'never' });
    await R('POST', '/api/config', { key: 'routing.contract_build', value: 'off' });
    const b = await R('POST', `/api/repos/${repoUuid}/phases/build`, { map, phase: ph.key, backend: 'ollama', rebuild: true });
    const runId = (b.json.data || b.json).runId;
    let rs = [];
    for (let i = 0; i < 120; i++) { rs = runRows(runId); if (rs.some(r => ['proven', 'unproven', 'no-proof', 'failed'].includes(r.state))) break; await wait(100); }
    await R('POST', '/api/config', { key: 'routing.contract_build', value: 'on' });
    await R('POST', '/api/config', { key: 'routing.plan_code', value: 'auto' });
    assert.ok(!rs.some(r => /^contract/.test(r.state)), `no contract on the old path: ${states(rs)}`);
  });

  delete process.env.GUARDIAN_URL;
  await new Promise(x => fakeGuardian.close(x));

  const PV = fs.readFileSync(path.join(ROOT, 'raid/pipeline/idearium/cli/route-commands.js'), 'utf8');
  if (!PV.includes("key: 'providers.ready'")) { failed++; console.log('  ✗ the providers.ready command row is missing'); }

  RA.dispatch = realDispatch;
  await new Promise(x => vers.close(x));
  console.log(`\n  ${passed} passed, ${failed} failed\n`);
  process.exitCode = failed ? 1 : 0;
  setTimeout(() => process.exit(process.exitCode), 300);
})().catch(e => { console.error(e); process.exit(1); });
