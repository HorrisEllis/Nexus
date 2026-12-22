'use strict';
/**
 * lib/nexus-self/systems.js — which files of the live tree belong to which system.
 * comp_id: nexus.lib.nexus-self.systems
 *
 * §0.39.261 — James: "i want a nexus repo in idearium, that immutable with nested
 * compartments per system so i can manage nexus from inside nexus."
 *
 * One entry per supervised system (until 0.60.330 autopilot's KERNELS; since MG17 each system's compartment.json runtime.process,
 * read by COS's supervisor), the nested repos with no process (components, cos),
 * plus `core`, which owns everything no other system owns (lib/, siso/, jaa/, nexus/, cli/,
 * docs/, tests/, root files …). Every file of the tree has exactly ONE owner:
 * ownerOf() is the single definition, and the snapshot, the per-system repos and
 * the apply gate all go through it, so a path can never be claimed twice or by
 * nobody.
 *
 *   dirs     top-level directories the system owns (paths are Nexus-root-relative)
 *   loom     the tags loom's phasemap-map gives this system's phases
 *            (loom/scanners/phasemap-map.js SYSTEMS). `core` also takes every tag
 *            no kernel claims, including 'general'.
 *   health   the kernel's /health, for the COS "boot + probe" run option
 *   entry    the kernel's entry file (its runtime.process args[0]; autopilot's args[0] before MG17)
 *   specDirs where the system's own .spec files live
 */

const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');

const SYSTEMS = [
  // 2026-12-18 PL26: orchestrator, loom and architect are retired (his: "orchastrator is retired." · "loom gets retiredd and deleted. same with architect system")
  { name: 'cortex',       dirs: ['cortex'],       loom: ['cortex', 'chunk', 'replay', 'snapshot', 'raid'], entry: 'cortex/boot.js',  port: 3748 },
  { name: 'guardian',     dirs: ['guardian'],     loom: ['guardian', 'agent'],          entry: 'guardian/server.js',            port: 7820 },
  { name: 'idearium',     dirs: ['raid/pipeline/idearium'],     loom: ['idearium'],                   entry: 'raid/pipeline/idearium/api/index.js',         port: 4800 },
  { name: 'diagnostic',   dirs: ['diagnostic'],   loom: ['diagnostic'],                 entry: 'diagnostic/nexus-diagnostic.js', port: 7825 },
  { name: 'intelligence', dirs: ['raid/intelligence'], loom: ['intelligence'],               entry: 'raid/intelligence/server.js',        port: 3753 },
  // 2026-12-16 — his "ollama bridge needs to be removed." · "from idearium": ollama-bridge is gone (0.60.711 moved Ollama into inference; ollama/ holds
  // only data, and :3749 is inference's own door). Its card in the atlas named inference's entry and port as a system of its own.
  { name: 'versionium',   dirs: ['versionium'],   loom: ['versionium'],                           entry: 'versionium/server.js',          port: 3754 },
  // copilot is retired (2026-12-17, his: "break down copilot. retire it"): its parts are inference's components
  // 0.60.339 EAS3 — James: "the github repo not the one in lib already. i want that done now." Emerge, from github.com/HorrisEllis/emerge at
  // one commit (its node emerge/emerge.cos holds the lock; scripts/emerge-lock.js); its own door on :4900, run by COS in its compartment behind its wall.
  { name: 'emerge',       dirs: ['emerge'],       loom: ['emerge'],                     entry: 'emerge/emerge/server.js',       port: 4900,
    keep: ['emerge/emerge/data/nodes', 'emerge/emerge/data/baseline', 'emerge/emerge/_archive', 'emerge/emerge/spec/_archive'] },   // its definitions are nodes in data/ (his "with the proper file structrure and persistent data"); its ledger and index stay its run state   // the whole Emerge repo at emerge/ (0.60.340)
  { name: 'clear-glass',  dirs: ['clear-glass'],  loom: ['clear-glass'],                entry: null,                            port: 7704 },
  // 0.39.266 (C3) — the component store: every file WARP builds, one folder per component version, deps pinned
  // (lib/component-store.js). A nested repo like the kernels, with no process of its own.
  { name: 'components',   dirs: ['components'],   loom: [],                             entry: null,                            port: null },
  // 0.39.341 SY2 — James: "cos needs to be a nested compartment" · his answer: its own system (the 16th). COMPARTMENT OS:
  // the compartments, their VMs, the test environments. A nested repo like components — no process of its own.
  { name: 'cos',          dirs: ['cos'],          loom: ['cos'],                        entry: null,                            port: null },
  // 0.60.422 PIL1 — James, 2026-11-06 (EAS_D8): "One kernel, merged". Pillar, the one kernel of primitives, written in Emerge (pillar.spec, PIL_D3);
  // a library others use with a CLI (eg run pillar/cli.eg), no process of its own until he settles PIL_D2. Its registry is its own (pillar/registry.eg).
  { name: 'pillar',       dirs: ['pillar'],       loom: [],                             entry: null,                            port: null },
  // SY3 2026-12-22 — James: "can you add warp 2 in a repo?" · his pick: "Its own Nexus repo". WARP 2, a core (warp/warp-2.eg, its name 'warp-2'),
  // was core's. Its own repo now, like Pillar: no process. Not 'warp': dirOf('warp') is lib/warp, the old WARP (MOVED below).
  { name: 'warp-2',       dirs: ['warp'],         loom: [],                             entry: null,                            port: null },
  // core: dirs is computed — everything the kernels above do not own.
  { name: 'core',         dirs: null,             loom: ['bridge', 'tablet', 'general'], entry: null, port: null },   // 'emerge' is Emerge's own since EAS3
];

