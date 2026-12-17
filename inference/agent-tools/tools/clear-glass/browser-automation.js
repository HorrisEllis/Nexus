'use strict';
/**
 * lib/agent-tools/tools/clear-glass/browser-automation.js — clear_glass_browser:
 * a real browser page an agent drives step by step, with the automation DOM tools.
 *
 * §0.39.265 — James: "as much as i can automate on a browser … dom tools."
 * browser_action sends one driver call through a Guardian job; this gives an
 * agent the workflow engine's own browser and DOM steps directly, one at a
 * time: its own hidden page ("auto-agent", persist:automation — signed-in
 * sites stay signed in), or any open window by id. Selectors understand CSS,
 * text=…, label=…, XPath and ">>" chains; reading returns records and tables,
 * not just text. Each call is POST /automation/step on Clear Glass's wire —
 * the same code a workflow step runs, so what works here works in a workflow.
 */
const { _call } = require('./automation.js');

const PAGE = 'auto-agent';

function _step(a) {
  const page = a.page || PAGE;
  switch (a.action) {
    case 'open': return { type: 'browser', config: { action: 'navigate', page, url: a.url } };
    case 'read': return { type: 'extract', config: { page, mode: a.mode || 'text', selector: a.selector, attr: a.attr, all: a.all, fields: a.fields, match: a.match, limit: a.limit, transform: a.transform } };
    case 'wait': return { type: 'wait_until', config: { page, kind: a.kind || 'present', selector: a.selector, text: a.text, url: a.url, timeoutMs: a.timeoutMs || 15000 } };
    case 'click': case 'dom_click': case 'fill': case 'type': case 'select': case 'check': case 'uncheck': case 'submit':
    case 'press': case 'hover': case 'scroll': case 'scroll_to': case 'highlight': case 'back': case 'forward': case 'reload':
    case 'screenshot': case 'show': case 'close': case 'cookies_get': case 'cookies_clear':
      return { type: 'browser', config: { action: a.action, page, selector: a.selector, value: a.value, key: a.key, deltaY: a.deltaY, waitAfterMs: a.waitAfterMs } };
    case 'eval': return { type: 'browser', config: { action: 'eval', page, code: a.code } };
    case 'page': return { type: 'extract', config: { page, mode: 'page' } };
    default: return null;
  }
}

const ACTIONS = ['open', 'read', 'wait', 'click', 'dom_click', 'fill', 'type', 'select', 'check', 'uncheck', 'submit', 'press', 'hover', 'scroll', 'scroll_to', 'highlight', 'back', 'forward', 'reload', 'screenshot', 'eval', 'page', 'show', 'close', 'cookies_get', 'cookies_clear'];

