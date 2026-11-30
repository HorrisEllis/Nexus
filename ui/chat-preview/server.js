'use strict';
// cos/ui/chat-preview/server.js — a PREVIEW of RQ9 revised: a chat with the system, through RAID. James, 2026-11-29: "No. Like I need a chat console.
// Exactly like this one. Not overwhelm. A way to talk to the system." Reads RAID's requests (his and others'); a message he sends goes to RAID
// as his (POST /api/raid/input, by person, from chat): that is real, it is his request.
// 2026-11-29 (later) — James: "i need the chat more than anything to talk to copilot and nexus. its worthless to me right now" · "worst case if it
// really doesn't know it can use lifeline". Each message is still RAID's request; then Co-pilot answers it (POST /api/prompt): a local model
// first (backend ollama, the model server), the lifeline (backend guardian) when the local one gives nothing. Every turn, his words and the
// answer, is kept on disk (data/chat/turns.jsonl; persistence, his law) and the recent turns go with the next question, so it remembers.
//   node cos/ui/chat-preview/server.js [--port 47160]
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..', '..'), PORT = Number((process.argv.indexOf('--port') > -1 && process.argv[process.argv.indexOf('--port') + 1]) || 47160);
const TURNS = path.join(ROOT, 'data', 'chat', 'turns.jsonl');
const ask = (port, method, p, body, ms, who) => new Promise((ok) => { const b = body ? JSON.stringify(body) : null;
  const q = http.request({ host: '127.0.0.1', port, path: p, method, timeout: ms, headers: b ? { 'content-type': 'application/json', 'content-length': Buffer.byteLength(b) } : {} }, (r) => { let t = ''; r.on('data', (c) => t += c); r.on('end', () => { try { ok(JSON.parse(t)); } catch (_) { ok({ ok: false, error: t.slice(0, 200) }); } }); });
  q.on('error', (e) => ok({ ok: false, error: `${who} is not answering: ${e.message}` })); q.on('timeout', () => { q.destroy(); ok({ ok: false, error: `${who} took too long` }); }); if (b) q.write(b); q.end(); });
const call = (method, p, body) => ask(3748, method, p, body, 30000, 'RAID');
const turns = () => { try { return fs.readFileSync(TURNS, 'utf8').split('\n').filter(Boolean).map((l) => { try { return JSON.parse(l); } catch (_) { return null; } }).filter(Boolean); } catch (_) { return []; } };
const keep = (t) => { try { fs.mkdirSync(path.dirname(TURNS), { recursive: true }); fs.appendFileSync(TURNS, JSON.stringify(t) + '\n'); } catch (_) {} };
async function reply(text) {
  // 2026-11-29 — James: "i also want to talk to chatgpt, claude, or any of the guardian agents." A message that starts with @<agent> goes to that
  // Guardian agent (the lifeline, by name); @local to the local model only; otherwise local first, then the lifeline.
  const at = /^@([a-z0-9_-]+)\s+/i.exec(text); const agent = at ? at[1].toLowerCase() : null; if (at) text = text.slice(at[0].length);
  const plan = agent === 'local' ? [['ollama', null]] : agent ? [['guardian', agent]] : [['ollama', null], ['guardian', null]];
  const past = turns().slice(-6).map((t) => `James: ${t.text}\nNexus: ${String(t.reply || '').slice(0, 600)}`).join('\n\n');
  const prompt = `You are Nexus, answering James Brooks in his chat with the system (COS, RAID, Co-pilot, Idearium, Emerge and the other systems are Nexus's). Answer plainly and briefly; say what you do not know.\n\n${past ? 'The conversation so far:\n' + past + '\n\n' : ''}James: ${text}\nNexus:`;
  let last = null;
  for (const [backend, who] of plan) {
    // Co-pilot by name, never a port (lib/nexus-client.js finds it and wakes it through COS when it sleeps)
    const r = await require(path.join(ROOT, 'lib', 'nexus-client.js')).post('copilot', '/api/prompt', { prompt, backend, ...(who ? { agent: who } : {}), sessionId: 'cos-chat', timeoutMs: 200000 }, { timeout: backend === 'ollama' ? 240000 : 300000 }).catch((e) => ({ ok: false, error: 'Co-pilot: ' + e.message }));
    if (r && r.ok !== false && String(r.text || '').trim()) return { text: String(r.text).trim(), by: r.provider_used || who || backend, backend };
    last = r;
  }
  return { text: '', by: null, error: (last && last.error) || 'no answer' };
}
http.createServer(async (req, res) => {
  const send = (type, body) => { res.writeHead(200, { 'content-type': type, 'cache-control': 'no-store' }); res.end(body); };
  if (req.url === '/history') { const r = await call('GET', '/api/raid/inputs'); const byId = new Map(turns().map((t) => [t.id, t]));
    return send('application/json', JSON.stringify({ inputs: ((r && r.inputs) || []).filter((x) => x.by === 'person').map((x) => byId.has(x.id) ? { ...x, reply: byId.get(x.id).reply, replyBy: byId.get(x.id).by } : x) })); }
  if (req.url === '/say' && req.method === 'POST') { let t = ''; for await (const c of req) t += c; let text = ''; try { text = String(JSON.parse(t).text || '').trim(); } catch (_) {}
    if (!text) return send('application/json', JSON.stringify({ ok: false, error: 'nothing to send' }));
    const r = await call('POST', '/api/raid/input', { text, by: 'person', from: 'chat' }); const x = (r && (r.input || r)) || {};
    const a = await reply(text); keep({ id: x.id || null, at: Date.now(), text, reply: a.text, by: a.by, error: a.error || null });
    return send('application/json', JSON.stringify({ ...r, reply: a.text, replyBy: a.by, replyError: a.error || null })); }
  if (req.url.startsWith('/core/')) { const f = path.join(ROOT, 'cos', 'ui', 'core', path.basename(req.url)); if (fs.existsSync(f)) return send(f.endsWith('.css') ? 'text/css' : 'application/javascript', fs.readFileSync(f)); }
  send('text/html; charset=utf-8', fs.readFileSync(path.join(__dirname, 'index.html')));
}).listen(PORT, '127.0.0.1', () => console.log(`chat preview on http://127.0.0.1:${PORT}/`));
