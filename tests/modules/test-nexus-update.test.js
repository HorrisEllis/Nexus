'use strict';
require('../../lib/test-sandbox.js').ensure();
/**
 * tests/modules/test-nexus-update.test.js — UP1–UP4 (0.60.252).
 * James, 2026-10-25: "can we make a tool for the copilot (remmber copilot is meant to be a hat.) like a update tool using github?"
 * · "first one but the second one needs to be the end state" (git now, COS later).
 *
 * Real git repos in a temp folder: an origin with a newer release, and an install cloned one release behind it.
 *   UP-01  detect: a clone is git, an unzipped folder is told the one-time clone, a COS store version is the COS driver (end state)
 *   UP-02  check: this version vs origin's, his words for the release in between, the systems it changes, the lockfile
 *   UP-03  apply refuses without confirm, and refuses his edit to code the update also changes — naming it, touching nothing
 *   UP-04  his changed data file is copied aside first, then the update fast-forwards; recorded in history
 *   UP-05  rollback returns to the commit the update came from; a second rollback has nothing to go back to
 *   UP-06  local commits (diverged) are refused: merging is his
 *   UP-07  wired: the tool, the co-pilot hat, the rows (apply/rollback the person's), the routes, the page, the co-pilot's names, loom
 *   UP-09  adopt: from an unzipped folder into the clone, his state comes across (ignored files, tracked data), code never does
 *   UP-10  attach in place: an unzipped release folder becomes its release's working tree (no file touched), then updates like a clone
 *   UP-13  (0.60.363) no backup, no update: refused and nothing moved; Idearium not answering → refused, said; the backup's snapshot on
 *          the history row (his 'make sure it hooks into idearium versionium, to backup the system')
 *   UP-14  (CE3) keep mine and update: a diverged folder's local commits kept on local/<date>, the folder moved to GitHub's commit (git
 *          reset --keep), nothing lost; refused without confirm and without a backup; check says how many GitHub already has by content
 *   UP-15  (UP14, 2026-11-10) a conflict is asked, never just refused: his edits and commits → ask conflict, nothing moved, no backup taken; fix
 *          keeps both on local/<date> and takes GitHub's; no backup → ask no-backup; a git backup (branch + patch) on his yes; roll back still works
 *   UP-11  automatic: auto applies when idle and restarts what changed (never Clear Glass); not idle waits; notify only says; off nothing
 *   UP-08  the Updates page, driven in Clear Glass (glass.js) over the real lib/nexus-update.js: his words, Update, Roll back, history
 */
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..', '..');
const U = require('../../lib/nexus-update.js');

let passed = 0, failed = 0;
async function test(id, desc, fn) {
  try { await fn(); console.log(`  ✓ ${id} ${desc}`); passed++; }
  catch (e) { console.error(`  ✗ ${id} ${desc}\n    ${e.stack ? e.stack.split('\n').slice(0, 4).join('\n    ') : e.message}`); failed++; }
}
const G = (cwd, ...args) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'init.defaultBranch=main', ...args], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const W = (dir, f, text) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), text); };
const versionJs = (v, quote, prev) => `const VERSION = {\n  system: '${v}',   // [${v}: James, 2026-10-25: "${quote}" built it.]\n${prev ? `  // prev system: '${prev.v}',   // [${prev.v}: James, 2026-10-24: "${prev.q}" built it.]\n` : ''}};\n`;

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexus-update-'));
const origin = path.join(tmp, 'origin.git'), seed = path.join(tmp, 'seed'), install = path.join(tmp, 'install');
function setup() {
  G(tmp, 'init', '--bare', '-q', origin);
  fs.mkdirSync(seed); G(seed, 'init', '-q'); G(seed, 'remote', 'add', 'origin', origin);
  W(seed, 'VERSION', '0.1.0\n'); W(seed, 'lib/version.js', versionJs('0.1.0', 'first')); W(seed, 'a.js', 'one\n');
  W(seed, 'data/x/state.json', '{"n":1}\n'); W(seed, 'package-lock.json', '{"v":1}\n');
  G(seed, 'add', '-A'); G(seed, 'commit', '-q', '-m', '0.1.0'); G(seed, 'tag', 'v0.1.0'); G(seed, 'push', '-q', 'origin', 'HEAD:main', 'v0.1.0');
  G(tmp, 'clone', '-q', '--branch', 'main', origin, install);
  W(seed, 'VERSION', '0.1.1\n'); W(seed, 'lib/version.js', versionJs('0.1.1', 'make it update itself', { v: '0.1.0', q: 'first' }));
  W(seed, 'a.js', 'two\n'); W(seed, 'data/x/state.json', '{"n":2}\n'); W(seed, 'package-lock.json', '{"v":2}\n');
  G(seed, 'add', '-A'); G(seed, 'commit', '-q', '-m', '0.1.1'); G(seed, 'tag', 'v0.1.1'); G(seed, 'push', '-q', 'origin', 'HEAD:main', 'v0.1.1');
}

