'use strict';
/**
 * lib/test-sandbox.js — a test process never writes real data.
 *
 * §BUILT 2026-09-25 — James, with a screenshot of the Repos tab showing
 * nothing but inject-test-*, prov-*, phase-sync-test-* and
 * phase-sync-standalone-*: "the tests need to stop in idearium. they keep
 * generating."
 *
 * Third time this has been cleaned up. The first two (§FIXED 2026-09-06 in
 * idearium/api/index.js and idearium/test/run-e2e-pipeline-isolated.cjs)
 * added an override env var and then relied on each test remembering to set
 * it. Opt-in isolation does not hold: of the ~50 tests that reach idearium's
 * stores, a handful set IDEARIUM_DATA_DIR, fewer also set JAA_DATA_DIR, none
 * isolated COMPARTMENT OS, and two repo-layer resolvers (repo-node.js,
 * chunk-nodes.js) ignored the override entirely. Every run left specs,
 * chunks, repo nodes and COS compartments behind. At the next boot
 * idearium's spec→repo reconcile adopted them as real repos, the build
 * queue built them, and guardian sent their "project agent" prompts to
 * ChatGPT (log of 2026-09-25: job 0631e27a for "inject-test-1790345265876").
 *
 * So the default flips. The resolvers for every store idearium writes —
 * idearium's data dir, cortex's JAA dir, COMPARTMENT OS's root, the inject
 * node dir — call ensure() before computing their real path. In a test
 * process ensure() creates ONE temp root per process tree and points every
 * store's override variable at it (only where the test has not already
 * chosen its own path). A test cannot forget, because it no longer has to
 * remember anything.
 *
 * The variables are set on process.env, so anything the test spawns
 * (idearium's API server, a helper script in tmpdir) inherits the same
 * sandbox. tests/modules/run-all.js and the autopilot vitals check also set
 * it up front for each suite they spawn.
 *
 * What counts as a test process: the entry script sits under tests/ or a
 * test/ directory, or is named *.test.js/.mjs/.cjs — or a runner already
 * marked it (NEXUS_TEST_SANDBOX / NEXUS_TEST_RUN_DEPTH). No production
 * entry point matches any of these; tests/modules/test-test-sandbox.test.js
 * checks that against every real entry point autopilot supervises.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

const MODULE_ID = 'test-sandbox';
const VERSION = '1.0.0';
const ROOT = path.resolve(__dirname, '..');

// store → the override variable its own resolver already honours, and the
// subdirectory it gets inside the sandbox root.
const STORES = Object.freeze({
  IDEARIUM_DATA_DIR: 'idearium',
  JAA_DATA_DIR:      'cortex-memory',
  COS_DATA_ROOT:     'compartment-os',
  // 2026-11-01 MG33 — cos/manager/supervisor.js keeps its ledger (and proposals beside it) in COS_MANAGER_DATA, else cos/data/manager/.
  // Unsandboxed, a test that starts the manager wrote cos/data/manager/ledger.jsonl into the repo (test-cos-ui-starts found it).
  COS_MANAGER_DATA:  'cos-manager',
  NEXUS_INJECT_DIR:  'inject',
  NEXUS_DATA_ROOT:   'data',        // lib/ledger-writer.js (data/<system>/event_log.jsonl), intelligence/alk, lib/chat-logger.js
  COPILOT_WORKSET_DIR: 'copilot-workset',     // 0.39.337 SB37 — copilot/lib/workset.js (one JSON file per tool-loop run)
  COPILOT_INJECTION_DIR: 'copilot-injection',   // 0.39.257 — copilot/tool-runtime.js .injection nodes (every tool-loop round through a browser agent)
  NEXUS_COMPONENTS_DIR: 'components',            // 0.39.266 — lib/component-store.js (every component WARP builds)
  // 0.39.282 — versionium's own store (versionium/config.js DATA_DIR) and its .nex snapshots (versionium/lib/snapshot.js)
  // were not redirected: tests read the real snapshot index (snapshot-integrity saw a real prev hash) and wrote .nex
  // files into versionium/data/snapshots, two of which were committed in 0.39.281's EC6 and reverted.
  VERSIONIUM_DATA_DIR: 'versionium',
  NEXUS_SNAP_DIR:      'snapshots',
  // 0.39.282 — guardian/lib/response-sink.js: every job's .response node. Unsandboxed, tests wrote them into
  // guardian/data/nodes/response/ (four reached 0.39.281's EC5 commit; test-one-tab-e2e OT-06 caught one).
  GUARDIAN_RESPONSE_NODES_DIR: 'guardian-response-nodes',
  // 0.60.50 CE1 — lib/run-state.js: every agent dispatch opens a .run node. Unsandboxed, the repo-agent tests wrote them into data/run-state/.
  RUN_STATE_DIR: 'run-state',
  // 0.60.53 PF0 — lib/gig-ledger.js appends claims; unsandboxed, tests would write into data/gig-ledger/.
  GIG_LEDGER_DIR: 'gig-ledger',
  // 0.39.282 — lib/ledger-store.js (every system's <sys>/data/ledger JAA mirror). Unsandboxed, intakeCoverage()
  // counted the REAL tree's 9,868 canonical writes against the sandbox's breadcrumbs and reported intelligence
  // "starving" (LS-011), and tests left data/ledger-store/<id>/ behind.
  LEDGER_STORE_ROOT: 'ledger-store',
  // 0.39.282 — the last writers seen in a full run: RAID's per-system input/output (.contract files in guardian/input),
  // its shared input/output fallbacks, intelligence's domain nodes + node index (bep_pattern, resonance_crystal).
  RAID_SYSTEMS_ROOT: 'raid-systems',
  RAID_INPUT_DIR:    'raid-input',
  RAID_OUTPUT_DIR:   'raid-output',
  INTELLIGENCE_NODES_DIR: 'intelligence-nodes',
  // 0.60.2 — guardian/lib/account-routing.js (account rules + the route log, JAA)
  GUARDIAN_ACCOUNTS_DIR: 'guardian-accounts',
  // 0.60.7 — lib/project-import.config.js REPO_STORAGE: an import under test wrote its repos into the real
  // idearium/repo/repos/ (found importing five of James's projects, 0.60.6)
  NEXUS_PROJECT_IMPORT_REPO_DIR: 'idearium-repos',
  // 0.60.123 MP — lib/prevention.js (a critical memory reading in a test must not write the real data/prevention.json)
  NEXUS_PREVENTION_DIR: 'prevention',
  // 0.60.143 TL1b — lib/work-journal.js (each agent reply as it streams, data/work/<repo>/<job>/)
  WORK_JOURNAL_DIR: 'work-journal',
});

// Where each store lives when nothing overrides it — only used by
// seedFromReal() below, never to write.
const REAL_DEFAULTS = Object.freeze({
  IDEARIUM_DATA_DIR: path.join(ROOT, 'raid', 'pipeline', 'idearium', 'data'),
  JAA_DATA_DIR:      path.join(ROOT, 'data', 'cortex', 'memory'),
});

function isTestProcess(argv1 = process.argv[1], env = process.env) {
  if (env.NEXUS_TEST_SANDBOX || env.NEXUS_TEST_RUN_DEPTH) return true;
  if (!argv1) return false;
  const p = path.resolve(argv1).split(path.sep).join('/');
  if (/\.test\.(c|m)?js$/.test(p)) return true;
  const rel = path.relative(ROOT, path.resolve(argv1)).split(path.sep).join('/');
  if (rel.startsWith('..')) return false;                  // outside the repo: not ours to judge
  return rel.startsWith('tests/') || /(^|\/)test\//.test(rel);
}

let _cleanupArmed = false;

/**
 * ensure() → the sandbox root, or null in a production process.
 * Idempotent; safe to call from every resolver on every call.
 */
