'use strict';
/**
 * tests/modules/test-cleardriver-run.test.js — ClearDriver's run (BM2, 0.60.840): clear-glass/src/driver/door.js run, pick, sites.
 * James Brooks, 2026-12-10: "Clear driver." · 2026-12-06: "like we only load a bookmark by url and the system knows what to do with the request."
 * The rules are cleardriver.eg's (eg test clear-glass/src/driver/test/cleardriver.test.eg); this checks the door around them with stand-ins
 * for the stores, the driver and the DOM (no Electron in this harness: a JS harness, said, as door.js is Clear Glass's JavaScript).
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');

let passed = 0, failed = 0;
async function t(id, desc, fn) {
  try { await fn(); passed++; console.log(`  ✓ ${id} ${desc}`); }
  catch (e) { failed++; console.log(`  ✗ ${id} ${desc}\n    ${e.stack || e.message}`); }
}

const door = require('../../clear-glass/src/driver/door.js');

function stand({ allowed = true, learned = { 'gig_title': 'title', 'desc': 'description', 'gig_tags': 'tags' }, profile = 'p1', defaultId = 'p1',
  fields = null, gate = { pass: true }, navigate = null } = {}) {
  const calls = [];
  const settings = { 'cleardriver.allowed': allowed };
  for (const [k, v] of Object.entries(learned)) settings[`autofill.field.${k}`] = v;
  const bms = [{ id: 'b1', url: 'https://www.fiverr.com/gigs/new', title: 'New gig', accountId: null, tags: ['jobs'] }];
  const deps = {
    bookmarks: { list: () => bms },
    siteSettings: { getAllForOrigin: () => settings, get: (u, k) => settings[k], set: (u, k, v) => { settings[k] = v; calls.push(['set', k, v]); } },
    options: { listProfiles: () => ({ ok: true, defaultId, profiles: [{ id: profile, partition: 'persist:x', accounts: [] }, { id: defaultId, partition: 'default', accounts: [] }] }),
               resolveProfile: () => ({ ok: false }) },
    driver: { exec: async (p) => { calls.push(['exec', p.action, p.by, p.url]); if (navigate) return navigate(p); return { url: p.url }; } },
    dom: {
      handleQuery: async () => fields || [
        { id: 'cg-1', name: 'gig_title', attrs: { id: 'gig_title' } },
        { id: 'cg-2', name: 'desc', label: 'Description' },
        { id: 'cg-3', name: 'price' }],
      handleMutate: async (m) => { calls.push(['mutate', m.cgId, m.mutation.value]); return m.cgId === 'cg-err' ? { error: 'the box is read-only' } : { ok: true }; },
      _getWebContents: () => null,
    },
    gate: async () => gate,
    postEvent: (type, d) => calls.push(['event', type, d]),
  };
  return { deps, calls, settings };
}

async function run() {
  console.log('ClearDriver run (0.60.840, BM2)');

  await t('CDR-01', 'a job opens its bookmark, fills each name into the field picked for it, and stops: no click, no submit', async () => {
    const { deps, calls } = stand();
    const r = await door.run(deps, { bookmark: 'b1', text: 'title = WordPress sites\ndescription = I build them\ntags = wp' });
    assert.ok(r.ok, r.why);
    assert.deepStrictEqual(calls.filter(c => c[0] === 'exec'), [['exec', 'navigate', 'agent', 'https://www.fiverr.com/gigs/new']]);
    assert.deepStrictEqual(calls.filter(c => c[0] === 'mutate').map(c => [c[1], c[2]]), [['cg-1', 'WordPress sites'], ['cg-2', 'I build them']]);
    assert.deepStrictEqual(r.filled.map(f => f.key), ['title', 'description']);
    assert.deepStrictEqual(r.missing.map(m => m.key), ['tags'], 'picked on the site, not on this page: said, never guessed');
    assert.match(r.held, /submit is his/);
    assert.ok(!calls.some(c => c[0] === 'exec' && c[1] !== 'navigate'), 'the only driver action is the navigate: nothing is clicked');
    const ev = calls.find(c => c[0] === 'event');
    assert.strictEqual(ev[1], 'cleardriver.held'); assert.strictEqual(ev[2].filled, 2);
  });

  await t('CDR-02', 'a name never picked on the site is a gap, for the picker; by:person is kept only when given (the screen)', async () => {
    const { deps, calls } = stand();
    const r = await door.run(deps, { bookmark: 'b1', values: { title: 'X', budget: '50' }, by: 'person' });
    assert.ok(r.ok, r.why);
    assert.deepStrictEqual(r.gaps, ['budget']);
    assert.strictEqual(calls.find(c => c[0] === 'exec')[2], 'person');
  });

  await t('CDR-03', 'refused before the page opens: a site not switched on, another profile\'s account, no values, an unknown bookmark', async () => {
    let s = stand({ allowed: false });
    let r = await door.run(s.deps, { bookmark: 'b1', values: { title: 'X' } });
    assert.strictEqual(r.ok, false); assert.match(r.why, /not switched on/); assert.ok(!s.calls.some(c => c[0] === 'exec'));
    s = stand({ text: '' });
    r = await door.run(s.deps, { bookmark: 'b1', text: 'no equals here' });
    assert.strictEqual(r.ok, false); assert.match(r.why, /name = value/); assert.ok(!s.calls.some(c => c[0] === 'exec'));
    s = stand();
    r = await door.run(s.deps, { bookmark: 'nope', values: { title: 'X' } });
    assert.strictEqual(r.ok, false); assert.match(r.why, /no bookmark/);
    // a bookmark whose account is in another profile: the plan names that profile, and the run refuses rather than fill with the wrong cookies
    s = stand({ defaultId: 'p-default' });
    s.deps.bookmarks.list = () => [{ id: 'b2', url: 'https://www.fiverr.com/gigs/new', title: 'Work gig', accountId: 'acc-w', tags: [] }];
    s.deps.options.listProfiles = () => ({ ok: true, defaultId: 'p-default', profiles: [{ id: 'p-work', partition: 'persist:p-work', accounts: ['acc-w'] }, { id: 'p-default', partition: 'default', accounts: [] }] });
    s.deps.options.resolveProfile = () => ({ ok: true, profile: { id: 'p-work', partition: 'persist:p-work', accounts: ['acc-w'] } });
    r = await door.run(s.deps, { bookmark: 'b2', values: { title: 'X' } });
    assert.strictEqual(r.ok, false); assert.match(r.why, /profile p-work.*not built yet \(AC10 slice c\)/);
    assert.ok(!s.calls.some(c => c[0] === 'exec'), 'refused before the page opens');
  });

  await t('CDR-04', 'a human check on the page stops the run before any value is set; a page that will not open is said', async () => {
    let s = stand({ gate: { pass: false, why: 'a captcha is on the page: it is his to pass' } });
    let r = await door.run(s.deps, { bookmark: 'b1', values: { title: 'X' } });
    assert.strictEqual(r.ok, false); assert.ok(r.humanCheck); assert.ok(!s.calls.some(c => c[0] === 'mutate'));
    s = stand({ navigate: () => { throw new Error('Navigate timeout (30000 ms)'); } });
    r = await door.run(s.deps, { bookmark: 'b1', values: { title: 'X' } });
    assert.strictEqual(r.ok, false); assert.match(r.why, /could not open .*Navigate timeout/);
  });

  await t('CDR-05', 'a value the page refuses is a failure with its reason; the rest still fill', async () => {
    const s = stand({ fields: [{ id: 'cg-err', name: 'gig_title' }, { id: 'cg-2', name: 'desc' }] });
    const r = await door.run(s.deps, { bookmark: 'b1', values: { title: 'X', description: 'Y' } });
    assert.ok(r.ok);
    assert.deepStrictEqual(r.failed, [{ key: 'title', element: 'gig_title', error: 'the box is read-only' }]);
    assert.deepStrictEqual(r.filled.map(f => f.key), ['description']);
  });

  await t('CDR-06', 'pick: a name is checked before the picker opens; no tab is said; sites lists each bookmark with its switch', async () => {
    const s = stand();
    assert.match((await door.pick(s.deps, { name: '  ' })).why, /which name/);
    assert.match((await door.pick(s.deps, { name: 'a = b' })).why, /no "="/);
    const p = await door.pick(s.deps, { name: 'budget' });
    assert.strictEqual(p.ok, false); assert.match(p.why, /no tab to pick in/);
    const st = door.sites(s.deps);
    assert.ok(st.ok); assert.deepStrictEqual(st.bookmarks.map(b => [b.id, b.allowed]), [['b1', true]]);
    assert.strictEqual(door.allow(s.deps, { url: 'https://x.test', on: true }).ok, false, 'switching a site on is his only (person:true)');
  });

  await t('CDR-07', 'the picker learns any name only through ClearDriver; autofill\'s own Pick keeps its list', async () => {
    const LP = require('../../clear-glass/src/autofill/learn-pick.js');
    const own = await LP.pickAndLearn({ wc: null, fieldType: 'budget' });
    assert.match(own.error, /unknown fieldType "budget"/);
    const any = await LP.pickAndLearn({ wc: null, fieldType: 'budget', anyName: true });
    assert.match(any.error, /no tab to pick in/, 'past the name check, stopped only for want of a tab');
  });

  await t('CDR-08', 'every way in: HTTP routes (run forced to agent), IPC (run as person), preload, the command row, the screen', async () => {
    const src = (f) => fs.readFileSync(path.join(__dirname, '../..', f), 'utf8');
    const br = src('clear-glass/src/ipc/bridge.js');
    assert.match(br, /app\.post\('\/cli\/cleardriver\/run',[^\n]*by: 'agent'/);
    assert.match(br, /app\.post\('\/cli\/cleardriver\/pick'/);
    assert.match(br, /app\.get\('\/cli\/cleardriver\/sites'/);
    assert.match(br, /ipcMain\.handle\('cleardriver:run',[^\n]*by: 'person'/);
    assert.match(br, /ipcMain\.handle\('cleardriver:allow',[^\n]*person: true/);
    assert.match(src('clear-glass/src/preload/index.js'), /cleardriver: \{[\s\S]{0,400}run:\s*\(payload\) => ipcRenderer\.invoke\('cleardriver:run'/);
    const R = require('../../raid/pipeline/idearium/cli/route-commands.js');
    const rows = Array.isArray(R.SPEC) ? R.SPEC : Object.values(R).find(Array.isArray);
    const row = rows.find(x => x.key === 'glass.cleardriver');
    assert.deepStrictEqual(row.req({ args: ['run', 'title=X'], flags: { bookmark: 'b1' } }), { system: 'clear-glass', method: 'POST', path: '/cli/cleardriver/run', body: { text: 'title=X', bookmark: 'b1' } });
    assert.match(src('clear-glass/renderer/settings/sections/driver.js'), /title: 'Jobs to bookmarks'[\s\S]*await jobsPane\(\)/);
  });

  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
}
run();
