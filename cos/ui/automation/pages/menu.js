'use strict';
// cos/ui/automation/pages/menu.js — cut from cos/ui/automation/index.html at its seam, 2026-12-04 (PC42). James: "can you decompose the ui into pages?"
// ════ ACTIONS — the one list every menu, the palette and the shortcuts read ════
const ACTIONS = {
  'run.start':    { label: 'Run pipeline', icon: 'play', kbd: 'R', group: 'Run', off: () => !pipe() ? 'Choose a pipeline.' : S.edits[S.pid] ? 'Save it first.' : null, run: () => cos('POST', 'automation/pipelines/' + pipe().id + '/run', { by: 'person' }, 'Started') },
  'run.pause':    { label: 'Pause', icon: 'pause', group: 'Run', off: () => !liveRun() ? 'No run in progress.' : null, run: () => cos('POST', 'automation/pipeline-runs/' + liveRun().id + '/pause', { by: 'person' }, 'Paused') },
  'run.continue': { label: 'Continue', icon: 'play', group: 'Run', off: () => !liveRun() ? 'No paused run.' : null, run: () => cos('POST', 'automation/pipeline-runs/' + liveRun().id + '/continue', { by: 'person' }, 'Continued') },
  'run.retry':    { label: 'Retry from selected step', icon: 'retry', group: 'Run', off: () => !(S.sel && S.sel.t === 'step') ? 'Select a step first.' : !(pipe() && last(pipe().id)) ? 'This pipeline has not run yet.' : null, run: () => cos('POST', 'pipeline/runs/' + last(pipe().id).id + '/retry', { by: 'person', from: S.sel.id }, 'Retrying from ' + S.sel.id) },
  'run.model':    { label: 'Change model…', icon: 'model', group: 'Run', off: () => later },
  'run.cancel':   { label: 'Cancel run', icon: 'stop', group: 'Run', danger: true, off: () => !liveRun() ? 'No run in progress.' : null, run: () => cos('POST', 'automation/pipeline-runs/' + liveRun().id + '/cancel', { by: 'person' }, 'Cancelled') },
  'step.inspect': { label: 'Inspect', icon: 'inspect', kbd: 'I', group: 'Step', off: () => !S.sel ? 'Nothing selected.' : null, run: () => openStepScreen(S.sel.id, S.sel.t) },   // 2026-12-06: his "no inspector" (2026-11-30): the full screen, not the side panel
  'step.runTo':   { label: 'Run to here', icon: 'play', group: 'Step', off: () => later },
  'step.skip':    { label: 'Skip this step', icon: 'skip', group: 'Step', off: () => later },
  'step.copyId':  { label: 'Copy id', icon: 'copy', group: 'Step', off: () => !S.sel ? 'Nothing selected.' : null, run: () => copy(S.sel.id) },
  'gate.edit':    { label: 'Edit condition…', icon: 'gate', group: 'Gate', off: () => later },
  'call.pin':     { label: 'Pin this call', icon: 'pin', group: 'Call', off: () => !S.job ? 'No call.' : null, run: () => { S.pinned = true; draw(); } },
  'call.live':    { label: 'Follow the live call', icon: 'play', group: 'Call', off: () => !S.pinned ? 'Already following.' : null, run: () => { S.pinned = false; draw(); } },
  'call.copy':    { label: 'Copy output', icon: 'copy', group: 'Call', off: () => !job() ? 'No call.' : null, run: () => copy(job().text) },
  'call.context': { label: 'Show what it was given', icon: 'panel', group: 'Call', off: () => !job() ? 'No call.' : null, run: () => openPanel('context') },
  'call.replay':  { label: 'Replay on the tape', icon: 'tape', group: 'Call', off: () => 'Joins with the Tape view.' },
  'call.all':     { label: () => S.all ? 'Hide background checks' : 'Show background checks', icon: 'console', group: 'Call', run: () => { S.all = !S.all; S.pinned = false; draw(); } },
  'call.wrap':    { label: () => S.wrap ? 'No wrap' : 'Wrap lines', icon: 'console', group: 'Call', run: () => { S.wrap = !S.wrap; draw(); } },
  'call.think':   { label: () => S.think ? 'Hide thinking' : 'Show thinking', icon: 'console', group: 'Call', off: () => !(job() && job().thinking) ? 'This call has no thinking.' : null, run: () => { S.think = !S.think; draw(); } },
  'view.fit':     { label: 'Fit to screen', icon: 'fit', kbd: 'F', group: 'View', run: () => fit() },
  'view.in':      { label: 'Zoom in', icon: 'plus', kbd: '+', group: 'View', run: () => zoom(1.2) },
  'view.out':     { label: 'Zoom out', icon: 'minus', kbd: '−', group: 'View', run: () => zoom(1 / 1.2) },
  'view.max':     { label: () => S.max ? 'Show the canvas with the console' : 'Console full height', icon: 'console', kbd: 'C', group: 'View', run: () => { S.max = !S.max; S.sig = ''; S.vp = null; work(); } },
  'dock.cli':     { label: 'Open the terminal (COS CLI)', icon: 'console', kbd: 'T', group: 'Panels', run: () => { openPanel('terminal'); loadLogs().then(dock); setTimeout(() => { const i = $('cliLine'); if (i) i.focus(); }, 50); } },
  'dock.lineage': { label: 'Show provenance and lineage', icon: 'ledger', kbd: 'L', group: 'Panels', run: () => openPanel('lineage') },
  // 2026-12-06 (AD15e) — his: "yes make it eg aware": a build's lineage, as Emerge drew it, in the node screen
  'eg.lineage':   { label: 'Open a build’s lineage (Emerge)', icon: 'ledger', group: 'Emerge', run: () => openEgLineage() },
  // 2026-12-06 — his: "actually cos is fine since it is up constantly": Copilot's builds on this canvas, read only (node-screen.js openCopilotBuild)
  'copilot.build': { label: 'Open a Copilot build', icon: 'ledger', group: 'Copilot', run: () => openCopilotBuild() },
  'step.add':     { label: 'Add a step…', icon: 'plus', kbd: 'A', group: 'Edit', run: () => setTimeout(() => menu(catMenu('after'), null, { search: true, palette: true, placeholder: S.sel ? 'Add a step after the selected one' : 'Add a step at the end' }), 0) },
  'step.beside':  { label: 'Add a parallel branch…', icon: 'gate', group: 'Edit', off: () => !(S.sel && S.sel.t === 'step') ? 'Select a step first.' : null, run: () => setTimeout(() => menu(catMenu('beside'), null, { search: true, palette: true, placeholder: 'A step beside the selected one (same inputs)' }), 0) },
  'step.if':      { label: 'Add an If… after it', icon: 'gate', group: 'Edit', off: () => !catOf('condition') ? 'No condition step in the catalogue.' : null, run: () => addStep('condition', 'after') },
  'step.dup':     { label: 'Duplicate', icon: 'copy', kbd: 'D', group: 'Edit', off: () => !(S.sel && S.sel.t === 'step') ? 'Select a step first.' : null, run: () => dupStep(S.sel.id) },
  'step.del':     { label: 'Delete step', icon: 'stop', kbd: 'DELETE', group: 'Edit', danger: true, off: () => !(S.sel && S.sel.t === 'step') ? 'Select a step first.' : null, run: () => delStep(S.sel.id) },
  'gate.editIt':  { label: 'Edit gate', icon: 'gate', group: 'Edit', off: () => !S.sel ? 'Select a step or gate.' : null, run: () => { S.sel = { t: 'gate', id: S.sel.id }; S.sig = ''; work(); openPanel('inspector'); } },
  'pipe.new':     { label: 'New pipeline', icon: 'plus', group: 'Pipeline', run: () => { const id = 'new-' + Date.now().toString(36); S.drafts[id] = { id, name: 'New pipeline', description: '', vars: {}, settings: {}, tasks: [] }; S.edits[id] = 1; choose(id); } },
  'pipe.save':    { label: 'Save', icon: 'export', kbd: 'S', group: 'Pipeline', off: () => !S.edits[S.pid] ? 'No changes.' : null, run: () => savePipe() },
  'pipe.discard': { label: 'Discard changes', icon: 'stop', group: 'Pipeline', danger: true, off: () => !S.edits[S.pid] ? 'No changes.' : null, run: () => { delete S.drafts[S.pid]; delete S.edits[S.pid]; S.sel = null; S.sig = ''; S.vp = null; if (!pipe()) S.pid = null; draw(); } },
  'dock.vars':    { label: 'Inputs', icon: 'vars', group: 'Panels', run: () => openPanel('pipeline') },
  'dock.pipe':    { label: 'Pipeline settings', icon: 'settings', group: 'Panels', run: () => openPanel('pipeline') },
  'dock.lib':     { label: 'Step library', icon: 'canvas', group: 'Panels', run: () => { openPanel('library'); loadCat(); } },
  'view.add':     { label: 'Add a step…', icon: 'plus', group: 'View', off: () => later },
  'pipe.export':  { label: 'Export .pipeline', icon: 'export', group: 'Pipeline', off: () => !pipe() ? 'Choose a pipeline.' : null, run: () => { window.open('/api/cos/automation/pipelines/' + encodeURIComponent(pipe().id) + '/node', '_blank'); } },
  'pipe.erv':     { label: 'Open on ERAVOS canvas', icon: 'open', group: 'Pipeline', off: () => later },
  'pipe.dup':     { label: 'Duplicate', icon: 'copy', group: 'Pipeline', off: () => !pipe() ? 'Choose a pipeline.' : null, run: () => { const p = pipe(); cos('POST', 'automation/pipelines', { name: p.name + ' (copy)', description: p.description, vars: p.vars, settings: p.settings, tasks: p.tasks }, 'Duplicated'); } },
  'pipe.copyId':  { label: 'Copy pipeline id', icon: 'copy', group: 'Pipeline', off: () => !S.pid ? 'No pipeline.' : null, run: () => copy(S.pid) },
  'dock.all':     { label: 'Open every panel', icon: 'panel', group: 'Panels', run: () => { S.open = new Set(PANELS.map((x) => x.id)); save(); draw(); } },
  'dock.none':    { label: 'Close every panel', icon: 'panel', group: 'Panels', run: () => { S.open.clear(); save(); draw(); } },
};
const copy = (t) => { try { navigator.clipboard.writeText(String(t || '')); toast('Copied'); } catch (_) { toast('Copy failed'); } };
const save = () => { store.set('dock', [...S.open]); store.set('folded', [...S.folded]); };
// 2026-11-30 — his: "no inspector. no lineage side tab": both live only inside the node's full screen (right-click → Open)
const openPanel = (id) => { S.open.add(id); S.folded.delete(id); save(); dock(); rail(); };
const MENUS = {
  run: ['run.start', 'run.pause', 'run.continue', '-', 'run.retry', 'run.model', '-', 'run.cancel'],
  more: ['pipe.new', 'pipe.dup', 'pipe.export', 'pipe.erv', 'pipe.copyId', '-', 'dock.pipe', 'dock.lib', 'dock.lineage', 'eg.lineage', 'copilot.build', 'dock.cli', '-', 'view.fit', 'view.max', 'dock.all', 'dock.none'],
  step: ['step.inspect', 'gate.editIt', '-', 'step.add', 'step.beside', 'step.if', '-', 'step.dup', 'step.del', '-', 'run.retry', 'step.runTo', 'step.skip', '-', 'step.copyId'],
  gate: ['gate.editIt', '-', 'step.add', 'step.if', '-', 'run.retry', 'step.copyId'],
  draft: ['pipe.save', 'pipe.discard'],
  canvas: ['step.add', 'dock.lib', '-', 'view.fit', 'view.in', 'view.out', 'view.max', '-', 'dock.pipe', 'dock.lineage', 'eg.lineage', 'copilot.build', 'dock.cli', '-', 'run.start'],
  call: ['call.pin', 'call.live', 'call.copy', 'call.context', 'call.replay', '-', 'call.think', 'call.wrap', 'call.all', '-', 'view.max', 'dock.cli'],
};
const lbl = (a) => typeof a.label === 'function' ? a.label() : a.label;

