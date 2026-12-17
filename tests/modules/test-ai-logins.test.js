'use strict';
/**
 * tests/modules/test-ai-logins.test.js — AC18 (0.60.861; a2 0.60.862): each provider login is a model under the chat bar, asked in its own window
 * through its bookmark's macro. The door is Emerge (clear-glass/src/ai/door.eg, built); these run the bridge's methods that carry out its acts.
 * James Brooks, 2026-12-10: "adding in the copiliot settings all the provider logins, each login add to the models to can switch to under the chat
 * bar" · "guardian needs to be retired".
 *
 *   AIL-01  logins and models: a signed-in login (a sign-in cookie on the provider's site) whose bookmark has its macro is a model
 *   AIL-02  login: the account, its bookmark (linked, tagged model), the seeded "ask <provider>" macro bound to it, the site's ClearDriver
 *           settings (never over his own), its window; a provider with no seed gets the account, bookmark and window
 *   AIL-03  the reading script Emerge writes, run in a stand-in ChatGPT page (jsdom): count, busy, the newest text
 *   AIL-04  ask: the bridge carries out door.eg's steps; the bookmark's macro pastes his words and sends; the NEW reply read once settled
 *   AIL-05  sign out clears the jar and unlinks, the account and bookmark kept; rename
 *   AIL-09  the driver's paste (at once, his words only; insertText stays paced); a bookmark's macro needing his words waits on open
 *   AIL-06  the chat: Settings › Logins and SIGNED IN reach Clear Glass's routes; picking a login answers through it (own data folder)
 *   AIL-07  the chat page: SIGNED IN in the menu, the Logins tab in ⚙, each act posting to /logins (rendered in jsdom)
 *   AIL-08  the account window's page runs in the account's jar; the routes and command row exist
 * No Electron here: the windows and jars are stand-ins; the live sign-in and ask are his machine's.
 */
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const ROOT = path.join(__dirname, '..', '..');

let passed = 0, failed = 0;
async function t(id, desc, fn) {
  try { await fn(); passed++; console.log(`  ✓ ${id} ${desc}`); }
  catch (e) { failed++; console.log(`  ✗ ${id} ${desc}\n    ${(e && e.stack || e).toString().split('\n').slice(0, 4).join('\n    ')}`); }
}

const Bridge = require(path.join(ROOT, 'clear-glass/src/ipc/bridge.js'));
const { JSDOM } = require('jsdom');

/** a ChatGPT-like page: a chat box and a send button; sending adds a streaming reply a moment later, then settles it */
function fakeChatGPT({ reply = 'Four.', composer = true, old = 'an old answer', tickMs = 15 } = {}) {
  const dom = new JSDOM(`<!doctype html><body><div id="log"><div data-message-author-role="assistant">${old}</div></div>
    ${composer ? '<textarea id="prompt-textarea"></textarea><button data-testid="send-button">Send</button>' : ''}</body>`, { runScripts: 'outside-only' });
  const d = dom.window.document; const sent = [];
  const b = d.querySelector('button');
  if (b) b.addEventListener('click', () => {
    sent.push(d.querySelector('textarea').value);
    setTimeout(() => {   // a real page shows its reply a moment after sending: until then the old answer is the last one on the page
      const m = d.createElement('div'); m.setAttribute('data-message-author-role', 'assistant'); m.setAttribute('data-is-streaming', 'true'); m.textContent = '';
      d.getElementById('log').appendChild(m);
      let i = 0; const words = reply.split(' ');
      const tick = () => { if (i < words.length) { m.textContent = words.slice(0, ++i).join(' '); setTimeout(tick, tickMs); } else m.removeAttribute('data-is-streaming'); };
      setTimeout(tick, tickMs);
    }, 120);
  });
  return { dom, sent };
}

