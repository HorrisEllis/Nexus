'use strict';
/**
 * cos/ui/run-canvas-preview/server.js — a PREVIEW (his rule: a preview on live data before any UI is built) of the run canvas.
 * James, 2026-11-24: "it needs to be the visual canvas. not a eye sore of a list. like a real time canvas, we went over this alreadty. like the
 * canvas with much more too it. like the cli, the side tabs like idearium". Starts from the flight map he liked (cos/ui/flight-map-previews.html).
 *
 * Reads only: COS's build records (cos/data/build/cbuild-*.jsonl) and end states (cos/data/build/end-state/<phase>.json) in the folder COS runs
 * from. The CLI line is passed to COS's own command route (POST /api/cos/cli, by: person). Nothing is written.
 *   node cos/ui/run-canvas-preview/server.js [--root <the folder COS runs from>] [--port 47136]
 */
const http = require('http'), fs = require('fs'), path = require('path');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const ROOT = arg('root', path.resolve(__dirname, '..', '..', '..')), PORT = Number(arg('port', 47136)), COS = Number(arg('cos-port', 7799));
const BUILD = path.join(ROOT, 'raid', 'data', 'build');
const json = (res, code, o) => { res.writeHead(code, { 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end(JSON.stringify(o)); };
const rowsOf = (f) => fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map((l) => { try { return JSON.parse(l); } catch (_) { return null; } }).filter(Boolean);

function runs() {
  let files = []; try { files = fs.readdirSync(BUILD).filter((f) => /^cbuild-.*\.jsonl$/.test(f)); } catch (_) { return []; }
  return files.map((f) => { const p = path.join(BUILD, f), st = fs.statSync(p); let rs = []; try { rs = rowsOf(p); } catch (_) {}
    const first = rs[0] || {}, last = rs[rs.length - 1] || {}, pieces = [...rs].reverse().find((r) => r.state === 'pieces');
    return { run: f.replace(/\.jsonl$/, ''), phase: first.phase || null, at: st.mtimeMs, last: last.state, pieces: pieces ? (pieces.pieces || []).length : 0, passed: pieces ? (pieces.pieces || []).filter((x) => x.status === 'passed').length : 0 }; })
    .sort((a, b) => b.at - a.at);
}
function run(id) {
  const f = path.join(BUILD, id + '.jsonl'); if (!/^cbuild-[\w-]+$/.test(id) || !fs.existsSync(f)) return null;
  const rs = rowsOf(f), planned = rs.find((r) => r.state === 'planned') || {}, phase = (rs[0] || {}).phase;
  const order = (planned.exports || []).map((e) => e.name).filter(Boolean);
  const pieces = ([...rs].reverse().find((r) => r.state === 'pieces') || {}).pieces || [];
  let contract = {}; try { const es = JSON.parse(fs.readFileSync(path.join(BUILD, 'end-state', phase + '.json'), 'utf8'));
    for (const x of es.examples || []) { if (x.status !== 'waiting' && x.status !== 'accepted') continue; const n = (/^(\w+)\s*\(/.exec(x.line) || [])[1]; if (n) (contract[n] = contract[n] || []).push(x.line); } } catch (_) {}
  const asked = rs.filter((r) => r.state === 'gap-asked' || r.state === 'gap-answered');
  const open = (() => { const last = [...asked].reverse()[0]; return last && last.state === 'gap-asked' ? last.gap : null; })();
  return { run: id, phase, order, pieces, contract, events: rs.map((r) => ({ t: r.ts, state: r.state, gap: r.gap || null, note: String(r.note || '').slice(0, 300), model: r.model || null })), asking: open, done: ['emerge-passed', 'examples-passed', 'examples-failed', 'emerge-held', 'error', 'landed'].includes((rs[rs.length - 1] || {}).state) };
}
function cosCli(line) {
  return new Promise((ok) => { const b = JSON.stringify({ line, by: 'person' }); const q = http.request({ host: '127.0.0.1', port: COS, path: '/api/cos/cli', method: 'POST', timeout: 60000, headers: { 'content-type': 'application/json', 'content-length': Buffer.byteLength(b) } }, (r) => { let t = ''; r.on('data', (c) => t += c); r.on('end', () => { try { ok(JSON.parse(t)); } catch (_) { ok({ ok: false, error: t.slice(0, 300) }); } }); }); q.on('error', (e) => ok({ ok: false, error: 'COS is not answering: ' + e.message })); q.end(b); });
}
http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  if (u.pathname === '/data/runs') return json(res, 200, { ok: true, runs: runs().slice(0, 60) });
  if (u.pathname === '/data/run') { const r = run(String(u.searchParams.get('id') || '')); return r ? json(res, 200, { ok: true, ...r }) : json(res, 404, { ok: false, error: 'no such run' }); }
  if (u.pathname === '/cli' && req.method === 'POST') { let b = ''; req.on('data', (c) => b += c); return req.on('end', async () => { let line = ''; try { line = String(JSON.parse(b).line || ''); } catch (_) {} json(res, 200, await cosCli(line)); }); }
  if (u.pathname === '/' || u.pathname === '/index.html') { res.writeHead(200, { 'content-type': 'text/html', 'cache-control': 'no-store' }); return fs.createReadStream(path.join(__dirname, 'index.html')).pipe(res); }
  res.writeHead(404); res.end();
}).listen(PORT, '127.0.0.1', () => console.log(`run canvas preview on http://127.0.0.1:${PORT}/ (data from ${BUILD})`));
