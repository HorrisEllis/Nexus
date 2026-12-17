'use strict';
/**
 * ollama/routes/jobs.js
 * POST /api/jobs, POST /api/jobs/tools, GET /api/jobs, GET /api/jobs/:id,
 * DELETE /api/jobs/:id
 * Matches registry-components.js: jobs.dispatch, jobs.list, jobs.get, jobs.cancel
 */

const crypto = require('crypto');
const config = require('../config.js');
const { state, broadcast } = require('../lib/state.js');
const { json, readBody } = require('../lib/http-utils.js');
const { dispatchWithTools } = require('../lib/ollama-client.js');
const { pump } = require('../lib/dispatch.js');

async function handle(req, res, { method, url, pathname }) {
  if (method === 'POST' && pathname === '/api/jobs/tools') {
    const body = await readBody(req);
    if (!body.prompt) { json(res, 400, { ok: false, error: 'prompt required' }); return true; }
    try {
      // 2026-11-26: the caller names its tools (offered and allowed: only these) and may give its own system words
      const result = await dispatchWithTools(body.prompt, body.model || state.defaultModel, body.maxIterations, { tools: body.tools, system: body.system, agent: body.agent, discover: !!body.discover, maxToolChars: Number(body.maxToolChars) || 0 });
      json(res, 200, { ok: true, text: result.text, iterations: result.iterations, toolCallLog: result.toolCallLog });
    } catch (e) {
      json(res, 500, { ok: false, error: e.message });
    }
    return true;
  }

  if (method === 'POST' && pathname === '/api/jobs') {
    const body = await readBody(req);
    if (!body.prompt) { json(res, 400, { ok: false, error: 'prompt required' }); return true; }
    // RC6 (0.60.187) — James's log: an "ask" every ~90 s for an hour with no repo or caller named, keeping the model loaded near the
    // memory halt line. It was the diagnostic service's gap escalation, which named nobody. A job now names its owner — componentId,
    // agentId, repoUuid, sessionId or meta.source — or is refused (§1.2: traceable to a cause). Every caller in the tree already does.
    const owner = (body.componentId && body.componentId !== 'ollama.jobs.dispatch' && body.componentId)
      || (body.meta && body.meta.source) || body.agentId || (body.repoUuid && `repo ${body.repoUuid}`) || (body.sessionId && `session ${body.sessionId}`) || null;
    if (!owner) { json(res, 400, { ok: false, error: 'a job must name its owner (componentId, agentId, repoUuid, sessionId or meta.source) — an ownerless job cannot be traced (RC6)' }); return true; }
    // 2026-11-27 — James: "have a physical queue. like it needs to wait and retry". Offline is no refusal: the job waits in the queue (kept on
    // disk, ollama/lib/dispatch.js) and runs when the model is up; the bridge asks COS to start it (54 builds were refused here on 2026-11-26)

    // A job can reference an uploadId from POST /api/upload; the file's
    // plaintext is prepended as real context, not silently dropped if the
    // upload has expired (400, not a job that quietly runs without it).
    let prompt = body.prompt;
    if (body.uploadId) {
      const up = state.uploads.get(body.uploadId);
      if (!up) { json(res, 400, { ok: false, error: `uploadId '${body.uploadId}' not found — may have expired` }); return true; }
      prompt = `[Uploaded file: ${up.filename}]\n${up.text}\n\n${body.prompt}`;
    }

    const job = {
      uuid:        crypto.randomUUID(),
      prompt,
      model:       body.model || state.defaultModel,
      maxTokens:   body.maxTokens || config.DEFAULT_MAX_TOKENS,
      timeoutMs:   body.timeoutMs || config.DEFAULT_JOB_TIMEOUT_MS,
      contractId:  body.contractId  || 'nexus-interaction-contract-v1::ollama',
      componentId: body.componentId || 'ollama.jobs.dispatch',
      hookId:      body.hookId      || 'ollama.jobs.dispatch.receive',
      requestId:   body.requestId   || crypto.randomUUID(),
      sessionId:   body.sessionId   || null,
      intent:      body.intent      || 'ask',
      // 2026-11-24 (EMB8): a caller's temperature is kept (options.temperature, or temperature); without it the client's default. Measured: the
      // COS builder's retries at 0.5 and 0.9 all ran at 0.2, and the 3b wrote one refused body 9 times in a row
      temperature: (() => { const t = Number(body.options && body.options.temperature != null ? body.options.temperature : body.temperature); return Number.isFinite(t) && t >= 0 && t <= 2 ? t : null; })(),
      owner,                                    // RC6: who asked, shown in the activity log
      meta:        body.meta && typeof body.meta === 'object' ? body.meta : null,
      // §0.39.269 — who is remembering this exchange (inference/agent-system/agent-memory.js): the job is recorded to the download
      // manager under this agent when it completes. record:false opts out (a probe, a throwaway call).
      agentId:       body.agentId       || null,
      compartmentId: body.compartmentId || null,
      repoUuid:      body.repoUuid      || null,
      record:        body.record !== false,
      status:      'queued',
      queuedAt:    Date.now(),
    };
    // A genuinely elevated request (e.g. copilot's "hey nexus" handshake)
    // jumps to the front instead of waiting its turn.
    if (body.priority === 'highest') state.queue.unshift(job); else state.queue.push(job);
    broadcast('ollama.job.queued', { uuid: job.uuid, intent: job.intent });
    pump();
    json(res, 200, { ok: true, jobId: job.uuid, status: 'queued', position: state.queue.length });
    return true;
  }

  if (method === 'GET' && pathname === '/api/jobs') {
    const status = url.searchParams.get('status');
    let jobs = [...state.running.values(), ...state.complete];
    if (status) jobs = jobs.filter(j => j.status === status);
    json(res, 200, { ok: true, jobs: jobs.slice(0, 50) });
    return true;
  }

  if (method === 'GET' && pathname.startsWith('/api/jobs/')) {
    const id = pathname.split('/')[3];
    // 2026-12-03 (OL5b): a waiting job is found too (it read as 404 while queued, and the caller took it for lost), and a finished one after a restart
    const job = require('../lib/dispatch.js').findJob(id);
    if (!job) { json(res, 404, { ok: false, error: 'not found' }); return true; }
    json(res, 200, { ok: true, job });
    return true;
  }

  if (method === 'DELETE' && pathname.startsWith('/api/jobs/')) {
    const id  = pathname.split('/')[3];
    const idx = state.queue.findIndex(j => j.uuid === id);
    if (idx >= 0) { state.queue.splice(idx, 1); json(res, 200, { ok: true, cancelled: id }); return true; }
    json(res, 404, { ok: false, error: 'not in queue (may be running or complete)' });
    return true;
  }

  return false;
}

module.exports = { handle };
module.exports.commands = [
  { method: 'POST', path: '/api/jobs/tools' },
  { method: 'POST', path: '/api/jobs' },
  { method: 'GET', path: '/api/jobs' },
  { method: 'GET', path: '/api/jobs/:id', description: 'prefix match — pathname.startsWith(\'/api/jobs/\')' },
  { method: 'DELETE', path: '/api/jobs/:id', description: 'prefix match — pathname.startsWith(\'/api/jobs/\')' },
];
