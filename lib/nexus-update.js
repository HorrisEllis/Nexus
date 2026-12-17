'use strict';
/**
 * lib/nexus-update.js — is there a newer Nexus on GitHub, what is in it, and bring it in (reversibly).
 * component_id: nexus.lib.nexus-update
 * Map: docs/2026-10-25-nexus-update-phasemap.spec (UP1, UP2; UP5 the COS driver is the end state)
 *
 * James, 2026-10-25: "can we make a tool for the copilot (remmber copilot is meant to be a hat.) like a update tool using github?"
 * · on how an update lands: "first one but the second one needs to be the end state" (git clone now, COS later — UP_D1).
 *
 * One interface over drivers, so the tool, its rows and its page stay the same when the COS driver lands:
 *   detect({ root })                → { driver: 'git' | 'cos' | 'folder', root, why }
 *   check({ root, fetch, branch })  → { ok, driver, current, latest, behind, ahead, releases:[{ version, quote }], systems, lockChanged, plan }
 *   apply({ root, confirm, by })    → { ok, from, to, archived, npm, restart } — fast-forward only, data collisions archived first
 *   rollback({ root, confirm, by }) → { ok, from, to, npm, restart } — back to the commit the last update came from
 *   history({ root })               → [rows], newest first
 * Git reaches GitHub (origin); nothing here holds a token. Restarting is the person's (UP_D2): results name what to restart.
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const MODULE_ID = 'nexus.lib.nexus-update';
const VERSION = '1.0.0';
const ROOT = path.resolve(__dirname, '..');
const DATA_RE = /(^|\/)data\//;   // a tracked file Nexus rewrites while it runs (UP_D3)

const cmp = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0); return 0; };
// 0.60.541 — his screenshot, 2026-11-14: an empty "C:\\Program Files\\Git\\cmd\\git.exe" window opened over COS while it checked GitHub. Git runs with
// no window of its own (windowsHide), and never waits on a prompt nobody can answer (GIT_TERMINAL_PROMPT=0, GCM non-interactive).
const GIT_ENV = { ...process.env, GIT_TERMINAL_PROMPT: '0', GCM_INTERACTIVE: 'never' };
// 2026-11-15 UPA1 — his Updates page, every check: "an unzipped release folder (no .git yet)" though the check runs the attach. Read of the code: COS's
// manager runs as the Windows service (LocalSystem); his Nexus folder is owned by him, and git refuses a repository owned by another user ("detected
// dubious ownership"), so every git call in the folder fails, detect() sees no origin, attachInPlace() sees .git and does nothing — a loop that says
// the same line for ever. Each call now trusts exactly this folder (safe.directory on the command line: no global config written, nothing else trusted).
const _safe = (root) => ['-c', `safe.directory=${String(root).replace(/\\/g, '/')}`];
function git(root, args, { timeout = 60000 } = {}) {
  args = [..._safe(root), ...args];
  return execFileSync('git', args, { cwd: root, encoding: 'utf8', timeout, stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024, windowsHide: true, env: GIT_ENV }).trim();
}
/** plain(error) — git's words for a failed fetch, said plainly with the fix (0.60.541; his screenshot of 2026-11-14: OutOfMemoryException, terminal prompts disabled) */
function plain(e) { const t = String(e || '');
  if (/OutOfMemory/i.test(t)) return `Git's sign-in helper ran out of memory (the PC is short of free memory). Close some apps and press Check GitHub now again. (git said: ${t})`;
  if (/could not read Username|Authentication failed|terminal prompts disabled|403|401/i.test(t)) return `GitHub needs your sign-in once: open PowerShell and run  git -C "<this Nexus folder>" fetch origin main  and sign in in the window that opens; then press Check GitHub now. (git said: ${t})`;
  if (/Could not resolve host|unable to access|timed out/i.test(t)) return `GitHub could not be reached (no network, or it is blocked). (git said: ${t})`;
  return t; }
const tryGit = (root, args, o) => { try { return { ok: true, out: git(root, args, o) }; } catch (e) { return { ok: false, error: String((e.stderr && e.stderr.toString()) || e.message).trim().split('\n').slice(-3).join(' ') }; } };
const _raw = (root, args) => execFileSync('git', [..._safe(root), ...args], { cwd: root, encoding: 'utf8', timeout: 60000, stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024, windowsHide: true, env: GIT_ENV });
const lines = (s) => String(s || '').split('\n').map(x => x.trim()).filter(Boolean);
const histFile = (root) => path.join(root, 'data', 'update', 'history.jsonl');

/** detect({ root }) — which driver can update this install */
function detect({ root = ROOT } = {}) {
  const norm = root.replace(/\\/g, '/');
  if (/\/projects\/nexus\/versions\/\d+\.\d+\.\d+\/?$/.test(norm)) return { driver: 'cos', root, why: 'this Nexus is a version in the COS store: COS updates it (COSA7, then switch) — the COS driver is UP5, not wired into this tool yet; use the COS app' };
  if (fs.existsSync(path.join(root, '.git'))) {
    const o = tryGit(root, ['remote', 'get-url', 'origin']);
    if (o.ok) return { driver: 'git', root, why: 'a git clone with an origin' };
    // UPA1 — a .git with no readable origin (an attach cut short, or git refusing the folder) is said with git's own words, never as "no .git yet"
    return { driver: 'broken-git', root, why: `this folder has a .git, but git cannot read its GitHub origin (${plain(o.error)}). The next check repairs it: it adds the origin and finishes attaching.` };
  }
  return { driver: 'folder', root, why: 'an unzipped release folder (no .git yet): the first check attaches it to GitHub in place (git init + its release commit; no file is touched) — or `node lib/nexus-update.js adopt <this folder> --yes` from a fresh clone' };
}

