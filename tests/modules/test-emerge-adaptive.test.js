'use strict';
// tests/modules/test-emerge-adaptive.test.js — adaptive .eg files (emerge/emerge/spec/emerge.adaptive.spec AD0, AD1; A_D5, A_D7).
// James Brooks, 2026-12-02: "boxes, with defined boundaries with ids and uuids. to make them machine readable." · "what if adapt to its usage.
// like if it was run though emerge but requested something like through cli or through its meta layer, could dynamically change the kind
// and adapt..." · "okay. lets get it built. it needs to stay soverein though."
// The parser (kinds/core/box.eg) and the opener (kinds/core/open.eg) are Emerge; open.eg runs interpreted and, on Windows, compiled by emerge.exe.
const assert = require('assert'), fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..'), LANG = path.join(ROOT, 'emerge', 'emerge', 'lang'), KINDS = path.join(ROOT, 'emerge', 'kinds');
const EMERGE = path.join(LANG, 'native', 'bin', process.platform === 'win32' ? 'emerge.exe' : 'emerge');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'egadapt-')), fwd = (p) => p.split(path.sep).join('/');
const sample = path.join(dir, 'app.eg');
fs.writeFileSync(sample, [
  '// a sample in his format',
  'box app : program id "t.app" uuid "00000000-0000-4000-8000-000000000001" adapts [test] {',
  '  let x = 2',
  '  if x > 1 {',
  '    print("hello from a box, x = " + str(x))',
  '  }',
  '}',
  '',
  'box settings : node id "t.settings" uuid "00000000-0000-4000-8000-000000000002" {',
  '  title = "COS"',
  '  size = [480, 320]',
  '  dark = true',
  '  box ui : gadget id "t.ui" uuid "00000000-0000-4000-8000-000000000003" { size = [480, 320]; title = "x" }',
  '}', ''].join('\n'));
const reg = path.join(dir, 'kinds.eg');
fs.writeFileSync(reg, fs.readFileSync(path.join(KINDS, 'core', 'settings.eg'), 'utf8')
  .replace(/^  compiler = .*$/m, `  compiler = ${JSON.stringify(fwd(EMERGE))}`)
  .replace(/^  cache = .*$/m, `  cache = ${JSON.stringify(fwd(path.join(dir, 'cache', 'deep')))}`)
  .replace(/^  kinds_dir = .*$/m, `  kinds_dir = ${JSON.stringify(fwd(KINDS))}`)
  // the handlers are built for the machine the test runs on (settings.eg says windows, his machine): on Linux the interpreted cases built
  // Windows programs and could not run them (ADI-01, 02, 04 failed on Linux before 0.60.703)
  .replace(/^  target = .*$/m, `  target = ${JSON.stringify(process.platform === 'win32' ? 'windows' : 'linux')}`));
const bad = (name, text) => { const f = path.join(dir, name); fs.writeFileSync(f, text); return f; };

let p = 0, f = 0;
const t = (id, d, fn) => { try { fn(); console.log(`  ✓ ${id} ${d}`); p++; } catch (e) { console.error(`  ✗ ${id} ${d}\n    ${e.message}`); f++; } };
const interp = (...a) => spawnSync(process.execPath, [path.join(LANG, 'eg.js'), 'run', path.join(KINDS, 'core', 'open.eg'), ...a, '--kinds', reg], { encoding: 'utf8', timeout: 600000 });