const BK = { ok: true, snapshot: 'test-backup-0001', created: true, files: 3 };   // UP13: a backup every update now needs (Idearium's, stood in)
(async () => {
  setup();
  const head0 = G(install, 'rev-parse', 'HEAD');

  await test('UP-01', 'detect: a clone is git; an unzipped folder is told the clone; a COS store version is the COS driver', async () => {
    assert.strictEqual(U.detect({ root: install }).driver, 'git');
    const folder = path.join(tmp, 'nexus-0.1.0'); fs.mkdirSync(folder);
    const f = U.detect({ root: folder }); assert.strictEqual(f.driver, 'folder'); assert.match(f.why, /the first check attaches it to GitHub in place/);   // 0.60.254 UP6 (was: told the one-time clone)
    assert.strictEqual(U.detect({ root: path.join(tmp, 'COS', 'projects', 'nexus', 'versions', '0.60.251') }).driver, 'cos');
    const c = U.check({ root: folder }); assert.strictEqual(c.ok, false); assert.strictEqual(c.driver, 'folder'); assert.match(c.error, /no VERSION file/, 'a folder that is no release is said, not attached');
  });

  await test('UP-02', 'check: 0.1.0 → 0.1.1 from origin, his words for the release, the systems, the lockfile', async () => {
    const c = U.check({ root: install });
    assert.ok(c.ok, c.error);
    assert.deepStrictEqual([c.current, c.latest, c.behind, c.ahead, c.upToDate], ['0.1.0', '0.1.1', 1, 0, false]);
    assert.deepStrictEqual(c.releases.map(r => [r.version, r.quote]), [['0.1.1', 'James, 2026-10-25: "make it update itself"']]);
    assert.ok(c.systems.includes('data') && c.systems.includes('lib'), JSON.stringify(c.systems));
    assert.strictEqual(c.lockChanged, true);
    assert.deepStrictEqual([c.plan.archive.length, c.plan.blocks.length], [0, 0]);
  });

  await test('UP-03', 'apply refuses without confirm, and refuses his edit to code the update changes — naming it, touching nothing', async () => {
    const n = U.apply({ root: install }); assert.strictEqual(n.needsConfirm, true);
    W(install, 'a.js', 'mine\n');
    const r = U.apply({ root: install, confirm: true, runNpm: false , backup: BK });
    assert.strictEqual(r.ok, false); assert.match(r.error, /a\.js/);
    assert.strictEqual(G(install, 'rev-parse', 'HEAD'), head0, 'nothing moved');
    assert.strictEqual(fs.readFileSync(path.join(install, 'a.js'), 'utf8'), 'mine\n', 'his edit is untouched');
    G(install, 'checkout', '--', 'a.js');
  });

  await test('UP-04', 'his changed data file is copied aside, then the update fast-forwards; recorded', async () => {
    W(install, 'data/x/state.json', '{"n":"his"}\n');
    const r = U.apply({ root: install, confirm: true, by: 'person', runNpm: false , backup: BK });
    assert.ok(r.ok, r.error);
    assert.deepStrictEqual([r.from.version, r.to.version, r.archived], ['0.1.0', '0.1.1', ['data/x/state.json']]);
    assert.strictEqual(fs.readFileSync(path.join(install, r.archivedTo, 'data/x/state.json'), 'utf8'), '{"n":"his"}\n', 'his copy kept');
    assert.strictEqual(fs.readFileSync(path.join(install, 'data/x/state.json'), 'utf8'), '{"n":2}\n');
    assert.strictEqual(G(install, 'rev-parse', 'HEAD'), G(seed, 'rev-parse', 'HEAD'));
    assert.strictEqual(r.npm.ran, false); assert.match(r.npm.why, /changed, npm install was not run here/, 'a skipped install is said');
    assert.ok(r.restart && r.restart.systems.includes('lib'));
    const h = U.history({ root: install }); assert.strictEqual(h[0].kind, 'update'); assert.strictEqual(h[0].by, 'person');
    assert.strictEqual(U.check({ root: install, fetch: false }).upToDate, true);
  });

  await test('UP-05', 'rollback returns to the commit the update came from; a second has nothing to go back to', async () => {
    assert.strictEqual(U.rollback({ root: install }).needsConfirm, true);
    const r = U.rollback({ root: install, confirm: true, runNpm: false });
    assert.ok(r.ok, r.error); assert.deepStrictEqual([r.from.version, r.to.version], ['0.1.1', '0.1.0']);
    assert.strictEqual(G(install, 'rev-parse', 'HEAD'), head0);
    assert.match(r.note, /_archive[\\/]update/);
    const again = U.rollback({ root: install, confirm: true, runNpm: false }); assert.strictEqual(again.ok, false); assert.match(again.error, /did not come from an update/);
    assert.strictEqual(U.history({ root: install })[0].kind, 'rollback');
  });

  await test('UP-06', 'local commits are refused: merging is his', async () => {
    W(install, 'b.js', 'local\n'); G(install, 'add', 'b.js'); G(install, 'commit', '-q', '-m', 'local');
    const r = U.apply({ root: install, confirm: true, runNpm: false , backup: BK });
    assert.strictEqual(r.ok, false); assert.match(r.error, /diverged: 1 local commit/);
  });

  await test('UP-07', 'wired: tool, co-pilot hat, rows (apply/rollback his), routes, page, co-pilot names, loom', async () => {
    const quiet = console.log; console.log = () => {}; let T; try { T = require('../../inference/agent-tools'); } finally { console.log = quiet; }   // [jaa] lines would miscount the runner
    assert.ok(T.TOOLS.has('nexus.update.tool'));
    const tool = T.TOOLS.get('nexus.update.tool');
    assert.strictEqual((await tool.execute({ action: 'apply' })).needsConfirm, true, 'the tool will not apply without confirm');
    const seedSrc = fs.readFileSync(path.join(ROOT, 'lib/hat-seed.js'), 'utf8');
    assert.match(seedSrc, /'nexus\.update\.tool',\n\s*\],/); assert.match(seedSrc, /'0\.60\.252': \['nexus\.update\.tool'\]/);
    const SPEC = require('../../raid/pipeline/idearium/cli/route-commands.js').SPEC; const by = Object.fromEntries(SPEC.map(r => [r.key, r]));
    for (const k of ['update', 'update.apply', 'update.rollback', 'update.history']) assert.ok(by[k], k);
    assert.ok(by['update.apply'].personOnly() && by['update.rollback'].personOnly(), 'an agent through nexus.command is refused');
    assert.strictEqual(by['update'].req({ args: [], flags: { 'no-fetch': true } }).path, '/api/update?fetch=0');
    const api = fs.readFileSync(path.join(ROOT, 'raid/pipeline/idearium/api/index.js'), 'utf8');
    for (const r of ["['GET',    ['api','update'], 'update.check']", "['POST',   ['api','update','apply'], 'update.apply']", "['POST',   ['api','update','restart'], 'update.restart']", "'update.apply': CAPS.ADMIN", "cleanUrl === '/update.html'"]) assert.ok(api.includes(r), r);
    assert.ok(fs.existsSync(path.join(ROOT, 'raid/pipeline/idearium/ui/update.html')));
    const V = require('../../clear-glass/src/copilot/verbs.js');
    assert.deepStrictEqual(V.updateIntent('is there an update?'), { kind: 'update' }); assert.strictEqual(V.updateIntent('update the readme'), null);
    assert.match(V.describeJob({ kind: 'update' }, { ok: true, current: '0.1.0', latest: '0.1.1', behind: 1, releases: [{ version: '0.1.1', quote: 'make it update itself' }], plan: { blocks: [] } }), /0\.1\.0 → 0\.1\.1.*\n0\.1\.1 — "make it update itself"/);
    const names = require('../../clear-glass/src/copilot/tools.js').TOOLS.map(t => t.name);
    for (const n of ['update.check', 'update.apply', 'update.rollback', 'update.history']) assert.ok(names.includes(n), n);
    assert.match(fs.readFileSync(path.join(ROOT, 'clear-glass/src/copilot/bridge.js'), 'utf8'), /update: 'nexus\.update\.tool'/);
    assert.match(fs.readFileSync(path.join(ROOT, 'loom/maps/economy-map.js'), 'utf8'), /0\.60\.252 UP4 nexus\.update\.tool/);
  });

  await test('UP-08', 'the Updates page in Clear Glass over the real backend: his words, Update, Roll back, history', async () => {
    const ui = path.join(tmp, 'ui-install'); G(tmp, 'clone', '-q', '--branch', 'main', origin, ui); G(ui, 'reset', '-q', '--hard', 'HEAD~1');
    const http = require('http');
    const page = fs.readFileSync(path.join(ROOT, 'raid/pipeline/idearium/ui/update.html'), 'utf8');
    const send = (res, code, body, type = 'application/json') => { res.writeHead(code, { 'Content-Type': type }); res.end(typeof body === 'string' ? body : JSON.stringify(body)); };
    const srv = http.createServer((req, res) => {
      let raw = ''; req.on('data', c => { raw += c; }); req.on('end', () => {
        const b = raw ? JSON.parse(raw) : {}; const u = req.url;
        if (u === '/update.html') return send(res, 200, page, 'text/html');
        if (u.startsWith('/js/')) return send(res, 200, '', 'application/javascript');
        if (u.startsWith('/api/update/history')) return send(res, 200, { ok: true, history: U.history({ root: ui }) });
        if (u.startsWith('/api/update/auto')) return send(res, 200, { ok: true, policy: U.getPolicy({ root: ui }), last: null });   // UP13: the toggle reads and sets the real policy
        if (u.startsWith('/api/update/policy')) return send(res, 200, U.setPolicy({ root: ui, policy: b.policy }));
        if (u.startsWith('/api/update/apply')) return send(res, 200, U.apply({ root: ui, confirm: b.confirm === true, runNpm: false , backup: BK }));
        if (u.startsWith('/api/update/rollback')) return send(res, 200, U.rollback({ root: ui, confirm: b.confirm === true, runNpm: false }));
        if (u.startsWith('/api/update')) return send(res, 200, U.check({ root: ui, fetch: !u.includes('fetch=0') }));
        send(res, 404, { ok: false });
      });
    });
    await new Promise(r => srv.listen(0, '127.0.0.1', r));
    const glass = require(path.join(ROOT, 'clear-glass/src/driver/glass.js'));
    let browser; try { browser = await glass.chromium.launch(); } catch (e) { srv.close(); console.log(`  - UP-08 SKIPPED: the engine could not start (${e.message.split('\n')[0]})`); return; }
    try {
      const pg = await browser.newPage({ viewport: { width: 1100, height: 900 } }); const errors = []; pg.on('pageerror', e => errors.push(e.message));
      await pg.addInitScript(() => { window.confirm = () => true; });
      await pg.goto(`http://127.0.0.1:${srv.address().port}/update.html`);
      await pg.waitForFunction(() => /Update to 0\.1\.1/.test(document.body.innerText), null, { timeout: 10000 });
      const t0 = await pg.evaluate(() => document.body.innerText);
      assert.ok(/1 commit\(s\) behind/.test(t0) && /make it update itself/.test(t0), 'his words for the release are on the page');
      // UP13 — "can you fix the drop down? make it look better?": three buttons in the page's theme, the policy read and set through them
      await pg.waitForFunction(() => document.querySelectorAll('#pol [data-pol]').length === 3, null, { timeout: 10000 });
      assert.strictEqual(await pg.evaluate(() => !!document.querySelector('select')), false, 'no native dropdown');
      assert.strictEqual(await pg.evaluate(() => document.querySelector('#pol [aria-checked="true"]').dataset.pol), U.getPolicy({ root: ui }).policy);
      await pg.click('#pol [data-pol="notify"]');
      await pg.waitForFunction(() => /automatic updates: notify/.test(document.getElementById('msg').innerText), null, { timeout: 10000 });
      assert.strictEqual(U.getPolicy({ root: ui }).policy, 'notify', 'set through the page');
      if (process.env.UP_SHOTS) await pg.screenshot({ path: path.join(process.env.UP_SHOTS, 'update-page.png'), fullPage: true });
      U.setPolicy({ root: ui, policy: 'auto' });
      await pg.click('#b-apply');
      await pg.waitForFunction(() => /0\.1\.0 → 0\.1\.1/.test(document.getElementById('msg').innerText), null, { timeout: 10000 });
      assert.ok(/backed up first \(snapshot test-bac/.test(await pg.evaluate(() => document.getElementById('msg').innerText)), 'the backup said');
      assert.ok(await pg.evaluate(() => !!document.querySelector('[data-restart="lib"]')), 'Restart buttons for the systems it changed');
      await pg.waitForFunction(() => /up to date/.test(document.body.innerText) && !!document.getElementById('b-rollback'), null, { timeout: 10000 });
      assert.strictEqual(G(ui, 'rev-parse', 'HEAD'), G(seed, 'rev-parse', 'HEAD'), 'the page really updated it');
      await pg.click('#b-rollback');
      await pg.waitForFunction(() => /rolled back 0\.1\.1 → 0\.1\.0/.test(document.body.innerText), null, { timeout: 10000 });
      await pg.waitForFunction(() => /rollback 0\.1\.1 → 0\.1\.0/.test(document.getElementById('history').innerText), null, { timeout: 10000 });
      assert.ok(/update 0\.1\.0 → 0\.1\.1 · by person · backup test-bac/.test(await pg.evaluate(() => document.getElementById('history').innerText)), 'the update\'s backup on its history line');
      assert.deepStrictEqual(errors, []); await pg.close();
    } finally { await browser.close(); srv.close(); }
  });

  await test('UP-09', 'adopt: his state comes across from the old folder (ignored files, tracked data), code never does', async () => {
    const clone = path.join(tmp, 'clone2'); G(tmp, 'clone', '-q', '--branch', 'main', origin, clone);
    W(clone, '.gitignore', 'data/mem/\n'); G(clone, 'add', '.gitignore'); G(clone, 'commit', '-q', '-m', 'ignore');
    const old = path.join(tmp, 'nexus-0.1.0-unzipped');
    W(old, 'VERSION', '0.1.0\n'); W(old, 'a.js', 'old code\n'); W(old, 'data/x/state.json', '{"n":"his runtime"}\n'); W(old, 'data/mem/store.jaa', 'his memory\n'); W(old, 'node_modules/z/i.js', 'x');
    assert.strictEqual(U.adopt({ root: clone, from: old }).needsConfirm, true);
    const r = U.adopt({ root: clone, from: old, confirm: true });
    assert.ok(r.ok, r.error);
    assert.deepStrictEqual([r.copied, r.ignoredState, r.trackedData], [2, 1, 1]);
    assert.strictEqual(fs.readFileSync(path.join(clone, 'data/mem/store.jaa'), 'utf8'), 'his memory\n', 'the ignored store came across');
    assert.strictEqual(fs.readFileSync(path.join(clone, 'data/x/state.json'), 'utf8'), '{"n":"his runtime"}\n', 'his runtime data, not the release snapshot');
    assert.strictEqual(fs.readFileSync(path.join(clone, r.archivedTo, 'data/x/state.json'), 'utf8'), '{"n":2}\n', 'the clone\'s copy kept');
    assert.strictEqual(fs.readFileSync(path.join(clone, 'a.js'), 'utf8'), 'two\n', 'code is never copied back');
    assert.ok(!fs.existsSync(path.join(clone, 'node_modules')), 'node_modules is not copied');
    assert.strictEqual(fs.readFileSync(path.join(old, 'data/x/state.json'), 'utf8'), '{"n":"his runtime"}\n', 'the old folder is only read');
    assert.match(U.adopt({ root: clone, from: path.join(tmp, 'nope'), confirm: true }).error, /not a Nexus folder/);
  });

  await test('UP-10', 'attach in place: an unzipped release folder becomes its release\'s working tree, then updates', async () => {
    const folder = path.join(tmp, 'Nexus-main-unzipped'); fs.mkdirSync(folder);
    execFileSync('sh', ['-c', `git --git-dir="${origin}" archive v0.1.0 | tar -x -C "${folder}"`]);
    W(folder, 'data/x/state.json', '{"n":"his runtime"}\n'); W(folder, 'data/mem/store.jaa', 'his memory\n');
    const before = fs.readFileSync(path.join(folder, 'a.js'), 'utf8');
    const at = U.attachInPlace({ root: folder, url: origin });
    assert.ok(at.ok && at.action === 'attached', JSON.stringify(at));
    assert.strictEqual(G(folder, 'rev-parse', 'HEAD'), G(seed, 'rev-parse', 'v0.1.0'));
    assert.strictEqual(fs.readFileSync(path.join(folder, 'a.js'), 'utf8'), before, 'no file touched');
    assert.strictEqual(fs.readFileSync(path.join(folder, 'data/x/state.json'), 'utf8'), '{"n":"his runtime"}\n', 'his data stays');
    assert.strictEqual(U.attachInPlace({ root: folder, url: origin }).action, 'none', 'once');
    assert.strictEqual(G(folder, 'rev-parse', '--abbrev-ref', 'main@{upstream}'), 'origin/main', 'UP11: his own git pull knows where to pull from');   // 0.60.353 — "There is no tracking information for the current branch"
    const c = U.check({ root: folder, fetch: true });
    assert.ok(c.ok && c.behind === 1 && c.latest === '0.1.1', JSON.stringify(c));
    assert.deepStrictEqual(c.plan.archive.map(a => a.file), ['data/x/state.json'], 'his runtime data is set aside, not lost');
    const r = U.apply({ root: folder, confirm: true, runNpm: false, fetch: false , backup: BK });
    assert.ok(r.ok && r.to.version === '0.1.1', r.error);
    assert.strictEqual(fs.readFileSync(path.join(folder, 'data/mem/store.jaa'), 'utf8'), 'his memory\n');
    const no = path.join(tmp, 'not-nexus'); fs.mkdirSync(no);
    assert.match(U.attachInPlace({ root: no, url: origin }).error, /no VERSION file/);
    const none = path.join(tmp, 'Nexus-9.9.9'); fs.mkdirSync(none); W(none, 'VERSION', '9.9.9\n');
    const bad = U.attachInPlace({ root: none, url: origin });
    assert.match(bad.error, /could not fetch v9\.9\.9/); assert.ok(!fs.existsSync(path.join(none, '.git')), 'a failed attach leaves the folder as it was');
  });

  await test('UP-11', 'automatic: auto applies when idle and restarts what changed (never Clear Glass); not idle waits; notify only says; off nothing', async () => {
    const mk = (name) => { const d = path.join(tmp, name); G(tmp, 'clone', '-q', '--branch', 'main', origin, d); G(d, 'reset', '-q', '--hard', 'HEAD~1'); return d; };
    const kernels = ['cortex', 'idearium', 'clear-glass'];
    const logs = [];
    const a = mk('auto1'); const restarted = [];
    const r = await U.autoTick({ root: a, backupFn: async () => BK, idle: async () => ({ idle: true }), restart: async (k) => { restarted.push(k); return { ok: true }; }, npmAsync: async () => ({ ok: true }), kernels, log: (m) => logs.push(m) });
    assert.strictEqual(r.action, 'updated', JSON.stringify(r)); assert.strictEqual(r.to, '0.1.1');
    assert.deepStrictEqual(restarted, ['cortex', 'idearium'], 'lib/ changed: every supervised system but Clear Glass');
    assert.deepStrictEqual(r.waitForHim, ['clear-glass']); assert.ok(r.npm.ran && r.npm.ok, 'the lockfile changed: npm install ran');
    assert.ok(logs.some(l => /Clear Glass changed too/.test(l)));
    assert.strictEqual(U.autoState({ root: a }).action, 'updated', 'recorded');
    const w = mk('auto2');
    const wr = await U.autoTick({ root: w, idle: async () => ({ idle: false, reasons: ['1 Guardian job in progress'] }), restart: async () => { throw new Error('must not restart'); }, kernels });
    assert.strictEqual(wr.action, 'waiting'); assert.strictEqual(G(w, 'rev-parse', 'HEAD'), G(seed, 'rev-parse', 'v0.1.0'), 'nothing applied while busy');
    const n = mk('auto3'); U.setPolicy({ root: n, policy: 'notify' });
    assert.strictEqual((await U.autoTick({ root: n, kernels })).action, 'available'); assert.strictEqual(G(n, 'rev-parse', 'HEAD'), G(seed, 'rev-parse', 'v0.1.0'));
    U.setPolicy({ root: n, policy: 'off' }); assert.strictEqual((await U.autoTick({ root: n, kernels })).action, 'off');
    assert.match(U.setPolicy({ root: n, policy: 'always' }).error, /auto, notify, off/);
    assert.strictEqual(U.getPolicy({ root: path.join(tmp, 'fresh') }).policy, 'auto', 'his "should be automatic" is the default');
    assert.deepStrictEqual(U.restartPlan(['guardian', 'docs'], false, ['guardian', 'cortex', 'clear-glass']).restart, ['guardian'], 'only what changed');
    assert.deepStrictEqual(U.restartPlan(['ollama'], false, ['ollama-bridge', 'cortex']).restart, ['ollama-bridge']);
    const ap = fs.readFileSync(path.join(ROOT, 'lib/nexus/autopilot.retired-0.60.330.js'), 'utf8');
    assert.match(ap, /if \(!r\.halted\) _startAutoUpdate\(\);/); assert.match(ap, /NEXUS_TEST_SANDBOX \|\| process\.env\.NEXUS_TEST_RUN_DEPTH \|\| _autoUpdate\) return;/, 'never inside a test run');
    // 0.60.330 MG17 — the live boot's automatic updates are core-duties' now (the archive above is what ran before): after the boot, never in a test run
    const cd = fs.readFileSync(path.join(ROOT, 'cos/manager/duties.js'), 'utf8');
    assert.match(cd, /if \(inTestRun\(\)\) log\('vitals check, automatic updates/); assert.match(cd, /update = autoUpdate\(cos,/);
  });

  await test('UP-13', 'no backup, no update; Idearium not answering is said; the backup is on the history row', async () => {
    const d = path.join(tmp, 'bk1'); G(tmp, 'clone', '-q', '--branch', 'main', origin, d); G(d, 'reset', '-q', '--hard', 'HEAD~1');
    const head0 = G(d, 'rev-parse', 'HEAD');
    const n = U.apply({ root: d, confirm: true, runNpm: false, fetch: false });
    assert.strictEqual(n.ok, false); assert.match(n.error, /no backup of Nexus was taken/); assert.strictEqual(G(d, 'rev-parse', 'HEAD'), head0, 'nothing moved');
    const bad = U.apply({ root: d, confirm: true, runNpm: false, fetch: false, backup: { ok: false, error: 'the store is full' } });
    assert.match(bad.error, /no backup of Nexus was taken: the store is full/);
    const un = await U.applyBacked({ root: d, confirm: true, runNpm: false, fetch: false, backupFn: async () => { throw new Error('connect ECONNREFUSED 127.0.0.1:4800'); } });
    assert.strictEqual(un.ok, false); assert.match(un.error, /Idearium did not answer \(connect ECONNREFUSED/); assert.strictEqual(G(d, 'rev-parse', 'HEAD'), head0);
    let asked = null;
    const ok = await U.applyBacked({ root: d, confirm: true, by: 'person', runNpm: false, fetch: false, backupFn: async (o) => { asked = o; return BK; } });
    assert.ok(ok.ok, ok.error); assert.deepStrictEqual(asked, { by: 'person', why: 'before update 0.1.0 → 0.1.1' }, 'asked with who and why');
    assert.deepStrictEqual(ok.backup, { snapshot: 'test-backup-0001', created: true, files: 3 });
    assert.strictEqual(U.history({ root: d })[0].backup.snapshot, 'test-backup-0001', 'on the history row (and so on the Versionium record)');
    const none = await U.applyBacked({ root: d, confirm: true, fetch: false, backupFn: async () => { throw new Error('must not back up when up to date'); } });
    assert.strictEqual(none.action, 'none');
  });
  await test('UP-14', 'keep mine and update: local commits kept on a branch, the folder at GitHub\'s commit, nothing lost', async () => {
    const d = path.join(tmp, 'keep1'); G(tmp, 'clone', '-q', '--branch', 'main', origin, d); G(d, 'reset', '-q', '--hard', 'HEAD~1');
    W(d, 'mine.js', 'his own\n'); G(d, 'add', 'mine.js'); G(d, 'commit', '-q', '-m', 'his local work');
    const mine = G(d, 'rev-parse', 'HEAD');
    const c = U.check({ root: d, fetch: false });
    assert.strictEqual(c.ahead, 1); assert.match(c.can, /keep-local/); assert.deepStrictEqual([c.local.count, c.local.onGitHub, c.local.commits[0].subject], [1, 0, 'his local work']);
    assert.strictEqual(U.keepLocal({ root: d, fetch: false }).needsConfirm, true);
    const nb = U.keepLocal({ root: d, confirm: true, fetch: false }); assert.strictEqual(nb.ok, false); assert.match(nb.error, /no backup/); assert.strictEqual(G(d, 'rev-parse', 'HEAD'), mine, 'nothing moved');
    const r = await U.keepLocalBacked({ root: d, confirm: true, by: 'person', fetch: false, backupFn: async () => BK });
    assert.ok(r.ok, r.error); assert.strictEqual(r.action, 'kept-local'); assert.match(r.keptOn, /^local\/\d{4}-\d{2}-\d{2}-/);
    assert.strictEqual(G(d, 'rev-parse', 'HEAD'), G(d, 'rev-parse', 'origin/main'), 'at GitHub\'s commit');
    assert.strictEqual(G(d, 'rev-parse', r.keptOn), mine, 'the local commit is on its branch');
    assert.strictEqual(G(d, 'show', `${r.keptOn}:mine.js`), 'his own', 'nothing lost');
    assert.strictEqual(U.history({ root: d })[0].kind, 'keep-local');
    assert.strictEqual(U.check({ root: d, fetch: false }).upToDate, true, 'updates flow again');
    // a local commit GitHub already has by content (the same change, made twice) is counted so
    const e = path.join(tmp, 'keep2'); G(tmp, 'clone', '-q', '--branch', 'main', origin, e); G(e, 'reset', '-q', '--hard', 'HEAD~1');
    G(e, 'cherry-pick', 'origin/main');
    const ce = U.check({ root: e, fetch: false }); assert.deepStrictEqual([ce.ahead, ce.local.onGitHub], [1, 1]);
  });

  await test('UP-15', 'a conflict is asked: fix keeps his edits and commits on a branch and takes GitHub\'s; no backup asks for a git backup', async () => {
    const d = path.join(tmp, 'fix1'); G(tmp, 'clone', '-q', '--branch', 'main', origin, d); G(d, 'reset', '-q', '--hard', 'HEAD~1');
    W(d, 'mine.js', 'his own\n'); G(d, 'add', 'mine.js'); G(d, 'commit', '-q', '-m', 'his local work');
    W(d, 'a.js', 'his edit\n');   // an uncommitted edit to a file the update changes
    const mine = G(d, 'rev-parse', 'HEAD');
    let backedUp = 0; const bf = async () => { backedUp++; return BK; };
    const q = await U.applyBacked({ root: d, confirm: true, fetch: false, runNpm: false, backupFn: bf });
    assert.strictEqual(q.ok, false); assert.strictEqual(q.ask, 'conflict');
    assert.deepStrictEqual([q.conflict.files, q.conflict.commits], [['a.js'], 1]); assert.match(q.conflict.text, /1 file changed here and on GitHub \(a\.js\); 1 commit here/);
    assert.strictEqual(backedUp, 0, 'asked before any backup'); assert.strictEqual(G(d, 'rev-parse', 'HEAD'), mine, 'nothing moved');
    assert.strictEqual(fs.readFileSync(path.join(d, 'a.js'), 'utf8'), 'his edit\n');
    // no backup: asked, nothing moved
    const nb = await U.applyBacked({ root: d, confirm: true, fetch: false, runNpm: false, resolve: 'fix', backupFn: async () => ({ ok: false, error: 'Idearium did not answer' }) });
    assert.strictEqual(nb.ask, 'no-backup'); assert.match(nb.error, /Idearium did not answer/); assert.strictEqual(G(d, 'rev-parse', 'HEAD'), mine);
    // his yes to both: a git backup, then fix
    const r = await U.applyBacked({ root: d, confirm: true, fetch: false, runNpm: false, resolve: 'fix', backupWith: 'git', backupFn: bf });
    assert.ok(r.ok, r.error); assert.strictEqual(r.action, 'updated'); assert.strictEqual(backedUp, 0, 'the git backup, not Idearium');
    assert.match(r.backup.snapshot, /^git:backup\//); assert.match(r.backup.patch, /local\.patch$/);
    assert.match(fs.readFileSync(path.join(d, r.backup.patch), 'utf8'), /\+his edit/, 'his uncommitted edit is in the backup patch');
    assert.strictEqual(G(d, 'rev-parse', 'HEAD'), G(d, 'rev-parse', 'origin/main'), 'at GitHub\'s commit');
    assert.strictEqual(fs.readFileSync(path.join(d, 'a.js'), 'utf8'), 'two\n', 'GitHub\'s version');
    assert.strictEqual(G(d, 'show', `${r.keptOn}:a.js`), 'his edit', 'his edit kept on the branch'); assert.strictEqual(G(d, 'show', `${r.keptOn}:mine.js`), 'his own', 'his commit kept');
    assert.strictEqual(G(d, 'rev-parse', `${r.keptOn}~1`), mine);
    assert.strictEqual(G(d, 'symbolic-ref', '--short', 'HEAD'), 'main', 'still on his branch');
    assert.strictEqual(U.check({ root: d, fetch: false }).upToDate, true, 'updates flow again');
    const back = U.rollback({ root: d, confirm: true, runNpm: false }); assert.ok(back.ok, back.error); assert.strictEqual(G(d, 'rev-parse', 'HEAD'), mine, 'roll back returns to where it was');
  });

  try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (_) {}
  console.log(`\n  ${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})();
