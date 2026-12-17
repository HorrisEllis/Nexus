'use strict';
// compare.js — the old spec compiler (kg-builder) against the new one (emerge/kinds/spec), on the specs that matter. Archived with the old
// compiler (_archive/2026-12-11-old-spec-compiler/), his 2026-12-11: "The old spec compiler. Comparing it against the new one and archiving
// it is your call. do it." It runs the OLD side only: each spec's modules as the spec kind's parts (a module gives its own id, takes the ids
// of its deps), written as emerge/kinds/spec/tests/fixtures/old/<name>.spec.eg, and the old compiler's answer beside it, <name>.old.eg (its
// depends_on edges, its build order, its BLACK ids, the deps it dropped without a word). The NEW side is Emerge's:
// emerge/kinds/spec/tests/old_compare.eg reads both and compiles each spec with the new compiler.
//   node compare.js <nexus root> <kg-builder.js> <out dir>
const fs = require('fs'), path = require('path');
const [ROOT, KG, OUT] = process.argv.slice(2);
const yaml = require(require.resolve('js-yaml', { paths: [path.resolve(ROOT)] }));
const { build } = require(path.resolve(KG));
const SPECS = ['docs/architecture-spec/architecture-spec.spec', 'emerge/emerge/spec/crf-cie-eg.spec', 'warp/spec/warp-2.spec',
  'clear-glass/spec/cleardriver.spec', 'intelligence/spec/intelligence.spec', 'raid/pipeline/idearium/spec-engine/spec-compiler/SPEC_COMPILER.spec',
  'emerge/emerge/spec/say.spec', 'emerge/emerge/lang/emerge-lang.spec', 'docs/project-spine.spec', 'cos/spec/pipeline-canvas.spec',
  ...fs.readdirSync(path.join(ROOT, 'Compartment-OS/spec')).filter(f => f.endsWith('.spec')).sort().map(f => 'Compartment-OS/spec/' + f)];
const q = (s) => '"' + String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n').replace(/\t/g, '\\t') + '"';
const qs = (xs) => '[' + xs.map(q).join(', ') + ']';
const ident = (s) => { let x = String(s).toLowerCase().replace(/[^a-z0-9_]/g, '_'); if (!/^[a-z_]/.test(x)) x = 'm_' + x; return x; };
fs.mkdirSync(OUT, { recursive: true });
const rows = [];
for (const rel of SPECS) {
  const name = ident(path.basename(rel, '.spec')) + (rel.startsWith('Compartment-OS') ? '' : '');
  let raw;
  try { raw = yaml.load(fs.readFileSync(path.join(ROOT, rel), 'utf8')); } catch (e) { rows.push({ spec: rel, read: 'not YAML: ' + e.message.split('\n')[0] }); continue; }
  const spec = raw && raw.spec ? raw.spec : raw;
  const mods = (spec && Array.isArray(spec.modules)) ? spec.modules : [];
  if (!mods.length) { rows.push({ spec: rel, read: 'no modules' }); continue; }
  const log = console.log; console.log = () => {};
  let r; try { r = build(spec); } finally { console.log = log; }
  if (!r || !r.ok) { rows.push({ spec: rel, read: 'kg-builder: ' + (r && r.error) }); continue; }
  const g = r.graph, nodes = [...(g.nodes instanceof Map ? g.nodes.values() : g.nodes)];
  const modIds = mods.map(m => m.id ?? m.name);
  const byName = new Map(); for (const m of mods) { byName.set(m.id ?? m.name, m.id ?? m.name); if (m.name) byName.set(m.name, m.id ?? m.name); }
  const oldEdges = g.edges.filter(e => e.kind === 'depends_on').map(e => e.to + '->' + e.from);   // giver -> taker, as the new compiler writes it
  const order = g.getBuildOrder().map(n => n.id).filter(id => modIds.includes(id));
  const black = nodes.filter(n => n.isBlack).map(n => n.id);
  // the deps the old compiler dropped: a dep it neither linked nor named BLACK (an id it does not know, with no name)
  const dropped = [];
  const parts = [];
  for (const m of mods) {
    const id = m.id ?? m.name, takes = [];
    for (const d of (m.deps ?? m.runtime_deps ?? [])) {
      const t = typeof d === 'string' ? d : (d.id ?? d.name);
      const res = byName.get(t) ?? (d && d.name ? byName.get(d.name) : undefined);
      if (res) takes.push(res); else { takes.push(String(t)); if (!(d && d.name)) dropped.push(id + ' takes ' + t); }
    }
    const fails = (m.error_paths ?? []).map(x => typeof x === 'string' ? x : (x.code ?? x.name ?? x.when ?? JSON.stringify(x))).slice(0, 6);
    parts.push({ field: ident(id), id, takes: [...new Set(takes)], fails: fails.length ? fails : ['unstated in the old spec'] });
  }
  let s = `// ${name}.spec.eg — ${rel}'s modules as the spec kind's parts (each gives its own id, takes its deps' ids), for the comparison with the old\n`;
  s += `// spec compiler (written by _archive/2026-12-11-old-spec-compiler/compare.js). Only the parts and the end state: the rest of the old spec is not carried.\n`;
  s += `field ${name} : spec id ${q('old.' + name)} uuid ${q('old-' + name)} {\n  field parts : parts id ${q('old.' + name + '.parts')} uuid ${q('old-' + name + '-parts')} {\n`;
  for (const p of parts) s += `    field ${p.field} : part id ${q('old.' + name + '.' + p.field)} uuid ${q('old-' + name + '-' + p.field)} {\n      module = ${q(p.id)}\n      takes = ${qs(p.takes)}\n      gives = ${qs([p.id])}\n      fails = ${qs(p.fails)}\n      level = 0\n    }\n`;
  s += `  }\n  field end_state : end_state id ${q('old.' + name + '.end_state')} uuid ${q('old-' + name + '-end')} {\n    field built : expectation id ${q('old.' + name + '.built')} uuid ${q('old-' + name + '-built')} {\n      needs = ${qs(modIds)}\n    }\n  }\n}\n`;
  let o = `// ${name}.old.eg — what the old spec compiler (kg-builder, raid/pipeline/idearium/spec-engine/spec-compiler, archived 2026-12-11) answered on ${rel}.\n`;
  o += `field ${name} : old_answer id ${q('old.' + name + '.answer')} uuid ${q('old-' + name + '-answer')} {\n  spec = ${q(rel)}\n  modules = ${qs(modIds)}\n  edges = ${qs(oldEdges)}\n  order = ${qs(order)}\n  black = ${qs(black)}\n  dropped = ${qs(dropped)}\n  nodes = ${nodes.length}\n}\n`;
  fs.writeFileSync(path.join(OUT, name + '.spec.eg'), s); fs.writeFileSync(path.join(OUT, name + '.old.eg'), o);
  rows.push({ spec: rel, name, modules: modIds.length, edges: oldEdges.length, black: black.length, dropped: dropped.length, nodes: nodes.length });
}
fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify(rows, null, 1) + '\n');
for (const r of rows) console.log(JSON.stringify(r));
