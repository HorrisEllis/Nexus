#!/usr/bin/env node
'use strict';
/**
 * scripts/generate-atlases.js — rewrite the generated section of every system atlas (lib/atlas-generate.js).
 * comp_id: nexus.scripts.generate-atlases
 *
 *   node scripts/generate-atlases.js              every system
 *   node scripts/generate-atlases.js guardian loom only these
 *
 * Reads loom/data/registry.json and loom/data/events.json — run `node loom/bootstrap.js` first when the code moved.
 */
const G = require('../lib/atlas-generate.js');
const only = process.argv.slice(2).filter(a => !a.startsWith('-'));
const t0 = Date.now();
const r = G.generate({ only: only.length ? only : null });
for (const x of r) console.log(`  ${x.changed ? '✎' : '·'} ${x.atlas.padEnd(40)} ${String(x.files).padStart(5)} files  ${String(x.chars).padStart(7)} chars`);
console.log(`[generate-atlases] ${r.filter(x => x.changed).length}/${r.length} atlases rewritten in ${Date.now() - t0} ms`);
// 0.59.12 — James: "In the git, can you copy the atlas to use as the readme? In the GitHub." The repo's front page is the
// NEXUS atlas; the old README (an Emergence-era design, marked superseded) is kept in _archive/.
// 0.60.147 — James: "can you update and expand the read me … a full section of for each of the 15 systems, each module and all the
// files … all the phases … the data structure … all the idearium work … use all the changelogs". The README's generated half.
const RG = require('../lib/readme-generate.js').generate({ phasemaps: require('../loom/scanners/phasemap-map.js').loadAll() });
console.log(`  ✎ docs/atlases/nexus-atlas.md  inventory: ${RG.files} files, ${RG.releases} release notes, ${RG.chars} chars`);
// 0.60.688 — James, 2026-12-04: "also not a md. needs to be an adaptive .eg file." README.md is no longer copied from the Markdown: it is
// rendered with a link for every reference from docs/atlases/nexus.atlas.eg, by its kind's handler (emerge/kinds/atlas.eg), which also
// renders docs/atlases/nexus-atlas.md and carries over the inventory written above.
console.log('  · README.md: rendered from docs/atlases/nexus.atlas.eg (open it as atlas: emerge/kinds/core/open.eg docs/atlases/nexus.atlas.eg)');
