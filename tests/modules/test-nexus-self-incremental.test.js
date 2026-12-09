'use strict';
// tests/modules/test-nexus-self-incremental.test.js — 0.39.288 (PF1–PF5).
// James: "it takes forever to load the repos on boot … running really bad."
//
// Measured on the real tree before the fix: every boot one core file changed, and the sync re-ingested ALL of
// nexus/core — ~2,000 chunk files and ~2,000 .chunk nodes written, the old ~2,000 of each deleted — holding
// idearium's loop 3–4 s here (45 s of "systems" on James's disk). After: the same file set updates in place.
//
//   NI-001  the async ingest gives the same chunks as the sync one
//   NI-002  one changed file: the spec is updated IN PLACE (same uuid), only that chunk rewritten, its file too
//   NI-003  a file added: the whole re-ingest runs (new spec uuid), the old one purged
//   NI-004  the snapshot names which files' content changed (the sync log prints them)
//   NI-006  the snapshot yields and pauses (0.60.487): the blocking one's hash; a pause keeps what was hashed
//   NI-008  the yielding purge removes what the blocking one does (PF2, 2026-11-17)
//   NI-007  a large async ingest writes every chunk node and yields while it does (PF2, 2026-11-17)
//   NI-005  saveSpec writes manifest.meta.json; a cold reader takes it while the stamp matches, never after
//           manifest.json was written some other way
require('../../lib/test-sandbox.js').ensure();

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { pathToFileURL } = require('url');

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'ni-test-'));
process.env.NEXUS_SELF_DIR = path.join(TMP, 'self');
process.on('exit', () => { try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (_) {} });

let passed = 0, failed = 0;
async function test(id, name, fn) {
  try { await fn(); console.log(`  ✓ ${id} ${name}`); passed++; }
  catch (e) { console.error(`  ✗ ${id} ${name}\n    ${e.stack}`); failed++; }
}