function _versionAt(root, ref) { const r = tryGit(root, ['show', `${ref}:VERSION`]); return r.ok ? r.out.trim() : null; }
/** each release newer than `current` in origin's lib/version.js, with his opening words (lineOf/quoteOf, the release record's own parser) */
function _releasesBetween(root, ref, current) {
  const R = require('./release-version.js');   // 0.60.277 VS1 — the version-line parsers are lib's (lib/version.js is lib's file)
  const src = tryGit(root, ['show', `${ref}:lib/version.js`]); if (!src.ok) return [];
  const seen = new Map();
  for (const l of src.out.split('\n')) { const m = R.lineOf(l); if (m && !seen.has(m.version)) seen.set(m.version, m); }
  return [...seen.values()].filter(m => !current || cmp(m.version, current) > 0).sort((a, b) => cmp(b.version, a.version))
    .map(m => ({ version: m.version, quote: R.quoteOf(m.body), changelog: `CHANGELOG-${m.version}.md` }));
}
// what a fast-forward to `ref` meets in this working tree
function _plan(root, ref) {
  const changed = new Set(lines(tryGit(root, ['diff', '--name-only', 'HEAD', ref]).out));
  const added = new Set(lines(tryGit(root, ['diff', '--name-only', '--diff-filter=A', 'HEAD', ref]).out));
  // porcelain lines start with a two-column status (' M file'): read them untrimmed, or the first column is lost
  const st = tryGit(root, ['status', '--porcelain']);
  const status = (st.ok ? _raw(root, ['status', '--porcelain']) : '').split('\n').filter(l => l.length > 3).map(l => ({ code: l.slice(0, 2), file: l.slice(3).replace(/^"|"$/g, '') }));
  const modified = status.filter(s => s.code !== '??' && changed.has(s.file)).map(s => s.file);
  const untrackedHit = status.filter(s => s.code === '??' && added.has(s.file)).map(s => s.file);
  const hits = [...modified.map(f => ({ file: f, kind: 'modified' })), ...untrackedHit.map(f => ({ file: f, kind: 'untracked' }))];
  const archive = hits.filter(h => DATA_RE.test(h.file));
  const blocks = hits.filter(h => !DATA_RE.test(h.file));
  return { archive, blocks, keptLocal: status.filter(s => s.code !== '??' && !changed.has(s.file)).map(s => s.file).length };
}
const _systems = (files) => [...new Set(files.filter(f => f.includes('/')).map(f => f.split('/')[0]).filter(Boolean))].sort();   // folders only (a root file like VERSION is no system)

/** check({ root, fetch, branch }) — reads GitHub through git; changes nothing in the working tree */
function check({ root = ROOT, fetch = true, branch = 'main', attach = true } = {}) {
  let d = detect({ root });
  // §UP6 0.60.254 — James, 2026-10-26: "should be automatic". An unzipped folder is made updatable where it is (attachInPlace)
  let attached = null;
  if ((d.driver === 'folder' || d.driver === 'broken-git') && attach) {
    attached = attachInPlace({ root });
    if (!attached.ok) return { ok: false, driver: 'folder', error: attached.error, current: attached.version || null };
    d = detect({ root });
  }
  if (d.driver !== 'git') return { ok: false, driver: d.driver, error: d.why, current: (() => { try { return fs.readFileSync(path.join(root, 'VERSION'), 'utf8').trim(); } catch (_) { return null; } })() };
  // 2026-11-01 UP13 — his Updates page: "read ECONNRESET". A connection dropped mid-fetch is tried once more after 3 s; any other failure is said at once
  if (fetch) { let f = tryGit(root, ['fetch', '--quiet', 'origin', branch], { timeout: 120000 });
    if (!f.ok && /ECONNRESET|ETIMEDOUT|ECONNABORTED|Connection reset|timed out|early EOF|unexpected disconnect/i.test(f.error)) { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 3000); f = tryGit(root, ['fetch', '--quiet', 'origin', branch], { timeout: 120000 }); }
    if (!f.ok) return { ok: false, driver: 'git', error: `could not reach GitHub (git fetch origin ${branch}): ${plain(f.error)}`, raw: f.error }; }
  const ref = `origin/${branch}`;
  if (!tryGit(root, ['rev-parse', '--verify', ref]).ok) return { ok: false, driver: 'git', error: `${ref} is not known here — fetch it first` };
  const current = _versionAt(root, 'HEAD'), latest = _versionAt(root, ref);
  const behind = +tryGit(root, ['rev-list', '--count', `HEAD..${ref}`]).out || 0, ahead = +tryGit(root, ['rev-list', '--count', `${ref}..HEAD`]).out || 0;
  const files = lines(tryGit(root, ['diff', '--name-only', 'HEAD', ref]).out);
  return { ok: true, driver: 'git', ...(attached && attached.action === 'attached' ? { attached } : {}), branch, current, latest, head: tryGit(root, ['rev-parse', 'HEAD']).out, remote: tryGit(root, ['rev-parse', ref]).out,
    behind, ahead, upToDate: behind === 0, releases: _releasesBetween(root, ref, current), files: files.length, systems: _systems(files),
    lockChanged: files.includes('package-lock.json'), plan: _plan(root, ref),
    local: ahead > 0 ? _local(root, ref) : null,
    can: behind === 0 ? 'nothing to update' : ahead > 0 ? `diverged: ${ahead} local commit(s) not on GitHub — keep them on a branch and update (keep-local), or merge them yourself (git pull)` : null };
}

// CE3 — the local commits GitHub lacks, and how many it already has by content (git cherry: '-' = an equal change is on GitHub)
function _local(root, ref) {
  const rows = lines(tryGit(root, ['cherry', '-v', ref, 'HEAD']).out).map(l => ({ onGitHub: l[0] === '-', commit: l.slice(2, 12), subject: l.slice(43).trim() }));
  return { count: rows.length, onGitHub: rows.filter(r => r.onGitHub).length, commits: rows.slice(0, 20) };
}

