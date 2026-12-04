'use strict';
// tests/modules/test-emerge-service.test.js — the service manager in Emerge (cos-the-application CA9 b; emerge/kinds/service.eg and its layer kinds).
// James Brooks, 2026-12-04: "We need to rebuild nssm in emerge and from the bottom up. I want to design this. This is the kind of thing I want to
// be able to open in architect and look at the layers. And edit the pieces using emerge." · "continue to ca9 b".
// CA9 b's proof: a stand-in program run under the Emerge service manager: restarted when it dies, left alone when slow, stopped by asking, its
// children ended with it; every act a ledger line. The stand-in and the service handler are Emerge, compiled by emerge.exe; this harness is
// JavaScript only to start them and wait (the test runner is Node's), and it reads what they wrote.
// Not here, and said: install and remove need administrator rights; they are proven on his machine (a double-click .cmd, as AD12 was).
const assert = require('assert'), fs = require('fs'), os = require('os'), path = require('path'), { spawn, spawnSync } = require('child_process');
if (process.platform !== 'win32') { console.log('skipped: the service manager is Windows only so far'); process.exit(0); }
const ROOT = path.resolve(__dirname, '..', '..'), KINDS = path.join(ROOT, 'emerge', 'kinds');
const EMERGE = path.join(ROOT, 'emerge', 'emerge', 'lang', 'native', 'bin', 'emerge.exe');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'egsvc-')), fwd = (p) => p.split(path.sep).join('/');
const stand = path.join(dir, 'stand.eg'), standExe = path.join(dir, 'stand.exe');
fs.writeFileSync(stand, [
  '// a stand-in: die <ms> <code> · serve <port> · slow <port> <pidfile> · deaf',
  'let a = args()',
  'let mode = a[0]',
  'print("stand-in " + mode + " up")',
  'if mode == "die" {',
  '  sleep_ms(num(a[1]))',
  '  exit(num(a[2]))',
  '}',
  'if mode == "deaf" {',
  '  while true { sleep_ms(1000) }',
  '}',
  'let srv = net_listen(num(a[1]))',
  'if srv == null {',
  '  eprint("stand-in: the port is taken")',
  '  exit(9)',
  '}',
  'if mode == "slow" {',
  '  let g = proc_start("cmd.exe", ["/c", "ping -n 120 127.0.0.1 >nul"])',
  '  write_file(a[2], str(proc_pid(g)))',
  '  var held = []',
  '  while true { held = push(held, net_accept(srv)) }',
  '}',
  'while true {',
  '  let c = net_accept(srv)',
  '  let rq = net_read(c)',
  '  net_send(c, "HTTP/1.0 200 OK\\r\\nContent-Length: 2\\r\\nConnection: close\\r\\n\\r\\nok")',
  '  net_close(c)',
  '  if find_text(rq, "POST /stop") == 0 {',
  '    print("stand-in asked to stop: " + slice(rq, find_text(rq, "\\r\\n\\r\\n") + 4, len(rq)))',
  '    exit(0)',
  '  }',
  '}', ''].join('\n'));
const reg = path.join(dir, 'kinds.eg');
fs.writeFileSync(reg, fs.readFileSync(path.join(KINDS, 'core', 'settings.eg'), 'utf8')
  .replace(/^  compiler = .*$/m, `  compiler = ${JSON.stringify(fwd(EMERGE))}`)
  .replace(/^  cache = .*$/m, `  cache = ${JSON.stringify(fwd(path.join(dir, 'cache')))}`)
  .replace(/^  kinds_dir = .*$/m, `  kinds_dir = ${JSON.stringify(fwd(KINDS))}`));

let p = 0, f = 0, n = 0;
const t = (id, d, fn) => { try { fn(); console.log(`  ✓ ${id} ${d}`); p++; } catch (e) { console.error(`  ✗ ${id} ${d}\n    ${e.message}`); f++; } };
const uuid = () => `00000000-0000-4000-8000-${String(++n).padStart(12, '0')}`;