for (const s of SYSTEMS) {
  s.specDirs = s.dirs ? s.dirs.map(d => `${d}/spec`) : ['docs', 'architecture-spec'];
}

// Never part of the immutable base: installed packages, VCS state, and every
// runtime data store (ledgers, JAA tables, compartments, imported user repos).
// A `data` directory at ANY depth is runtime state by this tree's convention
// (lib/ledger-writer.js, loom/data, idearium/data, cortex/memory's data root).
const SKIP_DIRS = new Set(['node_modules', '.git', 'data', '.nex', '.nexus-ci-runs', '.cos-testenv', '_archive', 'unintegrated']);
const SKIP_PATHS = new Set(['raid/pipeline/idearium/repo/repos', '.claude/worktrees', 'build']);   // a worktree is a copy of the whole tree: its maps showed twice (PL26); build/ is the coder's own tests and backups
const SKIP_FILE_RE = /\.(log|pid|lock)$|^\.DS_Store$|^Thumbs\.db$/i;

const _kernelDirs = SYSTEMS.flatMap(s => (s.dirs || []).map(d => [d, s.name])).sort((a, b) => b[0].length - a[0].length);   // the longest folder first: a system can live inside another (PL26)

/** ownerOf(relPath) -> system name. Paths use '/', relative to the Nexus root. */
function ownerOf(rel) {
  const p = String(rel).replace(/\\/g, '/');
  const hit = _kernelDirs.find(([d]) => p === d || p.startsWith(d + '/'));
  return hit ? hit[1] : 'core';
}

function get(name) { return SYSTEMS.find(s => s.name === name) || null; }
function names() { return SYSTEMS.map(s => s.name); }

/** skipped(relPath, isDir) — true when the path is never part of the base. */
const KEEP = SYSTEMS.flatMap(s => s.keep || []);
function skipped(rel, isDir) {
  const norm = String(rel).replace(/\\/g, '/');
  const base = norm.split('/').pop();
  if (isDir) {
    // 0.60.340 — a system may keep folders its data/ holds as definitions, not state (Emerge's nodes). Only below a folder that is normally
    // skipped does this narrow anything: that folder is opened just enough to reach what is kept (data/ledger beside data/nodes stays out)
    const onWay = (p) => KEEP.some(k => k.startsWith(p + '/')), inKeep = (p) => KEEP.some(k => p === k || p.startsWith(k + '/'));
    if (inKeep(norm)) return false;
    // NF5 2026-12-22 — James: "can you fix ideariums performance." The app makes worktrees inside Idearium's folder too
    // (raid/pipeline/idearium/.claude/worktrees): skipped at any depth, not only at the root. Measured: 36,145 of the walk's 55,815 files
    // were there (487 MB); the idearium system read 38,022 files with no pause (48 s) and failed.
    if (norm.endsWith('/.claude/worktrees')) return true;
    if (SKIP_DIRS.has(base) || SKIP_PATHS.has(norm) || base.endsWith('.database') || base === '.kv') return !onWay(norm);   // PL26: a core keeps its state in <name>.database, as data/ was: models and engines were in there, 6.6 GB
    const parts = norm.split('/');
    for (let i = 1; i < parts.length; i++) { const anc = parts.slice(0, i).join('/'); if (SKIP_DIRS.has(parts[i - 1]) && onWay(anc)) return !onWay(norm); }
    return false;
  }
  return SKIP_FILE_RE.test(base);
}