function _record(root, row) {
  const f = histFile(root); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.appendFileSync(f, JSON.stringify({ at: new Date().toISOString(), ...row }) + '\n');
  _toVersionium(root, row);
}
// 0.60.278 VE3 — James, 2026-10-29: "full changes, and versions have to be pushed to versionium?" (§17.12). Every update, rollback and
// adoption is recorded in Versionium too: from → to (commit and version), how, and the files it changed (git diff --name-status between
// the two commits). The files' content is in the nexus-self tree snapshot the next sync records under the new version. Buffered when
// Versionium is down (lib/versionium-record.js); the update never waits on it.
function _toVersionium(root, row) {
  try {
    const from = row.from || {}, to = row.to || {};
    let files = null;
    if (from.commit && to.commit && from.commit !== to.commit) {
      const d = tryGit(root, ['diff', '--name-status', from.commit, to.commit]);
      if (d.ok) files = lines(d.out).slice(0, 5000).map(l => { const [st, ...p] = l.split('\t'); return { op: st, path: p.join(' → ') }; });
    }
    const verb = { update: 'updated', rollback: 'rolled back' }[row.kind] || row.kind;
    return require('./versionium-record.js').record({ kind: `nexus.update.${row.kind || 'update'}`, message: `Nexus ${verb} ${from.version || '?'} → ${to.version || '?'}${row.by ? ` (by ${row.by})` : ''}`,
      change: { ...row, files, filesNote: files ? 'the content: the nexus-self tree snapshot recorded under the new version' : 'no git range: the tree snapshot carries the change' },
      causedBy: `nexus-update:${row.kind}`, by: row.by || null, version: to.version || null }).catch(() => null);
  } catch (_) { return null; }
}
/** history({ root }) — every update and rollback, newest first */
function history({ root = ROOT } = {}) {
  try { return fs.readFileSync(histFile(root), 'utf8').split('\n').filter(Boolean).map(l => { try { return JSON.parse(l); } catch (_) { return null; } }).filter(Boolean).reverse(); } catch (_) { return []; }
}
function _npm(root, run, lockChanged = run) {
  if (!run) return { ran: false, why: lockChanged ? 'package-lock.json changed, npm install was not run here — run it before restarting' : 'package-lock.json did not change' };
  try { const out = execFileSync(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['install', '--no-audit', '--no-fund'], { cwd: root, encoding: 'utf8', timeout: 15 * 60000, stdio: ['ignore', 'pipe', 'pipe'], shell: process.platform === 'win32' }); return { ran: true, ok: true, tail: lines(out).slice(-3) }; }
  catch (e) { return { ran: true, ok: false, error: String((e.stderr && e.stderr.toString()) || e.message).trim().split('\n').slice(-4).join(' ') }; }
}
const RESTART_NOTE = 'restart the systems whose files changed (Updates page, or `npm run start:all` again); a change to lib/ or the autopilot needs the whole Nexus restarted';

/** apply({ root, confirm, by, branch, fetch }) — fast-forward to origin; his data collisions archived first (UP_D3) */
// UP14 (2026-11-10) — James: "I need the update to be able to pull the latest version. If there's a conflict, prompt me to ask if I want to fix
// it or not." A conflict is what kept the update from going through before: edits here to files GitHub also changed, or commits here GitHub lacks.
// It is said as one ask (ask: 'conflict'); his yes is resolve: 'fix' — everything of his is kept on a branch local/<date> (his edits committed
// there, his commits with them), then the folder takes GitHub's version (git reset --keep, which refuses rather than overwrite). Nothing is lost;
// later updates fast-forward again. His no leaves the folder as it is.
function _conflict(c) {
  const files = c.plan.blocks.map(b => b.file), commits = c.ahead > 0 ? c.ahead : 0;
  if (!files.length && !commits) return null;
  const said = [files.length ? `${files.length} file${files.length > 1 ? 's' : ''} changed here and on GitHub (${files.slice(0, 8).join(', ')}${files.length > 8 ? ' …' : ''})` : null,
    commits ? `${commits} commit${commits > 1 ? 's' : ''} here that GitHub does not have` : null].filter(Boolean).join('; ');
  return { files, commits, local: c.local || null, text: said, fix: 'keep yours on a branch local/<date> (nothing lost), then take GitHub\'s version' };
}
const _stamp = () => new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
const _ID = ['-c', 'user.name=Nexus update', '-c', 'user.email=update@nexus.local'];   // a commit the tool makes says so, whoever is configured
// his side of a conflict, kept: a branch at HEAD, with his edits to the conflicting files committed on it; the folder left on its own branch
function _keepMine(root, c) {
  const name = `local/${_stamp()}`, files = c.plan.blocks.map(b => b.file);
  const b = tryGit(root, ['branch', name, 'HEAD']); if (!b.ok) return { ok: false, error: `could not keep your work on ${name}: ${b.error}` };
  if (!files.length) return { ok: true, keptOn: name, files };
  const cur = tryGit(root, ['symbolic-ref', '-q', '--short', 'HEAD']); const back = cur.ok && cur.out ? cur.out : c.head;
  for (const a of [['checkout', '-q', name], ['add', '--', ...files], [..._ID, 'commit', '-q', '--no-verify', '-m', `kept before the update to ${c.latest}: your edits to ${files.length} file(s)`], ['checkout', '-q', back]]) {
    const r = tryGit(root, a);
    if (!r.ok) { tryGit(root, ['checkout', '-q', back]); return { ok: false, error: `could not keep your edits on ${name} (git ${a.find(x => !x.startsWith('-') && !x.includes('=')) }): ${r.error}`, keptOn: name }; }
  }
  return { ok: true, keptOn: name, files };
}
// UP14 — a backup when Idearium does not answer, on his yes (ask: 'no-backup'): a branch backup/<date> at this commit, and every uncommitted edit
// as a patch in _archive/update/<date>-backup/local.patch
function gitBackup({ root = ROOT, why = '' } = {}) {
  const st = _stamp(), name = `backup/${st}`;
  const b = tryGit(root, ['branch', name, 'HEAD']); if (!b.ok) return { ok: false, error: `could not make the git backup ${name}: ${b.error}` };
  let patch = null;
  try { const d = _raw(root, ['diff', 'HEAD', '--binary']); if (d.trim()) { const f = path.join(root, '_archive', 'update', `${st}-backup`, 'local.patch'); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, d); patch = path.relative(root, f); } }
  catch (e) { return { ok: false, error: `could not save your uncommitted edits for the backup: ${e.message}` }; }
  return { ok: true, snapshot: `git:${name}`, created: true, kind: 'git', branch: name, patch, why };
}