module.exports = {
  name: 'clear_glass_browser',
  description:
    'Drive a real Clear Glass browser page (its own engine, offscreen; no desktop app) one action at a time; the page is kept between ' +
    'your calls. open(url) · page (URL, title, text) · read(mode: title|text|links|count|exists|html|attr|page, selector, attr, all, ' +
    'match, limit) · wait(kind: present|absent|visible|hidden|url) · click · fill · type · select · press(key) · submit · back · ' +
    'forward · reload · screenshot · eval(code: page JavaScript, return a value) · close. Sign-ins do not persist: each launch is a ' +
    'fresh profile. Selectors: CSS. To repeat a sequence, turn it into a workflow with clear_glass_automation.',
  parameters: {
    type: 'object',
    properties: {
      action: { type: 'string', enum: ['open', 'page', 'read', 'wait', 'click', 'fill', 'type', 'select', 'press', 'submit', 'eval', 'back', 'forward', 'reload', 'screenshot', 'close'] },   // 0.60.780 — what the glass engine does
      page: { type: 'string', description: 'which page: omit for your own hidden page (auto-agent); "default" for the main window; or an agent window id' },
      url: { type: 'string', description: 'for open; for wait kind:url — the part the URL should contain' },
      selector: { type: 'string' },
      value: { description: 'for fill/type/select (a list for multi-select)' },
      key: { type: 'string', description: 'for press — Enter, Tab, Escape, ArrowDown …' },
      mode: { type: 'string', description: 'for read' },
      attr: { type: 'string', description: 'for read mode attr' },
      all: { type: 'boolean', description: 'for read — every match, as a list' },
      fields: { description: 'for read mode records — {name: "sub-selector" or "sub-selector@attr"}' },
      match: { type: 'string', description: 'for read mode links — only links whose text/URL has this' },
      limit: { type: 'number' },
      transform: { type: 'string', description: 'for read — filters like "number" or "trim | upper"' },
      kind: { type: 'string', description: 'for wait' },
      text: { type: 'string', description: 'for wait kind text/no_text' },
      timeoutMs: { type: 'number' },
      deltaY: { type: 'number', description: 'for scroll' },
      waitAfterMs: { type: 'number', description: 'pause after the action' },
      code: { type: 'string', description: 'for eval' },
    },
    required: ['action'],
  },
  async execute(args = {}) {
    if (!_step(args)) return { error: `unknown action "${args.action}" — one of: ${ACTIONS.join(', ')}` };
    if (args.action === 'open' && !args.url) return { error: 'open needs url' };
    try { return await _engine(args); } catch (e) { return { error: `Clear Glass's engine: ${String((e && e.message) || e).slice(0, 300)}` }; }
  },
  _step,
};

