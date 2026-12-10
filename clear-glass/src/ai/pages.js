'use strict';
/**
 * clear-glass/src/ai/pages.js — the script Clear Glass runs in a provider's page to ask it once and read the answer back (AC18, 0.60.843).
 * comp_id: clear-glass.ai.pages
 *
 * James Brooks, 2026-12-10: "can you integrate this into copilot chat." · "guardian needs to be retired".
 * From his upload warp-ui (login/automation/selectors.js and orchestrate.js). Its four page functions per provider (injectText, submit,
 * findResponseEl, isGenerating) were lifted there from Guardian's userscript-chatgpt.js and userscript-gemini.js; they are kept as written.
 * This is the page's I/O (it runs inside the site, in the page's own language), not a rule: the rules are logins.eg.
 *
 * Changed from warp-ui's orchestrate (the coder's, each said):
 *   - the answer is the newest reply that appeared after the prompt was sent (counted before sending), never an older one on the page;
 *   - a reply that came too fast to ever show "generating" is still read, once its text has stopped changing for one poll;
 *   - findResponseEl for ChatGPT reads the last assistant message of all of them (warp-ui's ":last-child" names the last child of its parent).
 * Not checked against the live sites here (no Electron, no signed-in session): the selectors are as Guardian last ran them.
 */

const PAGES = {
  chatgpt: {
    replies: '[data-message-author-role="assistant"]',
    injectText: `
    function injectText(text) {
      const ce = document.querySelector('[contenteditable="true"]');
      if (ce) {
        ce.focus();
        document.execCommand('selectAll', false, null);
        document.execCommand('insertText', false, text);
        if (!ce.textContent.includes(text.slice(0,20))) {
          ce.textContent = text;
          ce.dispatchEvent(new Event('input', { bubbles:true }));
        }
        return true;
      }
      const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype,'value')?.set;
      const ta = document.querySelector('textarea#prompt-textarea') || document.querySelector('textarea');
      if (ta && nativeSetter) {
        ta.focus();
        nativeSetter.call(ta, text);
        ta.dispatchEvent(new Event('input', { bubbles:true }));
        return true;
      }
      return false;
    }`,
    submit: `
    function submit() {
      const btn = document.querySelector('button[data-testid="send-button"]:not([disabled])') ||
                  document.querySelector('button[aria-label="Send prompt"]:not([disabled])') ||
                  document.querySelector('button[aria-label="Send message"]:not([disabled])') ||
                  document.querySelector('button[type="submit"]:not([disabled])');
      if (btn) { btn.click(); return; }
      const input = document.querySelector('[contenteditable="true"]') || document.querySelector('textarea');
      if (input) input.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',keyCode:13,which:13,bubbles:true,cancelable:true}));
    }`,
    findResponseEl: `
    function findResponseEl() {
      const all = document.querySelectorAll('[data-message-author-role="assistant"]');
      if (all.length) return all[all.length - 1];
      return document.querySelector('[data-is-streaming="true"], .text-streaming');
    }`,
    isGenerating: `
    function isGenerating() {
      return !!document.querySelector('[data-is-streaming="true"], .text-streaming, [class*="loading"]');
    }`,
  },
  gemini: {
    replies: '.model-response-text, .response-content, [data-testid="response"]',
    injectText: `
    function injectText(text) {
      const inp = document.querySelector('div[contenteditable="true"][aria-label]') ||
                  document.querySelector('.ql-editor') ||
                  document.querySelector('[data-placeholder]');
      if (!inp) return false;
      inp.focus();
      document.execCommand('selectAll', false, null);
      document.execCommand('insertText', false, text);
      inp.dispatchEvent(new Event('input', { bubbles: true }));
      inp.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    }`,
    submit: `
    function submit() {
      const btn = document.querySelector('button[aria-label*="Send"]') ||
                  document.querySelector('button[aria-label*="send"]') ||
                  document.querySelector('mat-icon[fonticon="send"]')?.closest('button');
      if (btn && !btn.disabled) { btn.click(); return; }
      const inp = document.querySelector('div[contenteditable="true"][aria-label]') || document.querySelector('.ql-editor');
      if (inp) inp.dispatchEvent(new KeyboardEvent('keydown', { key:'Enter', keyCode:13, bubbles:true, cancelable:true }));
    }`,
    findResponseEl: `
    function findResponseEl() {
      const msgs = document.querySelectorAll('.model-response-text, .response-content, [data-testid="response"]');
      if (msgs.length) return msgs[msgs.length - 1];
      return document.querySelector('ms-chunk, .output-content');
    }`,
    isGenerating: `
    function isGenerating() {
      return !!document.querySelector('.loading-indicator, .streaming-indicator, [aria-label*="Stop generating"], [aria-label*="Stop"]');
    }`,
  },
};

const ASKABLE = Object.freeze(Object.keys(PAGES));

/** askScript(provider, prompt, { composerMs, answerMs, pollMs }) — the script to run in the page (webContents.executeJavaScript(s, true)) */
function askScript(provider, prompt, { composerMs = 20000, answerMs = 120000, pollMs = 400 } = {}) {
  const p = PAGES[provider];
  if (!p) throw new Error(`Clear Glass cannot ask ${provider}'s page yet (it can ask: ${ASKABLE.join(', ')})`);
  return `(async () => {
    ${p.injectText}
    ${p.submit}
    ${p.findResponseEl}
    ${p.isGenerating}
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const count = () => document.querySelectorAll(${JSON.stringify(p.replies)}).length;
    const textOf = () => { const el = findResponseEl(); return el ? String(el.innerText || el.textContent || '').trim() : ''; };
    const t0 = Date.now(); let injected = false;
    while (Date.now() - t0 < ${Number(composerMs)}) { if (injectText(${JSON.stringify(String(prompt))})) { injected = true; break; } await sleep(500); }
    if (!injected) return { ok: false, error: 'the chat box never appeared on the page within ${Math.round(composerMs / 1000)} s (signed out, or the page changed)' };
    const before = count();
    await sleep(300);
    submit();
    const t1 = Date.now(); let last = null;
    while (Date.now() - t1 < ${Number(answerMs)}) {
      await sleep(${Number(pollMs)});
      if (count() <= before || isGenerating()) { last = null; continue; }
      const t = textOf();
      if (t && t === last) return { ok: true, text: t };
      last = t;
    }
    return { ok: false, error: 'no answer settled within ${Math.round(answerMs / 1000)} s' };
  })()`;
}

module.exports = { PAGES, ASKABLE, askScript };
