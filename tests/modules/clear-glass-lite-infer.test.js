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

  console.log(`\n  ${passed} passed, ${failed} failed`);
  fs.rmSync(tmp, { recursive: true, force: true });
  process.exitCode = failed ? 1 : 0;
})();
