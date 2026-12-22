'use strict';
// cos/ui/chat-preview/server.js — a PREVIEW of RQ9 revised: a chat with the system, through RAID. James, 2026-11-29: "No. Like I need a chat console.
// Exactly like this one. Not overwhelm. A way to talk to the system." Reads RAID's requests (his and others'); a message he sends goes to RAID
// as his (POST /api/raid/input, by person, from chat): that is real, it is his request.
// 2026-11-29 (later) — James: "i need the chat more than anything to talk to copilot and nexus" · "worst case if it really doesn't know it can
// use lifeline" · "why not / instead? also what about a little menu like you have? or i could be like, i want to talk to alexander, or start a
// conversation with chatgpt(alexander i call it.) maybe we can establish names for them? but i want to just talk to nexus like i can talk to you
// or chatgpt. just back and fourth. persisent. can use all of the nexus cli commands, agent tools, clearglass. pipeline. idearium with the repo tools?"
// Who answers: Nexus by default (Co-pilot with every registered agent tool: the CLI rows, Clear Glass, the pipeline, Idearium's repo tools;
// local model first, the lifeline if it gives nothing), or a Guardian agent by name. "/name" or "@name" for one message; "talk to <name>" or
// "start a conversation with <name>" keeps it until "talk to nexus". Names are his (data/chat/names.json: alexander → chatgpt to begin).
// Every turn is kept (data/chat/turns.jsonl) and the recent ones go with the next question.
//   node cos/ui/chat-preview/server.js [--port 47160]
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const ROOT = path.resolve(__dirname, '..', '..'), PORT = Number((process.argv.indexOf('--port') > -1 && process.argv[process.argv.indexOf('--port') + 1]) || 47160);
// AC18 0.60.861 — NEXUS_CHAT_DATA: a test gives its own folder, so it never writes his chat's state, names or turns
const D = process.env.NEXUS_CHAT_DATA || path.join(ROOT, 'data', 'chat'), TURNS = path.join(D, 'turns.jsonl'), NAMES = path.join(D, 'names.json'), STATE = path.join(D, 'state.json'), PERS = path.join(D, 'personalities.json');
const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (_) { return d; } };
const writeJson = (f, v) => { try { fs.mkdirSync(D, { recursive: true }); fs.writeFileSync(f, JSON.stringify(v, null, 2)); } catch (_) {} };
if (!fs.existsSync(NAMES)) writeJson(NAMES, { alexander: 'chatgpt' });
// 0.60.772 — Copilot works in compartments (L1 expanded_2026_12_07, raid/spec/2026-11-17-raid-request-lifecycle-phasemap.spec). James, 2026-12-07:
// "the compartment per request, like anything copilot uses compartments for each tool. anything for copilot from copilto uses compartments for an
// working memory". Emerge keeps them (raid/copilot/working/cli.eg): each tool's compartment (raid/copilot/compartments/tools/<tool>/: when to
// reach for it, in his words; what it did lately) and each request's (raid/copilot/data/compartments/<request>/: his words, every tool call, the
// answer). This only asks it, without blocking the chat. 0.60.771's fixed Clear Glass list and its text moved into the tools' compartments.
const working = (cmd, q, ms = 30000) => new Promise((resolve) => {
  const c = require('child_process').spawn(process.execPath, [path.join(ROOT, 'emerge', 'emerge', 'lang', 'eg.js'), 'run', 'inference/chat/working/cli.eg', cmd, JSON.stringify(q)], { cwd: ROOT, windowsHide: true });
  let out = '', err = ''; c.stdout.on('data', (d) => { out += d; }); c.stderr.on('data', (d) => { err += d; });
  const t = setTimeout(() => { try { c.kill(); } catch (_) {} }, ms);
  c.on('close', () => { clearTimeout(t); try { resolve(JSON.parse(out.trim().split('\n').pop())); } catch (_) { resolve({ ok: false, error: 'working memory: ' + (err.trim() || out.trim() || 'no answer').slice(0, 300) }); } });
  c.on('error', (e) => { clearTimeout(t); resolve({ ok: false, error: 'working memory: ' + e.message }); });
});
const AGENTS = [{ id: 'nexus', label: 'Nexus', note: 'every Nexus tool; local model, then the lifeline' }, { id: 'local', label: 'Local model', note: 'the model server only' },
  { id: 'chatgpt', label: 'ChatGPT', note: 'through Guardian' }, { id: 'claude', label: 'Claude', note: 'through Guardian' }, { id: 'gemini', label: 'Gemini', note: 'through Guardian' }];
const agentOf = (word) => { const w = String(word || '').toLowerCase().replace(/[^a-z0-9_-]/g, ''); const names = readJson(NAMES, {}); if (names[w]) return names[w]; return AGENTS.some((a) => a.id === w) ? w : (w || null); };
const nameOf = (id) => { if (String(id || '').startsWith('web:')) return webLabel(id); const n = Object.entries(readJson(NAMES, {})).find(([, v]) => v === id); const a = AGENTS.find((x) => x.id === id); return (a ? a.label : id) + (n ? ' · ' + n[0][0].toUpperCase() + n[0].slice(1) : ''); };
const ask = (port, method, p, body, ms, who) => new Promise((ok) => { const b = body ? JSON.stringify(body) : null;
  const q = http.request({ host: '127.0.0.1', port, path: p, method, timeout: ms, headers: b ? { 'content-type': 'application/json', 'content-length': Buffer.byteLength(b) } : {} }, (r) => { let t = ''; r.on('data', (c) => t += c); r.on('end', () => { try { ok(JSON.parse(t)); } catch (_) { ok({ ok: false, error: t.slice(0, 200) }); } }); });
  q.on('error', (e) => ok({ ok: false, error: `${who} is not answering: ${e.message}` })); q.on('timeout', () => { q.destroy(); ok({ ok: false, error: `${who} took too long` }); }); if (b) q.write(b); q.end(); });
const call = (method, p, body) => ask(3748, method, p, body, 30000, 'RAID');
// AC18 0.60.861 — James, 2026-12-10: "adding in the copiliot settings all the provider logins, each login add to the models to can switch to under
// the chat bar" · "guardian needs to be retired". The logins are Clear Glass's (its accounts, its windows); the chat asks its routes, never its
// files (§5.15). A signed-in login is a model "web:<account>": picked under the chat bar, the message is asked in that login's own window.
// CGE5 0.60.890 — James, 2026-12-11: "like app logins. opens/runs clearglass to login to add it the model server. so we can use it for copilot" ·
// "no json! least amount of tokens. all cli based." The logins are Clear Glass Lite's; the chat reaches them through the model server (inference's
// door, /api/web/*, plain text), never Clear Glass's own port: a login is a model like any other, asked as a job. (AC18's glass() kept below, unused.)
const CG_PORT = () => Number(process.env.CLEARGL_IPC_PORT || 7702);
const glass = (method, p, body, ms = 8000) => ask(CG_PORT(), method, p, body, ms, 'Clear Glass');
const DOOR = () => Number(process.env.INFERENCE_PORT || 3749);
// 2026-12-17 — the 3b through the drawbridge, no port (his: "wire it into copilot.anonymousservers.info"; the :3749 door is retired, inference
// is a core now). ask/job hooks on inference/cli/cli.eg, run by Emerge, exactly as the model server answers them. home = his user folder, so
// the model store under C:/Users/<him> is found; nothing hardcoded.
const EG_CORE = path.join(ROOT, 'emerge', 'emerge', 'lang', 'eg.js');
const coreRun = (hook, q, ms = 40000) => new Promise((resolve) => {
  const c = require('child_process').spawn(process.execPath, [EG_CORE, 'run', 'inference/cli/cli.eg', hook, JSON.stringify(q)], { cwd: ROOT });
  let out = ''; c.stdout.on('data', (d) => { out += d; });
  const t = setTimeout(() => { try { c.kill(); } catch (_) {} }, ms);
  c.on('close', () => { clearTimeout(t); try { resolve(JSON.parse(out.trim().split('\n').pop())); } catch (_) { resolve(null); } });
  c.on('error', () => { clearTimeout(t); resolve(null); });
});
async function coreAsk(model, prompt) {
  const home = os.homedir().replace(/\\/g, '/');
  const a = await coreRun('ask', { home, ask: { prompt, model, owner: 'copilot.chat', max_tokens: 800, intent: 'ask' } });
  const id = a && a.ok && a.value && a.value.id;
  if (!id) return { ok: false, why: (a && a.why) || 'the model server did not take the job' };
  for (let i = 0; i < 240; i++) { await new Promise((r) => setTimeout(r, 1500));
    const g = await coreRun('job', { home, id }); const x = g && g.ok && g.value;
    if (x && x.status === 'complete') return { ok: true, text: String(x.result || '').trim(), model: x.model };
    if (x && /error|failed|cancel/i.test(String(x.status))) return { ok: false, why: x.error || x.status }; }
  return { ok: false, why: `job ${id} still running (the model server keeps it; it is not lost)` };
}
const webText = (method, p, ms = 30000) => new Promise((ok) => { const q = http.request({ host: '127.0.0.1', port: DOOR(), path: p, method, timeout: ms }, (r) => { let t = ''; r.on('data', (c) => t += c); r.on('end', () => ok({ status: r.statusCode, text: t })); });
  q.on('error', (e) => ok({ status: 0, text: `the model server is not answering: ${e.message}` })); q.on('timeout', () => { q.destroy(); ok({ status: 0, text: 'the model server took too long' }); }); q.end(); });
