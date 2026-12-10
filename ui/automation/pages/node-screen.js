'use strict';
// cos/ui/automation/pages/node-screen.js — cut from cos/ui/automation/index.html at its seam, 2026-12-04 (PC42). James: "can you decompose the ui into pages?"
function openNode(name) { S.nodeScreen = { name, i: null, phase: (S.D && S.D.build && S.D.build.phase) || (S.prog && S.prog.phase) || null }; showNode(); }   /* the screen keeps its phase while the canvas moves on */
// 2026-12-03 — James: "need to be able to change and configure the contract. also all of the nodes need to open". The request and the end state
// (the contract) open their own screen like every step and gate: the contract editable there (end state, name, domain, kind, framework, intent:
// the same form as Rename), where the run stands, and for a phase build its checklist worked backwards.
function openContract(which) { const p = pipe(); if (!p) return; let el = $('nodescreen'); if (!el) { el = document.createElement('div'); el.id = 'nodescreen'; document.body.appendChild(el); }
  S.nodeScreen = null; S.stepScreen = null; const r = last(p.id), row = (k, v) => '<div class="ns-row"><span>' + esc(k) + '</span><span>' + esc(v) + '</span></div>';
  const ph = (S.D && S.D.build && S.D.build.phase) || (r && r.vars && r.vars.phase) || (p.vars && p.vars.phase) || null, es = p.endState && p.endState.says;
  el.onclick = (e) => { const x = e.target.closest('[data-ns]'); if (!x) return; if (x.dataset.ns === 'close') closeNode(); else if (x.dataset.ns === 'checklist') { closeNode(); openNode('__end'); } };
  el.innerHTML = '<div class="ns-head"><div><div class="ns-k">' + (which === '__origin' ? 'Request · RAID' : 'End state · contract') + ' · ' + esc(p.name) + '</div><div class="ns-name">' + (es ? esc(es) : 'end state not given: a gap') + '</div></div><button class="ns-x" data-ns="close">× Close (Esc)</button></div>'
    + '<div class="ns-body" style="grid-template-columns:1fr 360px"><div class="ns-col"><h4>The contract</h4><div id="ns-contract"></div></div>'
    + '<div class="ns-col"><h4>' + (which === '__origin' ? 'The request' : 'Where it stands') + '</h4>' + row('pipeline', p.name || p.id) + row('domain · kind', (p.domain || 'not given') + ' · ' + (p.kind || 'not given')) + row('framework', p.framework || "the domain's")
    + (p.endState && p.endState.from ? row('from', p.endState.from) : '') + (r ? row('last run', (r.status || '—') + ' · ' + ago(r.at)) + row('asked by', r.by || '—') : row('last run', 'not run yet'))
    + (r && r.error ? '<div class="ns-pre err">' + esc(String(r.error).slice(0, 600)) + '</div>' : '')
    + (ph && which === '__end' ? '<button class="lib-b" data-ns="checklist" style="margin-top:10px">Its checklist, worked backwards (' + esc(ph) + ')</button>' : '') + '</div></div>';
  el.className = 'open'; typeForm(p.id, false, el.querySelector('#ns-contract'), () => openContract(which)); }
function closeNode() { S.nodeScreen = null; S.stepScreen = null; const el = $('nodescreen'); if (el) el.className = ''; }
// 2026-11-30 — James: "no inspector. no lineage side tab. if its not a full menu when clicking open or lineage. do not talk to me agaibn" · before:
// "what about just open, not lineage. then we have a entire menu to work within that node. edit it, see the lineage, clicking on a problem or
// contraint to have the agent fix it." Right-click a step or gate → Open: the node's full screen (the same screen a piece opens): its progress
// and problems, its lineage, and its editor, in one menu. Nothing opens beside the canvas.
function openStepScreen(id, kind) { const p = pipe(), t = p && task(id); if (!t) return; S.stepScreen = { id, kind }; S.sel = { t: kind === 'gate' ? 'gate' : 'step', id };
  let el = $('nodescreen'); if (!el) { el = document.createElement('div'); el.id = 'nodescreen'; document.body.appendChild(el); }
  el.onclick = (e) => { if (e.target.closest('[data-ns="close"]')) closeNode(); };
  const r = last(p.id), st = (r && r.tasks && r.tasks[id]) || {}, row = (a, v, c) => `<div class="ns-row"><span>${esc(cap(a))}</span><span${c ? ` style="color:${c}"` : ''}>${esc(cap(v))}</span></div>`;
  const probs = [st.error, st.why, st.gateWhy].filter(Boolean); if (!S.lin[p.id]) loadLin(p);
  const ins = PANELS.find((x) => x.id === 'inspector'), lin = PANELS.find((x) => x.id === 'lineage'); let edit = '', lineage = '';
  try { edit = ins.render(); } catch (e) { edit = `<div class="dk-empty">${esc(e.message)}</div>`; } try { lineage = lin.render(); } catch (e) { lineage = `<div class="dk-empty">${esc(e.message)}</div>`; }
  // 2026-11-30 — his: 'okay now the progress when you open the node.' A build step's screen leads with its full progress (the Runs page's own frame)
  const bphs = /build-phase/.test(String(((t.step || {}).config || {}).script || '')) ? [...new Set([p.vars && p.vars.phase, ...runs(p.id).map((x) => x.vars && x.vars.phase)].filter(Boolean))].slice(0, 40) : [];
  const prog = bphs.length ? `<div class="ns-col" style="padding:0"><iframe title="Progress" src="/api/cos/view/progress-preview?phases=${encodeURIComponent(bphs.join(','))}&embed=1" style="border:0;width:100%;height:100%;background:var(--bg)"></iframe></div>` : '';
  el.innerHTML = `<div class="ns-head"><div><div class="ns-k">${kind === 'gate' ? 'Gate · ' : ''}${esc(cap(String(kind || 'step')))} · ${esc(p.name)}</div><div class="ns-name">${esc(t.label || t.id)}</div></div><button class="ns-x" data-ns="close">× Close (Esc)</button></div>`
    + (prog ? `<div class="ns-body" style="grid-template-columns:1fr 360px">${prog}<div class="ns-col"><h4>Lineage</h4>${lineage}<h4>Edit</h4>${edit}</div></div>` : '')
    + (prog ? '' : `<div class="ns-body"><div class="ns-col"><h4>Progress</h4>${row('status', st.status || (r ? 'waiting' : 'not run yet'))}${st.ms ? row('took', dur(st.ms)) : ''}${r ? row('run', (r.status || '') + ' · ' + ago(r.at)) : ''}<h4>Problems</h4>${probs.length ? probs.map((x) => `<div class="ns-pre err">${esc(x)}</div>`).join('') : '<div class="dk-empty">None recorded.</div>'}</div>`
    + `<div class="ns-col"><h4>Lineage</h4>${lineage}</div><div class="ns-col"><h4>Edit</h4>${edit}</div></div>`);
  // 2026-12-06 — his: "so i can also edit the entire step": the editor here writes to the draft like the panel's (dock.js wireForms)
  wireForms(el, () => openStepScreen(id, kind));
  el.className = 'open'; }
