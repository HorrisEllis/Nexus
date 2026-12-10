'use strict';
/**
 * tests/modules/test-ai-logins.test.js — AC18 (0.60.843): each provider login is a model under the chat bar, asked in its own window.
 * James Brooks, 2026-12-10: "adding in the copiliot settings all the provider logins, each login add to the models to can switch to under the chat
 * bar" · "guardian needs to be retired".
 *
 *   AIL-01  logins and models: from the accounts and each login's jar (a sign-in cookie on the provider's site); signed out is no model
 *   AIL-02  login: a new login is an account linked to the provider, named "ChatGPT", then "ChatGPT 2"; its window opens on the provider
 *   AIL-03  the page script, run in a stand-in ChatGPT page (jsdom): types, sends, waits, reads the NEW reply; no chat box is said
 *   AIL-04  ask through the door: the login's window, the script, the answer; signed out or unknown is refused with the way to sign in
 *   AIL-05  sign out clears the jar and unlinks, the account kept; rename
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

const door = require(path.join(ROOT, 'clear-glass/src/ai/door.js'));
const pages = require(path.join(ROOT, 'clear-glass/src/ai/pages.js'));
const SH = require(path.join(ROOT, 'clear-glass/src/cookies/session-hub.js'));
const { JSDOM } = require('jsdom');

const PROVIDERS = [
  { id: 'chatgpt', name: 'ChatGPT', url: 'https://chatgpt.com', hosts: ['chatgpt.com', 'chat.openai.com'] },
  { id: 'gemini', name: 'Gemini', url: 'https://gemini.google.com', hosts: ['gemini.google.com'] },
  { id: 'claude', name: 'Claude', url: 'https://claude.ai', hosts: ['claude.ai'] },
];

/** a ChatGPT-like page: a textarea and a send button; sending adds a streaming reply, then settles it */
function fakeChatGPT({ reply = 'Four.', composer = true, old = 'an old answer' } = {}) {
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
    const tick = () => { if (i < words.length) { m.textContent = words.slice(0, ++i).join(' '); setTimeout(tick, 15); } else m.removeAttribute('data-is-streaming'); };
    setTimeout(tick, 15);
    }, 120);
  });
  return { dom, sent, wc: { executeJavaScript: (src) => dom.window.eval(src.replace(/setTimeout\(r, 500\)/g, 'setTimeout(r, 20)')) } };
}

/** stand-in deps for the door: an account store, jars, windows */
function stand({ cookies = {}, pageFor = () => null } = {}) {
  const accounts = new Map(); let n = 0; const opened = [], cleared = [];
  const options = {
    listAccounts: () => [...accounts.values()].map(a => ({ ...a })),
    getAccount: (id) => (accounts.has(id) ? { ...accounts.get(id) } : null),
    createAccount: ({ label, agentKeys = [] }) => { const a = { id: `acc-${++n}`, label, agentKeys: [...agentKeys] }; accounts.set(a.id, a); return { ...a }; },
    updateAccount: (id, u) => { const a = accounts.get(id); if (!a) return { error: 'no account' }; Object.assign(a, u); return { ...a }; },
    linkAgent: (id, k) => { const a = accounts.get(id); if (!a.agentKeys.includes(k)) a.agentKeys.push(k); return { ...a }; },
    unlinkAgent: (id, k) => { const a = accounts.get(id); a.agentKeys = a.agentKeys.filter(x => x !== k); return { ...a }; },
  };
  const pagesOpen = new Map();
  const deps = { options, providers: () => PROVIDERS, stepMs: 5,
    open: async (d) => { opened.push(d); const wc = pageFor(d.agentId); if (wc) pagesOpen.set(d.agentId, wc); return {}; },
    pageOf: (agentId) => pagesOpen.get(agentId) || null,
    cookiesOf: async (id) => cookies[id] || [], clearJar: async (id) => { cleared.push(id); cookies[id] = []; },
    isAuthCookie: SH.isAuthCookie, siteOf: SH.siteOf, postEvent: () => {} };
  return { deps, accounts, opened, cleared, cookies, pagesOpen };
}
const SIGNED = (domain) => [{ name: '__Secure-next-auth.session-token', domain }, { name: '_cfuvid', domain }];