/** a service file of one service box and its layers; run as a console service for ms, then asked to stop by its stop file */
function service(name, layers) {
  const logs = path.join(dir, name);
  const box = (id, kind, fields) => [`  box ${id} : ${kind} id "t.${name}.${id}" uuid "${uuid()}" {`, ...Object.entries(fields).map(([k, v]) => `    ${k} = ${JSON.stringify(v)}`), '  }'];
  const lines = [`box ${name} : service id "t.${name}" uuid "${uuid()}" {`, `  name = "${name}"`];
  for (const [id, kind, fields] of layers) lines.push(...box(id, kind, fields));
  lines.push(...box('logs', 'log', { dir: fwd(logs), max_mb: 0.00002 }), '}', '');
  const file = path.join(dir, name + '.eg');
  fs.writeFileSync(file, lines.join('\n'));
  return { file, logs };
}
function run(s, ms) {
  return new Promise((resolve) => {
    const c = spawn(EMERGE, [s.file, '--kinds', reg], { encoding: 'utf8' });
    let out = '', err = '';
    c.stdout.on('data', (d) => { out += d; }); c.stderr.on('data', (d) => { err += d; });
    const timer = setTimeout(() => { fs.mkdirSync(s.logs, { recursive: true }); fs.writeFileSync(path.join(s.logs, path.basename(s.file, '.eg') + '.stop'), ''); }, ms);
    const kill = setTimeout(() => c.kill(), ms + 60000);
    c.on('close', (code) => {
      clearTimeout(timer); clearTimeout(kill);
      // every act is said on stderr as well as written to the acts file (which the tiny max_mb here rotates away): read them whole from there
      const acts = err.split(/\r?\n/).filter((l) => /^service \S+: \{/.test(l)).map((l) => JSON.parse(l.slice(l.indexOf(': {') + 2)));
      resolve({ code, out, err, acts, log: [path.join(s.logs, 'service.log'), path.join(s.logs, 'service.log.1')].filter(fs.existsSync).map((x) => fs.readFileSync(x, 'utf8')).join('') });
    });
  });
}
const named = (r, act) => r.acts.filter((a) => a.act === act);
const alive = (pid) => !/No tasks/i.test(spawnSync('tasklist', ['/FI', `PID eq ${pid}`, '/NH'], { encoding: 'utf8' }).stdout);

(async () => {
  const c = spawnSync(EMERGE, [stand, '-o', standExe, '--target', 'windows'], { encoding: 'utf8', timeout: 600000 });
  t('SV-00', 'the stand-in compiles (Emerge, native)', () => assert.ok(fs.existsSync(standExe), c.stderr || c.stdout));
  const exe = fwd(standExe);

  // it dies: restarted, the spacing doubling to its most, every start and end a ledger line; the log rotated between runs
  const dies = await run(service('SvcDies', [['run', 'process', { exe, args: ['die', '300', '3'], restart_min_ms: 200, restart_max_ms: 800 }]]), 5000);
  t('SV-01', 'restarted when it dies: the wait doubles from 200 to 800 ms and stays there', () => {
    const waits = named(dies, 'ended, restarting').map((a) => a.in_ms);
    assert.ok(waits.length >= 4, dies.err);
    assert.deepStrictEqual(waits.slice(0, 4), [200, 400, 800, 800]);
    assert.ok(named(dies, 'started').length >= 4 && named(dies, 'started').every((a) => a.pid > 0));
  });
  t('SV-02', 'each restart says how many starts in the last minute (the rate AD11\'s field is to read)', () => {
    const per = named(dies, 'started').map((a) => a.starts_last_minute);
    assert.deepStrictEqual(per.slice(0, 3), [1, 2, 3]);
  });
  t('SV-03', 'the stop file ends it: acts up … down, its exit the last code; the program\'s output held in its log, rotated', () => {
    assert.strictEqual(dies.acts[0].act, 'up'); assert.strictEqual(dies.acts[dies.acts.length - 1].act, 'down');
    assert.strictEqual(dies.code, 3, dies.err);
    assert.match(dies.log, /stand-in die up/);
    assert.ok(named(dies, 'rotated the log').length >= 1);
  });

  // healthy, then stopped by asking: the supervisor supervises, not controls
  const ok = await run(service('SvcOk', [['run', 'process', { exe, args: ['serve', '7811'] }],
    ['health', 'probe', { port: 7811, path: '/health', every_s: 1, grace_s: 1, fails: 2, answer_ms: 1000 }],
    ['stop', 'sequence', { ask_path: '/stop', ask_body: '{"by":"service"}', wait_s: 5 }]]), 4000);
  t('SV-04', 'healthy: asked and answered, never restarted', () => { assert.strictEqual(named(ok, 'unhealthy').length, 0, ok.err); assert.strictEqual(named(ok, 'started').length, 1); });
  t('SV-05', 'stopped by asking: the POST arrives with its body, and it stops on its own (code 0)', () => {
    assert.strictEqual(named(ok, 'asked to stop').length, 1, ok.err);
    assert.strictEqual(named(ok, 'stopped when asked')[0].code, 0);
    assert.match(ok.log, /stand-in asked to stop: \{"by":"service"\}/);
    assert.strictEqual(named(ok, 'ended the tree').length, 0);
  });

  // slow is not dead: the port accepts, nothing answers; left alone. Asked to stop, it does not; its whole tree is ended
  const pidFile = path.join(dir, 'grandchild.pid');
  const slow = await run(service('SvcSlow', [['run', 'process', { exe, args: ['slow', '7812', fwd(pidFile)] }],
    ['health', 'probe', { port: 7812, path: '/health', every_s: 1, grace_s: 1, fails: 2, answer_ms: 300 }],
    ['children', 'job', { tree: true }],
    ['stop', 'sequence', { ask_path: '/stop', ask_body: '{"by":"service"}', wait_s: 2 }]]), 4000);
  t('SV-06', 'left alone when slow (the port accepts): no unhealthy, no restart', () => {
    assert.ok(named(slow, 'slow, left alone (slow is not dead: the port accepts)').length >= 2, slow.err);
    assert.strictEqual(named(slow, 'unhealthy').length, 0); assert.strictEqual(named(slow, 'started').length, 1);
  });
  t('SV-07', 'asked, not stopping in time: the tree is ended, its own child too', () => {
    assert.strictEqual(named(slow, 'did not stop in time').length, 1, slow.err);
    assert.strictEqual(named(slow, 'ended the tree').length, 1);
    const g = Number(fs.readFileSync(pidFile, 'utf8'));
    assert.ok(g > 0); assert.strictEqual(alive(g), false, 'the stand-in\'s child ' + g + ' is still running');
  });

  // deaf: the port refuses; after fails in a row it is ended and restarted
  const deaf = await run(service('SvcDeaf', [['run', 'process', { exe, args: ['deaf'], restart_min_ms: 200 }],
    ['health', 'probe', { port: 7813, path: '/health', every_s: 1, grace_s: 1, fails: 2, answer_ms: 300 }],
    ['stop', 'sequence', { ask_path: '/stop', wait_s: 1 }]]), 14000);
  t('SV-08', 'down (the port refuses) twice in a row: ended and restarted', () => {
    const u = named(deaf, 'unhealthy');
    assert.ok(u.length >= 2, deaf.err); assert.strictEqual(u[0].said, 'down'); assert.deepStrictEqual(u.slice(0, 2).map((a) => a.fails), [1, 2]);
    assert.match(named(deaf, 'stopping')[0].why, /unhealthy 2 times/);
    assert.ok(named(deaf, 'ended the tree').length >= 1); assert.ok(named(deaf, 'started').length >= 2);
  });

  // the verbs a console may use; serve is Windows's only
  const sv = spawnSync(EMERGE, [service('SvcVerb', [['run', 'process', { exe, args: ['deaf'] }]]).file, '--kinds', reg, '--do', 'serve'], { encoding: 'utf8', timeout: 120000 });
  t('SV-09', '--do serve from a console is refused (only Windows starts a service), naming --do run', () => { assert.strictEqual(sv.status, 2, sv.stderr); assert.match(sv.stderr, /serve is for Windows to start .*--do run/); });
  const st = spawnSync(EMERGE, [path.join(dir, 'SvcDies.eg'), '--kinds', reg, '--do', 'status'], { encoding: 'utf8', timeout: 120000 });
  t('SV-10', '--do status: what Windows says, then the last acts', () => { assert.strictEqual(st.status, 0, st.stderr); assert.match(st.stdout, /last acts .*service-host\.jsonl/); assert.match(st.stdout, /"act":"down"/); });
  const bad = spawnSync(EMERGE, [path.join(dir, 'SvcDies.eg'), '--kinds', reg, '--do', 'dance'], { encoding: 'utf8', timeout: 120000 });
  t('SV-11', 'an unknown verb is refused, naming the verbs', () => { assert.strictEqual(bad.status, 2); assert.match(bad.stderr, /no verb dance \(run, serve, install, remove, status\)/); });

  try { fs.rmSync(dir, { recursive: true, force: true }); } catch (_) {}
  console.log(`\n  ${p} passed, ${f} failed`); process.exit(f ? 1 : 0);
})();
