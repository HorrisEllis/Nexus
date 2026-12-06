'use strict';
// cos/ui/automation/pages/canvas-draw.js — cut from cos/ui/automation/index.html at its seam, 2026-12-04 (PC42). James: "can you decompose the ui into pages?"
function withGrown(p) { const q = withGrown0(p); if (S.seek == null || !q || q === p) return q; const r = last(p.id); const fr = r && FULL[r.id] && FULL[r.id].run; return { ...q, tasks: q.tasks.filter((t) => (p.tasks || []).some((o) => o.id === t.id) || (((fr && fr.tasks[t.id] && fr.tasks[t.id].events) || [])[0] || { at: 0 }).at <= S.seek) }; }
function withGrown0(p) { if (p && p.noGrow) return p; const r = p && last(p.id); if (!r || !r.tasks) return p; const have = new Set((p.tasks || []).map((t) => t.id)), add = [];
  for (const [id, x] of Object.entries(r.tasks)) if (!have.has(id) && x.grownFrom) add.push({ id, label: x.label || id, depends_on: Array.isArray(x.dependsOn) && x.dependsOn.length ? x.dependsOn : [x.grownFrom] /* each on the one it builds on */, step: { type: 'script', config: {} }, grown: true, why: x.why || null });
  return add.length ? { ...p, tasks: [...p.tasks, ...add] } : p; }
// 2026-11-26 — James: "okay, the overlap. each node, has a zoom in to show the branches." Two layers: the pipeline (its steps, the request
// first, the end state last) and, opened from a step by double-click, that step's own layer: the request, the step, its nodes, its end. Esc or
// "back" returns. The step that builds says what is inside it.
function canvasOf(p, grows) {
  if (S.inside && grows) { const bt = (withGrown(p).tasks || []).find((t) => t.id === S.inside); if (bt) { const p1 = { ...p, tasks: [{ ...bt, depends_on: [] }], noGrow: true }, L1 = layout(p1);
      return svgOf(p1, gateTree(grows, L1, p1)).replace('<g id="vp">', '<g id="vp"><text class="cv-back" x="40" y="22" style="cursor:pointer;fill:var(--sky)" font-size="12" font-family="var(--mono)">◂ back to the pipeline · inside “' + esc(bt.label || bt.id) + '”</text>'); }
    S.inside = null; }
  const pg = withGrown(p), L = layout(pg), bt = grows && (pg.tasks || []).find((t) => t.step && t.step.config && /build-phase/.test(String(t.step.config.script || ''))), a = bt && L.pos[bt.id];
  const passed = grows ? grows.gates.filter((g) => g.status === 'passed').length : 0;
  const badge = a ? '<text class="cv-open" data-open="' + esc(bt.id) + '" x="' + a.x + '" y="' + (a.y + H + 18) + '" style="cursor:pointer;fill:var(--sky)" font-size="11" font-family="var(--mono)">▸ ' + passed + ' of ' + grows.gates.length + ' nodes inside · double-click to open</text>' : '';
  return svgOf(p, badge); }
