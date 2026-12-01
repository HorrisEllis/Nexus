'use strict';
/**
 * cortex/core/raid/answer.js — a .input answered: RAID puts it on the inference queue and a .response beside it completes the request.
 * James Brooks, 2026-11-30: ".input node into the raid queue? then inference queue?" · "yes. like input, and then gets a .output or .response
 * in return to complete the request?" · "Yes, build it". Before: RAID filed every chat input (.input, its decision) and the chat then asked a
 * model itself; now RAID acts on its own routing for an answer.
 *
 *   dispatch(dir, id, { prompt, model, sessionId }, { post }) → { ok, response }   the job on the model server's queue (its route, by name);
 *       <id>.response written at once as pending, with the job's id (persistence: a restart loses nothing)
 *   read(dir, id, { get }) → { ok, response }   a pending .response asks the model server how its job is; done → the answer written into
 *       the .response (status complete, its text and model), which completes the request; failed → said, with why
 * Node files through lib/node-export.js, as input.js writes its .input.
 */
const fs = require('fs'), path = require('path');
const NE = require('../../../lib/node-export.js');
const fileOf = (dir, id) => path.join(dir, `${id}.response`);
const SAFE = /^in-\d+-[a-f0-9]{6}$/;

function _write(dir, id, payload) {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(fileOf(dir, id), NE.toYaml(NE.wrap('response', id, payload, { system: 'cortex', context: 'the answer to a RAID .input (completes the request)', intent: String(payload.status) })));
}
function _read(dir, id) { try { return NE.fromYaml(fs.readFileSync(fileOf(dir, id), 'utf8')).payload; } catch (_) { return null; } }

// 2026-11-30 — James, of the chat on Llama 3.2: "i love this. but needs to have access to raid and the agent tools." Every tool's description
// is far more than a small model's window, so RAID chooses (HN_D4: "raid is the reasoning engine for nexus. the llm is the mind"): it fills
// the .input's gap "what is invoked" with the few tools whose words meet the request, plus a core that answers about Nexus itself, and only
// those are offered; Co-pilot runs the tool loop on the model (scope enforced there). Deterministic: the same words pick the same tools.
// 2026-11-30 — his: "if you dont know, dont pretend, i dont know isn't an answer. either find the answer, from nexus first, clearglass, the user,
// lifeline, another agent, etc." ambiguity_pull is that ladder, cheapest first (memory and chat history, Nexus's map, another agent, the browser); ask_james is the user.
const CORE = ['nexus_help', 'query_movement', 'call_system', 'nexus.recall.tool', 'ambiguity_pull', 'agent_chat', 'ask_james'];   // about Nexus, a system's state, any system's route, memory, the other agents
const STOP = new Set('the a an and or but of to in on for with what whats how why who is are was were be can could would should do does did you your my me i it its this that there their them they about from into just like then than have has had not no yes get got make want need please tell show give know see'.split(' '));
const words = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w)).map((w) => w.length > 4 && !/(ss|us|is)$/.test(w) ? w.replace(/(ing|ed|s)$/, '') : w);
/** pick(catalog, text, n) → tool names: the core, then the n tools whose name, group, summary and note share the most words with the request */
function pick(catalog, text, n = 2) {
  const want = new Set(words(text)); if (!want.size) return CORE.slice();
  // a word most tools share ("clear glass", "real") says little: each shared word weighs by how rare it is (log N/df)
  const docs = (catalog || []).filter((t) => !CORE.includes(t.name)).map((t) => ({ name: t.name, have: new Set(words(`${t.name.replace(/[._]/g, ' ')} ${t.groupTitle} ${t.summary} ${t.use || ''}`)) }));
  const df = (w) => docs.reduce((n, d) => n + (d.have.has(w) ? 1 : 0), 0);
  const weight = new Map([...want].map((w) => [w, df(w) ? Math.log((docs.length + 1) / df(w)) : 0]));
  const scored = docs.map((d) => { let s = 0; for (const w of want) if (d.have.has(w)) s += weight.get(w); return { name: d.name, s }; })
    .filter((x) => x.s > 0).sort((a, b) => b.s - a.s || a.name.localeCompare(b.name));
  return [...CORE, ...scored.slice(0, n).map((x) => x.name)];
}

// The systems by the words he uses for them (COS's own names are the truth; these are only how he says them)
const SAYS = { 'clear glass': 'clear-glass', clearglass: 'clear-glass', 'co-pilot': 'copilot', copilot: 'copilot', raid: 'cortex', chat: 'copilot-chat', 'model server': 'ollama-bridge', models: 'ollama-bridge', pipeline: 'cos', automation: 'cos' };
const cut = (x, n) => { const t = typeof x === 'string' ? x : JSON.stringify(x); return t.length > n ? t.slice(0, n) + ' …' : t; };
const within = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('no answer in ' + ms / 1000 + ' s')), ms))]);
const TOOL_MS = 15000;   // a tool that takes longer is said ("could not be searched: no answer in 15 s"), never waited on (seen: query_recall 140 s)
/** gather(text) → { facts: [string], tools: [names] }: what Nexus knows about the request, read now. Systems he names → their state in COS;
    his words → Nexus's memory (query_recall); a question about code → Idearium's code search. Each fact names its source. */
