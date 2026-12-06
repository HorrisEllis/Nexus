'use strict';
// nexus://<system>[.<surface>][/path] — validation, the RAID round trip, and the loopback-only rule (src/main/nexus-system-uri.js).
// Uses the REAL RAID resolver (cortex/core/raid/eg-build/resolve.js on the Emerge runtime) behind a stub HTTP route, so the contract
// { ok, system, surface, url, why } is the one Cortex really returns.
const assert = require('assert'), http = require('http'), path = require('path');
const { parseName, isSafeTarget, resolveSystem } = require('../src/main/nexus-system-uri');

let pass = 0, fail = 0;
const t = async (name, fn) => { try { await fn(); pass++; console.log('  ok  ' + name); } catch (e) { fail++; console.log('  FAIL ' + name + '\n       ' + e.message); } };

const TABLE = {
  idearium:      { main: 'http://127.0.0.1:4800', surfaces: {} },
  'clear-glass': { main: 'http://127.0.0.1:7702', surfaces: { cmd: 'http://127.0.0.1:7702/cmd' } },
  evil:          { main: 'https://example.com', surfaces: {} },
};

function realResolver() {
  try {
    const root = path.join(__dirname, '..', '..');
    const RT = require(path.join(root, 'emerge/emerge/lang/runtime.js'));
    return require(path.join(root, 'cortex/core/raid/eg-build/resolve.js'))(RT.createRuntime({ file: path.join(root, 'cortex/core/raid/resolve.eg') })).resolve;
  } catch (e) { return null; }
}
const real = realResolver();
// stub of cortex's /api/raid/resolve: the real resolver when the Emerge runtime loads, else a faithful copy of resolve.eg's rules
const stubResolve = real ? (name) => real(TABLE, name) : (name) => {
  let n = name.replace(/^nexus:\/\//, ''), p = ''; const i = n.indexOf('/'); if (i >= 0) { p = n.slice(i); n = n.slice(0, i); }
  const [sys, surf = null] = n.split('.'); const s = TABLE[sys];
  if (!s) return { ok: false, why: `no system "${sys}" declares an address` };
  if (!surf) return { ok: true, system: sys, surface: null, url: s.main + p };
  return s.surfaces[surf] ? { ok: true, system: sys, surface: surf, url: s.surfaces[surf] + p } : { ok: false, why: `${sys} declares no surface "${surf}"` };
};

(async () => {
  console.log(real ? 'using the real RAID resolver' : 'Emerge runtime not loadable here — using a faithful stub of resolve.eg');
  const srv = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://x');
    if (u.pathname !== '/api/raid/resolve') { res.statusCode = 404; return res.end('{}'); }
    const r = stubResolve(u.searchParams.get('name') || '');
    res.statusCode = r.ok ? 200 : 404; res.setHeader('content-type', 'application/json'); res.end(JSON.stringify(r));
  });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const port = srv.address().port;
  const seen = [];
  const req = (method, p) => new Promise((resolve) => {
    seen.push(p);
    http.get({ host: '127.0.0.1', port, path: p }, res => { let d = ''; res.on('data', c => d += c); res.on('end', () => { try { resolve({ ok: res.statusCode < 400, data: JSON.parse(d) }); } catch (_) { resolve({ ok: false, data: d }); } }); });
  });

  await t('parses system, surface and path', () => {
    assert.deepStrictEqual(parseName('nexus://idearium'), { ok: true, system: 'idearium', surface: null, path: '', name: 'idearium' });
    assert.strictEqual(parseName('nexus://clear-glass.cmd/cli/open').name, 'clear-glass.cmd/cli/open');
    assert.strictEqual(parseName('NEXUS://idearium/').name, 'idearium', 'Windows appends a trailing slash to a bare link');
  });
  await t('drops query and fragment', () => assert.strictEqual(parseName('nexus://idearium/x?token=abc#frag').name, 'idearium/x'));
  await t('rejects bad shapes', () => {
    for (const bad of ['nexus://', 'nexus://a.b.c', 'nexus://-x', 'nexus://id earium', 'nexus://idearium/../cortex', 'nexus://idearium/%2e%2e/x',
      'nexus://idearium/%2Fx', 'nexus://idearium/api/danger', 'nexus://idearium/API/x', 'nexus://idearium//x/..', 'http://idearium', 'nexus://a@b', 'nexus://idearium/a;b'])
      assert.strictEqual(parseName(bad).ok, false, bad);
  });
  await t('loopback-only targets', () => {
    assert.ok(isSafeTarget('http://127.0.0.1:4800/x') && isSafeTarget('http://localhost:1') && isSafeTarget('http://[::1]:5/'));
    for (const bad of ['https://example.com', 'file:///etc/passwd', 'javascript:alert(1)', 'http://127.0.0.1.evil.com/', 'http://127.0.0.1@evil.com/', 'nope'])
      assert.strictEqual(isSafeTarget(bad), false, bad);
  });
  await t('resolves a system main address through RAID', async () => {
    const r = await resolveSystem('nexus://idearium', { req });
    assert.strictEqual(r.ok, true); assert.strictEqual(r.url, 'http://127.0.0.1:4800');
  });
  await t('resolves a surface and a path', async () => {
    assert.strictEqual((await resolveSystem('nexus://clear-glass.cmd', { req })).url, 'http://127.0.0.1:7702/cmd');
    assert.strictEqual((await resolveSystem('nexus://idearium/specs/open', { req })).url, 'http://127.0.0.1:4800/specs/open');
  });
  await t('unknown system / surface is RAID\'s honest no', async () => {
    const a = await resolveSystem('nexus://nope', { req }); assert.strictEqual(a.ok, false); assert.match(a.error, /RAID: /);
    const b = await resolveSystem('nexus://idearium.zzz', { req }); assert.strictEqual(b.ok, false);
  });
  await t('a non-loopback address from RAID is refused', async () => {
    const r = await resolveSystem('nexus://evil', { req }); assert.strictEqual(r.ok, false); assert.match(r.error, /loopback/);
  });
  await t('a rejected name never reaches RAID', async () => {
    const before = seen.length; await resolveSystem('nexus://idearium/../x', { req }); assert.strictEqual(seen.length, before);
  });
  await t('Cortex down is a clean failure, never a throw', async () => {
    const r = await resolveSystem('nexus://idearium', { req: async () => { throw new Error('ECONNREFUSED'); } });
    assert.strictEqual(r.ok, false); assert.match(r.error, /unreachable/);
    assert.strictEqual((await resolveSystem('nexus://idearium', { req: async () => ({ ok: false, data: 'x' }) })).ok, false);
  });

  srv.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