const PROVIDERS = [['claude', 'Claude'], ['chatgpt', 'ChatGPT'], ['gemini', 'Gemini'], ['perplexity', 'Perplexity']];
const provName = (p) => (PROVIDERS.find(([k]) => k === p) || [p, p])[1];
// one line each: web:<id> <provider> <label…>
const webLines = (t) => String(t || '').split('\n').map((l) => l.match(/^(web:\S+) (\S+) (.*)$/)).filter(Boolean).map(([, id, provider, name]) => ({ id, provider, accountId: id.slice(4), name }));
const asModel = (x) => ({ id: x.id, label: `${provName(x.provider)} · ${x.name}`, provider: x.provider, accountId: x.accountId });
let WEB = { at: 0, list: [] };
async function webModels(ms = 2500) { const r = await webText('GET', '/api/web/models', ms); if (r.status === 200) WEB = { at: Date.now(), list: webLines(r.text).map(asModel) }; return WEB.list; }
async function webLogins() { const r = await webText('GET', '/api/web/models', 5000); if (r.status !== 200) return { ok: false, error: r.text };
  const list = webLines(r.text); WEB = { at: Date.now(), list: list.map(asModel) };
  return { ok: true, logins: PROVIDERS.map(([provider, name]) => ({ provider, name, askable: true, accounts: list.filter((m) => m.provider === provider).map((m) => ({ id: m.accountId, label: m.name, signedIn: true })) })) }; }
async function webOp(op, b) { const e = encodeURIComponent;
  const p = op === 'login' ? `/api/web/login?p=${e(b.provider || '')}${b.accountId ? '&a=' + e(b.accountId) : ''}` : op === 'logout' ? `/api/web/logout?m=web:${e(b.accountId || '')}` : `/api/web/rename?m=web:${e(b.accountId || '')}&l=${e(b.label || '')}`;
  const r = await webText('POST', p); return r.status === 200 ? { ok: true, said: r.text } : { ok: false, error: r.text }; }
// a web ask is a job on the model server like any other: queued, Lite woken through COS if asleep, answered by the login's page
async function webAsk(model, prompt) {
  const j = await ask(DOOR(), 'POST', '/api/jobs', { prompt, model, componentId: 'copilot-chat' }, 15000, 'the model server');
  if (!j || !j.jobId) return { ok: false, why: (j && j.error) || 'the model server did not take the job' };
  for (let i = 0; i < 400; i++) { await new Promise((r) => setTimeout(r, 1000));
    const g = await ask(DOOR(), 'GET', '/api/jobs/' + j.jobId, null, 5000, 'the model server'); const x = g && g.job;
    if (x && x.status === 'complete') return { ok: true, text: x.result };
    if (x && x.status === 'failed') return { ok: false, why: x.error }; }
  return { ok: false, why: `job ${j.jobId} still running after 400 s (the model server keeps it; it is not lost)` }; }
