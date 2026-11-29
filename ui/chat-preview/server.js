'use strict';
// cos/ui/chat-preview/server.js — a PREVIEW of RQ9 revised: a chat with the system, through RAID. James, 2026-11-29: "No. Like I need a chat console.
// Exactly like this one. Not overwhelm. A way to talk to the system." Reads RAID's requests (his and others'); a message he sends goes to RAID
// as his (POST /api/raid/input, by person, from chat): that is real, it is his request.
//   node cos/ui/chat-preview/server.js [--port 47160]
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..', '..'), PORT = Number((process.argv.indexOf('--port') > -1 && process.argv[process.argv.indexOf('--port') + 1]) || 47160);
const call = (method, p, body) => new Promise((ok) => { const b = body ? JSON.stringify(body) : null;
  const q = http.request({ host: '127.0.0.1', port: 3748, path: p, method, timeout: 30000, headers: b ? { 'content-type': 'application/json', 'content-length': Buffer.byteLength(b) } : {} }, (r) => { let t = ''; r.on('data', (c) => t += c); r.on('end', () => { try { ok(JSON.parse(t)); } catch (_) { ok({ ok: false, error: t.slice(0, 200) }); } }); });
  q.on('error', (e) => ok({ ok: false, error: 'RAID is not answering: ' + e.message })); q.on('timeout', () => { q.destroy(); ok({ ok: false, error: 'RAID took too long' }); }); if (b) q.write(b); q.end(); });
http.createServer(async (req, res) => {
  const send = (type, body) => { res.writeHead(200, { 'content-type': type, 'cache-control': 'no-store' }); res.end(body); };
  if (req.url === '/history') { const r = await call('GET', '/api/raid/inputs'); return send('application/json', JSON.stringify({ inputs: ((r && r.inputs) || []).filter((x) => x.by === 'person') })); }
  if (req.url === '/say' && req.method === 'POST') { let t = ''; for await (const c of req) t += c; let text = ''; try { text = String(JSON.parse(t).text || '').trim(); } catch (_) {}
    if (!text) return send('application/json', JSON.stringify({ ok: false, error: 'nothing to send' }));
    return send('application/json', JSON.stringify(await call('POST', '/api/raid/input', { text, by: 'person', from: 'chat' }))); }
  if (req.url.startsWith('/core/')) { const f = path.join(ROOT, 'cos', 'ui', 'core', path.basename(req.url)); if (fs.existsSync(f)) return send(f.endsWith('.css') ? 'text/css' : 'application/javascript', fs.readFileSync(f)); }
  send('text/html; charset=utf-8', fs.readFileSync(path.join(__dirname, 'index.html')));
}).listen(PORT, '127.0.0.1', () => console.log(`chat preview on http://127.0.0.1:${PORT}/`));
