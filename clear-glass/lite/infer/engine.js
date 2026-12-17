'use strict';
/**
 * infer/engine.js — the inference engine: each signed-in account is a model, `web:<accountId>`. Plain text in, plain text out.
 * James, 2026-12-11: "like app logins. opens/runs clearglass to login to add it the model server. so we can use it for copilot" ·
 * "no json! least amount of tokens. all cli based. make sure it runs in the background and uses what guardian used to."
 *
 *   GET  /health                 ok
 *   GET  /models                 one line each: web:<id> <provider> <label>
 *   POST /ask?m=web:<id>         body: the prompt     → 200 the reply | 4xx/5xx the reason
 *   GET  /progress?m=web:<id>    characters of the reply so far (the model server's stall check reads it)
 *   POST /login?p=<provider>[&a=<id>]  opens the sign-in window (a new account, or that one)  → web:<id>
 *   POST /logout?m=web:<id>      POST /rename?m=web:<id>&l=<label>
 *
 *   GET  /ledger?since=<seq>     the events after seq: <seq> <ms> <event> <model> <job> <detail>
 *   GET  /jobs                   one line each: <job> <state> <model> <asked_at>
 *   GET  /job?id=<job>           the .job        GET /response?id=<job>    the .response
 *
 * Its drawbridge is the model server's core file, inference/drawbridge/drawbridge.eg (the web_* hooks). James, 2026-12-11: ".command nodes... with
 * events" · "drawbridge is the crf-cie-eg of the relevant system" · "the core.eg file is the drawbridge" · "inference." Every ask is a .job
 * and every answer a .response (infer/records.js), as Clear Glass's downloads manager keeps them: ".job .response. look at clearglass
 * downlaod manager." POST /ask takes &j=<the model server's job id>, kept on both.
 *
 * 127.0.0.1 only, as guardian-lite. One ask at a time per account (one page, one composer); accounts run side by side.
 * host is what main.js gives it (accounts, window, login, logout, rename), so this file never requires electron and is tested
 * with a stand-in host.
 */
const http = require('http');
const { script } = require('./page');
const anchors = require('./anchors');
const { logError, logInfo } = require('../logger');
const path = require('path');
const { ledger } = require('./ledger');
const records = require('./records');
const { getUserDataPath } = require('../paths');

const POLL_MS = 400;
const LIMIT_MS = 300000;   // a reply still growing after five minutes is stopped and said

