'use strict';
// cos/build/decouple-system.js — a COS pipeline step: what it takes to make one system sovereign, from Nexus's own tools (CS12, SV4, SM).
// James, 2026-11-29: "Get nexus decoupling the system. As much as possible. Like use the pipeline for what you can. Idearium phases were
// planned out to add a tool or capability for refactoring but also for each new systme". No model: lib/system-boundary.js reads the crossings,
// lib/architecture-apply.js plans each move (a dry run: the move and every line that points at it). Input (NEXUS_STEP_INPUT): { system, apply }.
// apply is false unless he says so; with it, each move is applied by the mover, checked, kept or undone, one at a time. The last line is JSON.
const path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '..', '..');
const inp = (() => { try { return JSON.parse(process.env.NEXUS_STEP_INPUT || '{}'); } catch (_) { return {}; } })();
const SYS = String(inp.system || 'cortex'), APPLY = inp.apply === true || inp.apply === 'true';
const B = require(path.join(ROOT, 'lib', 'system-boundary.js')), A = require(path.join(ROOT, 'lib', 'architecture-apply.js'));
const all = B.scan({ root: ROOT }).crossings;
// 1. its crossings into other systems: each one a door to use (the drawbridge), listed with the file on each side
const crossings = all.filter((c) => c.fromSystem === SYS && c.kind === 'system').map((c) => ({ from: c.from, to: c.to, system: c.toSystem }));
// 2. the lib/ files only this system uses: they move home (lib/ is not a home for what a system uses); a file another system also uses stays
const users = new Map(); for (const c of all) if (c.toSystem === 'lib') { const s = users.get(c.to) || new Set(); s.add(c.fromSystem); users.set(c.to, s); }
const own = [...users].filter(([f, s]) => s.size === 1 && s.has(SYS)).map(([f]) => f).sort();
// 3. each move planned by the mover (a dry run): a lib file moves to <system>/lib/<its path>, every line pointing at it rewritten
const moves = [];
for (const f of own) {
  const to = path.posix.join(SYS, f);   // lib/<its path> → <system>/lib/<its path>: its own folder kept, no two files on one name
  if (fs.existsSync(path.join(ROOT, to))) { moves.push({ file: f, to, ok: false, why: to + ' already exists' }); continue; }
  try { const p = A.plan({ root: ROOT, dir: f, homeDir: to }); moves.push({ file: f, to, ok: true, edits: (p.edits || []).length, mentions: (p.mentions || []).length, plan: APPLY ? p : undefined }); }
  catch (e) { moves.push({ file: f, to, ok: false, why: e.message.slice(0, 200) }); }
}
const out = { ok: true, system: SYS, crossings: crossings.length, crossings_list: crossings, lib_only_it_uses: own.length, moves: moves.map(({ plan, ...m }) => m), applied: [] };
if (APPLY) for (const m of moves.filter((x) => x.ok && x.plan)) { try { const r = A.apply(m.plan, { root: ROOT }); out.applied.push({ file: m.file, ok: !!(r && r.ok !== false), why: r && r.why }); } catch (e) { out.applied.push({ file: m.file, ok: false, why: e.message.slice(0, 200) }); } }
console.log(`${SYS}: ${crossings.length} crossings into other systems; ${own.length} lib files only it uses; ${moves.filter((m) => m.ok).length} moves planned${APPLY ? `, ${out.applied.filter((a) => a.ok).length} applied` : ' (dry run)'}`);
console.log(JSON.stringify(out));
