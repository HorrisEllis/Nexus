'use strict';
/**
 * infer/page.js — Guardian's userscript, stripped to what an ask needs.
 * James, 2026-12-11: "make sure it runs in the background and uses what guardian used to. maybe we can strip guradian down to the
 * smallest version to make into an inference engine" · "add the node anchor to the dom mutator to stabilize it".
 *
 * What is Guardian's, kept as it was (guardian/userscript-claude.js): _nexusAnchor (the node anchor), injectText (execCommand
 * insertText, then textContent + input), submit (the button, else Enter), _replyText (each <pre> put back as a fenced block),
 * startWatch (a MutationObserver on <main>; the reply on screen before the ask is the baseline and never accepted, 0.39 STALE-REPLY;
 * an empty turn is never stable, 0.39.259; three equal reads while not generating complete it). What is gone: SSE, the job bar,
 * toasts, Cortex, IndexedDB, hats, tools, the ledger posts. The main process drives the page by executeJavaScript, so the page
 * needs no server, no port and no GM_xmlhttpRequest.
 *
 * The anchor is what stabilises it: the composer and the reply, once found (by a pick, or by the first selector that matched),
 * are kept as a selector built from the element's stable attributes (Guardian's anchor attrs, without the per-message id), and
 * asked first next time. When nothing is found, the page arms a picker: the next click on the page names that element.
 * The busy matches AC18 found always on ([class*="loading"], Gemini's [aria-label*="Stop"]) are left out: with them, nothing settles.
 */

const SITES = {
  claude: {
    composer: ['[contenteditable="true"][data-placeholder]', '.ProseMirror[contenteditable="true"]', '[contenteditable="true"]'],
    send: ['button[aria-label="Send message"]:not([disabled])', 'button[type="submit"]:not([disabled])', '[data-testid="send-button"]:not([disabled])'],
    reply: ['.font-claude-message', '[data-is-streaming]'],
    busy: ['[data-is-streaming="true"]', '.text-streaming', 'button[aria-label="Stop response"]', 'button[aria-label="Stop Response"]'],
  },
  chatgpt: {
    composer: ['#prompt-textarea[contenteditable="true"]', '[contenteditable="true"]', 'textarea#prompt-textarea', 'textarea'],
    send: ['button[data-testid="send-button"]:not([disabled])', 'button[aria-label="Send prompt"]:not([disabled])', 'button[aria-label="Send message"]:not([disabled])'],
    reply: ['[data-message-author-role="assistant"]'],
    busy: ['[data-is-streaming="true"]', '.text-streaming', 'button[data-testid="stop-button"]', 'button[aria-label="Stop streaming"]'],
  },
  gemini: {
    composer: ['div[contenteditable="true"][aria-label]', '.ql-editor', '[data-placeholder]'],
    send: ['button[aria-label*="Send"]:not([disabled])', 'button[aria-label*="send"]:not([disabled])'],
    reply: ['.model-response-text', '.response-content', '[data-testid="response"]'],
    busy: ['.loading-indicator', '.streaming-indicator', '[aria-label*="Stop generating"]'],
  },
  perplexity: {
    composer: ['textarea[placeholder]', 'div[contenteditable="true"]', '#ask-input', '[data-testid="ask-input"]'],
    send: ['button[aria-label*="Submit"]:not([disabled])', 'button[aria-label*="Ask"]:not([disabled])', 'button[type="submit"]:not([disabled])', '[data-testid="submit-button"]:not([disabled])'],
    reply: ['.prose', '[data-testid="answer"]', '.answer-text', '.result__content'],
    busy: ['.loading-dots', '.streaming', '[data-testid="stop-button"]', '.stop-generating'],
  },
};

