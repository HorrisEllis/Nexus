'use strict';
// Clear Glass Lite's inference engine (CGE5, 2026-12-11): Guardian's ask stripped down, the node anchor on the DOM mutator.
// A stand-in chat page in jsdom streams a reply after the send; the engine must return that reply, never the one on screen
// before (Guardian's STALE-REPLY fix), learn its anchors, say what is missing when the page is not understood, and take a pick.
// Plain text over HTTP. The live run on claude.ai and the others is his (it needs his sign-ins).
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const { JSDOM } = require('jsdom');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cgl-infer-'));
process.env.XDG_CONFIG_HOME = tmp;
const LITE = path.join(__dirname, '../../clear-glass/lite');
const { createEngine } = require(path.join(LITE, 'infer/engine.js'));
const anchors = require(path.join(LITE, 'infer/anchors.js'));
const { script, SITES } = require(path.join(LITE, 'infer/page.js'));
const records = require(path.join(LITE, 'infer/records.js'));

let passed = 0, failed = 0;
async function test(name, fn) {
  try { await fn(); passed++; console.log('  ✓ ' + name); }
  catch (e) { failed++; console.log('  ✗ ' + name + '\n    ' + (e && e.stack || e)); }
}

// A Claude-shaped page: the composer, the send button, an old answer; a send streams a new answer in three parts.
function page({ composer = true, reply = 'the answer is 42', delay = 60 } = {}) {
  const dom = new JSDOM(`<body><main>
    <div class="font-claude-message">old answer</div>
    ${composer ? '<div contenteditable="true" data-placeholder="Reply to Claude"></div>' : '<div class="box"></div>'}
    <button aria-label="Send message">send</button></main></body>`, { runScripts: 'outside-only' });
  const w = dom.window, d = w.document;
  d.execCommand = () => false;   // jsdom has none: Guardian's fallback (textContent + input) is what runs
  const sent = [];
  d.querySelector('button').addEventListener('click', () => {
    sent.push((d.querySelector('[contenteditable]') || d.querySelector('.box')).textContent);
    const m = d.createElement('div'); m.className = 'font-claude-message'; m.setAttribute('data-is-streaming', 'true');
    d.querySelector('main').appendChild(m);
    const parts = [reply.slice(0, 4), reply.slice(0, 9), reply];
    parts.forEach((p, i) => w.setTimeout(() => { m.textContent = p; if (i === parts.length - 1) m.setAttribute('data-is-streaming', 'false'); }, delay * (i + 1)));
  });
  return { dom, w, d, sent, wc: { executeJavaScript: async (src) => w.eval(src) } };
}

function host(p, provider = 'claude') {
  const shown = [];
  return { shown, accounts: async () => [{ provider, id: 'a1', label: 'Mine' }], window: async () => p.wc,
    show: async () => { shown.push(provider); }, login: async () => 'n1', logout: async () => {}, rename: async () => {} };
}
const fast = { pollMs: 40, limitMs: 20000 };

function call(port, method, p, body) {
  return new Promise((res, rej) => {
    const q = http.request({ host: '127.0.0.1', port, method, path: p }, r => { const c = []; r.on('data', x => c.push(x)); r.on('end', () => res({ status: r.statusCode, text: Buffer.concat(c).toString() })); });
    q.on('error', rej); if (body != null) q.write(body); q.end();
  });
}