function svgOf(p, under = '') {   // under: drawn in the same view (pan and zoom), e.g. the build's tree under its step
  p = withGrown(p);
  const r = last(p.id), base = (S.base[p.id] && S.base[p.id].steps) || {}, { pos, gpos, mode } = layout(p); let wires = '', gates = '', nodes = '';
  for (const t of p.tasks) for (const d of (t.depends_on || [])) { const a = pos[d], b = pos[t.id], g = gpos[d]; if (!a || !b) continue;
    // wires leave from the step's own gate (the engine checks a step's output after it runs: cos/automation/pipeline.js gateOpen(gate, output))
    const sa = st(r, d), sb = st(r, t.id); let path;
    if (mode === 'branching') { const x1 = g.x + 12, y1 = g.y, x2 = b.x, y2 = b.y + H / 2, mx = (x1 + x2) / 2;
      path = x2 <= x1 ? `M${x1},${y1} h4 q8,0 8,8 V${a.y + H + 50} q0,8 -8,8 H${x2 - 28} q-8,0 -8,8 V${y2 - 8} q0,8 8,8 H${x2 - 2}` : `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2 - 2},${y2}`; }
    else { const e = edgeOf(b, g.x, g.y), qx = (g.x + e.x) / 2 + (e.y - g.y) * .12, qy = (g.y + e.y) / 2 - (e.x - g.x) * .12; path = `M${g.x},${g.y} Q${qx},${qy} ${e.x},${e.y}`; }
    wires += `<path class="wire ${sb === 'running' ? 'live' : /done|complete|passed/.test(sa) ? 'done' : ''}" d="${path}"/>`; }
  // each step's gate: open → the steps that follow; closed → its onFail (stop · continue · hold), the second path; retries ↻ n
  for (const t of p.tasks) { const a = pos[t.id]; if (!a) continue;
    const s = st(r, t.id), gx = gpos[t.id].x, gy = gpos[t.id].y, gt = gtext(t.gate), sel = S.sel && S.sel.t === 'gate' && S.sel.id === t.id, passed = /done|complete|passed/.test(s);
    const of = t.onFail || 'stop', bc = of === 'hold' ? 'var(--violet)' : of === 'continue' ? 'var(--amber)' : 'var(--coral)', took = s === 'failed', bt = 'closed → ' + (of === 'hold' ? 'hold' : of), bw = bt.length * 5.6 + 14;
    const e0 = edgeOf(a, gx, gy); wires += `<path class="wire ${passed ? 'done' : ''}" d="${mode === 'branching' ? `M${a.x + W},${gy} H${gx - 10}` : `M${e0.x},${e0.y} L${gx},${gy}`}"/>`;
    gates += `<g class="gate ${took ? 'bad' : passed ? 'ok' : ''} ${sel ? 'sel' : ''}" data-gate="${esc(t.id)}"><title>Gate after “${esc(t.label)}”\nopen when ${esc(gt)}\nclosed: ${esc(of)}${t.retries ? ', after ' + t.retries + ' retries' : ''}</title>
      <path d="M${gx},${gy + 10} v18" fill="none" stroke="${bc}" stroke-width="1.2" stroke-dasharray="${took ? '0' : '3 3'}" opacity="${took ? 1 : .55}"/>
      <rect x="${gx - bw / 2}" y="${gy + 28}" width="${bw}" height="15" rx="7.5" fill="var(--bg1)" stroke="${bc}" stroke-width="1" opacity="${took ? 1 : .7}"/><text x="${gx}" y="${gy + 38.5}" text-anchor="middle" style="fill:${bc}">${esc(bt)}</text>
      <rect x="${gx - 7}" y="${gy - 7}" width="14" height="14" rx="2" transform="rotate(45 ${gx} ${gy})"/><text x="${gx}" y="${gy - 13}" text-anchor="middle">${esc(gt.length > 16 ? gt.slice(0, 15) + '…' : gt)}</text>
      ${t.retries ? `<text x="${gx + 11}" y="${gy - 6}" style="fill:var(--sky)">↻${t.retries}</text>` : ''}${t.when ? `<text x="${a.x}" y="${a.y - 6}" style="fill:var(--amber)">only when ${esc(String(typeof t.when === 'string' ? t.when : JSON.stringify(t.when)).slice(0, 30))}</text>` : ''}</g>`; }
  for (const t of p.tasks) { const { x, y } = pos[t.id], s = st(r, t.id), tr = r && r.tasks[t.id], b = base[t.id], c = col(s), ms = tr && tr.ms != null ? tr.ms : null;
    const pct = b && b.mean_ms > 0 && ms != null ? Math.min(100, Math.round(ms / (b.mean_ms + 2 * (b.sigma_ms || 0)) * 100)) : null, sel = S.sel && S.sel.t === 'step' && S.sel.id === t.id;
    nodes += `<g class="node ${s} ${sel ? 'sel' : ''}" data-step="${esc(t.id)}" transform="translate(${x},${y})" style="cursor:pointer"><title>${esc(t.label)}\n${esc(describe(t))}${kind(t) === 'pipeline' ? '\nDouble-click to open it' : ''}</title>
      <rect class="box" width="${W}" height="${H}" rx="9"/><rect class="stripe" width="3" height="${H - 18}" y="9" rx="1.5" fill="${c}"/>
      <text class="ty" x="14" y="18">${catOf(kind(t)) ? esc(catOf(kind(t)).icon + ' ' + catOf(kind(t)).label.toUpperCase()) : esc(kind(t).toUpperCase())}${t.method ? ' · ' + esc(String(t.method).toUpperCase()) : ''}</text><circle class="dotc" cx="${W - 14}" cy="15" r="4" fill="${c}"/>
      <text class="lb" x="14" y="37">${esc(t.label.length > 27 ? t.label.slice(0, 26) + '…' : t.label)}</text><text class="ds" x="14" y="54">${esc((d => d.length > 38 ? d.slice(0, 37) + '…' : d)(describe(t) || ''))}</text><text class="sb" x="14" y="72">${esc(s)}${ms != null ? ' · ' + dur(ms) : ''}${b && b.n ? ' · usual ' + dur(b.mean_ms) : ''}</text>
      ${pct != null ? `<rect x="14" y="${H - 7}" width="${W - 28}" height="2" rx="1" fill="var(--edge)"/><rect x="14" y="${H - 7}" width="${(W - 28) * pct / 100}" height="2" rx="1" fill="${pct >= 100 ? 'var(--coral)' : 'var(--sky)'}"/>` : ''}</g>`; }
  // PC31 (his, 2026-11-26: "the raid compartment created with the request, needs to be the beginning of each pipeline. where it originates
  // from, and the end state need to be shown on each" · "the first step is the worksurface for the request, the one raid creates. like
  // everything is a node. wouldn't it branch off at the gate?"): the request is the first node, the end state the last; each branches at a gate
  let ends = '';
  const ids = p.tasks.map((t) => t.id).filter((id) => pos[id]);
  if (ids.length) {
    const card = (x, y, ty, lb, sb, c, id, tip) => { const sel = S.sel && S.sel.t === 'piece' && S.sel.id === id, gx = x + W + 22, gy = y + H / 2;
      return `<g class="piece ${sel ? 'sel' : ''}" data-piece="${id}" style="cursor:pointer"><title>${esc(tip)}</title><rect x="${x}" y="${y}" width="${W}" height="${H}" rx="9" fill="var(--bg2)" stroke="${sel ? 'var(--bright)' : c}" stroke-width="1.4"/>`
        + `<rect x="${x}" y="${y + 9}" width="3" height="${H - 18}" rx="1.5" fill="${c}"/><text x="${x + 14}" y="${y + 18}" fill="var(--text2)" font-size="9.5" font-family="var(--mono)" letter-spacing=".08em">${ty}</text>`
        + `<text x="${x + 14}" y="${y + 38}" fill="var(--bright)" font-size="12.5" font-family="var(--mono)">${esc(cap(lb.length > 27 ? lb.slice(0, 26) + '…' : lb))}</text><text x="${x + 14}" y="${y + 58}" fill="var(--text2)" font-size="10.5" font-family="var(--mono)">${esc(cap(sb.length > 36 ? sb.slice(0, 35) + '…' : sb))}</text>`
        + `<path d="M${x + W},${gy} H${gx - 9}" class="wire"/><rect x="${gx - 7}" y="${gy - 7}" width="14" height="14" rx="2" transform="rotate(45 ${gx} ${gy})" fill="var(--bg2)" stroke="${c}" stroke-width="1.3"/></g>`; };
    const roots = p.tasks.filter((t) => pos[t.id] && !(t.depends_on || []).some((d) => pos[d]));
    const minX = Math.min(...ids.map((id) => pos[id].x)), y0 = Math.min(...roots.map((t) => pos[t.id].y));
    const vars = r && r.vars ? Object.entries(r.vars).filter(([, v]) => v !== '' && v != null).map(([k, v]) => `${k} ${v}`).join(' · ') : '';
    const ox = minX - W - 90, ogx = ox + W + 22, ogy = y0 + H / 2;
    ends += card(ox, y0, 'REQUEST · RAID', vars || p.name || 'the request', r ? `${r.by || 'asked'} · ${new Date(r.startedAt || Date.now()).toLocaleTimeString()}` : 'not run yet', 'var(--violet, #a78bfa)', '__origin', 'Where this run comes from: the request RAID let through. Click for it.');
    for (const t of roots) { const b = pos[t.id]; wires += `<path class="wire" d="M${ogx + 9},${ogy} C${ogx + 50},${ogy} ${b.x - 50},${b.y + H / 2} ${b.x - 2},${b.y + H / 2}"/>`; }
    const met = r && /done|complete|passed|recovered/.test(r.status || ''), ec = met ? 'var(--ok)' : r && /failed|error|interrupted/.test(r.status || '') ? 'var(--coral)' : 'var(--sky)';
    let ex, ey, from = null;
    if (under && S.treeEnd) { ex = S.treeEnd.x; ey = S.treeEnd.y; from = S.treeEnd.from; if (from) wires += `<path class="wire ${met ? 'done' : ''}" d="M${from.x},${from.y + 9} V${ey - 16} H${ex + W / 2} V${ey}"/>`; }
    else { const leaves = p.tasks.filter((t) => pos[t.id] && !p.tasks.some((u) => (u.depends_on || []).includes(t.id))); ex = Math.max(...ids.map((id) => pos[id].x)) + W + 90; ey = pos[leaves[0] ? leaves[0].id : ids[0]].y;
      for (const t of leaves) { const g = gpos[t.id]; wires += `<path class="wire ${met ? 'done' : ''}" d="M${g.x + 9},${g.y} C${g.x + 50},${g.y} ${ex - 50},${ey + H / 2} ${ex - 2},${ey + H / 2}"/>`; } }
    const epr = under && S.D && S.D.build ? progOf(S.D.build.phase) : null;   /* 2026-11-29: what it needs, met of needed (PC7) */
    ends += card(ex, ey, 'END STATE · CONTRACT', met || (epr && epr.end === 'met') ? 'met' : (r ? 'not met yet' : 'not run yet'), epr ? `${epr.have} of ${epr.need} needs met · run ${r ? r.status || '—' : '—'}` : r ? `run ${r.status || '—'}` : '', ec, '__end', 'The end state: what this run must reach, and whether it has. Click for its checklist.');
  }
  return `<g id="vp">${wires}${under}${gates}${nodes}${ends}</g>`;
}
function fit() { const p = withGrown(pipe()), w = document.querySelector('.canvas-wrap'); if (!p || !w) return; const r = w.getBoundingClientRect();
  // what is drawn (the request, the steps, a layer's nodes, the end state), measured; the layout's size when nothing is drawn yet
  let b = null; try { const v = $('vp'); if (v) { b = v.getBBox(); if (!b.width || !b.height) b = null; } } catch (_) {}
  if (!b) { const L = layout(p); b = { x: 0, y: 0, width: L.w, height: L.h }; }
  const k = Math.max(.15, Math.min(1.2, (r.width - 40) / b.width, (r.height - 30) / b.height)); S.vp = { k, x: (r.width - b.width * k) / 2 - b.x * k, y: Math.max(10, (r.height - b.height * k) / 2) - b.y * k }; applyVp(); }