function apply({ root = ROOT, confirm = false, by = 'person', branch = 'main', fetch = true, runNpm = true, backup = null, resolve = null } = {}) {
  if (confirm !== true) return { ok: false, needsConfirm: true, error: 'apply changes Nexus\'s code: pass confirm:true once the person has said yes (check shows what it brings)' };
  const c = check({ root, fetch, branch }); if (!c.ok) return c;
  if (c.behind === 0) return { ok: true, action: 'none', why: 'already up to date', current: c.current };
  const conflict = _conflict(c);
  if (conflict && resolve !== 'fix') {
    const error = c.plan.blocks.length ? `local changes to code the update also changes — commit or set them aside first: ${c.plan.blocks.map(b => b.file).slice(0, 12).join(', ')}${c.plan.blocks.length > 12 ? ' …' : ''}` : c.can;
    return { ok: false, ask: 'conflict', conflict, error, ahead: c.ahead, blocks: c.plan.blocks };
  }
  // 2026-11-01 UP13 (docs/nexus-update.spec MOD-UP-APPLY-BACKED, UPS-001) — James: "make sure it hooks into idearium versionium, to backup the system".
  // No backup, no update (REVERSIBILITY): the backup is Idearium's snapshot of the whole tree (applyBacked takes it), named on the row.
  if (!backup || backup.ok !== true || !backup.snapshot) return { ok: false, ask: 'no-backup', error: `no backup of Nexus was taken${backup && backup.error ? `: ${backup.error}` : ''} — not updating (a backup comes before every update; Idearium takes it: POST /api/nexus-self/backup)`, backup: backup || null };
  let kept = null;
  if (conflict) { kept = _keepMine(root, c); if (!kept.ok) return kept; }
  const aside = _setAside(root, c.plan); if (!aside.ok) return { ...aside, keptOn: kept && kept.keptOn };
  const { archived, archDir } = aside;
  const m = conflict ? tryGit(root, ['reset', '--keep', `origin/${branch}`], { timeout: 120000 }) : tryGit(root, ['merge', '--ff-only', `origin/${branch}`], { timeout: 120000 });
  if (!m.ok) return { ok: false, error: `${conflict ? 'git reset --keep refused (nothing was overwritten)' : 'fast-forward refused'}: ${m.error}`, archived, archivedTo: archived.length ? archDir : null, keptOn: kept && kept.keptOn };
  const npm = _npm(root, runNpm && c.lockChanged, c.lockChanged);
  const row = { kind: 'update', by, backup: { snapshot: backup.snapshot, created: !!backup.created, files: backup.files ?? null, ...(backup.patch ? { patch: backup.patch } : {}) }, from: { commit: c.head, version: c.current }, to: { commit: c.remote, version: c.latest }, archived, archivedTo: archived.length ? path.relative(root, archDir) : null, npm, systems: c.systems,
    ...(kept ? { fixed: { keptOn: kept.keptOn, files: kept.files, commits: conflict.commits } , keptOn: kept.keptOn } : {}) };
  _record(root, row);
  return { ok: true, action: 'updated', ...row, releases: c.releases, restart: { systems: c.systems, note: RESTART_NOTE } };
}

/** applyBacked(opts) — UP13: the backup first, then apply. backupFn: Idearium's own route passes its in-process snapshot; every other
 *  process asks Idearium's route (§5.15: the store is Idearium's). Nothing to update → no backup taken. */
async function applyBacked(opts = {}) {
  const { root = ROOT, confirm = false, by = 'person', branch = 'main', fetch = true, backupFn = null, resolve = null, backupWith = null } = opts;
  if (confirm !== true) return apply(opts);   // the confirm gate says it
  const c = check({ root, fetch, branch }); if (!c.ok) return c;
  if (c.behind === 0) return { ok: true, action: 'none', why: 'already up to date', current: c.current };
  if (_conflict(c) && resolve !== 'fix') return apply({ ...opts, fetch: false });   // UP14: the conflict is asked before any backup is taken
  const why = `before update ${c.current} → ${c.latest}`;
  let backup;
  if (backupWith === 'git') backup = gitBackup({ root, why });   // UP14: his yes to a git backup when Idearium did not answer
  else {
    try { backup = backupFn ? await backupFn({ by, why }) : await require('./nexus-client.js').call('idearium', 'POST', '/api/nexus-self/backup', { by, why }, { timeout: 300000 }); }
    catch (e) { backup = { ok: false, error: `Idearium did not answer (${e.message})` }; }
  }
  return apply({ ...opts, fetch: false, backup });
}

// his data that an update would overwrite, copied to _archive/update/<stamp>/ and set back to the commit's copy first (UP_D3); apply and
// keepLocal both use it (CE3, 2026-11-02)
function _setAside(root, plan) {
  const archDir = path.join(root, '_archive', 'update', new Date().toISOString().replace(/[:.]/g, '-'));
  const archived = [];
  for (const h of plan.archive) {
    const src = path.join(root, h.file), dst = path.join(archDir, h.file);
    fs.mkdirSync(path.dirname(dst), { recursive: true }); fs.copyFileSync(src, dst); archived.push(h.file);
    if (h.kind === 'modified') { const r = tryGit(root, ['checkout', '--', h.file]); if (!r.ok) return { ok: false, error: `could not set ${h.file} aside: ${r.error}`, archivedTo: archDir }; }
    else fs.rmSync(src, { force: true });
  }
  return { ok: true, archived, archDir };
}

/**
 * keepLocal({ root, confirm, by, branch, fetch, backup }) — CE3 (docs/2026-11-02-cos-enterprise-phasemap.spec CE_D1). James, 2026-11-02: "so i
 * can update nexus automatically". An update blocked by local commits ("diverged") moves on without losing them: each local commit is kept on
 * a branch local/<stamp>, his data the update collides with is set aside (as apply does), and the folder goes to GitHub's commit with
 * git reset --keep, which refuses rather than overwrite an uncommitted change. A backup comes first, as for apply (UP13).
 */
function keepLocal({ root = ROOT, confirm = false, by = 'person', branch = 'main', fetch = true, backup = null, runNpm = true } = {}) {
  if (confirm !== true) return { ok: false, needsConfirm: true, error: 'keep-local moves this folder to GitHub\'s commit: pass confirm:true once the person has said yes (the local commits are kept on a branch)' };
  const c = check({ root, fetch, branch }); if (!c.ok) return c;
  if (!(c.ahead > 0)) return { ok: true, action: 'none', why: 'no local commits to keep', current: c.current };
  if (c.plan.blocks.length) return { ok: false, error: `uncommitted edits to code GitHub's commit also changes — commit or set them aside first: ${c.plan.blocks.map(b => b.file).slice(0, 12).join(', ')}`, blocks: c.plan.blocks };
  if (!backup || backup.ok !== true || !backup.snapshot) return { ok: false, error: `no backup of Nexus was taken${backup && backup.error ? `: ${backup.error}` : ''} — not moving (a backup comes before every update)`, backup: backup || null };
  const name = `local/${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}`;
  const b = tryGit(root, ['branch', name, 'HEAD']); if (!b.ok) return { ok: false, error: `could not keep the local commits on ${name}: ${b.error}` };
  const aside = _setAside(root, c.plan); if (!aside.ok) return { ...aside, keptOn: name };
  const r = tryGit(root, ['reset', '--keep', `origin/${branch}`], { timeout: 120000 });
  if (!r.ok) return { ok: false, error: `git reset --keep refused (nothing was overwritten): ${r.error}`, keptOn: name, archived: aside.archived };
  const npm = _npm(root, runNpm && c.lockChanged, c.lockChanged);
  const row = { kind: 'keep-local', by, backup: { snapshot: backup.snapshot }, keptOn: name, local: c.local, from: { commit: c.head, version: c.current }, to: { commit: c.remote, version: c.latest }, archived: aside.archived, archivedTo: aside.archived.length ? path.relative(root, aside.archDir) : null, npm, systems: c.systems };
  _record(root, row);
  return { ok: true, action: 'kept-local', ...row, releases: c.releases, restart: { systems: c.systems, note: RESTART_NOTE } };
}
async function keepLocalBacked(opts = {}) {
  const { root = ROOT, confirm = false, by = 'person', branch = 'main', fetch = true, backupFn = null } = opts;
  if (confirm !== true) return keepLocal(opts);
  const c = check({ root, fetch, branch }); if (!c.ok) return c;
  if (!(c.ahead > 0)) return { ok: true, action: 'none', why: 'no local commits to keep', current: c.current };
  let backup;
  try { backup = backupFn ? await backupFn({ by, why: `before keep-local ${c.current} → ${c.latest}` }) : await require('./nexus-client.js').call('idearium', 'POST', '/api/nexus-self/backup', { by, why: `before keep-local ${c.current} → ${c.latest}` }, { timeout: 300000 }); }
  catch (e) { backup = { ok: false, error: `Idearium did not answer (${e.message})` }; }
  return keepLocal({ ...opts, fetch: false, backup });
}

