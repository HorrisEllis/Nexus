'use strict';
/**
 * src/picker/cdp-pick.js — the element picker on the DevTools protocol (CDP), in the main process.
 *
 * James, 2026-12-06: "THE ELEMENT PICKER CRASHED MY BROWSER HOOK IT INTO THE CDP DUDE. IM FUCKING SICK OF THIS. NO FUCKING EXCUSES," ·
 * earlier the same day: "clearglass element picker needs to be fixed. its opening .like i need a hotkey or a button".
 *
 * Why. The old picker injected renderer/guardian-picker.js (about 1600 lines, its own overlay, listeners and popups) into the page on
 * every open; on a heavy page with the PC near its memory floor it took the browser down. Here Chromium's own inspect mode does the
 * picking (Overlay.setInspectMode, the same highlight DevTools uses): nothing is injected, the page's code is never touched, and the one
 * small read of the chosen element runs once, after the click.
 *
 * The debugger is attached only while picking and detached right after (src/contexts/google-signin.js notes an attached debugger is a
 * signal some sites read). A debugger already attached (DevTools open) is used and left attached.
 *
 *   pick(contents, { timeoutMs })  → Promise<{ ok, pick } | { ok: false, why }>   one pick; Esc, a navigation or the timeout cancel it
 *   cancel(contents)               → stops a pick in progress on that page (the button pressed again)
 *   picking(contents)              → true while a pick is open on that page
 */

const OPEN = new Map();   // webContents id → { finish }

const HIGHLIGHT = {
  showInfo: true, showStyles: false, showAccessibilityInfo: false,
  contentColor: { r: 56, g: 189, b: 248, a: 0.25 }, borderColor: { r: 56, g: 189, b: 248, a: 1 },
  paddingColor: { r: 56, g: 189, b: 248, a: 0.10 }, marginColor: { r: 56, g: 189, b: 248, a: 0.05 },
};

// read once from the chosen element: the same fields the old picker's pick carried (tag, id_attr, classes, text) plus a selector
const DESCRIBE = `function () {
  const el = this, esc = (s) => (window.CSS && CSS.escape) ? CSS.escape(s) : String(s).replace(/[^a-zA-Z0-9_-]/g, '\\\\$&');
  const sel = (n) => { const parts = []; while (n && n.nodeType === 1 && parts.length < 8) {
      if (n.id) { parts.unshift('#' + esc(n.id)); break; }
      let p = n.tagName.toLowerCase(); const sib = n.parentElement ? [...n.parentElement.children].filter((c) => c.tagName === n.tagName) : [];
      if (sib.length > 1) p += ':nth-of-type(' + (sib.indexOf(n) + 1) + ')';
      parts.unshift(p); n = n.parentElement; }
    return parts.join(' > '); };
  const r = el.getBoundingClientRect();
  return { tag: el.tagName.toLowerCase(), id_attr: el.id || '', classes: typeof el.className === 'string' ? el.className.trim() : '',
    text: (el.innerText || el.value || el.getAttribute('aria-label') || '').trim().slice(0, 300), selector: sel(el),
    name: el.getAttribute('name') || '', type: el.getAttribute('type') || '', placeholder: el.getAttribute('placeholder') || '',
    href: el.getAttribute('href') || '', role: el.getAttribute('role') || '',
    rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }, url: location.href, by: 'cdp' };
}`;

function picking(contents) { return !!(contents && OPEN.has(contents.id)); }

function cancel(contents) {
  const o = contents && OPEN.get(contents.id);
  if (o) o.finish({ ok: false, why: 'cancelled' });
  return { ok: true };
}

function pick(contents, { timeoutMs = 120000 } = {}) {
  if (!contents || contents.isDestroyed()) return Promise.resolve({ ok: false, why: 'no page to pick on' });
  if (OPEN.has(contents.id)) cancel(contents);
  const dbg = contents.debugger;
  let mine = false;
  try { if (!dbg.isAttached()) { dbg.attach('1.3'); mine = true; } }
  catch (e) { return Promise.resolve({ ok: false, why: 'the page could not be inspected: ' + e.message }); }
  const send = (m, p) => dbg.sendCommand(m, p || {});

  return new Promise((resolve) => {
    let done = false, timer = null;
    const onMsg = async (_ev, method, params) => {
      if (method !== 'Overlay.inspectNodeRequested' || done) return;
      try {
        const { object } = await send('DOM.resolveNode', { backendNodeId: params.backendNodeId });
        const r = await send('Runtime.callFunctionOn', { objectId: object.objectId, functionDeclaration: DESCRIBE, returnByValue: true });
        finish({ ok: true, pick: r && r.result ? r.result.value : null });
      } catch (e) { finish({ ok: false, why: 'the element could not be read: ' + e.message }); }
    };
    const onKey = (_e, input) => { if (input.type === 'keyDown' && input.key === 'Escape') finish({ ok: false, why: 'cancelled' }); };
    const onNav = () => finish({ ok: false, why: 'the page moved on' });
    const onDetach = () => finish({ ok: false, why: 'the inspector was closed' });
    async function finish(v) {
      if (done) return; done = true; clearTimeout(timer); OPEN.delete(contents.id);
      try { dbg.removeListener('message', onMsg); dbg.removeListener('detach', onDetach); } catch (_) {}
      try { contents.removeListener('before-input-event', onKey); contents.removeListener('did-start-navigation', onNav); } catch (_) {}
      try { if (dbg.isAttached()) { await send('Overlay.setInspectMode', { mode: 'none', highlightConfig: {} }); await send('Overlay.hideHighlight'); } } catch (_) {}
      try { if (mine && dbg.isAttached()) dbg.detach(); } catch (_) {}
      resolve(v);
    }
    OPEN.set(contents.id, { finish });
    dbg.on('message', onMsg); dbg.on('detach', onDetach);
    contents.on('before-input-event', onKey); contents.on('did-start-navigation', onNav);
    timer = setTimeout(() => finish({ ok: false, why: 'no element was clicked within ' + Math.round(timeoutMs / 1000) + ' s' }), timeoutMs);
    (async () => {
      try { await send('DOM.enable'); await send('Overlay.enable'); await send('Overlay.setInspectMode', { mode: 'searchForNode', highlightConfig: HIGHLIGHT }); }
      catch (e) { finish({ ok: false, why: 'inspect mode could not start: ' + e.message }); }
    })();
  });
}

module.exports = { pick, cancel, picking, DESCRIBE };