// runs: whether this way of opening can run a program box. The interpreter's proc_wait reads Linux's /proc (lang/runtime.js), so on Windows
// the interpreter cannot wait for the program it starts; that gap predates the adaptive files. Native Windows runs them (the cases ADN-*).
const skip = (id, d, why) => { console.log(`  - ${id} ${d} (skipped: ${why})`); };
function cases(tag, run, runs = true) {
  const WHY = "the interpreter's proc_wait reads /proc, Linux only";
  if (!runs) { skip(`${tag}-01`, 'a program box runs by its declared kind', WHY); skip(`${tag}-02`, 'the cached build', WHY); }
  const r1 = runs ? run(sample) : null;
  if (runs) t(`${tag}-01`, 'a program box runs by its declared kind (compiled once by emerge.exe)', () => { assert.strictEqual(r1.status, 0, r1.stderr); assert.match(r1.stdout, /hello from a box, x = 2/); });
  const r2 = runs ? run(sample) : null;
  if (runs) t(`${tag}-02`, 'the second run uses the cached build (no compile)', () => { assert.strictEqual(r2.status, 0, r2.stderr); assert.doesNotMatch(r2.stderr, /compiled/); assert.match(r2.stdout, /x = 2/); });
  const n = run(sample, '--as', 'node');
  t(`${tag}-03`, 'asked for node, the same box gives its data, machine readable, without running', () => { const j = JSON.parse(n.stdout.trim()); assert.strictEqual(j.id, 't.app'); assert.strictEqual(j.uuid, '00000000-0000-4000-8000-000000000001'); assert.doesNotMatch(n.stdout, /hello from a box, x = 2\n/); });
  const te = runs ? run(sample, '--as', 'test') : null;
  if (!runs) skip(`${tag}-04`, 'it adapts to test on request', WHY);
  else t(`${tag}-04`, 'it adapts to test on request: runs and reports pass', () => { assert.strictEqual(te.status, 0, te.stderr); assert.match(te.stdout, /pass t\.app/); });
  const sc = run(sample, '--as', 'scene');
  t(`${tag}-05`, 'a kind it does not adapt to is refused, naming the kinds it does', () => { assert.strictEqual(sc.status, 2); assert.match(sc.stderr, /adapts to program, test, node, not scene/); });
  const nested = run(sample, '--id', 't.ui');
  t(`${tag}-06`, 'a box inside a box is found by its id; its kind not registered is refused, naming the registry', () => { assert.strictEqual(nested.status, 2); assert.match(nested.stderr, /no kind "gadget"/); });
  const nd = run(sample, '--id', 't.ui', '--as', 'node');
  t(`${tag}-07`, 'that nested one-line box read as node: its fields', () => { const j = JSON.parse(nd.stdout.trim()); assert.deepStrictEqual(j.fields, { size: [480, 320], title: 'x' }); });
  const sp = run(sample, '--id', 't.settings', '--as', 'program');
  t(`${tag}-08`, 'a fields box asked to run as program is refused (it holds no code)', () => { assert.strictEqual(sp.status, 2); assert.match(sp.stderr, /is a node; it adapts to node, not program/); });
  const yes = run(bad('bare.eg', 'box x : node id "a" uuid "b" {\n  ok = no\n}\n'));
  t(`${tag}-09`, 'a bare word is refused, never guessed as a boolean the way YAML does', () => { assert.strictEqual(yes.status, 2); assert.match(yes.stderr, /line 2: the value of ok is not explicit: no/); });
  const noid = run(bad('noid.eg', 'box x : node uuid "b" {\n}\n'));
  t(`${tag}-10`, 'a box with no id is refused', () => { assert.strictEqual(noid.status, 2); assert.match(noid.stderr, /line 1: box x has no id/); });
  const twice = run(bad('twice.eg', 'box x : node id "a" uuid "b" {\n}\nbox y : node id "a" uuid "c" {\n}\n'));
  t(`${tag}-11`, 'an id used twice in one file is refused, naming both lines', () => { assert.strictEqual(twice.status, 2); assert.match(twice.stderr, /line 3: id "a" is used twice \(also line 1\)/); });
  const open = run(bad('open.eg', 'box x : node id "a" uuid "b" {\n  n = 1\n'));
  t(`${tag}-12`, 'a box never closed is refused (its boundary is a })', () => { assert.strictEqual(open.status, 2); assert.match(open.stderr, /never closed/); });
}

console.log('  interpreted');
cases('ADI', (...a) => interp(...a), process.platform !== 'win32');

