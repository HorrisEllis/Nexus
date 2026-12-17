'use strict';
// cos/ui/automation/pages/chat-page.js — cut from cos/ui/automation/index.html at its seam, 2026-12-04 (PC42). James: "can you decompose the ui into pages?"
const CHAT_URL = 'http://127.0.0.1:47160/';   // 2026-12-06 — his: "it needs to point to where the chat is since it moved": Co-pilot serves the chat (was its own server on 47160)
function placeChat() { let f = $('chat-frame'); const slot = document.querySelector('#dock-col .dk-panel[data-p="chat"]:not(.folded) .chat-slot');
  if (!slot) { if (f) f.style.display = 'none'; return; }
  if (!f) { f = document.createElement('iframe'); f.id = 'chat-frame'; f.title = 'Chat'; f.src = CHAT_URL; document.body.appendChild(f); }
  const r = slot.getBoundingClientRect(); Object.assign(f.style, { display: 'block', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }); }
addEventListener('resize', () => placeChat());
