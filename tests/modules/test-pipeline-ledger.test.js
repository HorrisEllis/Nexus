'use strict';
/**
 * tests/modules/test-pipeline-ledger.test.js — PC8 slice d: every run of every pipeline leaves one entry in its pipeline's ledger.
 * James, 2026-12-01: "the pipeline needs a ledger for each run, for each pipeline. with what work, what model, what was learned, what
 * contraints, what problems it solved, need a field to track trajectoru" · "behavior drift engine needs to be wired in also to track drift
 * from original intent or end state for the pipeline. for when it branches."
 *
 *   LG-01  a run that fails, branches and recovers: one line in <pipelines>/ledgers/<id>.ledger with work, models, learned, constraints,
 *          solved, and the trajectory (path in order, the branch with its depth and drift, the BDA's regime)
 *   LG-02  a second run: a second line, appended (the first untouched); since_last names the run before
 *   LG-03  the reader: newest first, ?run=, ?q= words, every pipeline when no id; the route answers the same
 *   LG-04  the command row builds the route
 */
require('../../lib/test-sandbox.js').ensure();
const fs = require('fs');
const os = require('os');
const path = require('path');
process.env.NEXUS_DATA_ROOT = fs.mkdtempSync(path.join(os.tmpdir(), 'lg-test-'));
const assert = require('assert');
const ROOT = path.join(__dirname, '..', '..');

let passed = 0, failed = 0;
async function test(id, desc, fn) { try { await fn(); console.log(`  ✓ ${id} ${desc}`); passed++; } catch (e) { console.error(`  ✗ ${id} ${desc}\n    ${(e.stack || e.message).split('\n').slice(0, 8).join('\n    ')}`); failed++; } }

