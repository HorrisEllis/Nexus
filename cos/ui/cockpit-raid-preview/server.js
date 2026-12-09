'use strict';
// cos/ui/cockpit-raid-preview/server.js — a PREVIEW (his rule: a preview on live data before any UI is built) of RQ9, the cockpit over RAID.
// James, 2026-11-29: "Like I need a cockpit to control and command the agents. Track and manage them. To them what to build. Like through raid."
// Reads only: RAID's requests and queue (Cortex /api/raid/inputs, /api/raid/queue), COS's pipeline runs and systems, the bridge's jobs (which
// agent or model is on which piece), and each running phase's gap files (its steps). Nothing is sent: commands are shown, not sent.
//   node cos/ui/cockpit-raid-preview/server.js [--port 47150]
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..', '..'), PORT = Number((process.argv.indexOf('--port') > -1 && process.argv[process.argv.indexOf('--port') + 1]) || 47150);
const get = (port, p, ms = 20000) => new Promise((ok) => { const q = http.get({ host: '127.0.0.1', port, path: p, timeout: ms }, (r) => { let t = ''; r.on('data', (c) => t += c); r.on('end', () => { try { ok(JSON.parse(t)); } catch (_) { ok(null); } }); }); q.on('error', () => ok(null)); q.on('timeout', () => { q.destroy(); ok(null); }); });
function gatesOf(phase) {
  const T = path.join(ROOT, 'raid', 'data', 'build', 'tasks'); let dir = null;
  try { for (const r of fs.readdirSync(T)) { let es = []; try { es = fs.readdirSync(path.join(T, r)); } catch (_) { continue; } const d = es.find((x) => x.endsWith('.' + phase)); if (d) { dir = path.join(T, r, d); break; } } } catch (_) {}
  if (!dir) return [];
  return fs.readdirSync(dir).filter((x) => x.endsWith('.gap')).map((x) => { const t = fs.readFileSync(path.join(dir, x), 'utf8');
    return { name: x.replace(/^.*#/, '').replace(/\.gap$/, ''), status: ((/^\s*status:\s*([\w-]+)/m.exec(t) || [])[1]) || 'open', blocks: ((/^\s*blocks:\s*([\w$]+)/m.exec(t) || [])[1]) || null, tries: (t.match(/^\s*said:/gm) || []).length, at: fs.statSync(path.join(dir, x)).mtimeMs }; });
}
http.createServer(async (req, res) => {
  const send = (type, body) => { res.writeHead(200, { 'content-type': type, 'cache-control': 'no-store' }); res.end(body); };
  const u = new URL(req.url, 'http://x');
  if (u.pathname === '/data') {
    const [inputs, queue, runs, jobs, systems] = await Promise.all([get(3748, '/api/raid/inputs'), get(3748, '/api/raid/queue'), get(7799, '/api/cos/automation/pipeline-runs?limit=30', 40000), get(3749, '/api/jobs'), get(7799, '/api/cos/systems')]);
    return send('application/json', JSON.stringify({ at: Date.now(),
      inputs: ((inputs && inputs.inputs) || []).map((x) => ({ id: x.id, text: x.text, from: x.from, by: x.by, at: x.at, agent: x.decision && x.decision.agent, why: x.decision && x.decision.reason })),
      queue: ((queue && queue.contracts) || []).map((c) => ({ id: c.uuid, status: c.status, intention: c.intention, source: c.source, system: c.system })),
      runs: ((runs && runs.runs) || []).map((r) => ({ id: r.id, name: r.pipelineName, status: r.status, at: r.startedAt, end: r.finishedAt, phase: r.vars && r.vars.phase, map: r.vars && r.vars.map })),
      jobs: ((jobs && jobs.jobs) || []).filter((j) => j.status === 'running' || j.status === 'queued').map((j) => ({ status: j.status, model: j.model, gap: j.meta && (j.meta.gap || j.meta.fn), phase: j.meta && j.meta.phase, intent: j.intent, at: j.startedAt || j.queuedAt })),
      failed: ((jobs && jobs.jobs) || []).filter((j) => j.status === 'failed').length,
      engines: ((systems && systems.systems) || []).filter((s) => /^model-/.test(s.name) || s.name === 'inference' || s.name === 'ollama-bridge').map((s) => ({ name: s.name, state: s.state, port: s.port })) }));
  }
  if (u.pathname === '/gates') return send('application/json', JSON.stringify({ gates: gatesOf(String(u.searchParams.get('phase') || '')) }));
  if (u.pathname.startsWith('/core/')) { const f = path.join(ROOT, 'cos', 'ui', 'core', path.basename(u.pathname)); if (fs.existsSync(f)) return send(f.endsWith('.css') ? 'text/css' : 'application/javascript', fs.readFileSync(f)); }
  send('text/html; charset=utf-8', fs.readFileSync(path.join(__dirname, 'index.html')));
}).listen(PORT, '127.0.0.1', () => console.log(`cockpit preview on http://127.0.0.1:${PORT}/`));