function ensure(env = process.env) {
  // §0.39.300 — only a real directory counts as an armed sandbox. NEXUS_TEST_SANDBOX=1 (a natural thing to set) used to
  // read as "already armed, root '1'": no store was pointed anywhere, and every write went to the real tree. Found when a
  // driver script did exactly that — data/cortex, data/raid and idearium/data/{nodes,specs,projects} filled up.
  if (env.NEXUS_TEST_SANDBOX) {
    let isDir = false; try { isDir = path.isAbsolute(env.NEXUS_TEST_SANDBOX) && fs.statSync(env.NEXUS_TEST_SANDBOX).isDirectory(); } catch (_) { /* not one */ }
    if (isDir) return env.NEXUS_TEST_SANDBOX;
    delete env.NEXUS_TEST_SANDBOX;   // a marker, not a root: arm a real sandbox below (the marker still says "this is a test")
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'nexus-test-sandbox-'));
    apply(root, env);
    if (!_cleanupArmed) { _cleanupArmed = true; process.on('exit', () => { try { fs.rmSync(root, { recursive: true, force: true }); } catch (_) {} }); }
    return root;
  }
  if (!isTestProcess(process.argv[1], env)) return null;
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'nexus-test-sandbox-'));
  apply(root, env);
  if (!_cleanupArmed) {
    _cleanupArmed = true;
    // Only the process that created the root removes it. Children inherit
    // NEXUS_TEST_SANDBOX and take the early return above, so they never arm this.
    process.on('exit', () => { try { fs.rmSync(root, { recursive: true, force: true }); } catch (_) {} });
  }
  return root;
}

