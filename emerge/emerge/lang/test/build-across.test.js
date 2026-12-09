'use strict';
// emerge/lang/test/build-across.test.js — eg build across folders (0.60.791).
// James, 2026-12-09: "emerge is just the coding language and compiler? anything that emerge owns is emerge but raid is the reasoning". A
// system's .eg that uses the language's own modules (RAID's regime.eg using emerge/emerge/field/wave.eg) builds: every module is written at
// its path under the folder they all share, so each built file finds what it uses by the same relative path as its source.

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const lang = require('..');
const RT = require('../runtime');

let passed = 0, failed = 0;
const t = (name, fn) => { try { fn(); passed++; process.stdout.write(`  ✓ ${name}\n`); } catch (e) { failed++; process.stdout.write(`  ✗ ${name}\n    ${String(e.message).split('\n')[0]}\n`); } };
process.stdout.write('build-across: eg build across folders\n');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'eg-across-'));
const write = (rel, src) => { const p = path.join(tmp, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, src); return p; };
write('lang/measure.eg', 'fn twice(x: num): num = x * 2\n');
const main = write('system/reasoning/use.eg', 'use "../../lang/measure.eg" as M\nfn four(): num = M.twice(2)\n');
const inside = write('only/main.eg', 'fn one(): num = 1\n');

t('a module outside the main file\'s folder builds, each at its path under the shared folder', () => {
  const out = path.join(tmp, 'out');
  const b = lang.buildFile(main, out);
  assert.deepStrictEqual(b.errors, []);
  assert.ok(fs.existsSync(path.join(out, 'system', 'reasoning', 'use.js')), 'the main file keeps its place');
  assert.ok(fs.existsSync(path.join(out, 'lang', 'measure.js')), 'the used module sits where the relative path finds it');
});

t('the built files run: the use resolves by the same relative path', () => {
  const built = path.join(tmp, 'out', 'system', 'reasoning', 'use.js');
  const U = require(built)(RT.createRuntime({ file: built.replace(/\.js$/, '.eg'), loadModule: (abs, r) => require(abs.replace(/\.eg$/, '.js'))(r) }));
  assert.strictEqual(U.four(), 4);
});

t('every module under the main file\'s folder: the output is what it always was', () => {
  const out = path.join(tmp, 'out-inside');
  const b = lang.buildFile(inside, out);
  assert.deepStrictEqual(b.errors, []);
  assert.ok(fs.existsSync(path.join(out, 'main.js')), 'main.js directly in the output folder');
});

process.stdout.write(`\n${passed} passed, ${failed} failed\n`);
if (failed) process.exitCode = 1;
