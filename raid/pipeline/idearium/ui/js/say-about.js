// idearium/ui/js/say-about.js — feedback on any of it (EMB24 (b) v V2, 2026-12-19). James Brooks: "need to be able to give feedback on any of it." ·
// "yes, the tabs inform each other. can you make it all integrated." What is said is a note of the repo about that thing: about says what it is (a step, a file,
// an event, the spec), cause the event it answers when there is one. The note is chained into the project's core (idea/notes/<id>.eg, cause = "..."), so the core's
// line shows it with its cause, the Ideas tab's Written down shows what it is about, and the Code tab shows it in that file's history.
(function () {
  'use strict';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const said = [];   // who wants to hear that something was said: the tabs that show it
  /** sayAboutBox(about, cause) → the markup of a small box, to be put where the thing is shown; sayAboutWire(root, repoUuid) makes every box in root work */
  window.sayAboutBox = function (about, cause) {
    return `<div class="say-about" data-about="${esc(about)}" data-cause="${esc(cause || '')}">
      <textarea rows="2" placeholder="say something about ${esc(about)} — Enter saves, Shift+Enter a new line"></textarea>
      <div class="say-row"><span class="say-what">about ${esc(about)}${cause ? ` · answers ${esc(cause)}` : ''}</span><button class="say-go">say it</button></div></div>`;
  };
  window.sayAboutWire = function (root, repoUuid) {
    if (!root || !repoUuid) return;
    root.querySelectorAll('.say-about').forEach((box) => {
      if (box.dataset.wired) return; box.dataset.wired = '1';
      const ta = box.querySelector('textarea'), go = box.querySelector('.say-go');
      box.addEventListener('click', (e) => e.stopPropagation());
      const send = async () => {
        const body = ta.value.trim(); if (!body) return;
        go.disabled = true; go.textContent = 'saying…';
        try {
          const r = await api(`/api/repos/${repoUuid}/notes`, { method: 'POST', body: JSON.stringify({ body, kind: 'note', about: box.dataset.about, cause: box.dataset.cause || '' }) }, 20000);
          ta.value = ''; go.textContent = 'said ✓';
          for (const f of said) { try { f(repoUuid, r && r.note); } catch (_) {} }
        } catch (e) { go.textContent = 'say it'; if (typeof toast === 'function') toast(e.message, 'err'); }
        finally { setTimeout(() => { go.disabled = false; if (go.textContent === 'said ✓') go.textContent = 'say it'; }, 1500); }
      };
      go.addEventListener('click', send);
      ta.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } });
    });
  };
  /** onSaidAbout(f) — f(repoUuid, note) after each thing said */
  window.onSaidAbout = function (f) { if (typeof f === 'function') said.push(f); };
})();