/** rollback({ root, confirm, by }) — back to the commit the last update came from (git reset --keep refuses to drop local edits) */
function rollback({ root = ROOT, confirm = false, by = 'person', runNpm = true } = {}) {
  if (confirm !== true) return { ok: false, needsConfirm: true, error: 'rollback changes Nexus\'s code: pass confirm:true once the person has said yes' };
  if (detect({ root }).driver !== 'git') return { ok: false, error: detect({ root }).why };
  const head = tryGit(root, ['rev-parse', 'HEAD']).out;
  const last = history({ root }).find(r => r.kind === 'update' && r.to && r.to.commit === head);
  if (!last) return { ok: false, error: 'the running commit did not come from an update this tool made — nothing to roll back to (history shows what it did)' };
  const lockDiffers = lines(tryGit(root, ['diff', '--name-only', head, last.from.commit]).out).includes('package-lock.json');
  const files = lines(tryGit(root, ['diff', '--name-only', head, last.from.commit]).out);
  const r = tryGit(root, ['reset', '--keep', last.from.commit]);
  if (!r.ok) return { ok: false, error: `rollback refused (local changes in the way): ${r.error}` };
  const npm = _npm(root, runNpm && lockDiffers, lockDiffers);
  const row = { kind: 'rollback', by, from: { commit: head, version: last.to.version }, to: { commit: last.from.commit, version: last.from.version }, npm, systems: _systems(files), note: last.archivedTo ? `the data files that update archived are still in ${last.archivedTo}` : null };
  _record(root, row);
  return { ok: true, action: 'rolled-back', ...row, restart: { systems: row.systems, note: RESTART_NOTE } };
}

/**
 * adopt({ root, from, confirm }) — the one-time move from an unzipped release folder into this clone (UP_D1's "first one"): his
 * STATE comes across, never code. A file is copied when the clone ignores its path (Cortex's memory stores, ledgers, .env — the
 * clone has none of it) or when it is a tracked file under a data/ folder (his runtime version, not the release's snapshot). The
 * clone's own copy of a tracked data file is kept in _archive/update/<ts>-adopt/ first. The old folder is only read.
 */
function adopt({ root = ROOT, from, confirm = false, by = 'person' } = {}) {
  if (confirm !== true) return { ok: false, needsConfirm: true, error: 'adopt writes his data into this clone: pass confirm:true once the person has said yes' };
  if (detect({ root }).driver !== 'git') return { ok: false, error: 'adopt runs in the git clone (the folder the data goes INTO)' };
  const src = path.resolve(String(from || ''));
  if (!from || !fs.existsSync(path.join(src, 'VERSION'))) return { ok: false, error: `${from || '(no folder)'} is not a Nexus folder (no VERSION in it)` };
  if (src === path.resolve(root)) return { ok: false, error: 'that is this clone' };
  const files = [];
  (function walk(d, rel) {
    let es = []; try { es = fs.readdirSync(d, { withFileTypes: true }); } catch (_) { return; }
    for (const e of es) {
      if (e.name === 'node_modules' || e.name === '.git') continue;
      const r = rel ? `${rel}/${e.name}` : e.name;
      if (e.isDirectory()) walk(path.join(d, e.name), r); else if (e.isFile()) files.push(r);
    }
  })(src, '');
  const tracked = new Set(lines(tryGit(root, ['ls-files']).out));
  const untracked = files.filter(f => !tracked.has(f));
  let ignored = new Set();
  if (untracked.length) {
    try { ignored = new Set(lines(execFileSync('git', [..._safe(root), 'check-ignore', '--stdin'], { cwd: root, input: untracked.join('\n'), encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, windowsHide: true, env: GIT_ENV }))); }
    catch (e) { if (e.status !== 1) return { ok: false, error: `git check-ignore failed: ${e.message}` }; }   // status 1 = none ignored
  }
  const take = files.filter(f => ignored.has(f) || (tracked.has(f) && DATA_RE.test(f)));
  const stamp = `${new Date().toISOString().replace(/[:.]/g, '-')}-adopt`;
  let kept = 0;
  for (const f of take) {
    const dst = path.join(root, f);
    if (fs.existsSync(dst) && tracked.has(f)) { const a = path.join(root, '_archive', 'update', stamp, f); fs.mkdirSync(path.dirname(a), { recursive: true }); fs.copyFileSync(dst, a); kept++; }
    fs.mkdirSync(path.dirname(dst), { recursive: true }); fs.copyFileSync(path.join(src, f), dst);
  }
  const row = { kind: 'adopt', by, from: { folder: src, version: fs.readFileSync(path.join(src, 'VERSION'), 'utf8').trim() }, to: { commit: tryGit(root, ['rev-parse', 'HEAD']).out, version: _versionAt(root, 'HEAD') },
    copied: take.length, ignoredState: take.filter(f => ignored.has(f)).length, trackedData: take.filter(f => tracked.has(f)).length, archivedTo: kept ? path.join('_archive', 'update', stamp) : null, skippedCode: files.length - take.length };
  _record(root, row);
  return { ok: true, action: 'adopted', ...row, next: 'npm install here, then start Nexus from this folder (npm run start:all); the old folder is untouched' };
}