// Runs in the page. Kept as a real function (so it is parsed and linted here) and sent as its source.
function inPage(site, anchors) {
  const W = window;
  if (W.__cgl) { W.__cgl.site = site; W.__cgl.anchors = anchors; return 'ready'; }
  const S = { site, anchors, job: null, picking: null, picked: {} };

  // Guardian's _nexusAnchor, reduced to the selector it implies. The per-message id is left out, so it names a kind of node.
  function anchor(el) {
    if (!el || !el.tagName) return '';
    const tag = el.tagName.toLowerCase();
    const attrs = [];
    for (const a of ['data-message-author-role', 'data-testid', 'aria-label', 'data-placeholder', 'contenteditable', 'role']) {
      const v = el.getAttribute(a); if (v && v.length < 60) attrs.push('[' + a + '="' + v.replace(/"/g, '\\"') + '"]');
    }
    if (attrs.length) return tag + attrs.join('');
    const path = []; let n = el;
    while (n && n.nodeType === 1 && path.length < 5 && n !== document.body) {
      let s = n.tagName.toLowerCase();
      if (n.id && !/\d{3}/.test(n.id)) { path.unshift(s + '#' + n.id); break; }
      const cls = (typeof n.className === 'string' ? n.className : '').trim().split(/\s+/).filter(c => c && !/\d{3}|:/.test(c)).slice(0, 2);
      if (cls.length) s += '.' + cls.join('.');
      path.unshift(s); n = n.parentElement;
    }
    return path.join(' > ');
  }
  function all(sel) { try { return Array.prototype.slice.call(document.querySelectorAll(sel)); } catch (_) { return []; } }
  // The anchor first, then the built-in list. role 'reply' takes the last match (the newest turn), others the first.
  function find(role) {
    const list = (S.anchors[role] ? [S.anchors[role]] : []).concat(S.site[role] || []);
    for (const sel of list) {
      const hits = all(sel); if (!hits.length) continue;
      const el = role === 'reply' ? hits[hits.length - 1] : hits[0];
      if (sel !== S.anchors[role]) S.found = Object.assign(S.found || {}, { [role]: anchor(el) });
      return el;
    }
    return null;
  }
  function busy() { return S.site.busy.some(s => all(s).length > 0); }
  // Guardian's _replyText.
  function replyText(el) {
    if (!el) return '';
    const full = el.innerText || el.textContent || ''; let out = full;
    try {
      for (const pre of el.querySelectorAll('pre')) {
        const c = pre.querySelector('code') || pre; const code = (c.textContent || '').replace(/\n+$/, ''); if (!code.trim()) continue;
        const lang = ((String(c.className) + ' ' + String(pre.className)).match(/(?:language|lang)-([\w+#.-]+)/) || [])[1] || '';
        const shown = (pre.innerText || '').replace(/\n+$/, ''); const fenced = '```' + lang + '\n' + code + '\n```';
        if (shown && out.includes(shown)) out = out.replace(shown, fenced); else if (out.includes(code)) out = out.replace(code, fenced); else out += '\n\n' + fenced;
      }
    } catch (_) { return full.trim(); }
    return out.trim();
  }
  // Guardian's injectText and submit.
  function inject(text) {
    const el = find('composer'); if (!el) return false;
    el.focus();
    if (el.tagName === 'TEXTAREA') {
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(el, text);
      el.dispatchEvent(new Event('input', { bubbles: true })); return true;
    }
    document.execCommand('selectAll', false, null); document.execCommand('insertText', false, text);
    if (!(el.textContent || '').includes(text.slice(0, 20))) { el.textContent = text; el.dispatchEvent(new Event('input', { bubbles: true })); }
    return true;
  }
  function submit() {
    const b = find('send'); if (b) { b.click(); return 'button'; }
    const el = find('composer');
    if (el) { el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true })); return 'enter'; }
    return '';
  }
  // The picker: the next click names the element for the role that was missing.
  function pick(role) {
    S.picking = role;
    document.addEventListener('click', function once(e) {
      if (!S.picking) return; e.preventDefault(); e.stopPropagation();
      S.picked[S.picking] = anchor(e.target); S.picking = null; document.removeEventListener('click', once, true);
    }, true);
  }
  function ask(text) {
    const base = find('reply');
    const j = S.job = { state: 'typing', base, baseText: base ? replyText(base) : '', text: '', last: '', same: 0, quietAt: Date.now(), why: '', mut: 0 };
    if (!inject(text)) { j.state = 'failed'; j.why = 'composer'; return 'composer'; }
    setTimeout(() => {
      const how = submit();
      if (!how) { j.state = 'failed'; j.why = 'send'; return; }
      j.state = 'waiting'; j.started = Date.now();
      j.obs = new MutationObserver(r => { j.mut += r.length; j.quietAt = Date.now(); });
      j.obs.observe(document.querySelector('main') || document.body, { childList: true, subtree: true, characterData: true });
    }, 500);
    return 'typed';
  }
  // One read, Guardian's checkStable: the baseline is never the answer; an empty turn is never stable;
  // three equal reads, the page quiet 1.2 s and not answering, complete it.
  function poll() {
    const j = S.job; if (!j) return 'idle';
    if (j.state === 'failed') return 'failed ' + j.why;
    if (j.state !== 'waiting') return j.state + ' 0';
    const el = find('reply');
    if (!el) return (Date.now() - j.started > 15000 ? 'failed reply' : 'waiting 0');
    const t = replyText(el);
    if (el === j.base && t === j.baseText) return 'waiting 0';
    j.text = t;
    if (t && t === j.last && !busy() && Date.now() - j.quietAt > 1200) j.same++; else j.same = 0;
    j.last = t;
    if (j.same >= 3) { j.state = 'done'; j.obs.disconnect(); return 'done ' + t.length; }
    return 'waiting ' + t.length;
  }
  W.__cgl = S;
  Object.assign(S, { ask, poll, pick, anchor, text: () => (S.job ? S.job.text : '') });
  return 'ready';
}

// The source sent to a page: the function, called with its site and its anchors.
function script(provider, anchors) {
  const site = SITES[provider];
  if (!site) throw new Error(`no site table for ${provider}`);
  return `(${inPage.toString()})(${JSON.stringify(site)}, ${JSON.stringify(anchors || {})})`;
}

module.exports = { SITES, inPage, script };
