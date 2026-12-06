'use strict';
// cos/ui/automation/pages/work-area.js — cut from cos/ui/automation/index.html at its seam, 2026-12-04 (PC42). James: "can you decompose the ui into pages?"
// ════ the work area ════
function work() {
  const p = pipe(), w = $('work'), pc = $('code'), bottom = pc ? pc.scrollTop + pc.clientHeight >= pc.scrollHeight - 30 : true, ptop = pc ? pc.scrollTop : 0, pl = w.querySelector('.calls .list'), ltop = pl ? pl.scrollTop : 0;
  // 2026-12-04 — James: "the canvas ui keeps pulling my up when scrolling on the runs page. like i cant STAY ON THE BOTTOM OF THE PAGE." A
  // redraw of the same page keeps where he is: the work area and its page, each at its place, or at its bottom if he was at the bottom.
  const pg0 = w.querySelector('.page'), at = (x) => x ? { top: x.scrollTop, bot: x.scrollTop + x.clientHeight >= x.scrollHeight - 30 } : null;
  const was = { key: S.view + ':' + S.runsOf + ':' + S.timelineOf + ':' + S.pid, w: at(w), pg: at(pg0) };
  const v = VIEWS.find((x) => x.id === S.view);
  if (S.view === 'phases' || S.view === 'components') { const key = S.view + ':' + !!(S.view === 'phases' ? S.phases : S.comps); if (w.dataset.v === key) return; w.dataset.v = key; return listView(w); }
  if (MORE.includes(S.view)) { const key = 'more:' + S.view + ':' + S.pid + ':' + S.rev; if (w.dataset.v === key) return; w.dataset.v = key; return moreView(w); }
  delete w.dataset.v;
  if (S.view === 'canvas') {
    if (!p) { w.innerHTML = '<div class="empty" style="margin:auto">Choose a pipeline from the menu at the top.</div>'; return; }
    const grows = growsFrom(p), gsig = grows ? grows.gates.map((g) => g.name + g.status + g.tries).join('|') + (grows.now || '') : '';
    const sig = JSON.stringify([S.seek, p.id, p.tasks.length, last(p.id) && last(p.id).tasks, S.sel, !!S.base[p.id] && !S.base[p.id].loading, S.max, S.rev, !!(S.cat && S.cat.catalogue.length), gsig]);
    if (sig !== S.sig || !w.querySelector('svg.cv')) { S.sig = sig;
      w.innerHTML = `<div class="canvas-wrap" style="${S.max ? 'display:none;' : ''}${S.callsShut ? 'flex:1 1 auto;' : `flex-basis:${Math.round(S.split * 100)}%`}"><svg class="cv">${canvasOf(p, grows)}</svg><div class="zoom"><button data-a="view.out" title="Zoom out">−</button><button data-a="view.fit" title="Fit (F)">⤢</button><button data-a="view.in" title="Zoom in">+</button></div>${playerHtml()}</div><div class="splitter" id="split" title="Drag to resize · double-click: console full height"></div>${consoleHtml(S.max)}`;
      if (!S.vp) requestAnimationFrame(fit); else applyVp(); bindCanvas(); bindSplit();
    } else { const c = $('console'); if (c) c.outerHTML = consoleHtml(false); }
    bindConsole(); drawPlayer();
    { const o = w.querySelector('[data-calls-open]'), c = w.querySelector('[data-calls-shut]'); if (o) o.onclick = () => { S.callsShut = false; store.set('callsShut', 0); S.sig = ''; work(); }; if (c) c.onclick = () => { S.callsShut = true; store.set('callsShut', 1); S.sig = ''; work(); }; }
  } else if (S.view === 'console') { w.innerHTML = consoleHtml(true); bindConsole(); }
  else if (S.view === 'runs' && S.runsOf && S.timelineOf) { if (w.querySelector('[data-back]') && w.dataset.tl === S.timelineOf + ':' + JSON.stringify((runs(S.pid).find((x) => x.id === S.timelineOf) || {}).tasks)) return; w.dataset.tl = S.timelineOf + ':' + JSON.stringify((runs(S.pid).find((x) => x.id === S.timelineOf) || {}).tasks); timelineView(w); }
  else if (S.view === 'runs' && !S.runsOf) { if (w.querySelector('.lib-title input, .type-form')) return; libraryView(w); }   /* not while a name or a pipeline's type is being set */
  else if (S.view === 'runs') { const rs = p ? runs(p.id) : [];
    // 2026-11-29 — James: "i want runs and progress the same page … you click on the pipeline and show the progress". The pipeline's own phases
    // (its runs' vars.phase), each read backwards from its end state (PC7), above its runs
    // 2026-12-06 — his: "i want the progress screen which shows all the attempts and the entire history it was here before". Since 0.60.703 a
    // run is saved with empty vars and the phase is the pipeline's own (p.vars.phase), so the screen never drew; read from both
    const phs = [...new Set([p && p.vars && p.vars.phase, ...rs.map((x) => x.vars && x.vars.phase)].filter(Boolean))].slice(0, 40);
    const progHtml = phs.length ? `<iframe class="prog" title="Progress" src="/api/cos/view/progress-preview?phases=${encodeURIComponent(phs.join(','))}&embed=1" style="border:1px solid var(--edge);border-radius:10px;width:100%;height:70vh;background:var(--bg);margin:6px 0 18px"></iframe>` : '';
    const html = `<div class="page" data-key="${esc((p && p.id) || '') + '|' + esc(phs.join(','))}"><h2><a href="#" data-lib style="color:var(--sky);text-decoration:none;font-size:12px">◂ all pipelines</a> · ${esc((p && p.name) || '')} · Runs <span style="color:var(--text3);font:12px var(--mono)">${rs.length}</span></h2>${progHtml}<div class="runs-body">${rs.length ? `<table class="t"><thead><tr><th>Status</th><th>Started</th><th>Took</th><th>Steps</th><th>Error</th></tr></thead><tbody>${rs.map((r) => `<tr data-run="${esc(r.id)}"><td><span class="pill" style="color:${col(r.status)}"><span class="sd" style="background:${col(r.status)}"></span>${esc(r.status)}</span></td><td class="m">${r.at ? new Date(r.at).toLocaleString() : '—'}</td><td class="m">${r.at ? dur((r.end || Date.now()) - r.at) : '—'}</td><td><div class="mini">${p.tasks.map((t) => `<i title="${esc(t.label)}: ${esc(st(r, t.id))}" style="background:${col(st(r, t.id))}"></i>`).join('')}</div></td><td class="m" style="color:var(--coral)">${esc((r.error || '').slice(0, 120))}</td></tr>`).join('')}</tbody></table>` : '<div class="empty">No runs yet.</div>'}</div></div>`;
    // the progress keeps its place: when the page is already this pipeline's, only its runs are drawn again (the frame is not reloaded)
    { const pg = w.querySelector('.page[data-key]'), key = ((p && p.id) || '') + '|' + phs.join(',');
      if (pg && pg.dataset.key === key && pg.querySelector('iframe.prog')) { const t = document.createElement('div'); t.innerHTML = html; pg.querySelector('.runs-body').innerHTML = t.querySelector('.runs-body').innerHTML; } else w.innerHTML = html; }
    { const lb = w.querySelector('[data-lib]'); if (lb) lb.onclick = (e) => { e.preventDefault(); S.runsOf = null; draw(); }; }
    w.querySelectorAll('[data-run]').forEach((tr) => { tr.style.cursor = 'pointer'; tr.title = 'Open its timeline'; tr.onclick = () => { S.timelineOf = tr.dataset.run; delete w.dataset.tl; draw(); }; });
    w.querySelectorAll('[data-run]').forEach((tr) => tr.oncontextmenu = (e) => { e.preventDefault(); menu([{ label: 'Copy run id', icon: 'copy', run: () => copy(tr.dataset.run) }, { label: 'Retry this run', icon: 'retry', disabled: later }, { label: 'Open its flight record', icon: 'flight', disabled: 'Joins with the Flight view.' }], { x: e.clientX, y: e.clientY }); });
  } else if (S.view === 'chat') { if (!w.querySelector('iframe.chatv')) w.innerHTML = `<iframe class="chatv" title="Chat" src="${CHAT_URL}" style="border:0;flex:1 1 auto;width:100%;height:100%;background:var(--bg)"></iframe>`; }
  else if (S.view === 'vars' || S.view === 'settings') { const e = Object.entries((p && (S.view === 'vars' ? p.vars : p.settings)) || {});
    w.innerHTML = `<div class="page"><h2>${S.view === 'vars' ? 'Variables' : 'Settings'}</h2>${e.length ? `<table class="t"><thead><tr><th>Name</th><th>Value</th></tr></thead><tbody>${e.map(([k, x]) => `<tr><td class="m" style="color:var(--text)">${esc(k)}</td><td class="m">${esc(typeof x === 'string' ? x : JSON.stringify(x))}</td></tr>`).join('')}</tbody></table>` : '<div class="empty">None set.</div>'}</div>`;
  } else w.innerHTML = `<div class="empty" style="margin:auto;max-width:440px;text-align:center"><b style="font-size:14px;color:var(--bright)">${esc(v.label)}</b>${esc(v.proposed)}<br><span style="color:var(--violet)">Proposed · yours to choose</span></div>`;
  const c = $('code'); if (c) c.scrollTop = (S.follow && bottom) || !pc ? c.scrollHeight : ptop; const nl = w.querySelector('.calls .list'); if (nl) nl.scrollTop = ltop;
  if (w.dataset.sv === was.key) { const put = (x, s) => { if (x && s) x.scrollTop = s.bot ? x.scrollHeight : s.top; }; put(w, was.w); put(w.querySelector('.page'), was.pg); }
  w.dataset.sv = was.key;
}
// 2026-12-03 — James: "pipelines by domain, then kinds" · "pipeline can use different frameworks" · (asked: New pipeline and Rename set them) "yes" ·
// "like a pipeline is a contract as the end state": each card leads with its contract (the end state), and says which pipeline it runs through.
// New pipeline and Rename open one form on the card: its name, domain, kind, framework and intent. The choices come from COS: domains and kinds
// from GET automation/pipeline-types (each its own .domain/.kind file), frameworks from GET frameworks. Empty means "not given" (a gap), never guessed.