function showNode() { const ns = S.nodeScreen; if (!ns) return; let el = $('nodescreen'); if (!el) { el = document.createElement('div'); el.id = 'nodescreen'; document.body.appendChild(el);
    el.addEventListener('click', (e) => { const x = e.target.closest('[data-ns]'); if (!x) return; const [k, v] = [x.dataset.ns, x.dataset.v];
      e.preventDefault();
      if (k === 'zoom') { const nm = S.nodeScreen.name, ph = S.nodeScreen.phase, p = pipe(), bt = p && (p.tasks || []).find((t) => t.step && t.step.config && /build-phase/.test(String(t.step.config.script || '')));
        closeNode(); if (bt && ph) { S.inside = bt.id; S.phasePick = ph; S.view = 'canvas'; } tick().then(() => zoomToTries(nm)); } else if (k === 'close') closeNode(); else if (k === 'node') { S.nodeScreen = { name: v, i: null, phase: S.nodeScreen.phase }; showNode(); } else if (k === 'try') { S.nodeScreen.i = +v; showNode(); } }); }
  const keep = {}; el.querySelectorAll('.ns-col').forEach((c, i) => keep[i] = c.scrollTop); el.innerHTML = nodeHtml(ns); el.className = 'open'; el.querySelectorAll('.ns-col').forEach((c, i) => c.scrollTop = keep[i] || 0); }
