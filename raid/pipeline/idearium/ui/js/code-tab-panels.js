// ════════════════════════════════════════════════════════════════════════════
// §CODE TAB, expanded — idearium/ui/js/code-tab-panels.js (0.60.82 CE6 · CE7 · CE9)
// UUID: nexus-idearium-ui-code-tab-panels-v1-0000-2026-1016-jamesbrooks-001
// Map: docs/2026-10-15-code-tab-run-state-phasemap.spec (addendum 2026-10-16 (b))
//
// James, 2026-10-16: "expand the code tab in repo. the file and code tab merge. all of it from the phases3"
// James, 2026-10-15: "also the manage from the files tab, should be in the code tab." · "yes one tab." · "code tab needs
// all the activity, response ledger, etc." · "add ai assisted coding using the chunking and line count tool for the ai to
// change lines at a time or a section."
//
// What lives here (code-surface.js draws the tab and calls these):
//   CE6  the Files tab's work, in the Code tab: the tree's filter, add a file, delete one (to .trash/, as before); the open
//        file's edit mode (save through POST …/file, the one write path, so a save is versioned) and Manage (the same
//        workbench, file-manage.js, given the Code tab's file and picked lines). The Files button is gone: setRepoSubtab
//        ('files') and openApiRepoFile() open the Code tab (app.js), so every old link still lands.
//   CE7  the picked lines with an action (change · expand · refactor · fix · document · explain) → POST …/code/assist: the
//        agent gets exactly those lines; what comes back is a proposal for exactly them, a diff above the code
//   CE9  the bottom panel: activity (as before), runs (the run state Nexus keeps: goal, attempts, the agents tried, each
//        step, the files read and changed, what happened — and rewind), the route copilot gives, responses (the repo
//        agent's exchanges), and the Plan panel's views (tasks · log · control · versions · machine) mounted here
// Nothing here stores anything; every number is read from a route.
// ════════════════════════════════════════════════════════════════════════════

const CX = { filter: '', editing: false, draft: null, panel: 'activity', runs: null, runsError: null, resp: null, respError: null, openRuns: new Set(), work: null, workError: null, workFor: null, changes: null, changesError: null, changeOpen: null, change: null, changeMsg: null };
try { const v = localStorage.getItem('idearium.cs.panel'); if (v) CX.panel = v; } catch (_) {}

// ── CE6: the tree's actions ──────────────────────────────────────────────────────────────────────────
function cxFilter(v) {
  CX.filter = String(v || '');
  const repo = CURRENT_API_REPO; const left = document.getElementById('cs-left'); if (!repo || !left) return;
  left.innerHTML = _csTree(repo);
  const i = document.getElementById('cs-filter'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); }
}
function cxMatches(p) { const q = CX.filter.trim().toLowerCase(); return !q || String(p).toLowerCase().includes(q); }
async function _cxReloadRepo(repo) {
  if (typeof loadApiRepos === 'function') await loadApiRepos();
  const fresh = typeof API_REPOS !== 'undefined' ? API_REPOS.find(r => r.uuid === repo.uuid) : null;
  if (fresh) CURRENT_API_REPO = (fresh.lite && typeof _fullRepo === 'function' ? (await _fullRepo(repo.uuid)) : null) || fresh;   // 2026-11-14 IL1
  if (typeof loadFileStates === 'function') await loadFileStates(CURRENT_API_REPO, { force: true });
}
async function cxAddFile() {
  const repo = CURRENT_API_REPO; if (!repo) return;
  const p = typeof themedPrompt === 'function' ? await themedPrompt('new file path (e.g. src/notes.md):', 'add file') : prompt('new file path');
  if (!p) return;
  try { await api(`/api/repos/${repo.uuid}/file`, { method: 'POST', body: JSON.stringify({ path: p, content: '' }) }); toast(`created ${p}`, 'ok'); }
  catch (e) { toast(`create failed: ${e.message}`, 'err'); return; }
  await _cxReloadRepo(repo);
  await csOpen(p);
}
async function cxDeleteFile(p) {
  const repo = CURRENT_API_REPO; if (!repo || !p) return;
  if (!confirm(`delete ${p}? (moved to .trash/, not permanently erased — §7.4)`)) return;
  try { await api(`/api/repos/${repo.uuid}/file?path=${encodeURIComponent(p)}`, { method: 'DELETE' }); toast(`deleted ${p}`, 'ok'); }
  catch (e) { toast(`delete failed: ${e.message}`, 'err'); return; }
  if (CS.open === p) { CS.open = null; CS.sel = null; CX.editing = false; }
  await _cxReloadRepo(repo);
  csPaint();
}

