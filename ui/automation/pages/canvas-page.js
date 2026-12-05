'use strict';
// cos/ui/automation/pages/canvas-page.js — cut from cos/ui/automation/index.html at its seam, 2026-12-04 (PC42). James: "can you decompose the ui into pages?"
// ════ canvas ════
const W = 214, H = 84, GX = 96, GY = 40;
// the three pipeline types (his, 2026-11-21): "One the constraint relation field map. Another one that starts from the center and propagates outward.
// Then we have the normal branching one that can be used for a million things like we have logged to phase."
// 2026-12-03 — James: "linear needs to be linear. non linear needs to be non linear." · "the drop menu needs to be updated with a contraint field and
// radial being added. like the canvas could be used to design memory architecture, reasoning, frameworks, etc." The Type menu is the pipeline's kind
// (cos/pipeline/kinds/*.kind); each kind is drawn as itself (the last field: the layout it draws with).
const MODES = [
  ['linear', 'Linear', 'One line: each step after the one before it, in order.', 'linear'],
  ['nonlinear', 'Nonlinear', 'Branching: steps side by side where they can run at once; a step runs when the steps before it passed their gates.', 'branching'],
  ['radial', 'Radial', 'Starts at the centre and spreads outward: each ring runs once the ring inside it has passed.', 'radial'],
  ['field', 'Constraint field', 'Gates are the nodes: each relates the step it reads to the steps it lets through. A step runs when every gate around it holds.', 'field'],
  ['associative', 'Associative', 'Linked by meaning, not order: each node beside what it relates to (drawn as the field).', 'field'],
  ['agnostic', 'Agnostic', 'No fixed shape: deterministic when it has been done, blind from the end state when it has not (drawn branching).', 'branching'],
];
// 2026-12-03 — James: "linear needs to be linear. non linear needs to be non linear." A pipeline is drawn as its kind: linear one line in order,
// nonlinear branching (steps side by side where they can run at once), associative the field (gates relating steps), agnostic radial (out from its
// origin). Earlier the same day the canvas read its layout from p.kind and fell to the field for "nonlinear" (his "why does it look like that?").
// With no kind, the chosen layout (p.layout), else branching.
const KIND_LAYOUT = Object.fromEntries(MODES.map((m) => [m[0], m[3]])), OLD_LAYOUT = { branching: 'nonlinear', radial: 'radial', field: 'field' };
const kindOf = (p) => (p && KIND_LAYOUT[p.kind] ? p.kind : p && OLD_LAYOUT[p.layout || p.kind]) || 'nonlinear';   // a pipeline saved with only a layout keeps it
const modeOf = (p) => KIND_LAYOUT[kindOf(p)];
// where a wire meets a box: the point on the box's edge facing (fx, fy)
function edgeOf(b, fx, fy) { const cx = b.x + W / 2, cy = b.y + H / 2, dx = fx - cx, dy = fy - cy; if (!dx && !dy) return { x: cx, y: cy }; const k = Math.min(Math.abs((W / 2) / (dx || 1e-9)), Math.abs((H / 2) / (dy || 1e-9))); return { x: cx + dx * k, y: cy + dy * k }; }
function layout(p) {
  const by = Object.fromEntries(p.tasks.map((t) => [t.id, t])), lv = {}, mode = modeOf(p);
  const L = (id, seen = new Set()) => { if (lv[id] != null) return lv[id]; if (seen.has(id)) return 0; seen.add(id); const d = ((by[id] || {}).depends_on || []).filter((x) => by[x]); return lv[id] = d.length ? 1 + Math.max(...d.map((x) => L(x, seen))) : 0; };
  p.tasks.forEach((t) => L(t.id)); const cols = {}; p.tasks.forEach((t) => (cols[lv[t.id]] = cols[lv[t.id]] || []).push(t.id));
  const pos = {}, gpos = {};
  if (!p.tasks.length) return { pos, gpos, w: 400, h: 200, mode };
  if (mode === 'linear') {   // one line, in order (each step after the ones it waits on), wrapped into rows to fit the view, never side by side
    const order = p.tasks.map((t, i) => [t.id, lv[t.id], i]).sort((x, y) => x[1] - y[1] || x[2] - y[2]).map((x) => x[0]), wrap = document.querySelector('.canvas-wrap');
    const aw = (wrap ? wrap.getBoundingClientRect().width : 1400) - 40, per = Math.max(1, Math.min(order.length, Math.floor((aw - 80 + GX) / (W + GX)))), band = H + GY + 40;
    order.forEach((id, i) => { pos[id] = { x: 40 + (i % per) * (W + GX), y: 40 + Math.floor(i / per) * band }; gpos[id] = { x: pos[id].x + W + 22, y: pos[id].y + H / 2 }; });
    return { pos, gpos, w: 80 + per * (W + GX) - GX, h: 80 + Math.ceil(order.length / per) * band - 40, mode };
  }
  if (mode === 'branching') {
    const nC = Object.keys(cols).length, tall = Math.max(...Object.values(cols).map((x) => x.length)), wrap = document.querySelector('.canvas-wrap');
    const rc = wrap ? wrap.getBoundingClientRect() : { width: 1400, height: 500 }, aw = rc.width - 40, ah = rc.height - 50, band = tall * (H + GY) - GY + 70;
    let per = nC, best = 0; for (let k = 1; k <= nC; k++) { const s = Math.min(aw / (80 + k * (W + GX) - GX), ah / (80 + Math.ceil(nC / k) * band - 70)); if (s > best + 1e-6) { best = s; per = k; } }
    for (const [c, ids] of Object.entries(cols)) ids.forEach((id, i) => { pos[id] = { x: 40 + (c % per) * (W + GX), y: 40 + Math.floor(c / per) * band + i * (H + GY) }; gpos[id] = { x: pos[id].x + W + 22, y: pos[id].y + H / 2 }; });
    return { pos, gpos, w: 80 + Math.min(nC, per) * (W + GX), h: 80 + Math.ceil(nC / per) * band - 70, mode };
  }
  const n = p.tasks.length;
  if (mode === 'radial') {   // ring = how far from the origin; each ring rotated a little so wires do not stack
    // a spiral out from the origin: the distance grows with the ring (√ring, so a long chain stays compact), each ring turned by the golden angle
    for (const [l, ids] of Object.entries(cols)) ids.forEach((id, i) => { const rad = 250 * Math.sqrt(+l) * (1 + i * .35), a = (+l) * 2.4 + (i / ids.length) * 2 * Math.PI - Math.PI / 2, cx = rad * Math.cos(a), cy = rad * Math.sin(a);
      pos[id] = { x: cx - W / 2, y: cy - H / 2 }; const len = Math.hypot(cx, cy), ux = len ? cx / len : 1, uy = len ? cy / len : 0; gpos[id] = { x: cx + ux * (W / 2 + 30), y: cy + uy * (H / 2 + 30) }; });
  } else {   // the field: steps on the outer ring, each gate on the inner ring between the step it reads and the steps it lets through
    const Ro = Math.max(320, n * 62), Ri = Ro * .48, ang = {};
    p.tasks.forEach((t, i) => { const a = (i / n) * 2 * Math.PI - Math.PI / 2; ang[t.id] = a; pos[t.id] = { x: Ro * Math.cos(a) - W / 2, y: Ro * Math.sin(a) - H / 2 }; });
    for (const t of p.tasks) { const outs = p.tasks.filter((x) => (x.depends_on || []).includes(t.id)).map((x) => ang[x.id]), all = [ang[t.id], ...outs];
      const a = Math.atan2(all.reduce((s, v) => s + Math.sin(v), 0), all.reduce((s, v) => s + Math.cos(v), 0)); gpos[t.id] = { x: Ri * Math.cos(a), y: Ri * Math.sin(a) }; }
  }
  const xs = [...Object.values(pos).flatMap((q) => [q.x, q.x + W]), ...Object.values(gpos).flatMap((g) => [g.x - 60, g.x + 60])], ys = [...Object.values(pos).flatMap((q) => [q.y, q.y + H]), ...Object.values(gpos).flatMap((g) => [g.y - 20, g.y + 50])];
  const mx = Math.min(...xs) - 40, my = Math.min(...ys) - 40; for (const q of [...Object.values(pos), ...Object.values(gpos)]) { q.x -= mx; q.y -= my; }
  return { pos, gpos, w: Math.max(...xs) - mx + 40, h: Math.max(...ys) - my + 40, mode };
}
// what a box does, in plain words, from its kind and its settings
function describe(t) { const k = kind(t), c = catOf(k), cfg = (t.step && t.step.config) || {};
  if (k === 'command') return `Asks ${cfg.system || 'a system'}: ${cfg.method || 'GET'} ${cfg.endpoint || ''}`;
  if (k === 'api') { const m = /^nexus:\/\/([a-z0-9-]+)(\/\S*)?/i.exec(String(cfg.url || '')); return m ? `Asks ${m[1]}: ${cfg.method || 'GET'} ${(m[2] || '').replace(/^\/api/, '').replace(/\{\{[^}]+\}\}/g, '…')}` : `Calls ${cfg.url || 'an address'}`; }
  if (k === 'pipeline') { const q = allPipes().find((x) => x.id === cfg.pipeline || x.name === cfg.pipeline); return `Runs the pipeline “${q ? q.name : cfg.pipeline || '?'}”${cfg.vars && cfg.vars.phase ? ' for ' + cfg.vars.phase : ''}`; }
  if (k === 'procedure') return `Follows the procedure ${cfg.procedure || '?'}`;
  if (k === 'framework') return `Works through the framework ${cfg.framework || '?'}`;
  if (k === 'agent') return `Asks ${cfg.agentKey || 'an agent'}: ${String(cfg.prompt || '').slice(0, 60)}`;
  return c ? c.help : k; }
