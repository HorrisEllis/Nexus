'use strict';
// cos/ui/automation/pages/topbar.js — cut from cos/ui/automation/index.html at its seam, 2026-12-04 (PC42). James: "can you decompose the ui into pages?"
// ════ top ════
function topbar() {
  const p = pipe(), r = p && last(p.id), D = S.D, stale = Date.now() - S.ok > 6000;
  $('top').innerHTML = `<div class="logo">C<span>O</span>S</div>
    ${S.stack.length ? `<button class="dd" id="backBtn" title="Back to the pipeline this one sits in">‹ ${esc((allPipes().find((x) => x.id === S.stack[S.stack.length - 1]) || {}).name || 'back')}</button><span style="color:var(--text3)">/</span>` : ''}
    <button class="dd" id="pick"><span class="sd" style="background:${col(r && r.status)}"></span><b>${esc(p ? p.name : 'Choose a pipeline')}</b><span style="color:var(--text3);font:11px var(--mono)">${r ? esc(r.status) + ' · ' + ago(r.at) : ''}</span>${icon('chev').replace('class="i"', 'class="i chev"')}</button>
    ${p ? `<button class="dd" id="modeBtn" title="The pipeline's type">${icon(modeOf(p) === 'branching' || modeOf(p) === 'linear' ? 'canvas' : modeOf(p) === 'radial' ? 'radial' : 'gate')}${esc((MODES.find((m) => m[0] === kindOf(p)) || MODES[1])[1])}${icon('chev').replace('class="i"', 'class="i chev"')}</button>` : ''}
    <button class="dd" id="addBtn">${icon('plus')}Add step${icon('chev').replace('class="i"', 'class="i chev"')}</button>
    <button class="dd primary" id="runBtn">${icon('play')}Run${icon('chev').replace('class="i"', 'class="i chev"')}</button>
    ${S.edits[S.pid] ? `<button class="dd" id="draftBtn" title="Your changes are a draft"><span class="sd" style="background:var(--violet)"></span>Draft · ${S.edits[S.pid]} ${S.edits[S.pid] === 1 ? 'change' : 'changes'}${icon('chev').replace('class="i"', 'class="i chev"')}</button>` : ''}
    <div class="grow"></div>
    <button class="search-hint" id="pal">${icon('search')}<span class="grow" style="text-align:left">Search commands</span><span class="kbd">Ctrl K</span></button>
    <button class="icon-btn" id="sys" title="${stale ? 'Not answering' : 'Live'}"><span class="sd" style="background:${stale ? 'var(--coral)' : 'var(--ok)'};${stale ? '' : 'animation:pulse 2s infinite'}"></span></button>
    <button class="icon-btn" id="more" title="More">${icon('more')}</button>`;
  $('pick').onclick = (e) => dropdown(e.currentTarget, (D ? allPipes() : []).map((x) => { const lr = last(x.id); return { label: x.name, dot: col(lr && lr.status), hint: lr ? lr.status + ' · ' + ago(lr.at) : 'never run', run: () => choose(x.id) }; }) .concat(['-', { label: 'New pipeline', icon: 'plus', run: () => ACTIONS['pipe.new'].run() }]), { search: true, placeholder: 'Find a pipeline' });
  /* 2026-11-26 (his: "not a dropdown. A list for the pipelines"): the open pipeline's name takes you to the list of all of them */ $('pick').onclick = () => { S.view = 'runs'; S.runsOf = null; draw(); }; $('pick').title = 'All pipelines';
  $('runBtn').onclick = (e) => dropdown(e.currentTarget, fromActions(MENUS.run));
  $('addBtn').onclick = (e) => { loadCat(); dropdown(e.currentTarget, catMenu('after'), { search: true, placeholder: S.sel ? 'Add after the selected step' : 'Add at the end' }); };
  if ($('modeBtn')) $('modeBtn').onclick = (e) => dropdown(e.currentTarget, [{ h: 'Type' }, ...MODES.map(([k, l, d, lay]) => ({ label: l, desc: d, icon: lay === 'branching' || lay === 'linear' ? 'canvas' : lay === 'radial' ? 'radial' : 'gate', hint: kindOf(pipe()) === k ? '✓' : '', run: () => { edit((q) => { q.kind = k; delete q.layout; }); S.vp = null; S.sig = ''; work(); } })),
    '-', { label: 'The kind is saved with the pipeline. COS’s engine runs steps by their dependencies today; a run order of its own for radial and the field is the next phase.', disabled: ' ' }]);
  if ($('backBtn')) $('backBtn').onclick = () => { const id = S.stack.pop(); choose(id, true); };
  if ($('draftBtn')) $('draftBtn').onclick = (e) => dropdown(e.currentTarget, fromActions(MENUS.draft));
  $('more').onclick = (e) => dropdown(e.currentTarget, fromActions(MENUS.more));
  $('pal').onclick = palette;
  $('sys').onclick = (e) => { if (!D) return; const h = D.host || {}, m = D.loaded[0];
    dropdown(e.currentTarget, [{ h: stale ? 'Not answering' : 'Live · ' + new Date(D.at).toLocaleTimeString() }, { label: 'Ollama', hint: m ? model(m.name) + ' · ' + (m.vramMB / 1024).toFixed(1) + ' GB VRAM' : 'no model loaded', icon: 'model' },
      { label: 'Memory free', hint: h.freeMB != null ? (h.freeMB / 1024).toFixed(1) + ' GB' : '—', icon: 'chip' }, { label: 'CPU', hint: h.cpuPct != null ? h.cpuPct + '%' : '—', icon: 'chip' }, '-',
      { h: 'Systems · ' + D.systems.filter((s) => s.state === 'up').length + '/' + D.systems.length + ' up' }, ...D.systems.map((s) => ({ label: s.name, dot: s.state === 'up' ? 'var(--ok)' : s.state === 'degraded' ? 'var(--amber)' : 'var(--text3)', hint: s.state }))]); };
  const pr = $('progress'); pr.innerHTML = p ? p.tasks.map((t) => `<i style="background:${r ? col(st(r, t.id)) : 'var(--edge)'}" title="${esc(t.label)}"></i>`).join('') : '';
}
function choose(id, nested) { if (!nested) S.stack = []; S.pid = id; store.set('pid', id); S.sel = null; S.vp = null; S.sig = ''; draw(); loadBase(id); }
async function loadBase(id) { if (!id || S.base[id]) return; S.base[id] = { loading: true }; try { S.base[id] = await (await fetch('/api/cos/view/baseline?pipeline=' + encodeURIComponent(id))).json() || {}; } catch (_) { S.base[id] = {}; } if (S.pid === id) { S.sig = ''; work(); dock(); } }