/** the bridge's own AI methods (_aiWorld, _aiAct, _aiRun, _aiView, the built Emerge door) on stand-in stores, windows and jars: nothing real */
function stand({ cookies = {}, pageFor = () => null } = {}) {
  const accounts = new Map(); let n = 0; const opened = [], cleared = [], macroRuns = [];
  const options = {
    listAccounts: () => [...accounts.values()].map(a => ({ ...a })),
    getAccount: (id) => (accounts.has(id) ? { ...accounts.get(id) } : null),
    createAccount: ({ label, agentKeys = [] }) => { const a = { id: `acc-${++n}`, label, agentKeys: [...agentKeys] }; accounts.set(a.id, a); return { ...a }; },
    updateAccount: (id, u) => { const a = accounts.get(id); if (!a) return { error: 'no account' }; Object.assign(a, u); return { ...a }; },
    linkAgent: (id, k) => { const a = accounts.get(id); if (!a.agentKeys.includes(k)) a.agentKeys.push(k); return { ...a }; },
    unlinkAgent: (id, k) => { const a = accounts.get(id); a.agentKeys = a.agentKeys.filter(x => x !== k); return { ...a }; },
  };
  const marks = []; let m = 0;
  const bookmarks = {
    list: () => marks.map(x => ({ ...x })),
    add: ({ url, title, agentId, tags }) => { const bk = { id: `bk-${++m}`, url, title, agentId, tags: [...tags], accountId: null, macro: null }; marks.push(bk); return { bookmark: bk, added: true }; },
    linkState: ({ id, accountId }) => { const bk = marks.find(x => x.id === id); bk.accountId = accountId; return { bookmark: bk }; },
    bindMacro: ({ id, macro }) => { const bk = marks.find(x => x.id === id); if (!bk) return { error: 'no bookmark' }; bk.macro = macro; return { bookmark: bk, bound: true }; },
  };
  const sites = {};
  const siteSettings = { getAllForOrigin: (u) => ({ ...(sites[new URL(u).origin] || {}) }), set: (u, k, v) => { (sites[new URL(u).origin] ||= {})[k] = v; } };
  const macros = new Map();
  const macroTool = { execute: async (a) => (a.action === 'list' ? { ok: true, macros: [...macros.values()].map(x => ({ name: x.name, params: x.params })) }
    : a.action === 'create' ? (macros.set(a.name, { name: a.name, params: a.params, steps: a.steps }), { ok: true }) : { error: 'no' }) };
  const pagesOpen = new Map();
  const b = Object.create(Bridge.prototype);
  Object.assign(b, { options, bookmarks, siteSettings, macroTool, postEvent: () => {},
    openFn: async (d) => { opened.push(d); const pg = pageFor(d.agentId); if (pg) pagesOpen.set(d.agentId, pg); },
    dom: { _getWebContents: (id) => pagesOpen.get(id) || null },
    driver: { exec: async ({ agentId, action, code }) => { assert.strictEqual(action, 'eval'); return { result: pagesOpen.get(agentId).dom.window.eval(code) }; } },
    _aiJar: (id) => ({ cookies: { get: async () => cookies[id] || [] }, clearStorageData: async () => { cleared.push(id); cookies[id] = []; } }),
    // the macro run, as the driver would: each seeded step on the page (wait_for, paste at once, click)
    runMacroAsPerson: async ({ name, agentId, params }) => {
      macroRuns.push({ name, agentId, params }); const mac = macros.get(name); if (!mac) return { error: `no macro named "${name}"` };
      const pg = pagesOpen.get(agentId); const d = pg.dom.window.document;
      for (const st of mac.steps) {
        const el = d.querySelector(st.data.selector); if (!el) return { error: `${st.action}: ${st.data.selector} not on the page` };
        if (st.action === 'paste') el.value = String(st.data.text).replace(/\{\{(\w+)\}\}/g, (_, k) => params[k]);
        if (st.action === 'click') el.click();
      }
      return { ok: true };
    } });
  return { b, accounts, opened, cleared, cookies, pagesOpen, marks, sites, macros, macroRuns };
}
const SIGNED = (domain) => [{ name: '__Secure-next-auth.session-token', domain }, { name: '_cfuvid', domain }];

