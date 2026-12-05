'use strict';
// cos/ui/automation/pages/state.js — cut from cos/ui/automation/index.html at its seam, 2026-12-04 (PC42). James: "can you decompose the ui into pages?"
// ════ Everything on this screen is declared once below (ICONS, VIEWS, PANELS, ACTIONS, MENUS) and drawn by a few generic renderers.
// Menus, the context menus, the palette (Ctrl+K) and the shortcuts all read ACTIONS. Reads only: an action that would change a run says so.
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const dur = (ms) => ms == null ? '—' : ms < 1000 ? Math.round(ms) + ' ms' : ms < 60000 ? (ms / 1000).toFixed(1) + ' s' : ms < 3600e3 ? Math.floor(ms / 60000) + 'm ' + Math.round(ms % 60000 / 1000) + 's' : Math.floor(ms / 3600e3) + 'h ' + Math.round(ms % 3600e3 / 60000) + 'm';
const kfmt = (n) => n == null ? '—' : n >= 1000 ? (n / 1000).toFixed(1) + 'k' : String(n);
const ago = (t) => { if (!t) return '—'; const s = Math.round((Date.now() - t) / 1000); return s < 60 ? s + 's ago' : s < 3600 ? Math.round(s / 60) + 'm ago' : s < 86400 ? Math.round(s / 3600) + 'h ago' : Math.round(s / 86400) + 'd ago'; };
const model = (m) => String(m || '').replace(/^huihui_ai\//, '').replace(/-abliterated?/, '');
const bg = (j) => /probe|diagnose/.test(j.intent || '');
const store = { get(k, d) { try { const v = localStorage.getItem('cos.pipes.' + k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } }, set(k, v) { try { localStorage.setItem('cos.pipes.' + k, JSON.stringify(v)); } catch (_) {} } };
// toasts: what needs his eye now (a system changed state, memory is low, a copy happened), stacked bottom right, gone on their own or on click
function toast(t, kind = '', ms = 3200) { let box = document.getElementById('toasts'); if (!box) { box = document.createElement('div'); box.id = 'toasts'; document.body.appendChild(box); }
  const e = document.createElement('div'); e.className = 'toast ' + kind; e.innerHTML = `<span class="sd"></span><span>${esc(t)}</span>`; e.onclick = () => e.remove(); box.appendChild(e); setTimeout(() => e.remove(), ms); }
function watch(prev, D) {
  if (!prev) { const down = D.systems.filter((s) => s.state !== 'up'); if (down.length) toast(`${down.length === 1 ? down[0].name + ' is ' + down[0].state : down.length + ' systems are not up: ' + down.map((s) => s.name).join(', ')}`, 'bad', 7000); }
  else for (const s of D.systems) { const o = prev.systems.find((x) => x.name === s.name); if (o && o.state !== s.state) toast(`${s.name}: ${o.state} → ${s.state}`, s.state === 'up' ? 'ok' : 'bad', 6000); }
  const h = D.host || {}; if (h.freeMemPct != null && h.freeMemPct < 12 && Date.now() - (S.memWarn || 0) > 300000) { S.memWarn = Date.now(); toast(`Memory is low: ${(h.freeMB / 1024).toFixed(1)} GB free (${h.freeMemPct}%)`, 'warn', 7000); }
  const m = D.loaded[0], pm = prev && prev.loaded[0]; if (prev && (m && m.name) !== (pm && pm.name)) toast(m ? `Ollama loaded ${model(m.name)} (${(m.vramMB / 1024).toFixed(1)} GB)` : 'Ollama unloaded its model', '', 4000); }
const COL = { done: 'var(--ok)', complete: 'var(--ok)', passed: 'var(--ok)', running: 'var(--amber)', failed: 'var(--coral)', cancelled: 'var(--coral)', paused: 'var(--violet)', waiting: 'var(--text2)' };
const col = (s) => COL[s] || 'var(--text3)';

const P = 'M'; const ICONS = {
  canvas: '<rect x="3" y="4" width="7" height="6" rx="1.5"/><rect x="14" y="14" width="7" height="6" rx="1.5"/><path d="M10 7h3a2 2 0 0 1 2 2v5"/>',
  console: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9l3 3-3 3M12 15h5"/>', runs: '<path d="M4 6h16M4 12h16M4 18h10"/>', progress: '<circle cx="5" cy="12" r="2.5"/><path d="M7.5 12H11M11 6v12M11 6h3M11 12h3M11 18h3"/><circle cx="17" cy="6" r="2"/><circle cx="17" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
  vars: '<path d="M8 4c-2 0-3 1-3 3v2c0 1-1 2-2 2 1 0 2 1 2 2v2c0 2 1 3 3 3M16 4c2 0 3 1 3 3v2c0 1 1 2 2 2-1 0-2 1-2 2v2c0 2-1 3-3 3"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
  gaps: '<path d="M4 7h6v4H4zM14 13h6v4h-6z"/><path d="M10 9h2a2 2 0 0 1 2 2v4"/>', ladder: '<path d="M8 3v18M16 3v18M8 7h8M8 12h8M8 17h8"/>',
  tape: '<circle cx="7" cy="12" r="3"/><circle cx="17" cy="12" r="3"/><path d="M7 15h10"/><rect x="2" y="6" width="20" height="12" rx="2"/>', flight: '<path d="M3 12h4l3-7 4 14 3-7h4"/>',
  ledger: '<path d="M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM5 18a2 2 0 0 1 2-2h12"/>', play: '<path d="M7 5l12 7-12 7z"/>', pause: '<path d="M8 5v14M16 5v14"/>',
  retry: '<path d="M4 12a8 8 0 1 0 3-6.2M4 4v5h5"/>', stop: '<rect x="6" y="6" width="12" height="12" rx="1.5"/>', chip: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
  chev: '<path d="M6 9l6 6 6-6"/>', radial: '<circle cx="12" cy="12" r="2"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="10"/>',
  phases: '<path d="M4 5h4v4H4zM10 10h4v4h-4zM16 15h4v4h-4zM8 7h2a2 2 0 0 1 2 2v1M14 12h2a2 2 0 0 1 2 2v1"/>', components: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M17.5 14v7M14 17.5h7"/>', more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>', search: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4-4"/>',
  inspect: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4-4M11 8v6M8 11h6"/>', copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  pin: '<path d="M12 17v5M5 17h14l-2-5V5H7v7z"/>', fit: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
  export: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>', open: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>', skip: '<path d="M5 5l9 7-9 7zM18 5v14"/>',
  panel: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M15 4v16"/>', gate: '<path d="M12 3l9 9-9 9-9-9z"/>', model: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/>',
};
const icon = (k) => `<svg class="i" viewBox="0 0 24 24">${ICONS[k] || ''}</svg>`;

// ── state ──
const S = { view: (v => ['console', 'vars', 'settings'].includes(v) ? 'canvas' : v)(store.get('view', 'canvas')), max: false, stack: [], phases: null, comps: null, cat: null, cmds: {}, trig: {}, drafts: {}, edits: {}, rev: 0, lin: {}, logs: null, cli: [], draft: '', hist: [], hi: 0, pid: store.get('pid', null), sel: null, job: null, pinned: false, all: false, follow: true, wrap: true, think: false,
  open: new Set(store.get('dock', ['inspector']).filter((x) => !['activity', 'build', 'outputs', 'lineage', 'inspector'].includes(x))), folded: new Set(store.get('folded', [])), split: store.get('split', .6), callsShut: !!store.get('callsShut', 0), D: null, ok: 0, base: {}, vp: null, sig: '' };
const pipe = () => S.drafts[S.pid] || (S.D && (S.D.pipelines || []).find((p) => p.id === S.pid));
const allPipes = () => [...(S.D ? S.D.pipelines : []), ...Object.values(S.drafts).filter((d) => !(S.D && S.D.pipelines.some((p) => p.id === d.id)))];
// ── the draft: every edit changes a copy of the pipeline; Save writes it through COS once built, Discard drops it ──
function draft() { if (!S.drafts[S.pid]) S.drafts[S.pid] = JSON.parse(JSON.stringify(S.D.pipelines.find((p) => p.id === S.pid))); return S.drafts[S.pid]; }
function edit(fn) { const p = draft(); fn(p); S.edits[p.id] = (S.edits[p.id] || 0) + 1; S.rev++; S.sig = ''; work(); topbar(); }
const catOf = (type) => S.cat && S.cat.catalogue.find((c) => c.type === type);
async function loadCat() { if (S.cat) return; S.cat = { catalogue: [], loading: true }; try { const c = await (await fetch('/api/cos/view/catalogue')).json(); S.cat = c && c.catalogue ? c : { catalogue: [] }; } catch (_) { S.cat = { catalogue: [] }; } dock(); }
async function loadCmds(sys) { if (S.cmds[sys]) return; S.cmds[sys] = []; try { S.cmds[sys] = (await (await fetch('/api/cos/view/commands?system=' + encodeURIComponent(sys))).json()).paths || []; } catch (_) {} dock(); }
function newId(p, type) { const b = String(type).replace(/_/g, '-'); let i = 1; while (p.tasks.some((t) => t.id === b + '-' + i)) i++; return b + '-' + i; }
function stepOf(type, preset) { const c = catOf(type), cfg = {}; for (const f of (c && c.fields) || []) if (f.default !== undefined) cfg[f.key] = f.default; return { label: (preset && preset.label) || (c ? c.label : type), step: { type, config: { ...cfg, ...((preset && preset.config) || {}) } } }; }
// boxes from what Nexus already holds: a phase (built by the Idearium build pipeline, for that phase), a component (called through its system), a system, a pipeline
function addPhase(x) { const bp = allPipes().find((q) => /idearium build pipeline/i.test(q.name)); if (!bp) return toast('No build pipeline in COS to build a phase with', 'bad'); addStep('pipeline', 'after', { label: x.id, config: { pipeline: bp.id, vars: { phase: x.id, map: x.map } } }); toast('Added the phase ' + x.id); }
function addComp(x) { addStep('command', 'after', { label: x.name, config: { system: x.system, method: x.method === 'POST' ? 'POST' : 'GET', endpoint: x.path || '' } }); toast('Added ' + x.name + ' (' + x.system + ')'); }
async function loadPhases() { if (S.phases) return; try { S.phases = (await (await fetch('/api/cos/view/phases')).json()).phases || []; } catch (_) { S.phases = []; } work(); }
async function loadComps() { if (S.comps) return; try { S.comps = (await (await fetch('/api/cos/view/components')).json()).components || []; } catch (_) { S.comps = []; } work(); }
function fromNexus(how) { return [{ h: 'From Nexus' },
  { label: 'A system…', icon: 'chip', desc: 'A box that asks one of Nexus’s systems', run: () => setTimeout(() => menu(S.D.systems.map((s) => ({ label: s.name, dot: s.state === 'up' ? 'var(--ok)' : 'var(--amber)', hint: s.state, run: () => addStep('command', how, { label: 'Ask ' + s.name, config: { system: s.name } }) })), null, { search: true, palette: true, placeholder: 'Which system?' }), 0) },
  { label: 'Another pipeline…', icon: 'canvas', desc: 'Runs a whole pipeline as one box; double-click opens it', run: () => setTimeout(() => menu(allPipes().filter((x) => x.id !== S.pid).map((x) => ({ label: x.name, hint: x.tasks.length + ' steps', run: () => addStep('pipeline', how, { label: x.name, config: { pipeline: x.id } }) })), null, { search: true, palette: true, placeholder: 'Which pipeline?' }), 0) },
  { label: 'A phase…', icon: 'phases', desc: 'Any of the phases in the maps', run: () => setView('phases') },
  { label: 'A component…', icon: 'components', desc: 'Any component in a system’s registry', run: () => setView('components') },
  { label: 'A command…', icon: 'chip', desc: 'Any route a system answers', run: () => setView('cmds') },
  { label: 'A framework…', icon: 'gate', desc: 'A .framework, run as one step', run: () => setView('fws') },
  { label: 'An If…, picked', icon: 'more', desc: 'A value, a test, an answer, what happens next', run: () => setView('conds') },
  { label: 'When it starts…', icon: 'play', desc: 'By hand, every N, at a time, on an event, on a web request', run: () => setView('sched') },
  { label: 'Every kind of step…', icon: 'panel', desc: 'The whole catalogue, as cards', run: () => setView('library') },
  { label: 'A template…', icon: 'copy', desc: 'Gate, step, contract, pipeline: what each field holds', run: () => setView('tmpls') }]; }
// add a step: after the selected one (its followers now follow the new step), or beside it (a parallel branch: same inputs, nothing rewired)
function addStep(type, how = 'after', preset = null) { const sel = S.sel && S.sel.id; let nid;
  edit((p) => { nid = newId(p, type); const s = stepOf(type, preset), at = sel && p.tasks.find((t) => t.id === sel), lastId = p.tasks.length ? p.tasks[p.tasks.length - 1].id : null;
    const deps = how === 'beside' && at ? [...(at.depends_on || [])] : at ? [at.id] : lastId ? [lastId] : [];
    if (how === 'after' && at) for (const x of p.tasks) if ((x.depends_on || []).includes(at.id)) x.depends_on = x.depends_on.map((d) => d === at.id ? nid : d);
    const ix = at ? p.tasks.indexOf(at) + 1 : p.tasks.length; p.tasks.splice(ix, 0, { id: nid, label: s.label, depends_on: deps, step: s.step, gate: null, retries: 0, onFail: 'stop' }); });
  S.sel = { t: 'step', id: nid }; S.vp = null; openPanel('inspector'); }
function delStep(id) { edit((p) => { const t = p.tasks.find((x) => x.id === id); if (!t) return; for (const x of p.tasks) if ((x.depends_on || []).includes(id)) x.depends_on = [...new Set(x.depends_on.flatMap((d) => d === id ? (t.depends_on || []) : [d]))]; p.tasks.splice(p.tasks.indexOf(t), 1); }); S.sel = null; S.vp = null; dock(); }
function dupStep(id) { let nid; edit((p) => { const t = p.tasks.find((x) => x.id === id); if (!t) return; const c = JSON.parse(JSON.stringify(t)); nid = c.id = newId(p, (t.step && t.step.type) || 'step'); c.label = t.label + ' (copy)'; c.depends_on = [t.id];
  for (const x of p.tasks) if ((x.depends_on || []).includes(t.id)) x.depends_on = x.depends_on.map((d) => d === t.id ? nid : d); p.tasks.splice(p.tasks.indexOf(t) + 1, 0, c); }); S.sel = { t: 'step', id: nid }; S.vp = null; dock(); }
function catMenu(how) { if (!S.cat || !S.cat.catalogue.length) { loadCat(); return [{ label: 'Reading the step catalogue…', disabled: 'COS is answering' }]; }
  const groups = [...new Set(S.cat.catalogue.map((c) => c.group))];
  return [...fromNexus(how), ...groups.flatMap((g) => [{ h: g }, ...S.cat.catalogue.filter((c) => c.group === g).map((c) => ({ label: c.label, glyph: c.icon, hint: c.type, run: () => addStep(c.type, how) }))])]; }
const runs = (id) => S.D ? S.D.runs.filter((r) => r.pipelineId === id).sort((a, b) => (b.at || 0) - (a.at || 0)) : [];
const last = (id) => runs(id)[0] || null;
const st = (r, id) => { const t = r && r.tasks && r.tasks[id]; if (!t) return 'pending'; if (S.seek != null && last(r.pipelineId) && r.id === last(r.pipelineId).id) return seekStatus(((FULL[r.id] && FULL[r.id].run && FULL[r.id].run.tasks) || {})[id] || t, S.seek) || 'pending'; return t.status || 'pending'; };   /* the player's moment, when seeking */
const task = (id) => { const p = pipe(); return p && p.tasks.find((t) => t.id === id); };
const kind = (t) => t.step ? t.step.type || 'step' : 'step';
const target = (t) => { const u = t.step && t.step.config && t.step.config.url; const m = /^nexus:\/\/([a-z0-9-]+)(\/\S*)?/i.exec(String(u || '')); return m ? m[1] + (m[2] ? ' ' + m[2].replace(/^\/api/, '') : '') : (u || '—'); };
const gtext = (g) => !g ? 'pass' : Object.entries(g).map(([k, v]) => k + ' ' + (typeof v === 'string' ? v : JSON.stringify(v))).join(' · ');
const jname = (j) => j.gap ? 'gap · ' + j.gap : j.source ? j.source.replace(/^idearium\./, '') : (j.intent || 'call');
const jobs = () => S.D ? S.D.jobs.filter((j) => S.all || !bg(j)).sort((a, b) => (b.at || b.queued || 0) - (a.at || a.queued || 0)) : [];
const job = () => S.D && S.D.jobs.find((j) => j.id === S.job);
const liveRun = () => { const p = pipe(), r = p && last(p.id); return r && /running|paused/.test(r.status) ? r : null; };
const later = 'Acts once this screen is built (COS’s engine has it: PC8 slice b).';