// 0.60.780 — James, 2026-12-07: "no clearglass is cli based." · "the desktop should have nothing to do with it". The tool drove the desktop
// app's wire (:7704, POST /automation/step); with the desktop closed Copilot had no browser. It now drives Clear Glass's engine through its
// command-line driver (clear-glass/src/driver/glass.js, the host the UI tests use), offscreen: no window, no desktop app. One page is kept
// for the agent between its calls and closed after IDLE_MS. A fresh profile each launch: sign-ins do not carry over yet (a gap, said).
const IDLE_MS = 120000;
let _b = null, _pg = null, _idle = null;
async function _page() {
  if (_idle) clearTimeout(_idle);
  _idle = setTimeout(() => { const b = _b; _b = null; _pg = null; if (b) b.close().catch(() => {}); }, IDLE_MS);
  if (_pg) return _pg;
  process.env.GLASS_OFFSCREEN = '1';
  const { chromium } = require(require('path').join(__dirname, '..', '..', '..', '..', 'clear-glass', 'src', 'driver', 'glass.js'));
  _b = await chromium.launch(); _pg = await _b.newPage({ viewport: { width: 1280, height: 800 } });
  return _pg;
}
const _clip = (s, n) => { const t = String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n) + '…' : t; };
async function _engine(a) {
  const pg = await _page(); const sel = a.selector; const ms = a.timeoutMs || 15000;
  const here = async () => pg.evaluate(() => ({ url: location.href, title: document.title }));
  switch (a.action) {
    case 'open': await pg.goto(a.url, { timeout: Math.max(ms, 30000) }); return { ok: true, engine: 'glass.js', result: await here() };
    case 'page': { const h = await here(); const text = await pg.evaluate(() => document.body ? document.body.innerText : ''); return { ok: true, engine: 'glass.js', result: { ...h, text: _clip(text, 4000) } }; }
    case 'read': {
      const s = sel || 'body';
      // 0.60.780 — title is read as the title; a mode the engine does not know is refused by name. It was read as the page's text, so the 3b's
      // read(mode: title) gave the text back as if it were the title (Copilot's chain, 2026-12-08), and the step counted it as evidence.
      if (a.mode === 'title') return { ok: true, result: (await here()).title };
      const MODES = ['text', 'links', 'count', 'exists', 'html', 'attr', 'page'];
      if (a.mode && !MODES.includes(a.mode)) return { error: `read has no mode "${a.mode}" in the glass engine; its modes: title, ${MODES.join(', ')}` };
      if (a.mode === 'page') { const h = await here(); return { ok: true, result: { ...h, text: _clip(await pg.evaluate(() => document.body ? document.body.innerText : ''), 4000) } }; }
      if (a.mode === 'links') return { ok: true, result: await pg.evaluate(([q, m, n]) => Array.from(document.querySelectorAll(q === 'body' ? 'a' : q + ' a, ' + q)).filter((x) => x.href && (!m || (x.innerText + x.href).toLowerCase().includes(m.toLowerCase()))).slice(0, n).map((x) => ({ text: x.innerText.trim().slice(0, 120), href: x.href })), [s, a.match || '', a.limit || 50]) };
      if (a.mode === 'count' || a.mode === 'exists') { const n = await pg.evaluate((q) => document.querySelectorAll(q).length, s); return { ok: true, result: a.mode === 'count' ? n : n > 0 }; }
      if (a.mode === 'html') return { ok: true, result: _clip(await pg.evaluate((q) => { const e = document.querySelector(q); return e ? e.outerHTML : ''; }, s), 4000) };
      if (a.mode === 'attr') return { ok: true, result: await pg.evaluate(([q, at, all]) => { const xs = Array.from(document.querySelectorAll(q)).map((e) => e.getAttribute(at)); return all ? xs : xs[0]; }, [s, a.attr || 'href', !!a.all]) };
      if (a.all) return { ok: true, result: await pg.evaluate(([q, n]) => Array.from(document.querySelectorAll(q)).slice(0, n).map((e) => e.innerText.trim()), [s, a.limit || 50]) };
      return { ok: true, result: _clip(await pg.innerText(s, { timeout: ms }), 4000) };
    }
    case 'wait': if (a.kind === 'url') { const end = Date.now() + ms; while (Date.now() < end) { if ((await here()).url.includes(a.url || '')) return { ok: true, result: await here() }; await new Promise((r) => setTimeout(r, 250)); } return { error: `the URL did not come to hold "${a.url}" within ${ms} ms` }; }
      await pg.waitForSelector(sel, { timeout: ms, state: a.kind === 'absent' || a.kind === 'hidden' ? 'hidden' : 'visible' }); return { ok: true, result: true };
    case 'click': case 'dom_click': await pg.click(sel, { timeout: ms }); return { ok: true, result: await here() };
    case 'fill': case 'type': await pg.fill(sel, String(a.value == null ? '' : a.value), { timeout: ms }); return { ok: true, result: true };
    case 'select': await pg.selectOption(sel, a.value, { timeout: ms }); return { ok: true, result: true };
    case 'press': await pg.keyboard.press(a.key || 'Enter'); return { ok: true, result: await here() };
    case 'submit': await pg.evaluate((q) => { const e = document.querySelector(q); const f = e && (e.form || e.closest('form') || e); if (f && f.requestSubmit) f.requestSubmit(); else if (f && f.submit) f.submit(); }, sel || 'form'); return { ok: true, result: await here() };
    case 'eval': return { ok: true, result: await pg.evaluate(new Function(a.code || 'return null')) };
    case 'back': case 'forward': case 'reload': await pg.evaluate((k) => { if (k === 'reload') location.reload(); else history[k](); }, a.action); await new Promise((r) => setTimeout(r, 800)); return { ok: true, result: await here() };
    case 'screenshot': { const file = require('path').join(require('os').tmpdir(), `clear-glass-${Date.now()}.png`); await pg.screenshot({ path: file }); return { ok: true, result: { file } }; }
    case 'close': { const b = _b; _b = null; _pg = null; if (b) await b.close(); return { ok: true, result: true }; }
    default: return { error: `${a.action} is not in Clear Glass's command-line engine yet (it needed the desktop app); open, page, read, wait, click, fill, type, select, press, submit, eval, back, forward, reload, screenshot and close are` };
  }
}
