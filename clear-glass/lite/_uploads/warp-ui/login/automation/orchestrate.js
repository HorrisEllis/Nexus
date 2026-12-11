'use strict';
/**
 * login/automation/orchestrate.js
 *
 * Assembles one real selector set (from selectors.js) into a self-contained
 * script string, run inside the actual login window via
 * webContents.executeJavaScript(script, true) — the userGesture flag matters
 * here, some sites gate programmatic .click() on it.
 *
 * This is new orchestration code, NOT copied from Guardian — Guardian's own
 * wait/settle logic is entangled with its NCP job state machine, which
 * warp-ui has no equivalent of. Only the four DOM primitives above are
 * reused verbatim; the polling loop below is a fresh, minimal "wait for
 * generation to start, then finish" state machine, written for exactly
 * this one job (submit once, capture once) rather than Guardian's
 * open-ended streaming/retry pipeline.
 *
 * HONEST LIMIT: this has not been run against a live chatgpt.com or
 * gemini.google.com page — no display server or live logged-in session
 * exists in the sandbox this was built in. The selectors are real
 * (lifted from code that Guardian actually runs); the polling timings
 * and the exact moment "generation has settled" are a best-effort
 * approximation until verified against the real sites.
 */

const selectors = require('./selectors');

function buildAutomationScript(providerId, promptText) {
  const set = selectors[providerId];
  if (!set) throw new Error(`[orchestrate] no selectors for provider '${providerId}'`);

  const encodedPrompt = JSON.stringify(promptText);

  return `
    (async () => {
      ${set.injectText}
      ${set.submit}
      ${set.findResponseEl}
      ${set.isGenerating}

      // loadURL() resolving only means the network load finished — a JS-app
      // page like this still needs time to hydrate and render the composer
      // after that. Poll for injectText() to actually succeed instead of
      // trying exactly once immediately, which is what failed before this
      // fix ('composer element not found on this page' even though the
      // page really was ChatGPT/Gemini, just not rendered yet).
      const COMPOSER_POLL_MS = 500;
      const COMPOSER_TIMEOUT_MS = 20000;
      const composerStart = Date.now();
      let injected = false;
      while (Date.now() - composerStart < COMPOSER_TIMEOUT_MS) {
        if (injectText(${encodedPrompt})) { injected = true; break; }
        await new Promise((r) => setTimeout(r, COMPOSER_POLL_MS));
      }
      if (!injected) {
        return { ok: false, error: 'composer element never appeared on this page within ' + (COMPOSER_TIMEOUT_MS/1000) + 's' };
      }

      await new Promise((r) => setTimeout(r, 300));
      submit();

      const POLL_MS = 400;
      const TIMEOUT_MS = 90000;
      const start = Date.now();
      let sawGenerating = false;

      while (Date.now() - start < TIMEOUT_MS) {
        await new Promise((r) => setTimeout(r, POLL_MS));
        const generating = isGenerating();
        if (generating) sawGenerating = true;
        if (sawGenerating && !generating) {
          const el = findResponseEl();
          const text = el ? (el.innerText || el.textContent || '').trim() : '';
          return text
            ? { ok: true, text }
            : { ok: false, error: 'generation finished but no response element/text was found' };
        }
      }
      return { ok: false, error: 'timed out waiting for a response (never saw generation settle)' };
    })()
  `;
}

module.exports = { buildAutomationScript };
