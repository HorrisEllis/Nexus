'use strict';
// cos/ui/automation/pages/panels.js — cut from cos/ui/automation/index.html at its seam, 2026-12-04 (PC42). James: "can you decompose the ui into pages?"
const PANELS = [
  { id: 'chat', label: 'Chat', render() { return '<div class="chat-slot" style="height:58vh"></div>'; } },
  { id: 'inspector', label: 'Inspector', render() { const p = pipe();
      if (!S.cat) loadCat();
      if (!S.sel || !p) return '<div class="dk-empty">Click a step or a gate to change it. Add steps with <b>Add step</b> at the top, the <b>Steps</b> panel, or right-click.</div>';
      // a piece's gate (gateTree): its context, read from the build's own files (2026-11-26, his: "context is in the gates, that i can look at")
      if (S.sel.t === 'piece' && (S.sel.id === '__origin' || S.sel.id === '__end')) { const r = last(p.id), b = S.D && S.D.build;
        if (S.sel.id === '__origin') return sec('The request') + kv('pipeline', p.name || p.id) + kv('asked by', (r && r.by) || '—') + kv('started', r && r.startedAt ? new Date(r.startedAt).toLocaleString() : 'not run yet')
          + (r && r.vars ? sec('What it was given') + Object.entries(r.vars).map(([k, v]) => kv(k, String(v))).join('') : '') + (p.description ? sec('Why') + `<div class="pre">${esc(p.description)}</div>` : '');
        // 2026-11-29 — the end state's checklist, worked backwards (PC7): each thing it needs, met or not, and why not
        const pr = b && b.phase ? progOf(b.phase) : null;
        const list = pr ? sec(`What it needs · ${pr.have} of ${pr.need} met`) + (pr.needs || []).map((n) => `<div class="kv"><span style="color:${n.met ? 'var(--ok)' : n.why && n.why.kind === 'error' ? 'var(--coral)' : 'var(--amber)'}">${n.met ? '✓' : '○'} ${esc(n.name)}</span><span>${n.kind === 'phase' ? 'phase' : n.tries + ' tries' + (n.helpers.length ? ' · ' + n.helpers.filter((h) => h.met).length + '/' + n.helpers.length + ' helpers' : '')}</span></div>`
          + (!n.met && n.why ? `<div class="pre" style="margin:2px 0 8px">${esc(n.why.kind + ': ' + n.why.what)}${(n.why.holds || []).map((h) => '\n⚠ ' + esc(h)).join('')}</div>` : '')).join('')
          + sec('What it outputs') + (pr.files || []).map((f) => kv((f.exists ? '✓ ' : '○ ') + f.path.split('/').pop(), f.exists ? 'written' : 'not yet')).join('') : '';
        return sec('The end state') + kv('run', (r && r.status) || 'not run yet') + (b && b.phase ? kv('phase', b.phase) + kv('build', b.last || '—') + kv('nodes passed', `${(b.gates || []).filter((g) => g.status === 'passed').length} of ${(b.gates || []).length}`) : '')
          + (pr ? kv('runs', pr.runs) + kv('model asks', pr.asks) : '') + list
          + `<div class="dk-empty">Met when the phase's own examples pass in Emerge (examples-passed) and it lands. Until then the run goes back to the request and tries the next way.</div>`; }
      // 2026-11-29 — PC26: a try node's context: what the model wrote, what it was told, the fix it was asked for
      if (S.sel.t === 'try') { const b = S.D && S.D.build, h = S.sel.id.lastIndexOf('#'), nm = S.sel.id.slice(0, h), i = +S.sel.id.slice(h + 1);
        const c = b && S.tries && S.tries[b.phase + '#' + nm], tr = c && c.d && c.d.tries[i];
        if (!tr) return '<div class="dk-empty">That try is not in the record any more.</div>';
        const said = { contract: 'compiled, gave a wrong answer', compile: 'did not compile', gate: 'refused by the gate', passed: 'passed' };
        return sec(`Try ${tr.n} of ${c.d.tries.length} · ${nm}`) + kv('model', tr.model) + kv('verdict', said[tr.kind] || tr.kind) + kv('at', tr.at ? new Date(tr.at).toLocaleTimeString() : '—') + (tr.ms ? kv('took', (tr.ms / 1000).toFixed(1) + ' s') : '')
          + sec('What it wrote') + `<div class="pre">${esc(tr.body || '(nothing)')}</div>`
          + sec('What it was told') + `<div class="pre">${esc(tr.said || 'passed')}</div>`
          + (tr.fix ? sec('The fix it was asked for') + `<div class="pre">${esc(tr.fix)}</div>` : ''); }
      if (S.sel.t === 'piece') { const b = S.D && S.D.build, g = b && (b.gates || []).find((x) => x.name === S.sel.id), gp = b && (b.gaps || []).find((x) => x.name === S.sel.id);
        if (!g && !gp) return '<div class="dk-empty">That gate is gone from the build.</div>';
        const rows = ((b && b.rows) || []).filter((x) => x.gap === S.sel.id).slice(-6);
        // 2026-11-29 — everything about the node (his: "progress, context, a ledger, everything about that node and what was done"): its
        // progress and why it is not met (PC7), then its context, then its ledger (every try across every run, newest first: PC26's record)
        const nd = needOf(progOf(b.phase), S.sel.id), n0 = nd && (nd.helper ? null : nd.need), td = g ? triesFor(b.phase, S.sel.id, g.tries) : null;
        const said = { contract: 'wrong answer', compile: 'did not compile', gate: 'refused by the gate', passed: 'passed' };
        const prog = sec('Progress') + kv('met', g && g.status === 'passed' ? 'yes' : 'not yet') + (td && td.reopened ? sec('Reopened') + `<div class="pre bad">↺ ${esc(td.reopened)}</div>` : '') + (nd && nd.helper ? kv('helper of', nd.need.name) : '')
          + (n0 && n0.helpers.length ? kv('helpers met', n0.helpers.filter((h) => h.met).length + ' of ' + n0.helpers.length) + `<div class="pre">${n0.helpers.map((h) => (h.met ? '✓ ' : '○ ') + h.name + ' · ' + h.tries + ' tries').map(esc).join('\n')}</div>` : '')
          + (n0 && n0.why ? sec(n0.why.kind === 'error' ? 'Error' : 'Gap') + `<div class="pre ${n0.why.kind === 'error' ? 'bad' : ''}">${esc(n0.why.what)}</div>` + ((n0.why.holds || []).length ? sec('Constraints') + `<div class="pre">${(n0.why.holds || []).map((h) => '⚠ ' + esc(h)).join('\n')}</div>` : '') : '');
        const ledger = td && td.tries ? sec(`Ledger · ${td.tries.length} tries, newest first`) + `<div class="pre" style="max-height:260px;overflow:auto">${td.tries.slice().reverse().slice(0, 200).map((x) => `${(x.at || '').slice(5, 16).replace('T', ' ')}  #${x.n}  ${String(x.model).split('/').pop()}  ${said[x.kind] || x.kind}`).map(esc).join('\n')}</div><div class="dk-empty">Its tries grow beneath it on the canvas as branches; click one for what it wrote. Click the node again to fold them.</div>` : (g ? sec('Ledger') + '<div class="dk-empty">Reading its tries…</div>' : '');
        return sec('Node: ' + S.sel.id) + kv('phase', b.phase || '—') + kv('status', (g && g.status) || (gp && gp.state) || '—') + kv('tries', g ? g.tries : (gp ? gp.asks : '—')) + prog + sec('Context')
          + (g && g.blocks ? kv('unblocks', g.blocks) : '') + (gp && gp.model ? kv('model', gp.model) : '') + (gp && gp.helper ? kv('kind', 'a helper the build broke out') : '')
          + (gp && gp.note ? sec('Last note') + `<div class="pre">${esc(gp.note)}</div>` : '')
          + (g && g.said ? sec('What was said in it') + `<div class="pre">${esc(g.said)}</div>` : '')
          + (rows.length ? sec('What was done in this run') + `<div class="pre">${rows.map((x) => `${new Date(x.t).toLocaleTimeString()} ${x.state}${x.note ? ' · ' + x.note : ''}`).map(esc).join('\n')}</div>` : '') + ledger; }
      const t = task(S.sel.id); if (!t) return '<div class="dk-empty">That step is gone.</div>';
      const r = last(p.id), tr = r && r.tasks[t.id], b = S.base[p.id] && S.base[p.id].steps && S.base[p.id].steps[t.id], cfg = (t.step && t.step.config) || {}, others = p.tasks.filter((x) => x.id !== t.id);
      const runInfo = sec('Last run') + kv('status', tr ? tr.status : '—') + kv('took', tr && tr.ms != null ? dur(tr.ms) : '—') + (b ? kv('usual', dur(b.mean_ms) + ' ± ' + dur(b.sigma_ms) + ' over ' + b.n) : '')
        + (tr && tr.out ? sec('Gave') + `<div class="pre">${esc(tr.out)}</div>` : '') + (tr && tr.error ? sec('Error') + `<div class="pre bad">${esc(tr.error)}</div>` : '');
      if (S.sel.t === 'gate') { const k = gkind(t.gate), gv = k && k !== 'notEmpty' && t.gate ? t.gate[k] : '';
        return sec('Gate after “' + t.label + '”') + `<div class="fld"><label class="fl">Opens when</label><select data-g="kind">${optList(GATES, k)}</select></div>`
          + (k && k !== 'notEmpty' ? `<div class="fld"><label class="fl">${k === 'matches' ? 'Pattern' : k === 'element' ? 'Element (JSON)' : 'Text'}</label><input type="text" data-g="value" value="${esc(typeof gv === 'string' ? gv : JSON.stringify(gv))}" spellcheck="false"></div>` : '')
          + `<div class="fld"><label class="fl">If it stays closed</label><select data-f="onFail">${optList(ONFAIL, t.onFail || 'stop')}</select></div>`
          + `<div class="fld"><label class="fl">Retry the step first</label><div class="num"><input type="number" min="0" data-f="retries" value="${esc(t.retries || 0)}"><span>times</span></div></div>` + runInfo; }
      const c = catOf(t.step && t.step.type), cats = S.cat ? S.cat.catalogue : [], groups = [...new Set(cats.map((x) => x.group))];
      let h = `<div class="fld"><label class="fl">Name</label><input type="text" data-f="label" value="${esc(t.label)}"></div>`
        + `<div class="fld"><label class="fl">Kind</label><select data-type>${c ? '' : `<option selected>${esc((t.step && t.step.type) || '—')}</option>`}${groups.map((g) => `<optgroup label="${esc(g)}">${cats.filter((x) => x.group === g).map((x) => `<option value="${esc(x.type)}" ${c === x ? 'selected' : ''}>${esc(x.icon + '  ' + x.label)}</option>`).join('')}</optgroup>`).join('')}</select>${c && c.help ? `<div class="fh">${esc(c.help)}${c.output ? ' Gives ' + esc(c.output) + '.' : ''}</div>` : ''}</div>`
        + `<div class="fld"><label class="fl">Runs after</label><select data-f="after">${optList([['', '— the start —'], ...others.map((x) => [x.id, x.label])], (t.depends_on || [])[0] || '')}</select>${(t.depends_on || []).length > 1 ? `<div class="fh">Also waits on ${esc(t.depends_on.slice(1).join(', '))} (a join).</div>` : ''}</div>`;
      if (c) { const fs = c.fields.filter((f) => shown(f, cfg)); h += fs.length ? sec('Settings') + fs.map((f) => field(f, cfg[f.key], 'cfg.' + f.key, t)).join('') : ''; }
      else if (S.cat && S.cat.loading) h += '<div class="dk-empty">Reading the step catalogue…</div>';
      else h += sec('Settings') + `<div class="fld"><label class="fl">Configuration (JSON)</label><textarea data-f="cfgjson" rows="6" spellcheck="false">${esc(JSON.stringify(cfg, null, 1))}</textarea><div class="fh">This kind (${esc((t.step && t.step.type) || '—')}) is not in the engine's catalogue, so its settings are shown as JSON.</div></div>`;
      h += sec('Gate') + `<div class="kv row" data-opengate><span>${esc(gtext(t.gate))}</span><span>closed → ${esc(t.onFail || 'stop')}${t.retries ? ' · ↻' + t.retries : ''} ›</span></div>`;
      return h + runInfo; } },
  { id: 'library', label: 'Steps', hidden: true /* 2026-11-30 his: 'remove steps side tab' */, render() { if (!S.cat || S.cat.loading) { loadCat(); return '<div class="dk-empty">Reading the step catalogue…</div>'; }
      const cats = S.cat.catalogue, groups = [...new Set(cats.map((x) => x.group))];
      return `<div class="dk-empty">Click to add ${S.sel ? 'after the selected step' : 'at the end'}. From COS's engine: ${cats.length} kinds.</div><input class="libq" placeholder="Filter" spellcheck="false">`
        + groups.map((g) => `<div class="dk-sec">${esc(g)}</div>` + cats.filter((x) => x.group === g).map((x) => `<button class="libi" data-add="${esc(x.type)}" title="${esc(x.help || '')}"><span class="gl">${esc(x.icon)}</span><span><b>${esc(x.label)}</b><small>${esc(x.help || '')}</small></span></button>`).join('')).join(''); } },
  { id: 'vars', label: 'Variables', hidden: true, count: () => { const p = pipe(); return p ? Object.keys(p.vars || {}).length || '' : ''; },
    render() { const p = pipe(); if (!p) return '<div class="dk-empty">Choose a pipeline.</div>'; return `<div class="dk-empty">Steps read these as {{vars.<i>name</i>}}.</div>` + rows(p.vars, 'vars', 'Add a variable'); } },
  { id: 'pipeline', label: 'Pipeline', render() { const p = pipe(); if (!p) return '<div class="dk-empty">Choose a pipeline.</div>';
      return `<div class="fld"><label class="fl">Name</label><input type="text" data-pf="name" value="${esc(p.name || '')}"></div><div class="fld"><label class="fl">What it does</label><textarea data-pf="description" rows="3">${esc(p.description || '')}</textarea></div>`
        + sec('Inputs') + '<div class="dk-empty">What the pipeline is given when it starts, like which phase to build. A step uses one by naming it: {{vars.phase}}. Asked for when you press Run.</div>' + rows(p.vars, 'vars', 'Add an input')
        + sec('Settings') + rows(p.settings, 'settings', 'Add a setting') + sec('File') + kv('id', p.id) + kv('steps', p.tasks.length) + (S.edits[p.id] ? kv('draft', S.edits[p.id] + ' changes, not saved') : ''); } },
  { id: 'activity', label: 'Activity', hidden: true, count: () => S.D ? S.D.jobs.filter((x) => /running|queued/.test(x.status)).length + S.D.runs.filter((x) => x.status === 'running').length || '' : '', live: () => S.D && S.D.jobs.some((x) => x.status === 'running'),
    render() { const D = S.D, rr = D.runs.filter((x) => /running|paused/.test(x.status)), jj = D.jobs.filter((x) => /running|queued/.test(x.status));
      return sec('Pipeline runs') + (rr.length ? rr.map((x) => kv(x.name || x.id, x.status + ' · ' + ago(x.at), `data-goto="${esc(x.pipelineId)}"`)).join('') : '<div class="dk-empty">None.</div>')
        + sec('Model calls') + (jj.length ? jj.map((x) => kv(jname(x), x.status + ' · ' + dur(x.ms), `data-call="${esc(x.id)}"`)).join('') : '<div class="dk-empty">None.</div>'); } },
  { id: 'context', label: 'Context', render() { const j = job(); return j ? `<div class="dk-empty">What ${esc(model(j.model))} was given · ${kfmt(j.promptChars)} chars${j.promptChars > 4000 ? ' (first 4k)' : ''}</div><div class="pre">${esc(j.prompt || '(none kept)')}</div>` : '<div class="dk-empty">Pick a model call.</div>'; } },
  // the build inside a step (2026-11-24): each function's state live, then the build's own last rows; read from its records on disk
  { id: 'build', label: 'Build', hidden: true, live: () => S.D && S.D.build && !/passed|failed|held|error|landed/.test(S.D.build.last || ''), count: () => S.D && S.D.build ? S.D.build.gaps.filter((x) => x.state === 'passed').length + '/' + S.D.build.gaps.length : '',
    render() { const b = S.D && S.D.build; if (!b) return '<div class="dk-empty">No build has run yet.</div>';
      const c = (s) => s === 'passed' ? 'var(--ok)' : /refused|failed|held/.test(s) ? 'var(--red, #f87171)' : s === 'gap-asked' ? 'var(--sky)' : 'var(--text3)';
      const word = (s) => ({ 'gap-asked': 'writing…', 'gap-answered': 'checking', passed: 'passed', waiting: 'waiting' })[s] || s;
      return `<div class="dk-empty" style="text-align:left">${esc(b.phase || '')} · <code>${esc(b.run)}</code> · now: ${esc(b.last || '')}</div>`
        + b.gaps.map((x) => kv(`<span class="sd" style="background:${c(x.state)}"></span> ${esc(x.name)}${x.helper ? ' <i style="color:var(--violet)">broken down</i>' : ''}`, word(x.state) + ' · ' + x.asks + ' tries' + (x.model ? ' · ' + esc(String(x.model).replace(/^.*\//, '')) : ''))).join('')
        + '<div class="pg" style="margin:12px 0 4px">Its last rows</div>' + b.rows.slice().reverse().map((x) => `<div style="font:10.5px var(--mono);color:var(--text2);padding:2px 0"><span style="color:var(--text3)">${new Date(x.t).toLocaleTimeString()}</span> ${esc(x.state)}${x.gap ? ' <b>' + esc(x.gap) + '</b>' : ''}${x.note ? ' — ' + esc(x.note) : ''}</div>`).join(''); } },
  { id: 'outputs', label: 'Outputs', hidden: true, count: () => S.D ? S.D.jobs.filter((x) => !bg(x) && x.status === 'complete').length || '' : '',
    render() { const o = S.D.jobs.filter((x) => !bg(x) && x.status === 'complete').slice(0, 15); return o.length ? o.map((x) => kv(jname(x), kfmt(x.chars) + ' · ' + ago(x.end), `data-call="${esc(x.id)}"`)).join('') : '<div class="dk-empty">Nothing finished in this run yet. A run’s proposals land here for you to apply.</div>'; } },
  { id: 'terminal', label: 'Terminal', count: () => S.logs ? S.logs.filter((l) => l.stream === 'err').length || '' : '', warn: true, keepFocus: true,
    render() { const ls = (S.logs || []).slice(-250).concat(S.cli);
      return `<div class="term" id="term">${ls.length ? ls.map((l) => `<div class="tl ${esc(l.stream || '')}"><span class="tt">${l.ts ? new Date(l.ts).toLocaleTimeString([], { hour12: false }) : ''}</span><span class="ts">${esc(l.system || '')}</span><span class="tx">${esc(l.line)}</span></div>`).join('') : '<div class="dk-empty">Reading COS’s console…</div>'}</div>
        <form class="prompt" id="cliForm"><span>cos&gt;</span><input id="cliLine" autocomplete="off" spellcheck="false" placeholder="a command (help lists them)" value="${esc(S.draft)}"></form>`; } },
  { id: 'lineage', label: 'Lineage', hidden: true, render() { const p = pipe(); if (!p) return '<div class="dk-empty">Choose a pipeline.</div>';
      const v = p.vars || {}, rs = runs(p.id), L = S.lin[p.id]; if (!L) loadLin(p);
      let h = sec('Provenance') + kv('pipeline', p.name) + (p.createdAt ? kv('made', new Date(p.createdAt).toLocaleString()) : '') + (p.updatedAt ? kv('changed', ago(p.updatedAt)) : '')
        + (v.map ? kv('map', String(v.map).replace(/^docs\//, '')) : '') + (v.phase ? kv('phase', v.phase) : '') + (v.repo ? kv('repo', v.repo) : '')
        + kv('runs', rs.length ? rs.length + ' · first ' + ago(rs[rs.length - 1].at) : 'none') + (p.description ? `<div class="pre" style="margin-top:6px">${esc(p.description)}</div>` : '');
      h += sec('Idea lineage');
      if (!L || L.loading) return h + '<div class="dk-empty">Asking Idearium…</div>';
      if (!L.idearium) return h + '<div class="dk-empty">Idearium is not answering, so the phase’s ledger history and the repo’s lineage cannot be read. They show here when it answers.</div>';
      const rows = (L.history && (L.history.history || L.history.rows || L.history.entries || (Array.isArray(L.history) ? L.history : []))) || [];
      h += rows.length ? rows.slice(-20).reverse().map((x) => `<div class="lin"><span class="ld"></span><div><b>${esc(x.kind || x.event || x.action || 'entry')}</b> <span class="lt">${esc(x.version || '')} ${x.ts || x.at ? '· ' + new Date(x.ts || x.at).toLocaleDateString() : ''}</span><div>${esc(x.why || x.note || x.text || '')}</div></div></div>`).join('') : '<div class="dk-empty">No ledger rows for this phase.</div>';
      if (L.lineage) h += sec('Repo lineage') + `<div class="pre">${esc(JSON.stringify(L.lineage, null, 1).slice(0, 3000))}</div>`;
      return h; } },
  { id: 'changes', label: 'Changes', render: () => '<div class="dk-empty">Every file the run changed, with Apply, Reject, Revert: Idearium’s work surface through the drawbridge. Not read in this preview.</div>' },
  { id: 'system', label: 'System', hidden: true, count: () => S.D ? S.D.systems.filter((s) => s.state !== 'up').length || '' : '', warn: true,
    render() { const D = S.D; return sec('Ollama') + (D.loaded.length ? D.loaded.map((m) => kv(model(m.name), (m.vramMB / 1024).toFixed(1) + ' GB VRAM')).join('') : '<div class="dk-empty">No model loaded.</div>')
      + sec('Systems') + D.systems.map((s) => `<div class="kv"><span>${esc(s.name)}</span><span style="color:${s.state === 'up' ? 'var(--ok)' : s.state === 'degraded' ? 'var(--amber)' : 'var(--text3)'}">${esc(s.state)}</span></div>`).join(''); } },
];
async function loadLin(p) { S.lin[p.id] = { loading: true }; const v = p.vars || {};
  try { S.lin[p.id] = await (await fetch(`/api/cos/view/lineage?phase=${encodeURIComponent(v.phase || '')}&repo=${encodeURIComponent(v.repo || '')}`)).json(); } catch (_) { S.lin[p.id] = { idearium: false }; } if (S.open.has('lineage')) dock(); }
async function loadLogs() { if (!S.open.has('terminal')) return; try { const d = await (await fetch('/api/cos/view/logs?limit=300')).json(); S.logs = (d && d.lines) || []; } catch (_) {} }
async function runCli(line) { S.cli.push({ system: 'you', ts: Date.now(), stream: 'cmd', line: 'cos> ' + line }); dock();
  let out = []; try { out = (await (await fetch('/api/cos/view/cli', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ line }) })).json()).lines || []; } catch (e) { out = [e.message]; }
  S.cli.push(...(out.length ? out : ['(no output)']).map((l) => ({ system: 'cos', ts: Date.now(), stream: 'reply', line: String(l) }))); S.cli = S.cli.slice(-200); dock(); }
