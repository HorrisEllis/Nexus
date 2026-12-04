'use strict';
/**
 * tests/modules/test-readme-atlas.test.js — 0.59.12. James: "In the git, can you copy the atlas to use as the readme? In
 * the GitHub." README.md is the NEXUS atlas.
 * 0.60.688 — James, 2026-12-04: "one full atlas. … this need to be a readme for the project. which is why it has links for each reference to
 * make it easy to browse the repo." · "also not a md. needs to be an adaptive .eg file." README.md and docs/atlases/nexus-atlas.md are both
 * rendered from docs/atlases/nexus.atlas.eg by its kind's handler (emerge/kinds/atlas.kind.eg); the README carries a link for every reference
 * and leaves the generated inventory to the Markdown, so it stays under the 512 KiB GitHub shows.
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const readme = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8');
const atlas = fs.readFileSync(path.join(ROOT, 'docs/atlases/nexus-atlas.md'), 'utf8');
const HEAD = '<!-- Rendered from docs/atlases/nexus.atlas.eg by emerge/kinds/atlas.kind.eg (open it as atlas). Edit the .eg, not this file. -->';
try {
  assert.ok(fs.existsSync(path.join(ROOT, 'docs/atlases/nexus.atlas.eg')), 'the atlas source, docs/atlases/nexus.atlas.eg');
  assert.ok(readme.startsWith(HEAD) && atlas.startsWith(HEAD), 'README.md and the atlas are rendered from nexus.atlas.eg: open it as atlas');
  const cut = atlas.indexOf('\n## The modules');
  assert.ok(cut > 0 && readme.split('\n').length > atlas.slice(0, cut).split('\n').length - 5, 'the README holds the whole narrative the atlas holds');
  assert.ok(Buffer.byteLength(readme) < 512 * 1024, `README.md is ${Buffer.byteLength(readme)} bytes; GitHub shows 512 KiB`);
  assert.ok(/\]\(docs\/atlases\/nexus-atlas\.md\)/.test(readme), 'the README links the whole atlas');
  assert.ok(fs.existsSync(path.join(ROOT, '_archive/README-v5.1.0-superseded-2026-10-11.md')), 'the old README is kept');
  console.log('  ✓ RA-01 README.md and the atlas rendered together from nexus.atlas.eg; under 512 KiB; the old README archived\n\n1 passed, 0 failed');
} catch (e) { console.error(`  ✗ RA-01 ${e.message}\n\n0 passed, 1 failed`); process.exit(1); }