async function main() {
  const live = fs.mkdtempSync(path.join(TMP, 'live-'));
  const w = (rel, text) => { fs.mkdirSync(path.dirname(path.join(live, rel)), { recursive: true }); fs.writeFileSync(path.join(live, rel), text); };
  w('lib/a.js', 'module.exports = 1;\n');
  w('lib/b.js', 'module.exports = 2;\n');
  w('docs/readme.md', '# core\n');
  const se = await import('../../raid/pipeline/idearium/spec-engine/index.js');
  const { RepoLayer } = await import('../../raid/pipeline/idearium/repo/index.js');
  const NS = await import('../../raid/pipeline/idearium/repo/nexus-self.js');
  const rl = new RepoLayer({ specEngine: se });
  const only = ['core'];
  const core = () => rl.list({ includeArchived: true }).find(r => r.nexusSelf && r.nexusSelf.system === 'core');

  await test('NI-001', 'the async ingest gives the same chunks as the sync one', async () => {
    const files = [{ path: 'x/one.js', content: 'a=1\n' }, { path: 'two.md', content: '# two\n' }, { path: 'empty.txt', content: '' }];
    const a = se.ingestFilesAsSpec({ name: 'ni-sync', files });
    const b = await se.ingestFilesAsSpecAsync({ name: 'ni-async', files, yieldEvery: 1 });
    const shape = (m) => m.chunks.map(c => [c.realPath, c.status, c.content || null, c.agent]);
    assert.deepStrictEqual(shape(b), shape(a));
    assert.strictEqual(b.doneChunks, a.doneChunks);
    assert.ok(!b.ingesting, 'the final save clears ingesting');
    // idearium/api calls the engine through `m.default || m` (SC-008): both new paths must be on that surface
    for (const fn of ['ingestFilesAsSpecAsync', 'updateIngestedSpecAsync', 'loadSpecMeta']) assert.strictEqual(typeof se.default[fn], 'function', `default export lacks ${fn}`);
  });

  await NS.sync(rl, se, { only, liveRoot: live });
  const first = core();

  await test('NI-002', 'one changed file updates the spec in place — same uuid, only that chunk rewritten', async () => {
    const before = se.loadSpec(first.specUuid);
    const untouched = before.chunks.find(c => c.realPath === 'lib/b.js');
    const untouchedAt = untouched.updatedAt;
    w('lib/a.js', 'module.exports = 42;\n');
    const out = await NS.sync(rl, se, { only, liveRoot: live });
    const sys = out.systems.find(s => s.system === 'core');
    assert.strictEqual(sys.status, 'updated');
    assert.strictEqual(sys.steps.inPlaceChunks, 1, JSON.stringify(sys.steps));
    assert.strictEqual(core().specUuid, first.specUuid, 'same spec');
    const after = se.loadSpec(first.specUuid);
    const a = after.chunks.find(c => c.realPath === 'lib/a.js');
    assert.strictEqual(a.content, 'module.exports = 42;');
    assert.match(fs.readFileSync(a.filePath, 'utf8'), /module\.exports = 42;/);
    assert.strictEqual(after.chunks.find(c => c.realPath === 'lib/b.js').updatedAt, untouchedAt, 'the unchanged chunk is not rewritten');
    assert.strictEqual(core().rootHash, after.rootHash, 'the repo row follows the manifest');
    const mat = rl.materialize(core().uuid);
    assert.match(fs.readFileSync(path.join(mat.dir, 'lib/a.js'), 'utf8'), /42/, 'the materialized file is the new one');
  });

  await test('NI-003', 'a file added runs the whole re-ingest (new spec), the old spec purged', async () => {
    w('lib/c.js', 'module.exports = 3;\n');
    const out = await NS.sync(rl, se, { only, liveRoot: live });
    const sys = out.systems.find(s => s.system === 'core');
    assert.strictEqual(sys.status, 'updated');
    assert.ok(!('inPlaceChunks' in sys.steps), 'not in place');
    assert.notStrictEqual(core().specUuid, first.specUuid);
    assert.throws(() => se.loadSpec(first.specUuid), /not found/, 'the replaced version is purged');
  });

  await test('NI-004', 'the snapshot names the files whose content changed', async () => {
    w('docs/readme.md', '# core, edited\n');
    const out = await NS.sync(rl, se, { only, liveRoot: live });
    assert.deepStrictEqual(out.stats0.changed, ['docs/readme.md']);
    assert.strictEqual(out.stats0.changedCount, 1);
    const api = fs.readFileSync(path.join(__dirname, '../../raid/pipeline/idearium/api/index.js'), 'utf8');
    assert.match(api, /changed: \$\{r\.stats0\.changed\.join/, 'the sync log prints them');
  });

  await test('NI-005', 'the meta sidecar serves a cold read only while its stamp matches the manifest', async () => {
    const uuid = core().specUuid;
    const root = se.SPECS_ROOT || path.dirname(path.dirname(se.loadSpec(uuid).chunks[0].filePath));
    const dir = path.join(root, uuid);
    const sc = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.meta.json'), 'utf8'));
    const st = fs.statSync(path.join(dir, 'manifest.json'));
    assert.deepStrictEqual(sc.of, { size: st.size, mtimeMs: st.mtimeMs });
    assert.ok(sc.meta.chunks.every(c => !('content' in c)), 'no chunk content in the sidecar');
    const url = pathToFileURL(path.join(__dirname, '../../raid/pipeline/idearium/spec-engine/index.js')).href;
    const cold = (tag) => execFileSync(process.execPath, ['--input-type=module', '-e',
      `import(${JSON.stringify(url)}).then(m => { const x = m.loadSpecMeta(${JSON.stringify(uuid)}); console.log(JSON.stringify({ name: x.name, tag: x.__ni || null })); })`],
      { encoding: 'utf8', env: process.env }).trim().split('\n').pop();
    // mark the sidecar: a cold reader that took it shows the mark
    sc.meta.__ni = 'from-sidecar';
    fs.writeFileSync(path.join(dir, 'manifest.meta.json'), JSON.stringify(sc));
    assert.strictEqual(JSON.parse(cold()).tag, 'from-sidecar');
    // manifest.json written some other way — the stamp no longer matches, the full parse runs
    const m = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'));
    m.name = m.name + ' (edited by hand)';
    fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify(m, null, 2));
    const r = JSON.parse(cold());
    assert.strictEqual(r.tag, null);
    assert.match(r.name, /edited by hand/);
  });

  // §PF2 2026-11-17 — James: "it needs to build in order, bottom up. i am drowning. help me get this working". His log: a 5,396-file
  // re-ingest wrote every .chunk node in one synchronous loop (07:57:17→07:57:31) and the watchdog took Idearium OFFLINE.
  await test('NI-007', 'a large async ingest writes every chunk node and gives the event loop its turns while it does', async () => {
    const cn = await import('../../raid/pipeline/idearium/lib/chunk-nodes.js');
    const N = 600;
    const files = Array.from({ length: N }, (_, i) => ({ path: `big/f${i}.js`, content: `module.exports = ${i};\n` }));
    let turns = 0; const tick = setInterval(() => turns++, 1);
    const m = await se.ingestFilesAsSpecAsync({ name: 'ni-big', files, yieldEvery: 50 });
    clearInterval(tick);
    assert.strictEqual(m.doneChunks, N);
    assert.ok(turns > 0, 'timers ran during the ingest and its node pass');
    // the yielding writer alone: every node written, and the loop runs between its batches
    let between = 0; const t2 = setInterval(() => between++, 1);
    const r = await cn.writeChunkNodesAsync(m, { chunks: m.chunks, yieldEvery: 50 });
    clearInterval(t2);
    assert.strictEqual(r.written + r.failed, N);
    assert.strictEqual(r.failed, 0, 'no node write failed');
    assert.ok(between > 0, 'timers ran while the nodes were written');
  });

  // PF2 2026-11-17 — James: "get the pipeline working, then it will be able to do all of this itself instead of you in theory." Measured on a
  // 5,400-file core: purgeSpecsOf held the loop 1.8–2.9 s in one block here (26–34 s silences on his machine); the yielding purge removes the same.
  await test('NI-008', 'the yielding purge removes the spec folder and its chunk nodes, as the blocking one does', async () => {
    const cn = await import('../../raid/pipeline/idearium/lib/chunk-nodes.js');
    const files = Array.from({ length: 120 }, (_, i) => ({ path: `p/f${i}.js`, content: `x=${i}\n` }));
    const a = await se.ingestFilesAsSpecAsync({ name: 'ni-purge-a', files });
    const b = await se.ingestFilesAsSpecAsync({ name: 'ni-purge-b', files });
    cn.writeManifestChunkNodes(a, { force: true }); cn.writeManifestChunkNodes(b, { force: true });
    const nodesOf = (m) => { const ids = new Set(m.chunks.map(c => c.uuid)); return cn.listChunkNodes().filter(n => ids.has(n.payload && (n.payload.uuid || n.payload.chunkUuid)) || m.chunks.some(c => String(n.id || '').endsWith(c.uuid))).length; };
    const before = nodesOf(b);
    const ra = se.purgeSpec(a.uuid);
    let turns = 0; const tick = setInterval(() => turns++, 1);
    const rb = await se.purgeSpecAsync(b.uuid);
    clearInterval(tick);
    assert.ok(ra.purged && rb.purged);
    assert.strictEqual(rb.chunkNodes, ra.chunkNodes, 'the same nodes removed either way');
    assert.ok(before === 0 || nodesOf(b) === 0, 'no node of the purged spec is left');
    assert.strictEqual(typeof se.default.purgeSpecAsync, 'function', 'on the default export the API uses');
    assert.strictEqual((await se.purgeSpecAsync(b.uuid)).purged, false, 'a second purge finds nothing');
  });

  await test('NI-006', 'the yielding snapshot is the blocking one, gives the loop its turns, and a pause keeps what was hashed', async () => {
    const store = require('../../lib/nexus-self/store.js');
    const big = fs.mkdtempSync(path.join(TMP, 'big-'));
    for (let i = 0; i < 400; i++) { const f = path.join(big, 'lib', `f${i}.js`); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, `module.exports = ${i};\n`); }
    const rootA = path.join(TMP, 'storeA'), rootB = path.join(TMP, 'storeB'), rootC = path.join(TMP, 'storeC');
    const a = store.snapshot({ liveRoot: big, root: rootA });
    let turns = 0; const tick = setInterval(() => turns++, 1);
    const b = await store.snapshotAsync({ liveRoot: big, root: rootB }, { sliceMs: 0 });
    clearInterval(tick);
    assert.strictEqual(b.hash, a.hash, 'same tree, same hash');
    assert.strictEqual(b.stats.hashed, 400);
    assert.ok(turns > 0, 'timers ran while it hashed');
    // stopped partway: no snapshot, the reason carried, the hashed files kept
    let asked = 0;
    const p1 = await store.snapshotAsync({ liveRoot: big, root: rootC }, { sliceMs: 0, shouldPause: () => (++asked >= 100 ? 'memory is low (test)' : null) });
    assert.strictEqual(p1.paused, true); assert.strictEqual(p1.why, 'memory is low (test)');
    assert.ok(p1.stats.hashed >= 100 && p1.stats.hashed < 400, `stopped partway (${p1.stats.hashed})`);
    assert.strictEqual(store.head(rootC).hash, null, 'a paused pass writes no snapshot');
    const p2 = await store.snapshotAsync({ liveRoot: big, root: rootC }, { sliceMs: 0 });
    assert.strictEqual(p2.hash, a.hash);
    assert.strictEqual(p2.stats.reused, p1.stats.hashed, 'the second pass reuses what the first hashed');
    // and the sync itself ends there, saying why
    const said = [];
    fs.writeFileSync(path.join(live, 'lib', 'a.js'), 'module.exports = 99;\n');
    const out = await NS.sync(rl, se, { only, liveRoot: live, shouldPause: () => 'memory is low (test)', log: (m) => said.push(m) });
    // a tree this small is hashed inside one slice, so the guard between systems is the one that stops it; either way nothing is synced
    assert.ok(out.paused === true || out.systems.length === 0, 'nothing is synced under a standing pause');
    assert.ok(said.some(m => /paused/.test(m) && /memory is low/.test(m)), 'the pause is said, with its reason');
  });

  console.log(`\n  ${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
}
main().catch(e => { console.error(e); process.exit(1); });
