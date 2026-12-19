// idearium/ui/js/repo-ideas.js — the repo's Ideas tab as one area (EMB24 (b) iv, 2026-12-19). James Brooks: "rebuild the idea tabs. make it fucking useful" ·
// "it should be showing the idea, look at the pipeline, automation engine, and fucking canvas" · "it tracks the entire progress, timeline, phases, changes, lineage,
// each piece of each core" · "cores only." What it shows is read, never kept here: the idea and the build from the pipeline's run (raid/canvas: Project, Build,
// Run), the tasks laid as the Flow lays them (a column for how many steps each waits on), the cores and their line from the cores' own databases (core.exe line).
(function () {
  'use strict';
  const S = { repo: null, run: null, line: null, idea: null, core: null, pick: null, view: 'tasks', t: null, lt: null, words: null };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ago = (t) => { if (!t) return ''; const s = Math.round((Date.now() - t) / 1000); return s < 60 ? 'just now' : s < 3600 ? `${Math.round(s / 60)} min ago` : s < 86400 ? `${Math.round(s / 3600)} h ago` : `${Math.round(s / 86400)} d ago`; };
  const STATE = { laid: ['laid, not built', 'idle'], waiting: ['waiting its turn', 'warn'], running: ['building', 'run'], done: ['built and checked', 'ok'], stopped: ['stopped', 'err'] };
  const IS = { done: 'ok', doing: 'run', held: 'warn', failed: 'err', came: 'ok', changed: 'run', left: 'err', transition: 'idle', rejected: 'err', gap: 'warn', rewind: 'warn' };
  const here = () => S.repo && typeof CURRENT_API_REPO !== 'undefined' && CURRENT_API_REPO && CURRENT_API_REPO.uuid === S.repo.uuid && CURRENT_REPO_SUBTAB === 'idea';

  // ── the tasks laid as the Flow lays them (raid/canvas/automation/pipeline/flow/order/laid.eg): a column for how far each waits ──
  function columns(tasks) {
    const giver = {}; for (const t of tasks) for (const g of t.gives || []) giver[g] = t.id;
    const before = (t) => [...new Set((t.needs || []).map((n) => giver[n]).filter((x) => x && x !== t.id))];
    const d = {}; for (const t of tasks) d[t.id] = 0;
    for (let turn = 0, moved = true; moved && turn <= tasks.length; turn++) { moved = false; for (const t of tasks) for (const b of before(t)) if (d[b] + 1 > d[t.id]) { d[t.id] = d[b] + 1; moved = true; } }
    const cols = []; for (const t of tasks) (cols[d[t.id]] = cols[d[t.id]] || []).push(t);
    return { cols, before };
  }
  function tasksView() {
    const r = S.run, ts = (r && r.tasks) || [];
    if (!ts.length) return `<div class="ri-empty">${r ? 'its core is laid; no task yet. Press Build and each task the pipeline makes appears here, in the order it waits on.' : 'nothing built yet. Say what it should do above and press Build.'}</div>`;
    const { cols, before } = columns(ts);
    return `<div class="ri-flow">${cols.map((c, i) => `<div class="ri-col"><div class="ri-colh">${i === 0 ? 'waits on nothing' : `after ${i}`}</div>${c.map((t) => {
      const b = before(t), on = S.pick === 'task:' + t.id;
      return `<button class="ri-task ri-${IS[t.is] || 'idle'}${on ? ' on' : ''}" data-task="${esc(t.id)}" title="${esc(t.id)}">
        <span class="ri-dot"></span><b>${esc(t.does || t.id)}</b>
        ${t.came ? `<span class="ri-came">${esc(t.came)}</span>` : ''}${t.gap ? `<span class="ri-gap">${esc(t.gap)}</span>` : ''}
        ${on ? `<span class="ri-more">${esc(t.id)} · ${esc(t.is || 'not begun')}${b.length ? ` · after ${b.map(esc).join(', ')}` : ''}${(t.gives || []).length ? ` · gives ${t.gives.map(esc).join(', ')}` : ''}</span>` : ''}
      </button>${on && typeof sayAboutBox === 'function' ? sayAboutBox('step ' + t.id, 'step ' + t.id) : ''}`; }).join('')}</div>`).join('')}</div>`;
  }

  // ── the cores, each under the one it is in ──
  function depth(c, all) { let n = 0, u = c.under; while (u && n < 12) { const p = all.find((x) => x.name === u); if (!p) break; n++; u = p.under; } return n; }
  function coresView() {
    const L = S.line;
    if (!L) return '<div class="ri-empty">asking the cores…</div>';
    if (!L.ok) return `<div class="ri-empty ri-bad">${esc(L.why)}</div>`;
    if (!L.cores.length) return `<div class="ri-empty">${esc(L.why || 'no core in its folder yet')}</div>`;
    return L.cores.map((c) => {
      const slots = c.slots || [], open = slots.filter((s) => s.open === true || s.files === 0 || (Array.isArray(s.files) && !s.files.length)).length;
      return `<button class="ri-core${S.core === c.dir ? ' on' : ''}${c.ok ? '' : ' ri-bad'}" data-core="${esc(c.dir)}" style="--d:${depth(c, L.cores)}">
        <span class="ri-cname">${esc(c.name)}</span><span class="ri-ckind">${esc(c.kind || '')}</span>
        <span class="ri-cnum" title="entries in its ledger">${c.entries || 0}</span>
        <span class="ri-csub">${c.ok ? `${(c.files || []).length} files${slots.length ? ` · ${slots.length - open}/${slots.length} slots filled` : ''}${(c.builds || [])[0] ? ` · build ${c.builds[0].version || ''}` : ''}` : esc(c.why)}</span>
      </button>`;
    }).join('');
  }

  // ── the line: the picked core's events, newest first, each with what caused it ──
  function allEvents() { const m = {}; for (const c of (S.line && S.line.cores) || []) for (const e of c.events || []) m[e.id] = { ...e, core: c.name }; return m; }
  function trace(id) { const m = allEvents(), out = []; let e = m[id]; while (e && out.length < 40) { out.push(e); e = m[e.cause]; } if (out.length && out[out.length - 1].cause && !m[out[out.length - 1].cause]) out.push({ id: out[out.length - 1].cause, root: true }); return out; }
  function what(e) { return e.file ? e.file : e.component ? `${e.component}${e.by ? ' · ' + String(e.by).replace(/^→/, '') : ''}` : (e.by || ''); }
  function lineView() {
    const L = S.line; if (!L || !L.ok) return '';
    const c = L.cores.find((x) => x.dir === S.core) || L.cores[0]; if (!c) return '<div class="ri-empty">no core yet</div>';
    const es = c.events || [];
    if (!es.length) return `<div class="ri-empty">${esc(c.name)} has written no event since it was last folded (${c.entries || 0} entries in its ledger).</div>`;
    return `<ol class="ri-line">${es.map((e) => {
      const on = S.pick === 'event:' + e.id, t = on ? trace(e.id) : [];
      return `<li class="ri-ev${on ? ' on' : ''}" data-event="${esc(e.id)}"><span class="ri-seq">${esc(e.seq)}</span><span class="ri-is ri-${IS[e.is] || 'idle'}">${esc(e.is)}</span>
        <span class="ri-what">${esc(what(e))}</span><span class="ri-cause">${e.cause && e.cause !== e.id ? '← ' + esc(e.cause) : 'root'}</span>
        ${on ? `<div class="ri-trace">${t.map((x) => x.root ? `<span class="ri-root">${esc(x.id)}</span>` : `<span>${esc(x.core)}.${esc(x.seq)} ${esc(x.is)} ${esc(what(x))}</span>`).join('<i>←</i>')}</div>${typeof sayAboutBox === 'function' ? sayAboutBox(`event ${c.name}.${e.seq} ${e.is} ${what(e)}`, e.id) : ''}` : ''}</li>`; }).join('')}</ol>`;
  }

  // ── the idea and its build, across the top ──
  function head() {
    const r = S.run, ts = (r && r.tasks) || [], done = ts.filter((t) => t.is === 'done').length, left = typeof pipeLeft === 'function' ? pipeLeft(r) : [], st = r ? (r.state === 'done' && left.length ? [pipeBuilt(r), 'warn'] : STATE[r.state] || [r.state, 'idle']) : null;
    const busy = !!r && (r.state === 'running' || r.state === 'waiting'), L = S.line, cores = (L && L.cores) || [];
    const entries = cores.reduce((a, c) => a + (c.entries || 0), 0), files = cores.reduce((a, c) => a + (c.files || []).length, 0);
    const gaps = left.length + ts.filter((t) => t.gap && t.is !== 'done').length + cores.filter((c) => !c.ok).length;
    const words = (r && r.words) || (S.idea && S.idea.text) || '';
    const self = !!S.repo.nexusSelf;
    const stat = (n, l, k) => `<div class="ri-stat${k ? ' ri-' + k : ''}"><b>${n}</b><span>${l}</span></div>`;
    return `<header class="ri-head">
      <div class="ri-title"><h2>${esc(String(S.repo.name || '').split('/').pop())}</h2>${st ? `<span class="ri-pill ri-${st[1]}">${esc(st[0])}</span>` : self ? '<span class="ri-pill ri-idle">a system of Nexus</span>' : ''}
        ${r && r.endedAt ? `<span class="ri-dim">${ago(r.endedAt)}</span>` : ''}</div>
      <div class="ri-stats">${ts.length ? stat(`${done}/${ts.length}`, 'tasks done') : ''}${stat(cores.length, cores.length === 1 ? 'core' : 'cores')}${stat(files, 'files')}${stat(entries, 'events kept')}${stat(gaps, gaps === 1 ? 'gap' : 'gaps', gaps ? 'warn' : '')}</div>
      ${ts.length ? `<div class="ri-bar"><div style="width:${Math.round(done / ts.length * 100)}%"></div></div>` : ''}
      ${self ? `<p class="ri-words">${esc(words || 'Its own specs build it: each below, split into phases and built one at a time.')}</p>` : `
      <textarea id="pipe-words" class="ri-words-box" rows="3" ${busy ? 'disabled' : ''} placeholder="Say what it should do and what a person types into it. It writes the spec, splits it into tasks and builds them one at a time.">${esc(S.words != null ? S.words : words)}</textarea>
      <div class="ri-acts">${busy ? '<button class="ri-btn" data-go="stop">stop after this step</button>' : `<button class="ri-btn ri-main" data-go="build">${!r || r.state === 'done' || r.state === 'laid' ? '▶ Build' : '▶ Go on'}</button>${r && r.state !== 'laid' ? '<button class="ri-btn" data-go="again">write the spec again</button>' : ''}`}
        ${r && r.zip ? `<a class="ri-btn" href="/api/repos/${S.repo.uuid}/pipeline/zip" download>⬇ ${esc(r.name)}.zip</a>` : ''}
        ${left.length && !busy ? `<span class="ri-why">not in it yet: ${esc(left.join(' · '))}</span>` : ''}
        ${r && r.why && !busy ? `<span class="ri-why">${esc(r.why)}</span>` : ''}</div>`}
    </header>`;
  }

  function paint() {
    const host = document.getElementById('ri'); if (!host || !S.repo) return;
    // he is writing a note: the area waits, and is drawn with the next answer
    if (S.notes && S.notes.contains(document.activeElement)) { clearTimeout(S.pt); S.pt = setTimeout(paint, 1500); return; }
    // or something about a step or an event: the same
    if (document.activeElement && document.activeElement.closest && document.activeElement.closest('#ri .say-about')) { clearTimeout(S.pt); S.pt = setTimeout(paint, 1500); return; }
    const box = document.getElementById('pipe-words');
    if (box && document.activeElement === box) S.words = box.value;
    const keepEye = document.getElementById('pipe-eye');
    const self = !!S.repo.nexusSelf, r = S.run;
    host.innerHTML = `${head()}
      <div class="ri-grid"><div class="ri-colm">
        <section class="ri-panel ri-pipe"><div class="ri-ph"><h3>${self ? 'Its specs' : 'The pipeline'}</h3>${self ? '' : `<div class="ri-seg"><button data-view="tasks" class="${S.view === 'tasks' ? 'on' : ''}">tasks</button><button data-view="canvas" class="${S.view === 'canvas' ? 'on' : ''}">canvas</button><button data-view="log" class="${S.view === 'log' ? 'on' : ''}">steps</button></div>`}</div>
          ${self ? '<div class="ri-slot" data-slot="specs"></div>' : S.view === 'canvas' ? '<div id="ri-eye" class="ri-eye"></div>' : S.view === 'log' ? `<ol class="ri-log">${((r && r.log) || []).slice().reverse().map((x) => `<li><span class="ri-dim">${new Date(x.at).toLocaleTimeString()}</span> ${esc(x.text)}</li>`).join('') || '<li class="ri-dim">no step yet</li>'}</ol>` : tasksView()}
          ${!self && r && r.picture && S.view === 'tasks' ? `<figure class="ri-shot"><img src="/api/repos/${S.repo.uuid}/pipeline/picture?at=${r.endedAt || 0}" alt="the app as it opens"><figcaption>how it opens</figcaption></figure>` : ''}</section>
        ${self ? '' : `<section class="ri-panel"><div class="ri-ph"><h3>Build history</h3><span class="ri-dim">newest first · press one to open it</span></div>${typeof pipeHistory === 'function' ? pipeHistory(r) : ''}</section>`}
        <section class="ri-panel ri-kept"><div class="ri-ph"><h3>Written down</h3><span class="ri-dim">▶ on one gives it to Build</span></div><div class="ri-slot" data-slot="notes"></div></section>
      </div><div class="ri-colm">
        <section class="ri-panel ri-cores"><div class="ri-ph"><h3>Cores</h3><span class="ri-dim">${S.line ? (S.line.old ? 'reading again…' : S.line.ms ? `read in ${(S.line.ms / 1000).toFixed(1)} s` : '') : ''}</span></div><div class="ri-tree">${coresView()}</div></section>
        <section class="ri-panel ri-linep"><div class="ri-ph"><h3>The line</h3><span class="ri-dim">${esc(((S.line && S.line.cores || []).find((c) => c.dir === S.core) || {}).name || '')} · newest first · press one for what caused it</span></div>${lineView()}</section>
      </div>
      </div>
      <details class="ri-panel ri-lanes"><summary>the idea's lanes and iterations</summary><div id="repo-idea-lanes"></div></details>`;
    wire(host, keepEye);
    // the notes and the specs are kept whole across a repaint: made once for this repo, then only moved into their place
    const fresh = !S.notes;
    if (fresh) { S.notes = Object.assign(document.createElement('div'), { id: 'repo-subtab-notes' }); S.specs = Object.assign(document.createElement('div'), { id: 'repo-build-start' }); }
    const put = (k, el) => { const s = host.querySelector(`[data-slot="${k}"]`); if (s) s.appendChild(el); };
    put('notes', S.notes); if (self) put('specs', S.specs);
    if (fresh) { if (typeof renderRepoNotes === 'function') renderRepoNotes(S.repo); if (self && typeof renderBuildStart === 'function') renderBuildStart(S.repo); }
  }
  function wire(host, keepEye) {
    host.querySelectorAll('[data-view]').forEach((b) => b.onclick = () => { S.view = b.dataset.view; paint(); });
    host.querySelectorAll('[data-task]').forEach((b) => b.onclick = () => { S.pick = S.pick === 'task:' + b.dataset.task ? null : 'task:' + b.dataset.task; paint(); });
    host.querySelectorAll('[data-core]').forEach((b) => b.onclick = () => { S.core = b.dataset.core; S.pick = null; paint(); });
    host.querySelectorAll('[data-event]').forEach((b) => b.onclick = () => { S.pick = S.pick === 'event:' + b.dataset.event ? null : 'event:' + b.dataset.event; paint(); });
    host.querySelectorAll('[data-go]').forEach((b) => b.onclick = () => go(b.dataset.go));
    if (typeof sayAboutWire === 'function') sayAboutWire(host, S.repo.uuid);
    const lanes = host.querySelector('.ri-lanes'); if (lanes) lanes.ontoggle = () => { if (lanes.open && typeof renderRepoIdeaLanes === 'function') renderRepoIdeaLanes(S.repo); };
    const at = document.getElementById('ri-eye');
    if (at && typeof _eyeHand === 'function') {
      const im = keepEye || Object.assign(document.createElement('img'), { id: 'pipe-eye', alt: 'the tasks on the canvas, drawn by EGX', draggable: false });
      im.style.cssText = 'display:block;cursor:grab;touch-action:none'; at.appendChild(im); _eyeHand(im); _eyeLoop(S.repo.uuid);
    }
  }
  async function go(what) {
    const box = document.getElementById('pipe-words'), repo = S.repo; if (!repo) return;
    const words = box ? box.value : '';
    try { await api(`/api/repos/${repo.uuid}/pipeline`, { method: 'POST', body: JSON.stringify(what === 'stop' ? { stop: true } : { words, again: what === 'again' }) }, 20000); S.words = null; }
    catch (e) { if (typeof toast === 'function') toast(e.message, 'err'); }
    loadRun();
  }
  async function loadRun() {
    clearTimeout(S.t); const repo = S.repo; if (!repo) return;
    let d = null; try { d = await api(`/api/repos/${repo.uuid}/pipeline`, {}, 15000); } catch (_) {}
    if (!here() || S.repo !== repo) return;
    S.run = d && d.run; if (!S.run && d && d.words && !S.idea) S.idea = { text: d.words };
    paint();
    if (S.run && (S.run.state === 'running' || S.run.state === 'waiting')) { S.t = setTimeout(loadRun, 2500); clearTimeout(S.lt); S.lt = setTimeout(loadLine, 6000); }
  }
  async function loadLine(again) {
    clearTimeout(S.lt); const repo = S.repo; if (!repo) return;
    let d = null; try { d = await api(`/api/repos/${repo.uuid}/line${again ? '?again=1' : ''}`, {}, 130000); } catch (e) { d = { ok: false, why: e.message, cores: [] }; }
    if (!here() || S.repo !== repo) return;
    S.line = d; if (d && d.cores && d.cores.length && !d.cores.some((c) => c.dir === S.core)) S.core = d.cores[0].dir;
    paint();
    if (d && d.old) S.lt = setTimeout(loadLine, 3000);
  }
  async function loadIdea() {
    const repo = S.repo; let d = null; try { d = await api(`/api/repos/${repo.uuid}/idea`, {}, 15000); } catch (_) {}
    if (!here() || S.repo !== repo || !d || !d.idea) return;
    S.idea = d.idea; if (!S.run) paint();
  }
  // something said about a step, an event, a file or the spec: Written down and the line show it (EMB24 (b) v V2)
  if (typeof onSaidAbout === 'function') onSaidAbout((uuid) => {
    if (!S.repo || S.repo.uuid !== uuid) return;
    if (typeof renderRepoNotes === 'function' && S.notes) renderRepoNotes(S.repo);
    clearTimeout(S.lt); S.lt = setTimeout(() => loadLine(true), 1500);
  });
  window.renderIdeasArea = function (repo) {
    if (!repo) return;
    if (!S.repo || S.repo.uuid !== repo.uuid) Object.assign(S, { run: null, line: null, idea: null, core: null, pick: null, view: 'tasks', words: null, notes: null, specs: null });
    S.repo = repo;
    paint(); loadRun(); loadLine(); loadIdea();
  };
})();