function nodeHtml(ns) {
  const ph = ns.phase || (S.D && S.D.build && S.D.build.phase), b = S.D && S.D.build && S.D.build.phase === ph ? S.D.build : null, row = (a, v, c) => `<div class="ns-row"><span>${esc(a)}</span><span${c ? ` style="color:${c}"` : ''}>${esc(v)}</span></div>`;
  const pr = ph ? progOf(ph) : null, X = '<button class="ns-x" data-ns="close">× close (Esc)</button>';
  const K = { contract: 'var(--amber)', compile: 'var(--coral)', gate: 'var(--violet, #a78bfa)', passed: 'var(--ok)' }, SAID = { contract: 'wrong answer', compile: 'did not compile', gate: 'refused by the gate', passed: 'passed' };
  if (ns.name === '__end') {   /* the end state's own screen: its checklist, worked backwards */
    const pct = pr && pr.need ? Math.round(100 * pr.have / pr.need) : 0;
    return `<div class="ns-head"><div><div class="ns-k">End state · contract · ${esc(ph || '')}</div><div class="ns-name">${pr && pr.end === 'met' ? 'met' : 'not met yet'}</div></div><div class="ns-bar"><span style="width:${pct}%"></span></div><span style="color:var(--text2)">${pr ? pr.have + ' of ' + pr.need + ' needs met' : 'reading…'}</span>${X}</div>`
      + `<div class="ns-body" style="grid-template-columns:1fr 360px"><div class="ns-col"><h4>What it needs, worked backwards</h4>${pr ? pr.needs.map((n) => `<div class="ns-h" data-ns="node" data-v="${esc(n.name)}" style="color:${n.met ? 'var(--ok)' : n.why && n.why.kind === 'error' ? 'var(--coral)' : 'var(--amber)'}">${n.met ? '✓' : '○'} ${esc(n.name)} <span style="color:var(--text3)">· ${n.kind === 'phase' ? 'a phase' : n.tries + ' tries' + (n.helpers.length ? ' · ' + n.helpers.filter((h) => h.met).length + '/' + n.helpers.length + ' helpers met' : '')}</span></div>`
        + (!n.met && n.why ? `<div class="ns-pre ${n.why.kind === 'error' ? 'err' : 'gap'}">${esc(n.why.what)}</div>${(n.why.holds || []).map((h) => `<div class="ns-warn">⚠ ${esc(h)}</div>`).join('')}` : '')).join('') : '<div class="dk-empty">Reading…</div>'}</div>`
      + `<div class="ns-col"><h4>The phase</h4>${row('phase', ph || '—')}${pr ? row('runs', pr.runs) + row('model asks', pr.asks) + row('last', (pr.lastState || '—')) : ''}<h4>What it outputs</h4>${pr ? (pr.files || []).map((f) => row(f.path.split('/').pop(), f.exists ? '✓ written' : '○ not yet', f.exists ? 'var(--ok)' : '')).join('') : ''}<h4>Met when</h4><div class="ns-pre">the phase's own examples pass in Emerge and its module lands</div></div></div>`; }
  // the node read from its phase's progress when the canvas has moved to another build (status and tries from its own saved record)
  const nd0 = needOf(pr, ns.name), fromPr = nd0 ? { name: ns.name, status: (nd0.helper ? nd0.helper.met : nd0.need.met) ? 'passed' : nd0.helper ? 'open' : nd0.need.why ? 'blocked' : 'open', tries: nd0.helper ? nd0.helper.tries : nd0.need.tries, blocks: nd0.helper ? nd0.need.name : null } : null;
  const g = (b && (b.gates || []).find((x) => x.name === ns.name)) || fromPr, gp = b && (b.gaps || []).find((x) => x.name === ns.name);
  if (!g && !gp && !pr) return `<div class="ns-head"><div class="ns-name">${esc(ns.name)}</div>${X}</div><div class="ns-body" style="display:block;padding:20px"><div class="dk-empty">Reading ${esc(ph || 'its phase')}…</div></div>`;
  if (!g && !gp) return `<div class="ns-head"><div class="ns-name">${esc(ns.name)}</div>${X}</div><div class="ns-body" style="display:block;padding:20px"><div class="dk-empty">That node is not in this build.</div></div>`;
  const nd = needOf(pr, ns.name), n0 = nd && !nd.helper ? nd.need : null, hs = (n0 && n0.helpers) || [], hm = hs.filter((h) => h.met).length, met = g && g.status === 'passed';
  const td = g ? triesFor(ph, ns.name, g.tries) : null, T = (td && td.tries) || [], frac = met ? 1 : hs.length ? hm / hs.length : 0;
  const head = `<div class="ns-head"><div><div class="ns-k">Node · Emerge${g && g.blocks ? ' · helper of ' + esc(g.blocks) : ''} · ${esc(ph || '')}</div><div class="ns-name">${esc(ns.name)}</div></div>`
    + `<div class="ns-bar"><span style="width:${Math.round(frac * 100)}%"></span></div><span style="color:${met ? 'var(--ok)' : 'var(--amber)'}">${met ? 'met' : esc((g && g.status) || (gp && gp.state) || 'open')}</span>`
    + `<span style="color:var(--text2)"><a href="#" data-ns="zoom" style="color:var(--sky);text-decoration:none" title="Close this and zoom the canvas into its tries">${g ? g.tries : gp ? gp.asks : 0} tries ▸ on the canvas</a>${hs.length ? ' · ' + hm + ' of ' + hs.length + ' helpers met' : ''}</span>${X}</div>`;
  // column 1: progress, helpers (each opens its own screen), error or gap, constraints
  const c1 = `<h4>Progress</h4>${row('met', met ? 'yes' : 'not yet', met ? 'var(--ok)' : 'var(--amber)')}${td && td.reopened ? `<h4>Reopened</h4><div class="ns-warn">↺ ${esc(td.reopened)}</div>` : ''}${nd && nd.helper ? `<div class="ns-h" data-ns="node" data-v="${esc(nd.need.name)}">↑ helper of ${esc(nd.need.name)}</div>` : ''}`
    + (hs.length ? `<h4>Helpers · ${hm} of ${hs.length} met</h4>` + hs.map((h) => `<div class="ns-h" data-ns="node" data-v="${esc(h.name)}" style="color:${h.met ? 'var(--ok)' : 'var(--amber)'}">${h.met ? '✓' : '○'} ${esc(h.name)} <span style="color:var(--text3)">· ${h.tries} tries</span></div>`).join('') : '')
    + (n0 && n0.why ? `<h4>${n0.why.kind === 'error' ? 'Error' : 'Gap'}</h4><div class="ns-pre ${n0.why.kind === 'error' ? 'err' : 'gap'}">${esc(n0.why.what)}</div>` + ((n0.why.holds || []).length ? `<h4>Constraints</h4>${n0.why.holds.map((h) => `<div class="ns-warn">⚠ ${esc(h)}</div>`).join('')}` : '') : '');
  // column 2: its tries as branches, a branch per model; the chosen try below (the newest when none is chosen)
  const models = [...new Set(T.map((x) => x.model))], NG = 18, R = 6.5, LH = 54, W = Math.max(500, 70 + Math.max(0, ...models.map((m) => T.filter((x) => x.model === m).length)) * NG), H = 30 + models.length * LH;
  let svg = `<svg width="${W}" height="${H}">`; models.forEach((m, li) => { const ly = 34 + li * LH, ts = T.map((x, i) => ({ x, i })).filter((o) => o.x.model === m);
    svg += `<text x="10" y="${ly - 14}" fill="var(--text2)" font-size="9.5" letter-spacing=".08em">${esc(String(m).split('/').pop().toUpperCase())} · ${ts.length} TRIES</text><path d="M10,${ly} H${24 + ts.length * NG}" stroke="var(--edge)" stroke-width="2" fill="none"/>`;
    ts.forEach((o, j) => { const cx = 24 + j * NG, c = K[o.x.kind] || 'var(--text2)', on = ns.i === o.i; svg += `<g class="tn" data-ns="try" data-v="${o.i}"><title>try ${esc(o.x.n)} · ${SAID[o.x.kind] || o.x.kind}</title><circle cx="${cx}" cy="${ly}" r="${on ? R + 2 : R}" fill="color-mix(in srgb, ${c} 28%, var(--bg2))" stroke="${on ? 'var(--bright)' : c}" stroke-width="${on ? 2 : 1.2}"/></g>`; }); });
  svg += '</svg>';
  const pick = ns.i != null ? T[ns.i] : T[T.length - 1];
  // 2026-11-29 — his: "each attempt nodes also that branch. Use my framework for branching." The tries as a tree: each way it tried (a new error,
  // a new kind of failure) forks a branch off the trunk, its attempts as nodes along it (open-loop.eg ways); then, while it is open, the
  // branches his Section 0 finds in its evidence (open-loop.eg branches), proposed, never taken by themselves
  const WS = (td && td.ways) || [];
  const tree = WS.length ? `<div class="ns-tree">${WS.map((w, wi) => { const c = K[w.kind] || 'var(--text2)', ix = w.at || [];
      return `<div class="ns-way"><div class="wh"><span style="color:${c}">●</span> way ${wi + 1} · <b>${esc(w.way)}</b> · ${w.count} ${w.count === 1 ? 'try' : 'tries'} · first #${esc(w.first)}${w.count > 1 ? ', last #' + esc(w.last) : ''} ·${esc((w.models || []).map((m) => String(m).split(':').pop()).join(', '))}</div>`
        + `<div class="ns-dots">${ix.map((k) => [T[k], k]).filter(([x]) => x).map(([x, k]) => `<span class="ns-dot ${ns.i === k ? 'on' : ''}" data-ns="try" data-v="${k}" title="try ${esc(x.n)} · ${esc(String(x.model).split('/').pop())} · ${SAID[x.kind] || x.kind}" style="border-color:${c};background:color-mix(in srgb, ${c} 25%, var(--bg2))">${esc(x.n)}</span>`).join('')}</div></div>`; }).join('')}</div>` : (td ? '' : '<div class="dk-empty">Reading its tries…</div>');
  const BR = (td && td.branches) || [];
  const brs = BR.length ? `<h4>Open loop · branches from Section 0 (proposed, yours to take)</h4>` + BR.map((x, i) => `<div class="ns-br"><div class="bq">${i + 1} · ${esc(x.q)}</div><div class="bf">${esc(x.finding)}</div><div class="bm">→ ${esc(x.move)}</div></div>`).join('') : '';
  const c2 = `<h4>Its tries · ${T.length} in ${WS.length || '…'} ways · <a href="#" data-ns="zoom" style="color:var(--sky);text-decoration:none;letter-spacing:0">zoom into them on the canvas ▸</a></h4>${tree}${brs}`
    + (pick ? `<h4>Try ${esc(pick.n)} of ${T.length} · ${esc(String(pick.model).split('/').pop())} · ${SAID[pick.kind] || pick.kind}${ns.i == null ? ' · the newest' : ''}</h4>${row('at', pick.at ? new Date(pick.at).toLocaleString() : '—')}${pick.ms ? row('took', (pick.ms / 1000).toFixed(1) + ' s') : ''}`
      + `<h4>What it wrote</h4><div class="ns-pre">${esc(pick.body || '(nothing)')}</div><h4>What it was told</h4><div class="ns-pre ${pick.kind === 'compile' ? 'err' : pick.kind === 'passed' ? '' : 'gap'}">${esc(pick.said || 'passed')}</div>`
      + (pick.fix ? `<h4>The fix it was asked for</h4><div class="ns-pre">${esc(pick.fix)}</div>` : '') : '');
  // column 3: context, what was done in this run, the ledger (every try, newest first; a row opens that try)
  const rows = ((b && b.rows) || []).filter((x) => x.gap === ns.name);
  const c3 = `<h4>Context</h4>${row('phase', ph || '—')}${row('status', (g && g.status) || (gp && gp.state) || '—')}${g && g.blocks ? row('unblocks', g.blocks) : ''}${gp && gp.model ? row('model', String(gp.model).split('/').pop()) : ''}`
    + (gp && gp.note ? `<h4>Last note</h4><div class="ns-pre">${esc(gp.note)}</div>` : '')
    + (rows.length ? `<h4>What was done in this run</h4><div class="ns-pre">${rows.slice(-12).map((x) => `${new Date(x.t).toLocaleTimeString()} ${x.state}${x.note ? ' · ' + x.note : ''}`).map(esc).join('\n')}</div>` : '')
    + `<h4>Ledger · ${T.length} tries, newest first</h4>` + T.map((x, i) => ({ x, i })).reverse().slice(0, 300).map(({ x, i }) => `<div class="ns-led ${ns.i === i ? 'on' : ''}" data-ns="try" data-v="${i}"><span style="color:${K[x.kind] || 'var(--text2)'}">●</span> ${esc((x.at || '').slice(5, 16).replace('T', ' '))}  #${esc(x.n)}  ${esc(String(x.model).split('/').pop())}  ${SAID[x.kind] || x.kind}</div>`).join('');
  return head + `<div class="ns-body"><div class="ns-col">${c1}</div><div class="ns-col">${c2}</div><div class="ns-col">${c3}</div></div>`; }