// ── CE6: edit by hand, and Manage ────────────────────────────────────────────────────────────────────
function cxEdit(on) {
  if (on && CS.text == null) return;
  if (!on && CX.editing && CX.draft != null && CX.draft !== CS.text && !confirm(`discard unsaved changes to ${CS.open}?`)) return;
  CX.editing = !!on; CX.draft = on ? CS.text : null;
  csPaint();
  if (on) { const t = document.getElementById('cs-editor'); if (t) t.focus(); }
}
function cxDirty() { return CX.editing && CX.draft != null && CX.draft !== CS.text; }
async function cxSave() {
  const repo = CURRENT_API_REPO; if (!repo || !CS.open || !CX.editing) return;
  const t = document.getElementById('cs-editor'); const content = t ? t.value : CX.draft;
  try { await api(`/api/repos/${repo.uuid}/file`, { method: 'POST', body: JSON.stringify({ path: CS.open, content }) }); }
  catch (e) { toast(`save failed: ${e.message}`, 'err'); return; }
  toast(`saved ${CS.open}`, 'ok');
  CS.text = content; CX.editing = false; CX.draft = null;
  await csAfterChange();
}
function _cxEditorHtml() {
  return `<div class="cx-edit"><div class="cx-edit-bar"><span class="cs-dim">editing by hand — a save writes the file (and is a version); Ctrl+S saves, Esc cancels</span><span class="cs-grow"></span>
      <button class="cs-chip-btn" onclick="cxEdit(false)">cancel</button><button class="cs-chip-btn on" onclick="cxSave()">save</button></div>
    <textarea id="cs-editor" class="cx-editor" spellcheck="false" oninput="CX.draft=this.value"
      onkeydown="if((event.ctrlKey||event.metaKey)&&event.key==='s'){event.preventDefault();cxSave()}else if(event.key==='Escape'){cxEdit(false)}">${escapeHtml(CX.draft == null ? CS.text || '' : CX.draft)}</textarea></div>`;
}
/** Manage: the Files tab's workbench, on the Code tab's open file and picked lines (file-manage.js reads CS when the Code tab is up) */
function cxManage() {
  if (!CS.open) { toast('open a file first', 'err'); return; }
  if (typeof ACTIVE_API_FILE !== 'undefined') ACTIVE_API_FILE = CS.open;
  if (typeof openManagePanel === 'function') openManagePanel();
}

// ── CE7: the picked lines, with an action ────────────────────────────────────────────────────────────
const CX_ACTIONS = [['change', 'change', 'change these lines as you say (type it below)'], ['expand', 'expand', 'add what they are missing for their purpose'],
  ['refactor', 'refactor', 'the same behaviour, a better structure'], ['fix', 'fix', 'find the real fault in these lines and fix it'],
  ['document', 'document', 'comments only, no behaviour change'], ['explain', 'explain', 'what they do and how they connect — nothing is changed']];
function _cxLinesHtml() {
  if (!CS.open || !CS.sel) return '';
  const a = CS.agent;
  return `<div class="cx-lines"><div class="cs-dim">lines <b>${CS.sel.from}${CS.sel.to !== CS.sel.from ? `–${CS.sel.to}` : ''}</b> → the agent gets exactly these; its answer replaces exactly these, as a diff to Apply</div>
    <div class="cx-acts">${CX_ACTIONS.map(([k, l, d]) => `<button class="cs-chip-btn cx-act" data-a="${k}" title="${escapeHtml(d)}" ${a.busy ? 'disabled' : ''} onclick="cxAssist('${k}')">${l}</button>`).join('')}</div></div>`;
}
async function cxAssist(action) {
  const repo = CURRENT_API_REPO; if (!repo || !CS.open || !CS.sel || CS.agent.busy) return;
  const note = (CS.agent.draft || '').trim();
  if (action === 'change' && !note) { toast('say how to change them (type it in the box below)', 'err'); return; }
  const h = CS.agent.pick !== '' && CS.agent.route ? CS.agent.route[+CS.agent.pick] : null;
  const body = { path: CS.open, from: CS.sel.from, to: CS.sel.to || CS.sel.from, action, ...(note ? { note } : {}), ...(h ? { backend: h.backend, agent: h.agent || null, model: h.model || null } : {}) };
  const where = `${CS.open} ${body.from}${body.to !== body.from ? `–${body.to}` : ''}`;
  CS.agent.lines.push({ role: 'you', text: `${action} ${where}${note ? `: ${note}` : ''}` });
  const line = { role: 'agent', text: 'working on those lines…', meta: null }; CS.agent.lines.push(line);
  CS.agent.draft = ''; CS.agent.busy = true; csPaint();
  let r;
  try { r = await api(`/api/repos/${repo.uuid}/code/assist`, { method: 'POST', body: JSON.stringify(body) }, 20 * 60000); }
  catch (e) { r = { ok: false, error: (e.data && e.data.error) || e.message }; }
  CS.agent.busy = false;
  if (!r.ok) { line.role = 'failed'; line.text = `${r.error || 'no answer'}${r.reply ? `\n\n${r.reply}` : ''}`; }
  else if (action === 'explain') line.text = r.reply || '';
  else line.text = `a change to ${where} is waiting above the code — Apply writes it (a version of its own), Reject drops it`;
  line.meta = [r.provider, r.checksumBefore ? `${r.checksumBefore} → ${r.checksumAfter}` : null, r.funnel && r.funnel.phase ? `phase ${r.funnel.phase.id}` : null, r.funnel && r.funnel.stoppedAt ? `funnel stopped at ${r.funnel.stoppedAt}` : null].filter(Boolean).join(' · ') || null;
  if (r.funnel && !r.funnel.error) { CX.work = r.funnel; CX.workFor = `${action} ${CS.open}${note ? `: ${note}` : ''}`; }
  await csAfterChange();
}