(async () => {
  await test('IN-01 every provider has a site table with all four roles, and no always-on busy match', () => {
    for (const p of ['claude', 'chatgpt', 'gemini', 'perplexity']) {
      for (const r of ['composer', 'send', 'reply', 'busy']) assert.ok(SITES[p][r].length, `${p} ${r}`);
      assert.ok(!SITES[p].busy.some(s => /\[class\*="loading"\]|\[aria-label\*="Stop"\]$/.test(s)), `${p} busy`);
    }
    assert.throws(() => script('nope'), /no site table/);
  });

  await test('IN-02 the ask returns the new reply, never the answer on screen before it (Guardian STALE-REPLY)', async () => {
    const p = page(); const e = createEngine(host(p), fast);
    const t = await e.ask('web:a1', 'what is six times seven');
    assert.strictEqual(t, 'the answer is 42');
    assert.strictEqual(p.sent[0], 'what is six times seven');
  });

  await test('IN-03 the anchors found on a good ask are kept, one plain-text line each', () => {
    const text = fs.readFileSync(anchors.FILE(), 'utf8');
    assert.ok(/^claude composer div\[data-placeholder="Reply to Claude"\]\[contenteditable="true"\]$/m.test(text), text);
    assert.ok(/^claude send button\[aria-label="Send message"\]$/m.test(text), text);
    assert.ok(!text.trim().startsWith('{'), 'no JSON');
  });

  await test('IN-04 a page with no message box fails with the reason, shows the window, and the next click is the pick', async () => {
    anchors.forget('claude');
    const p = page({ composer: false }); const h = host(p); const e = createEngine(h, fast);
    await assert.rejects(e.ask('web:a1', 'hi'), (err) => err.code === 502 && /no composer found on claude.*message box/.test(err.message));
    assert.deepStrictEqual(h.shown, ['claude']);
    p.d.querySelector('.box').setAttribute('contenteditable', 'true');
    p.d.querySelector('.box').dispatchEvent(new p.w.MouseEvent('click', { bubbles: true }));
    await new Promise(r => setTimeout(r, 1300));
    assert.strictEqual(anchors.load().claude.composer, 'div[contenteditable="true"]');
    const t = await e.ask('web:a1', 'now');
    assert.strictEqual(t, 'the answer is 42');
  });

  await test('IN-05 two asks on one account run one after the other; the second gets its own reply', async () => {
    const p = page({ reply: 'same reply' }); const e = createEngine(host(p), fast);
    const [a, b] = await Promise.all([e.ask('web:a1', 'one'), e.ask('web:a1', 'two')]);
    assert.deepStrictEqual([a, b], ['same reply', 'same reply']);
    assert.deepStrictEqual(p.sent, ['one', 'two']);
  });

  await test('IN-06 plain text over HTTP: health, models, ask, progress, and a 404 for an account not signed in', async () => {
    const p = page({ delay: 150 }); const e = createEngine(host(p), fast);
    const port = await e.start(0);
    try {
      assert.strictEqual((await call(port, 'GET', '/health')).text, 'ok');
      assert.strictEqual((await call(port, 'GET', '/models')).text, 'web:a1 claude Mine');
      const asking = call(port, 'POST', '/ask?m=web:a1', 'hello there');
      let seen = 0;
      for (let i = 0; i < 12; i++) { await new Promise(r => setTimeout(r, 60)); seen = Math.max(seen, Number((await call(port, 'GET', '/progress?m=web:a1')).text)); }
      const r = await asking;
      assert.deepStrictEqual([r.status, r.text], [200, 'the answer is 42']);
      assert.ok(seen > 0, 'progress grew while the reply streamed: ' + seen);
      const no = await call(port, 'POST', '/ask?m=web:zz', 'hi');
      assert.strictEqual(no.status, 404); assert.ok(/no signed-in account web:zz/.test(no.text));
      assert.strictEqual((await call(port, 'POST', '/ask?m=web:a1', '  ')).status, 400);
    } finally { await e.stop(); }
  });

  // 2026-12-11 — James: ".command nodes... with events" · "drawbridge is the crf-cie-eg of the relevant system" · "the core.eg file is the
  // drawbridge" · "inference." · ".job .response. look at clearglass downlaod manager."
  await test('IN-07 the drawbridge is inference.eg: a web_* in hook for each account route Lite serves; Lite refuses any other route', async () => {
    const core = fs.readFileSync(path.join(__dirname, '../../inference/drawbridge/drawbridge.eg'), 'utf8');
    for (const h of ['web_models', 'web_login', 'web_logout', 'web_rename', 'web_events', 'web_jobs', 'web_job']) assert.ok(new RegExp(`\\n  in ${h}\\(`).test(core), h);
    const src = fs.readFileSync(path.join(LITE, 'infer/engine.js'), 'utf8');
    for (const [r, h] of [['/models', 'web_models'], ['/login', 'web_login'], ['/logout', 'web_logout'], ['/rename', 'web_rename'], ['/ledger', 'web_events'], ['/jobs', 'web_jobs'], ['/job', 'web_job'], ['/response', 'web_job']])
      assert.ok(src.includes(`'${r === '/models' || r === '/ledger' || r === '/jobs' || r === '/job' || r === '/response' ? 'GET' : 'POST'} ${r}'`) && core.includes(`"${r}`), `${r} ↔ ${h}`);
    const e = createEngine(host(page()), Object.assign({ root: path.join(tmp, 'r07') }, fast)); const port = await e.start(0);
    try { const r = await call(port, 'GET', '/secret'); assert.strictEqual(r.status, 404); assert.match(r.text, /no route GET \/secret/); } finally { await e.stop(); }
  });

  await test('IN-08 every ask a .job, every answer a .response (the downloads manager\'s way): the response first, the job pointing at it; events name the job', async () => {
    const root = path.join(tmp, 'r08');
    const p = page({ reply: 'line one\n  line two: kept' }); const e = createEngine(host(p), Object.assign({ root }, fast));
    const text = await e.ask('web:a1', 'two lines please', 'job-door-7');
    assert.strictEqual(text, 'line one\n  line two: kept');
    const [n] = e.records.list();
    assert.ok(n && n.type === 'job' && n.payload.state === 'done' && n.payload.door_job === 'job-door-7' && n.payload.prompt === 'two lines please', JSON.stringify(n));
    assert.strictEqual(n.payload.response, path.join('responses', `${n.id}.response`));
    const r = records.read(fs.readFileSync(path.join(root, n.payload.response), 'utf8'));
    assert.ok(r.type === 'response' && r.payload.text === text && r.payload.job_id === n.id && /^sha256:[0-9a-f]{64}$/.test(r.payload.content_hash), JSON.stringify(r));
    assert.ok(!fs.readFileSync(path.join(root, n.payload.response), 'utf8').trim().startsWith('{'), 'node envelope, not JSON');
    const ev = e.ledger.since(0).split('\n').map(l => l.split(' '));
    assert.deepStrictEqual(ev.filter(x => x[2].startsWith('ask.')).map(x => x[2]), ['ask.queued', 'ask.typed', 'ask.sent', 'ask.reply', 'ask.done']);
    assert.ok(ev.filter(x => x[2].startsWith('ask.')).every(x => x[4] === n.id), 'each ask event names its job');
  });

  await test('IN-09 nothing in flight lives only in memory: a job a restart left unfinished is marked interrupted and said', async () => {
    const root = path.join(tmp, 'r09');
    const rec = records.create(root);
    rec.job({ id: 'job-half', model: 'web:a1', provider: 'claude', state: 'sent', prompt: 'hi', asked_at: 1 });
    const e = createEngine(host(page()), Object.assign({ root }, fast));
    const n = e.records.list().find(x => x.id === 'job-half');
    assert.strictEqual(n.payload.state, 'interrupted'); assert.match(n.payload.why, /stopped while it was sent/);
    assert.match(e.ledger.since(0), /ask\.failed - job-half interrupted/);
  });

  await test('IN-10 a failed ask is a failed .job with its reason', async () => {
    const root = path.join(tmp, 'r10');
    const p = page({ composer: false }); const e = createEngine(host(p), Object.assign({ root }, fast));
    await assert.rejects(e.ask('web:a1', 'hi'));
    const [n] = e.records.list();
    assert.ok(n.payload.state === 'failed' && /no composer found/.test(n.payload.why), JSON.stringify(n.payload));
  });

  console.log(`\n  ${passed} passed, ${failed} failed`);
  fs.rmSync(tmp, { recursive: true, force: true });
  process.exitCode = failed ? 1 : 0;
})();
