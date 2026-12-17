'use strict';
// tests/modules/test-cos-holds-windowed.test.js — COS holds the windowed systems itself, in his session (cos/app/desktop-systems.js hold()).
// James, 2026-12-02: "cant it just hook into cos the superviser?" · "cos is going to be an operating system at some point. i prefer one program
// unless there is a benifit to it". The decisions are Emerge's (cos/session-hook/decide.eg); a fake windowed system, a fake spawn: nothing real starts.
const assert = require('assert'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..'), DS = require(path.join(ROOT, 'cos', 'app', 'desktop-systems.js'));
const NAME = 'test-fake-windowed';
const io = {
  readdir: () => [{ name: 'fakesys', isDirectory: () => true }],
  exists: () => true,
  readJson: () => ({ runtime: { process: { name: NAME, cmd: 'C:/x/electron.exe', args: ['.'], healthUrl: 'http://127.0.0.1:1/health' } } }),
};
let p = 0, f = 0;
const t = async (id, d, fn) => { try { await fn(); console.log(`  ✓ ${id} ${d}`); p++; } catch (e) { console.error(`  ✗ ${id} ${d}\n    ${e.stack.split('\n').slice(0, 3).join('\n    ')}`); f++; } };
(async () => {
  const hd = DS.hookDir(ROOT), stateF = path.join(hd, `${NAME}.state`), askF = path.join(hd, `${NAME}.ask`);
  const kids = []; let healthy = false, clock = 1000;
  const spawn = () => { const k = { exitCode: null, signalCode: null, killed: false, kill() { this.killed = true; this.exitCode = 1; } }; kids.push(k); return k; };
  const h = DS.hold(ROOT, { ...io, spawn, healthy: async () => healthy, intervalMs: 3600000, now: () => clock });
  const st = () => JSON.parse(fs.readFileSync(stateF, 'utf8'));
  await t('HW-01', 'one already answering its health is never started twice', async () => {
    healthy = true; await h.tick(); await h.tick(); await h.tick();
    assert.strictEqual(kids.length, 0); assert.strictEqual(st().state, 'idle');
  });
  await t('HW-02', 'two health misses in a row and COS starts it; its state says COS holds it', async () => {
    healthy = false; await h.tick(); assert.strictEqual(kids.length, 0, 'one miss is not enough');
    await h.tick(); assert.strictEqual(kids.length, 1); assert.strictEqual(st().state, 'running'); assert.strictEqual(st().running, true);
  });
  await t('HW-03', 'it ends: restarted after its backoff (1 s), not before', async () => {
    kids[0].exitCode = 3; clock += 100; await h.tick();
    assert.strictEqual(st().state, 'waiting'); assert.strictEqual(st().last_exit, 3);
    clock += 500; await h.tick(); assert.strictEqual(kids.length, 1, 'not before 1 s');
    clock += 600; await h.tick(); assert.strictEqual(kids.length, 2); assert.strictEqual(st().state, 'running');
  });
  await t('HW-04', 'the supervisor\'s ask (a node file): stop stops it and it stays stopped', async () => {
    fs.writeFileSync(askF, 'stop'); clock += 100; await h.tick();
    assert.strictEqual(kids[1].killed, true); assert.strictEqual(st().state, 'stopped'); assert.strictEqual(fs.readFileSync(askF, 'utf8'), '', 'the ask is taken');
    healthy = false; await h.tick(); await h.tick(); assert.strictEqual(kids.length, 2, 'stopped stays stopped');
  });
  h.stop();
  await t('HW-05', 'the list is read from compartment.eg, and Clear Glass Lite is on it, started with COS (his, 2026-12-13)', async () => {
    const l = DS.windowed(ROOT).find((x) => x.name === 'clear-glass-lite'); assert.ok(l, 'on the list'); assert.strictEqual(l.onDemand, false);
  });
  await t('HW-06', 'an on-demand one is not started by a health miss, only by COS\'s ask', async () => {
    const n = kids.length, od = { ...io, readJson: () => ({ runtime: { process: { name: NAME, cmd: 'C:/x/electron.exe', healthUrl: 'http://127.0.0.1:1/health', onDemand: true } } }) };
    const g = DS.hold(ROOT, { ...od, spawn, healthy: async () => false, intervalMs: 3600000, now: () => clock });
    try { await g.tick(); await g.tick(); await g.tick(); assert.strictEqual(kids.length, n); fs.writeFileSync(askF, 'start'); await g.tick(); assert.strictEqual(kids.length, n + 1); } finally { g.stop(); }
  });
  for (const x of [stateF, askF]) { try { fs.unlinkSync(x); } catch (_) {} }
  console.log(`\n  ${p} passed, ${f} failed`); process.exit(f ? 1 : 0);
})();
