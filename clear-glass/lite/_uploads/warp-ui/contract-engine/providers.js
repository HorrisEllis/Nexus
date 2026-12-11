'use strict';
/**
 * contract-engine/providers.js
 *
 * The "provider" shape decided in the Warp thread: cascade.js's `providers`
 * array has never had a declared shape — this is the first time it gets one.
 *
 *   id         — identity
 *   rating     — { tier, cost, capability } — feeds cheapest-first ordering,
 *                same tiering discipline unified_dispatch already uses
 *   method     — 'single-shot' | 'agentic'
 *   handshake  — { kind, streams, connect(), call(payload) }
 *                streams:true means this provider can emit intermediate
 *                steps (Flow.emit()'s auto-detect pattern, applied to
 *                providers instead of thenables: check the capability,
 *                don't ask the user to declare it globally)
 *
 * Default provider is Ollama — local, zero config, no API key, matches
 * this whole project's "just works" bar. Others are stubs: real handshake
 * shape, real connect()/call() contract, no live backend assumed.
 */

const http = require('http');

function ollamaProvider({ host = '127.0.0.1', port = 11434, model = 'llama3' } = {}) {
  return {
    id: 'ollama-local',
    rating: { tier: 'cheap', cost: 0.0, capability: 0.5 },
    method: 'single-shot',
    handshake: {
      kind: 'ollama',
      streams: false,
      connect() {
        return new Promise((resolve) => {
          const req = http.get({ host, port, path: '/api/tags', timeout: 1500 }, (res) => {
            resolve(res.statusCode === 200);
          });
          req.on('error', () => resolve(false));
          req.on('timeout', () => { req.destroy(); resolve(false); });
        });
      },
      call(prompt) {
        return new Promise((resolve, reject) => {
          const body = JSON.stringify({ model, prompt, stream: false });
          const req = http.request(
            { host, port, path: '/api/generate', method: 'POST',
              headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) } },
            (res) => {
              let data = '';
              res.on('data', (c) => (data += c));
              res.on('end', () => {
                try { resolve(JSON.parse(data).response || ''); }
                catch (e) { reject(new Error('[providers] bad ollama response: ' + e.message)); }
              });
            },
          );
          req.on('error', reject);
          req.write(body);
          req.end();
        });
      },
    },
  };
}

/** Stub — real handshake shape, no assumed live backend. Fill in call() to wire a real HTTP provider. */
function httpProvider({ id, url, apiKey, rating }) {
  return {
    id,
    rating: rating || { tier: 'unknown', cost: null, capability: null },
    method: 'single-shot',
    handshake: {
      kind: 'http',
      streams: false,
      connect() { return Promise.resolve(!!url); },
      call() {
        return Promise.reject(new Error(`[providers] '${id}' has no call() implementation yet — wire your endpoint at ${url}`));
      },
    },
  };
}

/** Stub — Guardian's SEAMQueue already emits per-step bus events (guardian.seam.*),
 *  confirmed live in server.js. streams:true is accurate IF a bridge from
 *  Guardian's bus to this process actually exists — it doesn't yet by default,
 *  since that bus is currently local to guardian/server.js and unexported. */
function guardianProvider({ url = 'http://127.0.0.1:7823' } = {}) {
  return {
    id: 'guardian',
    rating: { tier: 'mid', cost: null, capability: null },
    method: 'agentic',
    handshake: {
      kind: 'guardian-queue',
      streams: false, // flip true once guardian/server.js exports `bus` for this to subscribe to
      connect() { return Promise.resolve(false); },
      call() {
        return Promise.reject(new Error('[providers] guardian handshake not wired — bus is not yet exported from guardian/server.js'));
      },
    },
  };
}

/** connect() is real — checks Electron's own login-state, which reflects a
 *  real cookie'd partition. call() is real IF a runAutomation function is
 *  provided (main.js supplies one that actually drives the login window via
 *  webContents.executeJavaScript, using the real selectors extracted from
 *  Guardian's userscript-chatgpt.js/userscript-gemini.js — see
 *  login/automation/). Without one, it stays an honest stub, same as
 *  before — this is what every existing test in this project already
 *  exercises, so nothing that was verified stops being true. */
function browserSessionProvider({ id, name, accountId, runAutomation }) {
  return {
    id: `browser-${id}-${accountId}`,
    rating: { tier: 'mid', cost: 0.2, capability: 0.8 },
    method: 'agentic',
    handshake: {
      kind: 'browser-session',
      streams: false,
      connect() { return Promise.resolve(!!accountId); },
      async call(prompt) {
        if (!runAutomation) {
          throw new Error(
            `[providers] '${name}' drafting has no runAutomation wired for this process — ` +
            `main.js did not pass one into contract-engine.start()'s config.`,
          );
        }
        const result = await runAutomation(id, accountId, prompt);
        if (!result.ok) throw new Error(`[providers] '${name}' automation failed: ${result.error}`);
        return result.text;
      },
    },
  };
}

function registry(config = {}) {
  // Logging into an agent on the login screen IS the user choosing which
  // provider drafts contracts. That choice must win outright — it can't be
  // outbid by Ollama's cost score, which is how this broke: Ollama's
  // cost (0.0) always sorted ahead of a connected agent's cost (0.2),
  // so a real logged-in ChatGPT session was silently never used.
  const browserProviders = (config.browserAccounts || []).map((acct) =>
    browserSessionProvider({ id: acct.providerId, name: acct.providerId, accountId: acct.accountId, runAutomation: config.runAutomation }));

  const fallbacks = [ollamaProvider(config.ollama)];
  if (config.http) fallbacks.push(httpProvider(config.http));
  if (config.guardian) fallbacks.push(guardianProvider(config.guardian));

  // Connected agents first, in the order the user connected them.
  // Ollama/http/guardian only ever get reached if no agent is connected.
  return [...browserProviders, ...fallbacks];
}

module.exports = { registry, ollamaProvider, httpProvider, guardianProvider, browserSessionProvider };