// ── the canvas grows from the work (James, 2026-11-24: "make sure its as simple but as high leverage as possible. not deterministic, only rigid
// static boxes"): a pipeline that builds a phase draws that build's gates under its own boxes, live. Each function of the plan is a column; a
// piece the build broke down hangs under the gate it unblocks; colour is the gate's state, the number its tries; the gate being asked is ringed.
function growsFrom(p) { const b = S.D && S.D.build; if (!b || !b.gates || !b.gates.length) return null;
  // 2026-11-26 (his: "one piece to the next ... each step should build on the last. not that shit in the last image"): a pipeline built piece
  // by piece (its step's input.steps) has each piece as a node of its own, so the list of gates under one box is not drawn
  if ((p.tasks || []).some((t) => t.step && t.step.config && t.step.config.input && t.step.config.input.steps)) return null;
  const builds = (p.tasks || []).some((t) => t.step && t.step.config && /build-phase/.test(String(t.step.config.script || ''))); if (!builds) return null;
  const asking = [...(b.rows || [])].reverse().find((r) => r.state === 'gap-asked' || r.state === 'gap-answered');
  return { gates: b.gates, order: (b.gaps || []).filter((g) => !g.helper).map((g) => g.name), now: asking && asking.state === 'gap-asked' ? asking.gap : null, phase: b.phase }; }