// 2026-11-26 (his, on the canvas: "where it shows the run your script. thats where they need to show the branches. each in relation to the
// previous, until the beginning"): the tree hangs from the step that builds, wired to it, not apart at the left
function gateTree(t, L, p) {
  const bt = p && (p.tasks || []).find((x) => x.step && x.step.config && /build-phase/.test(String(x.step.config.script || ''))), A = bt && L && L.pos[bt.id];
  const W = 168, H = 44, GX = 18, GY = 14, by = new Map(t.gates.map((g) => [g.name, g])), kids = new Map();
  for (const g of t.gates) if (g.blocks && by.has(g.blocks)) (kids.get(g.blocks) || kids.set(g.blocks, []).get(g.blocks)).push(g);
  const roots = [...t.order.filter((n) => by.has(n)).map((n) => by.get(n)), ...t.gates.filter((g) => !t.order.includes(g.name) && !(g.blocks && by.has(g.blocks)))];
  const col = (s) => s === 'passed' ? 'var(--ok)' : /held|failed/.test(s) ? 'var(--red, #f87171)' : s === 'blocked' ? 'var(--amber)' : 'var(--sky)';
  // 2026-11-26 — James: "the green boxes need to move" (both: dragged, and the piece being worked on in front). A box keeps where he put it
  // (per phase, in this browser), its helpers move with it, and the piece the 3b is on is drawn last, on top.
  const OFF = S.pieceOff || (S.pieceOff = (() => { try { return JSON.parse(localStorage.getItem('pieceOff:' + t.phase) || '{}'); } catch (_) { return {}; } })()); S.pieceOffPhase = t.phase;
  // 2026-11-26 — James: "those blue boxes and green boxes. need to go. nodes and gates only, context is in the gates, that i can look at. look at
  // the phases" (PC1: a step is the one box; PC5: a gate holds what its node needs). Each piece is a gate on the line from the step that builds
  // it, one after the other; a helper's gate hangs beside the gate it unblocks. A gate shows its name and state only; clicked, the Inspector shows
  // its context (status, tries, what it unblocks, the model, its last note and what was said in it).
  // 2026-11-26, then: "not gates, steps." · "i want the entire process visual". Each piece is a step (the pipeline's own step look: a box and the
  // gate after it), one after the other down from the step that builds them; a helper is a step branching right from the gate of the one it
  // unblocks. Clicked, a step or its gate shows its context in the Inspector.
  let front = '';
  const BW = 214, BH = 62, SP = 34, IN = 250, x0 = A ? A.x : 40; let out = '', y = A ? A.y + 84 + 70 : 420, G0 = bt && L && L.gpos && L.gpos[bt.id], prev = G0 ? { x: G0.x, y: G0.y } : null;   /* each node branches off the gate before it (his, 2026-11-26) */
  const PR = progOf(t.phase);
  const step = (g, x, sy, from) => { const c = col(g.status), now = g.name === t.now, sel = S.sel && S.sel.t === 'piece' && S.sel.id === g.name; const o = OFF[g.name]; if (o) { x += o.dx; sy += o.dy; }
    // 2026-11-29 — its progress on the box: the helpers met of its helpers, a bar, and why it is not met in the hover
    const nd = needOf(PR, g.name), hs = (nd && !nd.helper && nd.need.helpers) || [], hm = hs.filter((h) => h.met).length, frac = g.status === 'passed' ? 1 : hs.length ? hm / hs.length : 0;
    const why = nd && !nd.helper && nd.need.why ? '\n' + nd.need.why.kind + ': ' + nd.need.why.what + (nd.need.why.holds || []).map((h) => '\n⚠ ' + h).join('') : '';
    const gx = x + BW + 22, gy = sy + BH / 2;
    if (from) out += `<path class="wire ${g.status === 'passed' ? 'done' : ''}" d="${from.side ? `M${from.x + 9},${from.y} H${x - 18} Q${x - 8},${from.y} ${x - 8},${from.y + 10} V${gy - 8} Q${x - 8},${gy} ${x},${gy}` : `M${from.x},${from.y + 9} V${sy - 16} H${x + BW / 2} V${sy}`}"/>`;
    const mk = `<g class="piece ${sel ? 'sel' : ''}" data-piece="${esc(g.name)}" style="cursor:pointer"><title>${esc(g.name)} · ${esc(g.status)} · ${g.tries} tries${hs.length ? ' · ' + hm + ' of ' + hs.length + ' helpers met' : ''}${esc(why)}\nclick: its progress, context, ledger and tries</title>`
      + `<rect x="${x}" y="${sy}" width="${BW}" height="${BH}" rx="9" fill="var(--bg2)" stroke="${now || sel ? 'var(--bright)' : 'var(--edge)'}" stroke-width="${now || sel ? 1.8 : 1}"${now ? ' stroke-dasharray="5 3"' : ''}/>`
      + `<rect x="${x}" y="${sy + 9}" width="3" height="${BH - 18}" rx="1.5" fill="${c}"/>`
      + `<text x="${x + 14}" y="${sy + 17}" fill="var(--text2)" font-size="9.5" font-family="var(--mono)" letter-spacing=".08em">NODE · EMERGE${g.blocks ? ' · HELPER' : ''}</text>`
      + `<text x="${x + 14}" y="${sy + 35}" fill="var(--bright)" font-size="12.5" font-family="var(--mono)">${esc(g.name.length > 26 ? g.name.slice(0, 25) + '…' : g.name)}</text>`
      + `<text x="${x + 14}" y="${sy + 52}" fill="${c}" font-size="10.5" font-family="var(--mono)">${esc(now ? 'building' : g.status)} · ${g.tries} tries${hs.length ? ' · ' + hm + '/' + hs.length + ' met' : ''}</text>`
      + `<rect x="${x + 14}" y="${sy + BH - 5}" width="${BW - 28}" height="2.5" rx="1.2" fill="var(--edge)"/><rect x="${x + 14}" y="${sy + BH - 5}" width="${Math.round((BW - 28) * frac)}" height="2.5" rx="1.2" fill="var(--ok)"/>`
      + `<path d="M${x + BW},${gy} H${gx - 9}" class="wire ${g.status === 'passed' ? 'done' : ''}"/>`
      + `<rect x="${gx - 7}" y="${gy - 7}" width="14" height="14" rx="2" transform="rotate(45 ${gx} ${gy})" fill="color-mix(in srgb, ${c} 22%, var(--bg2))" stroke="${c}" stroke-width="1.3"/></g>`;
    if (now) front += mk; else out += mk;
    let end = sy + BH; for (const k of kids.get(g.name) || []) { end = step(k, x + IN, end + SP - (end === sy + BH ? BH + SP : 0), { x: gx, y: gy, side: true }) - 0; }
    end = Math.max(end, sy + BH);
    if (S.triesOpen === g.name) end = triesTree(triesFor(t.phase, g.name, g.tries), x, sy + BH, end, g.name);
    return end; };
  // 2026-11-29 — PC26: a clicked piece grows its tries as nodes beneath it, a branch per model; each try a node coloured by its verdict (amber
  // a wrong answer, red did not compile, violet refused by the gate, green passed), a refused one a branch that ends; clicked, its context
  const triesTree = (d, x, top, below, name) => {
    const y0 = below + 30;
    if (!d) { out += `<path class="wire" d="M${x + 16},${top} V${y0 - 4}"/><text x="${x + 26}" y="${y0}" fill="var(--text2)" font-size="10.5" font-family="var(--mono)">reading its tries…</text>`; return y0 + 14; }
    const models = Object.keys(d.models || {}), LH = 58, NG = 24, R = 8, K = { contract: 'var(--amber)', compile: 'var(--red, #f87171)', gate: 'var(--violet, #a78bfa)', passed: 'var(--ok)' };
    const said = { contract: 'a wrong answer', compile: 'did not compile', gate: 'refused by the gate', passed: 'passed' };
    // 2026-11-29: a branch wraps every 25 tries into another row (151 in one line could not be zoomed into)
    const PER = 25, RH = 30; let ly0 = y0;
    models.forEach((m) => { const ly = ly0, lx = x + 40, ts = d.tries.map((tr, i) => ({ tr, i })).filter((o) => o.tr.model === m), rows = Math.max(1, Math.ceil(ts.length / PER));
      ly0 += LH + (rows - 1) * RH;
      out += `<path class="wire" d="M${x + 16},${top} V${ly - 8} Q${x + 16},${ly} ${x + 24},${ly} H${lx + 4 + Math.min(ts.length, PER) * NG}"/>`;
      out += `<text x="${lx}" y="${ly - 14}" fill="var(--text2)" font-size="9.5" font-family="var(--mono)" letter-spacing=".08em">${esc(String(m).split('/').pop().toUpperCase())} · ${ts.length} TRIES</text>`;
      ts.forEach((o, jj) => { const j = jj % PER, ly = ly0 - LH - (rows - 1) * RH + Math.floor(jj / PER) * RH, cx = lx + 14 + j * NG, c = K[o.tr.kind] || 'var(--text2)', sel = S.sel && S.sel.t === 'try' && S.sel.id === name + '#' + o.i;
        if (o.tr.kind !== 'passed') out += `<path d="M${cx},${ly + R} V${ly + R + 10} M${cx - 3.5},${ly + R + 10} H${cx + 3.5}" stroke="${c}" stroke-width="1.3" fill="none" opacity=".75"/>`;
        out += `<g class="trynode" data-try="${esc(name)}#${o.i}" style="cursor:pointer"><title>try ${esc(o.tr.n)} · ${esc(m)} · ${said[o.tr.kind] || o.tr.kind}&#10;click for what it wrote and what it was told</title>`
          + `<circle cx="${cx}" cy="${ly}" r="${sel ? R + 2 : R}" fill="color-mix(in srgb, ${c} 28%, var(--bg2))" stroke="${sel ? 'var(--bright)' : c}" stroke-width="${sel ? 2 : 1.3}"/>`
          + `<text x="${cx}" y="${ly + 3}" text-anchor="middle" fill="var(--bright)" font-size="7.5" font-family="var(--mono)" style="pointer-events:none">${esc(o.tr.n)}</text></g>`; }); });
    const yb = ly0 - 18;
    if ((d.struggles || []).length) out += `<text x="${x + 40}" y="${yb}" fill="var(--red, #f87171)" font-size="10" font-family="var(--mono)">struggles with: ${esc(d.struggles.join('  ·  '))}</text>`;
    return yb + 10; };
  for (const g of roots) { const end = step(g, x0, y, prev); prev = { x: x0 + BW + 22, y: y + BH / 2 }; y = end + SP; }
  S.treeEnd = { x: x0, y, from: prev };   /* PC31: the end state hangs after the last node */
  const passed = t.gates.filter((g) => g.status === 'passed').length;
  return `<text x="${x0}" y="${(A ? A.y + 84 : 400) + 40}" fill="var(--text2)" font-size="11" font-family="var(--mono)">${esc(t.phase || '')} · ${passed} of ${t.gates.length} nodes passed</text>${out}${front}`;
}
// PC26 (his, 2026-11-25: "Anything starts as the first step. Then everything branches from that one"): the steps a run grew (each naming
// the step it grew from) are drawn as steps of the pipeline, wired to that step, so the canvas shows the run as it really went
// seeking: a node grown after the moment is not there yet
// 2026-12-06 — the canvas made .eg aware (emerge.adaptive.spec AD15e, PC26). James: "it has lineage already but yes/ like the open canvas feature.
// yes make it eg aware" · "the canvas is to remove as much need for code as possible". Open → a build's lineage: the node screen lists every
// lineage Emerge's compiler wrote (newest first) and shows the one chosen as Emerge drew it (/api/cos/view/eg/view, lineage_view.eg): each module
// placed by its cause, its uses, a refusal at the exact point of failure; click a module to walk its record. Nothing is drawn here.
async function openEgLineage(rel) { S.nodeScreen = null; S.stepScreen = null; let el = $('nodescreen'); if (!el) { el = document.createElement('div'); el.id = 'nodescreen'; document.body.appendChild(el); }
  el.onclick = (e) => { const x = e.target.closest('[data-ns]'); if (!x) return; e.preventDefault(); if (x.dataset.ns === 'close') closeNode(); else if (x.dataset.ns === 'eg') openEgLineage(x.dataset.v); };
  if (!el.className) { el.innerHTML = '<div class="ns-head"><div><div class="ns-k">Emerge · a build\'s lineage</div><div class="ns-name">Reading…</div></div><button class="ns-x" data-ns="close">× Close (Esc)</button></div>'; el.className = 'open'; }
  let ls = [], said = ''; try { ls = ((await (await fetch('/api/cos/view/eg/lineages')).json()).lineages) || []; } catch (e) { said = e.message; }
  if (said) { el.querySelector('.ns-name').textContent = 'COS did not answer: ' + said; return; }
  const cur = rel || (ls[0] && ls[0].path) || null, name = (p) => String(p).split('/').pop().replace(/\.lineage$/, '');
  el.innerHTML = `<div class="ns-head"><div><div class="ns-k">Emerge · a build's lineage · what holds it together</div><div class="ns-name">${cur ? esc(name(cur)) : 'no build has written a lineage yet'}</div></div><button class="ns-x" data-ns="close">× Close (Esc)</button></div>`
    + `<div class="ns-body" style="grid-template-columns:280px 1fr"><div class="ns-col"><h4>Builds (newest first)</h4>`
    + (ls.length ? ls.map((x) => `<div class="ns-h" data-ns="eg" data-v="${esc(x.path)}" title="${esc(x.path)}" style="cursor:pointer;${x.path === cur ? 'color:var(--sky)' : ''}">${esc(name(x.path))}<div class="ns-k" style="text-transform:none;letter-spacing:0">${esc(x.path.split('/').slice(0, -1).join('/'))} · ${esc(ago(x.at))}</div></div>`).join('') : '<div class="dk-empty">None found under emerge/.</div>')
    + `</div><div class="ns-col" style="padding:0">${cur ? `<iframe title="Lineage" src="/api/cos/view/eg/view?path=${encodeURIComponent(cur)}" style="border:0;width:100%;height:100%;background:var(--bg)"></iframe>` : ''}</div></div>`;
  el.className = 'open'; }
