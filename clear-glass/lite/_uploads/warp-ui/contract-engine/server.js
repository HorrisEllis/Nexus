'use strict';
/**
 * contract-engine/server.js
 *
 * HTTP+SSE server, same architectural role as clear-glass-lite's
 * guardian-lite/server.js: a small local API the renderer (and anything
 * else — a CLI, a future module) talks to over plain HTTP, not IPC-only.
 *
 * Routes:
 *   POST /draft            { intent, projectName? }        -> { ok, contract }
 *   POST /save             { projectName, contract }       -> { ok, path }
 *   GET  /contracts                                        -> { ok, contracts }
 *   GET  /channel                                          -> SSE, broadcasts
 *                                                             every draft step
 *   GET  /health                                            -> { ok, uptime }
 *
 * Zero dependencies beyond Node core, same minimalism bar as the rest of
 * this project (Clear Glass Lite: "one dependency, Electron itself").
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const { registry } = require('./providers');
const { emptyContract, validateContract, rollup } = require('./schema');

const sseClients = new Set();

function broadcast(event, data) {
  const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const res of sseClients) res.write(payload);
}

function buildPrompt(intent, projectName) {
  return [
    `You are drafting a Warp Drawbridge Contract for a project named "${projectName || 'unnamed'}".`,
    `Given this plain-language intent, respond with ONLY a JSON object, no prose, no markdown fences, matching exactly this shape:`,
    `{"goal": "<one sentence>", "expects": "<condition the input Effect must satisfy>", "end_state": "<condition the output must satisfy>", "schema": {"requiredKeys": ["..."], "types": {"key": "string|number|boolean|object|array"}}, "version": "1.0.0"}`,
    ``,
    `Intent: ${intent}`,
  ].join('\n');
}

function safeParseContract(raw) {
  let text = String(raw).trim();
  // strip markdown fences if a model added them despite instructions
  text = text.replace(/^```(json)?/i, '').replace(/```$/, '').trim();

  // Chat-style agents (ChatGPT/Gemini) often add a sentence of prose before
  // or after the JSON even when told not to — Ollama's raw completion mode
  // rarely does this, which is why this wasn't needed before agents were
  // actually wired in. If the whole string doesn't parse, fall back to
  // extracting the outermost {...} block and parsing just that.
  let obj;
  try {
    obj = JSON.parse(text);
  } catch (firstErr) {
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start === -1 || end === -1 || end <= start) {
      return { ok: false, error: `model did not return valid JSON: ${firstErr.message}`, raw: text };
    }
    try {
      obj = JSON.parse(text.slice(start, end + 1));
    } catch (secondErr) {
      return { ok: false, error: `model did not return valid JSON, even after extracting the {...} block: ${secondErr.message}`, raw: text };
    }
  }
  const check = validateContract(obj);
  if (!check.ok) return { ok: false, error: 'draft failed shape validation: ' + check.errors.join('; '), raw: text };
  return { ok: true, contract: obj };
}

function createServer({ dataDir, config = {}, getBrowserAccounts } = {}) {
  if (!dataDir) throw new Error('[contract-engine] dataDir is required');
  const contractsFile = path.join(dataDir, 'contracts.json');
  if (!fs.existsSync(contractsFile)) fs.writeFileSync(contractsFile, JSON.stringify({}, null, 2));

  // Rebuilt per-request (see /draft below), not cached here — accounts can
  // be added after this server starts, before the user reaches the builder.
  const buildProviders = () => registry({ ...config, browserAccounts: getBrowserAccounts ? getBrowserAccounts() : [] });
  const providers = buildProviders();
  const startedAt = Date.now();

  const server = http.createServer(async (req, res) => {
    const send = (code, body) => {
      res.writeHead(code, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(body));
    };

    if (req.method === 'GET' && req.url === '/health') {
      return send(200, { ok: true, uptime: Date.now() - startedAt, providers: providers.map((p) => p.id) });
    }

    if (req.method === 'GET' && req.url === '/channel') {
      res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      });
      res.write(':\n\n');
      sseClients.add(res);
      req.on('close', () => sseClients.delete(res));
      return;
    }

    if (req.method === 'GET' && req.url === '/contracts') {
      const all = JSON.parse(fs.readFileSync(contractsFile, 'utf8'));
      return send(200, { ok: true, contracts: all });
    }

    if (req.method === 'POST' && req.url === '/draft') {
      let body = '';
      req.on('data', (c) => (body += c));
      req.on('end', async () => {
        let parsed;
        try { parsed = JSON.parse(body || '{}'); } catch { return send(400, { ok: false, error: 'bad JSON body' }); }
        const { intent, projectName } = parsed;
        if (!intent) return send(400, { ok: false, error: 'intent is required' });

        const currentProviders = buildProviders();
        const provider = currentProviders[0]; // connected agent first, Ollama only if none is connected — see providers.js registry()
        broadcast('draft.start', { projectName, provider: provider.id });

        const reachable = await provider.handshake.connect();
        if (!reachable) {
          broadcast('draft.error', { projectName, error: `provider '${provider.id}' unreachable` });
          return send(503, { ok: false, error: `provider '${provider.id}' unreachable — is it running?` });
        }

        try {
          const raw = await provider.handshake.call(buildPrompt(intent, projectName));
          const result = safeParseContract(raw);
          if (!result.ok) {
            broadcast('draft.error', { projectName, error: result.error });
            return send(422, { ok: false, error: result.error, raw: result.raw });
          }
          broadcast('draft.complete', { projectName, contract: result.contract });
          return send(200, { ok: true, contract: result.contract, provider: provider.id });
        } catch (e) {
          broadcast('draft.error', { projectName, error: e.message });
          return send(502, { ok: false, error: e.message });
        }
      });
      return;
    }

    if (req.method === 'POST' && req.url === '/save') {
      let body = '';
      req.on('data', (c) => (body += c));
      req.on('end', () => {
        let parsed;
        try { parsed = JSON.parse(body || '{}'); } catch { return send(400, { ok: false, error: 'bad JSON body' }); }
        const { projectName, contract } = parsed;
        if (!projectName) return send(400, { ok: false, error: 'projectName is required' });
        const check = validateContract(contract || emptyContract());
        if (!check.ok) return send(422, { ok: false, error: check.errors.join('; ') });

        const all = JSON.parse(fs.readFileSync(contractsFile, 'utf8'));
        all[projectName] = contract;
        fs.writeFileSync(contractsFile, JSON.stringify(all, null, 2));
        broadcast('contract.saved', { projectName });
        return send(200, { ok: true, path: contractsFile });
      });
      return;
    }

    if (req.method === 'GET' && req.url === '/verdict') {
      const all = JSON.parse(fs.readFileSync(contractsFile, 'utf8'));
      const leaves = Object.entries(all).map(([projectName, c]) => ({
        projectName,
        pass: validateContract(c).ok,
      }));
      return send(200, { ok: true, ...rollup(leaves) });
    }

    send(404, { ok: false, error: 'not found' });
  });

  return server;
}

module.exports = { createServer };
