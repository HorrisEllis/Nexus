'use strict';
/**
 * tests/modules/test-cleardriver-run.test.js — ClearDriver's run (BM2, 0.60.858): clear-glass/src/driver/door.js run, pick, sites.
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
  fields = null, gate = { pass: true }, navigate = null, policy = null, submitAnswer = { ok: true } } = {}) {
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
      _getWebContents: () => ({ getURL: () => 'https://www.fiverr.com/gigs/new', executeJavaScript: async (code) => { calls.push(['page', /requestSubmit/.test(code) ? 'submit' : 'script']); return /requestSubmit/.test(code) ? submitAnswer : {}; } }),
    },
    gate: async () => (typeof gate === 'function' ? gate() : gate),
    open: async (d) => { calls.push(['open', d.agentId, d.url]); },
    ...(policy ? { policy: () => policy } : {}),
    waitStepMs: 5,
    postEvent: (type, d) => calls.push(['event', type, d]),
  };
  return { deps, calls, settings };
}

async function run() {
  console.log('ClearDriver run (0.60.858, BM2)');

  await t('CDR-01', 'a job opens its bookmark, fills each name into the field picked for it, and stops: no click, no submit', async () => {
    const { deps, calls } = stand();
    const r = await door.run(deps, { bookmark: 'b1', text: 'title = WordPress sites\ndescription = I build them\ntags = wp' });
    assert.ok(r.ok, r.why);
    assert.deepStrictEqual(calls.filter(c => c[0] === 'exec'), [['exec', 'navigate', 'agent', 'https://www.fiverr.com/gigs/new']]);
    assert.deepStrictEqual(calls.filter(c => c[0] === 'mutate').map(c => [c[1], c[2]]), [['cg-1', 'WordPress sites'], ['cg-2', 'I build them']]);
    assert.deepStrictEqual(r.filled.map(f => f.key), ['title', 'description']);
    assert.deepStrictEqual(r.missing.map(m => m.key), ['tags'], 'picked on the site, not on this page: said, never guessed');
    assert.match(r.held, /held: submit is set to hold/);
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

  await t('CDR-03', 'refused before the page opens: a site not switched on, no values, an unknown bookmark', async () => {
    let s = stand({ allowed: false });
    let r = await door.run(s.deps, { bookmark: 'b1', values: { title: 'X' } });
    assert.strictEqual(r.ok, false); assert.match(r.why, /ClearDriver is off for this site/); assert.ok(!s.calls.some(c => c[0] === 'exec'));
    s = stand({ text: '' });
    r = await door.run(s.deps, { bookmark: 'b1', text: 'no equals here' });
    assert.strictEqual(r.ok, false); assert.match(r.why, /name = value/); assert.ok(!s.calls.some(c => c[0] === 'exec'));
    s = stand();
    r = await door.run(s.deps, { bookmark: 'nope', values: { title: 'X' } });
    assert.strictEqual(r.ok, false); assert.match(r.why, /no bookmark/);
  });

  // 0.60.859 — James, 2026-12-10: "Nope. So bookmarks are hooked into the cookies. They open the account they linked to." (0.60.858's CDR-03
  // asserted the refusal of another profile's account; that refusal is gone, §8.8.)
  await t('CDR-09', 'a bookmark with an account opens in that account\'s own window (its session, its sign-in), whatever profile; nothing refused', async () => {
    const s = stand({ defaultId: 'p-default' });
    s.deps.bookmarks.list = () => [{ id: 'b2', url: 'https://www.fiverr.com/gigs/new', title: 'Work gig', accountId: 'acc-w', tags: [] }];
    s.deps.options.listProfiles = () => ({ ok: true, defaultId: 'p-default', profiles: [{ id: 'p-work', accounts: ['acc-w'] }, { id: 'p-default', accounts: [] }] });
    s.deps.options.resolveProfile = () => ({ ok: true, profile: { id: 'p-work', accounts: ['acc-w'] } });
    const r = await door.run(s.deps, { bookmark: 'b2', values: { title: 'X' } });
    assert.ok(r.ok, r.why);
    assert.strictEqual(r.agentId, 'acct-acc-w');
    assert.deepStrictEqual(s.calls.filter(c => c[0] === 'open'), [['open', 'acct-acc-w', 'https://www.fiverr.com/gigs/new']]);
    assert.deepStrictEqual(s.calls.find(c => c[0] === 'exec').slice(0, 2), ['exec', 'navigate']);
    assert.ok(s.calls.some(c => c[0] === 'mutate'), 'filled in the account\'s window');
    s.deps.options.resolveProfile = () => ({ ok: false });   // an account no profile holds (the provider jars since 0.60.766): its own window too
    const r2 = await door.run(s.deps, { bookmark: 'b2', values: { title: 'X' } });
    assert.ok(r2.ok, r2.why); assert.strictEqual(r2.agentId, 'acct-acc-w');
  });

  // 0.60.859 — James, 2026-12-10: "Can you add options for all of that. Like turning it global or per site. This is an autonous system. I'm not
  // a baby sitter"
  await t('CDR-10', 'allowed comes from his settings (global or the site\'s): globally on, a site never switched on still runs', async () => {
    const s = stand({ allowed: false, policy: { allowed: true, submit: 'hold', humanCheck: 'stop', waitMs: 5000, gaps: 'report', from: { allowed: 'global' } } });
    const r = await door.run(s.deps, { bookmark: 'b1', values: { title: 'X' } });
    assert.ok(r.ok, r.why);
    const off = stand({ allowed: true, policy: { allowed: false, submit: 'hold', from: { allowed: 'site' } } });
    const r2 = await door.run(off.deps, { bookmark: 'b1', values: { title: 'X' } });
    assert.strictEqual(r2.ok, false); assert.match(r2.why, /Settings › Sites.*Settings › ClearDriver/);
    assert.deepStrictEqual(door.sites(s.deps).bookmarks.map(b => [b.allowed, b.allowedFrom]), [[true, 'global']]);
  });

  await t('CDR-11', 'submit = auto submits the form by itself when everything went in; held when a value failed, is missing or was never picked', async () => {
    const pol = { allowed: true, submit: 'auto', humanCheck: 'stop', waitMs: 5000, gaps: 'report' };
    let s = stand({ policy: pol, fields: [{ id: 'cg-1', name: 'gig_title' }, { id: 'cg-2', name: 'desc' }] });
    let r = await door.run(s.deps, { bookmark: 'b1', values: { title: 'X', description: 'Y' } });
    assert.ok(r.ok, r.why); assert.strictEqual(r.submitted, true); assert.match(r.held, /submitted by itself/);
    assert.ok(s.calls.some(c => c[0] === 'page' && c[1] === 'submit'));
    assert.strictEqual(s.calls.filter(c => c[0] === 'event').pop()[1], 'cleardriver.submitted');
    s = stand({ policy: pol });   // tags is picked on the site but not on this page
    r = await door.run(s.deps, { bookmark: 'b1', values: { title: 'X', tags: 'wp' } });
    assert.ok(!r.submitted); assert.match(r.held, /not on this page/); assert.ok(!s.calls.some(c => c[1] === 'submit'));
    s = stand({ policy: pol });
    r = await door.run(s.deps, { bookmark: 'b1', values: { title: 'X', budget: '50' } });
    assert.ok(!r.submitted); assert.match(r.held, /never picked/);
    s = stand({ policy: pol, fields: [{ id: 'cg-1', name: 'gig_title' }], submitAnswer: { ok: false, why: 'the field is in no form' } });
    r = await door.run(s.deps, { bookmark: 'b1', values: { title: 'X' } });
    assert.strictEqual(r.submitted, false); assert.match(r.held, /did not go \(the field is in no form\)/);
    s = stand({ policy: { ...pol, submit: 'hold' }, fields: [{ id: 'cg-1', name: 'gig_title' }] });
    r = await door.run(s.deps, { bookmark: 'b1', values: { title: 'X' } });
    assert.ok(!r.submitted); assert.match(r.held, /set to hold/);
  });

  await t('CDR-12', 'humanCheck: wait waits for it to clear then fills; wait past waitMs stops; ignore never asks the gate', async () => {
    let n = 0;
    let s = stand({ policy: { allowed: true, humanCheck: 'wait', waitMs: 5000 }, gate: () => (++n < 3 ? { pass: false, why: 'captcha' } : { pass: true }) });
    let r = await door.run(s.deps, { bookmark: 'b1', values: { title: 'X' } });
    assert.ok(r.ok, r.why); assert.strictEqual(r.humanCheck, 'waited, cleared'); assert.ok(s.calls.some(c => c[0] === 'mutate'));
    s = stand({ policy: { allowed: true, humanCheck: 'wait', waitMs: 30 }, gate: { pass: false, why: 'captcha' } });
    r = await door.run(s.deps, { bookmark: 'b1', values: { title: 'X' } });
    assert.strictEqual(r.ok, false); assert.strictEqual(r.humanCheck, 'waited, still there'); assert.ok(!s.calls.some(c => c[0] === 'mutate'));
    let asked = 0;
    s = stand({ policy: { allowed: true, humanCheck: 'ignore' }, gate: () => { asked++; return { pass: false }; } });
    r = await door.run(s.deps, { bookmark: 'b1', values: { title: 'X' } });
    assert.ok(r.ok); assert.strictEqual(asked, 0); assert.match(r.humanCheck, /not checked/);
  });

  await t('CDR-13', 'gaps = pick opens the picker for each gap during the run; one it cannot learn stays a gap, said', async () => {
    const s = stand({ policy: { allowed: true, gaps: 'pick' } });
    const r = await door.run(s.deps, { bookmark: 'b1', values: { title: 'X', budget: '50' } });
    assert.ok(r.ok, r.why);
    assert.ok(s.calls.some(c => c[0] === 'page' && c[1] === 'script'), 'the picker was opened on the page');
    assert.deepStrictEqual(r.gaps, ['budget']);
    assert.strictEqual(r.settings.gaps, 'pick');
  });

  await t('CDR-14', 'the settings are rows of the site-settings key table (global option, per site, drawn in Settings › Sites) and resolve site > global > default', async () => {
    const K = require('../../clear-glass/src/site-settings/keys.js');
    assert.deepStrictEqual(K.KEYS.filter(k => k.feature === 'cleardriver').map(k => [k.key, k.global]), [
      ['cleardriver.allowed', 'cleardriver.allowed'], ['cleardriver.submit', 'cleardriver.submit'], ['cleardriver.humanCheck', 'cleardriver.humanCheck'],
      ['cleardriver.waitMs', 'cleardriver.waitMs'], ['cleardriver.gaps', 'cleardriver.gaps'],
      ['cleardriver.answer', undefined], ['cleardriver.busy', undefined]]);   // 0.60.862 AC18 a2: per site only (each page keeps its answers its own way)
    assert.ok(K.FEATURES.includes('cleardriver'));
    assert.strictEqual(K.validate('cleardriver.submit', 'yes').ok, false);
    const { createSiteProfile } = require('../../clear-glass/src/site-settings/profile.js');
    const R = require('../../clear-glass/src/site-settings/readers.js');
    const site = { 'https://www.fiverr.com': { 'cleardriver.submit': 'auto' } };
    const store = { get: (u, k) => (site[new URL(u).origin] || {})[k] };
    const sp = createSiteProfile({ store, options: { get: () => ({ cleardriver: { allowed: true, humanCheck: 'wait' } }) }, net: { policy: () => ({ rules: [] }) } });
    R.install((u) => sp.siteProfile(u));
    const p = R.cleardriverPolicy('https://www.fiverr.com/gigs/new');
    assert.deepStrictEqual([p.allowed, p.submit, p.humanCheck, p.gaps], [true, 'auto', 'wait', 'report']);
    assert.deepStrictEqual(p.from, { allowed: 'global', submit: 'site', humanCheck: 'global', waitMs: 'default', gaps: 'default' });
    R.install(null);
    const O = fs.readFileSync(path.join(__dirname, '../../clear-glass/src/options/store.js'), 'utf8');
    assert.match(O, /cleardriver: \{ allowed: false, submit: 'hold', humanCheck: 'stop', waitMs: 120000, gaps: 'report' \}/, 'global defaults are 0.60.858\'s behaviour');
    assert.match(fs.readFileSync(path.join(__dirname, '../../clear-glass/renderer/settings/sections/driver.js'), 'utf8'), /title: 'Jobs on every site'/);
  });

  // 0.60.859 — found: 0.60.858's pane used select without importing it, and a source-text check could not see it. This RUNS the section's
  // render with stand-ins for the settings kit and cg (no Electron here), so a name it uses and does not have fails the suite.
  await t('CDR-15', 'Settings › ClearDriver renders: every site\'s values, the bookmarks with their switch, the job box; Run reaches cleardriver:run', async () => {
    const vm = require('vm');
    const made = [];
    const node = (tag, attrs = {}, ...kids) => { const n = { tag, attrs: { ...(attrs || {}) }, kids: kids.flat().filter(Boolean), listeners: {}, dataset: {}, value: (attrs && attrs.value) || '',
      addEventListener(ev, fn) { this.listeners[ev] = fn; }, append(...k) { this.kids.push(...k); }, replaceChildren(...k) { this.kids = k; } }; made.push(n); return n; };
    const ran = [];
    const cg = { options: { get: async () => ({ cleardriver: { allowed: true, submit: 'auto' } }), set: async (x) => { ran.push(['options', x]); return { ok: true }; } },
      siteProfile: { keys: async () => ({ keys: [{ key: 'cleardriver.waitMs', min: 5000, max: 600000, does: 'wait' }] }) },
      shortcuts: { gateList: async () => ({ siteGates: {} }) },
      cleardriver: { sites: async () => ({ ok: true, bookmarks: [{ id: 'b1', url: 'https://www.fiverr.com/gigs/new', title: 'New gig', allowed: true, allowedFrom: 'global', accountId: 'acc-1' }] }),
        run: async (d) => { ran.push(['run', d]); return { ok: true, url: 'u', filled: [{ key: 'title' }], failed: [], gaps: ['budget'], missing: [], held: 'held: x', agentId: 'acct-acc-1' }; },
        pick: async () => ({ ok: true }), allow: async () => ({ ok: true }) } };
    let def = null;
    const CGS = { cg, h: node, call: async (fn) => fn(), toast: () => {}, field: (l, i) => node('label', {}, i), pane: (o) => node('pane', { title: o.title }, ...[].concat(o.body || [])),
      row: (t, d, ...a) => node('row', { title: t, d }, ...a), toggle: (on, fn) => node('toggle', { on }), section: (d) => { def = d; }, goto: () => {},
      btn: (label, fn) => { const b = node('button', { label }); b.listeners.click = fn; return b; },
      select: (opts, v, attrs = {}) => node('select', { ...attrs, value: v, opts }) };
    const src = fs.readFileSync(path.join(__dirname, '../../clear-glass/renderer/settings/sections/driver.js'), 'utf8');
    vm.runInNewContext(src, { window: { CGS }, console, Promise, JSON, Number, Object, Array, String, setTimeout });
    assert.ok(def && def.id === 'driver');
    const panes = await def.render();
    const titles = panes.map(p => p.attrs.title);
    assert.strictEqual(JSON.stringify(titles.slice(0, 3)), JSON.stringify(['Agents', 'Timeouts', 'Jobs on every site']));
    assert.ok(titles.includes('Jobs to bookmarks'));
    const subOpt = made.find(n => n.tag === 'select' && n.attrs['data-opt'] === 'cleardriver.submit');
    assert.ok(subOpt && subOpt.attrs.value === 'auto', 'the global submit shows his value');
    const bmRow = made.find(n => n.tag === 'row' && n.attrs.title === 'New gig');
    assert.match(bmRow.attrs.d, /account\u2019s window.*on from every site/);
    const pickBm = made.find(n => n.tag === 'select' && n.attrs.class === 'cd-bookmark'); pickBm.value = 'b1';
    const text = made.find(n => n.tag === 'textarea'); text.value = 'title = X';
    await made.find(n => n.tag === 'button' && n.attrs.label === 'Run').listeners.click();
    assert.strictEqual(JSON.stringify(ran.find(r => r[0] === 'run')[1]), JSON.stringify({ bookmark: 'b1', text: 'title = X' }));
    assert.ok(made.some(n => n.tag === 'button' && n.attrs.label === 'Pick'), 'a Pick for the gap');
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
    s.deps.dom._getWebContents = () => null;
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
