'use strict';
// cos/ui/automation/pages/boot.js — cut from cos/ui/automation/index.html at its seam, 2026-12-04 (PC42). James: "can you decompose the ui into pages?"
// ════ COS (2026-11-25, his: "the automation build the same. not stripped. but built"): every act is a COS route ════
async function cos(method, p, body, said) { try { const r = await fetch('/api/cos/' + p, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) }); const j = await r.json().catch(() => ({})); const ok = r.ok && j.ok !== false; toast(ok ? said : (j.error || 'COS refused (' + r.status + ')'), ok ? '' : 'bad'); tick(); return ok ? j : null; } catch (e) { toast(e.message, 'bad'); return null; } }
async function savePipe() { const d = S.drafts[S.pid]; if (!d) return; const body = { name: d.name, description: d.description, vars: d.vars, settings: d.settings, tasks: d.tasks, ...(d.domain ? { domain: d.domain } : {}), ...(d.kind ? { kind: d.kind } : {}), ...(d.intent ? { intent: d.intent } : {}), ...(d.framework ? { framework: d.framework } : {}), ...(d.layout ? { layout: d.layout } : {}) };
  const isNew = /^new-/.test(d.id), j = await cos(isNew ? 'POST' : 'PUT', 'automation/pipelines' + (isNew ? '' : '/' + encodeURIComponent(d.id)), body, 'Saved');
  if (j) { delete S.drafts[S.pid]; delete S.edits[S.pid]; if (isNew && j.pipeline) S.pid = j.pipeline.id; S.sig = ''; await tick(); draw(); } }
// the build shown is the open pipeline's own: its run's phase (vars, or its build step's input) from when that run started (2026-11-26)
function buildScope() { const p = pipe(); if (!p) return ''; const r = last(p.id), bt = (p.tasks || []).find((t) => t.step && t.step.config && /build-phase/.test(String(t.step.config.script || ''))); if (!bt) return '?phase=&since=' + Date.now();
  // 2026-11-29 — a phase he opened from Progress stays on the canvas (its newest build, whichever run made it) until he goes back
  if (S.phasePick) return `?phase=${encodeURIComponent(S.phasePick)}&since=0`;
  const inp = bt.step.config.input || {}, ph = (r && r.vars && r.vars.phase) || (/\{\{/.test(String(inp.phase || '')) ? '' : (inp.phase || ''));
  return `?phase=${encodeURIComponent(ph)}&since=${r && (r.startedAt || r.at) ? (r.startedAt || r.at) : Date.now()}`; }
// 2026-11-29 — James: "you click on the pipeline and show the progress … click on each node". A phase clicked in the Progress view opens the
// canvas inside the build step, on that phase's build
addEventListener('message', (e) => { if (e.origin !== location.origin) return; const m = e.data || {}; if (m.type !== 'open-phase' || !m.phase) return; const p = pipe(); if (!p) return;
  const bt = (p.tasks || []).find((t) => t.step && t.step.config && /build-phase/.test(String(t.step.config.script || ''))); if (!bt) return;
  S.phasePick = String(m.phase); S.inside = bt.id; S.sel = null; S.triesOpen = null; S.view = 'canvas'; S.sig = ''; tick().then(() => { draw(); setTimeout(fit, 80); }); });
// 2026-11-30 — James: "can't navigate the canvas ui, its frozen". A failed answer (COS starved, a 502) used to replace the last good data, so the
// canvas emptied and every draw threw (pipe() on no pipelines); now the last good data stays and the answer that failed is kept as S.staleWhy
async function tick() { try { const prev = S.D; const r = await fetch('/api/cos/view/data' + buildScope(), { cache: 'no-store' }); const d = await r.json().catch(() => null);
  if (r.ok && d && Array.isArray(d.pipelines)) { S.D = d; S.ok = Date.now(); S.staleWhy = null; watch(prev, S.D); } else S.staleWhy = (d && d.error) || `COS answered ${r.status}`; } catch (e) { S.staleWhy = e.message; }
  if (S.D && !pipe() && S.D.pipelines[0]) { S.pid = S.D.pipelines[0].id; loadBase(S.pid); }
  await loadLogs();
  if (!MENU) topbar(); side(); work();
  const typing = document.activeElement && document.activeElement.id === 'cliLine';
  if (typing) { const p = PANELS.find((x) => x.id === 'terminal'), tm = $('term'), tmp = document.createElement('div'); tmp.innerHTML = p.render(); tm.innerHTML = tmp.querySelector('#term').innerHTML; tm.scrollTop = tm.scrollHeight; rail(); }
  else if (!(document.activeElement && document.activeElement.closest && document.activeElement.closest('#dock-col') && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) && !(MENU && document.activeElement && document.activeElement.closest && document.activeElement.closest('.menu'))) { dock(); rail(); } }
// keys: Ctrl K the palette; the rest from ACTIONS' kbd; menus by arrows, Enter, Escape
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && (S.nodeScreen || S.stepScreen)) { e.preventDefault(); return closeNode(); }   /* a node's screen closes first */
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); return MENU ? closeMenu() : palette(); }
  if (MENU) { if (e.key === 'Escape') closeMenu(); else if (e.key === 'ArrowDown') { e.preventDefault(); MENU.move(1); } else if (e.key === 'ArrowUp') { e.preventDefault(); MENU.move(-1); }
    else if (e.key === 'Enter') { e.preventDefault(); const x = MENU.pick[MENU.act()]; closeMenu(); if (x && x.run) x.run(); } return; }
  if (/input|textarea/i.test((e.target.tagName || ''))) return;
  const k = e.key === '=' ? '+' : e.key === '-' ? '−' : e.key.toUpperCase(); const hit = Object.values(ACTIONS).find((a) => a.kbd === k && a.run && !(a.off && a.off())); if (hit) { e.preventDefault(); hit.run(); }
  if (e.key === 'Escape' && S.inside && !S.sel) { S.inside = null; S.sig = ''; work(); setTimeout(fit, 60); return; }   /* out of a step's layer */
  if (e.key === 'Escape' && S.sel) select(null);
});
addEventListener('mousedown', (e) => { if (MENU && !e.target.closest('.menu') && !(MENU.anchor && MENU.anchor.contains(e.target))) closeMenu(); });
addEventListener('resize', () => { S.vp = null; S.sig = ''; work(); });
try { COS.page('automation'); } catch (_) {}
draw(); loadCat(); tick().then(() => S.pid && loadBase(S.pid)); setInterval(tick, 2000);
// 2026-12-06 — his: "have copilot give a url for the canvas. to load the pipeline canvas as evidence." Copilot's chat links each build here as
// #copilot-build=<name>; the canvas opens it on load and when the link changes
const openFromHash = () => { const m = /copilot-build=([a-z0-9-]{3,40})/i.exec(location.hash || ''); if (m) openCopilotBuild(m[1]); };
addEventListener('hashchange', openFromHash); openFromHash();