function zoom(f, cx, cy) { const s = document.querySelector('svg.cv'); if (!s || !S.vp) return; const r = s.getBoundingClientRect(); cx = cx == null ? r.width / 2 : cx; cy = cy == null ? r.height / 2 : cy; const k = Math.min(2.5, Math.max(.2, S.vp.k * f)); S.vp.x = cx - (cx - S.vp.x) * k / S.vp.k; S.vp.y = cy - (cy - S.vp.y) * k / S.vp.k; S.vp.k = k; applyVp(); }
// 2026-11-29 — James: "when it says how ever many tries. should be able to zoom in and show the tries in the canvas". The node's tries grow on
// the canvas and the view zooms to them (to the node and its branches, once they are drawn)
function zoomToTries(name) { S.triesOpen = name; S.sig = ''; work(); let n = 0;
  const go = () => { const w = document.querySelector('.canvas-wrap'), ts = [...document.querySelectorAll('svg.cv .trynode')], pc = document.querySelector(`svg.cv .piece[data-piece="${CSS.escape(name)}"]`);
    if ((!ts.length || !w) && n++ < 40) return setTimeout(go, 500); if (!w) return;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; for (const e of ts.concat(pc ? [pc] : [])) { const b = e.getBBox(); x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x + b.width); y1 = Math.max(y1, b.y + b.height); }
    if (!isFinite(x0)) return; const r = w.getBoundingClientRect(), bw = x1 - x0 + 60, bh = y1 - y0 + 60, k = Math.max(.25, Math.min(1.6, (r.width - 40) / bw, (r.height - 30) / bh));
    S.vp = { k, x: (r.width - bw * k) / 2 - (x0 - 30) * k, y: Math.max(10, (r.height - bh * k) / 2) - (y0 - 30) * k }; applyVp(); };
  setTimeout(go, 60); }
