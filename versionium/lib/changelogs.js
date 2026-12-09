'use strict';
/**
 * versionium/lib/changelogs.js — where Nexus's release changelogs live, said once (0.60.274; Versionium's own since 0.60.277, his (a)).
 * component_id: versionium.lib.changelogs
 *
 * James, 2026-10-29, choosing (a): "a" — Versionium owns the changelogs and the release logic that reads them (§5.15). Other systems ask
 * Versionium's routes (GET /api/versionium/nexus/changelog); only Versionium's own code, scripts and tests require this.
 *
 * James, 2026-10-28: "can we move the changelogs to versionium and idearium"
 *
 * The CHANGELOG-<version>.md files moved from the repository root into versionium/changelogs/ (Versionium keeps the
 * releases; Idearium's Releases view reads them through GET /api/releases/changelog). Every reader asks here, never
 * the root by name. The root is still read after the new home, so a tree from before the move (his older copy) works.
 *
 *   DIR                     'versionium/changelogs'
 *   list(root?)             → [{ name, version, rel, abs }]  every CHANGELOG*.md, the new home first, one per name
 *   find(root?, name)       → { name, rel, abs } | null
 *   forVersion(root?, v)    → { name, rel, abs } | null   CHANGELOG-<v>.md
 *   read(root?, v)          → { version, name, rel, text } | null
 *   pathFor(v)              → 'versionium/changelogs/CHANGELOG-<v>.md' — where a new one is written
 *   notes(root?, v)         → the release notes as Markdown, or null: what GitHub, the zip and Idearium's Releases view show
 *
 * 2026-12-09 (0.60.806) — the changelogs are Emerge (.eg, section boxes) since 0.60.721 (his 2026-12-05: "no md no json"), but this file
 * only knew .md, so from 0.60.721 to 0.60.805 every reader saw "no changelog" and 85 releases went to GitHub as "Nexus <version>", empty.
 * James, 2026-12-09: "the changelogs need to stop being empty on GitHub fix that before the next commit. Not a patch job. For good. I don't
 * do duct tape repair." Fixed here, at the one place every reader asks: a CHANGELOG-<v>.eg is found first (a .md after, for older
 * releases), and read() gives its text as Markdown, rendered by Nexus's own converter (emerge/kinds/convert/markdown.eg md, AD7), never a
 * second renderer. A changelog that renders empty is no changelog (null), so the release gate (nexus-releases agreement) holds the release.
 *   node versionium/lib/changelogs.js notes <version>   prints the notes; exits 1 when there are none (the release workflow uses it)
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');   // 0.60.277 VS1 — in versionium/lib: the repository root is two up
const DIR = 'versionium/changelogs';
const NAME = /^CHANGELOG.*\.(md|eg)$/;
const EXTS = ['.eg', '.md'];   // Emerge first (0.60.806)

function _places(root) { return [DIR, '']; }

function list(root = ROOT) {
  const seen = new Map();
  for (const rel of _places(root)) {
    let names = []; try { names = fs.readdirSync(path.join(root, rel)); } catch (_) {}
    for (const n of names) {
      if (!NAME.test(n) || seen.has(n)) continue;
      const m = /^CHANGELOG-(\d+\.\d+\.\d+)/.exec(n);
      seen.set(n, { name: n, version: m ? m[1] : null, rel: rel ? `${rel}/${n}` : n, abs: path.join(root, rel, n) });
    }
  }
  return [...seen.values()];
}

function find(root = ROOT, name) {
  for (const rel of _places(root)) {
    const abs = path.join(root, rel, name);
    if (fs.existsSync(abs)) return { name, rel: rel ? `${rel}/${name}` : name, abs };
  }
  return null;
}

function forVersion(root = ROOT, version) {
  if (!version) return null;
  for (const ext of EXTS) { const f = find(root, `CHANGELOG-${String(version).replace(/^v/, '')}${ext}`); if (f) return f; }
  return null;
}

/** _markdown(abs) — a changelog's text as Markdown: a .md as it is; a .eg through Emerge's own converter (markdown.eg md), via a temp file */
function _markdown(abs) {
  if (!abs.endsWith('.eg')) return fs.readFileSync(abs, 'utf8');
  const dir = fs.mkdtempSync(path.join(require('os').tmpdir(), 'nexus-notes-'));
  const out = path.join(dir, 'notes.md');
  try {
    require('child_process').execFileSync(process.execPath,
      [path.join(ROOT, 'emerge/emerge/lang/eg.js'), 'run', path.join(ROOT, 'emerge/kinds/convert/markdown.eg'), 'md', abs, out],
      { stdio: ['ignore', 'ignore', 'pipe'], timeout: 60000 });
    return fs.readFileSync(out, 'utf8');
  } finally { try { fs.rmSync(dir, { recursive: true, force: true }); } catch (_) {} }
}

function read(root = ROOT, version) {
  const f = forVersion(root, version);
  if (!f) return null;
  const text = _markdown(f.abs);
  if (!text.trim()) return null;   // an empty changelog is no changelog: the release is held, never published empty
  return { version: String(version).replace(/^v/, ''), name: f.name, rel: f.rel, text };
}

function notes(root = ROOT, version) { const c = read(root, version); return c ? c.text : null; }

function pathFor(version) { return `${DIR}/CHANGELOG-${String(version).replace(/^v/, '')}.md`; }

module.exports = { DIR, list, find, forVersion, read, notes, pathFor, MODULE_ID: 'versionium.lib.changelogs' };

if (require.main === module) {
  const [cmd, v] = process.argv.slice(2);
  if (cmd !== 'notes' || !v) { console.error('usage: node versionium/lib/changelogs.js notes <version>'); process.exit(2); }
  const t = notes(ROOT, v);
  if (!t) { console.error(`no changelog for ${v} in ${DIR} (or it renders empty): the release is held`); process.exit(1); }
  process.stdout.write(t);
}