// 2026-12-06 — Copilot's builds on this canvas. James: "okay now with copilot it uses the canvas thats in the canvas tan in idearium for the canvas and
// visual element" · "no dont couple" · "actually cos is fine since it is up constantly". Read only: the node screen lists Copilot's runs (newest
// first, through /api/cos/view/copilot/builds, which asks Copilot's own /build) and draws the chosen one: each step coloured by how it went, the
// question it waits on (answered in Copilot's chat, not here), and the parts it picked from genesis with their wires. Nothing here starts or
// steers a build. It reads again every 4 s while it is open on that run.
const CB_C = { passed: 'var(--ok)', running: 'var(--sky)', asking: 'var(--amber)', held: 'var(--amber)', failed: 'var(--coral)', refused: 'var(--coral)' };
function cbParts(st) { const o = (st && st.out) || {}, names = o.names || o.picks || [], wires = o.wires || [];
  if (!names.length) return ''; const w = 150, gap = 40, W = names.length * (w + gap) + gap, at = (n) => gap + names.indexOf(n) * (w + gap) + w / 2;
  const arcs = wires.filter((x) => names.includes(x.from) && names.includes(x.to)).map((x) => { const a = at(x.from), b = at(x.to), h = 30 + Math.abs(b - a) / 6;
    return `<path d="M${a} 70 C${a} ${70 - h} ${b} ${70 - h} ${b} 70" fill="none" stroke="var(--violet)" stroke-width="1.4" marker-end="url(#cbA)"><title>${esc(x.from)} → ${esc(x.to)}</title></path>`; }).join('');
  const boxes = names.map((n) => `<rect x="${at(n) - w / 2}" y="70" width="${w}" height="34" rx="6" fill="var(--bg2)" stroke="var(--edge)"/><text x="${at(n)}" y="92" text-anchor="middle" fill="var(--bright)" font-size="12" font-family="var(--mono)">${esc(n)}</text>`).join('');
  return `<h4 style="margin:18px 0 6px">Parts it picked from genesis${wires.length ? ' and how they are wired' : ''}</h4><svg viewBox="0 0 ${W} 120" style="width:100%;max-width:${W}px;height:auto"><defs><marker id="cbA" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z" fill="var(--violet)"/></marker></defs>${arcs}${boxes}</svg>`; }
