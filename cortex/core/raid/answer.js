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

async function dispatch(dir, id, { prompt, model, sessionId } = {}, { post } = {}) {
  if (!SAFE.test(String(id || ''))) return { ok: false, code: 400, error: 'no such input id' };
  if (!fs.existsSync(path.join(dir, `${id}.input`))) return { ok: false, code: 404, error: `no input ${id}` };
  if (!String(prompt || '').trim()) return { ok: false, code: 400, error: 'an answer needs its prompt: { "prompt": "…" }' };
  const had = _read(dir, id); if (had && had.status !== 'failed') return { ok: true, response: had };
  let j; try { j = await post('ollama', '/api/jobs', { prompt, ...(model ? { model } : {}), sessionId: sessionId || 'raid', componentId: 'raid.answer', requestId: id, intent: 'ask', maxTokens: 800, timeoutMs: 240000 }); } catch (e) { j = { ok: false, error: e.message }; }
  const response = j && j.jobId ? { id, status: 'pending', jobId: j.jobId, model: model || null, at: Date.now() } : { id, status: 'failed', why: `the inference queue did not take it: ${(j && j.error) || 'no answer'}`, at: Date.now() };
  _write(dir, id, response);
  return { ok: response.status !== 'failed', response };
}

async function read(dir, id, { get } = {}) {
  if (!SAFE.test(String(id || ''))) return { ok: false, code: 400, error: 'no such input id' };
  const r = _read(dir, id); if (!r) return { ok: false, code: 404, error: `no .response for ${id} yet` };
  if (r.status !== 'pending') return { ok: true, response: r };
  let g; try { g = await get('ollama', '/api/jobs/' + encodeURIComponent(r.jobId)); } catch (e) { return { ok: true, response: { ...r, checking: e.message } }; }
  const x = g && g.job; if (!x) return { ok: true, response: r };
  if (x.status === 'complete' && String(x.result || '').trim()) { const done = { ...r, status: 'complete', text: String(x.result).trim(), model: x.model || r.model, doneAt: Date.now() }; _write(dir, id, done); return { ok: true, response: done }; }
  if (/failed|error|cancel/i.test(String(x.status))) { const bad = { ...r, status: 'failed', why: x.error || x.status, doneAt: Date.now() }; _write(dir, id, bad); return { ok: true, response: bad }; }
  return { ok: true, response: { ...r, partial: x.partial || '' } };
}

module.exports = { dispatch, read, MODULE_ID: 'cortex.raid.answer' };
