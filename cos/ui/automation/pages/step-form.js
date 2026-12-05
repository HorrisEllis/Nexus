'use strict';
// cos/ui/automation/pages/step-form.js — cut from cos/ui/automation/index.html at its seam, 2026-12-04 (PC42). James: "can you decompose the ui into pages?"
async function typeForm(id, isNew, host, after) { const w = host || document.querySelector('.lib-row[data-pid="' + CSS.escape(id) + '"]'); if (!w) return;
  const x = allPipes().find((y) => y.id === id) || {}; let T = { domains: [], kinds: [] }, F = [];
  const to = () => (typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? AbortSignal.timeout(4000) : undefined);   /* a busy COS never holds the form */
  try { T = await (await fetch('/api/cos/automation/pipeline-types', { cache: 'no-store', signal: to() })).json(); } catch (_) {} try { F = ((await (await fetch('/api/cos/frameworks', { cache: 'no-store', signal: to() })).json()).frameworks || []); } catch (_) {}
  if (!(T.kinds || []).length) T.kinds = MODES.map((m) => ({ id: m[0], about: m[2] }));   /* COS not yet answering: the kinds the canvas draws */
  const opt = (list, cur, none) => '<option value="">' + none + '</option>' + (cur && !list.some((o) => o.id === cur) ? [{ id: cur }] : []).concat(list).map((o) => '<option value="' + esc(o.id) + '"' + (o.id === cur ? ' selected' : '') + ' title="' + esc(o.about || o.name || '') + '">' + esc(o.name || o.id) + '</option>').join('');
  const st = 'background:var(--bg1);color:var(--bright);border:1px solid var(--edge);border-radius:6px;padding:4px 6px;font-size:12px', lb = (t, h) => '<label style="display:flex;flex-direction:column;gap:3px;font-size:11px;color:var(--text2)">' + t + h + '</label>';
  const box = document.createElement('div'); box.className = 'type-form'; box.style.cssText = 'display:grid;grid-template-columns:2fr 1fr 1fr 1fr;gap:8px;margin-top:10px;padding:10px;border:1px solid var(--sky);border-radius:8px';
  box.innerHTML = lb('Name', '<input data-f="name" style="' + st + '">') + lb('Domain', '<select data-f="domain" style="' + st + '">' + opt(T.domains || [], x.domain, 'not given') + '</select>')
    + lb('Kind', '<select data-f="kind" style="' + st + '">' + opt(T.kinds || [], x.kind, 'not given') + '</select>') + lb('Framework', '<select data-f="framework" style="' + st + '">' + opt(F, x.framework, 'the domain\'s') + '</select>')
    + '<div style="grid-column:1/-1">' + lb('End state: the contract it runs to', '<input data-f="endState" style="' + st + '">') + '</div>' + '<div style="grid-column:1/-1">' + lb('Intent: what it is for, in your words', '<input data-f="intent" style="' + st + '">') + '</div>'
    + '<div style="grid-column:1/-1;display:flex;gap:6px;justify-content:flex-end"><button class="lib-b" data-t="cancel">Cancel</button><button class="lib-b" data-t="save">Save</button></div>';
  w.querySelectorAll('.type-form').forEach((n) => n.remove()); w.appendChild(box); const f = (k) => box.querySelector('[data-f="' + k + '"]'); f('name').value = x.name || ''; f('intent').value = x.intent || ''; f('endState').value = (x.endState && x.endState.says) || ''; f('name').focus(); f('name').select();
  // a domain chosen: its own framework is the default shown (cos/pipeline/domains/*.domain frameworks)
  f('domain').onchange = () => { const dm = (T.domains || []).find((o) => o.id === f('domain').value); if (dm && dm.frameworks && dm.frameworks[0] && !f('framework').value) f('framework').value = dm.frameworks[0]; };
  const done = () => { if (isNew) { delete S.drafts[id]; delete S.edits[id]; } if (after) return after(); draw(); };
  box.querySelector('[data-t="cancel"]').onclick = done;
  box.onkeydown = (e) => { if (e.key === 'Escape') done(); else if (e.key === 'Enter' && e.target.tagName === 'INPUT') box.querySelector('[data-t="save"]').click(); };
  box.querySelector('[data-t="save"]').onclick = async () => { const v = { name: f('name').value.trim() || x.name || 'New pipeline', domain: f('domain').value, kind: f('kind').value, framework: f('framework').value, intent: f('intent').value.trim() }; const es = f('endState').value.trim(); if (es && es !== ((x.endState && x.endState.says) || '')) v.endState = { ...(x.endState || {}), says: es };
    const j = isNew ? await cos('POST', 'automation/pipelines', { description: '', vars: {}, settings: {}, tasks: [], ...v }, 'Created') : await cos('PUT', 'automation/pipelines/' + encodeURIComponent(id), v, 'Saved');
    if (j) { if (isNew) { delete S.drafts[id]; delete S.edits[id]; } S.sig = ''; await tick(); draw(); if (after) after(); } }; }
// 2026-11-26 — James: "Also not a dropdown. A list for the pipelines in raid. Update the runs tab with the list of pipelines, with the pieces as a
// progress bar. Ability it edit, rename, deleted, create, pause, stop, completely manage. Title is what it is. UUID or node id is meta data".
// Every pipeline a row: its title as it is, its progress (the last run's steps done of all, grown ones too; the open one's build nodes passed),
// what it is doing, and its acts through COS's own routes as a person: open, run, pause, continue, stop, rename, delete (archives: kept, restored
// from "show deleted"), runs. Its id is metadata, small, under the title.