function applyVp() { const v = $('vp'); if (v && S.vp) v.setAttribute('transform', `translate(${S.vp.x},${S.vp.y}) scale(${S.vp.k})`); }
function select(t, id) { S.sel = id ? { t, id } : null; S.sig = ''; work(); dock(); }
// 2026-11-29 — James: "fix the double click now". A click selects, and selecting redraws the canvas, so the second click of a double-click
// lands on a new element and the browser never fires dblclick. The double-click is counted here instead: the same thing clicked twice in 400 ms.
// a step expanded (double-click, or right-click › Expand): its own layer; when its run has written nothing to show yet, said, not silent
function expandStep(id) { if (S.inside === id) return; S.inside = id; S.sig = ''; work(); setTimeout(fit, 60);
  if (!growsFrom(pipe())) toast('Nothing to expand yet: this run has not written any pieces. It fills in as the build goes.'); }
function tapTwice(key) { const now = Date.now(), h = S.lastTap; S.lastTap = { key, t: now }; if (h && h.key === key && now - h.t < 400) { S.lastTap = null; return true; } return false; }
function bindCanvas() {
  const s = document.querySelector('svg.cv'); if (!s) return; let drag = null;
  let pd = null;   // a piece box being dragged (gateTree)
  s.addEventListener('mousedown', (e) => { const pc = !e.button && e.target.closest('.piece'); if (!pc) return; e.stopPropagation(); const n = pc.dataset.piece, o = (S.pieceOff || {})[n] || { dx: 0, dy: 0 }; pd = { n, el: pc, x: e.clientX, y: e.clientY, dx: o.dx, dy: o.dy }; pc.style.cursor = 'grabbing'; }, true);
  addEventListener('mousemove', (e) => { if (!pd) return; const k = (S.vp && S.vp.k) || 1; pd.mx = (e.clientX - pd.x) / k; pd.my = (e.clientY - pd.y) / k; pd.el.setAttribute('transform', `translate(${pd.mx},${pd.my})`); });
  addEventListener('mouseup', () => { if (!pd) return; const d = pd; pd = null; if (d.mx == null || Math.abs(d.mx) + Math.abs(d.my) < 4) { d.el.removeAttribute('transform'); select('piece', d.n); if (d.n === '__origin' || d.n === '__end') openContract(d.n); else { clearTimeout(S.clickWait); if (tapTwice('piece:' + d.n)) zoomToTries(d.n); else S.clickWait = setTimeout(() => openNode(d.n), 400); } /* waits 260 ms so a double-click zooms in instead (his, 2026-11-29: "give me the double cick!") *//* 2026-11-29: a node opens its own screen */ return; }   /* a click on a piece's gate: its context */ (S.pieceOff || (S.pieceOff = {}))[d.n] = { dx: d.dx + d.mx, dy: d.dy + d.my }; try { localStorage.setItem('pieceOff:' + S.pieceOffPhase, JSON.stringify(S.pieceOff)); } catch (_) {} S.sig = ''; work(); });
  s.onmousedown = (e) => { if (e.button || e.target.closest('.node,.gate,.piece,.trynode')) return; drag = { x: e.clientX, y: e.clientY, vx: S.vp.x, vy: S.vp.y }; s.classList.add('drag'); };
  onmousemove = (e) => { if (!drag) return; S.vp.x = drag.vx + e.clientX - drag.x; S.vp.y = drag.vy + e.clientY - drag.y; applyVp(); };
  onmouseup = () => { drag = null; s.classList.remove('drag'); };
  s.onwheel = (e) => { e.preventDefault(); const r = s.getBoundingClientRect(); zoom(e.deltaY < 0 ? 1.1 : 1 / 1.1, e.clientX - r.left, e.clientY - r.top); };
  s.onclick = (e) => { { const nd = e.target.closest('.node'); if (nd && nd.dataset.step && tapTwice('node:' + nd.dataset.step)) return s.ondblclick(e); }   /* a step clicked twice: its own layer */
    if (e.target.closest('.cv-back')) { S.inside = null; S.phasePick = null; S.sig = ''; work(); setTimeout(fit, 60); return; } const op = e.target.closest('.cv-open'); if (op) { S.inside = op.dataset.open; S.sig = ''; work(); setTimeout(fit, 60); return; }
    const n = e.target.closest('.node'), g = e.target.closest('.gate'), tn = e.target.closest('.trynode');
    if (tn) { select('try', tn.dataset.try); openPanel('inspector'); } /* PC26: a try's context */ else if (n || g) { s.oncontextmenu(e); } /* 2026-12-03, his: "it needs to open the menu when i click on any node": the same node menu, on a left click */ else if (S.sel && !e.target.closest('.piece')) select(null); };
  // a pipeline box opens into its own canvas and back (PC4: "A pipeline or procedure box opens into its own canvas and back (recursive)")
  s.ondblclick = (e) => { const pc = e.target.closest('.piece'); if (pc && pc.dataset.piece && pc.dataset.piece !== '__origin') { clearTimeout(S.clickWait); return zoomToTries(pc.dataset.piece); }   /* 2026-11-29, his: double-click zooms in to a piece's tries */
    const n = e.target.closest('.node'); if (n) { const t = task(n.dataset.step) || (withGrown(pipe()).tasks || []).find((x) => x.id === n.dataset.step), cfg = (t && t.step && t.step.config) || {};
      if (t && /build-phase/.test(String(cfg.script || '')) && !S.inside) return expandStep(t.id);   /* a step's own layer */
      if (t && kind(t) === 'pipeline') { const q = allPipes().find((x) => x.id === cfg.pipeline || x.name === cfg.pipeline); if (q) { S.stack.push(S.pid); return choose(q.id, true); } toast('That pipeline is not in COS: ' + (cfg.pipeline || '?')); } }
    /* no Inspector beside the canvas (his, 2026-11-30): right-click → Open */ };
  s.oncontextmenu = (e) => { e.preventDefault();
    // 2026-11-29 — James: "right click on a node, and in the context menu have at the top, open? open lineage? also collapse to collapse. like i
    // want to open the node menu." A piece: Open (its screen: history and progress), then Expand to its tries or Collapse them.
    const pc = e.target.closest('.piece'); if (pc && (pc.dataset.piece === '__origin' || pc.dataset.piece === '__end')) return menu([{ h: pc.dataset.piece === '__end' ? 'End state · contract' : 'Request' }, { label: 'Open', icon: 'panel', run: () => openContract(pc.dataset.piece) }], { x: e.clientX, y: e.clientY });
    const pc2 = pc; if (pc2 && pc2.dataset.piece && pc2.dataset.piece !== '__origin') { const nm = pc2.dataset.piece;
      return menu([{ h: nm }, { label: 'Open', icon: 'panel', run: () => openNode(nm) }, S.triesOpen === nm ? { label: 'Collapse', icon: 'fit', run: () => { S.triesOpen = null; S.sig = ''; work(); } } : { label: 'Expand', icon: 'fit', run: () => zoomToTries(nm) }], { x: e.clientX, y: e.clientY }); }
    const n = e.target.closest('.node'), g = e.target.closest('.gate');
    if (n) select('step', n.dataset.step); else if (g) select('gate', g.dataset.gate);
    const t = S.sel && task(S.sel.id);
    // 2026-11-29 — James: "right click and in the context menu, says on the top, expand"; a step already open: Collapse (back to the pipeline)
    // 2026-12-06 — James: "i still cant open each step, like i should be able to, so i can also edit the entire step." Open was only on the
    // request, the end state and a piece; a step's or gate's own Open (openStepScreen: its progress, problems, lineage and its whole editor,
    // full screen) was never on its menu. Now first, above Expand.
    const op = (n || g) ? [{ label: 'Open (edit the whole step)', icon: 'panel', run: () => openStepScreen(n ? n.dataset.step : g.dataset.gate, g && !n ? 'gate' : 'step') }] : [];
    const ex = n ? [...op, S.inside === n.dataset.step ? { label: 'Collapse', icon: 'fit', run: () => { S.inside = null; S.phasePick = null; S.sig = ''; work(); setTimeout(fit, 60); } } : { label: 'Expand', icon: 'fit', run: () => expandStep(n.dataset.step) }, '-'] : g ? [...op, '-'] : [];
    menu([...(t && (n || g) ? [{ h: (g ? 'Gate · ' : '') + t.label }] : []), ...ex, ...fromActions(n ? MENUS.step : g ? MENUS.gate : MENUS.canvas)], { x: e.clientX, y: e.clientY }); };
  document.querySelectorAll('.zoom [data-a]').forEach((b) => b.onclick = () => ACTIONS[b.dataset.a].run());
}

