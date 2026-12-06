'use strict';
// cos/ui/automation/pages/library-page.js — cut from cos/ui/automation/index.html at its seam, 2026-12-04 (PC42). James: "can you decompose the ui into pages?"
function libraryView(w) {
  const ps = (S.D ? allPipes() : []).filter((x) => !x.archived || S.showArchived);
  const row = (x) => { const rs = runs(x.id), r = rs[0], live = rs.find((y) => /running|paused/.test(y.status || '')), tk = r && r.tasks ? Object.values(r.tasks) : [];
    const done = tk.filter((t) => /done|complete|passed|recovered|skipped/.test(t.status || '')).length, all = Math.max(tk.length, (x.tasks || []).length);
    const b = S.pid === x.id && S.D && S.D.build && S.D.build.gates ? S.D.build : null, bp = b ? b.gates.filter((g) => g.status === 'passed').length : 0;
    const segs = (items, label) => `<div style="display:flex;align-items:center;gap:8px;margin-top:6px"><div style="flex:1;display:flex;gap:2px">${items.map((it) => `<i title="${esc(it.name)}: ${esc(it.status || 'waiting')}${it.tip ? '&#10;' + esc(it.tip).replace(/\n/g, '&#10;') : ''}" style="flex:1;height:8px;border-radius:2px;background:${/passed|done|complete|recovered|skipped/.test(it.status || '') ? 'var(--ok)' : /fail|held|error|interrupt/.test(it.status || '') ? 'var(--coral)' : /running|asked|blocked|open/.test(it.status || '') ? 'var(--sky)' : 'var(--edge)'}"></i>`).join('')}</div><span class="m" style="font-size:11px;color:var(--text2);white-space:nowrap">${label}</span></div>`;
    const bar = (n, of, c, label) => `<div style="display:flex;align-items:center;gap:8px;margin-top:6px"><div style="flex:1;height:6px;border-radius:3px;background:var(--edge);overflow:hidden"><div style="height:100%;width:${of ? Math.round(n / of * 100) : 0}%;background:${c}"></div></div><span class="m" style="font-size:11px;color:var(--text2);white-space:nowrap">${label}</span></div>`;
    const btn = (a, label, dis) => `<button class="lib-b" data-act="${a}" data-id="${esc(x.id)}"${dis ? ' disabled title="' + esc(dis) + '"' : ''}>${label}</button>`;
    return `<div class="lib-row" data-pid="${esc(x.id)}" style="border:1px solid var(--edge);border-radius:10px;padding:12px 14px;margin-bottom:10px;background:var(--bg2)${x.archived ? ';opacity:.55' : ''}">`
      + `<div style="display:flex;align-items:flex-start;gap:12px"><div style="flex:1;min-width:0">`
      + `<div class="lib-title" data-id="${esc(x.id)}" style="font-size:14px;color:var(--bright);font-weight:600" title="its contract: the end state it runs to">${x.endState && x.endState.says ? esc(x.endState.says) : '<span style="color:var(--coral)">end state not given: a gap</span>'}</div>`
      + `<div style="font-size:12px;color:var(--text2);margin-top:2px">runs through <b style="color:var(--text1)">${esc(x.name || 'untitled')}</b>${x.framework ? ' · on ' + esc(x.framework) : ''}${x.intent ? ' · ' + esc(x.intent) : ''}</div>`
      + `<div class="m" style="font-size:10.5px;color:var(--text3);margin-top:2px">${esc(x.kind || 'kind not given')} · ${esc(x.id)} · ${(x.tasks || []).length} steps${r && r.by ? ' · asked by ' + esc(r.by) : ''}${x.archived ? ' · deleted (archived)' : ''}</div>`
      + `<div style="font-size:12px;color:var(--text2);margin-top:4px"><span style="display:inline-block;width:7px;height:7px;border-radius:50%;background:${col(r && r.status)};margin-right:6px"></span>${r ? esc(r.status) + ' · ' + ago(r.at) : 'no recent run'}</div></div>`
      + `<div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;max-width:440px">${btn('open', 'Open')}${btn('run', 'Run', live ? 'It is running.' : x.archived ? 'Deleted: restore it first.' : null)}${live && live.status === 'paused' ? btn('continue', 'Continue') : btn('pause', 'Pause', live ? null : 'Nothing running.')}${btn('stop', 'Stop', live ? null : 'Nothing running.')}${btn('rename', 'Rename')}${btn('runs', 'Runs')}${x.archived ? btn('restore', 'Restore') : btn('archive', 'Delete')}</div></div>`
      + segs((x.tasks || []).map((t) => ({ name: t.label || t.id, status: r && r.tasks && r.tasks[t.id] ? r.tasks[t.id].status : 'waiting' })).concat(tk.length > (x.tasks || []).length ? Object.entries(r.tasks).filter(([k]) => !(x.tasks || []).some((t) => t.id === k)).map(([k, v]) => ({ name: v.label || k, status: v.status })) : []), `steps ${done} of ${all}`)
      + pieceRows(x, rs, segs) + `</div>`; };
  // 2026-11-29 — James: "each node needs to show on the ui for the pipeline. not some of them. all of them. like each piece like a torrent. not
  // one bar that says nothing. and i want to be able to hover over it. each step needs to show." Every phase this pipeline's runs built, one row
  // each; every piece of it (each function the end state needs and each helper under it) its own segment, hovered for its state, tries and why.
  const pieceRows = (x, rs, segs) => { const all = progAll(); if (!all) return ''; const phs = [...new Set([x.vars && x.vars.phase, ...rs.map((y) => y.vars && y.vars.phase)].filter(Boolean))].slice(0, 6);   /* 2026-12-06: the phase is the pipeline's since 0.60.703 */
    return phs.map((ph) => { const pr = all.find((q) => q.id === ph); if (!pr) return ''; const items = [];
      for (const n of pr.needs || []) { const why = n.why ? '\n' + n.why.kind + ': ' + n.why.what + (n.why.holds || []).map((h) => '\n⚠ ' + h).join('') : '';
        items.push({ name: n.name + (n.kind === 'phase' ? ' (a phase it depends on)' : ' (needed by the end state)'), status: n.met ? 'passed' : n.why && n.why.kind === 'error' ? 'error' : 'held', tip: `${n.met ? 'met' : 'not met'} · ${n.tries || 0} tries${n.helpers && n.helpers.length ? ' · ' + n.helpers.filter((h) => h.met).length + '/' + n.helpers.length + ' helpers met' : ''}${why}` });
        for (const h of n.helpers || []) items.push({ name: h.name + ' (helper of ' + n.name + ')', status: h.met ? 'passed' : 'waiting', tip: `${h.met ? 'met' : 'not met'} · ${h.tries} tries` }); }
      return items.length ? segs(items, `${esc(ph)} · ${pr.have} of ${pr.need} met · ${items.filter((i) => i.status === 'passed').length}/${items.length} pieces`) : ''; }).join(''); };
  // 2026-12-03 — James: "like each pipeline should be a type" · "maybe domain, then kinds?" · (on this list) "remove them and organize them correcly".
  // The flat list is gone: pipelines are grouped by domain (build, mapping, reasoning, experiment, causal, semantic), then by kind (linear,
  // nonlinear, associative, agnostic); a pipeline with no domain or kind sits under "not given" (a gap), never guessed.
  const grouped = (list) => { const doms = {}; for (const x of list) { const d = x.domain || 'domain not given', k = x.kind || 'kind not given'; ((doms[d] = doms[d] || {})[k] = doms[d][k] || []).push(x); }
    return Object.keys(doms).sort().map((d) => `<div class="lib-dom" style="margin:14px 0 6px"><div style="font:600 12px var(--mono);letter-spacing:.08em;text-transform:uppercase;color:var(--violet)">${esc(d)} <span style="color:var(--text3)">${Object.values(doms[d]).flat().length}</span></div>`
      + Object.keys(doms[d]).sort().map((k) => `<div style="margin:8px 0 6px 2px;font:11px var(--mono);color:var(--text2)">${esc(k)}</div>${doms[d][k].map(row).join('')}`).join('') + `</div>`).join(''); };
  // 2026-12-03 — James (on this list, while EMB3 was building): "it should not be absent from this list. fix that." A build started without a
  // pipeline (COS's build step run on its own) was nowhere here. Every phase built in the last day that no pipeline's run built is listed above the
  // contracts from its own build records (/api/cos/view/progress, read every 30 s): running while its record moved in the last 3 minutes.
  const piped = new Set(); for (const x of ps) { if (x.vars && x.vars.phase) piped.add(x.vars.phase); for (const y of runs(x.id)) if (y.vars && y.vars.phase) piped.add(y.vars.phase); }
  const loose = (progAll() || []).filter((q) => !piped.has(q.id) && q.last && Date.now() - q.last < 26 * 3600e3).sort((a, b) => b.last - a.last);
  const looseRow = (q) => { const live = Date.now() - q.last < 180000, items = [];
    for (const n of q.needs || []) { items.push({ name: n.name, ok: n.met }); for (const h of n.helpers || []) items.push({ name: h.name + ' (helper of ' + n.name + ')', ok: h.met }); }
    return `<div class="lib-row" style="border:1px solid ${live ? 'var(--sky)' : 'var(--edge)'};border-radius:10px;padding:12px 14px;margin-bottom:10px;background:var(--bg2)">`
      + `<div style="font-size:14px;color:var(--bright);font-weight:600">${esc(q.id)}</div>`
      + `<div style="font-size:12px;color:var(--text2);margin-top:2px">a build run without a pipeline (COS's build step, started on its own)${q.map ? ' · ' + esc(q.map) : ''}</div>`
      + `<div style="font-size:12px;color:var(--text2);margin-top:4px"><span style="display:inline-block;width:7px;height:7px;border-radius:50%;background:${live ? 'var(--sky)' : col(q.end === 'met' ? 'done' : 'failed')};margin-right:6px"></span>${live ? 'running' : esc(q.end || 'not met')} · ${esc(q.lastState || '')} · ${ago(q.last)} · ${q.have || 0} of ${q.need || 0} met · ${q.runs || 0} runs · ${q.asks || 0} asks</div>`
      + (items.length ? `<div style="display:flex;gap:2px;margin-top:6px">${items.map((it) => `<i title="${esc(it.name)}: ${it.ok ? 'met' : 'not met'}" style="flex:1;height:8px;border-radius:2px;background:${it.ok ? 'var(--ok)' : 'var(--edge)'}"></i>`).join('')}</div>` : '') + `</div>`; };
  const looseHtml = loose.length ? `<div class="lib-dom" style="margin:14px 0 6px"><div style="font:600 12px var(--mono);letter-spacing:.08em;text-transform:uppercase;color:var(--sky)">builds outside a pipeline <span style="color:var(--text3)">${loose.length}</span></div>${loose.map(looseRow).join('')}</div>` : '';
  w.innerHTML = `<div class="page"><h2 style="display:flex;align-items:center;gap:10px" title="each a contract (its end state), by the pipeline it runs through">Contracts <span style="color:var(--text3);font:12px var(--mono)">${ps.length}</span><span style="flex:1"></span>`
    + `<label style="font-size:12px;color:var(--text2)"><input type="checkbox" data-arch ${S.showArchived ? 'checked' : ''}> show deleted</label><button class="lib-b" data-act="new">+ New pipeline</button></h2>${looseHtml}${grouped(ps) || '<div class="empty">No pipelines yet.</div>'}</div>`;
  const by = (id) => allPipes().find((x) => x.id === id), liveOf = (id) => runs(id).find((y) => /running|paused/.test(y.status || ''));
  w.querySelector('[data-arch]').onchange = (e) => { S.showArchived = e.target.checked; draw(); };
  w.querySelectorAll('[data-act]').forEach((b) => b.onclick = async () => { const id = b.dataset.id, x = id && by(id), lv = id && liveOf(id);
    switch (b.dataset.act) {
      case 'new': { const nid = 'new-' + Date.now().toString(36); S.drafts[nid] = { id: nid, name: 'New pipeline', description: '', vars: {}, settings: {}, tasks: [] }; S.edits[nid] = 1; draw(); return typeForm(nid, true); }
      case 'open': S.view = 'canvas'; return choose(id);
      case 'runs': S.runsOf = id; return choose(id);
      case 'run': return cos('POST', 'automation/pipelines/' + id + '/run', { by: 'person' }, 'Started');
      case 'pause': return lv && cos('POST', 'automation/pipeline-runs/' + lv.id + '/pause', { by: 'person' }, 'Paused');
      case 'continue': return lv && cos('POST', 'automation/pipeline-runs/' + lv.id + '/continue', { by: 'person' }, 'Continued');
      case 'stop': if (lv && confirm('Stop the run of "' + ((x && x.name) || '') + '"? Its steps so far are kept.')) return cos('POST', 'automation/pipeline-runs/' + lv.id + '/cancel', { by: 'person' }, 'Stopped'); return;
      case 'archive': if (confirm('Delete "' + ((x && x.name) || '') + '"? It is archived, not erased: "show deleted" lists it and Restore brings it back.')) return cos('POST', 'automation/pipelines/' + id + '/archive', { archived: true, by: 'person' }, 'Deleted (archived)'); return;
      case 'restore': return cos('POST', 'automation/pipelines/' + id + '/archive', { archived: false, by: 'person' }, 'Restored');
      case 'rename': return typeForm(id, false);
    } });
}
// 2026-11-26 — James: "No matter what it is. A new node for any next step. Then we can have a timeline to replay and reuse the pipeline. Then use
// them to learn and optimize." (PC26, expanded). A run's nodes in the order they happened: each with what grew it and why, its status, when, how
// long, what it gave or its error. "Replay from here" starts a new run through COS's resume: the nodes before this one kept, this one and every
// one after it done again, so a replay is a new timeline beside the old one, never a change to it.