const REPO_URL = process.env.NEXUS_REPO_URL || 'https://github.com/HorrisEllis/Nexus.git';
/**
 * attachInPlace({ root, url }) — §UP6: an unzipped release folder becomes a git working tree of the commit it came from, with no file
 * touched: git init, origin = GitHub, fetch tag v<VERSION> and main (blobs on demand when the server allows), reset --mixed to the tag.
 * His runtime data then reads as his local changes (UP_D3 handles them at the next update). Undone by deleting .git.
 */
function attachInPlace({ root = ROOT, url = REPO_URL, branch = 'main' } = {}) {
  const hasGit = fs.existsSync(path.join(root, '.git'));
  if (hasGit && tryGit(root, ['remote', 'get-url', 'origin']).ok) return { ok: true, action: 'none', why: 'already a git working tree' };
  let version = null; try { version = fs.readFileSync(path.join(root, 'VERSION'), 'utf8').trim(); } catch (_) {}
  if (!version) return { ok: false, error: `${root} has no VERSION file — not a Nexus release folder` };
  const v = tryGit(root, ['--version']);
  if (!v.ok) return { ok: false, version, error: 'git is not installed on this machine — install Git for Windows (https://git-scm.com/download/win), then the update tool attaches this folder to GitHub by itself' };
  // UPA1 — a .git left without its origin (an earlier attach stopped after init) is finished, not refused: init is harmless on it, the origin is set
  const steps = [['init', '-q'], ['config', 'core.autocrlf', 'false'], hasGit ? ['remote', 'set-url', 'origin', url] : ['remote', 'add', 'origin', url]];
  for (const a of steps) { let r = tryGit(root, a); if (!r.ok && a[1] === 'set-url') r = tryGit(root, ['remote', 'add', 'origin', url]);
    if (!r.ok) return { ok: false, version, error: `git ${a[0]} failed: ${plain(r.error)}` }; }
  const tag = `v${version}`;
  const refs = [`+refs/tags/${tag}:refs/tags/${tag}`, `+refs/heads/${branch}:refs/remotes/origin/${branch}`];
  let f = tryGit(root, ['fetch', '--quiet', '--filter=blob:none', 'origin', ...refs], { timeout: 600000 });
  if (!f.ok) f = tryGit(root, ['fetch', '--quiet', 'origin', ...refs], { timeout: 600000 });   // a server or git without partial clone: the whole history
  if (!f.ok) { try { fs.rmSync(path.join(root, '.git'), { recursive: true, force: true }); } catch (_) {} return { ok: false, version, error: `could not fetch ${tag} from GitHub (${f.error}) — the folder is left as it was` }; }
  const r = tryGit(root, ['reset', '-q', '--mixed', tag], { timeout: 600000 });
  if (!r.ok) { try { fs.rmSync(path.join(root, '.git'), { recursive: true, force: true }); } catch (_) {} return { ok: false, version, error: `could not mark the folder as ${tag}: ${r.error} — the folder is left as it was` }; }
  tryGit(root, ['branch', '-M', branch]);
  // 2026-11-01 UP11 — James's folder, attached here, answered `git pull` with "There is no tracking information for the current branch": the
  // branch never knew origin/main. The update tool names origin/<branch> itself, so it worked; his own git pull did not. Now it is set.
  tryGit(root, ['branch', `--set-upstream-to=origin/${branch}`, branch]);
  const local = lines(tryGit(root, ['status', '--porcelain', '-uno']).out).length;
  const row = { kind: 'attach', by: 'auto', from: { folder: root, version }, to: { commit: tryGit(root, ['rev-parse', 'HEAD']).out, version }, localChanges: local, note: 'this folder is now a git working tree of its release; deleting .git undoes it' };
  _record(root, row);
  return { ok: true, action: 'attached', ...row };
}

// §UP7 — the policy (data/update/policy.json) and the automatic check's record (data/update/auto.json)
const POLICIES = ['auto', 'notify', 'off'];
const _pfile = (root) => path.join(root, 'data', 'update', 'policy.json');
const _afile = (root) => path.join(root, 'data', 'update', 'auto.json');
function getPolicy({ root = ROOT } = {}) {
  let p = {}; try { p = JSON.parse(fs.readFileSync(_pfile(root), 'utf8')); } catch (_) {}
  // SC7 0.60.380 — keepLocal: 'auto' (the CE3 behaviour: under auto, local commits GitHub already has are kept on a branch and the update goes on) or 'ask'
  return { policy: POLICIES.includes(p.policy) ? p.policy : 'auto', everyHours: Number(p.everyHours) > 0 ? Number(p.everyHours) : 6, keepLocal: p.keepLocal === 'ask' ? 'ask' : 'auto', setAt: p.setAt || null };
}
function setPolicy({ root = ROOT, policy, everyHours, keepLocal } = {}) {
  if (policy !== undefined && !POLICIES.includes(policy)) return { ok: false, error: `policy must be one of ${POLICIES.join(', ')}` };
  if (everyHours !== undefined && !(Number(everyHours) >= 1 && Number(everyHours) <= 168)) return { ok: false, error: `everyHours is 1–168, not "${everyHours}"` };
  if (keepLocal !== undefined && !['auto', 'ask'].includes(keepLocal)) return { ok: false, error: `keepLocal is auto or ask, not "${keepLocal}"` };
  const cur = getPolicy({ root }); const next = { policy: policy || cur.policy, everyHours: Number(everyHours) > 0 ? Number(everyHours) : cur.everyHours, keepLocal: keepLocal || cur.keepLocal, setAt: new Date().toISOString() };
  fs.mkdirSync(path.dirname(_pfile(root)), { recursive: true }); fs.writeFileSync(_pfile(root), JSON.stringify(next, null, 2));
  return { ok: true, ...next };
}
function autoState({ root = ROOT } = {}) { try { return JSON.parse(fs.readFileSync(_afile(root), 'utf8')); } catch (_) { return null; } }

/**
 * notice({ root }) → { show, kind, title, text, current, latest, at, action } — 2026-11-01 UP9, James: "can you have it have a popup when it has an
 * update availanel". What the last automatic check means for a person, one shape for every popup (the TV, COS's UI). show is false only when
 * it is current or updates are off; a check that failed is shown too (he could not otherwise know he was behind).
 */