// AD3, the scene kind (0.60.703; his 2026-12-05: "eg files are adaptive so we can use scene as a kind right? eg files are fields."): a scene
// box is handed to EmergentGraphics' player with what was asked of it; a scene inside another box is read, not played; no player is refused,
// naming where it looked. The player here stands in for egx.exe: an Emerge program that says what it was given and exits 7.
function sceneCases(tag, run) {
  const kd = path.join(dir, `kinds-scene-${tag}`); fs.cpSync(KINDS, kd, { recursive: true });
  const pl = path.join(dir, `player-${tag}` + (process.platform === 'win32' ? '.exe' : ''));
  fs.writeFileSync(path.join(dir, 'player.eg'), 'print("player: " + join(args(), " "))\nexit(7)\n');
  spawnSync(EMERGE, [path.join(dir, 'player.eg'), '-o', pl, '--target', process.platform === 'win32' ? 'windows' : 'linux'], { encoding: 'utf8', timeout: 600000 });
  const regS = path.join(dir, `kinds-scene-${tag}.eg`);
  fs.writeFileSync(regS, fs.readFileSync(reg, 'utf8').replace(/^  kinds_dir = .*$/m, `  kinds_dir = ${JSON.stringify(fwd(kd))}`));
  const sf = path.join(kd, 'scene.eg'), real = fs.readFileSync(sf, 'utf8');
  fs.writeFileSync(sf, real.replace(/^  player = .*$/m, `  player = ${JSON.stringify(fwd(pl))}`));
  const ui = bad('ui.eg', 'box ui : scene id "t.scene" uuid "00000000-0000-4000-8000-0000000000d1" {\n  egx = 1\n  w = 80\n  h = 60\n}\n');
  const r = run(ui, '--build', '--kinds', regS);
  t(`${tag}-S1`, 'a scene box opens in the player, with what was asked of it passed through (open\'s own --exe is not)', () => {
    assert.strictEqual(r.status, 7, r.stderr); assert.match(r.stdout, /player: \S*ui\.eg --build\s*$/m); assert.doesNotMatch(r.stdout, /--exe/); });
  const nest = bad('nested-scene.eg', 'box s : node id "t.holder" uuid "00000000-0000-4000-8000-0000000000d2" {\n  box ui : scene id "t.inner" uuid "00000000-0000-4000-8000-0000000000d3" { w = 1 }\n}\n');
  const rn = run(nest, '--id', 't.inner', '--kinds', regS);
  t(`${tag}-S2`, 'a scene inside another box is refused (EGX plays a file of one scene box), and the player is not started', () => {
    assert.strictEqual(rn.status, 2); assert.match(rn.stderr, /box t\.inner is inside another box in .*; EGX plays a file that holds one scene box/); assert.doesNotMatch(rn.stdout, /player:/); });
  const rd = run(nest, '--id', 't.inner', '--as', 'node', '--kinds', regS);
  t(`${tag}-S3`, 'that scene read as node: its data, nothing played', () => { assert.strictEqual(rd.status, 0, rd.stderr); assert.strictEqual(JSON.parse(rd.stdout.trim()).id, 't.inner'); });
  fs.writeFileSync(sf, real.replace(/^  player = .*$/m, `  player = ${JSON.stringify(fwd(path.join(dir, 'no-such-egx.exe')))}`));
  const rm = run(ui, '--kinds', regS);
  t(`${tag}-S4`, 'no player where the kind says: refused, naming where it looked and the file that sets it', () => {
    assert.strictEqual(rm.status, 2); assert.match(rm.stderr, /no EmergentGraphics player at .*no-such-egx\.exe \(player, in .*scene\.eg\)/); });
}
if (process.platform !== 'win32') sceneCases('ADI', (...a) => spawnSync(process.execPath, [path.join(LANG, 'eg.js'), 'run', path.join(KINDS, 'core', 'open.eg'), ...a], { encoding: 'utf8', timeout: 600000 }));
if (process.platform === 'win32') {
  const exe = path.join(dir, 'open.exe');
  const c = spawnSync(EMERGE, ['core/open.eg', '-o', exe, '--target', 'windows'], { cwd: KINDS, encoding: 'utf8', timeout: 600000 });
  t('ADN-00', 'open.eg compiles natively with emerge.exe', () => assert.ok(fs.existsSync(exe), c.stderr || c.stdout));
  console.log('  native');
  if (fs.existsSync(exe)) cases('ADN', (...a) => spawnSync(exe, [...a, '--kinds', reg], { encoding: 'utf8', timeout: 600000 }));
  if (fs.existsSync(exe)) sceneCases('ADN', (...a) => spawnSync(exe, a, { encoding: 'utf8', timeout: 600000 }));
  // AD9 (0.60.692; his "yes emerge.exe", 2026-12-02 · "i want emerge adaptive like i said ealier. that way everything downstream uses it",
  // 2026-12-04): emerge.exe itself opens a box file by its kind, through the same opener; a plain .eg still compiles (ADN-00 above).
  const ee = (...a) => spawnSync(EMERGE, [...a, '--kinds', reg], { encoding: 'utf8', timeout: 600000 });
  const e1 = ee(sample);
  t('ADE-01', 'emerge.exe opens a box file by its kind: the program box runs', () => { assert.strictEqual(e1.status, 0, e1.stderr); assert.match(e1.stdout, /hello from a box, x = 2/); });
  const e2 = ee(sample, '--as', 'node');
  t('ADE-02', 'emerge.exe <box file> --as node gives its data, without running', () => { assert.strictEqual(e2.status, 0, e2.stderr); assert.strictEqual(JSON.parse(e2.stdout.trim()).id, 't.app'); });
  const e3 = ee(sample, '--as', 'scene');
  t('ADE-03', 'emerge.exe refuses a kind the box does not adapt to, as the opener does', () => { assert.strictEqual(e3.status, 2); assert.match(e3.stderr, /adapts to program, test, node, not scene/); });
  const e4 = spawnSync(EMERGE, [sample, '--kinds', path.join(dir, 'no-such-settings.eg')], { encoding: 'utf8', timeout: 600000 });
  t('ADE-04', 'no kind settings: refused, saying where it looked', () => { assert.strictEqual(e4.status, 2); assert.match(e4.stderr, /is a box file, opened by its kind; no kind settings at /); });
  // AD2 (0.60.693; his 2026-12-04: "the \"gate\" in this context would be a litteral seperation each component thats why per file"): a file of
  // boxes, none picked, opens each by its own kind, each built on its own; a box refused at its boundary leaves the others opening.
  const many = bad('many.eg', ['box p : program id "t2.p" uuid "00000000-0000-4000-8000-0000000000c2" {', '  print("p ran")', '}', '',
    'box n : node id "t2.n" uuid "00000000-0000-4000-8000-0000000000c3" {', '  v = 1', '}', '',
    'box s : gadget id "t2.s" uuid "00000000-0000-4000-8000-0000000000c4" {', '  size = [1, 1]', '}', '',
    'box q : program id "t2.q" uuid "00000000-0000-4000-8000-0000000000c5" {', '  print("q ran")', '}', ''].join('\n'));
  const m = ee(many);
  t('ADB-01', 'a file of boxes: each opens by its own kind (two programs run, the node gives its data)', () => { assert.match(m.stdout, /p ran/); assert.match(m.stdout, /q ran/); assert.match(m.stdout, /"id":"t2\.n"/); });
  t('ADB-02', 'a box refused at its boundary (no kind gadget) is said, and the boxes after it still open', () => { assert.strictEqual(m.status, 2); assert.match(m.stderr, /no kind "gadget"/); assert.match(m.stderr, /1 of 4 boxes in .*many\.eg were refused or failed; the others opened/); assert.ok(m.stdout.indexOf('q ran') > 0); });
  const m1 = ee(many, '--id', 't2.q');
  t('ADB-03', 'one box asked for by --id: only that box opens', () => { assert.strictEqual(m1.status, 0, m1.stderr); assert.match(m1.stdout, /q ran/); assert.doesNotMatch(m1.stdout, /p ran/); });
  // AD10, AD14 (2026-12-04, his "i want kinds to modular and disposable" · "if we delete a kind i dont want emerge to break or anything"): a
  // kind is one file, <kind>.eg (its kind box and its handler as a code box), found by listing the kinds folder. open.eg (the same
  // open.exe as above) is never changed: a kind is added by dropping its file in, removed by deleting it.
  if (fs.existsSync(exe)) {
    const kd = path.join(dir, 'kinds-dropin'); fs.mkdirSync(kd, { recursive: true });
    fs.cpSync(KINDS, kd, { recursive: true }); // the kinds and core/, as laid out (0.60.690)
    const reg2 = path.join(dir, 'kinds2.eg');
    fs.writeFileSync(reg2, fs.readFileSync(reg, 'utf8').replace(/^  kinds_dir = .*$/m, `  kinds_dir = ${JSON.stringify(fwd(kd))}`));
    // a new kind from the template: copied, renamed, its handler filled in
    fs.writeFileSync(path.join(kd, 'greet.eg'), fs.readFileSync(path.join(kd, 'core/template.eg'), 'utf8')
      .replace('box example : kind id "kind.example"', 'box greet : kind id "kind.greet"').replace('kind.example.handler', 'kind.greet.handler')
      .replace('h.opened("example")', 'h.opened("greet")')
      .replace('print("example: " + o.box.id + " opened as " + o.as_kind)', 'print("greet: " + o.box.fields.who + " (" + o.box.id + ", asked as " + o.as_kind + ")")'));
    const g = bad('greet.eg', 'box hello : greet id "t.greet" uuid "00000000-0000-4000-8000-0000000000a2" {\n  who = "James"\n}\n');
    const r = spawnSync(exe, [g, '--kinds', reg2], { encoding: 'utf8', timeout: 600000 });
    t('ADK-01', 'a new kind, made from the template and dropped in as one file, opens with open.eg unchanged', () => { assert.strictEqual(r.status, 0, r.stderr); assert.match(r.stdout, /greet: James \(t\.greet, asked as greet\)/); });
    fs.writeFileSync(path.join(kd, 'greet2.eg'), 'box greet2 : kind id "kind.greet2" uuid "00000000-0000-4000-8000-0000000000a4" {\n  body = "fields"\n  runs = false\n  does = "read by what holds it"\n}\n');
    const nh = bad('nohandler.eg', 'box x : node id "t.nh" uuid "00000000-0000-4000-8000-0000000000a3" adapts [greet2] {\n}\n');
    const r2 = spawnSync(exe, [nh, '--as', 'greet2', '--kinds', reg2], { encoding: 'utf8', timeout: 600000 });
    t('ADK-02', 'a kind with no handler box is refused when opened, saying it is read by what holds it', () => { assert.strictEqual(r2.status, 2); assert.match(r2.stderr, /declares no handler: it is read by what holds it/); });
    // AD14: deleting a kind breaks nothing else
    fs.rmSync(path.join(kd, 'program.eg'));
    const gone = spawnSync(exe, [sample, '--kinds', reg2], { encoding: 'utf8', timeout: 600000 });
    const still = spawnSync(exe, [g, '--kinds', reg2], { encoding: 'utf8', timeout: 600000 });
    const read = spawnSync(exe, [sample, '--as', 'node', '--kinds', reg2], { encoding: 'utf8', timeout: 600000 });
    t('ADD-01', 'a deleted kind: its boxes are refused, naming the kinds there are; every other kind still opens; reading as node still works', () => {
      assert.strictEqual(gone.status, 2); assert.match(gone.stderr, /no kind "program" in .* \(a kind is a file, program\.eg; found: /); assert.doesNotMatch(gone.stderr, /found: .*\bprogram\b/);
      assert.strictEqual(still.status, 0, still.stderr); assert.match(still.stdout, /greet: James/);
      assert.strictEqual(read.status, 0, read.stderr); assert.strictEqual(JSON.parse(read.stdout.trim()).id, 't.app'); });
    fs.writeFileSync(path.join(kd, 'broken.eg'), 'box broken : kind id "kind.broken" uuid "00000000-0000-4000-8000-0000000000a5" {\n  body = "fields"\n  runs = true\n}\n');
    const br = spawnSync(exe, [g, '--kinds', reg2], { encoding: 'utf8', timeout: 600000 });
    t('ADD-02', 'a kind file that breaks the schema is skipped and said; the others still open', () => { assert.strictEqual(br.status, 0, br.stderr); assert.match(br.stderr, /kind skipped, broken\.eg: kind broken does not declare does/); assert.match(br.stdout, /greet: James/); });
    // 0.60.690, his 2026-12-04: "i worry about overlap though … could they exist without resolution?" A kind's name is its file's name, so two
    // files can never declare one kind: hello.eg declaring greet is skipped and said, and greet.eg still answers.
    fs.writeFileSync(path.join(kd, 'hello.eg'), fs.readFileSync(path.join(kd, 'greet.eg'), 'utf8').replace('greet: ', 'impostor: '));
    const ov = spawnSync(exe, [g, '--kinds', reg2], { encoding: 'utf8', timeout: 600000 });
    t('ADD-04', 'two files declaring one kind: the one whose name is not the kind is skipped and said; the kind is never silently replaced', () => { assert.strictEqual(ov.status, 0, ov.stderr); assert.match(ov.stderr, /kind skipped, hello\.eg: it declares kind greet, but a kind's name is its file's name \(greet\.eg\)/); assert.match(ov.stdout, /greet: James/); assert.doesNotMatch(ov.stdout, /impostor/); });
    fs.rmSync(path.join(kd, 'hello.eg'));
    fs.rmSync(path.join(kd, 'schema.eg'));
    const ns = spawnSync(exe, [g, '--kinds', reg2], { encoding: 'utf8', timeout: 600000 });
    t('ADD-03', 'without the schema (the core\'s one deterministic part about kinds) nothing is guessed: refused, saying so', () => { assert.strictEqual(ns.status, 2); assert.match(ns.stderr, /no kind schema at .*schema\.eg/); });
    // the atlas kind (2026-12-04, his "this need to be a readme for the project. which is why it has links for each reference" · "a ledger of
    // changelogs"): an atlas box renders its README (a link for every reference that exists) and its Markdown (references kept in code style),
    // its systems as a table, its ledger from its folder, and what follows generated_from in the Markdown carried over.
    const ad = path.join(dir, 'atlas-repo'); fs.mkdirSync(path.join(ad, 'docs', 'cl'), { recursive: true }); fs.mkdirSync(path.join(ad, 'cos', 'spec'), { recursive: true });
    fs.writeFileSync(path.join(ad, 'docs', 'cl', 'CHANGELOG-0.9.2.md'), '# 0.9.2 — 2026-12-04 — the second\n');
    fs.writeFileSync(path.join(ad, 'docs', 'cl', 'CHANGELOG-0.10.0.md'), '# 0.10.0 — 2026-12-05 — the third\n');
    fs.writeFileSync(path.join(ad, 'docs', 'cl', 'CHANGELOG-0.9.10.md'), '# 0.9.10 — 2026-12-04 — between\n');
    fs.writeFileSync(path.join(ad, 'docs', 'atlas.md'), 'old narrative\n## The modules\n- `cos/spec` and `nowhere/x.js`\n\n\n');
    fs.writeFileSync(path.join(ad, 'atlas.eg'), ['box t : atlas id "t.atlas" uuid "00000000-0000-4000-8000-0000000000b1" {', '  readme = "README.md"', '  markdown = "docs/atlas.md"',
      '  generated_from = "## The modules"', '  title = "T"', '  box intro : section id "t.intro" uuid "00000000-0000-4000-8000-0000000000b2" {', '    ## Intro', '    See `cos/spec` and `not/here.js`.', '  }',
      '  box systems : systems id "t.systems" uuid "00000000-0000-4000-8000-0000000000b3" {', '    columns = ["system", "port", "census", "is", "becoming"]',
      '    box cos : system id "t.cos" uuid "00000000-0000-4000-8000-0000000000b4" {', '      name = "`cos`"', '      port = "7799"', '      census = "up"', '      is = "the supervisor"', '      becoming = "an OS"',
      '      folder = "cos"', '      atlas = "docs/cos-atlas.md"', '      spec = "cos/spec"', '    }', '  }',
      '  box cl : ledger id "t.cl" uuid "00000000-0000-4000-8000-0000000000b5" {', '    title = "Changelogs"', '    from = "docs/cl"', '    about = "every release"', '  }', '}', ''].join('\n'));
    const ra = spawnSync(exe, ['atlas.eg', '--kinds', reg], { cwd: ad, encoding: 'utf8', timeout: 600000 });
    const readme = fs.existsSync(path.join(ad, 'README.md')) ? fs.readFileSync(path.join(ad, 'README.md'), 'utf8') : '';
    const mdOut = fs.readFileSync(path.join(ad, 'docs', 'atlas.md'), 'utf8');
    t('ADA-01', 'an atlas renders its README: a link for each reference that exists, none for one that does not', () => { assert.strictEqual(ra.status, 0, ra.stderr); assert.match(readme, /\[`cos\/spec`\]\(cos\/spec\)/); assert.match(readme, /`not\/here\.js`/); assert.doesNotMatch(readme, /\]\(not\/here\.js\)/); });
    t('ADA-02', 'its systems as a table, each linked to what exists (spec, folder; no atlas file, no atlas link)', () => { assert.match(readme, /\| \[`cos`\]\(cos\) \| 7799 \| up \| the supervisor \| an OS \| \[spec\]\(cos\/spec\) · \[folder\]\(cos\) \|/); });
    t('ADA-03', 'its changelog ledger from the folder, newest version first (0.10.0 before 0.9.10 before 0.9.2)', () => { const i = readme.indexOf('[0.10.0]'), j = readme.indexOf('[0.9.10]'), k = readme.indexOf('[0.9.2]'); assert.ok(i > 0 && i < j && j < k, readme); assert.match(readme, /releases/); assert.match(readme, /\| \[0\.9\.10\]\(docs\/cl\/CHANGELOG-0\.9\.10\.md\) \| 2026-12-04 — between \|/); });
    t('ADA-04', 'its Markdown keeps code style; the generated half is carried over, and a second render is the same', () => { assert.match(mdOut, /See `cos\/spec`/); assert.match(mdOut, /## The modules\n- `cos\/spec` and `nowhere\/x\.js`\n$/); spawnSync(exe, ['atlas.eg', '--kinds', reg], { cwd: ad }); assert.strictEqual(fs.readFileSync(path.join(ad, 'README.md'), 'utf8'), readme); });
  }
}
// the round trip: parse → write → parse gives the same boxes (line numbers aside)
const rt = path.join(dir, 'rt.eg');
fs.writeFileSync(rt, [
  `use ${JSON.stringify(fwd(path.join(KINDS, 'core', 'box.eg')))} as bx`,
  'fn plain(bs) {',
  '  var out = []',
  '  for b in bs { out = push(out, { name: b.name, kind: b.kind, id: b.id, uuid: b.uuid, adapts: b.adapts, fields: b.fields, order: b.order, text: b.text, boxes: plain(b.boxes) }) }',
  '  return out',
  '}',
  'let a = bx.parse(read_file(args()[0]), ["program", "test"])',
  'let b = bx.parse(bx.write(a.boxes), ["program", "test"])',
  'print(str(a.ok and b.ok and json(plain(a.boxes)) == json(plain(b.boxes))))', ''].join('\n'));
const rr = spawnSync(process.execPath, [path.join(LANG, 'eg.js'), 'run', rt, sample], { encoding: 'utf8', timeout: 300000 });
t('ADR-01', 'parse, write, parse again: the same boxes', () => assert.strictEqual(rr.stdout.trim(), 'true', rr.stderr));
try { fs.rmSync(dir, { recursive: true, force: true }); } catch (_) {}
console.log(`\n  ${p} passed, ${f} failed`); process.exit(f ? 1 : 0);
