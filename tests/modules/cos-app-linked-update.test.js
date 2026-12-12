'use strict';
// COS 0.13.0 — a dropped zip updates the linked folder. James, 2026-12-11: "NEED THE MANUAL UPDATER TO WORK. LIKE THE DRAG AND DROP".
// Before: with a folder linked, a dropped zip was installed beside it and "Switch to it now" changed nothing he runs (start() runs the linked
// folder first, MG35). Now switching copies the version over the linked folder, his data kept, each replaced file backed up; roll back undoes it.
const assert = require('assert'); const fs = require('fs'); const os = require('os'); const path = require('path');
const store = require('../../cos/app/store.js');
const { Controller } = require('../../cos/app/controller.js');
let passed = 0, failed = 0;
async function t(name, fn) { try { await fn(); passed++; console.log('  ✓ ' + name); } catch (e) { failed++; console.log('  ✗ ' + name + '\n    ' + (e && e.stack || e)); } }
const w = (f, s) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
const r = (f) => fs.readFileSync(f, 'utf8');
function setup() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'cos-lu-')), mine = path.join(root, 'mine');
  w(path.join(mine, 'VERSION'), '0.60.889\n'); w(path.join(mine, 'lib/a.js'), 'old a'); w(path.join(mine, 'lib/nexus/autopilot.js'), '// a Nexus folder'); w(path.join(mine, 'same.txt'), 'same');
  w(path.join(mine, 'clear-glass/data/state.txt'), 'his state'); w(path.join(mine, 'data/x.txt'), 'his root data'); w(path.join(mine, 'only-mine.txt'), 'kept');
  const v = path.join(root, 'projects/nexus/versions/0.60.892');
  w(path.join(v, 'VERSION'), '0.60.892\n'); w(path.join(v, 'lib/a.js'), 'new a'); w(path.join(v, 'same.txt'), 'same'); w(path.join(v, 'lib/new.js'), 'new file');
  w(path.join(v, 'clear-glass/data/state.txt'), 'release state'); w(path.join(v, 'node_modules/x/i.js'), 'nm'); w(path.join(v, 'data/x.txt'), 'release data');
  store.link(root, 'nexus', mine);
  return { root, mine };
}
(async () => {
  await t('LU-01 switching to an installed version updates the linked folder: changed and added files written, his data and node_modules left alone, nothing deleted', async () => {
    const { root, mine } = setup();
    const u = store.updateLinked(root, 'nexus', '0.60.892');
    assert.ok(u.ok, JSON.stringify(u)); assert.deepStrictEqual([u.from, u.to, u.changed, u.added], ['0.60.889', '0.60.892', 2, 1]);
    assert.strictEqual(r(path.join(mine, 'VERSION')), '0.60.892\n'); assert.strictEqual(r(path.join(mine, 'lib/a.js')), 'new a'); assert.strictEqual(r(path.join(mine, 'lib/new.js')), 'new file');
    assert.strictEqual(r(path.join(mine, 'clear-glass/data/state.txt')), 'his state'); assert.strictEqual(r(path.join(mine, 'data/x.txt')), 'his root data');
    assert.ok(!fs.existsSync(path.join(mine, 'node_modules'))); assert.strictEqual(r(path.join(mine, 'only-mine.txt')), 'kept');
    assert.strictEqual(r(path.join(u.backup, 'files/lib/a.js')), 'old a');
    assert.match(r(path.join(u.backup, 'changes')), /^from 0\.60\.889\nto 0\.60\.892\n/);
    assert.strictEqual(store.list(root, 'nexus')[0].linked.canRollBack, true);
  });
  await t('LU-02 roll back restores each replaced file and removes each added one', async () => {
    const { root, mine } = setup(); store.updateLinked(root, 'nexus', '0.60.892');
    const b = store.rollbackLinked(root, 'nexus');
    assert.ok(b.ok && b.restored === 2 && b.removed === 1, JSON.stringify(b));
    assert.strictEqual(r(path.join(mine, 'VERSION')), '0.60.889\n'); assert.strictEqual(r(path.join(mine, 'lib/a.js')), 'old a'); assert.ok(!fs.existsSync(path.join(mine, 'lib/new.js')));
    assert.strictEqual(store.rollbackLinked(root, 'nexus').ok, false, 'nothing left to roll back');
  });
  await t('LU-03 the controller: with a folder linked, switchTo stops Nexus, updates the folder and starts it again; rollback goes back the same way', async () => {
    const { root, mine } = setup(); const seen = [];
    const rt = { running: true, status: async () => ({ running: rt.running }), stop: async () => { seen.push('stop'); rt.running = false; return { ok: true }; }, start: async (_r, _p, kind) => { seen.push('start ' + kind); rt.running = true; return { ok: true }; } };
    const ctl = new Controller({ root, rt, store });
    const s = await ctl.switchTo('nexus', '0.60.892');
    assert.ok(s.ok && s.started && s.to === '0.60.892', JSON.stringify(s)); assert.deepStrictEqual(seen, ['stop', 'start linked']);
    assert.strictEqual(r(path.join(mine, 'VERSION')), '0.60.892\n');
    const b = await ctl.rollback('nexus'); assert.ok(b.ok && b.version === '0.60.889', JSON.stringify(b));
  });
  console.log(`\n  ${passed} passed, ${failed} failed`); process.exitCode = failed ? 1 : 0;
})();