function notice({ root = ROOT } = {}) {
  const a = autoState({ root }); let current = null; try { current = fs.readFileSync(path.join(root, 'VERSION'), 'utf8').trim(); } catch (_) {}
  if (!a) return { show: false, kind: 'none', title: null, text: 'no automatic check has run yet', current, latest: null, at: null, action: null };
  const base = { current: a.current || current, latest: a.latest || a.to || null, at: a.at, action: a.action };
  switch (a.action) {
    case 'available': return { ...base, show: true, kind: 'available', title: `Nexus ${a.latest} is available`, text: `You have ${base.current}. The Updates page brings it in.` };
    case 'waiting': return { ...base, show: true, kind: 'available', title: `Nexus ${a.latest} is ready`, text: `It waits until Nexus is idle: ${[].concat(a.why || []).join('; ')}` };
    case 'blocked': return { ...base, show: true, kind: 'blocked', title: `Nexus ${a.latest} is available, but it cannot update itself`, text: String(a.why || 'something is in the way') };
    case 'refused': return { ...base, show: true, kind: 'blocked', title: `The update to ${a.latest} was refused`, text: String(a.error || '') };
    case 'error': return { ...base, show: true, kind: 'error', title: 'Nexus could not check for updates', text: String(a.error || 'the check failed') };
    case 'updated': return { ...base, show: !!((a.waitForHim || []).length || a.supervisorChanged), kind: 'updated', title: `Nexus updated to ${a.to}`, text: `${(a.waitForHim || []).length ? 'Restart Clear Glass when you are not using it. ' : ''}${a.supervisorChanged ? 'The supervisor changed: the next npm run start:all loads it.' : ''}`.trim() };
    default: return { ...base, show: false, kind: a.action || 'none', title: null, text: a.action === 'off' ? 'automatic updates are off' : 'up to date' };
  }
}

// which supervised systems a set of changed top-level folders needs restarted (lib/ or the lockfile: all of them); Clear Glass never by itself
const DIR_KERNELS = { ollama: ['ollama-bridge'], intelligence: ['intelligence'] };   // SC6 0.60.380: one Intelligence (its consumer runs inside it)
function restartPlan(systems = [], lockChanged = false, kernels = []) {
  const all = lockChanged || systems.includes('lib') || systems.includes('package.json');
  const want = all ? kernels.slice() : kernels.filter(k => systems.some(s => (DIR_KERNELS[s] || [s]).includes(k)));
  return { restart: want.filter(k => k !== 'clear-glass'), waitForHim: want.includes('clear-glass') || (all && kernels.includes('clear-glass')) ? ['clear-glass'] : [], supervisorChanged: systems.includes('lib') };
}

/**
 * autoTick({ root, idle, restart, npmAsync, kernels, log }) — §UP7, one automatic check. idle() → { idle, reasons }; restart(name) → a
 * supervised system restarted (autopilot's controlKernel); npmAsync() → Promise<{ ok, error? }> (not run in the supervisor's thread).
 */
async function autoTick({ root = ROOT, idle, restart, npmAsync, kernels = [], log = () => {}, backupFn = null, checkFn = null } = {}) {
  const pol = getPolicy({ root });
  const rec = { at: new Date().toISOString(), policy: pol.policy };
  const save = (x) => { const out = { ...rec, ...x }; try { fs.mkdirSync(path.dirname(_afile(root)), { recursive: true }); fs.writeFileSync(_afile(root), JSON.stringify(out, null, 2)); } catch (_) {} return out; };
  if (pol.policy === 'off') return save({ action: 'off' });
  const c = checkFn ? await checkFn() : check({ root });   // checkFn: the host runs the check beside itself (COS's duties; MG33b, 2026-12-16: git in COS's own thread held it still 36 s)
  if (!c.ok) { log(`[update] could not check: ${c.error}`); return save({ action: 'error', error: c.error }); }
  if (c.attached) log(`[update] this folder is now attached to GitHub as ${c.current} (git, in place; deleting .git undoes it)`);
  if (c.upToDate) return save({ action: 'up-to-date', current: c.current });
  const brings = `${c.current} → ${c.latest} (${c.behind} commit(s)${c.releases[0] && c.releases[0].quote ? `; ${c.releases[0].version}: ${String(c.releases[0].quote).slice(0, 120)}` : ''})`;
  // CE3 — diverged only by commits GitHub already has (git cherry, the same change made twice) is no work of his to lose: under auto, when
  // idle, they are kept on a branch and the folder moves on (keepLocal). Any commit GitHub lacks stays his call (the cockpit's toast offers it).
  const allOnGitHub = c.ahead > 0 && c.local && c.local.count > 0 && c.local.onGitHub === c.local.count;
  if (c.can && !(allOnGitHub && pol.policy === 'auto' && pol.keepLocal !== 'ask')) { log(`[update] ${brings} is on GitHub, but: ${c.can}${c.local ? ` (${c.local.onGitHub} of ${c.local.count} already on GitHub by content)` : ''}`); return save({ action: 'blocked', latest: c.latest, why: c.can, local: c.local || null }); }
  if (c.plan.blocks.length) { log(`[update] ${brings} is on GitHub, but your edits are in the way: ${c.plan.blocks.map(b => b.file).slice(0, 5).join(', ')}`); return save({ action: 'blocked', latest: c.latest, why: 'local code edits' }); }
  if (pol.policy === 'notify') { log(`[update] ${brings} is on GitHub — the Updates page (/update) brings it in`); return save({ action: 'available', current: c.current, latest: c.latest }); }
  const quiet = idle ? await idle() : { idle: true };
  if (!quiet.idle) { log(`[update] ${brings} waits until Nexus is idle (${(quiet.reasons || []).join('; ')})`); return save({ action: 'waiting', latest: c.latest, why: quiet.reasons }); }
  const a = allOnGitHub
    ? await keepLocalBacked({ root, confirm: true, by: 'auto', fetch: false, runNpm: false, backupFn })   // CE3: every local commit is already on GitHub; kept on a branch anyway
    : await applyBacked({ root, confirm: true, by: 'auto', fetch: false, runNpm: false, backupFn });   // UP13: a backup first, asked of Idearium
  if (a.ok && a.keptOn) log(`[update] ${c.local.count} local commit(s), each already on GitHub by content, kept on ${a.keptOn}`);
  if (!a.ok) { log(`[update] automatic update refused: ${a.error}`); return save({ action: 'refused', latest: c.latest, error: a.error }); }
  log(`[update] updated ${a.from.version} → ${a.to.version}${a.archived.length ? ` (${a.archived.length} data file(s) set aside in ${a.archivedTo})` : ''}`);
  let npm = { ran: false };
  if (c.lockChanged && npmAsync) { log('[update] package-lock.json changed — npm install…'); npm = await npmAsync(); npm.ran = true; if (!npm.ok) log(`[update] npm install failed: ${npm.error} — systems are NOT restarted; run npm install, then restart Nexus`); }
  const plan = restartPlan(c.systems, c.lockChanged, kernels);
  const restarted = [];
  if (!npm.ran || npm.ok) for (const k of plan.restart) { try { const r = await restart(k); restarted.push({ kernel: k, ok: !!(r && r.ok) }); } catch (e) { restarted.push({ kernel: k, ok: false, error: e.message }); } await new Promise(r => setTimeout(r, 1500)); }
  if (plan.waitForHim.length) log('[update] Clear Glass changed too — restart it when you are not using it (it is never restarted under you)');
  if (plan.supervisorChanged) log('[update] the supervisor itself changed — the next `npm run start:all` loads it');
  return save({ action: 'updated', from: a.from.version, to: a.to.version, archived: a.archived.length, npm, restarted, waitForHim: plan.waitForHim, supervisorChanged: plan.supervisorChanged });
}

