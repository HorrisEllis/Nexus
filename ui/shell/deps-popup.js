/* cos/ui/shell/deps-popup.js — the dependencies popup in COS's shell (2026-12-02).
   James, 2026-12-02: "need to add that to the cos settings. have it popup as a popup with a button to download".
   It asks COS's door (GET /api/cos/deps) on load and every 10 minutes; when Nexus is missing packages it shows a card: what is missing, and
   Download and install (POST /api/cos/deps/install: npm install, run by COS's manager in its own process), then the progress and the result.
   Later hides it for 6 hours. The same look as the update card (lib/ui/update-popup). The Settings page has the same control, always there. */
(function () {
  'use strict';
  const SNOOZE_MS = 6 * 3600 * 1000, EVERY_MS = 10 * 60 * 1000, KEY = 'nexus.deps.later';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let card = null, polling = null;
  function css() {
    if (document.getElementById('nx-deps-css')) return;
    const l = document.createElement('style'); l.id = 'nx-deps-css';
    l.textContent = `.nx-deps{position:fixed;right:20px;bottom:20px;z-index:2147483001;width:min(400px,calc(100vw - 32px));background:#0f121b;color:#e5e7ef;
      border:1px solid #2a3046;border-radius:12px;box-shadow:0 18px 50px rgba(0,0,0,.55);font:13px/1.45 system-ui,-apple-system,'Segoe UI',sans-serif;overflow:hidden}
      .nx-deps .bar{height:3px;background:var(--c,#fbbf24)} .nx-deps .in{padding:14px 16px 12px}
      .nx-deps .k{font:600 10px ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;color:var(--c,#fbbf24)}
      .nx-deps h3{margin:6px 0 4px;font-size:14px;font-weight:600} .nx-deps p{margin:0;color:#a3a9bd;overflow-wrap:anywhere}
      .nx-deps .v{margin-top:6px;font:11px ui-monospace,monospace;color:#7c8299;white-space:pre-wrap;max-height:90px;overflow:auto}
      .nx-deps .row{display:flex;gap:8px;justify-content:flex-end;margin-top:12px}
      .nx-deps button{all:unset;cursor:pointer;padding:6px 12px;border-radius:7px;font-size:12px;border:1px solid #2a3046;color:#d6d9e4}
      .nx-deps button.go{background:var(--c,#fbbf24);border-color:transparent;color:#05070b;font-weight:600} .nx-deps button:focus-visible{outline:2px solid var(--c,#fbbf24)}
      .nx-deps .x{position:absolute;top:8px;right:10px;padding:2px 6px;border:0;color:#7c8299} .nx-deps button[disabled]{opacity:.5;cursor:default}`;
    document.head.appendChild(l);
  }
  async function get() { const r = await fetch('/api/cos/deps'); return r.json(); }
  async function install() { const r = await fetch('/api/cos/deps/install', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ by: 'person' }) }); return r.json(); }
  function hide() { if (card) { card.remove(); card = null; } if (polling) { clearInterval(polling); polling = null; } }
  function render(s) {
    css(); if (!card) { card = document.createElement('div'); card.className = 'nx-deps'; card.setAttribute('role', 'alertdialog'); card.setAttribute('aria-live', 'polite'); document.body.appendChild(card); }
    const job = s.job || null, running = job && job.state === 'running', done = job && job.state === 'done', failed = job && job.state === 'failed';
    card.style.setProperty('--c', done ? '#34d399' : failed ? '#f87171' : '#fbbf24');
    const label = running ? 'Downloading and installing' : done ? 'Installed' : failed ? 'Install failed' : 'Nexus is missing parts';
    const title = running ? 'npm is downloading Nexus\'s packages…' : done ? 'Nexus\'s dependencies are installed' : failed ? 'The install did not finish' : 'Some of Nexus\'s packages are missing';
    const text = running ? `Started ${new Date(job.since).toLocaleTimeString()}. This takes a few minutes; COS keeps running.` : done ? `Done in ${Math.round((job.ms || 0) / 1000)} s. Restart Clear Glass (or COS) to use them.`
      : failed ? 'npm stopped with an error (below). You can try again.' : (s.why || 'Its dependencies need installing.') + '. Without them some systems (Clear Glass) cannot start.';
    const detail = failed ? (job.tail || '') : (!job && s.missing && s.missing.packages && s.missing.packages.length ? 'missing: ' + s.missing.packages.slice(0, 8).join(', ') + (s.missing.count > 8 ? ` … and ${s.missing.count - 8} more` : '') : '');
    card.innerHTML = `<div class="bar"></div><button class="x" aria-label="Close" data-a="close">✕</button><div class="in">
      <div class="k">${esc(label)}</div><h3>${esc(title)}</h3><p>${esc(text)}</p>${detail ? `<div class="v">${esc(detail)}</div>` : ''}
      <div class="row">${running ? '' : done ? '<button data-a="close">OK</button>' : `<button data-a="later">Later</button><button class="go" data-a="install">${failed ? 'Try again' : 'Download and install'}</button>`}</div></div>`;
  }
  async function poll() { try { const s = await get(); render(s); if (!s.job || s.job.state !== 'running') { clearInterval(polling); polling = null; } } catch (_) {} }
  document.addEventListener('click', async (e) => {
    if (!card || !card.contains(e.target)) return;
    const a = e.target && e.target.dataset && e.target.dataset.a; if (!a) return;
    if (a === 'close') return hide();
    if (a === 'later') { try { localStorage.setItem(KEY, String(Date.now() + SNOOZE_MS)); } catch (_) {} return hide(); }
    if (a === 'install') { e.target.disabled = true; try { const r = await install(); render({ job: r.job }); if (!polling) polling = setInterval(poll, 5000); } catch (err) { render({ job: { state: 'failed', tail: String(err && err.message || err) } }); } }
  });
  async function check() {
    let later = 0; try { later = Number(localStorage.getItem(KEY)) || 0; } catch (_) {}
    try { const s = await get(); if (s.job && s.job.state === 'running') { render(s); if (!polling) polling = setInterval(poll, 5000); return; }
      if (s.needed && Date.now() > later) render(s); } catch (_) {}
  }
  window.NexusDepsPopup = { check, show: async () => { try { render(await get()); } catch (_) {} } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', check); else check();
  setInterval(check, EVERY_MS);
})();