(async () => {
  console.log('\n⬡  The pipeline ledger: one entry per run, per pipeline (PC8 slice d)\n');
  const { Pipelines } = require(path.join(ROOT, 'raid/automation/pipeline.js'));
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lg-pipes-'));
  let writeTries = 0;
  const engine = {
    async runStep(step) {
      const c = step.config || {};
      if (c.prompt === 'plan') return { ok: true, output: { plan: 'three sections', learned: 'the spec names three sections', constraints: [{ id: 'fits', kind: 'soft', solved: true, why: 'under 4096 tokens' }], model: 'ollama:llama3.2:3b' } };
      if (c.prompt === 'write') { writeTries++; return { ok: false, error: 'the page test failed', output: { branches: [{ label: 'fix the landing page test', why: 'the page test failed: heading missing', step: { type: 'agent', config: { agentKey: 'ollama', prompt: 'fix' } } }] } }; }
      if (c.prompt === 'fix') return { ok: true, output: { solved: 'the heading was missing' } };
      return { ok: false, error: 'unknown' };
    },
  };
  const P = new Pipelines(engine, { dir });
  const agent = (prompt) => ({ type: 'agent', config: { agentKey: 'ollama', prompt, await: true } });
  const created = P.create({ name: 'Build the page', description: 'build the landing page from the spec', endState: { says: 'the landing page passes its test' },
    tasks: [{ id: 'plan', label: 'plan the page', step: agent('plan') }, { id: 'write', label: 'write the page', depends_on: ['plan'], step: agent('write'), retries: 1 }] });
  assert.ok(created.ok, JSON.stringify(created));
  const pid = created.pipeline.id;
  const file = P._ledgerFile(pid);
  let first;

  await test('LG-01', 'a run that fails, branches and recovers is one line with every field', async () => {
    const r = await P.run(pid, { wait: true });
    assert.ok(fs.existsSync(file), 'the ledger is a file on disk');
    const lines = fs.readFileSync(file, 'utf8').trim().split('\n');
    assert.strictEqual(lines.length, 1);
    const e = JSON.parse(lines[0]); first = e;
    assert.strictEqual(e.run, r.runId); assert.strictEqual(e.pipeline, pid); assert.strictEqual(e.status, r.status);
    assert.strictEqual(e.work.total, 3, e.work.summary);
    assert.ok(e.models.includes('ollama:llama3.2:3b'), JSON.stringify(e.models));
    assert.ok(e.learned.some((x) => x.what === 'the spec names three sections'));
    assert.ok(e.learned.some((x) => /branched to recover/.test(x.what)), JSON.stringify(e.learned));
    assert.ok(e.constraints.some((x) => x.what === 'soft fits (under 4096 tokens): solved'), JSON.stringify(e.constraints));
    assert.ok(e.solved.some((x) => x.what === 'the heading was missing'));
    assert.ok(e.solved.some((x) => /recovered by/.test(x.from)), JSON.stringify(e.solved));
    const t = e.trajectory;
    assert.ok(t.path.length >= 4); for (let i = 1; i < t.path.length; i++) assert.ok(t.path[i].at >= t.path[i - 1].at, 'the path is in order');
    assert.strictEqual(t.branches.length, 1); assert.strictEqual(t.branches[0].from, 'write'); assert.strictEqual(t.branches[0].depth, 1);
    assert.strictEqual(t.branches[0].drifted, false, JSON.stringify(t.branches[0]));
    assert.strictEqual(t.drift.intent, 'build the landing page from the spec'); assert.strictEqual(t.drift.end_state, 'the landing page passes its test');
    assert.ok(t.drift.bda && typeof t.drift.bda.regime === 'string', 'the BDA read the drift series: ' + JSON.stringify(t.drift.bda));
    assert.strictEqual(t.since_last, null);
  });

  await test('LG-02', 'a second run appends a second line; since_last names the first', async () => {
    await P.run(pid, { wait: true });
    const lines = fs.readFileSync(file, 'utf8').trim().split('\n');
    assert.strictEqual(lines.length, 2);
    assert.deepStrictEqual(JSON.parse(lines[0]), first, 'the first line is never rewritten');
    const e = JSON.parse(lines[1]);
    assert.strictEqual(e.trajectory.since_last.run, first.run);
    assert.strictEqual(e.trajectory.since_last.status_was, first.status);
  });

  await test('LG-03', 'the reader and the route: newest first, by run, by words, every pipeline', async () => {
    const all = P.ledger(pid); assert.strictEqual(all.total, 2); assert.ok(all.entries[0].finishedAt >= all.entries[1].finishedAt);
    assert.strictEqual(P.ledger(pid, { run: first.run }).entries[0].run, first.run);
    assert.strictEqual(P.ledger(pid, { q: 'heading missing' }).total, 2);
    assert.strictEqual(P.ledger(pid, { q: 'no such words zzz' }).total, 0);
    assert.strictEqual(P.ledger(null).total, 2);
    const { handle } = require(path.join(ROOT, 'raid/automation/routes.js'));
    const out = await handle({ pipelines: P }, { method: 'GET', url: `/automation/pipeline-ledger?pipelineId=${encodeURIComponent(pid)}&limit=1`, headers: {} }, {});
    assert.strictEqual(out.status, 200); assert.strictEqual(out.body.entries.length, 1); assert.strictEqual(out.body.total, 2);
    const byWords = await handle({ pipelines: P }, { method: 'GET', url: '/automation/pipeline-ledger?q=heading', headers: {} }, {});
    assert.strictEqual(byWords.body.total, 2);
  });

  await test('LG-04', 'the command row builds the route', async () => {
    const { pathToFileURL } = require('url');
    const { SPEC } = await import(pathToFileURL(path.join(ROOT, 'raid/pipeline/idearium/cli/route-commands.js')).href);
    const row = SPEC.find((x) => x.key === 'cos.pipeline-ledger');
    assert.ok(row, 'the row exists');
    const req = row.req({ args: ['abc'], flags: { q: 'drift', limit: '5' } });
    assert.strictEqual(req.system, 'cos'); assert.strictEqual(req.path, '/api/cos/automation/pipeline-ledger?pipelineId=abc&q=drift&limit=5');
    assert.strictEqual(row.req({ args: [], flags: {} }).path, '/api/cos/automation/pipeline-ledger');
  });

  console.log(`\n  ${passed} passed, ${failed} failed\n`);
  process.exit(failed ? 1 : 0);
})();
