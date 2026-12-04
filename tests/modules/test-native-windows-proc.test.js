'use strict';
// tests/modules/test-native-windows-proc.test.js — native Emerge starts and watches processes on Windows (rt_win.eg rt_w_proc_*, 2026-12-02).
// James, 2026-12-02, on emerge.exe's first consumer (the session hook that starts and restarts Clear Glass in his session): "yes".
// The program is compiled by Emerge's own native compiler (--target windows) to a real .exe and run; no Node in the program.
const assert = require('assert'), fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process');
if (process.platform !== 'win32') { console.log('skipped: the Windows target is tested on Windows'); process.exit(0); }
const ROOT = path.resolve(__dirname, '..', '..'), NATIVE = path.join(ROOT, 'emerge', 'emerge', 'lang', 'native');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'egwin-')), src = path.join(dir, 'proc.eg'), exe = path.join(dir, 'proc.exe');
fs.writeFileSync(src, [
  'let a = proc_start("cmd.exe", ["/c", "exit 7"])',
  'print("code " + str(proc_wait(a)))',
  'let b = proc_start("cmd.exe", ["/c", "ping -n 4 127.0.0.1 >nul"])',
  'print("ms " + str(proc_wait_ms(b, 200)))',
  'print("alive " + str(proc_signal(b, 0)))',
  'print("ended " + str(proc_signal(b, 15)))',
  'print("then " + str(proc_wait(b)))',
  'print("gone " + str(proc_signal(b, 0)))',
  // AD12 (0.60.694): a service answered natively; run from a console, Windows refuses the dispatcher (1063) and service_start says false
  'print("service " + str(service_start("EmergeTestService")))',
  'print("stopping " + str(service_stopping()))', ''].join('\n'));
let p = 0, f = 0;
const t = (id, d, fn) => { try { fn(); console.log(`  ✓ ${id} ${d}`); p++; } catch (e) { console.error(`  ✗ ${id} ${d}\n    ${e.message}`); f++; } };
const c = spawnSync(process.execPath, [path.join(NATIVE, '..', 'eg.js'), 'run', 'emerge.eg', src, '-o', exe, '--target', 'windows'], { cwd: NATIVE, encoding: 'utf8', timeout: 600000 });
t('NWP-01', 'the native compiler writes a Windows .exe that uses the process builtins', () => assert.ok(fs.existsSync(exe), c.stderr || c.stdout));
const r = fs.existsSync(exe) ? spawnSync(exe, [], { encoding: 'utf8', timeout: 60000 }) : { stdout: '' };
const lines = String(r.stdout || '').trim().split(/\r?\n/);
t('NWP-02', 'proc_wait gives the child\'s exit code', () => assert.strictEqual(lines[0], 'code 7', r.stdout));
t('NWP-03', 'proc_wait_ms gives null while it runs; proc_signal(id, 0) says it is alive', () => { assert.strictEqual(lines[1], 'ms null'); assert.strictEqual(lines[2], 'alive true'); });
t('NWP-04', 'proc_signal(id, 15) ends it, its code 128 + 15, and then it is gone', () => { assert.strictEqual(lines[3], 'ended true'); assert.strictEqual(lines[4], 'then 143'); assert.strictEqual(lines[5], 'gone false'); });
t('NWP-05', 'AD12: run from a console, service_start says false (Windows refuses the dispatcher) and nothing waits', () => { assert.strictEqual(lines[6], 'service false', r.stdout); assert.strictEqual(lines[7], 'stopping false'); });
try { fs.rmSync(dir, { recursive: true, force: true }); } catch (_) {}
console.log(`\n  ${p} passed, ${f} failed`); process.exit(f ? 1 : 0);