/** loom tags -> owning system, with core taking everything unclaimed. */
// §0.39.313 HG8 — James: "Yes." loom's `raid` tag is cortex's: RAID's code is cortex/core/raid/ (§5.2). It sat on
// intelligence, so RAID phases (CL2, VP2) showed on intelligence's Phasemap and Phases tabs.
// §0.39.314 SY1 — James: "There is only 15 systems. Not 27. Any system that's in idearium is a system, nothing more."
// systemFor(tag) is the one resolver from any tag to one of the 15 above: a system's own name is itself (was: a name
// that is not also one of its loom tags — ollama-bridge, components, core — fell to core); a loom alias goes to its
// owner; any other tag is read as a directory and goes to the system that owns it (lib, docs → core; warp → warp-2, SY3).
function systemFor(tag) {
  const t = String(tag || '').trim().toLowerCase().replace(/^\/+|\/+$/g, '');
  if (!t) return 'core';
  if (SYSTEMS.some(s => s.name === t)) return t;
  const hit = SYSTEMS.find(s => s.name !== 'core' && s.loom.includes(t));
  if (hit) return hit.name;
  return ownerOf(`${t}/_`);
}
function systemForLoomTag(tag) { return systemFor(tag); }

// §0.60.241 RF2 — the folders that moved into one of the 15 (lib/architecture-apply.js; his: "need the systems soveriegn"). Code that
// builds a path from a name (`${name}/interaction-contract.json`) asks dirOf(name): a moved folder's home, a system's own folder, or the
// name itself. One table, so nothing guesses where emerge or warp live now.
const MOVED = {
  siso: 'lib/siso', cockpit: 'lib/cockpit', contracts: 'lib/contracts', hooks: 'lib/hooks', meta: 'lib/meta', sentinel: 'lib/sentinel',
  ui: 'lib/ui', emerge: 'emerge/emerge' /* EAS4g 2026-11-05: lib/emerge archived; Emerge's code is emerge/emerge (EAS_D6) */, warp: 'lib/warp', emergence: 'lib/emergence', nexus: 'lib/nexus', cli: 'lib/cli',
  auth: 'orchestrator/auth', mesh: 'guardian/mesh', 'architecture-spec': 'raid/pipeline/idearium/architecture-spec', erosmancer: 'clear-glass/erosmancer',
  'remote-desktop': 'cos/remote-desktop', security: 'cos/security', tablet: 'cos/tablet',
};
// movedId(id) — a loom id from before the move (ids follow paths: auth/index.js was nexus.auth) → its id now (nexus.orchestrator.auth),
// or null. So a saved architecture, decision or note that names the old id still finds the component.
function movedId(id) {
  const s = String(id || '');
  for (const [k, home] of Object.entries(MOVED)) {
    const old = 'nexus.' + k;
    if (s === old || s.startsWith(old + '.')) return 'nexus.' + home.split('/').join('.') + s.slice(old.length);
  }
  return null;
}
function dirOf(name) { if (MOVED[name]) return MOVED[name]; const s = SYSTEMS.find(x => x.name === name); return (s && s.dirs && s.dirs[0]) || name; }

module.exports = { ROOT, SYSTEMS, ownerOf, get, names, skipped, systemFor, systemForLoomTag, SKIP_DIRS, SKIP_PATHS, MOVED, dirOf, movedId };
