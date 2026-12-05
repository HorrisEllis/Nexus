'use strict';
require('../../lib/test-sandbox.js').ensure();
/**
 * tests/modules/test-cos-cockpit-group.test.js — a system made of several processes, managed from its cockpit (0.60.720).
 * James, 2026-12-05: "inference i cant even manage. i cant use copilot at all" · "fix inference first so i can manage it". Inference is
 * Co-pilot, the model bridge and each model's engine; none is named inference, so its cockpit asked COS for a process that is not there.
 *   CG-01 the cockpit of inference lists its processes, each with its state, and Start all / Stop all
 *   CG-02 Start on one process starts that one only, through COS's supervisor, written to the ledger as his act
 *   CG-03 Start all starts the rest; Stop all stops every one
 *   CG-04 a process's own cockpit still opens as before (copilot)
 * Driven in Clear Glass's engine (clear-glass/src/driver/glass.js).
 */
const assert = require('assert'), fs = require('fs'), os = require('os'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
if (!process.env.GLASS_CHROMIUM) { const c = '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'; if (fs.existsSync(c) && !fs.existsSync(path.join(ROOT, 'node_modules/electron'))) process.env.GLASS_CHROMIUM = c; }
let passed = 0, failed = 0;
async function test(id, d, fn) { try { await fn(); console.log(`  ✓ ${id} ${d}`); passed++; } catch (e) { console.error(`  ✗ ${id} ${d}\n    ${(e.stack || e.message).split('\n').slice(0, 5).join('\n    ')}`); failed++; } }
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
async function until(fn, ms = 10000, step = 100) { const end = Date.now() + ms; for (;;) { const v = await fn(); if (v) return v; if (Date.now() > end) return v; await sleep(step); } }
const freePort = () => new Promise(r => { const t = require('net').createServer(); t.listen(0, '127.0.0.1', () => { const x = t.address().port; t.close(() => r(x)); }); });

(async () => {
  console.log('\n▦  COS cockpit: a system of several processes\n');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cos-group-'));
  const serve = (port) => ['-e', `require('http').createServer((q,s)=>{s.writeHead(200,{'content-type':'application/json'});s.end('{"ok":true}')}).listen(${port},'127.0.0.1')`];
  const p1 = await freePort(), p2 = await freePort();
  const decl = [{ name: 'copilot', system: 'inference', cmd: process.execPath, args: serve(p1), port: p1, healthUrl: `http://127.0.0.1:${p1}/health`, onDemand: true },
    { name: 'ollama-bridge', system: 'inference', cmd: process.execPath, args: serve(p2), port: p2, healthUrl: `http://127.0.0.1:${p2}/health`, onDemand: true }];
  const { createSupervisor } = require(path.join(ROOT, 'cos/manager/supervisor.js'));
  const sup = createSupervisor({ root: dir, ledgerFile: path.join(dir, 'l.jsonl'), log: () => {}, declarations: decl });
  const mgr = await require(path.join(ROOT, 'cos/manager/server.js')).listen(sup, 0, { root: dir }); const mp = mgr.address().port;
  const cp0 = await freePort();
  const cockpit = require(path.join(ROOT, 'cos/ui/serve.js')).createServer({ port: cp0, manager: `http://127.0.0.1:${mp}` }); await new Promise(r => cockpit.listen(cp0, '127.0.0.1', r));
  const glass = require(path.join(ROOT, 'clear-glass/src/driver/glass.js'));
  let browser; try { browser = await glass.chromium.launch(); } catch (e) { console.log(`  - SKIPPED: the engine could not start (${e.message.split('\n')[0]})`); }
  const state = (n) => sup.get(n).state;
  if (browser) {
    const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
    await page.addInitScript(() => { window.confirm = () => true; });
    page.on('pageerror', (e) => console.error('    page error:', e.message));
    await page.goto(`http://127.0.0.1:${cp0}/cockpit/index.html?system=inference`);
    const rows = () => page.evaluate(() => [...document.querySelectorAll('[data-proc]')].map(r => r.dataset.proc));
    await test('CG-01', 'inference lists its processes, each with its state, and Start all / Stop all', async () => {
      assert.ok(await until(async () => (await rows()).length === 2), `rows: ${JSON.stringify(await rows())} — ${await page.evaluate(() => document.body.innerText.slice(0, 400))}`);
      assert.deepStrictEqual((await rows()).sort(), ['copilot', 'ollama-bridge']);
      const t = await page.evaluate(() => document.getElementById('hero').innerText);
      assert.match(t, /inference/); assert.match(t, /0\s+of\s+2\s+up/i); assert.match(t, /Start all/); assert.match(t, /Stop all/);
      if (process.env.CG_SHOTS) await page.screenshot({ path: path.join(process.env.CG_SHOTS, 'cockpit-inference.png') });
    });
    // the confirm is COS's own dialog: press its act button
    const confirmAct = () => until(() => page.evaluate(() => { const b = [...document.querySelectorAll('dialog[open] button, .confirm button, [role=dialog] button')].find(x => /^(Start|Stop|Restart)/.test(x.textContent.trim())); if (b) { b.click(); return true; } return false; }), 4000);
    // the live refresh comes through the shell (it relays cos.system.state to the page); loaded alone here, the page is read again instead
    const again = async () => { await page.goto(`http://127.0.0.1:${cp0}/cockpit/index.html?system=inference`); await until(async () => (await rows()).length === 2); };
    await test('CG-02', 'Start on copilot starts copilot only, through the supervisor, as his act', async () => {
      await page.evaluate(() => [...document.querySelector('[data-proc="copilot"]').querySelectorAll('button')].find(b => /Start/.test(b.textContent)).click());
      await confirmAct();
      assert.ok(await until(() => state('copilot') === 'up'), `copilot is ${state('copilot')}`);
      assert.notStrictEqual(state('ollama-bridge'), 'up', 'the other process is left as it was');
      assert.ok(sup.ledger({}).some(e => e.system === 'copilot' && e.by === 'person'), 'the ledger has his act');
      await again(); assert.ok(await until(() => page.evaluate(() => /1\s+of\s+2\s+up/i.test(document.getElementById('hero').innerText))), `the page shows 1 of 2 up: ${await page.evaluate(() => document.getElementById('hero').innerText)}`);
    });
    await test('CG-03', 'Start all starts the rest; Stop all stops every one', async () => {
      await page.evaluate(() => [...document.querySelectorAll('#hero button')].find(b => /Start all/.test(b.textContent)).click()); await confirmAct();
      assert.ok(await until(() => state('ollama-bridge') === 'up'), `ollama-bridge is ${state('ollama-bridge')}`);
      await again(); assert.ok(await until(() => page.evaluate(() => /2\s+of\s+2\s+up/i.test(document.getElementById('hero').innerText))), `the page shows 2 of 2 up: ${await page.evaluate(() => document.getElementById('hero').innerText)}`);
      await page.evaluate(() => [...document.querySelectorAll('#hero button')].find(b => /Stop all/.test(b.textContent)).click()); await confirmAct();
      assert.ok(await until(() => !sup.get('copilot').pid && !sup.get('ollama-bridge').pid), `still running: ${JSON.stringify([state('copilot'), state('ollama-bridge')])}`);
    });
    await test('CG-04', 'a process\'s own cockpit opens as before', async () => {
      await page.goto(`http://127.0.0.1:${cp0}/cockpit/index.html?system=copilot`);
      assert.ok(await until(() => page.evaluate(() => /copilot/i.test(document.getElementById('hero').innerText) && /system · inference/i.test(document.getElementById('hero').innerText))), await page.evaluate(() => document.body.innerText.slice(0, 300)));
      assert.ok(await page.evaluate(() => document.querySelectorAll('#tabs [role=tab]').length > 3), 'its tabs');
    });
    await browser.close();
  }
  try { await sup.shutdown(); } catch (_) {}
  mgr.close(); cockpit.close();
  console.log(`\n  ${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})();
