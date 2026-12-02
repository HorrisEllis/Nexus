'use strict';
// tests/modules/test-native-regions.test.js — regions per gate in native Emerge (rt.eg region_begin / region_end, 2026-12-02, EG-M0).
// James, 2026-12-02, asked how native Emerge should reclaim memory: "Regions per gate".
// The program is compiled by Emerge's own native compiler to a real .exe and run. The same program runs interpreted too, where regions are a
// no-op: both must print the same values (the region changes memory, never meaning).
const assert = require('assert'), fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..'), NATIVE = path.join(ROOT, 'emerge', 'emerge', 'lang', 'native');
const target = process.platform === 'win32' ? 'windows' : 'linux';
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'egreg-')), src = path.join(dir, 'regions.eg'), exe = path.join(dir, process.platform === 'win32' ? 'regions.exe' : 'regions');
fs.writeFileSync(src, [
  '// 1. a map kept across back-to-back passes (crashed on the third pass before freed memory was zeroed)',
  'var kept = { n: 0 }',
  'var i = 0',
  'while i < 5000 {',
  '  let m = region_begin()',
  '  kept = region_end(m, { n: kept.n + 1 })',
  '  i = i + 1',
  '}',
  'print("map " + str(kept.n))',
  '// 2. junk freed, a clone kept, one list shared twice stays shared',
  'var k2 = { name: "scene", items: [1, 2, 3], nested: { deep: ["a", "b"] } }',
  'let shared = [9, 9]',
  'let gate = region_begin()',
  'var m100 = -1',
  'var mlast = -2',
  'i = 0',
  'while i < 3000 {',
  '  var junk = []',
  '  var j = 0',
  '  while j < 20 {',
  '    junk = push(junk, { n: j, s: "garbage " + str(j) })',
  '    j = j + 1',
  '  }',
  '  var next = clone(k2)',
  '  next.items = push(next.items, i)',
  '  next.items = slice(next.items, len(next.items) - 3, len(next.items))',
  '  next.twice = [shared, shared]',
  '  k2 = region_end(gate, next)',
  '  if i == 100 { m100 = region_begin() }',
  '  if i == 2999 { mlast = region_begin() }',
  '  i = i + 1',
  '}',
  'print("kept " + json(k2.items) + " " + k2.name + " " + json(k2.nested.deep) + " " + json(k2.twice))',
  '// 3. a mark per gate: the heap stands at the same place after pass 100 and pass 2999',
  'print("flat " + str(m100 == mlast))',
  ''].join('\n'));
let p = 0, f = 0;
const t = (id, d, fn) => { try { fn(); console.log(`  ✓ ${id} ${d}`); p++; } catch (e) { console.error(`  ✗ ${id} ${d}\n    ${e.message}`); f++; } };
const c = spawnSync(process.execPath, [path.join(NATIVE, '..', 'eg.js'), 'run', 'emerge.eg', src, '-o', exe, '--target', target], { cwd: NATIVE, encoding: 'utf8', timeout: 900000 });
t('NRG-01', 'the native compiler writes a program that uses regions', () => assert.ok(fs.existsSync(exe), c.stderr || c.stdout));
const r = fs.existsSync(exe) ? spawnSync(exe, [], { encoding: 'utf8', timeout: 120000 }) : { stdout: '', status: null };
const lines = String(r.stdout || '').trim().split(/\r?\n/);
t('NRG-02', 'a map kept over 5,000 back-to-back passes survives whole', () => assert.strictEqual(lines[0], 'map 5000', `exit ${r.status} ${r.stdout}${r.stderr || ''}`));
t('NRG-03', 'what is kept survives, its sharing kept, the junk freed', () => assert.strictEqual(lines[1], 'kept [2997,2998,2999] scene ["a","b"] [[9,9],[9,9]]', r.stdout));
t('NRG-04', 'with the mark taken once for the gate, the heap does not grow pass to pass', () => assert.strictEqual(lines[2], 'flat true', r.stdout));
const ir = spawnSync(process.execPath, [path.join(NATIVE, '..', 'eg.js'), 'run', src], { encoding: 'utf8', timeout: 300000 });
const il = String(ir.stdout || '').trim().split(/\r?\n/);
t('NRG-05', 'interpreted, regions are a no-op and the values are the same', () => { assert.strictEqual(il[0], lines[0]); assert.strictEqual(il[1], lines[1]); });
try { fs.rmSync(dir, { recursive: true, force: true }); } catch (_) {}
console.log(`\n  ${p} passed, ${f} failed`); process.exit(f ? 1 : 0);
