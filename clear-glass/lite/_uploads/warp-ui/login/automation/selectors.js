'use strict';
/**
 * login/automation/selectors.js
 *
 * These functions are lifted directly from the real, already-running
 * Guardian userscripts (guardian/userscript-chatgpt.js,
 * guardian/userscript-gemini.js) — the exact same injectText/submit/
 * findResponseEl/_isGenerating logic those scripts use for real NCP
 * job dispatch. Only the parts specific to Guardian's NCP protocol
 * (job ids, IndexedDB, telemetry, retry heuristics) are left behind —
 * warp-ui doesn't need any of that, it just needs "type this in, read
 * the reply back out," which is exactly what these four functions do.
 *
 * Each entry becomes a literal function body string, inlined into the
 * script executeJavaScript() runs inside the real login window — kept
 * as plain strings (not real functions) so main.js never needs a
 * bundler to serialize them across the executeJavaScript boundary.
 */

const chatgpt = {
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
    }
  `,
  submit: `
    function submit() {
      const btn = document.querySelector('button[data-testid="send-button"]:not([disabled])') ||
                  document.querySelector('button[aria-label="Send prompt"]:not([disabled])') ||
                  document.querySelector('button[aria-label="Send message"]:not([disabled])') ||
                  document.querySelector('button[type="submit"]:not([disabled])');
      if (btn) { btn.click(); return; }
      const input = document.querySelector('[contenteditable="true"]') || document.querySelector('textarea');
      if (input) input.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',keyCode:13,which:13,bubbles:true,cancelable:true}));
    }
  `,
  findResponseEl: `
    function findResponseEl() {
      return document.querySelector(
        '[data-is-streaming="true"], [data-message-author-role="assistant"]:last-child, .text-streaming'
      );
    }
  `,
  isGenerating: `
    function isGenerating() {
      return !!document.querySelector('[data-is-streaming="true"], .text-streaming, [class*="loading"]');
    }
  `,
};

const gemini = {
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
    }
  `,
  submit: `
    function submit() {
      const btn = document.querySelector('button[aria-label*="Send"]') ||
                  document.querySelector('button[aria-label*="send"]') ||
                  document.querySelector('mat-icon[fonticon="send"]')?.closest('button');
      if (btn && !btn.disabled) { btn.click(); return; }
      const inp = document.querySelector('div[contenteditable="true"][aria-label]') || document.querySelector('.ql-editor');
      if (inp) inp.dispatchEvent(new KeyboardEvent('keydown', { key:'Enter', keyCode:13, bubbles:true, cancelable:true }));
    }
  `,
  findResponseEl: `
    function findResponseEl() {
      const msgs = document.querySelectorAll('.model-response-text, .response-content, [data-testid="response"]');
      if (msgs.length) return msgs[msgs.length - 1];
      return document.querySelector('ms-chunk, .output-content');
    }
  `,
  isGenerating: `
    function isGenerating() {
      return !!document.querySelector('.loading-indicator, .streaming-indicator, [aria-label*="Stop generating"], [aria-label*="Stop"]');
    }
  `,
};

module.exports = { chatgpt, gemini };