/** startAuto(deps) — first tick after 2 min, then every policy.everyHours (re-read each time); a waiting update is retried in 15 min */
function startAuto(deps = {}) {
  const root = deps.root || ROOT; let timer = null, stopped = false;
  const next = (ms) => { if (stopped) return; timer = setTimeout(run, ms); if (timer.unref) timer.unref(); };
  // 2026-12-04 (SR5, his "no mistery scripts or anything running with no anouncement"): deps.around, when the host gives it, records each check's
  // start and end in the host's ledger (COS's duties); a check that throws is the duty's error there, and still saved as below
  async function run() {
    const body = async () => { let r = null; try { r = await autoTick({ ...deps, root }); } catch (e) { (deps.log || (() => {}))(`[update] automatic check failed: ${e.message}`);
      // 2026-11-01 UP9 — a check that threw (his log: "write ECONNABORTED") left no record, so nothing could tell him; it is saved as an error now
      try { fs.mkdirSync(path.dirname(_afile(root)), { recursive: true }); fs.writeFileSync(_afile(root), JSON.stringify({ at: new Date().toISOString(), policy: getPolicy({ root }).policy, action: 'error', error: e.message }, null, 2)); } catch (_) {}
      throw e; }
      return r; };
    const r = deps.around ? await deps.around('automatic update check', 'is a newer Nexus waiting; applied per his update policy', 'timer:update policy', body) : await body().catch(() => null);
    next(r && r.action === 'waiting' ? 15 * 60000 : getPolicy({ root }).everyHours * 3600000);
  }
  next(deps.firstMs != null ? deps.firstMs : 2 * 60000);
  return { stop() { stopped = true; if (timer) clearTimeout(timer); } };
}

module.exports = { plain, notice, MODULE_ID, VERSION, detect, check, apply, applyBacked, gitBackup, keepLocal, keepLocalBacked, rollback, history, adopt, attachInPlace, getPolicy, setPolicy, autoState, restartPlan, autoTick, startAuto, cmp, DATA_RE, POLICIES };

// The one door that runs before Nexus is started in the clone (adopt), a plain check, and the update itself — from a terminal, with no system
// running (UP14, 2026-11-10: "I can't get cos updated"): node lib/nexus-update.js check | update [--yes] | adopt <folder> --yes
// update asks in the terminal: a conflict → fix it or not; no backup from Idearium (it is not running) → a git backup or not.
if (require.main === module) {
  const [cmd, arg] = process.argv.slice(2); const yes = process.argv.includes('--yes');
  const ri = process.argv.indexOf('--root'); const root = ri > 0 ? path.resolve(process.argv[ri + 1]) : ROOT;   // --root: another clone (a test)
  let rl = null; const queued = [], waiting = [];   // one reader for every question, so a second answer is not lost
  const ask = (q) => new Promise((res) => {
    if (yes) return res(true);
    if (!rl) { rl = require('readline').createInterface({ input: process.stdin }); rl.on('line', (l) => { const w = waiting.shift(); if (w) w(l); else queued.push(l); }); rl.on('close', () => { while (waiting.length) waiting.shift()(''); }); }
    process.stdout.write(`${q} [y/N] `);
    const take = (l) => { process.stdout.write('\n'); res(/^y/i.test(String(l).trim())); };
    if (queued.length) take(queued.shift()); else waiting.push(take);
  });
  (async () => {
    let out;
    if (cmd === 'update') {
      const c = check({ root });
      if (!c.ok || c.behind === 0) out = c.ok ? { ok: true, action: 'none', why: 'already up to date', current: c.current } : c;
      else {
        console.log(`Nexus ${c.current} → ${c.latest} (${c.behind} commit${c.behind > 1 ? 's' : ''} behind)`);
        const opts = { root, confirm: true, by: 'person', fetch: false };
        out = await applyBacked(opts);
        if (out.ask === 'conflict') {
          console.log(`Conflict: ${out.conflict.text}.\nFix it: ${out.conflict.fix}.`);
          if (await ask('Fix it and update?')) { opts.resolve = 'fix'; out = await applyBacked(opts); } else out = { ok: false, action: 'left', why: 'not updated: you chose to leave it', conflict: out.conflict };
        }
        if (out.ask === 'no-backup') {
          console.log(`${out.error}`);
          if (await ask('Back up with git instead (a backup/<date> branch, your uncommitted edits saved as a patch) and update?')) { opts.backupWith = 'git'; out = await applyBacked(opts); }
        }
        if (out.ok && out.action === 'updated') console.log(`Updated to ${out.to.version}${out.keptOn ? `; yours kept on ${out.keptOn}` : ''}. Restart Nexus (COS restarts each system).`);
      }
    } else out = cmd === 'adopt' ? adopt({ from: arg, confirm: yes }) : cmd === 'check' ? check({}) : { ok: false, error: 'usage: node lib/nexus-update.js check | update [--yes] | adopt <old Nexus folder> --yes' };
    if (cmd === 'adopt' && !yes && out.needsConfirm) out.error = `adopt copies his data from ${arg || '<folder>'} into this clone (code is not copied; the old folder is only read) — run again with --yes`;
    if (rl) rl.close();
    console.log(JSON.stringify(out, null, 2)); process.exit(out.ok ? 0 : 1);
  })();
}
