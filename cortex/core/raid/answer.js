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
const LIVE = new Set();   // tool answers in flight in this process; a pending one this process does not know was cut off by a restart

async function dispatch(dir, id, { prompt, model, sessionId, tools, text } = {}, { post, get, ask } = {}) {
  if (!SAFE.test(String(id || ''))) return { ok: false, code: 400, error: 'no such input id' };
  if (!fs.existsSync(path.join(dir, `${id}.input`))) return { ok: false, code: 404, error: `no input ${id}` };
  if (!String(prompt || '').trim()) return { ok: false, code: 400, error: 'an answer needs its prompt: { "prompt": "…" }' };
  const had = _read(dir, id); if (had && had.status !== 'failed') return { ok: true, response: had };
  if (tools && get && ask) {
    let cat = []; try { const l = await get('copilot', '/api/tools/list'); cat = (l && l.tools) || []; } catch (e) { cat = null; }
    if (cat) {
      const scope = pick(cat, text || prompt);
      const response = { id, status: 'pending', via: 'copilot', tools: scope, model: model || null, at: Date.now() };
      _write(dir, id, response); LIVE.add(id);
      ask('copilot', '/api/prompt', { prompt, backend: 'ollama', ...(model ? { model } : {}), tools: { scope, maxIterations: 4 }, sessionId: sessionId || 'raid', timeoutMs: 300000 })
        .then((r) => { const t = r && r.ok !== false && String(r.text || '').trim();
          _write(dir, id, t ? { ...response, status: 'complete', text: t, used: (r.toolCalls || r.tools || []).map((c) => c && (c.name || c.tool)).filter(Boolean), doneAt: Date.now() }
            : { ...response, status: 'failed', why: 'Co-pilot: ' + ((r && r.error) || 'no answer'), doneAt: Date.now() }); })
        .catch((e) => _write(dir, id, { ...response, status: 'failed', why: 'Co-pilot: ' + e.message, doneAt: Date.now() }))
        .finally(() => LIVE.delete(id));
      return { ok: true, response };
    }   // Co-pilot unreachable: the plain answer below, without tools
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
  if (r.via === 'copilot') { if (LIVE.has(id)) return { ok: true, response: r };
    const cut = { ...r, status: 'failed', why: 'cut off: RAID restarted while Co-pilot was answering', doneAt: Date.now() }; _write(dir, id, cut); return { ok: true, response: cut }; }
  let g; try { g = await get('ollama', '/api/jobs/' + encodeURIComponent(r.jobId)); } catch (e) { return { ok: true, response: { ...r, checking: e.message } }; }
  const x = g && g.job; if (!x) return { ok: true, response: r };
  if (x.status === 'complete' && String(x.result || '').trim()) { const done = { ...r, status: 'complete', text: String(x.result).trim(), model: x.model || r.model, doneAt: Date.now() }; _write(dir, id, done); return { ok: true, response: done }; }
  if (/failed|error|cancel/i.test(String(x.status))) { const bad = { ...r, status: 'failed', why: x.error || x.status, doneAt: Date.now() }; _write(dir, id, bad); return { ok: true, response: bad }; }
  return { ok: true, response: { ...r, partial: x.partial || '' } };
}

module.exports = { dispatch, read, pick, CORE, MODULE_ID: 'cortex.raid.answer' };