async function openCopilotBuild(name) { S.nodeScreen = null; S.stepScreen = null; let el = $('nodescreen'); if (!el) { el = document.createElement('div'); el.id = 'nodescreen'; document.body.appendChild(el); }
  el.onclick = (e) => { const x = e.target.closest('[data-ns]'); if (!x) return; e.preventDefault(); if (x.dataset.ns === 'close') { el.dataset.cb = ''; closeNode(); } else if (x.dataset.ns === 'cb') openCopilotBuild(x.dataset.v); };
  if (el.className !== 'open' || !el.dataset.cb) { el.innerHTML = '<div class="ns-head"><div><div class="ns-k">Copilot · a build</div><div class="ns-name">Reading…</div></div><button class="ns-x" data-ns="close">× Close (Esc)</button></div>'; el.className = 'open'; }
  let ls = [], b = null, said = '';
  try { const r = await (await fetch('/api/cos/view/copilot/builds')).json(); if (r.ok === false) said = r.error; ls = r.runs || []; } catch (e) { said = e.message; }
  const cur = name || (ls[0] && ls[0].name) || null;
  if (!said && cur) { try { b = await (await fetch('/api/cos/view/copilot/build?name=' + encodeURIComponent(cur))).json(); if (b && b.ok === false) { said = b.error; b = null; } } catch (e) { said = e.message; } }
  el.dataset.cb = cur || '';
  const steps = (b && b.steps) || [], comp = steps.find((s) => s.id === 'compartment'), ask = b && b.ask;
  el.innerHTML = `<div class="ns-head"><div><div class="ns-k">Copilot · a build, as it goes (read only)</div><div class="ns-name">${b ? esc(b.words || cur) : esc(said || 'Copilot has no builds yet')}</div></div><button class="ns-x" data-ns="close">× Close (Esc)</button></div>`
    + `<div class="ns-body" style="grid-template-columns:240px 1fr"><div class="ns-col"><h4>Builds (newest first)</h4>`
    + (ls.length ? ls.map((x) => `<div class="ns-h" data-ns="cb" data-v="${esc(x.name)}" style="cursor:pointer;${x.name === cur ? 'color:var(--sky)' : ''}">${esc(x.name)}<div class="ns-k" style="text-transform:none;letter-spacing:0">${esc(ago(x.at))}</div></div>`).join('') : `<div class="dk-empty">${said ? esc(said) : 'None yet. Ask Copilot to build something in its chat.'}</div>`)
    + `</div><div class="ns-col" style="overflow:auto">`
    + (b ? `<div class="ns-k" style="text-transform:none;letter-spacing:0;margin-bottom:10px">${esc(b.state || '')}${b.idea && b.idea.uuid ? ' · in Idearium as ' + esc(b.idea.uuid) : ''}${b.approved && b.approved.yes ? ' · you said “' + esc(b.approved.said || 'yes') + '”' : ''}</div>`
      + (ask ? `<div style="border:1px solid var(--amber);border-radius:6px;padding:8px 10px;margin-bottom:12px"><div class="ns-k" style="color:var(--amber)">Waiting on you, in Copilot's chat</div>${esc(ask.question || '')}${(ask.choices || []).length ? '<div class="ns-k" style="text-transform:none;letter-spacing:0">' + ask.choices.map(esc).join(' · ') + '</div>' : ''}</div>` : '')
      + `<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:stretch">` + steps.map((s, i) => `${i ? '<span style="align-self:center;color:var(--text3)">→</span>' : ''}<div title="${esc(s.why || '')}" style="border:1px solid ${CB_C[s.status] || 'var(--edge)'};border-left-width:4px;border-radius:6px;padding:6px 10px;min-width:130px;background:var(--bg2)"><div class="ns-k" style="color:${CB_C[s.status] || 'var(--text2)'}">${esc(s.id)} · ${esc(s.status || '')}</div><div style="font-size:12px">${esc(s.label || '')}</div>${s.status === 'running' && s.doing ? `<div class="ns-k" style="text-transform:none;letter-spacing:0;color:var(--sky);max-width:320px">${s.doing.state === 'asking' ? 'asking ' + esc(s.doing.model) + ', ask ' + esc(s.doing.n) + ': ' + esc(s.doing.asked) : 'ask ' + esc(s.doing.n) + ' answered: ' + esc(s.doing.said || s.doing.why || '(nothing came back)')}</div>` : ''}${s.why ? `<div class="ns-k" style="text-transform:none;letter-spacing:0;color:var(--coral)">${esc(s.why)}</div>` : ''}</div>`).join('') + `</div>`
      + cbParts(comp)
      + (((steps.find((s) => s.id === 'toolkit') || {}).out || {}).outcomes || []).slice(0, 6).map((o, i) => `${i ? '' : '<h4 style="margin:18px 0 6px">What could go wrong (the toolkit)</h4>'}<div style="font-size:12px;margin:3px 0;color:var(--text2)">· ${esc(o)}</div>`).join('')
      : '') + `</div></div>`;
  el.className = 'open';
  if (cur) setTimeout(() => { const e2 = $('nodescreen'); if (e2 && e2.className === 'open' && e2.dataset.cb === cur && !S.nodeScreen && !S.stepScreen) openCopilotBuild(cur); }, 4000); }