async function gather(text, { get, ask }) {
  const t = String(text || '').toLowerCase(), facts = [], used = [];
  const run = async (name, args) => { used.push(name); const r = await within(ask('copilot', '/api/tools/run', { name, args, agent: 'raid' }), TOOL_MS); return r && (r.result !== undefined ? r.result : r); };
  try { const c = await within(get('cos', '/api/cos/systems'), 8000), all = (c && c.systems) || []; used.push('cos.systems');
    const named = new Set(all.filter((x) => t.includes(x.name) || t.includes(x.name.replace(/-/g, ' '))).map((x) => x.name));
    for (const [w, n] of Object.entries(SAYS)) if (t.includes(w)) named.add(n);
    const pick = all.filter((x) => named.has(x.name) && !/^model-/.test(x.name));
    // 2026-11-30 — James: "source should name the exact file not just 'cos logs'". Each block names the route it was read from and the file
    // that answers it. COS's state words in plain ones (seen: "desktop" read by the 3b as "not responding")
    const plain = (x) => x.state === 'desktop' ? (x.inYourSession ? 'running in your Windows session (the service leaves windowed apps to it)' : 'NOT running: the service leaves it to your Windows session, and nothing there has started it')
      : x.state === 'idle' ? 'asleep (wakes when asked)' : x.state === 'declared' ? 'not started' : x.state;
    const line = (x) => `${x.name}: ${plain(x)}${x.pid ? ', pid ' + x.pid : ''}${x.startedAt ? ', up since ' + new Date(x.startedAt).toISOString() : ''}${x.lastExit ? ', last exit ' + cut(x.lastExit, 120) : ''}`;
    const SRC = 'Source: GET http://127.0.0.1:7799/api/cos/systems, answered by cos/manager/supervisor.js (status()), read at ' + new Date().toISOString();
    if (pick.length) facts.push(SRC + '\n' + pick.map(line).join('\n'));
    else if (/status|running|\bup\b|down|working|broken|online|offline|state/.test(t)) facts.push(SRC + '\n' + all.filter((x) => !/^model-/.test(x.name)).map((x) => `${x.name}: ${plain(x)}`).join('; '));
  } catch (e) { facts.push('COS could not be read: ' + e.message); }
  try { const r = await run('query_recall', { query: String(text).slice(0, 300) }); const s = cut(r, 1500); if (s && !/^\s*(null|\{\}|\[\])\s*$/.test(s)) facts.push("Source: the query_recall tool (lib/agent-tools), run through Co-pilot's POST /api/tools/run; each entry below names its own store:\n" + s); }
  catch (e) { facts.push("Nexus's memory could not be searched: " + e.message); }
  if (/code|file|function|where is|where does|how does|implement|bug|module|route/.test(t)) {
    try { const r = await run('idearium.code_search.tool', { query: String(text).slice(0, 200), limit: 5 }); facts.push("Source: Idearium's code search (idearium.code_search.tool); each hit below names its file and lines, quote them as file:line:\n" + cut(r, 1500)); }
    catch (e) { facts.push("Idearium's code search could not run: " + e.message); } }
  // 2026-11-30 — James: "yes. see if you can get nexus to using the chat" (CS12, every system on its drawbridge; CS_D15). A question about
  // decoupling reads COS's sovereignty scorecard (GET /api/cos/sovereign, cos/manager/pipeline.js sovereign()), per system
  if (/drawbridge|decoupl|sovereign|crossing|cs12|isolat|compartment|coupl/.test(t)) {
    try { const r = await within(get('cos', '/api/cos/sovereign'), 20000); used.push('cos.sovereign');
      const rows = ((r && r.systems) || []).map((x) => `${x.system}: ${x.has}/${x.of} parts${x.missing && x.missing.length ? ', lacks ' + x.missing.join(', ') : ', whole'}`);
      facts.push('Source: GET http://127.0.0.1:7799/api/cos/sovereign, answered by cos/manager/pipeline.js sovereign() (the sovereignty scorecard, SW0)\n' + (rows.join('\n') || cut(r, 1200))); }
    catch (e) { facts.push("COS's sovereignty scorecard could not be read: " + e.message); } }
  return { facts, tools: used };
}
const LIVE = new Set();   // tool answers in flight in this process; a pending one this process does not know was cut off by a restart