async function run() {
  console.log('AC18 provider logins as models (0.60.843)');

  await t('AIL-01', 'logins and models: from the accounts and each login\'s jar; signed out is no model', async () => {
    const s = stand();
    const a = s.deps.options.createAccount({ label: 'work', agentKeys: ['chatgpt'] });
    const b = s.deps.options.createAccount({ label: 'home', agentKeys: ['chatgpt'] });
    const g = s.deps.options.createAccount({ label: 'me', agentKeys: ['gemini'] });
    s.deps.options.createAccount({ label: 'bank', agentKeys: [] });
    s.cookies[a.id] = SIGNED('.chatgpt.com');
    s.cookies[b.id] = [{ name: '_cfuvid', domain: '.chatgpt.com' }, { name: '__Secure-next-auth.callback-url', domain: 'chatgpt.com' }];
    s.cookies[g.id] = [{ name: '__Secure-1PSID', domain: '.google.com' }];
    const L = await door.logins(s.deps);
    assert.ok(L.ok);
    const cg = L.logins.find(x => x.provider === 'chatgpt');
    assert.strictEqual(JSON.stringify(cg.accounts.map(x => [x.label, x.signedIn])), JSON.stringify([['work', true], ['home', false]]), 'a callback cookie is not a sign-in');
    assert.strictEqual(L.logins.find(x => x.provider === 'claude').askable, false, 'Claude: sign-in only until its page has a script');
    const M = await door.models(s.deps);
    assert.strictEqual(JSON.stringify(M.models.map(m => [m.id, m.label])), JSON.stringify([[`web:${a.id}`, 'ChatGPT · work'], [`web:${g.id}`, 'Gemini · me']]));
    s.cookies[a.id] = [{ name: '__Secure-next-auth.session-token', domain: '.example.com' }];
    assert.ok(!(await door.models(s.deps)).models.some(m => m.accountId === a.id), 'a sign-in on another site does not count');
  });

  await t('AIL-02', 'login: a new login is an account linked to the provider ("ChatGPT", then "ChatGPT 2"); its own window opens on the provider', async () => {
    const s = stand();
    const r1 = await door.login(s.deps, { provider: 'chatgpt' });
    const r2 = await door.login(s.deps, { provider: 'chatgpt' });
    assert.ok(r1.ok && r2.ok);
    assert.strictEqual(JSON.stringify([r1.label, r2.label]), JSON.stringify(['ChatGPT', 'ChatGPT 2']));
    assert.deepStrictEqual(s.deps.options.getAccount(r1.accountId).agentKeys, ['chatgpt']);
    assert.strictEqual(JSON.stringify(s.opened), JSON.stringify([{ agentId: `acct-${r1.accountId}`, url: 'https://chatgpt.com' }, { agentId: `acct-${r2.accountId}`, url: 'https://chatgpt.com' }]));
    const again = await door.login(s.deps, { provider: 'chatgpt', accountId: r1.accountId });
    assert.ok(again.ok && again.accountId === r1.accountId && s.accounts.size === 2, 'Open/Sign in on a login reuses it');
    const g = await door.login(s.deps, { provider: 'gemini', accountId: r1.accountId });
    assert.deepStrictEqual(s.deps.options.getAccount(g.accountId).agentKeys, ['chatgpt', 'gemini'], 'the same account can log in to another provider');
    assert.match((await door.login(s.deps, { provider: 'nope' })).error, /no provider/);
  });

  await t('AIL-03', 'the page script in a stand-in ChatGPT page: types, sends, waits for the reply to settle, reads the NEW one; no chat box is said', async () => {
    const f = fakeChatGPT({ reply: 'Two plus two is four.' });
    const r = await f.dom.window.eval(pages.askScript('chatgpt', 'what is 2+2?', { pollMs: 20, answerMs: 5000 }));
    assert.strictEqual(JSON.stringify(f.sent), JSON.stringify(['what is 2+2?']));
    assert.strictEqual(JSON.stringify(r), JSON.stringify({ ok: true, text: 'Two plus two is four.' }), 'the whole new reply, never the old one or a half-written one');
    const none = fakeChatGPT({ composer: false });
    const r2 = await none.dom.window.eval(pages.askScript('chatgpt', 'hi', { composerMs: 100, pollMs: 20 }));
    assert.strictEqual(r2.ok, false); assert.match(r2.error, /chat box never appeared/);
    assert.throws(() => pages.askScript('perplexity', 'x'), /cannot ask perplexity's page yet/);
    assert.deepStrictEqual(pages.ASKABLE, ['chatgpt', 'gemini']);
  });

  await t('AIL-04', 'ask through the door: its own window opens, the script runs there, the answer comes back; signed out is refused with where to sign in', async () => {
    const fake = fakeChatGPT({ reply: 'Hello James.' });
    const s = stand({ pageFor: () => fake.wc });
    const a = s.deps.options.createAccount({ label: 'work', agentKeys: ['chatgpt'] });
    s.cookies[a.id] = SIGNED('.chatgpt.com');
    const r = await door.ask(s.deps, { model: `web:${a.id}`, prompt: 'say hello', timeoutMs: 5000 });
    assert.strictEqual(JSON.stringify(r), JSON.stringify({ ok: true, text: 'Hello James.', model: `web:${a.id}`, label: 'ChatGPT · work' }));
    assert.strictEqual(JSON.stringify(s.opened), JSON.stringify([{ agentId: `acct-${a.id}`, url: 'https://chatgpt.com' }]), 'asked in the login\'s own window');
    s.cookies[a.id] = [];
    const no = await door.ask(s.deps, { model: `web:${a.id}`, prompt: 'x' });
    assert.strictEqual(no.ok, false); assert.match(no.why, /not a signed-in login .* Logins/);
    assert.match((await door.ask(s.deps, { model: 'web:a1', prompt: ' ' })).why, /nothing to ask/);
    const dead = stand({ pageFor: () => ({ executeJavaScript: async () => { throw new Error('Script failed to execute'); } }) });
    const b = dead.deps.options.createAccount({ label: 'x', agentKeys: ['chatgpt'] }); dead.cookies[b.id] = SIGNED('chatgpt.com');
    assert.match((await door.ask(dead.deps, { accountId: b.id, prompt: 'x' })).why, /ChatGPT · x: the page refused the script: Script failed/);
  });

  await t('AIL-05', 'sign out clears the jar and unlinks the provider, the account kept; rename', async () => {
    const s = stand();
    const a = s.deps.options.createAccount({ label: 'work', agentKeys: ['chatgpt', 'gemini'] });
    s.cookies[a.id] = SIGNED('.chatgpt.com');
    const r = await door.logout(s.deps, { accountId: a.id, provider: 'chatgpt' });
    assert.ok(r.ok); assert.deepStrictEqual(s.cleared, [a.id]);
    assert.deepStrictEqual(s.deps.options.getAccount(a.id).agentKeys, ['gemini'], 'kept, unlinked from that provider only');
    assert.strictEqual((await door.models(s.deps)).models.length, 0);
    assert.strictEqual(door.rename(s.deps, { accountId: a.id, label: ' personal ' }).label, 'personal');
    assert.match(door.rename(s.deps, { accountId: a.id, label: '' }).error, /a name is needed/);
    assert.match((await door.logout(s.deps, { accountId: 'gone' })).error, /no account/);
  });

  // a stand-in Clear Glass on its routes, and the chat run in this process with its own data folder
  const glassSaw = [];
  const MODELS = [{ id: 'web:acc-1', label: 'ChatGPT · work', provider: 'chatgpt', accountId: 'acc-1' }];
  const glass = http.createServer(async (req, res) => {
    let body = ''; for await (const c of req) body += c; glassSaw.push([req.method, req.url, body ? JSON.parse(body) : null]);
    const send = (o) => { res.setHeader('content-type', 'application/json'); res.end(JSON.stringify(o)); };
    if (req.url === '/cli/ai/models') return send({ ok: true, models: MODELS });
    if (req.url === '/cli/ai/logins') return send({ ok: true, logins: [{ provider: 'chatgpt', name: 'ChatGPT', askable: true, accounts: [{ id: 'acc-1', label: 'work', signedIn: true }] }] });
    if (req.url === '/cli/ai/login') return send({ ok: true, accountId: 'acc-2', label: 'ChatGPT 2' });
    if (req.url === '/cli/ai/logout') return send({ ok: true });
    if (req.url === '/cli/ai/ask') return send({ ok: true, text: 'Answer from the login.', label: 'ChatGPT · work' });
    send({ ok: false, error: 'no route' });
  });
  await new Promise(r => glass.listen(0, '127.0.0.1', r));
  const chatDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ail-chat-'));
  process.env.CLEARGL_IPC_PORT = String(glass.address().port);
  process.env.NEXUS_CHAT_DATA = chatDir;
  const chat = require(path.join(ROOT, 'raid/copilot/chat/server.js'));
  const srv = http.createServer(chat.handle); await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const C = (method, p, body) => new Promise((ok, no) => { const b = body ? JSON.stringify(body) : null;
    const q = http.request({ host: '127.0.0.1', port: srv.address().port, path: p, method, headers: b ? { 'content-type': 'application/json', 'content-length': Buffer.byteLength(b) } : {} },
      (r) => { let t = ''; r.on('data', (c) => t += c); r.on('end', () => { try { ok(JSON.parse(t)); } catch (_) { ok(t); } }); }); q.on('error', no); if (b) q.write(b); q.end(); });

  await t('AIL-06', 'the chat: Logins and SIGNED IN reach Clear Glass\'s routes; a picked login answers through it; its own data folder only', async () => {
    const L = await C('GET', '/logins');
    assert.strictEqual(L.logins[0].accounts[0].label, 'work');
    const r = await C('POST', '/logins', { op: 'login', provider: 'chatgpt' });
    assert.strictEqual(r.label, 'ChatGPT 2');
    assert.ok(glassSaw.some(([m, u, b]) => m === 'POST' && u === '/cli/ai/login' && b.provider === 'chatgpt' && !('op' in b)), 'the op is the route, not passed on');
    assert.match((await C('POST', '/logins', { op: 'delete' })).error, /login, logout or rename/);
    const ag = await C('GET', '/agents');
    assert.strictEqual(JSON.stringify(ag.web), JSON.stringify(MODELS));
    assert.strictEqual((await C('POST', '/pick', { web: 'web:acc-1' })).agent, 'web:acc-1');
    const said = await C('POST', '/say', { text: 'what is up?' });
    assert.strictEqual(said.reply, 'Answer from the login.'); assert.strictEqual(said.replyBy, 'ChatGPT · work');
    const asked = glassSaw.find(([, u]) => u === '/cli/ai/ask');
    assert.ok(asked && asked[2].model === 'web:acc-1' && /James: what is up\?/.test(asked[2].prompt));
    await C('POST', '/logins', { op: 'logout', provider: 'chatgpt', accountId: 'acc-1' });
    assert.strictEqual(JSON.parse(fs.readFileSync(path.join(chatDir, 'state.json'), 'utf8')).agent, 'nexus', 'signing out the login in use goes back to Nexus');
    assert.ok(fs.existsSync(path.join(chatDir, 'turns.jsonl')), 'the turns went to the test\'s own folder');
  });

  await t('AIL-07', 'the chat page: SIGNED IN in the menu under the chat bar, ⚙ › Logins, each act posting to /logins (rendered in jsdom)', async () => {
    const html = fs.readFileSync(path.join(ROOT, 'raid/copilot/chat/index.html'), 'utf8');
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
    gear.onclick(); await new Promise(r => setTimeout(r, 50));
    [...d.querySelectorAll('[data-tab]')].find(b => b.dataset.tab === 'logins').onclick(); await new Promise(r => setTimeout(r, 50));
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
    for (const r of ["get('/cli/ai/logins'", "get('/cli/ai/models'", "post('/cli/ai/login'", "post('/cli/ai/logout'", "post('/cli/ai/rename'", "post('/cli/ai/ask'"]) assert.ok(br.includes(r), r);
    assert.match(br, /jar = \(id\) => session\.fromPartition\(`persist:agent-acct-\$\{id\}`\)/, 'the door reads the same jar the window\'s page uses');
    const R = require(path.join(ROOT, 'raid/pipeline/idearium/cli/route-commands.js'));
    const row = (R.SPEC || R).find(r => r.key === 'glass.ai');
    assert.ok(row); assert.strictEqual(JSON.stringify(row.req({ args: ['models'], flags: {} })), JSON.stringify({ system: 'clear-glass', method: 'GET', path: '/cli/ai/models' }));
  });

  srv.close(); glass.close();
  try { fs.rmSync(chatDir, { recursive: true, force: true }); } catch (_) {}
  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
}
run();