// 2026-11-29 — PC26, lineage is the canvas. James: "it needs to show all of this" · "its all nodes. all visual like a tree. look at the phyases".
// A piece's tries, read whole from its saved record (/api/cos/view/gap, gap-tries.eg), fetched again when its count moves.
function triesFor(phase, name, count) { const T = S.tries || (S.tries = {}), k = phase + '#' + name, c = T[k];
  if (!c || (c.n !== count && !c.loading)) { T[k] = { n: c ? c.n : -1, d: c && c.d, loading: true };
    fetch('/api/cos/view/gap?phase=' + encodeURIComponent(phase) + '&name=' + encodeURIComponent(name), { cache: 'no-store' }).then((r) => r.json())
      .then((d) => { T[k] = { n: count, d: d && !d.error ? d : null }; S.sig = ''; work(); if (S.nodeScreen) showNode(); }).catch(() => { T[k] = { n: count, d: null }; }); }
  return c && c.d; }
// 2026-11-29 — PC7 on the canvas. James: "the canvas ui should show each node and all the progress made … i should be able to click on each
// node and have it show the progress, context, a ledger, everything about that node and what was done". A phase read backwards from its end
// state (/api/cos/view/progress, progress.eg), read again every 30 s; needOf finds a node in it (a function, or a helper of one).
function progOf(phase) { const P = S.prog || (S.prog = { at: 0, d: null, loading: false, phase: null });
  if (phase && !P.loading && (P.phase !== phase || Date.now() - P.at > 30000)) { P.loading = true; P.phase = phase;
    fetch('/api/cos/view/progress?hours=26&phases=' + encodeURIComponent(phase), { cache: 'no-store' }).then((r) => r.json())
      .then((d) => { P.d = d; P.at = Date.now(); P.loading = false; S.sig = ''; work(); dock(); if (S.nodeScreen) showNode(); }).catch(() => { P.loading = false; P.at = Date.now(); }); }
  return P.d && (P.d.phases || []).find((x) => x.id === phase) || null; }
// every phase built in the last day, for the pipeline list's piece rows (read every 30 s)
function progAll() { const A = S.progAll || (S.progAll = { at: 0, d: null, loading: false });
  if (!A.loading && Date.now() - A.at > 30000) { A.loading = true; fetch('/api/cos/view/progress?hours=26', { cache: 'no-store' }).then((r) => r.json())
    .then((d) => { A.d = d; A.at = Date.now(); A.loading = false; if (S.view === 'runs' && !S.runsOf) { S.sig = ''; draw(); } }).catch(() => { A.loading = false; A.at = Date.now(); }); }
  return A.d && A.d.phases || null; }
function needOf(pr, name) { if (!pr) return null; for (const n of pr.needs || []) { if (n.name === name) return { need: n, helper: null };
    const h = (n.helpers || []).find((x) => x.name === name); if (h) return { need: n, helper: h }; } return null; }
// 2026-11-29 — James: "like clicking on a node to open a screen to inspect it. like a whole ui for the node. not a little tab." A node opens its
// own screen over the canvas: its progress and helpers (each opens its own screen), its error, gap and constraints; its tries drawn as branches,
// the chosen try's code, verdict and fix; its context, what was done in this run, and its ledger. Esc or × closes it.