const webLabel = (id) => { const m = WEB.list.find((x) => x.id === id); return m ? m.label : String(id).replace(/^web:/, 'login '); };
// 2026-12-09 — each chat its own compartment (L1 expanded_2026_12_09_each_chat_its_own_compartment). James: "Each chat in its own compartment.
// The chat list is built from those compartments, and delete acts on one of them." · "options for both. archive or delete." · "also uploads go
// to the respective chats compartment." The turns were one file (data/chat/turns.jsonl, JSON, in the root data/ folder); now each chat is
// raid/copilot/data/compartments/<chat>/ (compartment.eg, <chat>.ledger.eg, uploads/), kept by Emerge (raid/copilot/working/chat.eg). This
// only asks it. The old file is carried into "Earlier chat" once and left untouched (§0.3). The chat a request is about rides with it.
const { AsyncLocalStorage } = require('async_hooks'); const CHAT = new AsyncLocalStorage();
const WORKING = 'inference/chat/working/cli.eg';
// his words go as JSON with every character past ASCII escaped (\uXXXX): the command line carries only ASCII whole on every platform
const asciiJson = (q) => JSON.stringify(q).replace(/[^\x00-\x7e]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
// a test's own folder (NEXUS_CHAT_DATA) holds its chats too, so a test never writes his chats' compartments
const CHAT_ROOT = process.env.NEXUS_CHAT_DATA ? { root: process.env.NEXUS_CHAT_DATA.split(path.sep).join('/') } : {};
const egChat = (cmd, q) => { const r = require('child_process').spawnSync(process.execPath, [path.join(ROOT, 'emerge', 'emerge', 'lang', 'eg.js'), 'run', WORKING, cmd, asciiJson({ ...q, ...CHAT_ROOT })], { cwd: ROOT, encoding: 'utf8', timeout: 30000, windowsHide: true, maxBuffer: 1 << 26 });
  const line = String(r.stdout || '').trim().split('\n').pop(); try { return JSON.parse(line); } catch (_) { return { ok: false, error: String(r.stderr || r.error || 'no answer').trim().slice(0, 400) }; } };
const chats = () => { const r = egChat('chats', { carry: path.relative(ROOT, TURNS).split(path.sep).join('/') }); return (r && r.chats) || []; };
// the chat a request is about: the one the page names, else the newest open one, else a new one
const chatOf = (id) => { const all = chats(); if (id && all.some((c) => c.id === id)) return id; const open = all.find((c) => c.state === 'open'); if (open) return open.id;
  const n = egChat('chat-new', {}); return n && n.chat ? n.chat.id : null; };
// the chat is found only when a turn is read or kept (never before the tunnel's sign-in is checked)
const cur = () => { const s = CHAT.getStore(); if (!s) return null; if (!s.id) s.id = chatOf(s.want); return s.id; };
const turns = () => { const s = CHAT.getStore(); if (!s || !cur()) return []; if (!s.turns) { const r = egChat('chat-turns', { id: s.id }); s.turns = (r && r.turns) || []; } return s.turns; };
const keep = (t) => { const s = CHAT.getStore(); if (!s || !cur()) return; const r = egChat('chat-turn', { id: s.id, turn: t }); if (!r || !r.ok) console.error('[chat] a turn was not kept in ' + s.id + ': ' + ((r && r.error) || 'no answer')); s.turns = null; };
// who this message is for, and the text left: "/alexander hi", "@claude hi", "talk to alexander", "start a conversation with chatgpt"
function route(text) { const state = readJson(STATE, { agent: 'nexus' });
  // nicknames, said plainly (his: "i want to be able to tell copilot the nickname"): "call chatgpt alexander", "alexander is chatgpt"
  let n = /^(?:call|name)\s+([a-z0-9_-]+)\s+([a-z0-9_-]+)[\s.!]*$/i.exec(text) || null; let pair = n ? [n[2], n[1]] : null;
  if (!pair) { n = /^([a-z0-9_-]+)\s+is\s+(chatgpt|claude|gemini|local|nexus|[a-z0-9_-]+)[\s.!]*$/i.exec(text); if (n && AGENTS.some((a) => a.id === n[2].toLowerCase())) pair = [n[1], n[2]]; }
  if (pair) { const names = readJson(NAMES, {}); const id = agentOf(pair[1]) || pair[1].toLowerCase(); names[pair[0].toLowerCase()] = id; writeJson(NAMES, names); return { agent: state.agent || 'nexus', text: '', named: { name: pair[0], id } }; }
  let m = /^[/@]([a-z0-9_-]+)\s*/i.exec(text); if (m) return { agent: agentOf(m[1]) || 'nexus', text: text.slice(m[0].length), once: true };
  m = /^(?:i want to )?(?:talk to|talk with|switch to|start a conversation with|chat with)\s+([a-z0-9_-]+)[\s.,!]*(.*)$/i.exec(text);
  if (m) { const agent = agentOf(m[1]) || 'nexus'; writeJson(STATE, { agent }); return { agent, text: m[2] || '', switched: true }; }
  return { agent: state.agent || 'nexus', text }; }
// 2026-11-29 — James: "build it. stop mapping and build the chat. its the most important part. i want to be like do you remember yester day when?
// also copilot is agnostic. so any agent or model can occupy it. and the drop down for the model like yours. make it so i can actually use nexus."
// The models: the model server's own list, from its own door (GET /api/tags), never a list kept here.
let MODELS = { at: 0, list: [] };
async function models() { if (Date.now() - MODELS.at < 60000 && MODELS.list.length) return MODELS.list;
  // 2026-12-13, his: "can you get the model server connected to the model menu?" Asked at the model server's own door, as every message and login
  // here already is. COS's hook ran inference/cli.eg in the older Emerge, which could not load it, so it answered nothing (native since)
  const r = await webText('GET', '/api/tags', 8000); let said = null; try { said = JSON.parse(r.text); } catch (_) {}
  const list = ((said && said.models) || []).map((m) => m.name).filter(Boolean); if (list.length) MODELS = { at: Date.now(), list }; return MODELS.list; }
const shortModel = (m) => String(m || '').replace(/^.*\//, '').replace(/-abliterated?/g, '').replace(/-instruct/i, '').replace(/-i1-gguf:q4_k_m/i, '');
// memory: the turns most like what he asks, with their dates; "yesterday", "today", "last week" narrow by date
const STOP = new Set('the a an and or but to of in on at for is are was were be it that this with i you we me my your do did does when what how why can could would should about remember yesterday today'.split(' '));
function recall(text) { const all = turns(); if (!all.length) return '';
  const words = String(text).toLowerCase().match(/[a-z0-9]{3,}/g) || [], keys = [...new Set(words.filter((w) => !STOP.has(w)))];
  const day = 864e5, now = Date.now(); let from = 0, to = now;
  if (/yesterday/i.test(text)) { const d = new Date(); d.setHours(0, 0, 0, 0); from = d.getTime() - day; to = d.getTime(); }
  else if (/today/i.test(text)) { const d = new Date(); d.setHours(0, 0, 0, 0); from = d.getTime(); }
  else if (/last week/i.test(text)) from = now - 7 * day;
  const scored = all.filter((t) => t.at >= from && t.at <= to).map((t) => { const s = (String(t.text) + ' ' + String(t.reply || '')).toLowerCase(); return { t, n: keys.reduce((a, k) => a + (s.includes(k) ? 1 : 0), 0) }; })
    .filter((x) => x.n > 0 || (from && !keys.length)).sort((a, b) => b.n - a.n || b.t.at - a.t.at).slice(0, 5);
  // 2026-11-30 — his: "we can have it use a new chat each input. injecting context upstream, for the next request." What he said, never what a
  // model answered (a model's old answer is not a fact): the context for this request is his words and what RAID reads fresh
  return scored.map(({ t }) => `[${new Date(t.at).toLocaleString()}] James: ${String(t.text).slice(0, 300)}`).join('\n'); }
// 2026-12-02 — the front door (WARP 2's translate, emerge/emerge/field/translate.eg, W4; served on RAID's drawbridge, W5). James: "i want copilot to be able to recognize the
// structure or identify the intent thats the point of the field and signal to noise" · "no chat histrory is lost and is queryable". Found in
// this chat's own turns: "warp" was answered "I'm not aware of any warp system", "what have we talked about?" with a status report. Before any
// model, every message is placed in the field of what Nexus already has (his past turns, the phase maps, the specs, the atlases): what is
// inside is the signal the model answers from; a recall is answered from his own turns; what is uncertain is one question, never a guess.
// It is RAID's: the chat asks RAID's drawbridge (POST /api/raid/field/translate, his "the drawbridge right?"), giving its own turns as items
// (the chat's data stays the chat's); RAID adds what Nexus already has (the phase maps, the specs, the atlases) and WARP 2 decides.
async function frontDoor(text) {
  const mine = turns().filter((t) => String(t.text || '').trim()).map((t) => ({ id: 'turn-' + t.at, kind: 'turn', title: '', text: String(t.text), at: t.at }));
  const r = await ask(3748, 'POST', '/api/raid/field/translate', { text, items: mine.slice(-1500) }, 60000, 'RAID');
  return r && r.ok ? r : { error: (r && r.error) || 'RAID gave no reading' };
}
async function reply(agent, text, inputId) {
  // 0.60.771 — a message naming a website (a URL or a domain) goes past the front door to the model and its browser: a site is not something
  // Nexus has to recognise first (his "just: open website.com")
  const names_a_site = /https?:\/\/|\b[a-z0-9-]+\.(com|org|net|io|ai|dev|co|app|info|me|us|uk|gov|edu)\b/i.test(text);
  if ((agent === 'nexus' || agent === 'local') && !names_a_site) {
    const fd = await frontDoor(text);
    if (fd && !fd.error) {
      const by = 'Nexus · the front door (WARP 2)';
      if (fd.intent === 'recall' && fd.signal.length) return { text: 'What you said, newest first:\n' + fd.signal.map((x) => `• ${new Date(x.at).toLocaleString()} — ${String(x.text).slice(0, 200)}`).join('\n'), by };
      const g = (fd.gaps || [])[0];
      if (g && (g.kind === 'ambiguous' || (g.kind === 'unknown' && (fd.intent === 'explain' || fd.intent === 'ask')))) return { text: g.question, by };
      // 2026-12-02 — James: "i want fluid though not stiff or direct" (M2, docs/2026-12-02-milestones.spec; thread T21). When RAID reads a request
      // to act, the reply says back what was understood, in the model's own words: the end state, what Nexus already has, the first open question
      // (a gap, never guessed), and whether to build it. No fixed phrase starts a build; the offer is kept on disk for his next turn (step 2).
      if (fd.intent === 'act') {
        const open = (fd.gaps || []).map((x) => x.question).filter(Boolean);
        const st = readJson(STATE, {}); st.offer = { text, inputId, at: Date.now(), gaps: open, keywords: fd.keywords || [] }; writeJson(STATE, st);
        text = `${text}

RAID read this as a request to act (keywords: ${(fd.keywords || []).join(', ') || 'none'}). Answer as a person would, not a form: say back in a sentence or two what you understood he wants to end up with; ` +
          (open.length ? `then ask him only this, plainly: "${open[0]}"` : 'then ask whether he wants Nexus to build it now') + '. Do not claim anything has started.';
      }
      if (fd.signal.length) text = `${text}\n\nWhat Nexus already has on this (answer from it; if it does not cover the question, say so plainly):\n` +
        fd.signal.filter((x) => x.kind !== 'turn').slice(0, 5).map((x) => `- ${x.kind} ${x.title} (${x.id}): ${String(x.text).slice(0, 300)}`).join('\n');
    }
  }
  // 2026-11-30, seen three times: the 3b copied its own earlier replies (made-up "maintenance", "not responding") over the facts RAID read
  // fresh. His answer: "we can have it use a new chat each input. injecting context upstream, for the next request." Each input is a new chat:
  // no model reply is carried; the context injected is what he said lately (his words, in order) and, from RAID, what is true now
  const past = turns().slice(-6).map((t) => `James: ${t.text}`).join('\n');
  // the hat holds only inside the chat it was made in (2026-12-09: each chat its own compartment)
  const cp0 = readJson(STATE, {}).compartment, cp = cp0 && cp0.chat && cp0.chat === cur() ? cp0 : null; let inside = '';
  if (cp) { let excerpt = ''; try { if (cp.kind === 'text') excerpt = fs.readFileSync(cp.file, 'utf8').slice(0, 4000); } catch (_) {}
    inside = ` You are wearing the hat ${cp.hat}: work only inside COS compartment ${cp.name}, on its file ${path.basename(cp.file)} (${cp.kind}); nothing outside it.${excerpt ? '\n\nThe file begins:\n' + excerpt : ''}`; }
  const mem = recall(text);
  // 2026-11-29 — James: "i want to be able to change, edit, create personalities, in the settings, like fully personality profile. completely
  // unrestricted." The active profile is his own words, put first, as written (data/chat/personalities.json).
  const PS = readJson(PERS, { active: null, profiles: {} }), persona = PS.active && PS.profiles[PS.active] ? String(PS.profiles[PS.active].text || '') : '';
  const prompt = `${persona ? 'Your personality (his profile, follow it):\n' + persona + '\n\n' : ''}You are ${agent === 'nexus' ? 'Nexus' : nameOf(agent)}, answering James Brooks in his chat with Nexus (COS, RAID, Co-pilot, Idearium, Emerge, Clear Glass and the other systems are Nexus's). Answer like a person, plainly and briefly. Never pretend to know: what you have not read from Nexus is not known yet, and \"I don't know\" is not an answer. Find it, in this order: Nexus first (its tools, memory and systems), then Clear Glass, then another agent or the lifeline, then ask James; say where each fact came from.${inside}\n\n${mem ? 'What he said in earlier conversations (his words, dated; use them when he asks what you remember):\n' + mem + '\n\n' : ''}${past ? 'What James said lately, in order (his words; each message is a new chat, your earlier replies are not kept):\n' + past + '\n\n' : ''}James: ${text}\nYou:`;
  const chosen = readJson(STATE, {}).model || 'huihui_ai/llama3.2-abliterate:3b';
  if (String(agent).startsWith('web:')) {
    // 0.60.862 a2 — only his words go to a login, pasted in at once (the driver's paste): the provider's page keeps its own thread, so the
    // context built above for Nexus's own model is not sent (it ran to 4,000 characters each time)
    const r = await webAsk(agent, text);
    if (r && r.ok && String(r.text || '').trim()) return { text: String(r.text).trim(), by: webLabel(agent) };
    const raw = String((r && (r.why || r.error)) || 'the model server did not answer');
    return { text: '', by: null, error: `I couldn't get an answer from ${webLabel(agent)}: ${raw}`, raw };
  }
  // every tool's description is far more than a local model's 4096-token window (the "context exceeded" wall the builds hit): locally without
  // the tool list for now; the lifeline agents (large windows) get the tools
  const plan = agent === 'nexus' ? [['ollama', null, false], ['guardian', null, true]] : agent === 'local' ? [['ollama', null, false]] : [['guardian', agent, false]];
  let last = null;
  // the model bridge sleeps when idle (COS); wake it with COS's touch first, as the builder does (cos/build/emerge-build.js), and wait for it
  const NX = require(path.join(ROOT, 'lib', 'nexus-client.js'));
  if (plan.some(([b]) => b === 'ollama')) { await NX.post('cos', '/api/cos/systems/ollama-bridge/touch', { by: 'rule:chat' }, { timeout: 15000 }).catch(() => null);
    for (let i = 0; i < 15; i++) { if (await NX.get('ollama-bridge', '/health', { timeout: 3000, noWake: true }).then(() => true, () => false)) break; await new Promise((r) => setTimeout(r, 2000)); } }
  // 0.60.771 — James, 2026-12-07: "map clearglass into copilot completely ungated and test it" · "yes do it. i feel emerge will be to expensive."
  // The local model had no tools at all (the whole list overflows its window).
  // 0.60.772 — "copilot gets full access." · "anything copilot uses compartments for each tool. anything for copilot from copilto uses
  // compartments for an working memory". The request opens its compartment; the tools whose compartments match his words are handed to the
  // model (so any tool can be reached and the prompt still fits), with the request's working memory; they run without asking him; every call
  // and the answer are kept in the compartment. No text back: the paths below answer as before.
  // 2026-12-17 (his: "wire it into copilot.anonymousservers.info") — Local model is a clean, direct line to the 3b: straight to the drawbridge,
  // no RAID in the middle, no port. Nexus mode keeps RAID's routing below. This is the mode served at copilot.anonymousservers.info.
  if (agent === 'local') {
    const r = await coreAsk(chosen, prompt);
    if (r.ok && r.text) return { text: r.text, by: `Local · ${shortModel(r.model || chosen)}` };
    return { text: 'the model server did not answer: ' + (r.why || 'no answer'), by: 'Local' };
  }
  if (agent === 'nexus' || agent === 'local') {
    const rid = inputId || ('chat-' + Date.now());
    // 0.60.779 — James, 2026-12-07: "we can do one question at a time. then we can build the smallest minimal outcome. then we can expand it
    // from there." · "i want copilot to work that way for everything. each layer, each step, everything when its needed." begin also asks his
    // first question of his words (raid/copilot/working/plan.eg, through the model door); when it is more than one small action, each piece is
    // handed to the model one step at a time, and what the tools gave back is that step's evidence (next). One step: as before.
    const w = await working('begin', { id: rid, words: text, door: 'http://127.0.0.1:3749', model: chosen, chat: cur() }, 150000);
    if (w && w.ok && w.tools.length) {
      let cur = w.text; const by = `Nexus · ${shortModel(chosen)} · ${w.tools.join(', ')}`;
      for (let k = 0; k < 6; k++) {
        const r = await NX.post('copilot', '/api/prompt', { prompt: cur + prompt, backend: 'ollama', model: chosen, tools: { scope: w.tools, maxIterations: 6 }, sessionId: 'cos-chat', timeoutMs: 200000 }, { timeout: 300000 }).catch((e) => ({ ok: false, error: 'Co-pilot: ' + e.message }));
        const answered = !!(r && r.ok !== false && String(r.text || '').trim());
        const steps = ((r && r.toolCallLog) || []).filter((t) => !t.scopeRejected).map((t) => ({ tool: t.name, args: typeof t.arguments === 'string' ? t.arguments : JSON.stringify(t.arguments || {}), ok: !!t.ok, error: t.error || '', result: t.result || '' }));
        if (!w.step) {
          await working('end', { id: rid, steps, answer: answered ? String(r.text).trim() : String((r && r.error) || 'no answer'), ok: answered });
          if (answered) return { text: String(r.text).trim(), by };
          last = r; break;
        }
        // 0.60.781 — with door and model, each step's claim is attacked (his framework's attack questions) before it closes
        const nx = await working('next', { id: rid, steps, door: 'http://127.0.0.1:3749', model: chosen }, 150000);
        if (!nx || !nx.ok) { last = { ok: false, error: (nx && nx.error) || 'working memory: no answer' }; break; }
        if (nx.done || k === 5) {
          const said = `Done one step at a time, each step's evidence what the tools gave back, each claim attacked:\n${nx.summary}`;
          await working('end', { id: rid, steps: [], answer: said, ok: true });
          return { text: said, by: by + ' · step by step' };
        }
        cur = w.text.split('\nThis request is done one step at a time.')[0] + nx.text;
      }
    } else if (w && !w.ok) last = { ok: false, error: w.error };  }
  // 2026-11-30 — James: "the chat reliable. i want to use nexus. so far over the entire 7 months, copilot has regressed, and barely been helpful".
  // Found: every answer went through Co-pilot (/api/prompt), and Co-pilot was not running, so even the 3b never answered. Nexus and the local
  // model now ask the model server directly (POST /api/jobs, owner copilot.chat, session cos-chat: /live streams it); Co-pilot stays after it
  // 2026-11-30 — his: ".input node into the raid queue? then inference queue?" · "like input, and then gets a .output or .response in return to
  // complete the request?" RAID answers the chat's own .input: it queues it for inference and its .response completes the request
  if (inputId && plan.some(([b]) => b === 'ollama')) {
    const a = await call('POST', '/api/raid/inputs/' + encodeURIComponent(inputId) + '/answer', { prompt, model: chosen, sessionId: 'cos-chat', tools: agent === 'nexus', text });
    if (a && a.ok) { for (let i = 0; i < 200; i++) { await new Promise((r) => setTimeout(r, 1500)); const g = await call('GET', '/api/raid/inputs/' + encodeURIComponent(inputId) + '/response'), x = g && g.response;
        if (x && x.status === 'complete' && x.text) return { text: String(x.text).trim(), by: `Nexus · ${shortModel(x.model || chosen)} · through RAID` };
        if (x && x.status === 'failed') { last = { ok: false, error: 'RAID: ' + x.why }; break; } } }
    else last = { ok: false, error: 'RAID did not take it: ' + ((a && a.error) || 'no answer') };
  }
  if (plan.some(([b]) => b === 'ollama')) {   // also when RAID could not answer: the direct way is the fallback — the drawbridge, no port (2026-12-17)
    const r = await coreAsk(chosen, prompt);
    if (r.ok && r.text) return { text: r.text, by: `Nexus · ${shortModel(r.model || chosen)}` };
    last = { ok: false, error: 'the model server: ' + (r.why || 'no answer') };
  }
  for (const [backend, who, tools] of plan) {
    // Co-pilot by name, never a port (lib/nexus-client.js finds it and wakes it through COS when it sleeps); tools: every registered agent tool
    const r = await require(path.join(ROOT, 'lib', 'nexus-client.js')).post('copilot', '/api/prompt', { prompt, backend, ...(backend === 'ollama' ? { model: chosen } : {}), ...(who ? { agent: who } : {}), ...(tools ? { tools: { scope: 'all', maxIterations: 6 } } : {}), sessionId: 'cos-chat', timeoutMs: 200000 }, { timeout: 300000 }).catch((e) => ({ ok: false, error: 'Co-pilot: ' + e.message }));
    if (r && r.ok !== false && String(r.text || '').trim()) return { text: String(r.text).trim(), by: backend === 'ollama' ? `Nexus · ${shortModel(chosen)}` : nameOf(who || agent) };
    last = r;
  }
  // said like a person, the raw error kept for "what it did"
  const raw = String((last && last.error) || 'no answer');
  const plain = /bridge|ollama/i.test(raw) ? "I couldn't reach a local model just now (the model bridge didn't answer)." : /guardian|lifeline|provider/i.test(raw) ? "I couldn't reach that agent through Guardian (is its browser tab open in Clear Glass?)." : "I couldn't get an answer just now.";
  return { text: '', by: null, error: plain + ' Try again in a moment.', raw };
}
// 2026-11-29 — James: "I want the chat to have a upload button to upload into a compartment which creates a hat for the compartment, constrains
// copilot/agent to that compartment. Use commands from nexus and agent tools parse and decompose it, to understand it. The I want to be able to tell
// nexus what to do with it." · "any files, raid routes to relavant model. kinds determine the agent?" · "okay the upload is vital. do that now" ·
// "it needs to use raid and the model server." An upload: COS makes the compartment (its drawbridge, POST /api/cos/compartments); the file goes
// in it (its folder when this process may write there, else data/chat/uploads/<compartment>); a hat confines the chat to it (checked by
// lib/hat-forge.js validate(), kept as data/chat/hats/<compartment>.hat.json; registering it in Cortex waits on a route for it); RAID gets the
// request (POST /api/raid/input, by person, with the compartment and the file); the model server reads it by kind (text now; image, audio and
// video have no model on the server yet, said). From then on the chat talks inside that compartment until "leave the compartment".
const KINDS = { text: /\.(txt|md|spec|json|ya?ml|js|cjs|mjs|ts|eg|py|html|css|csv|log|xml|sh|ps1|ini|toml)$/i, image: /\.(png|jpe?g|svg|gif|webp|bmp)$/i, video: /\.(mp4|mkv|avi|mov|webm)$/i, audio: /\.(mp3|wav|flac|ogg|m4a)$/i };
const kindOf = (name, buf) => { for (const [k, re] of Object.entries(KINDS)) if (re.test(name)) return k; return buf && !buf.slice(0, 4000).includes(0) ? 'text' : 'binary'; };
// 2026-11-29 — James: "this is the most important. so i can actually build with nexus. i want to be able to upload a spec, have it decomposed and
// a dag created to make a check list of files, and conditions for the end state, and have it create a pipeline to start building it." · "no raid
// creates the compartments. using cos. like the pipeline does." A phase map (.spec) uploaded: read by Idearium's own phase tool (phase-specs.cjs
// derive: each phase, its files, what it depends on), each phase's end state read from its own proof and examples, a checklist, and a COS pipeline
// made of one build step per phase (the build pipeline's own step: build-phase.js), wired by the DAG, one at a time (memory). RAID gets the
// request with the map; the pipeline's runs make their compartments through RAID and COS, as every build does. "start building" runs it.
function endStates(text, phase) { const lines = String(text).split(/\r?\n/), i = lines.findIndex((l) => new RegExp('^\\s{2}' + phase + ':\\s*$').test(l)); if (i < 0) return [];
  const out = []; for (let j = i + 1; j < lines.length && !/^\s{0,2}\S/.test(lines[j]); j++) { const l = lines[j]; let m = /^\s+proof:\s*["']?(.+?)["']?\s*$/.exec(l); if (m) out.push(m[1]); m = /^\s+-\s+'(.+==.+)'\s*$/.exec(l); if (m && out.length < 8) out.push(m[1]); }
  return out; }
async function specFlow(name, buf) {
  const NX = require(path.join(ROOT, 'lib', 'nexus-client.js')), slug = String(name).toLowerCase().replace(/\.spec$/, '').replace(/[^a-z0-9]+/g, '-').slice(0, 50);
  // 2026-12-09 — his: "also uploads go to the respective chats compartment."
  const up = egChat('chat-uploads', { id: cur() }); if (!up || !up.ok) return { error: `the chat's compartment did not take it: ${(up && up.error) || 'no answer'}` };
  const dir = path.join(ROOT, up.dir); fs.mkdirSync(dir, { recursive: true }); const file = path.join(dir, path.basename(name)); fs.writeFileSync(file, buf);
  const rel = path.relative(ROOT, file).split(path.sep).join('/'), text = buf.toString('utf8');
  let rows; try { rows = require(path.join(ROOT, 'raid', 'pipeline', 'idearium', 'spec-engine', 'phase-specs.cjs')).derive({ map: rel, mapsDir: dir }); } catch (e) { return { error: `I couldn't read its phases: ${e.message}` }; }
  if (!rows.length) return { error: "I couldn't find any phases in it. A phase map lists its phases with their files and depends_on." };
  const ids = new Set(rows.map((r) => r.phase)), todo = rows.filter((r) => !r.done);
  const list = rows.map((r) => { const p = (r.phaseEnv && r.phaseEnv.payload) || {}; return { phase: r.phase, done: !!r.done, deps: (p.depends_on || []).filter((d) => ids.has(d)), files: p.files || [], end: endStates(text, r.phase) }; });
  const ladder = 'huihui_ai/qwen2.5-coder-abliterate:3b';   // only 3b (his, 2026-11-30)
  const tasks = list.filter((x) => !x.done).map((x) => ({ id: x.phase, label: 'Build ' + x.phase, depends_on: x.deps.filter((d) => todo.some((t) => t.phase === d)), step: { type: 'script', config: { script: 'build-phase.js', input: { map: rel, phase: x.phase, rounds: '3', ladder }, timeoutMs: 3600000 } }, retries: 0, onFail: 'stop' }));
  const made = await NX.post('cos', '/api/cos/automation/pipelines', { name: 'Build ' + path.basename(name, '.spec'), description: `His spec ${path.basename(name)}, uploaded in the chat: one build step per phase, in the order its DAG gives.`, vars: {}, settings: { parallel: 1 }, tasks }, { timeout: 30000 }).catch((e) => ({ ok: false, error: e.message }));
  const pid = made && (made.pipeline ? made.pipeline.id : made.id);
  const raid = await call('POST', '/api/raid/input', { text: `Build my spec ${path.basename(name)}: its ${tasks.length} phases in DAG order.`, by: 'person', from: 'chat', args: { map: rel, pipelineId: pid || null } });
  if (pid) writeJson(STATE, { ...readJson(STATE, {}), lastPipeline: { id: pid, name: 'Build ' + path.basename(name, '.spec') } });
  const check = list.map((x, i) => `${x.done ? '✓' : '○'} ${i + 1}. ${x.phase}${x.deps.length ? `  (after ${x.deps.join(', ')})` : ''}\n     files: ${x.files.join(', ') || 'none listed'}${x.end.length ? '\n     done when: ' + x.end.slice(0, 3).join(' · ') : ''}`).join('\n');
  return { ok: true, said: `I read ${path.basename(name)}: ${rows.length} phases, ${todo.length} still to build.\n\n${check}\n\n${pid ? `The pipeline "Build ${path.basename(name, '.spec')}" is ready on the canvas, one step per phase in that order. Say "start building" when you want it to run.` : `I couldn't make the pipeline: ${(made && made.error) || 'no answer'}.`}`, raidId: raid && (raid.input || raid).id };
}
async function upload(name, buf) {
  if (/\.spec$/i.test(name)) { const r = await specFlow(name, buf); return { ok: r.ok, said: r.said || r.error, raidId: r.raidId }; }
  // 2026-12-09 — his: "also uploads go to the respective chats compartment." The file goes in the chat's own compartment (uploads/); the chat
  // is the compartment, so COS no longer makes one per upload (the old way: POST /api/cos/compartments, superseded and kept in git, §0.3)
  const slug = String(name).toLowerCase().replace(/\.[^.]+$/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'upload';
  const chatId = cur(), up = egChat('chat-uploads', { id: chatId });
  if (!up || !up.ok) return { error: `the chat's compartment did not take it: ${(up && up.error) || 'no answer'}` };
  const comp = { id: chatId, name: chatId }; let dir = null;
  try { const d = path.join(ROOT, up.dir); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, path.basename(name)), buf); dir = d; } catch (e) { return { error: `the file could not be written into the chat's compartment: ${e.message}` }; }
  const kind = kindOf(name, buf);
  const hat = { name: ('hat_' + slug.replace(/-/g, '_')).slice(0, 49).replace(/^hat_(\d)/, 'hat_f$1'), baseAgent: 'ollama', compartment: comp.id, compartmentName: comp.name,
    responsibilities: [{ description: `Work only inside this chat's compartment ${comp.name} and its file ${path.basename(name)} (${kind}); nothing outside it.` }] };
  let valid = null; try { valid = require(path.join(ROOT, 'lib', 'hat-forge.js')).validate(hat); } catch (e) { valid = { ok: false, errors: [e.message] }; }
  writeJson(path.join(D, 'hats', comp.id + '.hat.json'), { ...hat, valid: valid && valid.ok !== false, at: Date.now() });
  const raid = await call('POST', '/api/raid/input', { text: `I uploaded ${path.basename(name)} into compartment ${comp.name}: understand it, then I'll say what to do with it.`, by: 'person', from: 'chat', args: { compartmentId: comp.id, file: path.join(dir, path.basename(name)), kind, hat: hat.name } });
  writeJson(STATE, { ...readJson(STATE, {}), compartment: { id: comp.id, name: comp.name, chat: chatId, file: path.join(dir, path.basename(name)), kind, hat: hat.name } });
  let said;
  if (kind === 'text') { const a = await reply('nexus', `I just put the file ${path.basename(name)} into compartment ${comp.name}. Read it, say plainly what it is, break it into its parts, and what it could be used for. Here it is:\n\n${buf.toString('utf8').slice(0, 6000)}`);
    said = a.text || a.error; }
  else said = `It's a ${kind} file. The model server has no model for ${kind} yet, so I can't read inside it. It's kept in the compartment for when one is added.`;
  return { ok: true, said: `Put ${path.basename(name)} into this chat's compartment (${comp.name}), with a hat that keeps me inside it. RAID has it as your request.\n\n${said}`, raidId: raid && (raid.input || raid).id, compartment: comp.name, where: dir };
}
// 2026-11-30 — James: "the cloudflared qr code in the settings, can you have that use the chat. that way i can use it from anywhere?" · "just
// make it optional" · "in the network settings". A request through the tunnel (Cloudflare marks it: cf-connecting-ip) is let in only when COS
// says no passphrase is set (Network settings, outbound.tunnel.chatPass) or the phone holds a sign-in it was given; on this machine nothing
// changes. COS keeps the passphrase (a salted hash); the chat only asks COS. Sign-ins are kept on disk (data/chat/sessions.json), 30 days.
const SESS = path.join(D, 'sessions.json'), DAY = 864e5;
let _need = { at: 0, v: false }, _fails = [];
async function signinNeeded() { if (Date.now() - _need.at < 15000) return _need.v; const r = await ask(7799, 'POST', '/api/cos/network/chat-signin', {}, 8000, 'COS'); _need = { at: Date.now(), v: !(r && r.required === false) }; return _need.v; }
const cookieOf = (req) => (/(?:^|;\s*)nxchat=([a-f0-9]{48})/.exec(req.headers.cookie || '') || [])[1] || null;
function signedIn(tok) { const s = readJson(SESS, {}); return !!(tok && s[tok] && s[tok] > Date.now()); }
const SIGNIN = (msg) => `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>Nexus</title><body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#0b0e14;color:#cfd6e4;font:15px system-ui">`
  + `<form method="post" action="/signin" style="display:grid;gap:12px;width:min(320px,86vw)"><b style="font-size:20px;color:#fff">Nexus</b>${msg ? `<span style="color:#f87171">${msg}</span>` : ''}`
  + `<input name="pass" type="password" autofocus placeholder="Your passphrase" style="padding:12px;border-radius:10px;border:1px solid #2a3142;background:#121722;color:#fff;font:inherit">`
  + `<button style="padding:12px;border-radius:10px;border:0;background:#38bdf8;color:#04121c;font:600 15px system-ui">Sign in</button></form>`;

// 2026-11-30 — James: "copilot and copilot chat should not be seperate". The chat is Co-pilot's: copilot/server.js serves it on its own port
// through handle() (no process of its own). Run directly (node copilot/chat/server.js) it still serves alone, as a fallback.
const CHAT_PATHS = new Set(['/', '/index.html', '/say', '/history', '/chats', '/live', '/agents', '/personas', '/pick', '/signin', '/logins']);
const isChat = (url) => { const p = String(url || '').split('?')[0]; return CHAT_PATHS.has(p) || p.startsWith('/chats/') || p.startsWith('/upload') || p.startsWith('/core/') || p === '/build' || p.startsWith('/build/'); };
// 2026-12-06 — James: "like just gie me the ability to use my own system. fuck anything beyond allowing me to have my system build what i want it to"
// · "im not remembering to type specific words or phrases. copilot is any person." The build is RAID's, in Emerge (raid/pipeline/run.eg, through
// raid/pipeline/cli.eg); this only starts it, reads its run file and its folder, and passes his verdict. Nothing here decides anything.
const { spawn: _spawn, spawnSync: _spawnSync } = require('child_process');
const EG = path.join(ROOT, 'emerge', 'emerge', 'lang', 'eg.js'), REQS = path.join(ROOT, 'raid', 'data', 'requests');
const egCli = (cmd, q) => { const r = _spawnSync(process.execPath, [EG, 'run', 'raid/pipeline/cli.eg', cmd, encodeURIComponent(JSON.stringify(q))], { cwd: ROOT, encoding: 'utf8', timeout: 60000, maxBuffer: 1 << 26 });
  const o = String(r.stdout || ''); const at = o.lastIndexOf('\n{'); try { return JSON.parse(at >= 0 ? o.slice(at + 1) : o); } catch (_) { return { ok: false, why: (o || r.stderr || 'no answer').slice(-400) }; } };
// 2026-12-06 — a run's status is read again only when its files change: each open canvas asks every 2 s, and each Emerge read (~0.9 s) held the
// whole server (COS marked copilot degraded, 7–30 s a page). The run's files are the truth; this only remembers the last answer for them
const _st = new Map();
// 2026-12-09 — where a run lives is said by RAID's home.eg (its chat's compartment, else raid/data/requests), asked once per name: a run never moves
const _home = new Map();
const runDir = (name) => { if (_home.has(name)) return _home.get(name); const r = egCli('home-find', { name }); const d = path.join(ROOT, (r && r.dir) || path.join('raid', 'data', 'requests', name)); if (r && r.ok) _home.set(name, d); return d; };
let _bases = { at: 0, xs: [REQS] };
const runBases = () => { if (Date.now() - _bases.at < 5000) return _bases.xs; const r = egCli('home-bases', {}); _bases = { at: Date.now(), xs: (r && r.bases ? r.bases : ['raid/data/requests']).map((b) => path.join(ROOT, b)) }; return _bases.xs; };
const allRuns = () => { const out = []; for (const b of runBases()) { let ds = []; try { ds = fs.readdirSync(b); } catch (_) {} for (const d of ds) { const f = path.join(b, d, 'run.eg'); if (fs.existsSync(f)) { _home.set(d, path.join(b, d)); out.push({ d, f }); } } } return out; };
const runStatus = (name) => { const dir = runDir(name), stamp = ['run.eg', 'request.dag', 'redteam.eg'].map((f) => { try { return fs.statSync(path.join(dir, f)).mtimeMs; } catch (_) { return 0; } }).join('/');
  const c = _st.get(name); if (c && c.stamp === stamp) return c.st; const st = egCli('run-status', { name }); _st.set(name, { stamp, st }); return st; };
const egStart = (words, name, round) => { let chat = null; try { chat = cur(); } catch (_) {} const c = _spawn(process.execPath, [EG, 'run', 'raid/pipeline/cli.eg', 'build', encodeURIComponent(JSON.stringify({ words, name, round, chat }))], { cwd: ROOT, stdio: 'ignore', windowsHide: true }); c.unref(); };   // not detached: a detached process has no console, so on Windows every curl it starts opened a window of its own (his: "curl spammed the fuck out of my screen")
// 2026-12-06 — his: "her understands the intent. design, ui, or graphics, or emergentgraphics maps to it. an intent not a button.." The intent,
// its words live in build.intent beside this file, never here
const INTENTS = [{ id: 'build', means: 'make something he can see or use: RAID analyses it, Emerge builds it step by step' }];
// his: "okay but nothing hardcoded." The words are read from raid/copilot/chat/build.intent on every message (one per line, // a comment);
// the list above is used only if that file cannot be read, and that is said in the log
const intentWords = () => { try { return fs.readFileSync(path.join(__dirname, 'build.intent'), 'utf8').split(/\r?\n/).map((l) => l.trim().toLowerCase()).filter((l) => l && !l.startsWith('//')); }
  catch (e) { console.warn('build.intent could not be read (' + e.message + '): no build intent until it can be'); return []; } };   // nothing built in: his "hardcoded has to earn its place"
const intentOf = (text) => { const t = ' ' + String(text || '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ') + ' ';
  return intentWords().some((w) => t.includes(' ' + w.replace(/[^a-z0-9 ]+/g, ' ').trim() + ' ')) ? INTENTS[0] : null; };
const WANTS_BUILT = { test: (text) => !!intentOf(text) };
const okName = (n) => /^[a-z0-9-]{3,40}$/i.test(String(n || ''));
async function buildRoute(req, res, send) {
  const u = new URL(req.url, 'http://x'), parts = u.pathname.split('/').filter(Boolean), name = parts[1], json = (v) => send('application/json', JSON.stringify(v));
  const body = async () => { let t = ''; for await (const c of req) t += c; try { return JSON.parse(t || '{}'); } catch (_) { return {}; } };
  if (parts.length === 1 && req.method === 'POST') { const b = await body(); const words = String(b.words || '').trim(); if (!words) return json({ ok: false, why: 'nothing to build' });
    const n = 'b' + Date.now().toString(36); egStart(words, n, 1); keep({ id: null, at: Date.now(), text: words, reply: `Building it: run ${n}. Each step shows as it passes.`, by: 'Nexus', build: n }); return json({ ok: true, name: n }); }
  if (parts.length === 1) { let xs = []; try { xs = allRuns().map((x) => ({ name: x.d, at: fs.statSync(x.f).mtimeMs })).sort((a, b) => b.at - a.at); } catch (_) {} return json({ ok: true, runs: xs }); }
  if (!okName(name)) return json({ ok: false, why: 'no such run' });
  const dir = runDir(name);
  // the page names a run's files by their old place, raid/data/requests/<name>/…: read where the run lives
  if (parts[2] === 'file') { const pp = String(u.searchParams.get('p') || '').replace(/\\/g, '/'), old = 'raid/data/requests/' + name + '/'; const f = pp.startsWith(old) ? path.join(dir, pp.slice(old.length)) : path.resolve(ROOT, pp); if (!f.startsWith(dir + path.sep) || !fs.existsSync(f)) return json({ ok: false, why: 'not a file of this run' });
    const ext = path.extname(f).toLowerCase(); return send(ext === '.bmp' ? 'image/bmp' : ext === '.png' ? 'image/png' : 'text/plain; charset=utf-8', fs.readFileSync(f)); }
  if (parts[2] === 'verdict' && req.method === 'POST') { const b = await body(); const v = egCli('run-verdict', { name, yes: b.yes === true, why: String(b.why || '') });
    if (b.yes !== true) { const st = runStatus(name); const base = name.replace(/-r\d+$/, ''), round = (Number((/-r(\d+)$/.exec(name) || [])[1]) || 1) + 1, n = `${base}-r${round}`;
      const why = String(b.why || '').trim(); egStart(String(st.words || '') + (why ? `\nLast time it was not acceptable: ${why}` : ''), n, round);
      keep({ id: null, at: Date.now(), text: why ? `No, try again: ${why}` : 'No, try again', reply: 'Running it again with what you said.', by: 'Nexus', build: n }); return json({ ...v, again: n }); }
    return json(v); }
  // 2026-12-06 — his: "needs a retry button why wouldn't there be?" · "with the persistent data per gate. we can revisit." The same run started
  // again: RAID's run.eg goes on from its last passed check, from what each check kept on disk; nothing done is done again
  if (parts[2] === 'retry' && req.method === 'POST') { const st = runStatus(name); if (!st || !st.words) return json({ ok: false, why: 'no such run' });
    if (!['held', 'to run again'].includes(st.state)) return json({ ok: false, why: 'it is not stuck: ' + st.state });
    egStart(String(st.words), name, Number(st.round) || 1); _st.delete(name); return json({ ok: true, name }); }
  const st = runStatus(name); return json(st);
}
// each request runs inside the chat it names (?chat=<id>); the chat itself is resolved when first needed (cur)
function handle(req, res) { let want = null; try { want = new URL(req.url, 'http://x').searchParams.get('chat'); } catch (_) {}
  return CHAT.run({ want, id: null, turns: null }, () => handleInner(req, res)); }
async function handleInner(req, res) {
  const send = (type, body) => { res.writeHead(200, { 'content-type': type, 'cache-control': 'no-store' }); res.end(body); };
  if (req.headers['cf-connecting-ip'] && await signinNeeded()) {
    if (req.url === '/signin' && req.method === 'POST') { let t = ''; for await (const c of req) t += c; const pass = new URLSearchParams(t).get('pass') || '';
      _fails = _fails.filter((x) => Date.now() - x < 600000); if (_fails.length >= 10) return send('text/html; charset=utf-8', SIGNIN('Too many tries. Wait ten minutes.'));
      const r = await ask(7799, 'POST', '/api/cos/network/chat-signin', { pass }, 8000, 'COS');
      if (!(r && r.ok)) { _fails.push(Date.now()); return send('text/html; charset=utf-8', SIGNIN('That passphrase is not right.')); }
      const tok = require('crypto').randomBytes(24).toString('hex'), s = readJson(SESS, {}); for (const k of Object.keys(s)) if (s[k] < Date.now()) delete s[k]; s[tok] = Date.now() + 30 * DAY; writeJson(SESS, s);
      res.writeHead(303, { location: '/', 'set-cookie': `nxchat=${tok}; Max-Age=${30 * 86400}; Path=/; HttpOnly; Secure; SameSite=Strict`, 'cache-control': 'no-store' }); return res.end(); }
    if (!signedIn(cookieOf(req))) return send('text/html; charset=utf-8', SIGNIN(''));
  }
  // 2026-12-09 — each chat its own compartment: the list read from the compartments; new; archive or delete (his: "options for both. archive or delete.")
  { const p = req.url.split('?')[0];
    if (p === '/chats' && req.method === 'GET') return send('application/json', JSON.stringify({ ok: true, chats: chats(), current: cur() }));
    if (p === '/chats/new' && req.method === 'POST') return send('application/json', JSON.stringify(egChat('chat-new', {})));
    const m = /^\/chats\/([A-Za-z0-9_-]+)\/(archive|restore|delete)$/.exec(p);
    if (m && req.method === 'POST') return send('application/json', JSON.stringify(egChat('chat-' + m[2], { id: m[1] })));
    // 2026-12-09 — his: "also add rename."
    const rn = /^\/chats\/([A-Za-z0-9_-]+)\/rename$/.exec(p);
    if (rn && req.method === 'POST') { let t = ''; for await (const c of req) t += c; let title = ''; try { title = String(JSON.parse(t).title || ''); } catch (_) {}
      return send('application/json', JSON.stringify(egChat('chat-rename', { id: rn[1], title }))); } }
  if (req.url === '/build' || req.url.startsWith('/build/') || req.url.startsWith('/build?')) return buildRoute(req, res, send);
  if (req.url.startsWith('/upload') && req.method === 'POST') { const name = decodeURIComponent((new URL(req.url, 'http://x').searchParams.get('name')) || 'upload.bin'); const parts = []; let n = 0;
    for await (const c of req) { n += c.length; if (n > 50 * 1024 * 1024) return send('application/json', JSON.stringify({ ok: false, error: 'over 50 MB' })); parts.push(c); }
    const r = await upload(name, Buffer.concat(parts)); keep({ id: r.raidId || null, at: Date.now(), text: `(uploaded ${name})`, reply: r.said || r.error, by: 'Nexus' });
    return send('application/json', JSON.stringify({ ok: !!r.ok, reply: r.said || r.error, replyBy: 'Nexus' })); }
  if (req.url === '/agents') { const st = readJson(STATE, {}); const pending = models(); const ms = MODELS.list.length ? MODELS.list : await Promise.race([pending, new Promise((r) => setTimeout(() => r([]), 2500))]);
    return send('application/json', JSON.stringify({ current: st.agent || 'nexus', model: st.model || 'huihui_ai/llama3.2-abliterate:3b', models: ms.map((m) => ({ id: m, label: shortModel(m) })), web: await webModels(), agents: AGENTS.map((a) => ({ ...a, label: nameOf(a.id) })), names: readJson(NAMES, {}) })); }
  if (req.url === '/personas' && req.method === 'GET') return send('application/json', JSON.stringify(readJson(PERS, { active: null, profiles: {} })));
  if (req.url === '/personas' && req.method === 'POST') { let t = ''; for await (const c of req) t += c; let b = {}; try { b = JSON.parse(t); } catch (_) {}
    const P = readJson(PERS, { active: null, profiles: {} }); const id = String(b.id || b.name || '').trim();
    if (b.remove && P.profiles[id]) { delete P.profiles[id]; if (P.active === id) P.active = null; }
    else if (id) { if (b.text !== undefined || b.name !== undefined) P.profiles[id] = { name: String(b.name || id), text: String(b.text || ''), at: Date.now() }; if (b.use) P.active = id; }
    else if (b.use === null) P.active = null;
    writeJson(PERS, P); return send('application/json', JSON.stringify({ ok: true, ...P })); }
  // AC18 — Copilot's settings › Logins: read and change the provider logins through Clear Glass's routes (login opens its window for him)
  if (req.url === '/logins' && req.method === 'GET') return send('application/json', JSON.stringify(await webLogins()));
  if (req.url === '/logins' && req.method === 'POST') { let t = ''; for await (const c of req) t += c; let b = {}; try { b = JSON.parse(t); } catch (_) {}
    const op = String(b.op || ''); if (!['login', 'logout', 'rename'].includes(op)) return send('application/json', JSON.stringify({ ok: false, error: 'op is login, logout or rename' }));
    const { op: _o, ...rest } = b; const r = await webOp(op, rest);
    if (op === 'logout') { const st = readJson(STATE, {}); if (st.agent === 'web:' + rest.accountId) { st.agent = 'nexus'; writeJson(STATE, st); } }
    return send('application/json', JSON.stringify(r)); }
  if (req.url === '/pick' && req.method === 'POST') { let t = ''; for await (const c of req) t += c; let b = {}; try { b = JSON.parse(t); } catch (_) {}
    const st = readJson(STATE, {}); if (b.model) { st.model = b.model; st.agent = 'nexus'; } else if (b.web && String(b.web).startsWith('web:')) st.agent = String(b.web); else if (b.agent) st.agent = b.agent; writeJson(STATE, st); return send('application/json', JSON.stringify({ ok: true, agent: st.agent, model: st.model })); }
  // 2026-11-29 — James: "pipeline stays on the pipeline. chat is the chat." The chat shows what was said in the chat: its own turns, in order,
  // with RAID's filing of each (only requests RAID has from: 'chat'); what he typed in COS's console stays there
  if (req.url.split('?')[0] === '/history') { const r = await call('GET', '/api/raid/inputs'); const raid = new Map(((r && r.inputs) || []).filter((x) => x.from === 'chat').map((x) => [x.id, x]));
    return send('application/json', JSON.stringify({ chat: cur(), inputs: turns().map((t) => ({ ...((t.input && raid.get(t.input)) || {}), id: t.input || `turn-${t.at}`, text: t.text, at: t.at, reply: t.reply, replyBy: t.by, ...(t.build ? { build: t.build } : {}), ...(t.error ? { replyError: t.error } : {}) })) })); }
  // 2026-11-30 — James: "the way the models stream to the work area, the chat needs to do that also. it doesn't update". The model server keeps
  // each call's text so far (partial, partialThinking); /live gives the chat's own running call (session cos-chat), the way the canvas reads it
  if (req.url === '/live') { const j = await ask(3749, 'GET', '/api/jobs', null, 5000, 'the model server');
    const run = ((j && j.jobs) || []).filter((x) => x.sessionId === 'cos-chat' && x.status === 'running').sort((a, b) => (b.startedAt || 0) - (a.startedAt || 0))[0];
    return send('application/json', JSON.stringify(run ? { live: true, text: run.partial || '', thinking: run.partialThinking || '', model: run.model || null } : { live: false })); }
  if (req.url.split('?')[0] === '/say' && req.method === 'POST') { let t = ''; for await (const c of req) t += c; let text = ''; try { text = String(JSON.parse(t).text || '').trim(); } catch (_) {}
    if (!text) return send('application/json', JSON.stringify({ ok: false, error: 'nothing to send' }));
    const rt = route(text);
    if (/^(start|begin|go|run)( the)? (building|build|it|pipeline)[\s.!]*$/i.test(text)) { const lp = readJson(STATE, {}).lastPipeline;
      if (!lp) { const said = "There's no spec pipeline waiting. Upload a spec with 📎 first."; keep({ id: null, at: Date.now(), text, reply: said, by: 'Nexus' }); return send('application/json', JSON.stringify({ ok: true, reply: said, replyBy: 'Nexus' })); }
      const run = await require(path.join(ROOT, 'lib', 'nexus-client.js')).post('cos', `/api/cos/automation/pipelines/${lp.id}/run`, { by: 'person' }, { timeout: 30000 }).catch((e) => ({ ok: false, error: e.message }));
      const said = run && run.ok !== false ? `Started "${lp.name}". It builds one phase at a time; watch it on the canvas.` : `It didn't start: ${(run && run.error) || 'no answer'}`;
      keep({ id: null, at: Date.now(), text, reply: said, by: 'Nexus' }); return send('application/json', JSON.stringify({ ok: true, reply: said, replyBy: 'Nexus' })); }
    if (/^(leave|exit|close)( the)? compartment[\s.!]*$/i.test(text)) { const st = readJson(STATE, {}); const was = st.compartment; delete st.compartment; writeJson(STATE, st); const said = was ? `Left ${was.name}. I'm back to all of Nexus.` : "We weren't in a compartment."; keep({ id: null, at: Date.now(), text, reply: said, by: 'Nexus' }); return send('application/json', JSON.stringify({ ok: true, reply: said, replyBy: 'Nexus' })); }
    if (rt.named) { const said = `Got it — ${rt.named.name} is ${nameOf(rt.named.id).split(' · ')[0]}. Say "talk to ${rt.named.name}" or /${rt.named.name.toLowerCase()}.`; keep({ id: null, at: Date.now(), text, reply: said, by: 'Nexus' }); return send('application/json', JSON.stringify({ ok: true, reply: said, replyBy: 'Nexus' })); }
    if (rt.switched && !rt.text) { keep({ id: null, at: Date.now(), text, reply: `You're talking to ${nameOf(rt.agent)} now.`, by: 'Nexus' }); return send('application/json', JSON.stringify({ ok: true, reply: `You're talking to ${nameOf(rt.agent)} now.`, replyBy: 'Nexus', agent: rt.agent })); }
    // 2026-12-06 — his: "It can ask if it doesn't know." While a build is asking him something, what he says next is his answer, in his words
    // the build that is asking is found from the builds' own run files (newest first), not from the chat's turns: a "try again" round has no turn
    // 2026-12-06 — only the newest build may take his next words as its answer: an older build left asking swallowed "hello" and a new request
    const asking = (() => { try { return allRuns()
      .map((x) => ({ ...x, at: fs.statSync(x.f).mtimeMs })).sort((a, b) => b.at - a.at).slice(0, 1).find((x) => /\n\s*state = "asking"/.test(fs.readFileSync(x.f, 'utf8'))); } catch (_) { return null; } })();
    // and only when the chat's last turn was about that build (its start, an answer to it, or its try-again round): talk since then is new talk
    const lastTurn = turns().slice(-1)[0] || null;
    const baseOf = (n) => String(n || '').replace(/-r\d+$/, '');
    const about = lastTurn && (lastTurn.build || lastTurn.answers);
    if (asking && !(about && baseOf(about) === baseOf(asking.d))) asking.stale = true;
    { const lastB = asking ? { build: asking.d } : null; if (lastB && !asking.stale && rt.agent === 'nexus') { const st = runStatus(lastB.build);
      if (st && st.state === 'asking') { const a = egCli('run-answer', { name: lastB.build, text: rt.text }); if (a && a.ok) { egStart(st.words, lastB.build, st.round || 1);
        const said = 'Thanks! Carrying on.'; keep({ id: null, at: Date.now(), text: rt.text, reply: said, by: 'Nexus', answers: lastB.build }); return send('application/json', JSON.stringify({ ok: true, reply: said, replyBy: 'Nexus' })); } } } }
    const r = await call('POST', '/api/raid/input', { text: rt.text, by: 'person', from: 'chat' }); const x = (r && (r.input || r)) || {};
    // 2026-12-06 — his: "not a button" · "copilot is any person": asked in plain words to make something, Nexus builds it (RAID's run, in Emerge)
    if (rt.agent === 'nexus' && WANTS_BUILT.test(rt.text)) { const n = 'b' + Date.now().toString(36); egStart(rt.text, n, 1);
      const said = `On it! I'm making it now, one step at a time. You can watch each step below. If I need to know something, I'll ask you.`;
      keep({ id: x.id || null, at: Date.now(), text: rt.text, reply: said, by: 'Nexus', build: n }); return send('application/json', JSON.stringify({ ...r, reply: said, replyBy: 'Nexus', build: n })); }
    const a = await reply(rt.agent, rt.text, x.id || null); keep({ id: x.id || null, at: Date.now(), text: rt.text, to: rt.agent, reply: a.text, by: a.by, error: a.error || null });
    return send('application/json', JSON.stringify({ ...r, reply: a.text, replyBy: a.by, replyError: a.error || null, agent: rt.agent })); }
  if (req.url.startsWith('/core/')) { const f = path.join(ROOT, 'cos', 'ui', 'core', path.basename(req.url)); if (fs.existsSync(f)) return send(f.endsWith('.css') ? 'text/css' : 'application/javascript', fs.readFileSync(f)); }
  send('text/html; charset=utf-8', fs.readFileSync(path.join(__dirname, 'index.html')));
}
if (require.main === module) http.createServer(handle).listen(PORT, '127.0.0.1', () => console.log(`chat on http://127.0.0.1:${PORT}/ (alone; Co-pilot serves it on its own port)`));
module.exports = { handle, isChat };