async function run() {
  console.log('AC18 provider logins as models (0.60.861, a2 0.60.862: bookmarks, their macro, the door in Emerge)');

  await t('AIL-01', 'logins and models: a signed-in login whose bookmark has its macro is a model; signed out, or a callback cookie, is not', async () => {
    const s = stand();
    const a = (await s.b._aiRun('login', { provider: 'chatgpt' })).accountId;
    const h = (await s.b._aiRun('login', { provider: 'chatgpt' })).accountId;
    s.cookies[a] = SIGNED('.chatgpt.com');
    s.cookies[h] = [{ name: '_cfuvid', domain: '.chatgpt.com' }, { name: '__Secure-next-auth.callback-url', domain: 'chatgpt.com' }];
    const L = await s.b._aiView('logins');
    const cg = L.logins.find(x => x.provider === 'chatgpt');
    assert.strictEqual(JSON.stringify(cg.accounts.map(x => [x.label, x.signedIn, x.macro])), JSON.stringify([['ChatGPT', true, 'ask chatgpt'], ['ChatGPT 2', false, 'ask chatgpt']]), 'a callback cookie is not a sign-in');
    assert.strictEqual(L.logins.find(x => x.provider === 'claude').askable, false, 'Claude: Clear Glass seeds no macro for it');
    const M = await s.b._aiView('models');
    assert.strictEqual(JSON.stringify(M.models.map(m => [m.id, m.label])), JSON.stringify([[`web:${a}`, 'ChatGPT · ChatGPT']]));
    s.cookies[a] = [{ name: '__Secure-next-auth.session-token', domain: '.example.com' }];
    assert.strictEqual((await s.b._aiView('models')).models.length, 0, 'a sign-in on another site does not count');
  });

  await t('AIL-02', 'login: the account, its bookmark (linked, tagged model), the seeded macro bound to it, the site\'s ClearDriver settings, its window', async () => {
    const s = stand();
    const r1 = await s.b._aiRun('login', { provider: 'chatgpt' });
    const r2 = await s.b._aiRun('login', { provider: 'chatgpt' });
    assert.ok(r1.ok && r2.ok, JSON.stringify(r1));
    assert.strictEqual(JSON.stringify([r1.label, r2.label]), JSON.stringify(['ChatGPT', 'ChatGPT 2']));
    const bk = s.marks.find(x => x.accountId === r1.accountId);
    assert.ok(bk && bk.url === 'https://chatgpt.com' && bk.tags.includes('model') && bk.agentId === `acct-${r1.accountId}` && bk.macro === 'ask chatgpt');
    assert.strictEqual(s.macros.size, 1, 'the seeded macro is made once, then reused');
    assert.deepStrictEqual(s.macros.get('ask chatgpt').steps.map(x => x.action), ['wait_for', 'paste', 'wait_for', 'click']);
    assert.strictEqual(s.sites['https://chatgpt.com']['cleardriver.allowed'], true);
    assert.match(s.sites['https://chatgpt.com']['cleardriver.answer'], /data-message-author-role/);
    assert.strictEqual(JSON.stringify(s.opened), JSON.stringify([{ agentId: `acct-${r1.accountId}`, url: 'https://chatgpt.com' }, { agentId: `acct-${r2.accountId}`, url: 'https://chatgpt.com' }]));
    s.sites['https://chatgpt.com']['cleardriver.answer'] = '.his-own';
    const again = await s.b._aiRun('login', { provider: 'chatgpt', accountId: r1.accountId });
    assert.ok(again.ok && again.accountId === r1.accountId && s.accounts.size === 2 && s.marks.length === 2, 'Open/Sign in reuses the login and its bookmark');
    assert.strictEqual(s.sites['https://chatgpt.com']['cleardriver.answer'], '.his-own', 'his own setting is never written over');
    const c = await s.b._aiRun('login', { provider: 'claude' });
    assert.ok(c.ok && /seeds none for Claude/.test(c.said) && s.marks.some(x => x.accountId === c.accountId && x.macro === null));
    assert.match((await s.b._aiRun('login', { provider: 'nope' })).error, /no provider/);
  });

  await t('AIL-03', 'the reading script (from Emerge) in a stand-in page: how many answers, busy, the newest text', async () => {
    const f = fakeChatGPT({ old: 'first answer' });
    const s = stand({ pageFor: () => f });
    const a = (await s.b._aiRun('login', { provider: 'chatgpt' })).accountId;
    s.cookies[a] = SIGNED('.chatgpt.com');
    const st = s.b._aiDoor().start('ask', await s.b._aiWorld(), { model: `web:${a}`, prompt: 'x' });
    const read = s.b._aiDoor().next(st.st, { ok: true, open: true });
    assert.strictEqual(read.act.do, 'read');
    assert.strictEqual(JSON.stringify(f.dom.window.eval(read.act.code)), JSON.stringify({ count: 1, busy: false, text: 'first answer' }));
  });

  await t('AIL-04', 'ask: its window, the answers counted, the bookmark\'s macro pastes his words and sends, the NEW reply read once settled; refusals say why', async () => {
    // each word a second apart, still streaming between them: a half-written answer sits still across polls, and is not the answer
    const f = fakeChatGPT({ reply: 'Hello James.', tickMs: 1000 });
    const s = stand({ pageFor: () => f });
    const a = (await s.b._aiRun('login', { provider: 'chatgpt' })).accountId;
    s.opened.length = 0; s.pagesOpen.clear();
    s.cookies[a] = SIGNED('.chatgpt.com');
    const r = await s.b._aiRun('ask', { model: `web:${a}`, prompt: 'say hello' });
    assert.strictEqual(JSON.stringify(r), JSON.stringify({ ok: true, text: 'Hello James.', model: `web:${a}`, label: 'ChatGPT · ChatGPT' }));
    assert.strictEqual(JSON.stringify(f.sent), JSON.stringify(['say hello']), 'his words, through the bookmark\'s macro');
    assert.strictEqual(JSON.stringify(s.macroRuns.map(x => [x.name, x.agentId])), JSON.stringify([['ask chatgpt', `acct-${a}`]]));
    assert.strictEqual(JSON.stringify(s.opened), JSON.stringify([{ agentId: `acct-${a}`, url: 'https://chatgpt.com' }]), 'asked in the login\'s own window');
    s.sites['https://chatgpt.com']['cleardriver.allowed'] = false;
    assert.match((await s.b._aiRun('ask', { model: `web:${a}`, prompt: 'x' })).why, /ClearDriver is off/);
    s.sites['https://chatgpt.com']['cleardriver.allowed'] = true;
    s.cookies[a] = [];
    assert.match((await s.b._aiRun('ask', { model: `web:${a}`, prompt: 'x' })).why, /not a signed-in login .* Logins/);
    s.cookies[a] = SIGNED('.chatgpt.com'); s.macros.clear();
    assert.match((await s.b._aiRun('ask', { model: `web:${a}`, prompt: 'x' })).why, /no macro named "ask chatgpt"/);
  });

  await t('AIL-05', 'sign out clears the jar and unlinks the provider, the account and its bookmark kept; rename', async () => {
    const s = stand();
    const a = (await s.b._aiRun('login', { provider: 'chatgpt' })).accountId;
    s.b.options.linkAgent(a, 'gemini');
    s.cookies[a] = SIGNED('.chatgpt.com');
    const r = await s.b._aiRun('logout', { accountId: a, provider: 'chatgpt' });
    assert.ok(r.ok); assert.deepStrictEqual(s.cleared, [a]);
    assert.deepStrictEqual(s.b.options.getAccount(a).agentKeys, ['gemini'], 'kept, unlinked from that provider only');
    assert.strictEqual(s.marks.length, 1, 'its bookmark is kept');
    assert.strictEqual((await s.b._aiView('models')).models.length, 0);
    assert.strictEqual((await s.b._aiRun('rename', { accountId: a, label: ' personal ' })).label, 'personal');
    assert.match((await s.b._aiRun('rename', { accountId: a, label: '' })).error, /a name is needed/);
    assert.match((await s.b._aiRun('logout', { accountId: 'gone' })).error, /no account/);
  });

  await t('AIL-09', 'the driver\'s paste puts his words in at once (no paced keys); a bookmark\'s macro that needs his words waits when the bookmark opens', async () => {
    const Driver = require(path.join(ROOT, 'clear-glass/src/driver/index.js'));
    const f = fakeChatGPT();
    const d = Object.create(Driver.prototype); const keys = [];
    const wc = { executeJavaScript: async (code) => f.dom.window.eval(code), sendInputEvent: (e) => keys.push(e), insertText: async (t) => { const el = f.dom.window.document.activeElement; el.value += t; } };
    Object.assign(d, { _getWebContents: () => wc, _sleep: async () => {}, _humanType: async () => { throw new Error('paste must not type key by key'); } });
    const r = await d._paste('acct-1', { selector: '#prompt-textarea', text: 'what is 2+2?' });
    assert.strictEqual(r.shown, 'what is 2+2?'); assert.strictEqual(keys.length, 0, 'no keys sent');
    await assert.rejects(() => d._insertText('acct-1', { selector: '#prompt-textarea', text: 'x' }), /must not type/, 'insertText stays paced');
    assert.match(fs.readFileSync(path.join(ROOT, 'clear-glass/src/driver/index.js'), 'utf8'), /case 'paste':\s+return this\._paste\(agentId, args\);/);
    assert.deepStrictEqual(require(path.join(ROOT, 'lib/agent-tools/tools/browser/browser-action.js')).driverCall('paste', { selector: 's', text: 't' }), { action: 'paste', selector: 's', text: 't' });
    const b = Object.create(Bridge.prototype); const asked = [];
    b.macroTool = { execute: async (a) => { asked.push(a); return { ok: true, macro: { name: a.name, params: ['prompt'] } }; } };
    const w = await b.runMacroAsPerson({ name: 'ask chatgpt', agentId: 'acct-1', onOpen: true });
    assert.ok(w.ok && w.ran === false && /runs when you ask from Copilot's chat \(it needs your prompt\)/.test(w.waits), JSON.stringify(w));
    assert.strictEqual(JSON.stringify(asked), JSON.stringify([{ action: 'get', name: 'ask chatgpt' }]), 'only looked at, never run');
  });

  // CGE5 0.60.890 (expands AIL-06, 2026-12-11): the chat reaches the logins through the model server (inference's door: /api/web/* in plain text,
  // a web ask as a job), never Clear Glass's own port. James, 2026-12-11: "opens/runs clearglass to login to add it the model server. so we can
  // use it for copilot" · "no json! least amount of tokens." A stand-in model server here; the door's own web path is inference/test/web.test.eg.
  const glassSaw = [];
  const MODELS = [{ id: 'web:acc-1', label: 'ChatGPT · work', provider: 'chatgpt', accountId: 'acc-1' }];
  const jobs = new Map();
  const door = http.createServer(async (req, res) => {
    let body = ''; for await (const c of req) body += c; glassSaw.push([req.method, req.url, body]);
    const text = (code, t) => { res.writeHead(code, { 'content-type': 'text/plain' }); res.end(t); };
    const json = (o) => { res.setHeader('content-type', 'application/json'); res.end(JSON.stringify(o)); };
    if (req.url === '/api/web/models') return text(200, 'web:acc-1 chatgpt work');
    if (req.url.startsWith('/api/web/login')) return text(200, 'web:acc-2');
    if (req.url.startsWith('/api/web/logout') || req.url.startsWith('/api/web/rename')) return text(200, 'ok');
    if (req.url === '/api/jobs' && req.method === 'POST') { const b = JSON.parse(body); const id = 'job-' + (jobs.size + 1); jobs.set(id, { status: 'complete', result: 'Answer from the login.', model: b.model, prompt: b.prompt }); return json({ ok: true, jobId: id }); }
    if (req.url.startsWith('/api/jobs/')) { const j = jobs.get(req.url.slice(10)); return json(j ? { ok: true, job: j } : { ok: false }); }
    text(404, 'no route');
  });
  await new Promise(r => door.listen(0, '127.0.0.1', r));
  const chatDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ail-chat-'));
  process.env.INFERENCE_PORT = String(door.address().port);
  process.env.NEXUS_CHAT_DATA = chatDir;
  const chat = require(path.join(ROOT, 'inference/copilot/chat/server.js'));
  const srv = http.createServer(chat.handle); await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const C = (method, p, body) => new Promise((ok, no) => { const b = body ? JSON.stringify(body) : null;
    const q = http.request({ host: '127.0.0.1', port: srv.address().port, path: p, method, headers: b ? { 'content-type': 'application/json', 'content-length': Buffer.byteLength(b) } : {} },
      (r) => { let t = ''; r.on('data', (c) => t += c); r.on('end', () => { try { ok(JSON.parse(t)); } catch (_) { ok(t); } }); }); q.on('error', no); if (b) q.write(b); q.end(); });

  await t('AIL-06', 'the chat: Logins and SIGNED IN reach the model server\'s web routes (plain text); a picked login answers as a job; its own data folder only', async () => {
    const L = await C('GET', '/logins');
    assert.strictEqual(L.logins.find((l) => l.provider === 'chatgpt').accounts[0].label, 'work');
    assert.deepStrictEqual(L.logins.map((l) => l.provider), ['claude', 'chatgpt', 'gemini', 'perplexity']);
    const r = await C('POST', '/logins', { op: 'login', provider: 'chatgpt' });
    assert.ok(r.ok && r.said === 'web:acc-2', JSON.stringify(r));
    assert.ok(glassSaw.some(([m, u]) => m === 'POST' && u === '/api/web/login?p=chatgpt'), 'the op is the route, the provider its query');
    assert.match((await C('POST', '/logins', { op: 'delete' })).error, /login, logout or rename/);
    const ag = await C('GET', '/agents');
    assert.strictEqual(JSON.stringify(ag.web), JSON.stringify(MODELS));
    assert.strictEqual((await C('POST', '/pick', { web: 'web:acc-1' })).agent, 'web:acc-1');
    const said = await C('POST', '/say', { text: 'what is up?' });
    assert.strictEqual(said.reply, 'Answer from the login.'); assert.strictEqual(said.replyBy, 'ChatGPT · work');
    const asked = [...jobs.values()][0];
    assert.ok(asked && asked.model === 'web:acc-1' && asked.prompt === 'what is up?', 'only his words go to the login, as a job');
    await C('POST', '/logins', { op: 'logout', provider: 'chatgpt', accountId: 'acc-1' });
    assert.ok(glassSaw.some(([m, u]) => m === 'POST' && u === '/api/web/logout?m=web:acc-1'));
    assert.strictEqual(JSON.parse(fs.readFileSync(path.join(chatDir, 'state.json'), 'utf8')).agent, 'nexus', 'signing out the login in use goes back to Nexus');
    const comps = path.join(chatDir, 'inference', 'copilot', 'data', 'compartments');
    assert.ok(fs.existsSync(comps) && fs.readdirSync(comps).length > 0, 'the turns went to a chat compartment in the test\'s own folder, never his');
  });

  await t('AIL-07', 'the chat page: SIGNED IN in the menu under the chat bar, ⚙ › Logins, each act posting to /logins (rendered in jsdom)', async () => {
    const html = fs.readFileSync(path.join(ROOT, 'inference/copilot/chat/index.html'), 'utf8');
    const posts = [];
    const LOG = { ok: true, logins: [{ provider: 'chatgpt', name: 'ChatGPT', askable: true, accounts: [{ id: 'acc-1', label: 'work', signedIn: true }] },
      { provider: 'gemini', name: 'Gemini', askable: true, accounts: [] }, { provider: 'claude', name: 'Claude', askable: false, accounts: [] }] };
    const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'http://127.0.0.1/', beforeParse(w) {
      w.fetch = async (u, o = {}) => { const b = o.body ? JSON.parse(o.body) : null; if (o.method === 'POST') posts.push([u, b]);
        const J = (x) => ({ ok: true, status: 200, json: async () => x, text: async () => JSON.stringify(x), body: null });
        if (u === '/agents') return J({ current: 'nexus', model: 'm1', models: [{ id: 'm1', label: '3b' }], web: MODELS, agents: [{ id: 'nexus', label: 'Nexus' }], names: {} });
        if (u === '/logins' && o.method !== 'POST') return J(LOG);
        if (u === '/logins') return J({ ok: true });
        if (u === '/personas') return J({ active: null, profiles: {} });
        if (String(u).startsWith('/history')) return J({ inputs: [] });
        return J({ ok: true });
      };
      w.EventSource = function () { return { close() {}, addEventListener() {} }; };
      w.HTMLElement.prototype.scrollIntoView = function () {};
    } });
    const w = dom.window, d = w.document;
    await new Promise(r => setTimeout(r, 150));
    d.getElementById('who').onclick({ stopPropagation() {} });
    const menu = d.getElementById('slash');
    assert.match(menu.textContent, /SIGNED IN/);
    const web = menu.querySelector('[data-web="web:acc-1"]');
    assert.ok(web && /ChatGPT · work/.test(web.textContent), 'the login is a model under the chat bar');
    await web.onclick(); await new Promise(r => setTimeout(r, 30));
    assert.ok(posts.some(([u, b]) => u === '/pick' && b.web === 'web:acc-1'));
    const gear = [...d.querySelectorAll('button')].find(b => b.textContent === '⚙');
    gear.onclick({ stopPropagation() {} });   // ⚙ opens its menu (Personalities, Logins, Archived Chats)
    d.querySelector('#cmenu [data-s="l"]').onclick(); await new Promise(r => setTimeout(r, 50));
    const pane = [...d.querySelectorAll('div')].find(x => x.querySelector && x.querySelector('[data-provider="chatgpt"]') && x.style.position === 'fixed');
    assert.ok(pane, 'the Logins tab is drawn');
    assert.match(pane.querySelector('[data-provider="chatgpt"]').textContent, /work.*signed in · a model under the chat bar.*Sign out.*\+ Add another account/s);
    assert.match(pane.querySelector('[data-provider="gemini"]').textContent, /Log in/);
    assert.match(pane.querySelector('[data-provider="claude"]').textContent, /sign-in only/);
    await pane.querySelector('[data-p="login:gemini"]').onclick(); await new Promise(r => setTimeout(r, 30));
    assert.ok(posts.some(([u, b]) => u === '/logins' && b.op === 'login' && b.provider === 'gemini'));
    await d.querySelector('[data-p="logout:chatgpt:acc-1"]').onclick(); await new Promise(r => setTimeout(r, 30));
    assert.ok(posts.some(([u, b]) => u === '/logins' && b.op === 'logout' && b.accountId === 'acc-1' && b.provider === 'chatgpt'));
    w.close();
  });

  await t('AIL-08', 'an account window\'s page runs in the account\'s jar; the routes and the command row exist', async () => {
    const src = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
    assert.match(src('clear-glass/src/main/index.js'), /\.\.\.\(!Compartment && accountIdOfWindow\(agentId\) \? \{ wvPartition: partition \} : \{\}\)/);
    const br = src('clear-glass/src/ipc/bridge.js');
    for (const r of ["get('/cli/ai/logins'", "get('/cli/ai/models'", "['login', 'logout', 'rename', 'ask']) this.app.post(`/cli/ai/${op}`"]) assert.ok(br.includes(r), r);
    assert.match(br, /_aiJar\(id\) \{ return require\('electron'\)\.session\.fromPartition\(`persist:agent-acct-\$\{id\}`\)/, 'the door reads the same jar the window\'s page uses');
    assert.ok(!fs.existsSync(path.join(ROOT, 'clear-glass/src/ai/door.js')) && !fs.existsSync(path.join(ROOT, 'clear-glass/src/ai/pages.js')), 'no hand-written JS door: door.eg, built');
    const R = require(path.join(ROOT, 'raid/pipeline/idearium/cli/route-commands.js'));
    const row = (R.SPEC || R).find(r => r.key === 'glass.ai');
    assert.ok(row); assert.strictEqual(JSON.stringify(row.req({ args: ['models'], flags: {} })), JSON.stringify({ system: 'clear-glass', method: 'GET', path: '/cli/ai/models' }));
  });

  srv.close(); door.close();
  try { fs.rmSync(chatDir, { recursive: true, force: true }); } catch (_) {}
  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
}
run();
