/* cos/ui/automation/engine.js — the automation engine in COS's Automation tab (AE5, 0.60.461; docs/2026-10-25-automation-engine-to-orchestrator-phasemap.spec).
   James, 2026-11-08: "just need the automation engine fully built and in the automation tab" · "cos is the orchastrator" · "idearium pipeline. also
   has to be real .pipeline files. it must be exportable and importable."
   Reads and acts only through COS's door, /api/cos/automation/* (the engine, AE6 slice a) and /api/cos/boxes (Emerge's box shape, for ERAVOS).
   A pipeline: run it (live, step by step), export it as its real .pipeline node file, import one, open it on ERAVOS's canvas (.erv). */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const el = (t, a = {}, kids = []) => { const e = document.createElement(t); for (const [k, v] of Object.entries(a)) { if (k === 'text') e.textContent = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (v != null) e.setAttribute(k, v); } for (const c of [].concat(kids)) if (c != null) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); return e; };
  const api = async (method, p, body) => { const r = await fetch(p, { method, headers: { 'Content-Type': 'application/json' }, ...(body !== undefined ? { body: JSON.stringify(body) } : {}) }); const j = await r.json().catch(() => ({ ok: false, error: `not JSON (${r.status})` })); if (!r.ok || j.ok === false) { const e = new Error(j.error || (j.problems || []).join('; ') || `${method} ${p}: ${r.status}`); e.body = j; throw e; } return j; };
  const A = (p) => '/api/cos/automation' + p;
  const say = (cls, t) => { const m = $('ae-msg'); m.className = 'ae-msg ' + cls; m.textContent = t; };
  const ago = (t) => { if (!t) return ''; const s = Math.round((Date.now() - t) / 1000); return s < 60 ? s + ' s ago' : s < 3600 ? Math.round(s / 60) + ' min ago' : Math.round(s / 3600) + ' h ago'; };
  const took = (r) => r && r.finishedAt && r.startedAt ? r.finishedAt - r.startedAt : null;
  const secs = (ms) => ms == null ? '' : (ms / 1000).toFixed(ms < 10000 ? 1 : 0) + ' s';
  const dur = (ms) => ms == null ? '' : ms < 1000 ? (ms < 10 ? ms.toFixed(1) : Math.round(ms)) + ' ms' : secs(ms);   // PC8 slice a: a step's delta and baseline, readable at any size
  const download = (name, text, type) => { const a = el('a', { href: URL.createObjectURL(new Blob([text], { type: type || 'text/plain' })), download: name }); document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); };
  const S = { tab: 'pipelines', pipes: [], sel: null, run: null, poll: null };

  // ── tabs ──
  document.querySelectorAll('.ae-tab').forEach(b => b.addEventListener('click', () => show(b.dataset.tab)));
  function show(tab) { S.tab = tab; document.querySelectorAll('.ae-tab').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
    document.querySelectorAll('.ae-pane').forEach(p => { p.hidden = p.dataset.pane !== tab; });
    if (tab === 'workflows') flows(); if (tab === 'runs') runs(); if (tab === 'log') log(); desktop(tab === 'desktop');
    // 2026-11-18 — James: "no more lists. only the system overview, with each pipeline visable in from point a to point b": Pipelines opens the flight map
    // 0.60.599 — James, 2026-11-19, on the flight map: "The fuck is this. This needs to go back to the gates." The Pipelines tab no longer opens the
    // map; it is the gates again, as before 3f3e6b5aa. The map stays one click away (◂ Map on the canvas).
    }

  // ── pipelines ──
  // PC12 slice e (2026-11-15) — James: "just make every pipeline a .pipeline executable. enforce it." Each pipeline is shown with its .pipeline
  // file(s) and its verdict (COS's census, cos/pipeline/executable.eg); one that is not executable says why and is not offered a run; files that are
  // no pipeline in the engine (unreadable, broken) and sequences with no .pipeline yet are listed under it, never left out.
  const verdictOf = (name) => S.exe && (S.exe.pipelines || []).find(v => v.name === name) || null;
  async function exe() { try { S.exe = await api('GET', '/api/cos/pipeline/executable'); } catch (e) { S.exe = { error: e.message }; }
    const box = $('ae-exe'); if (!box) return;
    if (S.exe.error) { box.className = 'ae-exe bad'; box.textContent = 'The check of every .pipeline did not answer: ' + S.exe.error; return; }
    box.className = 'ae-exe' + (S.exe.not ? ' bad' : ' ok'); box.dataset.not = String(S.exe.not);
    box.textContent = `${S.exe.executable} of ${S.exe.total} pipelines are executable .pipeline files${S.exe.not ? ` · ${S.exe.not} are not, and are not run` : ''}${S.exe.drift ? ` · ${S.exe.drift} differ from their source file` : ''}`; }
  async function pipes() {
    await exe();
    try { const d = await api('GET', A('/pipelines')); S.pipes = d.pipelines || []; $('n-pipelines').textContent = S.pipes.length;
      const names = new Set(S.pipes.map(p => p.name));
      const rows = S.pipes.map(p => { const v = verdictOf(p.name), ok = !v || v.executable;
        return el('div', { class: 'ae-row' + (S.sel === p.id ? ' sel' : ''), 'data-pipeline': p.id, 'data-executable': v ? String(v.executable) : '', onclick: () => open(p.id) }, [
        el('span', {}, [v ? el('b', { class: 'ae-x ' + (ok ? 'yes' : 'no'), title: ok ? 'an executable .pipeline' : v.why.join('\n'), text: ok ? '✓ ' : '✕ ' }) : null, p.name || p.id]), el('span', { class: 'st', text: (p.tasks || []).length + ' steps' }),
        el('small', { text: [v && v.files.length ? v.files.map(f => f.file).join(' · ') : '', p.description ? String(p.description).slice(0, 90) : '', p.site ? 'site ' + p.site : ''].filter(Boolean).join(' · ') || p.id })]); });
      const outside = ((S.exe && S.exe.pipelines) || []).filter(v => !v.executable && !names.has(v.name));
      $('ae-pipes').replaceChildren(...(rows.length ? rows : [el('p', { class: 'muted', text: 'No pipelines yet. Import a .pipeline, or make one in a pipeline editor.' })]),
        ...(outside.length ? [el('h3', { class: 'ae-sub', text: 'Not executable, not in the engine' }), ...outside.map(v => el('div', { class: 'ae-row ae-not', 'data-not': v.name }, [
          el('span', {}, [el('b', { class: 'ae-x no', text: '✕ ' }), v.name]), el('span', { class: 'st', text: v.unfiled ? 'no .pipeline' : 'broken' }), el('small', { text: v.why.join(' · ') })]))] : []));
    } catch (e) { $('ae-pipes').textContent = e.message; }
  }
  async function open(id) {
    S.sel = id; S.run = null; document.querySelectorAll('#ae-pipes .ae-row').forEach(r => r.classList.toggle('sel', r.dataset.pipeline === id));
    const p = S.pipes.find(x => x.id === id); if (!p) return;
    $('ae-p-title').textContent = p.name || p.id; $('ae-p-tag').textContent = (p.tasks || []).length + ' steps';
    let last = null; try { const r = await api('GET', A('/pipeline-runs?pipelineId=' + encodeURIComponent(id) + '&limit=1')); last = (r.runs || [])[0] || null; } catch (_) {}
    // PC8 slice a (2026-11-10, his "each step can be used as a progress status, with an indicator or bar"): each step's baseline over its runs
    // 0.60.630 — his, 2026-11-21: "Slow to open ... Optional data is holding up the main screen, which is a bug." The steps draw at once; the
    // baseline (~10 s on the server) arrives after and redraws the bars, if this pipeline is still the one open. The last one read is kept per pipeline.
    S.baseBy = S.baseBy || {}; S.base = S.baseBy[id] || null;
    S.run = last; draw(p);
    if (last && last.status === 'running') follow(last.id);
    api('GET', '/api/cos/pipeline/baseline?pipeline=' + encodeURIComponent(id)).then((b) => { S.baseBy[id] = b; if (S.sel === id) { S.base = b; draw(p); } }).catch(() => {});
  }
  function draw(p) {
    const run = S.run, t = run ? run.tasks || {} : {};
    const v = verdictOf(p.name), runnable = !v || v.executable;   // PC12e: not executable → no run offered, the reasons said
    const btns = el('div', { class: 'ae-btns' }, [
      el('button', { class: 'btn primary', 'data-act': 'run', onclick: () => runIt(p.id), text: '▶ Run', ...(runnable ? {} : { disabled: '', title: 'not an executable .pipeline: ' + v.why.join('; ') }) }),
      run && run.status === 'running' ? el('button', { class: 'btn', 'data-act': 'pause', onclick: () => ctl(run.id, 'pause'), text: '❚❚ Pause' }) : null,
      run && run.status === 'paused' ? el('button', { class: 'btn primary', 'data-act': 'continue', onclick: () => ctl(run.id, 'continue'), text: '▶ Continue' }) : null,
      run && (run.status === 'running' || run.status === 'paused') ? el('button', { class: 'btn', 'data-act': 'stop', onclick: () => stopIt(run.id), text: '■ Stop' }) : null,
      run && (run.status === 'failed' || run.status === 'cancelled') ? el('button', { class: 'btn', 'data-act': 'retry', onclick: () => retryIt(run.id), text: '↻ Retry' }) : null,
      // 0.60.536 PC4 slice 1 — James, 2026-11-14: "this lives in the cos ui when you click edit pipeline" (cos/ui/automation/canvas.js)
      el('button', { class: 'btn primary', 'data-act': 'edit-pipeline', onclick: () => editIt(p.id), text: '✎ Edit pipeline' }),
      el('button', { class: 'btn', 'data-act': 'export', onclick: () => exportIt(p), text: '⇩ Export .pipeline' }),
      el('button', { class: 'btn', 'data-act': 'erv', onclick: () => ervIt(p), text: '⧉ Open on canvas (.erv)' })]);
    const base = (S.base && S.base.steps) || {};
    const steps = el('div', { class: 'ae-steps' }, (p.tasks || []).map(k => { const r = t[k.id] || {}; const st = r.status || (run ? 'waiting' : ''); const b = base[k.id];
      // the bar: this step's delta against its baseline (a running step grows toward its usual time); no baseline yet → no bar, said by its absence
      const ms = typeof r.ms === 'number' ? r.ms : (st === 'running' && r.startedAt ? Date.now() - r.startedAt : null);
      const pct = b && b.mean_ms > 0 && ms != null ? Math.min(100, Math.round(ms / b.mean_ms * 100)) : null;
      const off = b && typeof b.z === 'number' && Math.abs(b.z) > 2;
      const bar = pct != null ? el('span', { class: 'ae-bar' + (off ? ' off' : ''), title: `${pct}% of its baseline`, 'data-pct': String(pct) }, [el('span', { class: 'ae-bar-fill', style: `width:${pct}%` })]) : null;
      const baseTxt = b ? `baseline ${dur(b.mean_ms)}${b.sigma_ms != null ? ' ± ' + dur(b.sigma_ms) : ''} over ${b.n} run${b.n === 1 ? '' : 's'}${b.sigma_ms == null ? ' (a sigma from 3)' : ''}${b.wait_mean_ms != null && (k.depends_on || []).length ? ' · waits ' + dur(b.wait_mean_ms) : ''}${off ? ` · ${b.z > 0 ? 'slower' : 'faster'} than usual (z ${b.z.toFixed(1)})` : ''}` : '';
      const decisions = (r.decisions || []).map(d => el('div', { class: 'ae-decision', 'data-by': d.by || '' }, [el('span', { class: 'mono', text: (d.by || 'decision').toUpperCase() }),
        el('span', { text: d.kind === 'agent.provider' ? `chose ${d.chose}${d.asked && d.asked !== d.chose ? ' (asked for ' + d.asked + ')' : ''}` : `${d.kind || ''} ${d.chose || ''}` }), d.why ? el('span', { class: 'why', text: d.why }) : null]));
      const again = run && (run.status === 'failed' || run.status === 'cancelled') ? el('button', { class: 'btn sm ae-from', 'data-from': k.id, title: 'retry from this step: it and every step after it run again', onclick: () => retryIt(run.id, k.id), text: '↻ from here' }) : null;
      return el('div', { class: 'ae-step', 'data-step': k.id, 'data-state': st }, [el('span', { text: k.label || k.id }), el('span', { class: 'mono', text: dur(r.ms) }), bar, el('span', { class: 'st ' + st, text: st || '—' }),
        r.error ? el('span', { class: 'why', text: r.error }) : (r.held && run && run.status === 'paused' && run.paused && run.paused.task === k.id) ? el('span', { class: 'why ae-held', 'data-held': k.id, text: 'waits for you: ' + r.held.why + ' — then Continue' }) : (k.depends_on || []).length ? el('span', { class: 'why', text: 'after ' + k.depends_on.join(', ') }) : null,
        baseTxt ? el('span', { class: 'ae-base muted', text: baseTxt }) : null, ...decisions, again]); }));
    const head = run ? el('p', { class: 'muted', text: `run ${String(run.id).slice(0, 8)} · ${run.status} · started ${ago(run.startedAt)}${took(run) != null ? ' · ' + secs(took(run)) : ''}` }) : el('p', { class: 'muted', text: 'Not run yet.' });
    const file = v ? el('div', { class: 'ae-file' + (runnable ? '' : ' bad'), 'data-verdict': String(runnable) }, [
      el('span', { class: 'mono', text: (v.files || []).map(f => f.file).join(' · ') || 'no .pipeline file' }),
      el('span', { text: runnable ? ' ✓ an executable .pipeline' : ' ✕ not an executable .pipeline, not run:' }),
      ...(runnable ? [] : v.why.map(w => el('div', { class: 'why', text: w }))), v.drift ? el('div', { class: 'why', text: v.drift }) : null]) : null;
    $('ae-p-body').replaceChildren(btns, file || '', head, steps);
  }
  // 2026-11-10: a value a step's address needs, left empty, is asked for before the run starts (the engine answers { needs }), never a broken
  // address three steps in ("GET /api/repos//phases/map")
  async function runIt(id, vars = {}) {
    // CH1 (0.60.532) — James, 2026-11-14, a screenshot of "His request" run from here, held at its first step on "say what you want — the flow
    // starts from your words": a value the pipeline declares and leaves empty (its words) is asked for here before the run starts, as the
    // engine's own needs are. It may be left empty (not every empty value is required); the run then says what it lacks, as before.
    const p0 = S.pipes.find(x => x.id === id), empty = p0 && p0.vars ? Object.keys(p0.vars).filter(k => p0.vars[k] === '' && !(k in vars)) : [];
    if (empty.length) return askNeeds(id, empty, vars, { optional: true });
    try { const r = await api('POST', A('/pipelines/' + encodeURIComponent(id) + '/run'), { by: 'person', vars }); const runId = r.runId || (r.run && r.run.id); say('ok', 'Running ' + (S.pipes.find(x => x.id === id) || {}).name);
      if (runId) { try { S.run = (await api('GET', A('/pipeline-runs/' + encodeURIComponent(runId)))).run; } catch (_) {} draw(S.pipes.find(x => x.id === id)); follow(runId);
        // 0.60.537 — James, 2026-11-14: "okay clicking play should show it running in real time": the run opens on the canvas, live
        if (window.PipelineCanvas && !window.PipelineCanvas._state.root?.classList.contains('open')) window.PipelineCanvas.watch(id, runId, hooksFor(id)).catch(() => {}); } }
    catch (e) {
      const needs = (e.body && e.body.needs) || [];
      if (needs.length) return askNeeds(id, needs, vars);   // 2026-11-12: asked in the page (COS's app window shows no browser prompt: "no phase selected")
      say('bad', e.message);
    }
  }
  // 2026-11-12 — James: "the pipeline says no phase selected". What a run needs is asked in the page: a phase is chosen from the phases that can
  // be built now (Idearium's queue, through COS), anything else is typed.
  // the phase list, read from Idearium's API through COS (/api/cos/pipeline/ready); kept while the page is open, asked for when the page opens
  let _ready = null, _readyAt = 0;
  async function readyPhases(force = false) {
    if (!force && _ready && Date.now() - _readyAt < 5 * 60 * 1000) return _ready;
    const r = await api('GET', '/api/cos/pipeline/ready?limit=50'); _ready = r.phases || []; _readyAt = Date.now(); return _ready;
  }
  try { setTimeout(() => { readyPhases().catch(() => {}); }, 500); } catch (_) {}
  function phasePicker() {
    const sel = el('select', { 'data-need': 'phase' }, [el('option', { value: '', text: 'reading the phases from Idearium…' })]);
    const filter = el('input', { type: 'text', placeholder: 'filter the phases', class: 'ae-filter' });
    const note = el('span', { class: 'ae-note', text: '' });
    let all = [];
    const fill = () => { const q = String(filter.value || '').toLowerCase(); const list = all.filter(ph => !q || (ph.id + ' ' + (ph.map || '') + ' ' + (ph.does || '')).toLowerCase().includes(q));
      sel.replaceChildren(...(list.length ? list.map(ph => el('option', { value: ph.id, 'data-map': ph.map || '', title: ph.does || '', text: ph.id + (ph.map ? '  (' + String(ph.map).split('/').pop().replace(/-phasemap\.spec$/, '') + ')' : '') })) : [el('option', { value: '', text: all.length ? 'no phase matches the filter' : 'no phase can be built now' })])); };
    filter.addEventListener('input', fill);
    const load = (force) => { note.textContent = ''; readyPhases(force).then(list => { all = list; fill(); note.textContent = list.length + ' phase(s) can be built now'; })
      .catch(e => { sel.replaceChildren(el('option', { value: '', text: 'Idearium did not answer yet' })); note.replaceChildren(document.createTextNode('Idearium is slow to answer (' + e.message + ') '), el('button', { class: 'btn', text: 'Try again', onclick: (ev) => { ev.preventDefault(); load(true); } })); }); };
    load(false);
    return el('label', { class: 'ae-need' }, [el('span', { text: 'phase' }), filter, sel, note]);
  }
  async function askNeeds(id, needs, vars, { optional = false } = {}) {
    if (window.PipelineCanvas && window.PipelineCanvas._state.root) window.PipelineCanvas._state.root.classList.remove('open');   // 0.60.536: the form shows on the page, not under the canvas
    // 2026-11-17 — James: "the ui for pipeline is garbage. i have no way to select the phases. like manually typing that in is trash. idearium
    // api? thats kind of the point." The phase is always chosen from a list, never typed: the form shows at once, the list fills from Idearium's
    // own API (the phases that can be built now) when it answers, a filter narrows it, and a slow Idearium (its census is 17 s cold on his
    // machine, COS waits 20) is said in the form with Try again, never a text box.
    // 2026-11-17 — his N1 run: "no phase N1 in this repo's DAG": N1 is in two phasemaps. The phase chosen carries its map (never typed).
    const rows = needs.filter(n => !(n === 'map' && needs.includes('phase'))).map(n => n === 'phase' ? phasePicker() : el('label', { class: 'ae-need' }, [el('span', { text: n }), el('input', { 'data-need': n, type: 'text', placeholder: n })]));
    const form = el('div', { class: 'ae-needs', id: 'ae-needs' }, [el('p', { text: optional ? 'This pipeline starts from ' + needs.join(', ') + ' (yours to give; the same as typing `request <your words>` in the Console):' : 'This run needs ' + needs.join(', ') + ' (part of a step\'s address):' }), ...rows,
      el('div', { class: 'ae-btns' }, [el('button', { class: 'btn primary', 'data-act': 'needs-run', text: '▶ Run with these', onclick: () => { const v = { ...vars };
        for (const f of form.querySelectorAll('[data-need]')) { const a = String(f.value || '').trim(); if (!a && !optional) return say('bad', `Not run: ${f.dataset.need} was not given`); v[f.dataset.need] = a; }
        const ps = form.querySelector('select[data-need="phase"]'); const po = ps && ps.selectedOptions && ps.selectedOptions[0];
        if (po && po.dataset && po.dataset.map) v.map = po.dataset.map;   // 2026-11-17 — the phasemap of the phase chosen
        form.remove(); runIt(id, v); } }),
      el('button', { class: 'btn', text: 'Cancel', onclick: () => form.remove() })])]);
    const old = $('ae-needs'); if (old) old.remove(); $('ae-p-body').prepend(form); say(optional ? 'ok' : 'bad', (optional ? 'Give ' : 'Choose ') + needs.join(', ') + ' to run it.');
  }
  // PC8 slice b (2026-11-11): pause, continue, and retry (all of a failed run, or from a step) — each a COS route and a command too
  // 0.60.536 PC4 slice 1 — the canvas runs and steers the same engine through the same functions as this page
  function editIt(id) {
    if (!window.PipelineCanvas) { say('bad', 'The canvas did not load (canvas.js).'); return; }
    window.PipelineCanvas.open(id, hooksFor(id)).catch(e => say('bad', 'The canvas could not open: ' + e.message));
  }
  const hooksFor = (id) => ({ run: runIt, ctl, retry: retryIt, stop: stopIt, onSaved: async () => { await pipes(); }, onClose: async () => { const p = S.pipes.find(x => x.id === id); if (p) open(id); } });
  async function ctl(runId, what) { try { const r = await api('POST', A('/pipeline-runs/' + encodeURIComponent(runId) + '/' + what), { by: 'person' }); say('ok', what === 'pause' ? 'Paused: the step running now finishes, nothing new starts' : 'Continued');
    if (S.run && S.run.id === runId) { S.run.status = r.status; const p = S.pipes.find(x => x.id === S.sel); if (p) draw(p); } follow(runId); } catch (e) { say('bad', e.message); } }
  async function retryIt(runId, from) { try { const r = await api('POST', '/api/cos/pipeline/runs/' + encodeURIComponent(runId) + '/retry', { by: 'person', ...(from ? { from } : {}) });
    say('ok', `Retrying${from ? ' from ' + from : ''}: ${r.alreadyMet.length ? r.alreadyMet.join(', ') + ' already met, not run again' : 'every step runs'}`);
    try { S.run = (await api('GET', A('/pipeline-runs/' + encodeURIComponent(r.engineRun)))).run; } catch (_) {} const p = S.pipes.find(x => x.id === S.sel); if (p) draw(p); follow(r.engineRun); } catch (e) { say('bad', e.message); } }
  async function stopIt(runId) { try { await api('POST', A('/pipeline-runs/' + encodeURIComponent(runId) + '/cancel'), { by: 'person' }); say('ok', 'Stopped'); } catch (e) { say('bad', e.message); } }
  function follow(runId) {
    clearInterval(S.poll); S.poll = setInterval(async () => {
      try { const r = await api('GET', A('/pipeline-runs/' + encodeURIComponent(runId))); S.run = r.run; const p = S.pipes.find(x => x.id === S.sel); if (p) draw(p);
        if (r.run.status !== 'running' && r.run.status !== 'paused') { clearInterval(S.poll); S.poll = null; say(r.run.status === 'done' ? 'ok' : 'bad', `${p ? p.name : 'The pipeline'}: ${r.run.status}`); } }
      catch (_) {} }, 1000);
  }
  async function exportIt(p) { try { const r = await api('GET', A('/pipelines/' + encodeURIComponent(p.id) + '/node')); download(r.filename || (p.name || p.id) + '.pipeline', r.text, 'text/yaml');
    say('ok', 'Exported ' + (r.filename || p.id) + (r.missing && r.missing.length ? ' — not bundled: ' + r.missing.join(', ') : '')); } catch (e) { say('bad', e.message); } }
  async function ervIt(p) { try { const r = await api('GET', '/api/cos/boxes?as=erv&pipeline=' + encodeURIComponent(p.id)); download((p.name || p.id) + '.erv', JSON.stringify(r.erv, null, 1), 'text/yaml');
    say('ok', 'Saved ' + (p.name || p.id) + '.erv — open it in ERAVOS (Start › Open, or drop it on the canvas)'); } catch (e) { say('bad', e.message); } }
  $('ae-import').addEventListener('change', async (ev) => { const f = ev.target.files && ev.target.files[0]; if (!f) return; ev.target.value = '';
    // 2026-11-10: a pipeline drawn on ERAVOS's canvas (.erv) is made into a .pipeline by COS (box.eg from_erv), then shown like any other
    try { const text = await f.text(); const r = /\.erv$/i.test(f.name) ? await api('POST', '/api/cos/pipeline/from-erv', { text, by: 'person' }) : await api('POST', A('/import'), { text, by: 'person' }); say('ok', 'Imported ' + f.name + (r.pipeline ? ' as ' + (r.pipeline.name || r.pipeline.id) : '')); await pipes(); if (r.pipeline && r.pipeline.id) open(r.pipeline.id); }
    catch (e) { say('bad', f.name + ': ' + e.message); } });

  // ── workflows, runs, log ──
  async function flows() { try { const d = await api('GET', A('/workflows')); const ws = d.workflows || []; $('n-workflows').textContent = ws.length;
    $('ae-flows').replaceChildren(...(ws.length ? ws.map(w => el('div', { class: 'ae-row', 'data-workflow': w.id }, [el('span', { text: w.name || w.id }),
      el('button', { class: 'btn', onclick: async (ev) => { ev.stopPropagation(); try { await api('POST', A('/workflows/' + encodeURIComponent(w.id) + '/run'), { by: 'person' }); say('ok', 'Ran ' + (w.name || w.id)); } catch (e) { say('bad', e.message); } }, text: '▶ Run' }),
      el('small', { text: [(w.steps || []).length + ' steps', w.trigger && w.trigger.type ? 'trigger ' + w.trigger.type : '', w.enabled === false ? 'off' : ''].filter(Boolean).join(' · ') })])) : [el('p', { class: 'muted', text: 'No workflows yet.' })]));
  } catch (e) { $('ae-flows').textContent = e.message; } }
  async function runs() { try { const d = await api('GET', A('/pipeline-runs?limit=30')); const rs = d.runs || []; $('n-runs').textContent = rs.filter(r => r.status === 'running').length ? rs.filter(r => r.status === 'running').length + ' live' : '';
    $('ae-runs').replaceChildren(...(rs.length ? rs.map(r => el('div', { class: 'ae-row', 'data-run': r.id }, [el('span', { text: r.pipelineName || r.pipelineId }), el('span', { class: 'st ' + r.status, text: r.status }),
      el('small', { text: `started ${ago(r.startedAt)}${took(r) != null ? ' · ' + secs(took(r)) : ''} · ${Object.values(r.tasks || {}).filter(t => t.status === 'done').length}/${Object.keys(r.tasks || {}).length} steps done` })])) : [el('p', { class: 'muted', text: 'No runs yet.' })]));
  } catch (e) { $('ae-runs').textContent = e.message; } }
  async function log() { try { const d = await api('GET', A('/log?limit=200')); const ls = (d.log || d.entries || d.lines || []).slice().reverse();
    $('ae-log').replaceChildren(el('div', { class: 'ae-log', text: ls.length ? ls.map(x => typeof x === 'string' ? x : `${x.ts ? new Date(x.ts).toLocaleTimeString() : ''} ${x.level || ''} ${x.message || x.text || JSON.stringify(x)}`).join('\n') : 'Nothing logged yet.' }));
  } catch (e) { $('ae-log').textContent = e.message; } }

  // ── desktop (PC9 slice a, 2026-11-11): arm, disarm, and every act as it happens, heard on COS's event stream, never polled ──
  const DD = { es: null, tick: null, st: null, acts: [] };
  const ddLine = (x) => el('div', { class: 'dd-act' + (x.ok ? '' : ' bad'), 'data-verb': x.verb }, [el('span', { class: 'dd-at', text: new Date(x.at).toLocaleTimeString() }),
    el('b', { text: x.verb }), el('span', { text: [x.args && x.args.x != null ? `${x.args.x},${x.args.y}` : '', x.args && x.args.chars != null ? x.args.chars + ' chars' : '', x.args && x.args.keys ? x.args.keys : '',
      x.args && x.args.minutes ? x.args.minutes + ' min ' + x.args.mode : ''].filter(Boolean).join(' ') }), el('small', { text: [x.by, x.why, x.ok ? '' : x.reason].filter(Boolean).join(' · ') })]);
  function ddDraw() { const s = DD.st; if (!s) return; const left = s.armed ? Math.max(0, s.until - Date.now()) : 0;
    $('dd-state').className = 'dd-state ' + (s.armed ? (s.mode === 'view' ? 'view' : 'on') : 'off');
    $('dd-state').textContent = !s.backend ? 'Cannot be driven on this computer: ' + (s.why || 'no backend') : s.armed ? `Armed (${s.mode === 'view' ? 'view only' : 'act'}) by ${s.by}, ${Math.floor(left / 60000)}:${String(Math.floor(left / 1000) % 60).padStart(2, '0')} left · ${s.backend}` : 'Off. Nothing can touch the screen until you arm it. · ' + s.backend;
    $('n-desktop').textContent = s.armed ? '●' : ''; $('dd-arm').disabled = !s.backend; $('dd-disarm').disabled = !s.armed;
    if (s.armed && left === 0) ddState(); }
  async function ddState() { try { DD.st = await api('GET', '/api/cos/desktop/state'); ddDraw(); } catch (e) { $('dd-state').textContent = e.message; } }
  async function desktop(on) {
    if (!on) { if (DD.es) { DD.es.close(); DD.es = null; } clearInterval(DD.tick); DD.tick = null; return; }
    await ddState();
    try { DD.acts = (await api('GET', '/api/cos/desktop/log?limit=50')).acts || []; } catch (_) { DD.acts = []; }
    $('dd-log').replaceChildren(...DD.acts.slice().reverse().map(ddLine));
    if (!DD.es && window.EventSource) { DD.es = new EventSource('/api/cos/events'); DD.es.addEventListener('cos.desktop.act', (m) => { let x; try { x = JSON.parse(m.data); } catch (_) { return; }
      $('dd-log').prepend(ddLine(x)); if (/^(arm|disarm)$/.test(x.verb) || /expired/.test(x.reason || '')) ddState(); }); }
    if (!DD.tick) DD.tick = setInterval(ddDraw, 1000);   // the countdown, drawn locally (no request)
  }
  $('dd-arm').addEventListener('click', async () => { const mode = (document.querySelector('input[name="dd-mode"]:checked') || {}).value || 'act';
    try { DD.st = await api('POST', '/api/cos/desktop/arm', { minutes: Number($('dd-min').value), mode, by: 'person' }); ddDraw(); say('ok', `The desktop is armed (${mode}) for ${$('dd-min').value} minutes.`); } catch (e) { say('bad', e.message); } });
  $('dd-disarm').addEventListener('click', async () => { try { DD.st = await api('POST', '/api/cos/desktop/disarm', { by: 'person' }); ddDraw(); say('ok', 'The desktop is disarmed.'); } catch (e) { say('bad', e.message); } });

  // 0.60.517 — James, 2026-11-13: "also all pipelines in nexus need to be here." The list was read once, when the page opened: a pipeline imported
  // from the console, or by COS's sync once Idearium and Clear Glass answered, did not show. Now: the Sync button; what the last sync read and which
  // system did not answer; and the list read again when COS's stream says a pipeline changed or a sync ended (heard, not polled).
  const syncSaid = (l) => { const el2 = $('ae-sync-said'); if (!el2) return; if (!l) { el2.textContent = 'Not synced since COS started.'; return; }
    const sys = (l.systems || []).map(x => x.ok ? `${x.system} ${x.files} of ${x.listed}${(x.skipped || []).length ? ' (' + x.skipped.map(k => k.id + ': ' + k.why).join('; ') + ')' : ''}` : `${x.system} did not answer`).join(' · ');
    el2.textContent = `Synced ${ago(l.at)} (${l.why}): ${l.imported || 0} imported, ${l.updated || 0} updated${(l.failed || []).length ? ', ' + l.failed.length + ' refused' : ''}${sys ? ' · ' + sys : ''}`; };
  async function sync() { const b = $('ae-sync'); if (b) b.disabled = true; say('', 'Importing every pipeline in Nexus…');
    try { const r = await api('POST', '/api/cos/pipeline/sync', { by: 'person' }); syncSaid(r); await pipes(); const miss = (r.systems || []).filter(x => !x.ok);
      say(miss.length ? 'bad' : 'ok', `${r.imported} imported, ${r.updated} updated.${miss.length ? ' Not answering: ' + miss.map(x => x.system).join(', ') + ' (their last files kept).' : ''}`); }
    catch (e) { say('bad', e.message); } finally { if (b) b.disabled = false; } }
  if ($('ae-sync')) $('ae-sync').addEventListener('click', sync);
  if (window.EventSource) { const es = new EventSource('/api/cos/events'); let t = null; const again = () => { clearTimeout(t); t = setTimeout(pipes, 300); };
    ['automation.pipeline.created', 'automation.pipeline.updated', 'automation.pipeline.deleted', 'automation.pipeline.archived', 'automation.pipeline.imported'].forEach(n => es.addEventListener(n, again));
    es.addEventListener('cos.pipeline.synced', (m) => { let x = null; try { x = JSON.parse(m.data); } catch (_) {} if (x) syncSaid(x); again(); }); }
  api('GET', '/api/cos/pipeline/sync').then((r) => { syncSaid(r.last); if (!r.last || (r.last.systems || []).some(x => !x.ok) || !(S.pipes || []).length) sync(); }).catch(() => {});
  pipes(); flows();
  window.AUTOMATION = { show, open, pipes, state: S };
})();
