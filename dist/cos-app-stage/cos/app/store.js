'use strict';
/**
 * cos/app/store.js — COS as an application: the version store and zip import (COSA1, 0.60.87)
 * comp_id: cos.app.store
 * UUID: cos-app-store-v1-0000-2026-1016-jamesbrooks-001
 * Map: docs/2026-10-15-cos-app-phasemap.spec (COSA1_version_store_and_import)
 *
 * James, 2026-10-15: "cos exe for my pc to run nexus on, so i can just replace the zip each time. so i can manage them better ... like cos as a windnows
 * application for running my projects"  · 2026-10-16: "lets do the cos applicatoin"
 *
 * Layout under <root> (Windows %LOCALAPPDATA%\COS, elsewhere ~/.local/share/cos, or COS_APP_ROOT / --root):
 *   inbox/                          drop a zip here (inbox/done, inbox/failed with the reason)
 *   projects/<project>/
 *     versions/<version>/           one folder per release, side by side, never overwritten
 *     data/                         the ONE persistent data folder; every version's data/ is a link to it
 *     state.json                    { versions: { v: { sha256, bytes, verified, importedAt } }, current, previous }
 *     trash/                        a removed version is moved here, not deleted (§0.3)
 *
 * Why the data link: 37 Nexus modules compute their data folder from their own location, so replacing the folder from a zip would wipe jobs, hats and
 * registries. A Windows directory junction (no admin needed) makes every version see the same data. COSA5 (one data root) is the proper fix; this carries it until then.
 *
 * This module only manages files. It never runs the project (COSA3), never switches `current` (COSA4), and never downloads (COSA7).
 * Zip reading is lib/zip.js (CRC-checked, refuses any entry outside the folder it extracts into).
 */
const fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
const Zip = require('../../lib/zip.js');

const MODULE_ID = 'cos.app.store';
const LIMITS = { maxZipBytes: 600 * 1024 * 1024, maxEntries: 60000, maxUncompressed: 3 * 1024 ** 3 };
const SEMVER = /^\d+\.\d+\.\d+$/, PROJECT = /^[a-z0-9][a-z0-9_-]{0,40}$/;

function defaultRoot() {
  if (process.env.COS_APP_ROOT) return process.env.COS_APP_ROOT;
  if (process.platform === 'win32') return path.join(process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local'), 'COS');
  return path.join(process.env.XDG_DATA_HOME || path.join(os.homedir(), '.local', 'share'), 'cos');
}
const P = (root, project) => ({
  project: path.join(root, 'projects', project), versions: path.join(root, 'projects', project, 'versions'), data: path.join(root, 'projects', project, 'data'),
  state: path.join(root, 'projects', project, 'state.json'), trash: path.join(root, 'projects', project, 'trash'),
});
const cmpVer = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i]; return 0; };

function readState(root, project) { try { return JSON.parse(fs.readFileSync(P(root, project).state, 'utf8')); } catch (_) { return { project, versions: {}, current: null, previous: null }; } }
function writeState(root, project, st) { const f = P(root, project).state; fs.mkdirSync(path.dirname(f), { recursive: true }); const t = f + '.tmp'; fs.writeFileSync(t, JSON.stringify(st, null, 2)); fs.renameSync(t, f); }
const sha256File = (f) => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const rmrf = (d) => { try { fs.rmSync(d, { recursive: true, force: true }); } catch (_) {} };

/** checksumFor(zipPath, { sha256, sums }) → { expected, source } | null. `sums` is a SHA256SUMS file ("<hex>  <name>"); else <zip>.sha256 beside it. */
function checksumFor(zipPath, { sha256 = null, sums = null } = {}) {
  if (sha256) return { expected: String(sha256).trim().toLowerCase(), source: 'given' };
  const base = path.basename(zipPath);
  const files = [sums, zipPath + '.sha256', path.join(path.dirname(zipPath), 'SHA256SUMS')].filter(Boolean);
  for (const f of files) {
    let text; try { text = fs.readFileSync(f, 'utf8'); } catch (_) { continue; }
    for (const line of text.split(/\r?\n/)) { const m = /^([0-9a-fA-F]{64})\s+\*?(.+?)\s*$/.exec(line.trim()) || (f.endsWith('.sha256') ? /^([0-9a-fA-F]{64})\s*$/.exec(line.trim()) : null); if (m && (!m[2] || path.basename(m[2]) === base)) return { expected: m[1].toLowerCase(), source: path.basename(f) }; }
  }
  return null;
}