function createEngine(host, opts = {}) {
  const poll = opts.pollMs || POLL_MS;
  const limit = opts.limitMs || LIMIT_MS;
  const lanes = new Map();     // accountId → the promise its next ask waits on
  const progress = new Map();  // accountId → reply characters so far
  const root = opts.root || getUserDataPath();
  const book = ledger(opts.ledgerFile || path.join(root, 'ledger'));
  const rec = records.create(root);
  const ev = (event, model, job, detail) => book.emit(event, model, job, detail);
  for (const id of rec.interrupted()) ev('ask.failed', '-', id, 'interrupted: Clear Glass Lite stopped while it was asking');
  const ROUTES = new Set(['GET /health', 'GET /models', 'GET /progress', 'GET /ledger', 'GET /jobs', 'GET /job', 'GET /response', 'POST /ask', 'POST /login', 'POST /logout', 'POST /rename']);

  async function account(model) {
    const id = String(model || '').replace(/^web:/, '');
    const a = (await host.accounts()).find(x => x.id === id);
    if (!a) { const e = new Error(`no signed-in account ${model}`); e.code = 404; throw e; }
    return a;
  }

  async function askOnce(a, prompt, j) {
    try { return await asking(a, prompt, j); }
    catch (e) { j.state = 'failed'; j.why = e.message; rec.job(j); ev('ask.failed', j.model, j.id, e.message); throw e; }
  }
  const step = (j, state) => { j.state = state; rec.job(j); };

  async function asking(a, prompt, j) {
    const wc = await host.window(a.provider, a.id);
    const run = (src) => wc.executeJavaScript(src, true);
    const mine = anchors.load()[a.provider] || {};
    const m = j.model;
    await run(script(a.provider, mine));
    const typed = await run(`__cgl.ask(${JSON.stringify(prompt)})`);
    if (typed !== 'typed') return confused(a, wc, typed);
    step(j, 'typed'); ev('ask.typed', m, j.id, `${prompt.length} ch`);
    const start = Date.now();
    let sent = false, began = false;
    progress.set(a.id, 0);
    for (;;) {
      await new Promise(r => setTimeout(r, poll));
      const st = String(await run('__cgl.poll()'));
      const [state, n] = st.split(' ');
      if (state === 'done') {
        const text = await run('__cgl.text()');
        const found = await run('__cgl.found || {}');
        const before = anchors.load()[a.provider] || {};
        anchors.learn(a.provider, null, found);
        for (const r of Object.keys(found)) if (!before[r]) ev('anchor.learned', m, j.id, `${a.provider} ${r} ${found[r]}`);
        progress.delete(a.id);
        j.response = rec.response(j, text, Date.now() - start);   // the source of truth first, then the job that points at it
        step(j, 'done');
        ev('ask.done', m, j.id, `${text.length} ch in ${Date.now() - start} ms`);
        return text;
      }
      if (state === 'failed') return confused(a, wc, n);
      if (!sent && state === 'waiting') { sent = true; step(j, 'sent'); ev('ask.sent', m, j.id, a.provider); }
      if (!began && Number(n) > 0) { began = true; step(j, 'answering'); ev('ask.reply', m, j.id, `first text after ${Date.now() - start} ms`); }
      progress.set(a.id, Number(n) || 0);
      if (Date.now() - start > limit) { progress.delete(a.id); const e = new Error(`the reply was still changing after ${limit / 1000}s`); e.code = 504; throw e; }
    }
  }

  // Nothing found for a role: its learned anchor goes, the window is shown, and the next click on the page names it.
  async function confused(a, wc, role) {
    progress.delete(a.id);
    anchors.forget(a.provider, role);
    try { await host.show(a.provider, a.id); await wc.executeJavaScript(`__cgl.pick(${JSON.stringify(role)})`, true); } catch (_) {}
    watchPick(a, wc);
    const e = new Error(`no ${role} found on ${a.provider}; its window is open: click the ${role === 'reply' ? 'last answer' : role === 'send' ? 'send button' : 'message box'}, then ask again`);
    e.code = 502; throw e;
  }

  function watchPick(a, wc) {
    let left = 120;
    const t = setInterval(async () => {
      try {
        const picked = await wc.executeJavaScript('__cgl.picked', true);
        if (picked && Object.keys(picked).length) { anchors.learn(a.provider, picked, null); for (const r of Object.keys(picked)) ev('anchor.picked', 'web:' + a.id, '-', `${a.provider} ${r} ${picked[r]}`); logInfo('infer', `anchor picked for ${a.provider}: ${Object.keys(picked).join(' ')}`); clearInterval(t); }
      } catch (_) { clearInterval(t); }
      if (--left <= 0) clearInterval(t);
    }, 1000);
    if (t.unref) t.unref();   // a pick waited for never holds the engine's process open
  }

  async function ask(model, prompt, doorJob) {
    const a = await account(model);
    const j = { id: rec.newId(), model: 'web:' + a.id, provider: a.provider, state: 'queued', prompt, asked_at: Date.now(), door_job: doorJob || null };
    rec.job(j);
    ev('ask.queued', j.model, j.id, (doorJob ? 'for ' + doorJob : '-') + (lanes.has(a.id) ? '; behind another ask on this account' : ''));
    const prev = lanes.get(a.id) || Promise.resolve();
    const mine = prev.catch(() => {}).then(() => askOnce(a, prompt, j));
    lanes.set(a.id, mine);
    try { return await mine; } finally { if (lanes.get(a.id) === mine) lanes.delete(a.id); }
  }

  async function models() {
    return (await host.accounts()).map(x => `web:${x.id} ${x.provider} ${x.label || x.id}`).join('\n');
  }

  function body(req) {
    return new Promise((res, rej) => { const c = []; req.on('data', d => c.push(d)); req.on('end', () => res(Buffer.concat(c).toString('utf8'))); req.on('error', rej); });
  }

  async function handle(req, res) {
    const u = new URL(req.url, 'http://x');
    const q = (k) => u.searchParams.get(k) || '';
    const say = (code, text) => { res.writeHead(code, { 'content-type': 'text/plain; charset=utf-8' }); res.end(text == null ? '' : String(text)); };
    try {
      const key = `${req.method} ${u.pathname}`;
      if (!ROUTES.has(key)) return say(404, `no route ${key}`);
      if (key === 'GET /health') return say(200, 'ok');
      if (key === 'GET /models') return say(200, await models());
      if (key === 'GET /ledger') return say(200, book.since(q('since')));
      if (key === 'GET /jobs') return say(200, rec.list().map(n => `${n.id} ${n.payload.state} ${n.payload.model} ${n.payload.asked_at}`).join('\n'));
      if (key === 'GET /job') { const t = rec.readJob(q('id')); return t == null ? say(404, `no job ${q('id')}`) : say(200, t); }
      if (key === 'GET /response') { const t = rec.readResponse(q('id')); return t == null ? say(404, `no response for ${q('id')}`) : say(200, t); }
      if (key === 'GET /progress') return say(200, progress.get(q('m').replace(/^web:/, '')) || 0);
      if (key === 'POST /ask') {
        const prompt = await body(req);
        if (!prompt.trim()) return say(400, 'empty prompt');
        return say(200, await ask(q('m'), prompt, q('j')));
      }
      if (key === 'POST /login') { const id = 'web:' + (await host.login(q('p'), q('a') || null)); ev('login.opened', id, '-', q('p')); return say(200, id); }
      if (key === 'POST /logout') { const a = await account(q('m')); await host.logout(a.provider, a.id); ev('logout.done', q('m'), '-', a.provider); return say(200, 'ok'); }
      if (key === 'POST /rename') { const a = await account(q('m')); await host.rename(a.provider, a.id, q('l')); ev('rename.done', q('m'), '-', q('l')); return say(200, 'ok'); }
      return say(404, `no route ${key}`);
    } catch (e) {
      if (!e.code) logError('infer', e);
      return say(typeof e.code === 'number' ? e.code : 500, e.message);
    }
  }

  let server = null;
  return {
    ask, models, progress, handle, ledger: book, records: rec, emit: ev,
    start(port) {
      return new Promise((resolve, reject) => {
        server = http.createServer((q, s) => { handle(q, s); });
        server.once('error', reject);
        server.listen(port, '127.0.0.1', () => resolve(server.address().port));
      });
    },
    stop() { return new Promise(r => (server ? server.close(() => r()) : r())); },
  };
}

module.exports = { createEngine };