// ── CE9: the bottom panel ────────────────────────────────────────────────────────────────────────────
// §0.60.107 PS3 — charter · agents · jobs left the Plan panel for panels of their own here (James: "make the rest theyre own panel")
const CX_PANELS = [['activity', 'activity'], ['work', 'work'], ['changes', 'changes'], ['flight', 'flight'], ['upload', 'upload'], ['runs', 'runs'], ['responses', 'responses'], ['tasks', 'tasks'], ['log', 'log'], ['control', 'control'], ['versions', 'versions'], ['machine', 'machine'], ['charter', 'charter'], ['agents', 'agents'], ['jobs', 'jobs']];
const CX_PLAN = new Set(['charter', 'agents', 'jobs']);
const CX_RT = new Set(['tasks', 'log', 'control', 'versions', 'machine']);
// §CC1 2026-11-01 — James: "also the code tab, can we consolidate it more. idearium is the system. it can build those projects. thats the
// point the outputs. also the flight recorder". The fifteen panels are no longer one bar under 'runs': each lives in one of two views.
// Build: what goes in and how it is built (input → plan → run). Flight: what happened, the flight recorder first. None removed (§0.3).
const CX_GROUPS = {
  build: ['upload', 'work', 'charter', 'agents', 'jobs', 'control'],
  flight: ['flight', 'activity', 'runs', 'responses', 'changes', 'tasks', 'log', 'versions', 'machine'],
};
const CX_DEFAULT = { build: 'work', flight: 'flight' };
function cxGroupOf(k) { return CX_GROUPS.build.includes(k) ? 'build' : 'flight'; }
function cxPanel(k) {
  CX.panel = CX_PANELS.some(p => p[0] === k) ? k : 'flight';
  // since TB5 the panels open their view: a panel opened from the Plan panel or a shortcut brings up Build or Flight (CC1)
  const g = cxGroupOf(CX.panel);
  if (typeof CS !== 'undefined' && CS.view !== g) { CS.view = g; try { localStorage.setItem('idearium.cs.view', g); } catch (_) {} }
  try { localStorage.setItem('idearium.cs.panel', CX.panel); } catch (_) {}
  if (CX.panel !== 'activity') CS.activity = true;
  csPaint();
  cxPanelLoad();
}
function cxPanelLoad() {
  const repo = CURRENT_API_REPO; if (!repo) return;
  if (CX.panel === 'work') return cxWorkLoad(repo);
  if (CX.panel === 'changes') return cxChangesLoad(repo);
  if (CX.panel === 'flight' && typeof cxFlightLoad === 'function') return cxFlightLoad(repo);   // §FR6 0.60.144 code-tab-flight.js
  if (CX.panel === 'upload' && typeof cxUploadLoad === 'function') return cxUploadLoad(repo);   // §UP4 0.60.173 upload-intent.js
  if (CX.panel === 'runs') return cxRunsLoad(repo);
  if (CX.panel === 'responses') return cxRespLoad(repo);
  if (CX_PLAN.has(CX.panel)) return cxPlanLoad(repo);
  if (CX_RT.has(CX.panel) && typeof rtView === 'function') { rtView(CX.panel); if (typeof rtMounted === 'function') rtMounted(true); }
}
// §FN4 0.60.95 — James: "Every thing the agents do. Needs to determine dependancies, spec, phase, then chunk." The open file's
// four answers, in his order, from POST …/funnel (lib/work-funnel.js, no model); the note being typed is part of the request.
async function cxWorkLoad(repo) {
  if (!CS.open) { CX.work = null; CX.workError = null; if (CX.panel === 'work') _cxPaintPanel(); return; }
  const note = (CS.agent && CS.agent.draft || '').trim();
  const request = `change ${CS.open}${note ? `: ${note}` : ''}`;
  CX.workFor = request;
  try { const r = await api(`/api/repos/${repo.uuid}/funnel`, { method: 'POST', body: JSON.stringify({ request }) }, 30000); if (CX.workFor === request) { CX.work = r; CX.workError = null; } }
  catch (e) { CX.work = null; CX.workError = (e.data && e.data.error) || e.message; }
  if (CX.panel === 'work') _cxPaintPanel();
}
function _cxWork() {
  if (!CS.open) return '<div class="cs-empty">open a file: its dependencies, spec, phase and chunks show here, in that order</div>';
  // the open file changed since the last answer: ask again (once per file; the answer repaints)
  if (!String(CX.workFor || '').includes(` ${CS.open}`) && CX._workAsked !== CS.open && typeof CURRENT_API_REPO !== 'undefined' && CURRENT_API_REPO) { CX._workAsked = CS.open; CX.work = null; cxWorkLoad(CURRENT_API_REPO); }
  if (CX.workError) return `<div class="cs-empty cs-bad">${escapeHtml(CX.workError)}</div>`;
  const f = CX.work; if (!f) return '<div class="cs-empty">mapping the work…</div>';
  const step = (n, label, body, on) => `<div class="cx-work-step${on ? '' : ' cx-work-off'}"><span class="cx-work-n">${n}</span><b>${label}</b> ${body}</div>`;
  const d = f.dependencies, s = f.spec, p = f.phase;
  const dep = d ? `${d.files.map(x => `<code>${escapeHtml(x.path)}</code>${x.exists ? '' : ' <span class="cs-dim">(new)</span>'}`).join(' ') || '—'}${d.requires.length ? `<div class="cs-dim">requires ${escapeHtml(d.requires.map(r => r.path).join(', '))}</div>` : ''}${d.consumers.length ? `<div class="cs-dim">used by (a change can break these) ${escapeHtml(d.consumers.map(c => c.path).join(', '))}</div>` : ''}` : '';
  const spec = s ? (s.specs.map(x => `<code>${escapeHtml(x.path)}</code>`).join(' ') || '—') + ` <span class="cs-dim">${escapeHtml(s.source)}</span>` : '';
  const ph = p ? `<code>${escapeHtml(p.id)}</code> <span class="cs-dim">${escapeHtml(String(p.map || '').split('/').pop())} · ${escapeHtml(p.status || 'no status')}</span>${p.others.length ? `<div class="cs-dim">also ${escapeHtml(p.others.map(o => o.key.split('::').pop()).join(', '))}</div>` : ''}` : '';
  const ch = (f.chunks || []).map(c => `<div>${c.index}. <code>${escapeHtml(c.file)}</code>${c.exports.length ? ` <span class="cs-dim">${escapeHtml(c.exports.slice(0, 6).join(', '))}</span>` : ''}</div>`).join('');
  const stop = (f.missing || []).map(m => `<div class="cs-bad cx-work-stop">stopped at ${escapeHtml(m.step)}: ${escapeHtml(m.why)}</div>`).join('');
  return `<div class="cx-work"><div class="cs-dim">${escapeHtml(f.intent)} · ${escapeHtml(CX.workFor || '')}</div>
    ${step(1, 'dependencies', dep, !!d)}${step(2, 'spec', spec, !!s)}${step(3, 'phase', ph, !!p)}${step(4, 'chunks', ch || '', !!(f.chunks || []).length)}${stop}
    <div class="cs-dim cx-note">the agent is given this before it edits the picked lines (FN1); what is missing is said, and made first once FN2 lands</div></div>`;
}
// §FR2 0.60.114 — each row also says where it was tested (the repo's tree or Nexus's) and its staged batch's test.
// §FR1 0.60.114 — James: "next" (the flight recorder's first piece). Each change an agent made to this repo, one record each:
// what, who, why, checked, where it landed, undo; a row opens its whole record (GET …/changes/:id); missing links are said.
async function cxChangesLoad(repo) {
  try { const r = await api(`/api/repos/${repo.uuid}/changes?limit=40`, {}, 20000); CX.changes = r.changes || []; CX.changesError = null; }
  catch (e) { CX.changes = []; CX.changesError = (e.data && e.data.error) || e.message; }
  if (CX.panel === 'changes') _cxPaintPanel();
}
// §FR3 0.60.117 — Undo from the record: the change's own lines are reversed and every later edit kept; a clash says which lines
async function cxChangeUndo(id, reject = false) {
  const repo = CURRENT_API_REPO; if (!repo) return;
  if (!reject && typeof confirm === 'function' && !confirm('Undo this change? What was there before it is put back; later edits are kept.')) return;
  try {
    const r = await api(`/api/repos/${repo.uuid}/injects/${encodeURIComponent(id)}/${reject ? 'reject' : 'revert'}`, { method: 'POST', body: JSON.stringify({}) }, 30000);
    CX.changeMsg = { id, bad: false, text: reject ? 'rejected' : (r.merged ? 'undone — the later edits were kept' : 'undone') };
  } catch (e) { CX.changeMsg = { id, bad: true, text: (e.data && e.data.error) || e.message }; }
  await cxChangesLoad(repo);
  if (CX.changeOpen === id) cxChangeOpen(id);
}
async function cxChangeOpen(id) {
  const repo = CURRENT_API_REPO; if (!repo) return;
  CX.changeOpen = id; CX.change = null;
  if (CX.panel === 'changes') _cxPaintPanel();
  try { CX.change = await api(`/api/repos/${repo.uuid}/changes/${encodeURIComponent(id)}`, {}, 20000); }
  catch (e) { CX.change = { lines: [`could not read the change: ${(e.data && e.data.error) || e.message}`] }; }
  if (CX.panel === 'changes') _cxPaintPanel();
}
function _cxChanges() {
  if (CX.changesError) return `<div class="cs-empty cs-bad">${escapeHtml(CX.changesError)}</div>`;
  const list = CX.changes; if (!list) return '<div class="cs-empty">reading the changes…</div>';
  if (!list.length) return '<div class="cs-empty">no changes yet: each file an agent writes shows here, with who, why, what was checked and its undo</div>';
  const rows = list.map(c => {
    const open = CX.changeOpen === c.id;
    const act = c.status === 'applied' ? `<button class="tb-btn cx-change-undo" onclick="event.stopPropagation();cxChangeUndo('${escapeHtml(c.id)}')">Undo</button>`
      : (c.status === 'proposed' || c.status === 'staged') ? `<button class="tb-btn cx-change-undo" onclick="event.stopPropagation();cxChangeUndo('${escapeHtml(c.id)}', true)">Reject</button>` : '';
    const msg = CX.changeMsg && CX.changeMsg.id === c.id ? `<div class="${CX.changeMsg.bad ? 'cs-bad' : 'cs-dim'}">${escapeHtml(CX.changeMsg.text)}</div>` : '';
    const det = open ? `<div class="cx-change-detail">${CX.change ? (CX.change.lines || []).map(l => `<div class="${/^missing/.test(l) ? 'cs-bad' : ''}">${escapeHtml(l)}</div>`).join('') : '<div class="cs-dim">reading…</div>'}${act}</div>` : '';
    return `<div class="cx-change${open ? ' cx-change-open' : ''}" data-id="${escapeHtml(c.id)}" onclick="cxChangeOpen('${escapeHtml(c.id)}')">
      <div><span class="cx-change-st cx-st-${escapeHtml(c.status)}">${escapeHtml(c.status)}</span> <code>${escapeHtml(c.path)}</code>${c.lines ? ` <span class="cs-dim">+${c.lines.added} −${c.lines.removed}</span>` : ''} <span class="cs-dim">${escapeHtml(c.agent || '')}</span></div>
      ${c.goal ? `<div class="cs-dim">${escapeHtml(String(c.goal).slice(0, 140))}${c.runHow && c.runHow !== 'task' ? ` (${escapeHtml(c.runHow)})` : ''}</div>` : ''}
      <div class="cs-dim">${c.checked ? (c.checked.skipped && !c.checked.testsRan ? `<span class="cs-bad">not tested</span> · ` : `checked ${c.checked.testsRan}/${c.checked.testsLinked}, ${c.checked.regressions} regressed${c.checked.where ? ` in ${c.checked.where === 'nexus' ? "Nexus's tree" : "the repo's tree"}` : ''} · `) : ''}${c.batch ? `batch of ${c.batch.files}: ${c.batch.ran}/${c.batch.linked}, ${c.batch.regressions} regressed · ` : ''}${c.landed.length ? `version ${escapeHtml(c.landed[0])} · ` : ''}${c.undo ? 'can be undone' : 'no undo'}${c.holes.length ? ` · <span class="cs-bad">missing ${escapeHtml(c.holes.join(', '))}</span>` : ''}</div>${msg}${det}</div>`;
  }).join('');
  return `<div class="cx-changes">${rows}</div>`;
}
async function cxRunsLoad(repo) {
  try { const r = await api(`/api/repos/${repo.uuid}/runs?limit=30`, {}, 20000); CX.runs = r.runs || []; CX.runsError = null; }
  catch (e) { CX.runs = []; CX.runsError = e.message; }
  if (CX.panel === 'runs') _cxPaintPanel();
}
async function cxRespLoad(repo) {
  try { const r = await api(`/api/repos/${repo.uuid}/agent/history?limit=40`, {}, 20000); CX.resp = r.exchanges || []; CX.respError = null; }
  catch (e) { CX.resp = []; CX.respError = e.message; }
  if (CX.panel === 'responses') _cxPaintPanel();
}
/** §0.60.107 PS3 — the Plan's data for the charter / agents / jobs panels (what the Plan panel reads), and the repo's lessons (RL4) */
async function cxPlanLoad(repo) {
  if (typeof PLANP === 'undefined') return;
  try {
    if (!PLANP.data || PLANP.uuid !== repo.uuid) {
      const [plan, runs] = await Promise.all([api(`/api/repos/${repo.uuid}/plan`, {}, 30000), api(`/api/repos/${repo.uuid}/phases/runs`, {}, 30000).catch(() => ({ runs: [] }))]);
      if (CURRENT_API_REPO !== repo) return;
      PLANP.uuid = repo.uuid; PLANP.data = plan; PLANP.runs = runs.runs || [];
    }
    if (CX.panel === 'agents') {
      const el = document.createElement('div'); el.innerHTML = '<div class="pp-agents-body"></div>';
      await ppAgentsLoad(el);
      try { const l = await api(`/api/repos/${repo.uuid}/lessons?limit=30`, {}, 15000); CX.lessons = l.faults || []; } catch (e) { CX.lessons = null; CX.lessonsError = e.message; }
    }
  } catch (e) { CX.planError = e.message; }
  _cxPaintPanel();
}
function _cxLessons() {
  if (CX.lessons == null) return CX.lessonsError ? `<div class="cs-empty cs-bad">could not read the lessons: ${escapeHtml(CX.lessonsError)}</div>` : '';
  if (!CX.lessons.length) return '<div class="cs-empty">no lessons yet — a rejected proposal is read for its failure mode and kept here (repo lessons)</div>';
  return `<div class="cs-sec">lessons — what rejections and failed builds taught</div>${CX.lessons.map(f => `<div class="pp-fault"><span class="pp-led-t">${escapeHtml(_cxWhen(f.ts))}</span> <b>${escapeHtml(f.mode)}</b> ${escapeHtml(f.phase || '')} ${escapeHtml((f.meta && f.meta.path) || '')}${f.meta && f.meta.why ? `<div class="cs-dim">${escapeHtml(f.meta.why)}</div>` : ''}${f.meta && f.meta.diagnosis ? `<div class="cs-dim">it said: ${escapeHtml(f.meta.diagnosis)}</div>` : ''}</div>`).join('')}`;
}
function _cxPaintPanel() { const b = document.getElementById('cx-panel-body'); if (b) b.innerHTML = _cxPanelBody(); }
function _cxWhen(ts) { return ts ? new Date(ts).toLocaleString('en-GB', { hour12: false, day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : ''; }

/** the route copilot gives this repo's agent (RAID's door): who answers first, and the hops after */
function _cxRoute() {
  const a = CS.agent; if (!a) return '';
  if (a.pinned) return `<div class="cx-route">route: Settings pins <b>${escapeHtml(a.pinned)}</b></div>`;
  if (!a.route || !a.route.length) return `<div class="cx-route cs-dim">route: ${a.route == null ? 'asking inference…' : escapeHtml(a.error || 'none')}</div>`;
  return `<div class="cx-route">route: ${a.route.map((h, i) => `<span class="cx-hop${i ? '' : ' first'}" title="${escapeHtml(h.why || '')}">${escapeHtml(_csHopLabel(h))}</span>`).join('<span class="cx-arrow">→</span>')}</div>`;
}
/** one run as a pipeline: goal → each step (✓ / ✗) → its state; the agents that tried it; what happened to it */
function _cxRun(r) {
  const open = CX.openRuns.has(r.runId);
  const steps = r.steps || [];
  const chain = steps.slice(-24).map(s => `<span class="cx-step${s.ok ? '' : ' bad'}" title="${escapeHtml(`${s.n}. ${s.name} ${s.arg || ''}${s.error ? ` — ${s.error}` : ''}`)}">${s.ok ? '✓' : '✗'} ${escapeHtml(String(s.name).replace(/^idearium\.|\.tool$/g, '').slice(0, 18))}</span>`).join('<span class="cx-arrow">→</span>');
  const who = (r.providers && r.providers.length ? r.providers.map(p => `${p.provider || '?'}#${p.attempt}`) : [r.provider].filter(Boolean)).join(', ');
  return `<div class="cx-run s-${escapeHtml(r.status || '')}">
    <div class="cx-run-head" onclick="CX.openRuns.has('${_csq(r.runId)}')?CX.openRuns.delete('${_csq(r.runId)}'):CX.openRuns.add('${_csq(r.runId)}');_cxPaintPanel()">
      <span class="cx-st">${escapeHtml(r.status || '?')}</span><b>${escapeHtml(String(r.goal || '').split('\n')[0].slice(0, 120) || r.runId)}</b>
      <span class="cs-grow"></span><span class="cs-dim">attempt ${r.attempt || 1} · ${r.stepCount || 0} steps · ${(r.filesChanged || []).length} changed · ${_cxWhen(r.updatedAt)}</span></div>
    <div class="cx-pipe"><span class="cx-node">goal</span>${chain ? `<span class="cx-arrow">→</span>${chain}` : ''}<span class="cx-arrow">→</span><span class="cx-node s-${escapeHtml(r.status || '')}">${escapeHtml(r.status || '?')}</span></div>
    ${open ? `<div class="cx-run-body">
      ${who ? `<div><span class="cs-dim">agents:</span> ${escapeHtml(who)}</div>` : ''}${r.brick ? `<div><span class="cs-dim">brick:</span> ${escapeHtml(r.brick)}</div>` : ''}
      ${r.next ? `<div><span class="cs-dim">next:</span> ${escapeHtml(r.next)}</div>` : ''}
      <div><span class="cs-dim">changed:</span> ${(r.filesChanged || []).map(f => `<a href="#" onclick="csOpen('${_csq(f)}');return false">${escapeHtml(f)}</a>`).join(', ') || '—'}</div>
      <div><span class="cs-dim">read:</span> ${(r.filesRead || []).slice(-20).map(f => `<a href="#" onclick="csOpen('${_csq(f)}');return false">${escapeHtml(f)}</a>`).join(', ') || '—'}</div>
      ${(r.events || []).length ? `<div class="cx-evs">${r.events.slice(-12).map(e => `<div><span class="cx-st">${escapeHtml(e.kind)}</span> ${escapeHtml(e.text || '')} <span class="cs-dim">#${e.attempt || ''} ${_cxWhen(e.at)}</span></div>`).join('')}</div>` : ''}
      ${r.note ? `<div class="cs-dim">${escapeHtml(r.note)}</div>` : ''}
      <div class="cx-run-acts"><button class="cs-chip-btn" ${(r.filesChanged || []).length ? '' : 'disabled title="this run recorded no file it changed"'} onclick="cxRewind('${_csq(r.runId)}')">rewind this run</button>
        <span class="cs-dim">${escapeHtml(r.runId)}</span></div></div>` : ''}</div>`;
}
async function cxRewind(runId) {
  const repo = CURRENT_API_REPO; if (!repo) return;
  let dry;
  try { dry = await api(`/api/repos/${repo.uuid}/runs/${encodeURIComponent(runId)}/rewind`, { method: 'POST', body: JSON.stringify({ dryRun: true }) }, 60000); }
  catch (e) { toast(`cannot rewind: ${e.message}`, 'err'); return; }
  const list = dry.results.map(x => x.path).join('\n  ');
  if (!confirm(`Put these files back as they were at ${String(dry.to.commitId).slice(0, 12)} (${_cxWhen(dry.to.ts)}), before this run?\n  ${list}\n\nEach restore is itself a version; a file the run created is left as it is.`)) return;
  let r;
  try { r = await api(`/api/repos/${repo.uuid}/runs/${encodeURIComponent(runId)}/rewind`, { method: 'POST', body: JSON.stringify({ by: 'person' }) }, 120000); }
  catch (e) { toast(`rewind failed: ${e.message}`, 'err'); return; }
  const done = r.results.filter(x => x.done).length, left = r.results.filter(x => !x.done);
  toast(`rewound ${done} file${done === 1 ? '' : 's'}${left.length ? ` · left ${left.map(x => x.path).join(', ')}` : ''}`, left.length ? 'warn' : 'ok');
  await csAfterChange(); cxRunsLoad(repo);
}
function _cxResp(x) {
  return `<div class="cx-resp${x.ok ? '' : ' bad'}"><div class="cx-resp-head"><span class="cx-st">${x.ok ? 'ok' : 'failed'}</span> <b>${escapeHtml(x.provider || x.backend || '?')}</b>
      <span class="cs-dim">${_cxWhen(x.ts)}${x.elapsedMs ? ` · ${Math.round(x.elapsedMs / 100) / 10}s` : ''}${x.promptChars ? ` · ${x.promptChars} chars in` : ''}${(x.injects || []).length ? ` · ${x.injects.length} proposal${x.injects.length === 1 ? '' : 's'}` : ''}</span></div>
    <div class="cx-resp-q">${escapeHtml(String(x.message || '').slice(0, 240))}</div>
    <div class="cx-resp-a">${escapeHtml(String(x.ok ? x.response || '' : x.error || '').slice(0, 600))}</div></div>`;
}
function _cxPanelBody() {
  if (CX.panel === 'activity') return '';
  if (CX.panel === 'work') return _cxWork();
  if (CX.panel === 'changes') return _cxChanges();
  if (CX.panel === 'upload') return typeof _cxUpload === 'function' ? _cxUpload() : '<div class="cs-empty cs-bad">the upload panel did not load (js/upload-intent.js)</div>';   // §UP4 0.60.173
  if (CX.panel === 'flight') return typeof _cxFlight === 'function' ? _cxFlight() : '<div class="cs-empty cs-bad">the flight panel did not load (js/code-tab-flight.js)</div>';   // §FR6 0.60.144
  if (CX_PLAN.has(CX.panel)) {
    if (typeof PLANP === 'undefined' || !PLANP.data) return CX.planError ? `<div class="cs-empty cs-bad">could not read the plan: ${escapeHtml(CX.planError)}</div>` : '<div class="cs-empty">reading the plan…</div>';
    if (CX.panel === 'charter') return ppCharterPanelHtml();
    if (CX.panel === 'jobs') return ppJobsPanelHtml();
    return `${ppAgentsPanelHtml()}${_cxLessons()}`;
  }   // code-surface.js draws activity itself (_csActivity)
  if (CX.panel === 'runs') {
    const cur = CS.plan && CS.plan.current;
    const gates = cur && typeof _gateBar === 'function' && cur.gates ? `<div class="cx-gates"><span class="cs-dim">plan step</span> <b>${escapeHtml(cur.title || cur.key)}</b> ${_gateBar(cur)}</div>` : '';
    return `${_cxRoute()}${gates}${CX.runsError ? `<div class="cs-empty cs-bad">${escapeHtml(CX.runsError)}</div>` : ''}${CX.runs == null ? '<div class="cs-empty">reading the runs…</div>'
      : CX.runs.length ? CX.runs.map(_cxRun).join('') : '<div class="cs-empty">no runs yet — every agent run on this repo (a chat, a phase, a brick) keeps its state here: what it read, changed, and where it stopped</div>'}`;
  }
  if (CX.panel === 'responses') {
    return `${CX.respError ? `<div class="cs-empty cs-bad">${escapeHtml(CX.respError)}</div>` : ''}${CX.resp == null ? '<div class="cs-empty">reading the exchanges…</div>'
      : CX.resp.length ? CX.resp.map(_cxResp).join('') : '<div class="cs-empty">no exchanges with this repo\'s agent yet</div>'}`;
  }
  // (0.60.82–0.60.105 said here when the Plan panel's activity section was open too: that section is gone, 0.60.107 PS3)
  return `
    <div class="rt-views" id="cs-rt-views" style="display:none"></div><div class="rt-filters" id="cs-rt-filters"></div><div class="rt-list" id="cs-rt-list"></div>`;
}
/** the panel bar and its body; activity's body is code-surface.js's own strip */
function cxPanelsHtml(activityHtml, group = cxGroupOf(CX.panel)) {
  const label = Object.fromEntries(CX_PANELS);   // CC1 — the bar in the group's own order: Build input → plan → run, Flight the recorder first
  const bar = CX_GROUPS[group].map(k => [k, label[k]]).map(([k, l]) => `<button class="cx-tab${CX.panel === k ? ' on' : ''}" onclick="cxPanel('${k}')">${l}</button>`).join('');
  return `<div class="cx-panels"><div class="cx-bar">${bar}</div>${CX.panel === 'activity' ? activityHtml : `<div class="cx-panel-body" id="cx-panel-body">${_cxPanelBody()}</div>`}</div>`;
}
/** after csPaint drew the tab: the Plan panel's views redraw into their mount here (from what they hold — no re-read) */
function cxAfterPaint() {
  if (CX_RT.has(CX.panel) && typeof rtPaint === 'function' && document.getElementById('cs-rt-list')) { try { if (typeof RT_VIEW !== 'undefined' && RT_VIEW !== CX.panel) rtView(CX.panel); else rtPaint(); } catch (_) {} }
}