function _badName(n) { return !n || /(^|[\\/])\.\.([\\/]|$)/.test(n) || /^([\\/]|[A-Za-z]:)/.test(n) || n.includes('\0'); }

/** inspect(zipPath, limits) → { ok, project, version, top, entries, uncompressed } | { ok:false, error }. Reads the zip's list only; extracts nothing. */
function inspect(zipPath, limits = LIMITS) {
  let st; try { st = fs.statSync(zipPath); } catch (_) { return { ok: false, error: `no such file: ${zipPath}` }; }
  if (!st.isFile()) return { ok: false, error: `not a file: ${zipPath}` };
  if (st.size > limits.maxZipBytes) return { ok: false, error: `the zip is ${(st.size / 1048576).toFixed(0)} MB, over the ${(limits.maxZipBytes / 1048576).toFixed(0)} MB limit` };
  let zip; try { zip = new Zip(zipPath); } catch (e) { return { ok: false, error: `not a readable zip: ${e.message}` }; }
  let entries; try { entries = zip.getEntries(); } catch (e) { return { ok: false, error: `not a readable zip: ${e.message}` }; }
  if (!entries.length) return { ok: false, error: 'the zip is empty' };
  if (entries.length > limits.maxEntries) return { ok: false, error: `${entries.length} entries, over the ${limits.maxEntries} limit` };
  let total = 0; const tops = new Set();
  for (const e of entries) {
    const n = e.entryName; if (_badName(n)) return { ok: false, error: `refused: an entry would land outside the folder (${JSON.stringify(n).slice(0, 80)})` };
    total += (e.header && e.header.size) || 0; tops.add(n.split(/[\\/]/)[0]);
  }
  if (total > limits.maxUncompressed) return { ok: false, error: `unpacks to ${(total / 1048576).toFixed(0)} MB, over the ${(limits.maxUncompressed / 1048576).toFixed(0)} MB limit` };
  // 0.60.103 — James: "naming schema... versions... why do you do that?" (the zip GitHub gives for a branch is Nexus-<branch>, and was refused);
  // 0.60.103 read VERSION, else package.json. 0.60.111 — the name and version come from what is inside, never from the folder's name alone. James, 2026-10-16, on COS
  // refusing "Nexus-main" (GitHub's Download ZIP) and "Nexus v0.60.110": "please fix this. the naming in github doesn't even
  // match that...". GitHub names a branch zip <Repo>-<branch> and a tag zip <Repo>-<tag>; only scripts/release-zip.js makes
  // nexus-<version>/ with VERSION. The version is lib/release-version.js fromFiles (VERSION → lib/version.js system →
  // package.json), the same reader Idearium's zip import uses (§8.6). A zip whose files sit at its root (no top folder) works too.
  const norm = (n) => n.replace(/\\/g, '/');
  const atRoot = entries.some(e => /^(VERSION|package\.json|lib\/version\.js)$/.test(norm(e.entryName)));
  if (!atRoot && tops.size !== 1) return { ok: false, error: `expected one top folder (or the project's files at the zip's root), found ${tops.size}: ${[...tops].slice(0, 3).join(', ')}` };
  const top = atRoot ? '' : [...tops][0]; const pre = top ? `${top}/` : '';
  const textOf = (rel) => { const e = entries.find(x => norm(x.entryName) === pre + rel); if (!e) return null; try { return zip.readAsText(e); } catch (_) { return null; } };
  const files = ['VERSION', 'lib/version.js', 'package.json'].map(rel => ({ rel, content: textOf(rel) })).filter(f => f.content != null);
  const RV = require('../../lib/release-version.js');
  const found = RV.fromFiles(files.map(f => ({ path: f.rel, content: f.content })), { anyPackage: true });
  const where = top ? `"${top}"` : 'the zip';
  if (!found) return { ok: false, error: `no version inside ${where}: no VERSION file, no lib/version.js system line, no package.json version` };
  // every place inside that states a version must agree, and so must the folder when its name carries one
  const said = [];
  const vf = files.find(f => f.rel === 'VERSION'); if (vf) said.push({ place: 'VERSION', v: vf.content.trim().split(/\s+/)[0].replace(/^v/, '') });
  const lv = files.find(f => f.rel === 'lib/version.js'); const lm = lv && lv.content.match(/^\s*system:\s*'(\d+\.\d+\.\d+)'/m); if (lm) said.push({ place: 'lib/version.js', v: lm[1] });
  const fm = /(?:^|[^\d.])v?(\d+\.\d+\.\d+)(?:$|[^\d.])/i.exec(top); if (fm) said.push({ place: `the folder "${top}"`, v: fm[1] });
  if (!SEMVER.test(found.version)) return { ok: false, error: `${found.source} says "${String(found.version).slice(0, 40)}", not a version` };
  const off = said.filter(x => x.v !== found.version);
  if (off.length) return { ok: false, error: `${off.map(x => `${x.place} says ${x.v}`).join(', ')} but ${found.source} says ${found.version}: refused, it is not the release it claims to be` };
  // the project: package.json's name, else the folder's name with its version or branch taken off ("Nexus-main" → nexus)
  let pj = null; const pf = files.find(f => f.rel === 'package.json'); if (pf) try { pj = JSON.parse(pf.content); } catch (_) {}
  const clean = (n) => String(n || '').toLowerCase().replace(/^@[^/]+\//, '').replace(/[^a-z0-9_-]+/g, '-').replace(/^[-_]+|[-_]+$/g, '');
  const fromFolder = clean(top.replace(/[\s_-]*v?\d+\.\d+\.\d+.*$/i, '').replace(/-(main|master|head)(-\d+)?$/i, ''));
  const project = (pj && clean(pj.name)) || fromFolder;
  if (!PROJECT.test(project)) return { ok: false, error: `no usable project name: package.json names none and the folder ${where} gives "${project}"` };
  return { ok: true, project, version: found.version, versionFrom: found.source, top, entries: entries.length, uncompressed: total, zip };
}

/** linkData(versionDir, dataDir) — make versionDir/data the junction/symlink to the persistent data folder; anything real that was there moves in first, never overwriting. */
function linkData(versionDir, dataDir) {
  fs.mkdirSync(dataDir, { recursive: true }); const link = path.join(versionDir, 'data'); const moved = [];
  let ls = null; try { ls = fs.lstatSync(link); } catch (_) {}
  if (ls && !ls.isSymbolicLink()) {
    const walk = (d, rel = '') => { for (const n of fs.readdirSync(d)) { const f = path.join(d, n), r = path.join(rel, n), s = fs.statSync(f);
      if (s.isDirectory()) walk(f, r); else { const to = path.join(dataDir, r); if (!fs.existsSync(to)) { fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(f, to); moved.push(r); } } } };
    walk(link); rmrf(link);
  } else if (ls) fs.unlinkSync(link);
  fs.symlinkSync(dataDir, link, 'junction');
  const ok = fs.lstatSync(link).isSymbolicLink() && fs.realpathSync(link) === fs.realpathSync(dataDir);
  if (!ok) throw new Error('the data link did not resolve to the persistent data folder');
  return { link, moved };
}

/**
 * importZip(root, zipPath, { sha256, sums, requireChecksum, project, limits }) → { ok, project, version, verified, already? } | { ok:false, error }
 * Order: inspect (nothing extracted) → checksum → same-version rule → extract to a temp folder → rename into place → data link → record. A failure leaves nothing half-installed.
 */
function importZip(root, zipPath, opts = {}) {
  const limits = { ...LIMITS, ...(opts.limits || {}) };
  const ins = inspect(zipPath, limits); if (!ins.ok) return ins;
  if (opts.project && opts.project !== ins.project) return { ok: false, error: `this zip is project "${ins.project}", not "${opts.project}"` };
  const sum = checksumFor(zipPath, opts); const actual = sha256File(zipPath);
  if (sum && sum.expected !== actual) return { ok: false, error: `checksum mismatch (${sum.source}): expected ${sum.expected.slice(0, 12)}…, the zip is ${actual.slice(0, 12)}…: refused, nothing was extracted` };
  if (!sum && opts.requireChecksum) return { ok: false, error: 'no checksum to verify this zip against (give --sha256, or put SHA256SUMS beside it): refused' };
  const paths = P(root, ins.project); const st = readState(root, ins.project); const have = st.versions[ins.version];
  if (have) {
    if (have.sha256 === actual && fs.existsSync(path.join(paths.versions, ins.version))) return { ok: true, already: true, project: ins.project, version: ins.version, verified: !!have.verified, note: 'this version is already installed (same content): nothing changed' };
    return { ok: false, error: `version ${ins.version} is already installed with different content (${String(have.sha256).slice(0, 12)}… vs ${actual.slice(0, 12)}…): refused, it will not be overwritten. Remove it first if it is the one you want to replace.` };
  }
  fs.mkdirSync(paths.versions, { recursive: true });
  const tmp = path.join(paths.versions, `.incoming-${process.pid}-${Date.now()}`); const dest = path.join(paths.versions, ins.version);
  try {
    fs.mkdirSync(tmp, { recursive: true }); ins.zip.extractAllTo(tmp, true);
    const got = ins.top ? path.join(tmp, ins.top) : tmp; if (!fs.existsSync(got)) throw new Error('extraction did not produce the release folder');
    if (!fs.existsSync(path.join(got, 'VERSION'))) fs.writeFileSync(path.join(got, 'VERSION'), ins.version + '\n');   // a GitHub zip has none; the installed folder says its version like a release does
    const link = linkData(got, paths.data);
    fs.renameSync(got, dest);
    st.versions[ins.version] = { sha256: actual, bytes: fs.statSync(zipPath).size, entries: ins.entries, verified: !!sum, verifiedBy: sum ? sum.source : null, importedAt: new Date().toISOString(), dataMoved: link.moved.length };
    writeState(root, ins.project, st);
    return { ok: true, project: ins.project, version: ins.version, verified: !!sum, entries: ins.entries, dataMoved: link.moved.length, note: sum ? `verified against ${sum.source}` : 'NOT verified: no checksum was given or found beside the zip' };
  } catch (e) { rmrf(dest); return { ok: false, error: `import failed and was cleaned up: ${e.message}` }; }
  finally { rmrf(tmp); }
}

/** list(root, project?) → every project's versions, newest first, with current/previous and whether each version's data link is intact. */
function list(root, project = null) {
  const dir = path.join(root, 'projects'); let names = []; try { names = fs.readdirSync(dir).filter(n => PROJECT.test(n)); } catch (_) {}
  if (project) names = names.filter(n => n === project);
  return names.map(name => { const st = readState(root, name), p = P(root, name);
    const versions = Object.keys(st.versions).sort((a, b) => cmpVer(b, a)).map(v => { const d = path.join(p.versions, v); let linked = false; try { linked = fs.realpathSync(path.join(d, 'data')) === fs.realpathSync(p.data); } catch (_) {}
      return { version: v, present: fs.existsSync(d), current: st.current === v, previous: st.previous === v, verified: !!st.versions[v].verified, dataLinked: linked, importedAt: st.versions[v].importedAt }; });
    const linked = st.linked ? { dir: st.linked.dir, at: st.linked.at, present: fs.existsSync(st.linked.dir), version: _versionOf(st.linked.dir), canRollBack: !!st.linked.lastBackup, updatedTo: st.linked.updatedTo || null } : null;   // MG35
    return { project: name, current: st.current, previous: st.previous, data: p.data, versions, linked }; });
}

/** remove(root, project, version) — moves it to trash/ (never deletes); refuses the current version. The record stays, marked removed, so nothing is silently forgotten. */
function remove(root, project, version) {
  const st = readState(root, project); if (!st.versions[version]) return { ok: false, error: `no version ${version} of ${project}` };
  if (st.current === version) return { ok: false, error: `${version} is the current version: switch first` };
  const p = P(root, project); const from = path.join(p.versions, version); fs.mkdirSync(p.trash, { recursive: true });
  const to = path.join(p.trash, `${version}-${Date.now()}`);
  if (fs.existsSync(from)) { try { fs.unlinkSync(path.join(from, 'data')); } catch (_) {} fs.renameSync(from, to); }   // the data link goes first: trash must never hold a path into the live data
  delete st.versions[version]; if (st.previous === version) st.previous = null; writeState(root, project, st);
  return { ok: true, moved: to };
}

/** scanInbox(root, opts) — import every .zip in inbox/: done ones move to inbox/done/, refused ones to inbox/failed/ with <name>.why.txt. "Replace the zip each time" = drop it here. */
function scanInbox(root, opts = {}) {
  const inbox = path.join(root, 'inbox'); fs.mkdirSync(inbox, { recursive: true }); const out = [];
  for (const n of fs.readdirSync(inbox).filter(n => /\.zip$/i.test(n)).sort()) {
    const f = path.join(inbox, n); const r = importZipRecorded(root, f, opts); /* 0.60.279 — a dropped zip's install is recorded too */ const sub = path.join(inbox, r.ok ? 'done' : 'failed'); fs.mkdirSync(sub, { recursive: true });
    fs.renameSync(f, path.join(sub, n)); if (!r.ok) fs.writeFileSync(path.join(sub, n + '.why.txt'), r.error + '\n');
    out.push({ file: n, ...r, zip: undefined });
  }
  return out;
}

function status(root) {
  const projects = list(root); let pending = 0; try { pending = fs.readdirSync(path.join(root, 'inbox')).filter(n => /\.zip$/i.test(n)).length; } catch (_) {}
  return { root, platform: process.platform, projects, inbox: { path: path.join(root, 'inbox'), pending } };
}

// 0.60.279 VE7 / COSA14 — James, 2026-10-29: "full changes, and versions have to be pushed to versionium?" (§17.12). Each install and remove
// is recorded in Versionium (cos/app/versionium.js: its own outbox, because the exe ships without lib). The act never waits on it.
// ── MG35 (cos/spec/cos-manager.spec MOD-COSA-LINK) — James, 2026-11-01: "need the exe for cos. its how were going to start nexus from now on".
// His Nexus is a git folder he updates in place, not a zip in this store: link() registers it. Nothing inside it is copied, moved or written.
function _versionOf(dir) { try { return fs.readFileSync(path.join(dir, 'VERSION'), 'utf8').trim() || null; } catch (_) { return null; } }
function link(root, project, folder) {
  if (!PROJECT.test(String(project || ''))) return { ok: false, error: `a project name is letters, digits and dashes: ${JSON.stringify(project)}` };
  const dir = path.resolve(String(folder || ''));
  if (!folder || !fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) return { ok: false, error: `no folder at ${dir}` };
  const missing = ['VERSION', path.join('lib', 'nexus', 'autopilot.js')].filter(f => !fs.existsSync(path.join(dir, f)));
  if (missing.length) return { ok: false, error: `${dir} is not a Nexus folder: it has no ${missing.join(' and no ')}` };
  const st = readState(root, project); st.linked = { dir, at: new Date().toISOString() }; writeState(root, project, st);
  const version = _versionOf(dir); _rec(root, { op: 'link', project, version, detail: { dir } });
  return { ok: true, project, dir, version };
}
function unlink(root, project) {
  const st = readState(root, project); if (!st.linked) return { ok: true, note: 'no folder was linked' };
  const was = st.linked; delete st.linked; writeState(root, project, st); _rec(root, { op: 'unlink', project, version: _versionOf(was.dir), detail: { dir: was.dir } });
  return { ok: true, unlinked: was.dir, note: 'the folder itself is untouched' };
}

function _rec(root, entry) { try { require('./versionium.js').record(root, entry).catch(() => {}); } catch (_) {} }
const _importZip = importZip, _remove = remove;
function importZipRecorded(root, zipPath, opts = {}) {
  const r = _importZip(root, zipPath, opts);
  if (r && r.ok && !r.already) _rec(root, { op: 'install', project: r.project, version: r.version, outcome: r.verified ? 'ok' : 'ok (not verified: no checksum)', sha256: (readState(root, r.project).versions[r.version] || {}).sha256 || null, detail: { entries: r.entries, dataMoved: r.dataMoved } });
  return r;
}
function removeRecorded(root, project, version) {
  const r = _remove(root, project, version);
  if (r && r.ok) _rec(root, { op: 'remove', project, version, detail: { movedTo: r.moved } });
  return r;
}

// ── 2026-12-11 (COS 0.13.0) — a dropped zip updates the linked folder ──
// James, 2026-12-11, with the window showing "nexus 0.60.892 is installed, but NOT verified … It has not been started" while his linked
// 0.60.889 ran: "NEED THE MANUAL UPDATER TO WORK. LIKE THE DRAG AND DROP". The cause: start() runs a linked folder before any zip version
// (MG35), so a dropped zip was installed beside it and switching to it changed nothing he runs. Now, with a folder linked, switching to an
// installed version copies it over the linked folder:
//   - every <name>/data/ folder, node_modules/ and .git/ are left alone: they are his state, not the release's;
//   - a file is written only when its bytes differ; the one it replaces is kept first in projects/<p>/linked-backups/<when>/files/;
//   - nothing is deleted (§0.3); files the release adds are listed, so a roll back removes them;
//   - <when>/changes lists each path, one line: "changed <path>" or "added <path>" (plain text).
const SKIP_DIRS = new Set(['data', 'node_modules', '.git']);
function _walk(dir, rel = '', out = []) {
  let ents = []; try { ents = fs.readdirSync(path.join(dir, rel), { withFileTypes: true }); } catch (_) { return out; }
  for (const e of ents) {
    const r = rel ? rel + '/' + e.name : e.name;
    if (e.isDirectory()) { if (!SKIP_DIRS.has(e.name)) _walk(dir, r, out); }
    else if (e.isFile()) out.push(r);
  }
  return out;
}
function _same(a, b) { try { const x = fs.statSync(a), y = fs.statSync(b); if (x.size !== y.size) return false; return fs.readFileSync(a).equals(fs.readFileSync(b)); } catch (_) { return false; } }

/** updateLinked(root, project, version) → { ok, from, to, changed, added, backup } | { ok:false, error } */
function updateLinked(root, project, version) {
  const st = readState(root, project); if (!st.linked) return { ok: false, error: `${project} has no linked folder` };
  const dest = st.linked.dir, src = path.join(P(root, project).versions, version);
  if (!fs.existsSync(dest)) return { ok: false, error: `the linked folder is gone: ${dest}` };
  if (!fs.existsSync(src)) return { ok: false, error: `${version} is not installed` };
  const from = _versionOf(dest), when = new Date().toISOString().replace(/[:.]/g, '-');
  const bdir = path.join(P(root, project).project, 'linked-backups', when);
  const changed = [], added = [];
  try {
    for (const rel of _walk(src)) {
      const a = path.join(src, rel), b = path.join(dest, rel);
      if (fs.existsSync(b)) {
        if (_same(a, b)) continue;
        const keep = path.join(bdir, 'files', rel); fs.mkdirSync(path.dirname(keep), { recursive: true }); fs.copyFileSync(b, keep);
        changed.push(rel);
      } else added.push(rel);
      fs.mkdirSync(path.dirname(b), { recursive: true }); fs.copyFileSync(a, b);
    }
  } catch (e) {
    fs.mkdirSync(bdir, { recursive: true });
    fs.writeFileSync(path.join(bdir, 'changes'), changed.map(r => 'changed ' + r).concat(added.map(r => 'added ' + r)).join('\n') + '\n');
    return { ok: false, error: `the update stopped part way (${e.message}); ${changed.length + added.length} files were written, each one kept in ${bdir}: roll back restores them`, backup: bdir };
  }
  fs.mkdirSync(bdir, { recursive: true });
  fs.writeFileSync(path.join(bdir, 'changes'), `from ${from || '?'}\nto ${version}\n` + changed.map(r => 'changed ' + r).concat(added.map(r => 'added ' + r)).join('\n') + '\n');
  st.linked.updatedTo = version; st.linked.updatedAt = new Date().toISOString(); st.linked.lastBackup = bdir; writeState(root, project, st);
  _rec(root, { op: 'update-linked', project, version, detail: { dir: dest, from, changed: changed.length, added: added.length, backup: bdir } });
  return { ok: true, from, to: version, dir: dest, changed: changed.length, added: added.length, backup: bdir };
}

/** rollbackLinked(root, project) → the linked folder as it was before its last update: changed files restored, added ones removed */
function rollbackLinked(root, project) {
  const st = readState(root, project); if (!st.linked) return { ok: false, error: `${project} has no linked folder` };
  const bdir = st.linked.lastBackup; if (!bdir || !fs.existsSync(path.join(bdir, 'changes'))) return { ok: false, error: 'no update of the linked folder to roll back' };
  const dest = st.linked.dir; let restored = 0, removed = 0;
  for (const line of fs.readFileSync(path.join(bdir, 'changes'), 'utf8').split('\n')) {
    const m = /^(changed|added) (.+)$/.exec(line); if (!m) continue;
    const b = path.join(dest, m[2]);
    if (m[1] === 'changed') { fs.copyFileSync(path.join(bdir, 'files', m[2]), b); restored++; }
    else { try { fs.rmSync(b, { force: true }); removed++; } catch (_) {} }
  }
  delete st.linked.lastBackup; st.linked.rolledBackAt = new Date().toISOString(); writeState(root, project, st);
  _rec(root, { op: 'rollback-linked', project, version: _versionOf(dest), detail: { dir: dest, restored, removed, backup: bdir } });
  return { ok: true, version: _versionOf(dest), restored, removed, backup: bdir };
}

module.exports = { MODULE_ID, LIMITS, defaultRoot, checksumFor, inspect, importZip: importZipRecorded, linkData, link, unlink, list, remove: removeRecorded, scanInbox, status, cmpVer, updateLinked, rollbackLinked };