// ════ the menu component ════
let MENU = null;
function closeMenu() { if (MENU) { MENU.el.remove(); if (MENU.anchor) MENU.anchor.classList.remove('open'); MENU = null; } }
function menu(items, at, opts = {}) {
  closeMenu(); const el = document.createElement('div'); el.className = 'menu' + (opts.palette ? ' palette' : ''); document.body.appendChild(el);
  let q = '', act = 0;
  const render = () => {
    const list = opts.search ? items.filter((x) => x === '-' || x.h || (x.label + ' ' + (x.hint || '')).toLowerCase().includes(q.toLowerCase())) : items;
    const clean = list.filter((x, i, a) => !(x === '-' && (i === 0 || a[i - 1] === '-' || i === a.length - 1)));
    const pick = clean.filter((x) => x !== '-' && !x.h && !x.disabled); act = Math.min(act, Math.max(0, pick.length - 1));
    el.innerHTML = (opts.search ? `<input placeholder="${esc(opts.placeholder || 'Search')}" value="${esc(q)}">` : '') + (clean.length ? clean.map((x) => x === '-' ? '<div class="sep"></div>' : x.h ? `<div class="mh">${esc(x.h)}</div>`
      : `<button class="mi ${x.danger ? 'danger' : ''} ${pick[act] === x ? 'act' : ''}" ${x.disabled ? `disabled title="${esc(x.disabled)}"` : ''}>${x.icon ? icon(x.icon) : x.glyph ? `<span class="gl">${esc(x.glyph)}</span>` : x.dot ? `<span class="sd" style="background:${x.dot}"></span>` : ''}<span class="lab">${esc(x.label)}${x.desc ? `<small>${esc(x.desc)}</small>` : ''}</span>${x.hint ? `<span class="hint">${esc(x.hint)}</span>` : ''}</button>`).join('') : '<div class="none">Nothing matches.</div>');
    el.querySelectorAll('.mi').forEach((b, i) => { const x = clean.filter((y) => y !== '-' && !y.h)[i]; b.onclick = () => { if (x.disabled) return; closeMenu(); x.run && x.run(); }; b.onmouseenter = () => { if (!x.disabled) { act = pick.indexOf(x); el.querySelectorAll('.mi').forEach((y) => y.classList.remove('act')); b.classList.add('act'); } }; });
    const inp = el.querySelector('input'); if (inp) { inp.oninput = () => { q = inp.value; act = 0; render(); }; inp.focus(); inp.setSelectionRange(q.length, q.length); }
    MENU.pick = pick; MENU.act = () => act; MENU.move = (d) => { act = (act + d + pick.length) % Math.max(1, pick.length); render(); };
  };
  MENU = { el, anchor: opts.anchor || null }; if (opts.anchor) opts.anchor.classList.add('open'); render();
  if (!opts.palette) { const r = el.getBoundingClientRect(); let x = at.x, y = at.y; if (x + r.width > innerWidth - 8) x = innerWidth - r.width - 8; if (y + r.height > innerHeight - 8) y = Math.max(8, at.y - r.height - (at.h || 0)); el.style.left = x + 'px'; el.style.top = y + 'px'; }
}
const fromActions = (ids) => ids.map((id) => { if (id === '-') return '-'; const a = ACTIONS[id]; const off = a.off && a.off(); return { label: lbl(a), icon: a.icon, hint: a.kbd, danger: a.danger, disabled: off || (a.run ? null : later), run: a.run }; });
const dropdown = (btn, items, opts = {}) => { if (MENU && MENU.anchor === btn) return closeMenu(); const r = btn.getBoundingClientRect(); menu(items, { x: r.left, y: r.bottom + 4, h: r.height + 8 }, { ...opts, anchor: btn }); };
function palette() {
  const it = [{ h: 'Views' }, ...VIEWS.map((v) => ({ label: 'Go to ' + v.label, icon: v.id, run: () => setView(v.id) })),
    { h: 'Pipelines' }, ...(S.D ? S.D.pipelines.map((p) => ({ label: p.name, dot: col(last(p.id) && last(p.id).status), hint: p.tasks.length + ' steps', run: () => choose(p.id) })) : []),
    { h: 'Panels' }, ...PANELS.map((x) => ({ label: (S.open.has(x.id) ? 'Close ' : 'Open ') + x.label, icon: 'panel', run: () => { S.open.has(x.id) ? S.open.delete(x.id) : S.open.add(x.id); save(); dock(); rail(); } })),
    { h: 'Actions' }, ...fromActions(Object.keys(ACTIONS).filter((k) => !k.startsWith('dock')))];
  menu(it, null, { search: true, palette: true, placeholder: 'Type a command, a pipeline or a view' });
}