async function dispatch(dir, id, { prompt, model, sessionId, tools, text } = {}, { post, get, ask } = {}) {
  if (!SAFE.test(String(id || ''))) return { ok: false, code: 400, error: 'no such input id' };
  if (!fs.existsSync(path.join(dir, `${id}.input`))) return { ok: false, code: 404, error: `no input ${id}` };
  if (!String(prompt || '').trim()) return { ok: false, code: 400, error: 'an answer needs its prompt: { "prompt": "…" }' };
  const had = _read(dir, id); if (had && had.status !== 'failed') return { ok: true, response: had };
  // 2026-11-30, tried: Co-pilot's tool loop on the 3b. It wrote tool calls as prose ("nexus.command.tool idearium.code_search … please wait")
  // and made none (toolCallLog empty, 3 runs). So RAID runs the read-only tools itself, deterministically, and the model speaks only from what
  // they returned (HN_D4: RAID reasons, the model thinks; his: "if you dont know, dont pretend … find the answer, from nexus first").
  // The gathering runs after the answer to this call (a .response pending, "gathering"): the chat reads it as it reads any pending one.
  if (tools && get && ask) {
    const pend = { id, status: 'pending', gathering: true, model: model || null, at: Date.now() };
    _write(dir, id, pend); LIVE.add(id);
    (async () => {
      let found; try { found = await gather(text || prompt, { get, ask }); } catch (e) { found = { facts: [], tools: [], why: e.message }; }
      let p = prompt;
      // 2026-11-30, seen: told Idearium was up (COS), the 3b repeated its own earlier made-up "scheduled maintenance" from the conversation
      if (found.facts.length) { const at = p.lastIndexOf('James:'); const block = 'What Nexus found just now, read from its systems. These are real and newer than anything said earlier in the conversation: where an earlier reply says otherwise, the earlier reply was wrong, so say so. Say which source each fact came from; anything not here was not checked:\n' + found.facts.join('\n\n') + '\n\n';
        p = at > -1 ? p.slice(0, at) + block + p.slice(at) : block + p; }
      let j; try { j = await post('ollama', '/api/jobs', { prompt: p, ...(model ? { model } : {}), sessionId: sessionId || 'raid', componentId: 'raid.answer', requestId: id, intent: 'ask', maxTokens: 800, timeoutMs: 240000 }); } catch (e) { j = { ok: false, error: e.message }; }
      _write(dir, id, j && j.jobId ? { id, status: 'pending', jobId: j.jobId, model: model || null, tools: found.tools, facts: found.facts.length, at: pend.at }
        : { id, status: 'failed', why: `the inference queue did not take it: ${(j && j.error) || 'no answer'}`, tools: found.tools, at: pend.at, doneAt: Date.now() });
    })().catch((e) => _write(dir, id, { ...pend, status: 'failed', why: e.message, doneAt: Date.now() })).finally(() => LIVE.delete(id));
    return { ok: true, response: pend };
  }
  let j; try { j = await post('ollama', '/api/jobs', { prompt, ...(model ? { model } : {}), sessionId: sessionId || 'raid', componentId: 'raid.answer', requestId: id, intent: 'ask', maxTokens: 800, timeoutMs: 240000 }); } catch (e) { j = { ok: false, error: e.message }; }
  const response = j && j.jobId ? { id, status: 'pending', jobId: j.jobId, model: model || null, at: Date.now() } : { id, status: 'failed', why: `the inference queue did not take it: ${(j && j.error) || 'no answer'}`, at: Date.now() };
  _write(dir, id, response);
  return { ok: response.status !== 'failed', response };
}

async function read(dir, id, { get } = {}) {
  if (!SAFE.test(String(id || ''))) return { ok: false, code: 400, error: 'no such input id' };
  const r = _read(dir, id); if (!r) return { ok: false, code: 404, error: `no .response for ${id} yet` };
  if (r.status !== 'pending') return { ok: true, response: r };
  if (r.via === 'copilot' || r.gathering) { if (LIVE.has(id)) return { ok: true, response: r };
    const cut = { ...r, status: 'failed', why: 'cut off: RAID restarted while it was gathering', doneAt: Date.now() }; _write(dir, id, cut); return { ok: true, response: cut }; }
  let g; try { g = await get('ollama', '/api/jobs/' + encodeURIComponent(r.jobId)); } catch (e) { return { ok: true, response: { ...r, checking: e.message } }; }
  const x = g && g.job; if (!x) return { ok: true, response: r };
  if (x.status === 'complete' && String(x.result || '').trim()) { const done = { ...r, status: 'complete', text: String(x.result).trim(), model: x.model || r.model, doneAt: Date.now() }; _write(dir, id, done); return { ok: true, response: done }; }
  if (/failed|error|cancel/i.test(String(x.status))) { const bad = { ...r, status: 'failed', why: x.error || x.status, doneAt: Date.now() }; _write(dir, id, bad); return { ok: true, response: bad }; }
  return { ok: true, response: { ...r, partial: x.partial || '' } };
}

module.exports = { dispatch, read, pick, gather, CORE, MODULE_ID: 'cortex.raid.answer' };