/** Point every store at `root` (existing choices win). Used by runners too. */
function apply(root, env = process.env) {
  env.NEXUS_TEST_SANDBOX = root;
  // 2026-10-30 — Clear Glass's driver paces every key like a person's (45–140 ms); a test types at 1–4 ms, said here, not hidden in the driver
  if (!env.CG_INPUT_PACE_MS) env.CG_INPUT_PACE_MS = '1,4';
  for (const [key, sub] of Object.entries(STORES)) {
    if (!env[key]) env[key] = path.join(root, sub);
  }
  return env;
}

/** A fresh env object for a child suite — for runners (run-all, autopilot). */
function childEnv(base = process.env) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'nexus-test-sandbox-'));
  const env = { ...base };
  // A runner inside a sandbox still gives each suite its own root, so
  // suites cannot see each other's leftovers either.
  delete env.NEXUS_TEST_SANDBOX;
  for (const key of Object.keys(STORES)) if (base.NEXUS_TEST_SANDBOX && base[key] && base[key].startsWith(base.NEXUS_TEST_SANDBOX)) delete env[key];
  apply(root, env);
  return { env, root, cleanup: () => { try { fs.rmSync(root, { recursive: true, force: true }); } catch (_) {} } };
}

/**
 * seedFromReal(key) — for the few tests whose point IS reading what the live
 * store holds right now (tablet graph, ALK lattice: "real rows, not
 * fabricated"). Copies the real store into this process's sandbox and
 * returns nothing else: the test reads the copy, and whatever it or the
 * modules it loads write goes to the copy. The real store is only read.
 * Must run before the store's module is first required.
 */
function seedFromReal(key) {
  const root = ensure();
  if (!root || !REAL_DEFAULTS[key]) return false;
  const dst = process.env[key];
  if (!dst || !dst.startsWith(root)) return false;       // the test chose its own dir — leave it
  if (!fs.existsSync(REAL_DEFAULTS[key])) return false;
  fs.cpSync(REAL_DEFAULTS[key], dst, { recursive: true, filter: (src) => !/\.cortex\.pid$/.test(src) });
  return true;
}

module.exports = { MODULE_ID, VERSION, STORES, REAL_DEFAULTS, isTestProcess, ensure, apply, childEnv, seedFromReal };
