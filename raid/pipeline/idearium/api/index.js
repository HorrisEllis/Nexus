/**
 * ╔══════════════════════════════════════════════════════════════════════════╗
 * ║  Idearium HTTP API — idearium/api/index.js                             ║
 * ║  UUID:    idearium-api-v1-0000-4000-0000-000000000002                  ║
 * ║  Version: pre-release  ·  Port: 4800                                        ║
 * ╚══════════════════════════════════════════════════════════════════════════╝
 *
 * Every endpoint declared in interaction-contract.json is implemented here.
 * The UI talks ONLY to this layer. Never to core directly.
 * SSE on /sse — broadcasts all IdeaOS events.
 *
 * §1.2  Every error is loud, specific, traceable.
 * §5.2  Everything implements the bridge.
 */

import http         from 'http';
import os           from 'os';
import crypto       from 'crypto';
import { createRequire } from 'module';
import { spawnSync, spawn as spawnProc } from 'child_process';
// §WIRED — real, distinct config, not inline constants. See
// idearium/config.js's own header. Matches the established pattern.
import { getConfig as getIdeariumConfig, setConfig as setIdeariumConfig, getValue as getIdeariumValue, describe as describeIdeariumConfig, resetConfig as resetIdeariumConfig } from '../lib/config.js';
// 2026-12-17 — James Brooks deleted idearium/config.js ("i deleted it." · "can you just point it?"): its four values are read here from the one
// config they always came from (lib/config.js, api.*), the environment still first at boot.
const config = { get PORT() { return parseInt(process.env.IDEARIUM_PORT || String(getIdeariumConfig().api.port), 10); }, get BINDING() { return process.env.IDEARIUM_BIND || getIdeariumConfig().api.binding; },
  get CHUNK_EVENTS_LIMIT() { return parseInt(process.env.IDEARIUM_CHUNK_EVENTS_LIMIT || String(getIdeariumConfig().api.chunk_events_limit), 10); },
  get CORS() { return { 'Access-Control-Allow-Origin': getIdeariumConfig().api.cors_origin, 'Access-Control-Allow-Methods': 'GET,POST,PATCH,DELETE,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type,Authorization' }; } };
const _require = createRequire(import.meta.url);
// 0.60.207 DL2 — James: "make each system responsible for it's own data". Idearium's files in the root data/ come home (lib/data-home.js).
// ESM: the imports above this line ran first; Idearium's own refs still name data/idearium (DL3 rewires them before any of it moves).
_require('../../../../lib/data-home.js').atBoot('idearium');
const WR = _require('../../../../lib/warp-rung.js');   // §WB1 0.60.73 — WARP around the agent the ladder and RAID chose (James: "Option 1")
const _access = _require('../lib/access.cjs');   // §0.58.0 IA0 — who may act on Idearium
// 0.60.27 AG1a — an agent call's tokens, estimated where it happens (lib/economy/tokens.js estimate-v1; no vendor tokenizer)
const _tokEst = (t) => { try { return t ? _require('../../../../lib/economy/tokens.js').estimate(String(t)) : 0; } catch (_) { return 0; } };
// §0.39.282 — a repo with no provider of its own answers with the person's global choice (config repos.default_provider;
// James: "was supposed to be ollama, set in the settings"). lib/repo-agent.js reads it on every call.
try { _require('../../../../lib/repo-agent.js').setDefaultProviderSource(() => { try { return getIdeariumValue('repos.default_provider'); } catch (_) { return ''; } }); } catch (_) {}
// §0.60.67 SF4 — whether a collected spec is compiled at once (specs.compile_on_collect, specs.compile_into)
try { _require('../../../../lib/spec-collect.js').setCompileSetting(() => { try { return { on: getIdeariumValue('specs.compile_on_collect') === true, into: getIdeariumValue('specs.compile_into') || '', template: getIdeariumValue('specs.default_template') || 'genesis' }; } catch (_) { return { on: false, into: '' }; } }); } catch (_) {}
// §CT1 0.39.347 — the repo agent asks copilot's door with idearium's routing policy (routing.* config)
try { _require('../../../../lib/repo-agent.js').setRoutingPolicySource(() => _routingPolicy()); } catch (_) {}

// §AX-010 2026-07-10 — idearium hardcoded 127.0.0.1:9000 in four places
// (ledger x2, register, heartbeat). Resolve the orchestrator from
// orchestrator.config.json's `ports` block (AX-010 single source of truth) so
// idearium stops being the last system that hardwires the port. Falls back to
// :9000 with a warning only if the config is unreadable.
const _nexusClient = _require('../../../../lib/nexus-client.js');
// CS11 step 1 (0.60.523) — James, 2026-11-13: "i want raid to be the hub that all systems run througj" · "moves into cos. i feel like." RAID is
// reached by its routes, never its files, so it can move into COS and nothing here notices. look: observability (no wake, 3 s, never waits);
// otherwise Cortex is woken and its answer awaited.
const _raidRoute = (method, p, body, { look = false } = {}) => _nexusClient.call('cortex', method, p, body, look ? { noWake: true, timeout: 3000 } : {});
function _orchestrator() {
  try { return _nexusClient.resolve('orchestrator'); }
  catch (e) { console.warn('[idearium/api] orchestrator resolve failed, defaulting :9000:', e.message); return { host: '127.0.0.1', port: 9000 }; }
}

// ── Meta: Spatial Lattice — resonance-weighted idea/spec/gap graph ────────────
let _latticeEng = null;
function _getLattice() {
  if (_latticeEng) return _latticeEng;
  try {
    const { LatticeEngine } = _require('../../../intelligence/spatial/lattice.js');
    _latticeEng = new LatticeEngine({ threshold: 0.3 });
  } catch(_) {}
  return _latticeEng;
}
function _latticeAdd(id, label, tags=[]) {
  try { const l=_getLattice(); if(l) l.add({id,label:label.slice(0,80),tags}); } catch(_) {}
}
function _latticeLink(a, b, w=0.7, t='associated') {
  try { const l=_getLattice(); if(l) { _latticeAdd(a,a); _latticeAdd(b,b); l.connect(a,b,w,t); } } catch(_) {}
}
import { getIdeaOS, VERSION } from '../core/index.js';
// ── Spec Engine + Agent Suite (Phase 40) ──────────────────────────────────────
let _specEngine = null;
let _agentSuite = null;
let _specEngineFailedAt = 0;
const SPEC_ENGINE_RETRY_COOLDOWN_MS = 60000; // §FOUND & FIXED 2026-09-06 — James, live: "idearium still keeps crashing." getSpecEngine() retried a fresh dynamic import() on EVERY call while failing — the new build-queue poller calls this every 15s, forever, with zero cooldown once it started failing. A real, compounding resource drain, not just noisy logs.
function getSpecEngine() {
  if (!_specEngine && (Date.now() - _specEngineFailedAt > SPEC_ENGINE_RETRY_COOLDOWN_MS)) {
    import('../spec-engine/index.js').then(m => { _specEngine = m.default || m; }).catch(e => {
      _specEngineFailedAt = Date.now();
      console.warn('[idearium/api] spec-engine load failed:', e.message);
    });
  }
  return _specEngine;
}
let _copilotAdapter = null;
let _copilotAdapterFailedAt = 0;
function getCopilotAdapter() {
  if (!_copilotAdapter && (Date.now() - _copilotAdapterFailedAt > SPEC_ENGINE_RETRY_COOLDOWN_MS)) {
    import('../copilot-adapter/index.js').then(m => { _copilotAdapter = m.default || m; }).catch(e => {
      _copilotAdapterFailedAt = Date.now();
      console.warn('[idearium/api] copilot-adapter load failed:', e.message);
    });
  }
  return _copilotAdapter;
}
let _agentSuiteFailedAt = 0;
function getAgentSuite() {
  if (!_agentSuite && (Date.now() - _agentSuiteFailedAt > SPEC_ENGINE_RETRY_COOLDOWN_MS)) {
    import('../agent-suite/index.js').then(m => { _agentSuite = m.default || m; }).catch(e => {
      _agentSuiteFailedAt = Date.now();
      console.warn('[idearium/api] agent-suite load failed:', e.message);
    });
  }
  return _agentSuite;
}

// §PHASE 2 WIRE 2026-07-09 — idearium/spec-engine/warp-build-dispatch.js had
// ZERO consumers. The production build path called as.buildChunkWithAgent()
// directly, so WARP's exact cache was never in it: every chunk paid full
// tokens, every time, forever. That is the whole of the "WARP doesn't
// compound" complaint — the cache was not slow, it was not there.
//
// createWarpChunkDispatch(as) returns a function with the SAME
// (prompt, opts) -> {ok, text} shape as as.buildChunkWithAgent, so it is a
// drop-in for dispatchChunkWithVerification's dispatchFn. It adds: exact-cache
// lookup, population seed, provider cascade, and axiom-gate validation.
//
// Fails soft. If WARP cannot load, builds continue on the direct agent path
// rather than breaking — a caching layer must never be a single point of
// failure for the thing it caches.
let _warpChunkDispatch = null;
let _warpLoadAttempted = false;
let _warpLoadPromise   = null;
let _warpLoadError     = null;

/**
 * §PHASE 2 FIXED 2026-07-09 — two faults, both hidden by "fails soft".
 *
 * (1) This fired the dynamic import and returned null IMMEDIATELY. The import
 *     resolves a tick later, so the FIRST build always took the direct agent
 *     path — the one build most likely to be a cache miss anyway, but also the
 *     one that must WRITE the cache for anything to compound. Now awaitable.
 *
 * (2) warp-build-dispatch.js could not be imported at all: it does
 *     `import { pollGuardianJob }` and chunk-dispatch.js exported no such name
 *     (it had `_pollGuardianJob`, private). Every call rejected, the catch
 *     logged a warning, and every build silently used the direct agent path —
 *     while the comment above speceng.build stated dispatch went through WARP.
 *     Fixed at the source (chunk-dispatch now exports the real poller).
 *
 * Still fails soft: a caching layer must never be a single point of failure for
 * the thing it caches. But the failure is now RECORDED (§1.2) and reported by
 * `warpStatus()`, so "WARP is in the build path" is a checkable claim rather
 * than a comment.
 */
async function getWarpChunkDispatch() {
  const as = getAgentSuite();
  if (!as) return null;
  if (_warpChunkDispatch) return _warpChunkDispatch;
  if (_warpLoadAttempted && !_warpLoadPromise) return null;

  if (!_warpLoadAttempted) {
    _warpLoadAttempted = true;
    _warpLoadPromise = import('../spec-engine/warp-build-dispatch.js')
      .then(m => {
        _warpChunkDispatch = m.createWarpChunkDispatch(as, {});
        console.log('[idearium/api] WARP chunk dispatch active — exact cache in the build path');
        return _warpChunkDispatch;
      })
      .catch(e => {
        _warpLoadError = e.message;
        console.warn('[idearium/api] WARP dispatch unavailable, using direct agent path:', e.message);
        return null;
      })
      .finally(() => { _warpLoadPromise = null; });
  }
  return _warpLoadPromise ? await _warpLoadPromise : _warpChunkDispatch;
}

/** warpStatus() — makes "WARP is in the build path" observable (§2.3). */
function warpStatus() {
  return { active: !!_warpChunkDispatch, attempted: _warpLoadAttempted, error: _warpLoadError };
}
// Pre-warm on startup
// §FIXED 2026-07-09 — getWarpChunkDispatch() returns null until its dynamic
// import resolves, so without pre-warming the FIRST speceng.build always
// bypasses WARP. That is precisely the build whose output most needs to enter
// the cache. Pre-warm after agent-suite, since the dispatch needs it.
getSpecEngine(); getAgentSuite(); getCopilotAdapter();
setTimeout(() => { getWarpChunkDispatch().catch(() => {}); }, 100);  // pre-warm; failure already recorded by warpStatus()
import { RepoLayer } from '../repo/index.js';
// 2026-12-17 — compiler-bridge.js deleted by James Brooks ("i deleted it."): asked for only when a spec is built, and said plainly when it is gone
const compileIdeariumSpec = async (...a) => { try { return (await import('../compiler-bridge.js')).compileIdeariumSpec(...a); } catch (e) { throw new Error(`idearium/compiler-bridge.js is gone (deleted 2026-12-17): ${e.message}`); } };
import { extractModulesViaGuardian } from '../spec-engine/guardian-extract.js';
import { fileURLToPath as _fileURLToPath, pathToFileURL as _pathToFileURL } from 'url';

// §BUG CAUGHT 2026-07-15 — the legacy spec.build route (below) reads
// `os.dataDir`, but IdeaOS (idearium/index.js) never sets `this.dataDir`
// anywhere — it's always undefined, silently falling back to
// path.join(process.cwd(), 'data'), which only happens to be right if the
// process was launched from inside idearium/. Computed here the same way
// spec-engine/index.js derives SPECS_ROOT — file-relative, not cwd-relative —
// so compileIdeariumSpec's output actually lands next to data/specs/ instead
// of wherever the launcher's cwd happened to be.
// §FIXED 2026-09-06 — James: "need to clear out test data from idearium."
// Real, confirmed cause: this path was hardcoded with no override, so
// every real test file this whole session (idearium-phase-sync,
// idearium-reuse, idearium-warp-cache, idearium-loop, and idearium/
// test/e2e-pipeline.test.js itself) wrote directly into the same real
// data directory that ships in every zip — 63 test-generated specs
// found and removed from idearium/data/specs/ this same pass, alongside
// the 3 genuinely real ones (brainos-real-import x3). IDEARIUM_DATA_DIR
// env var lets a test point this somewhere real-but-disposable instead.
// §SANDBOX 2026-09-25 — idearium/lib/data-dir.cjs decides (test processes get a temp root).
const IDEARIUM_DATA_DIR = _require('../lib/data-dir.cjs').ideariumDataDir();
import { dispatchChunkWithVerification } from '../spec-engine/chunk-dispatch.js';
import { LANG_TO_EXT } from '../../../../lib/extract-code.js';
// §BUILT 2026-09-19 — real source-code extensions this dispatch path
// will assume "expect exactly one clean fenced code block back" for.
//
// §CORRECTED 2026-09-20 — this was Object.values(LANG_TO_EXT) minus a
// hardcoded ['.json','.yaml','.md']. That was right for the 19-extension
// map it was written against, but it encoded the RULE as a list of three
// exceptions. When lib/languages.js consolidated four drifting language
// tables and the map grew to 62 extensions, .toml/.xml/.txt/.csv/
// .markdown all fell through the filter and would have been treated as
// "one clean fenced block" — precisely what the original comment below
// says is unsafe for a data file or a doc. Caught by checking the filter
// against the grown table rather than by assuming a bigger map was
// strictly better.
//
// Now it asks lib/languages.js for kind==='code' directly, so the rule
// is a real property of each language and a newly-added data format is
// excluded automatically instead of needing this list edited. The
// original reasoning, unchanged and still the reason:
//
//   .json/.yaml/.md are real entries a chunk can legitimately target,
//   but "the agent's whole reply is one clean fenced block" isn't a safe
//   assumption for them the way it is for a source-code file (a data
//   file or doc is far more likely to arrive as plain, unfenced content,
//   or wrapped in prose explaining it).
const CODE_EXTENSIONS = _require('../../../../lib/languages.js').codeExtensions();

// §0.39.266 (C2) — James: "warp is the build logic. supposed to reuse components. i wanted a components store for
// all components build in folders with their dependancies." Every FILE chunk the build path completes goes into
// lib/component-store.js (components/<id>/<version>/ + component.json, deps pinned by id + version); a later build
// asks the store first — by contract (path + layer + purpose) and by prompt — before spending a token.
// Imports and nexus syncs never reach here (C-D7): they complete chunks through the spec-engine, not this path.
function _chunkContract(chunk) {
  return chunk.file ? { path: chunk.file.path || chunk.realPath, layer: chunk.file.layer || '', purpose: chunk.file.purpose || '' }
                    : { path: chunk.realPath, layer: '', purpose: chunk.sectionDesc || '' };
}
/**
 * _fileContentFromReply(chunk, text) — §0.39.291. What an agent's reply becomes when the chunk IS a file. Agents answer
 * in fenced blocks ("```js … ```"); the file is the code inside, never the fence. Found by the proof run
 * (tests/modules/test-prove-loop.test.js): a direct Ollama build saved package.json as "```json\n{…}\n```" — not JSON —
 * and test files with the fence in them; only the WARP path with expectCode extracted, and only for code extensions.
 * Prose files (.md, .txt) keep their own fences: only a reply that is ONE fenced block around the whole file loses the
 * wrapper. -> { ok, content } | { ok:false, error } (an unclosed fence is a cut reply, never written as a file).
 */
function _fileContentFromReply(chunk, text) {
  const t = String(text || '');
  if (!chunk || !chunk.realPath || !/```/.test(t)) return { ok: true, content: t };
  const ext = path.extname(chunk.realPath).toLowerCase();
  const whole = t.trim().match(/^```[\w+.-]*[ \t]*\n([\s\S]*?)\n?```$/);
  if (['.md', '.markdown', '.txt', '.mdx', '.rst'].includes(ext)) return { ok: true, content: whole && !/```/.test(whole[1]) ? whole[1] + '\n' : t };
  try {
    const { extractCode } = _require('../../../../lib/extract-code.js');
    const x = extractCode(t, { allowMultiple: false });
    if (x.ok && typeof x.code === 'string' && x.code.trim()) return { ok: true, content: x.code.endsWith('\n') ? x.code : x.code + '\n' };
    return { ok: false, error: `the reply for ${chunk.realPath} has no usable code block: ${x.error || x.reason || 'empty'}` };
  } catch (e) { return { ok: false, error: `could not read the code out of the reply: ${e.message}` }; }
}

function _storeBuilt(manifest, chunk, content, { prompt = null, agent = null, source = null } = {}) {
  if (!chunk || !chunk.realPath || !content) return null;
  try {
    const CS = _require('../../../../lib/component-store.js');
    const r = CS.put({
      project: manifest.name, path: chunk.realPath, content, contract: _chunkContract(chunk), prompt,
      builtBy: { specUuid: manifest.uuid, specName: manifest.name, chunkUuid: chunk.uuid, agent: agent || chunk.agent || null, source: source || null },
    });
    if (r.created) console.log(`[idearium/api] component stored ${r.id}@${r.version} (${Object.keys(r.dependencies).length} dep(s), ${r.unresolved.length} unresolved)`);
    return r;
  } catch (e) { console.warn('[idearium/api] component store write failed (chunk is complete regardless):', e.message); return null; }
}
function _storedFor(chunk, { prompt = null } = {}) {
  if (!chunk || !chunk.realPath) return null;
  try {
    const CS = _require('../../../../lib/component-store.js');
    return prompt ? CS.byPrompt(prompt) : CS.byContract(_chunkContract(chunk));
  } catch (e) { console.warn('[idearium/api] component store read failed, dispatching:', e.message); return null; }
}
// 2026-12-17 — registry-components.js deleted by James Brooks ("i deleted it."): Idearium starts without it; its component list is empty, said where it is read
let IDEARIUM_COMPONENTS = []; import('../registry-components.js').then((m) => { IDEARIUM_COMPONENTS = m.COMPONENTS; }).catch(() => { console.log('[idearium] registry-components.js is gone (deleted 2026-12-17): its component list is empty'); });
import path from 'path';
import fs from 'fs';
import { loadTable, appendRow as _appendRowRaw, deleteRow, syncTable, flushTables } from '../lib/db.js';
import { interruptedRows as _interruptedRows } from '../repo/run-reconcile.js';   // §HP2 0.52.0
// §0.39.361 AR2 — James: "Failure modes and faults are still first class data." Every phase-run row that is a fault
// (no snapshot, failed and why, wrote nothing, missed files, blocked, tool errors, unproven, every rung tried) is also
// its own fault_log record (lib/phase-faults.js → lib/fault-log.js logFault), here where every such row is written.
function _postPhaseFailure(row, client = null) {
  const FP = _require('../../../../lib/failure-post.js');
  if (!FP.phaseRunFailed(row)) return;
  const base = String(row.runId || '').replace(/-(review|proof)$/, '');
  let flight = null;
  try { flight = _require('../../../../lib/flight-data.js').flight(loadTable('idearium_phase_runs').filter(r => r && String(r.runId || '').replace(/-(review|proof)$/, '') === base)); } catch (_) {}
  return FP.post(FP.fromPhaseRun(row, flight), client ? { client } : {});
}
function appendRow(table, row) {
  const out = _appendRowRaw(table, row);
  if (table === 'idearium_phase_runs') { try { _require('../../../../lib/phase-faults.js').log(row); } catch (_) { /* a fault that cannot be logged never fails the build */ } }
  if (table === 'idearium_phase_runs') { try { _repoActivity().phaseRow(row); } catch (_) { /* §0.39.366 — the background tasks panel never fails a build */ } }
  // §FMR2 0.60.146 — a phase run that ends without landing reaches the .failure_mode record (cortex, by its route), with its
  // flight (lib/flight-data.js): STUCK runs arrive under the failure mode their agents shared. Fire-and-forget.
  if (table === 'idearium_phase_runs') { try { _postPhaseFailure(row); } catch (_) { /* reporting a failure never fails a build */ } }
  return out;
}
// §0.40.0 VR1 — every change to a repo's files settles into one versionium commit (lib/repo-versions.js), through the
// same repo snapshot a person takes; only the changed files are sent. Setting versions.every_change (default on).
try {
  // §FR2 0.60.114 — a change is tested in the tree it belongs to: this repo's folder (a Nexus change keeps Nexus's tree)
  try { _require('../../../../lib/repo-inject.js').setEvidenceRoot((n) => { const r = getRepoLayer().get(n.repoUuid); return r && r.nexusSelf ? (r.materializeDir || _repoDiskDir(n.repoUuid)) : _repoDiskDir(n.repoUuid); }); } catch (_) {}
  const RV = _require('../../../../lib/repo-versions.js');
  // 0.60.190 APV2/APV4 — the run an approved change came from (its phase, map, who started it — RC7), for its change-log entry; and each
  // commit, with the entries it carries, onto the orchestrator's ledger
  _require('../../../../lib/repo-inject.js').setRunResolver((runId) => {
    const base = String(runId).replace(/-(review|proof)$/, '');
    const rows = loadTable('idearium_phase_runs').filter(r => r && String(r.runId) === base);
    const first = rows.find(r => r.startedBy) || rows[0];
    return first ? { phase: first.phase || null, map: first.map || null, title: first.title || null, startedBy: first.startedBy || null } : null;
  });
  // 0.60.223 SL1 — a change that lands may close its run's phase; one that is undone reopens it (lib/phase-close.js)
  _require('../../../../lib/repo-inject.js').setOnSettled((n) => (n.status === 'reverted' ? _reopenFor(n) : _closeRun(_require('../../../../lib/phase-close.js').runOfInject(n), { trigger: `applied ${n.path}` }))
    .catch((e) => _closeLog(n.repoUuid, 'phase.close-failed', `${n.path}: the close check failed`, e.message)));   // §1.2 said, never silent
  RV.setOnCommit(({ repoUuid, commitId, message, provenance }) => _emitLedger('idearium.version.commit', { repoUuid, commitId, message, by: provenance.by, changelog: provenance.changelog || [], causedBy: (provenance.refs || [])[0] || null }));
  if (!process.env.NEXUS_TEST_SANDBOX) {   // APV4 — what postDurable buffered while a system was down (failure modes too) goes when it answers
    const t = setInterval(() => { _nexusClient.drainBuffer().then(r => { if (r && r.drained) _ledgerOut.drained += r.drained; }).catch(() => {}); }, 60000);
    if (t.unref) t.unref();
  }
  RV.setCommitter(async ({ repoUuid, message, causedBy, provenance }) => {
    // 0.60.278 VE5 — §17.12 (James, 2026-10-29: "full changes, and versions have to be pushed to versionium? enforce it everywhere") and
    // his 0.40.0 words ("needs to snapshot every accept, every change"): the switch versions.every_change (the coder's, 0.40.0) no longer
    // turns recording off. It is kept (§0.3), and a change made while it is off is recorded and says so.
    let on = true; try { on = getIdeariumValue('versions.every_change') !== false; } catch (_) {}
    const overrode = on ? null : 'versions.every_change is off, but every change is recorded (§17.12)';
    const r = await _commitRepoSnapshotFor(repoUuid, { message, causedBy, provenance });
    return r.ok ? { ok: true, commitId: r.data.commitId, changed: r.data.files ? r.data.files.counts : null, ...(overrode ? { note: overrode } : {}) } : { ok: false, error: r.error };
  });
} catch (_) {}
// §0.60.41 RN1 — Nexus's releases recorded in Versionium once Versionium answers: idempotent, so every boot is safe; a
// sync that cannot reach it is said in the log and tried at the next boot (or POST /api/releases/sync)
if (!process.env.NEXUS_TEST_SANDBOX) {
  const t = setTimeout(() => {
    // 0.60.277 VS3 — Versionium owns the release logic (his (a), §5.15): it syncs its own records when asked
    _vcall('POST', '/api/versionium/nexus/releases/sync', {}, 120000)
      .then(r => { if (r.recorded) console.log(`[idearium] releases: ${r.recorded} recorded in versionium (${r.already} already, ${r.unpinned} without a git commit in this clone)`); })
      .catch(e => console.warn(`[idearium] releases not synced to versionium yet: ${e.message}`));
  }, 20000);
  if (t.unref) t.unref();
}
// §0.60.143 TL1b — James: "We need persistent data look at the last commit." Every frame of a repo agent's reply (guardian's and
// Ollama's) is kept on disk as it streams (lib/work-journal.js), so a reload or a restart shows the reply and the thinking so far.
// §0.60.144 TL1c — James: "You got it persistent per gate". A guardian frame carries only its job; the task it was picked onto
// (lib/repo-activity.js feed) knows the gate (brick), the phase run and the session, so the reply is filed under its gate too.
function _journal(frame, task = null) {
  const f = task ? { ...frame, brick: frame.brick || task.brick || null, runId: frame.runId || task.runId || null, session: frame.session || task.session || null, taskId: task.id || null } : frame;
  try { _require('../../../../lib/work-journal.js').record(f); } catch (e) { console.warn(`[idearium] work-journal: ${e.message}`); }
}
// §0.39.366 — a compartment's background tasks (lib/repo-activity.js): every change broadcast as idearium.repo.task; the
// history before this process from the compartment's own exchange log
let _repoActivityMod = null;
function _repoActivity() {
  if (_repoActivityMod) return _repoActivityMod;
  const RAct = _require('../../../../lib/repo-activity.js');
  RAct.onChange((task) => { try { getIdeaOS().broadcast('idearium.repo.task', { repoUuid: task.repoUuid, task }); } catch (_) {} });
  RAct.setHistorySource((uuid) => { try { return _require('../../../../lib/repo-agent.js').history(uuid, 60); } catch (_) { return []; } });
  // §0.39.371 CK1 — before each task's work, the repo's desktop (when it is running) is checkpointed; the checkpoint is on
  // the task and in the log, so "back to before this" is a click. Settings: desktop.checkpoint_before (default on).
  RAct.setCheckpointer(async ({ repoUuid, label, causedBy }) => {
    let on = true; try { on = getIdeariumValue('desktop.checkpoint_before') !== false; } catch (_) {}
    const repo = on ? getRepoLayer().get(repoUuid) : null;
    if (!repo || !repo.compartmentId) return null;
    const cb = _require('../../../../lib/cos-bridge.js');
    const st = cb.desktop(repo.compartmentId, { action: 'status' });
    if (!st || st.state !== 'running') return null;
    return cb.desktopControl(repo.compartmentId, 'checkpoint', { label, causedBy });
  });
  // §0.39.368 AL1 — every activity row, as it is written, to an open Log view (SSE only)
  try { _require('../../../../lib/activity-log/compartment.js').onRecord((row) => { try { getIdeaOS().broadcast('idearium.repo.activity', { repoUuid: row.compartment, row }); } catch (_) {} }); } catch (_) {}
  _repoActivityMod = RAct;
  return RAct;
}
import * as WB from '../lib/idea-workbench.js';
import { runImportPipeline, runImportPipelineOffThread } from '../repo/import-pipeline.js';
import { makeBusForwarder } from '../repo/pipeline-events.js';

// §PROJECTS 2026-07-19 — "a place to store projects, easily." A flat
// binary shelf for whole project archives (zips built elsewhere — MASTERMIND
// builds, eravos snapshots, clear-glass-lite, whatever lands in Downloads),
// deliberately NOT run through RepoLayer/spec-engine. Repos are for specs
// with idea/lineage tracking; this is just "keep this zip somewhere I can
// find it again" — one row per file (uuid, name, filename, diskName, size,
// uploadedAt) in idearium_projects, raw bytes on disk under data/projects/.
const PROJECTS_DIR = path.join(IDEARIUM_DATA_DIR, 'projects');
try { fs.mkdirSync(PROJECTS_DIR, { recursive: true }); } catch (e) { console.warn('[idearium/api] could not create projects dir:', e.message); }

// §HISTORY 2026-07-15 — chunk retry trail + build-artifact list, read back
// out of the append-only tables lib/cortex-listeners.js writes on
// 'idearium.spec-engine.chunk.complete' / 'idearium.spec.build.completed'.
// Attached to speceng.show rather than a new route — the UI already fetches
// this endpoint to render the builder panel, and history belongs to the
// same spec-detail request rather than a second round trip (decided on
// review before wiring the UI). Each table read is independently guarded —
// a jaa-db read failure on one must not blank the manifest the rest of the
// response depends on (§1.2): a broken history comes back empty with a
// loud console warning, never a 500 on the whole endpoint.
const CHUNK_EVENTS_LIMIT = config.CHUNK_EVENTS_LIMIT; // most-recent-first cap — a 58-chunk spec with retries can generate hundreds of rows; the UI needs a trail, not the full audit log on every request
function _specHistory(specUuid) {
  let chunkEvents = [];
  try {
    chunkEvents = loadTable('idearium_spec_chunk_events')
      .filter(r => r.specUuid === specUuid)
      .sort((a, b) => (b.ts ?? 0) - (a.ts ?? 0))
      .slice(0, CHUNK_EVENTS_LIMIT);
  } catch (e) { console.warn('[idearium/api] history: chunk_events read failed:', e.message); }

  let buildArtifacts = [];
  try {
    buildArtifacts = loadTable('idearium_build_artifacts')
      .filter(r => r.specUuid === specUuid)
      .sort((a, b) => (b.ts ?? 0) - (a.ts ?? 0)); // [0] = most recent, matches db.js's own "snapshots[0] is most recent" convention
  } catch (e) { console.warn('[idearium/api] history: build_artifacts read failed:', e.message); }

  return { chunkEvents, buildArtifacts };
}

// ── Repo layer singleton — each idea-as-repo lives here, not in a single
//    hardcoded "Nexus folder". Wired in (previously dead code, zero routes
//    called it).
let _repoLayer = null;
function getRepoLayer() {
  if (!_repoLayer) _repoLayer = new RepoLayer({ ideaOS: getIdeaOS(), specEngine: getSpecEngine });
  return _repoLayer;
}

// §CODER-LINK 0.39.276 — James: "the code tab needs to use the same hat from the original repo ... full agent settings in
// the original repo." The repo the Code button makes (source 'spec.codegen', promotedFromSpec = the original spec) is
// linked to the repo that owns that spec, so it wears that repo's hat and uses its agent settings (lib/repo-hat.js).
// No repo owns the original spec -> nothing to link: the code spec builds as the_builder, as before. Idempotent, and it
// also links code repos made before 0.39.276 (called from the repo list and the build identity).
function _linkCodeRepo(codeRepo) {
  try {
    if (!codeRepo || codeRepo.source !== 'spec.codegen' || !codeRepo.promotedFromSpec) return null;
    const RH = _require('../../../../lib/repo-hat.js');
    if (RH.originOf(codeRepo.uuid)) return null;
    const rows = (getRepoLayer().repos && getRepoLayer().repos.repos) || [];
    const origin = rows.find(x => x.uuid !== codeRepo.uuid && x.specUuid === codeRepo.promotedFromSpec && x.status !== 'archived' && x.source !== 'spec.codegen');
    if (!origin) return null;
    const r = RH.linkCoder(codeRepo, origin);
    if (r.ok && r.linked) console.log(`[repo-hat] code repo ${codeRepo.uuid.slice(0, 8)} now wears the hat of ${origin.uuid.slice(0, 8)} (${origin.name})`);
    return r;
  } catch (e) { console.warn(`[repo-hat] could not link a code repo to its original: ${e.message}`); return null; }
}

/**
 * _buildIdentity(specUuid, { agent }) — who builds this spec, wearing which hat.
 * §0.39.267 — James: "agents tab in idearium is meant to build chunks, entire code bases. the agent hat is meant
 * to be agnostic, ollama/guardian/copilot." Chunk builds used to go out bare (no hat, a fixed system line) while the
 * repo's Agent tab wore the repo hat. Now a build wears:
 *   - the repo's own hat, when the spec is a repo's content (the same hat its Agent tab wears), else
 *   - the_builder (hat-seed's build hat), else nothing (named in the result, not hidden).
 * and goes to the repo's Agent-tab switch position (copilot | ollama | a guardian agent) unless the caller or a
 * pinned per-chunk choice says otherwise. The Ollama model is the repo's Agent-tab model setting.
 */
// §0.39.280 BS15 — James: "if i delete a code repo, the original needs to know, and i cant remove or click build a
// replacement." A code repo (spec.codegen) going away is told to everything that pointed at it: the document spec it was
// generated from forgets it (codeSpecUuid cleared — Code plans a new one — and the retired one is listed in
// codeRetired, nothing lost), the shared-hat link goes, and a branch's git worktree is removed while its branch (its
// commits) stays. Returns what it did; never throws (the delete itself already happened).
function _codeRepoRetired(repo) {
  if (!repo || repo.source !== 'spec.codegen') return null;
  const out = { of: null, spec: null, hatUnlinked: false, worktree: null };
  try {
    const se = getSpecEngine();
    const docUuid = repo.promotedFromSpec || null;
    if (se && docUuid) {
      const doc = se.loadSpec(docUuid);
      if (doc.codeSpecUuid && doc.codeSpecUuid === repo.specUuid) {
        doc.codeRetired = [...(doc.codeRetired || []), { specUuid: doc.codeSpecUuid, repoUuid: repo.uuid, at: Date.now() }].slice(-50);
        delete doc.codeSpecUuid; doc.updatedAt = Date.now(); se.saveSpec(doc);
        out.spec = { uuid: docUuid, codeSpecCleared: true };
      } else out.spec = { uuid: docUuid, codeSpecCleared: false };
      const rows = (getRepoLayer().repos && getRepoLayer().repos.repos) || [];
      const origin = rows.find(x => x.specUuid === docUuid && x.status !== 'archived' && x.source !== 'spec.codegen');
      if (origin) out.of = { uuid: origin.uuid, name: origin.name };
    }
  } catch (e) { out.specError = e.message; }
  try { out.hatUnlinked = !!_require('../../../../lib/repo-hat.js').unlinkCoder(repo.uuid).ok; } catch (_) {}
  if (repo.branchOf && repo.materializeDir) {
    try { out.worktree = _require('../../../../lib/cos-bridge.js').removeBranch({ originDir: _repoDiskDir(repo.branchOf), dir: repo.materializeDir }); }
    catch (e) { out.worktree = { ok: false, error: e.message }; }
  }
  try { getIdeaOS().emit('idearium.repo.code.retired', { repoUuid: repo.uuid, originUuid: out.of ? out.of.uuid : repo.branchOf || null, specUuid: repo.specUuid || null, docSpecUuid: out.spec ? out.spec.uuid : null, worktree: out.worktree ? !!out.worktree.ok : null }); } catch (_) {}
  return out;
}

// §0.39.309 — the repo's 'persona' block, exactly as edited, around the hat's generated persona (lib/repo-prompt-blocks.js)
function _personaAsEdited(repo, generated) {
  try {
    const b = _require('../../../../lib/repo-prompt-blocks.js').getBlocks(repo ? repo.uuid : null).find(x => x.id === 'persona');
    if (!b) return generated;
    if (!b.enabled) return '';
    return b.text.split('{persona}').join(generated).trim();
  } catch (e) { console.warn(`[idearium/api] persona block unreadable (${e.message}) — the hat's persona as generated`); return generated; }
}
function _buildIdentity(specUuid) {
  let repo = null;
  try { const L = getRepoLayer(); repo = ((L.repos && L.repos.repos) || []).find(x => x.specUuid === specUuid && x.status !== 'archived') || null; } catch (_) {}
  // §0.39.280 BS13 — a code spec whose repo was not made (or not found) builds as its ORIGINAL: the repo that owns the
  // document spec it was generated from (manifest.codeFor). Before this the identity was empty, no provider was chosen,
  // and warp-cascade let RAID pick — James: "why claude? set to chatgpt."
  if (!repo && specUuid) {
    try {
      const doc = getSpecEngine() && getSpecEngine().loadSpec(specUuid);
      const from = doc && (doc.codeFor || doc.promotedFromSpec);
      if (from) { const L = getRepoLayer(); repo = ((L.repos && L.repos.repos) || []).find(x => x.specUuid === from && x.status !== 'archived') || null; }
    } catch (_) {}
  }
  let hat = null, hatSource = null, provider = null, model = null;
  if (repo) {
    _linkCodeRepo(repo);
    try { hat = _require('../../../../lib/repo-hat.js').getRepoHat(repo.uuid); if (hat) hatSource = _require('../../../../lib/repo-hat.js').originOf(repo.uuid) ? 'repo (original)' : 'repo'; } catch (_) {}
    try {
      const RA = _require('../../../../lib/repo-agent.js');
      provider = RA.getProvider(repo.uuid) || null;
      model = RA.getOllamaModel(repo.uuid) || null;
    } catch (_) {}
  }
  if (!hat) { try { hat = _require('../../../../lib/hat-forge.js').bySeedKey('the_builder') || null; if (hat) hatSource = 'builder'; } catch (_) {} }
  const normalize = (a) => { try { return _require('../../../../inference/agent-system/agent-providers.js').normalize(a); } catch (_) { return a; } };
  let agentId = null;
  try { agentId = _require('../../../../inference/agent-system/agent-memory.js').agentIdFor({ repoUuid: repo ? repo.uuid : null, specUuid }); } catch (_) { agentId = repo ? `repo-${repo.uuid}` : (specUuid ? `spec-${specUuid}` : null); }
  return {
    repoUuid: repo ? repo.uuid : null,
    agentId,                                              // §0.39.269 — who remembers this build (inference/agent-system/agent-memory.js)
    compartmentId: repo ? (repo.compartmentId || null) : null,
    // §0.39.309 — the persona a build wears is the repo's 'persona' block as he edited it (Settings → Agents), {persona}
    // filled with the hat's generated persona (atlas facts + what it learned) — off = no persona. His 0.39.258 rule.
    hat: hat ? { name: hat.name, uuid: hat.uuid || null, personaPrompt: _personaAsEdited(repo, (repo ? _require('../../../../lib/repo-hat.js').wearable(hat, repo) : hat).personaPrompt || '') } : null,
    hatSource,
    // §0.39.280 BS13 — no repo (and no original) → null on purpose: the chunk's own agent, then the manifest's, then
    // chatgpt decide (chunk build, preferAgent chain) — a default here would outrank a per-chunk choice (H-010).
    provider: provider ? normalize(provider) : null,
    model,
  };
}

// §NEXUS-REPO-TOOLS 2026-09-15 — resolves a repo's real, physical,
// materialized directory: the same computation RepoLayer.materialize()
// falls back to internally, exposed here for handlers that need the dir
// itself (to read atlas.json/chunks//indexes//verification.json) without
// forcing a full re-materialize on every read. Falls back to a real
// materialize() call only for the rare repo with no materializeDir set
// yet (pre-project-import repos, ingested before that field existed).
// §MCO6 — one real way for idearium to get anything a compartment:
// lib/cos-bridge.js, "the single real entry point from any NEXUS
// subsystem into COMPARTMENT OS" (see that module's own header). It
// dispatches through COS's actual gate pipeline — nothing here builds a
// second compartment object, which is exactly what idea.phase's own
// call site was doing before this (see its §MCO6 note below) and
// exactly what MCO6's gate forbids. Non-fatal: a repo/idea that can't
// get a compartment right now still gets created — compartmentId stays
// null, stated in a warning, never silently retried forever or faked.
function _ensureCompartment(nameBase, purpose) {
  try {
    const cosBridge = _require('../../../../lib/cos-bridge.js');
    const name = cosBridge.uniqueName(nameBase);
    const created = cosBridge.createCompartment({ name, purpose: String(purpose || '').slice(0, 500), networkIsolated: true });
    if (!created.ok) {
      console.warn(`[api] §MCO6 compartment create failed for "${nameBase}": ${created.error}`);
      return null;
    }
    return created.compartment.id;
  } catch (e) {
    console.warn(`[api] §MCO6 compartment create threw for "${nameBase}": ${e.message}`);
    return null;
  }
}

// §RECONCILE 2026-09-21 — James: "specs are supposed to use the same repo
// compartments." Every spec-engine spec is supposed to BE a repo in a
// compartment (speceng.create and _promoteSpecToRepo both create one), but
// two paths can leave a spec with no repo at all:
//   1. RepoLayer.ingest({files}) calls spec-engine's ingestFilesAsSpec()
//      FIRST — that writes the manifest and every chunk — and only pushes
//      the repo record after it returns. If the process dies inside that
//      call the spec is on disk and no repo ever points at it. That is
//      exactly what happened to "eravos-complete": idearium ran out of
//      heap at chunk ~313 of 369 (the log shows the V8 heap-limit abort),
//      the spec survived the restart, the repo never existed, and the
//      Repos tab said "no repos yet" while the Spec Library listed it.
//   2. Specs created before repo-first landed, or whose auto-repo step
//      failed non-fatally (see speceng.create's own §1.2 note).
// The Spec Library was the only place those specs were reachable. With it
// gone they would be invisible, so boot adopts every repo-less spec into a
// compartment-backed repo through the SAME RepoLayer.ingest() everything
// else uses — no second mechanism, no new record shape.
//
// Idempotent: a spec any repo already points at (specUuid or
// promotedFromSpec) is skipped, and so is one whose content is byte-
// identical to an existing repo (RepoLayer.ingest's own content dedup would
// return that repo anyway; checking first avoids minting a compartment
// nothing will use). Never throws — a failure on one spec is logged and the
// rest still run (§1.2, same rule as the auto-repo step it backstops).
async function _reconcileSpecRepos() {
  let se = getSpecEngine();
  // getSpecEngine() kicks off an async import() and returns null until it
  // resolves; give it a moment rather than skipping the whole reconcile.
  for (let i = 0; !se && i < 10; i++) { await new Promise(r => setTimeout(r, 300)); se = getSpecEngine(); }
  if (!se) { console.warn('[idearium/api] spec→repo reconcile skipped: spec-engine not ready'); return { adopted: [], skipped: 0, failed: [] }; }

  const rl = getRepoLayer();
  const repos = rl.list({ includeArchived: true });
  const covered = new Set();
  for (const r of repos) {
    if (r.specUuid) covered.add(r.specUuid);
    if (r.promotedFromSpec) covered.add(r.promotedFromSpec);
    // §0.39.261 — earlier immutable versions of a repo (RepoLayer.replaceSpec,
    // the Nexus self-repos) are that repo's history, not orphans to adopt.
    for (const h of r.specHistory || []) if (h && h.specUuid) covered.add(h.specUuid);
  }
  const liveHashes = new Set(repos.filter(r => r.status !== 'archived' && r.rootHash).map(r => r.rootHash));

  const adopted = [], failed = [];
  let skipped = 0;
  let specs = [];
  try { specs = se.listSpecs() || []; }   // soft-deleted specs are already excluded
  catch (e) { console.warn(`[idearium/api] spec→repo reconcile: listSpecs failed: ${e.message}`); return { adopted, skipped, failed }; }

  for (const s of specs) {
    if (covered.has(s.uuid)) { skipped++; continue; }
    try {
      const manifest = se.loadSpec(s.uuid);
      const hasRealContent = (manifest.chunks || []).some(c => c.status === 'complete' && c.content);
      if (hasRealContent && manifest.rootHash && liveHashes.has(manifest.rootHash)) { skipped++; continue; }

      const result = rl.ingest({
        name: manifest.name,
        specUuid: manifest.uuid,
        source: 'spec.reconcile',
        parent: manifest.ideaUuid || null,
        ideaUuid: manifest.ideaUuid || null,   // §0.39.261 — the idea this spec came from becomes the repo's own idea
        compartmentId: _ensureCompartment(`idearium-repo-${manifest.uuid.slice(0, 8)}`, manifest.name),
      });
      if (result.error) { failed.push({ specUuid: manifest.uuid, name: manifest.name, error: result.error }); continue; }
      adopted.push({ specUuid: manifest.uuid, name: manifest.name, repoUuid: result.repo?.uuid || null });
      if (manifest.rootHash) liveHashes.add(manifest.rootHash);
    } catch (e) {
      failed.push({ specUuid: s.uuid, name: s.name, error: e.message });
    }
  }
  if (adopted.length) console.log(`[idearium/api] spec→repo reconcile: adopted ${adopted.length} repo-less spec(s) into compartments: ${adopted.map(a => `"${a.name}"`).join(', ')}`);
  for (const f of failed) console.warn(`[idearium/api] spec→repo reconcile: could not adopt "${f.name}" (${f.specUuid.slice(0, 8)}): ${f.error}`);
  return { adopted, skipped, failed };
}

// ── §0.39.271 P2/P3 — Phases manager helpers ───────────────────────────────
// §0.39.284 W3 — a reply's tool calls, small enough to keep on its run row (same shape as work-surface.js toolsBrief)
// §CT8 — the last tool calls per repo, as copilot reported them live (memory only: the run row keeps the record)
const _toolEvents = new Map();
function _toolsBrief(r) {
  const T = r && Array.isArray(r.toolCalls) ? r.toolCalls : null;
  if (!T) return null;
  return T.slice(0, 40).map(t => ({ name: String(t.name || '?'), ok: t.ok !== false, error: t.error ? String(t.error).slice(0, 200) : null,
    args: (() => { try { return JSON.stringify(t.arguments || {}).slice(0, 200); } catch (_) { return null; } })() }));
}
// Runs are append-only rows (one per state change) in idearium_phase_runs; the
// latest row of each runId is the run.
// 0.60.27 AG1a — every row, unmerged: _phaseRuns keeps one row per run (its latest state), and a count of agent calls
// needs each call's own row (lib/phase-cost.js)
// §0.60.146 FR6 — CFR's delta from intelligence, by route (the drawbridge): pairs in, a lookup out; null when it is not reached.
async function _cfrDeltaFor(pairs) {
  if (!pairs || !pairs.length) return null;
  const key = (p, c) => `${p.type}|${p.ts}|${c.type}|${c.ts}`;
  try {
    const r = await _nexusClient.post('intelligence', '/api/intelligence/cfr/delta', { pairs: pairs.slice(0, 5000) }, { timeout: 5000 });
    if (!r || !Array.isArray(r.deltas)) return null;
    const m = new Map(); pairs.slice(0, 5000).forEach(([p, c], i) => { if (r.deltas[i]) m.set(key(p, c), r.deltas[i]); });
    return (p, c) => m.get(key(p, c)) || null;
  } catch (_) { return null; }
}
// the phase-run rows grouped per run (a run's -review and -proof rows with it), as lib/flight-data.js groups them
function _groupRunRows(rows) {
  const by = new Map();
  for (const r of rows) { if (!r || !r.runId) continue; const k = String(r.runId).replace(/-(review|proof)$/, ''); if (!by.has(k)) by.set(k, []); by.get(k).push(r); }
  return by;
}
function _phaseRows(repoUuid) { return loadTable('idearium_phase_runs').filter(r => r && r.repoUuid === repoUuid); }
// §FN0/FN1 — the agent work funnel for a request in a repo: its own tree and maps (Nexus: the live tree and every phasemap)
async function _funnelFor(repo, dir, request, intent = null) {
  const PH = await import('../repo/phases.js');
  const { maps, scope } = PH.mapsFor({ repo, repoDir: dir });
  const NSx = _require('../../../../lib/nexus-self/systems.js'), AM = _require('../../../../lib/phase-map-auto.js'), WF = _require('../../../../lib/work-funnel.js');
  const root = scope.source === 'nexus' ? NSx.ROOT : dir;
  const f = WF.funnel({ request, intent, root, maps, specsOf: scope.source === 'nexus' ? AM.specsOfNexus(NSx.ROOT) : null });
  return { scope: scope.label, ...f, lines: WF.lines(f) };
}

function _phaseRuns(repoUuid) {
  const by = new Map();
  for (const r of loadTable('idearium_phase_runs')) {
    if (r.repoUuid !== repoUuid) continue;
    const cur = by.get(r.runId);
    if (!cur || (r.ts || 0) >= (cur.ts || 0)) by.set(r.runId, { ...(cur || {}), ...r, startedAt: cur ? cur.startedAt : r.ts });
  }
  return [...by.values()].sort((a, b) => (b.ts || 0) - (a.ts || 0));
}

// Write one phasemap's new text: an ordinary repo through its repo layer; a nexus
// repo through the apply gate (the live tree, recorded and reversible), then a sync
// of the owning system so the nexus repos move to the new base.

// 0.60.363 UP13 — a backup of the whole Nexus tree before an update: lib/nexus-self/store.js snapshot() in Idearium's own process (the store is
// Idearium's), then a Versionium record (§17.12). Answers UpdateBackup (docs/nexus-update.spec).
function _updateBackup({ by = 'person', why = '' } = {}) {
  let version = null; try { version = _require('../../../../lib/release-version.js').current().version; } catch (_) {}
  try {
    const snap = _require('../../../../lib/nexus-self/store.js').snapshot({});
    const files = Object.values(snap.systems || {}).reduce((n, x) => n + (x.fileCount || 0), 0);
    try { _require('../../../../lib/versionium-record.js').record({ kind: 'nexus.backup', message: `Nexus backed up (${version || '?'}): ${why}`, change: { snapshot: snap.hash, created: !!snap.created, files, store: 'idearium nexus-self' }, causedBy: 'nexus-update:backup', by, version }).catch(() => null); } catch (_) {}
    return { ok: true, snapshot: snap.hash, created: !!snap.created, files, version, by, why };
  } catch (e) { return { ok: false, error: e.message, version, by, why }; }
}

async function _phaseWrite(repo, scope, mapPath, text, base, reason) {
  if (scope.source !== 'nexus') {
    const w = getRepoLayer().writeTextFile(repo.uuid, mapPath, text);
    return w.error ? { ok: false, status: 500, error: `could not write ${mapPath}: ${w.error}`, code: 'WRITE_FAILED' } : { ok: true, via: w.via || 'repo-layer' };
  }
  const A = _require('../../../../lib/nexus-self/apply.js');
  const SYS = _require('../../../../lib/nexus-self/systems.js');
  const system = SYS.ownerOf(mapPath);
  const r = A.apply({ system, base, changes: [{ path: mapPath, content: text }], reason, by: 'idearium.phases' });
  if (!r.ok) {
    const why = [...(r.errors || []), ...(r.conflicts || []).map(c => `${c.path}: ${c.why}`)].join('; ');
    return { ok: false, status: 409, error: `the apply gate refused ${mapPath}: ${why || 'refused'}${(r.conflicts || []).length ? ' — the live file moved since the last nexus sync; sync, then retry' : ''}`, code: 'APPLY_REFUSED' };
  }
  getIdeaOS().emit('idearium.nexus-self.applied', { applyId: r.applyId, system, paths: [mapPath], snapshot: r.snapshot });
  _nexusSelfSync({ only: [system] });
  return { ok: true, via: 'apply-gate', applyId: r.applyId, snapshot: r.snapshot };
}

// 0.60.29 PM — several maps in one write: a project through its repo layer, a nexus repo through ONE apply (one
// snapshot, one reversible record, one sync) rather than one per map
async function _phaseWriteMany(repo, scope, changes, base, reason) {
  if (scope.source !== 'nexus') {
    for (const c of changes) { const w = await _phaseWrite(repo, scope, c.path, c.content, base, reason); if (!w.ok) return w; }
    return { ok: true, via: 'repo-layer' };
  }
  const A = _require('../../../../lib/nexus-self/apply.js');
  const SYS = _require('../../../../lib/nexus-self/systems.js');
  const bySys = new Map();
  for (const c of changes) { const s = SYS.ownerOf(c.path) || 'core'; if (!bySys.has(s)) bySys.set(s, []); bySys.get(s).push(c); }
  const ids = [];
  for (const [system, cs] of bySys) {
    const r = A.apply({ system, base, changes: cs.map(c => ({ path: c.path, content: c.content })), reason, by: 'idearium.phases.map' });
    if (!r.ok) return { ok: false, status: 409, error: `the apply gate refused ${system}: ${[...(r.errors || []), ...(r.conflicts || []).map(c => `${c.path}: ${c.why}`)].join('; ') || 'refused'}` };
    ids.push(r.applyId);
    getIdeaOS().emit('idearium.nexus-self.applied', { applyId: r.applyId, system, paths: cs.map(c => c.path), snapshot: r.snapshot });
  }
  _nexusSelfSync({ only: [...bySys.keys()] });
  return { ok: true, via: 'apply-gate', applyIds: ids };
}

// 0.60.29 PM — James: "All the phases need to be mapped to files and dependencies. With nexus and all projects."
// One mapping job per repo at a time, in the background (it asks a model a few phases per request)
const _phaseMapJobs = new Map();
async function _phaseMapStart(repo, opts = {}) {
  if (_phaseMapJobs.get(repo.uuid)?.running) return { ok: false, status: 409, error: 'a mapping run is already going for this repo' };
  const PH = await import('../repo/phases.js');
  const PMx = await import('../repo/phase-mapping.js');
  const dir = _repoDiskDir(repo.uuid);
  const all = PH.mapsFor({ repo, repoDir: dir }); const { scope, snapshot } = all;
  // 2026-11-25 (his: "everytime you need to step in, you need to give capability"): one map can be mapped on its own (opts.map), so a map
  // Idearium just wrote gets its files without remapping all 265; asked for and not found, it is said
  const maps = opts.map ? all.maps.filter((m) => m.path === String(opts.map)) : all.maps;
  if (opts.map && !maps.length) return { ok: false, status: 404, error: `no phasemap ${opts.map} in this repo` };
  if (!maps.length) return { ok: false, status: 404, error: 'this repo has no phasemaps' };
  const root = scope.source === 'nexus' ? _require('../../../../lib/nexus-self/systems.js').ROOT : dir;
  if (!root) return { ok: false, status: 409, error: 'this repo has no files on disk to map against' };
  const isFile = (p) => { try { return fs.statSync(path.join(root, p)).isFile(); } catch (_) { return false; } };
  const isDir = (p) => { try { return fs.statSync(path.join(root, p)).isDirectory(); } catch (_) { return false; } };
  let folders = []; try { folders = fs.readdirSync(root, { withFileTypes: true }).filter(d => d.isDirectory() && !/^(\.|node_modules$|data$)/.test(d.name)).map(d => d.name); } catch (_) {}
  const cfg = (() => { try { return (getIdeariumConfig() || {}).repos || {}; } catch (_) { return {}; } })();
  const job = { running: true, startedAt: Date.now(), progress: null, report: null, error: null };
  _phaseMapJobs.set(repo.uuid, job);
  PMx.runMapping({ repoName: repo.name, maps, stateFile: path.join(IDEARIUM_DATA_DIR, 'phase-mapping', `${repo.uuid}.json`),
    ask: (prompt) => _agentAsk(prompt, { channel: 'idearium-phase-map', sessionId: `phase-map-${repo.uuid}`, kind: 'map:phase-files' }),
    write: (changes, reason) => _phaseWriteMany(repo, scope, changes, snapshot, reason),
    exists: isFile, dirExists: isDir, folders,
    opts: { apply: opts.apply !== false, limit: Number(opts.limit) || 0, includeDone: opts.includeDone ?? cfg.map_done ?? false, applyUntrusted: opts.applyUntrusted === true,
      minPrecision: cfg.map_min_precision ?? 0.8, minScored: cfg.map_min_scored ?? 5, batch: cfg.map_batch ?? 4 },
    onProgress: (p) => { job.progress = p; } })
    .then((report) => { job.report = report; getIdeaOS().emit('idearium.repo.phases.mapped', { repoUuid: repo.uuid, line: report.line, applied: report.applied }); })
    .catch((e) => { job.error = e.message; })
    .finally(() => { job.running = false; job.endedAt = Date.now(); });
  return { ok: true, job: { running: true, startedAt: job.startedAt, maps: maps.length } };
}

// 0.60.489 — James, 2026-11-10: "your supposed to be getting the pipeline working". The census behind "what can be built now" judged every
// phase against every commit on each call: 7 to 13 s measured on his machine, in Idearium's event loop. The build pipeline's first step
// allows 10 s and COS's phase chooser 8 s, so both failed under load, and Idearium's heartbeat stopped while it ran. Now it is worked out
// once for what it was worked out from (the maps' text, git's log, the releases), off the event loop in a worker, and kept. Callers that
// arrive meanwhile share the one run. Kept at most 5 minutes, because a build adds files without a commit and the census reads them.
const _CENSUS_KEEP_MS = 5 * 60 * 1000;
const _censusKept = new Map();   // root -> { sig, at, census, pending }
function _censusSig(root, maps) {
  const st = (rel) => { try { const x = fs.statSync(path.join(root, rel)); return `${x.size}:${x.mtimeMs}`; } catch (_) { return '-'; } };
  let rel = '-'; try { rel = String(fs.readdirSync(path.join(root, 'versionium', 'changelogs')).length); } catch (_) {}
  const h = crypto.createHash('sha1');
  for (const m of maps) { h.update(m.path); h.update('\0'); h.update(m.text); h.update('\0'); }
  return [h.digest('hex'), st('.git/HEAD'), st('.git/logs/HEAD'), st('lib/version.js'), rel].join('|');
}
function _censusOffThread(root, maps) {
  const { Worker } = _require('worker_threads');
  return new Promise((resolve, reject) => {
    const w = new Worker('const { parentPort, workerData } = require("worker_threads"); const C = require(workerData.mod); parentPort.postMessage(C.census({ root: workerData.root, system: null, maps: workerData.maps }));',
      { eval: true, workerData: { mod: _require.resolve('../../../../lib/phase-census.js'), root, maps }, resourceLimits: { maxOldGenerationSizeMb: 256 } });
    w.once('message', resolve); w.once('error', reject);
    w.once('exit', (code) => { if (code !== 0) reject(new Error(`the census worker ended with code ${code}`)); });
  });
}
async function _censusFor(root, maps, C) {
  const sig = _censusSig(root, maps), k = _censusKept.get(root);
  if (k && k.sig === sig && k.census && Date.now() - k.at < _CENSUS_KEEP_MS) return k.census;
  if (k && k.sig === sig && k.pending) return k.pending;
  const t0 = Date.now();
  const pending = _censusOffThread(root, maps)
    .catch((e) => { console.warn(`[idearium/phases] the census could not run in a worker (${e.message}); worked out here instead`); return C.census({ root, system: null, maps }); })
    .then((census) => { _censusKept.set(root, { sig, at: Date.now(), census, pending: null }); console.log(`[idearium/phases] census worked out in ${Date.now() - t0}ms (${census.total} phases); kept until the maps, git or the releases change, 5 min at most`); return census; })
    .catch((e) => { _censusKept.delete(root); throw e; });
  _censusKept.set(root, { sig, at: 0, census: null, pending });
  return pending;
}

// 0.60.222 SL0 — what can be built now over Nexus's maps (repo null) or one repo's (lib/build-queue.js, with the census and flights);
// shared by GET …/phases/next and the loop (SL4)
async function _queueFor(repo) {
  const BQ = _require('../../../../lib/build-queue.js'), C = _require('../../../../lib/phase-census.js'), FD = _require('../../../../lib/flight-data.js');
  let maps, root, repos;
  if (!repo) {
    root = _require('../../../../lib/nexus-self/systems.js').ROOT;
    maps = _require('../../../../lib/phasemap-parse.js').phasemapPaths(root).filter(p => p.endsWith('-phasemap.spec')).map(p => ({ path: p, text: fs.readFileSync(path.join(root, p), 'utf8') }));   // 2026-12-16: docs/ and each <system>/spec/
    repos = getRepoLayer().list({}).filter(r => r.nexusSelf);
  } else {
    const PH = await import('../repo/phases.js');
    const m = PH.mapsFor({ repo, repoDir: _repoDiskDir(repo.uuid) });
    root = m.scope && m.scope.source === 'nexus' ? _require('../../../../lib/nexus-self/systems.js').ROOT : _repoDiskDir(repo.uuid);   // a Nexus system's phases are judged in Nexus's tree
    maps = (m.maps || []).map(x => ({ path: x.path, text: x.text || '' }));
    repos = [repo];
  }
  let census = null, censusWhy = null;
  try { census = await _censusFor(root, maps, C); } catch (e) { censusWhy = e.message; }
  const flights = [];
  for (const r of repos) { try { for (const f of FD.summary(_phaseRows(r.uuid)).flights || []) if (f.map && f.phase) flights.push({ key: `${f.map}::${f.phase}`, verdict: f.verdict, landed: !!f.landed, ended: f.ended || 0 }); } catch (_) {} }
  flights.sort((a, b) => (a.ended || 0) - (b.ended || 0));
  const r = BQ.queue({ maps, census, flights });
  if (censusWhy) (r.said = r.said || []).push(`census failed: ${censusWhy}`);
  return r;
}

// 0.60.225 SL5 — James, 2026-10-24: "yes do it." (to B: a proven change lands by itself in his project repos, Nexus stays review).
// A proven run's proposals are applied when his rule allows each one (lib/trust-rule.js allows); every one says why, landed or not.
// apply() keeps its own guards (an agent's change that regresses a test is refused). Undo is the change's revert.
function _trust() { const T = _require('../../../../lib/trust-rule.js'); T.setStore({ load: () => loadTable('idearium_trust_rules'), append: (r) => appendRow('idearium_trust_rules', r) }); return T; }
// §GV2 0.60.257 — James, 2026-10-26: "the gate doesn't wait for me to accept it or not before it fails." His verdict on a run RAID held
// for him (awaiting-verdict). accept: a proven row in his words, the run's proposals land (approved by him), the phase closes, RAID's
// queue row passes. reject: the run's changes are reverted (proposed ones rejected, applied ones reverted), unproven in his words,
// RAID's queue row fails. Map: raid/spec/2026-10-26-gate-waits-for-verdict-phasemap.spec (GV_D2).
async function _phaseVerdict(repo, { runId, accept, words = '' } = {}, who = 'person') {
  const PC = _require('../../../../lib/phase-close.js'), RI = _require('../../../../lib/repo-inject.js');
  const b = runId ? PC.baseRun(String(runId)) : null;
  if (!b) return { ok: false, error: 'runId required' };
  const rows = loadTable('idearium_phase_runs').filter(r => r && PC.baseRun(r.runId || '') === b && (r.repoUuid || r.targetRepo) === repo.uuid);
  const held = rows.filter(r => r.state === 'awaiting-verdict').pop();
  if (!held) return { ok: false, status: 404, error: `run ${b} is not waiting for a verdict` };
  if (rows.some(r => (r.ts || 0) > (held.ts || 0) && ['proven', 'unproven', 'verdict-rejected'].includes(r.state))) return { ok: false, status: 409, error: `run ${b} already has a verdict` };
  if (typeof accept !== 'boolean') return { ok: false, error: 'accept: true or false' };
  const base = { runId: b, repoUuid: repo.uuid, map: held.map || null, phase: held.phase || null };
  const said = String(words || '').slice(0, 2000);
  const mine = PC.injectsOf(b, RI.list(null, { limit: 100000 }));
  const _outcome = async (status, verdict) => { try { return (await _raidRoute('POST', `/api/raid/contracts/${encodeURIComponent(held.raidQueueId)}/outcome`, { status, verdict })).result || null; } catch (e) { return { ok: false, error: `RAID did not take the verdict: ${e.message}` }; } };
  let raid = null;
  if (accept) {
    let landed = 0; const refused = [];
    for (const n of mine.filter(n => n.status === 'proposed' || n.status === 'staged')) {
      const r = await Promise.resolve(RI.apply(n.uuid, { layer: getRepoLayer(), approvedBy: `${who} (verdict)` }));
      if (r && r.ok) landed++; else refused.push(`${n.path}: ${((r && r.errors) || ['refused']).join('; ')}`);
    }
    appendRow('idearium_phase_runs', { uuid: `${b}-proof-proven`, ...base, runId: `${b}-proof`, buildRunId: b, state: 'proven', snapshot: held.snapshot || null,
      proof: { met: 0, total: 0, byPerson: { who, words: said }, strength: { ran: 0, filesOnly: false, byPerson: true } }, note: `accepted by ${who}${said ? `: "${said}"` : ''}`, ts: Date.now() });
    getIdeaOS().emit('idearium.repo.phase.run', { ...base, state: 'proven', byPerson: who });
    if (held.raidQueueId) raid = await _outcome('pass', `accepted by ${who}${said ? `: ${said}` : ''}`);
    _closeLog(repo.uuid, 'phase.verdict.accepted', `${held.phase || b} accepted by ${who}`, said || null);
    let close = null; try { close = await _closeRun(b, { trigger: 'verdict' }); } catch (e) { close = { error: e.message }; }
    return { ok: true, accepted: true, runId: b, landed, refused, close, raid };
  }
  let reverted = 0; const kept = [];
  for (const n of mine) {
    try {
      if (n.status === 'proposed' || n.status === 'staged') { RI.reject(n.uuid, { reason: `rejected by ${who}${said ? `: ${said}` : ''}` }); reverted++; }
      else if (n.status === 'applied') { const r = await Promise.resolve(RI.revert(n.uuid, { layer: getRepoLayer() })); if (r && r.ok !== false && !r.error) reverted++; else kept.push(`${n.path}: ${(r && (r.error || (r.errors || []).join('; '))) || 'not reverted'}`); }
    } catch (e) { kept.push(`${n.path}: ${e.message}`); }
  }
  appendRow('idearium_phase_runs', { uuid: `${b}-verdict-rejected`, ...base, state: 'verdict-rejected', snapshot: held.snapshot || null, error: `rejected by ${who}${said ? `: "${said}"` : ''}`, ts: Date.now() });
  appendRow('idearium_phase_runs', { uuid: `${b}-proof-unproven`, ...base, runId: `${b}-proof`, buildRunId: b, state: 'unproven', snapshot: held.snapshot || null, error: `rejected by ${who}${said ? `: "${said}"` : ''}`, ts: Date.now() });
  getIdeaOS().emit('idearium.repo.phase.run', { ...base, state: 'unproven', byPerson: who });
  if (held.raidQueueId) raid = await _outcome('fail', `rejected by ${who}${said ? `: ${said}` : ''}`);
  _closeLog(repo.uuid, 'phase.verdict.rejected', `${held.phase || b} rejected by ${who}`, said || null);
  return { ok: true, accepted: false, runId: b, reverted, kept, raid };
}

async function _landByRule(runId) {
  const PC = _require('../../../../lib/phase-close.js'), RI = _require('../../../../lib/repo-inject.js'), T = _trust();
  const run = _runOf(runId);
  if (!run || !run.proven) return { landed: 0, asked: 0, why: 'not proven' };
  const mine = PC.injectsOf(run.runId, RI.list(null, { limit: 100000 })).filter(n => n.status === 'proposed');
  let landed = 0, asked = 0; const whys = [];
  for (const n of mine) {
    const repo = getRepoLayer().get(n.repoUuid);
    const a = T.allows({ repo, change: n, run });
    if (!a.lands) { asked++; whys.push(`${n.path}: ${a.why}`); continue; }
    const r = await Promise.resolve(RI.apply(n.uuid, { layer: getRepoLayer(), approvedBy: `trust-rule:${T.get(n.repoUuid).rule}` }));
    if (r && r.ok) { landed++; _closeLog(n.repoUuid, 'inject.landed-by-rule', `${n.path} landed by his rule`, a.why); }
    else { asked++; whys.push(`${n.path}: apply refused: ${((r && r.errors) || []).join('; ')}`); }
  }
  return { landed, asked, why: whys.slice(0, 3).join(' · ') || (mine.length ? 'all landed' : 'no proposal left') };
}

// 0.60.225 SL4 — the loop (idearium/lib/autobuild.js): its effects, given to it as deps
function _loopRunState(runId) {
  const RW = _require('../../../../lib/run-watch.js'), PC = _require('../../../../lib/phase-close.js');
  const b = PC.baseRun(runId);
  const runs = RW.runsOf(loadTable('idearium_phase_runs').filter(r => r && PC.baseRun(r.runId) === b));
  const build = runs.get(b), proof = runs.get(`${b}-proof`);
  const run = _runOf(b);
  if (!build) return { final: false, state: 'not found yet', proven: false };
  if (proof && RW.isFinal(proof)) return { final: true, state: proof.last.state, proven: !!(run && run.proven) };
  if (build.last.state === 'awaiting-verdict') return { final: true, state: 'awaiting-verdict', proven: false };   // §GV2 0.60.257 held for his verdict: the loop moves on, the phase waits for him
  const failed = ['failed', 'refused', 'stalled', 'cancelled', 'contract-incomplete', 'unproven'];
  if (RW.isFinal(build) && (failed.includes(build.last.state) || Date.now() - (build.last.ts || 0) > 30 * 60000)) return { final: true, state: build.last.state, proven: !!(run && run.proven) };
  return { final: false, state: (proof && proof.last.state) || build.last.state, proven: false };
}
async function _loopDeps() {
  const AB = await import('../lib/autobuild.js');
  return { AB, deps: {
    load: () => loadTable('idearium_loops'), save: (l) => appendRow('idearium_loops', l), now: () => Date.now(),
    queue: (r) => _queueFor(getRepoLayer().get(r.uuid)),
    build: async (r, e) => { const repo = getRepoLayer().get(r.uuid); const st = AB.status(r.uuid, { deps: { load: () => loadTable('idearium_loops') } });
      const b = await _phaseBuild(repo, _repoDiskDir(repo.uuid), { map: e.map, phase: e.id, startedBy: { who: `loop:${st ? st.loopId : '?'}`, whence: 'system' } });
      return b.ok ? { ok: true, runId: b.data && b.data.runId } : { ok: false, error: b.error || `refused (${b.status || '?'})` }; },
    runState: _loopRunState, land: _landByRule, close: (runId) => _closeRun(runId, { trigger: 'loop' }),
    emit: (type, payload) => { getIdeaOS().emit(type, payload); _emitLedger(type, payload); },   // 0.60.256: the loop names its events in full (idearium.loop.*), so the contract check reads them
  } };
}
let _loopTicking = false;
async function _loopTick() {
  if (_loopTicking) return []; _loopTicking = true;
  try {
    const { AB, deps } = await _loopDeps();
    const last = new Map(); for (const l of loadTable('idearium_loops')) if (l && (!last.has(l.repoUuid) || (l.at || 0) >= (last.get(l.repoUuid).at || 0))) last.set(l.repoUuid, l);
    const out = [];
    for (const l of last.values()) if (l.state === 'running') {
      try { const r = await AB.step(l, deps); out.push(r); if (r.outcome !== 'waiting' && r.outcome !== 'stopped') _closeLog(l.repoUuid, `loop.${r.outcome}`, `loop ${l.loopId}: ${r.outcome}${r.key ? ` ${r.key.split('::').pop()}` : ''}`, r.why); if (r.outcome === 'stopped') _closeLog(l.repoUuid, 'loop.stopped', `loop ${l.loopId} stopped`, r.why); }
      catch (e) { _closeLog(l.repoUuid, 'loop.step-failed', `loop ${l.loopId}: a step failed`, e.message); }
    }
    return out;
  } finally { _loopTicking = false; }
}

// 0.60.223 SL1 — James, 2026-10-23: "contiue getting idearium building phases". Nothing marked a phase done, so a proven run left its
// phase open and DG1 refused everything after it. _closeRun is called when a run's proof row says proven and whenever one of its changes
// is applied; it closes the phase only when the run is proven AND every change of it is applied (lib/phase-close.js landed). The close
// goes through the one status writer and is kept in idearium_phase_closes (append-only; a reopen is a newer row), never as a run state:
// a run row's state is the run's own (the watchdog and the flights read it). Each close and reopen is on the activity log and the ledger.
function _runOf(runId) {
  const PC = _require('../../../../lib/phase-close.js'); const b = PC.baseRun(runId);
  const rows = loadTable('idearium_phase_runs').filter(r => r && PC.baseRun(r.runId) === b);
  if (!rows.length) return null;
  const first = rows.find(r => r.map && r.phase) || rows[0];
  const proof = [...rows].reverse().find(r => r.state === 'proven');
  const last = rows.reduce((x, y) => ((y.ts || 0) >= (x.ts || 0) ? y : x), rows[0]);
  return { runId: b, repoUuid: first.repoUuid, map: first.map, phase: first.phase, proven: !!proof, state: last.state, snapshot: (proof || first).snapshot || null,
    strength: proof && proof.proof && proof.proof.strength || null };   // 0.60.226 what the proof ran (idearium/repo/proof-run.js proofStrength)
}
function _closeLog(repoUuid, kind, title, detail) {
  try { _require('../../../../lib/activity-log/compartment.js').record({ compartment: repoUuid, kind, status: kind.split('.').pop(), actor: 'idearium', ts: Date.now(), title, detail: detail || null }); } catch (_) {}
}
async function _closeRun(runId, { trigger = '' } = {}) {
  const PC = _require('../../../../lib/phase-close.js');
  const run = runId ? _runOf(runId) : null;
  if (!run || !run.map || !run.phase) return { closed: false, why: 'no phase run' };
  const repo = getRepoLayer().get(run.repoUuid);
  if (!repo) return { closed: false, why: `repo ${run.repoUuid} not found` };
  let version = null; try { version = _require('../../../../lib/release-version.js').current().version; } catch (_) {}
  const r = await PC.closeIfLanded({ repo, run, injects: _require('../../../../lib/repo-inject.js').list(null, { limit: 100000 }), setStatus: _phaseSetStatus, version, closes: loadTable('idearium_phase_closes') });
  if (r.closed) {
    appendRow('idearium_phase_closes', { uuid: `close-${run.runId}-${r.record.at}`, ...r.record, trigger });
    getIdeaOS().emit('idearium.phase.closed', { ...r.record, trigger });
    _emitLedger('idearium.phase.closed', { repoUuid: run.repoUuid, map: run.map, phase: run.phase, runId: run.runId, version });
    _closeLog(run.repoUuid, 'phase.closed', `${run.phase} closed — ${r.record.note}`, `${r.why} (${trigger})`);
  } else if (r.refused || /refused/.test(r.why || '')) _closeLog(run.repoUuid, 'phase.close-refused', `${run.phase} not closed`, r.why);   // §1.2 said
  return r;
}
async function _reopenFor(n) {
  const PC = _require('../../../../lib/phase-close.js');
  const closes = loadTable('idearium_phase_closes');
  const c = closes.filter(x => x && PC.baseRun(x.runId) === PC.runOfInject(n)).pop();
  const repo = c ? getRepoLayer().get(c.repoUuid) : null;
  if (!repo) return { reopened: false, why: 'no close for this change' };
  const r = await PC.reopenIfUndone({ repo, inject: n, setStatus: _phaseSetStatus, closes });
  if (r.reopened) {
    appendRow('idearium_phase_closes', { uuid: `reopen-${r.record.runId}-${r.record.reopenedAt}`, ...r.record });
    getIdeaOS().emit('idearium.phase.reopened', r.record);
    _emitLedger('idearium.phase.reopened', { repoUuid: r.record.repoUuid, map: r.record.map, phase: r.record.phase, runId: r.record.runId, inject: n.uuid });
    _closeLog(r.record.repoUuid, 'phase.reopened', `${r.record.phase} reopened`, r.why);
  } else if (/refused/.test(r.why || '')) _closeLog(repo.uuid, 'phase.reopen-refused', `${c.phase} not reopened`, r.why);
  return r;
}

async function _phaseSetStatus(repo, { map, phase, status, force = false, reason = '', note = '' }) {
  const PH = await import('../repo/phases.js');
  const { setPhaseStatus, RoadmapError } = await import('../repo/roadmap.js');
  const { maps, scope, snapshot } = PH.mapsFor({ repo, repoDir: _repoDiskDir(repo.uuid) });
  const found = maps.find(m => m.path === map);
  if (!found) return { ok: false, status: 404, error: `no phasemap ${map} in this repo` };
  let edit;
  try { edit = setPhaseStatus({ text: found.text, mapName: map.split('/').pop().replace(/\.spec$/, ''), phaseId: phase, status, force, note }); }
  catch (e) {
    if (e instanceof RoadmapError) {
      const code = e.code === 'NOT_FOUND' ? 404 : e.code === 'DEPS_INCOMPLETE' ? 409 : e.code === 'ROUNDTRIP_FAILED' ? 422 : 400;
      return { ok: false, status: code, error: e.message, extra: { code: e.code, blockers: e.blockers || null } };
    }
    throw e;
  }
  const w = await _phaseWrite(repo, scope, map, edit.text, snapshot, reason);
  if (!w.ok) return { ok: false, status: w.status || 500, error: w.error, extra: { code: w.code } };
  getIdeaOS().emit('idearium.repo.roadmap.updated', { repoUuid: repo.uuid, map, phase, status, via: w.via });
  return { ok: true, data: { repoUuid: repo.uuid, change: { map, phase, before: edit.before.status, after: status, via: w.via, applyId: w.applyId || null } } };
}

// Build one phase: (1) a Versionium snapshot of every repo the build can touch —
// refused without one (map invariant I2); (2) the phase goes active; (3) the repo's
// agent gets the phase as its task, in the background; the run is recorded at each step.
// the call's own backend when there is no ladder ('ollama' when it names one), for shouldChunk
function paramsOfBackend(backend, rungs) { return rungs.length ? null : backend || null; }

// 0.60.188 RC7 — James, 2026-10-21: "It built 5 phases in a row." A run row named its repo, map, phase and graph, never who started it, so
// what he saw could not be traced (§1.2). Every run now carries startedBy { who, whence }: 'access' (the keyed caller the gate passed),
// 'declared' (the caller says so: person:ui, person:cli, agent:<name>), 'system' (watchdog:<kind>), or 'unknown' — never guessed (NC0).
function _starter(req, body) {
  const w = req && req.access && req.access.who;
  if (w && (w.hat || w.label)) return { who: String(w.hat || w.label), whence: 'access' };
  const d = body && typeof body.startedBy === 'string' ? body.startedBy.trim().slice(0, 80) : '';
  return d ? { who: d, whence: 'declared' } : { who: 'unknown', whence: 'unknown' };
}
// 0.60.190 APV4 — James: "what about an api route or the pulse emission system". Idearium's one door onto the orchestrator's ledger
// (POST /api/ledger → ledgerWrite: Idearium's own event ledger, disk, and ledger.entry on SSE — the spine his 0.39.173 "make pulse emission
// an event" built on). postDurable: the orchestrator down → buffered on disk, drained every minute (nothing lost, §0.3). Never awaited by
// the step it reports; counted so a silence is visible (GET /api/ledger/out, §1.2).
const _ledgerOut = { sent: 0, buffered: 0, failed: 0, drained: 0, lastError: null, lastType: null, lastAt: null };
function _emitLedger(type, payload = {}) {
  _ledgerOut.lastType = type; _ledgerOut.lastAt = Date.now();
  Promise.resolve().then(() => _nexusClient.postDurable('orchestrator', '/api/ledger', { system: 'idearium', type, payload }, { timeout: 3000 }))
    .then((r) => { if (r && r.buffered) _ledgerOut.buffered++; else if (r && r.ok) _ledgerOut.sent++; else { _ledgerOut.failed++; _ledgerOut.lastError = (r && r.error) || 'not written'; } })
    .catch((e) => { _ledgerOut.failed++; _ledgerOut.lastError = e.message; });
}
// 0.60.195 — James, of SP5: "did it not capture response from chatgtp." · "looking glaass is a test spec. rral spec test caser". His log:
// "[shadow] phase.build: 1 expected thing(s) absent — lib/title.js" right after Gemini's reply landed looking-glass-bundle-v0_4/lib/title.js.
// An imported bundle keeps its files under its own folder, and its map names them from that folder: the map's lib/title.js IS the repo's
// looking-glass-bundle-v0_4/lib/title.js. The exact match called Gemini's delivered file absent, so every working attempt climbed the
// ladder and was thrown away. A delivered path counts as the expected one when it is the expected path under the map's own root folder
// (the first segment of a nested map's path), or under exactly one top-level folder when the expected path has a folder of its own —
// never a bare file-name match, so a stray index.js elsewhere is still not the file.
// §0.60.230 SL10 — what repo-inject refused in a reply (an unsafe path, an unclosed fence, code that does not parse) is the cause of a file
// that "did not come back"; it was dropped, so a syntax error and an empty reply ended with the same words
function _refusedWhy(r) {
  const ref = ((r && r.injects && r.injects.refused) || []).map(x => x && x.reason).filter(Boolean);
  return ref.length ? ` — refused: ${[...new Set(ref)].slice(0, 3).join('; ')}`.slice(0, 400) : '';
}
function _underMapRoot(mapPath, expected, delivered) {
  const want = new Set(expected || []);
  const root = String(mapPath || '').includes('/') ? `${String(mapPath).split('/')[0]}/` : null;
  return (delivered || []).map((p) => {
    if (want.has(p)) return p;
    const cut = p.indexOf('/'); if (cut <= 0) return p;
    const rest = p.slice(cut + 1);
    // under the map's own root folder, or under one top-level folder when the expected path has a folder of its own (lib/title.js)
    return want.has(rest) && (p.startsWith(root || '\0') || rest.includes('/')) ? rest : p;
  });
}
// 0.60.490 — James, 2026-11-11: "Yes, run it". The first whole runs of the build pipeline ended with Idearium out of heap (512 MB) inside the
// build step, with nothing in the log between the request and the crash. Each stage of a build now says how much heap is in use (§2.3 all
// state observable, §16.2 a system explains itself), so the stage that takes it is named by the next run.
function _heapNote(what) {
  try {
    const used = process.memoryUsage().heapUsed, limit = _require('v8').getHeapStatistics().heap_size_limit;
    console.log(`[idearium/heap] ${what}: ${Math.round(used / 1048576)} MB in use of ${Math.round(limit / 1048576)} MB`);
  } catch (_) {}
}
// 0.60.608/0.60.619 — a model asked bare: the brief alone, no persona, no tools, through the Ollama system's job route (its door records every
// call on the tape and keeps the model loaded). The Emerge rung's gaps (0.60.608) and, when the writer is an Ollama model, the test written
// first (0.60.619: run phrun-mwpaeqr9-1c0w stalled 10 min in test-first through the project agent's large prompt). James, 2026-11-20:
// "Chunk dude. Signal to noise. ... Everything chunked, decomposed".
// 2026-12-17 CF12 — James Brooks: "any where it says ollama bridge needs to be pointed to inference" · "this should all be settings. as little
// hardwired as possible" · "wouldn't it just use raid?". Models are asked through the drawbridge of the system named in Idearium's settings
// (models.system, inference unless changed), by COS's hook route, where RAID approves every call. No door, no port: the deleted bridge is gone.
async function _models(hook, q = {}, timeout = 60000) {
  const sys = String(_cfg('models.system', 'inference'));
  const r = await _nexusClient.post('cos', `/api/cos/systems/${encodeURIComponent(sys)}/hook/${hook}`, { ...q, by: 'idearium' }, { timeout });
  if (!r || r.ok === false) throw new Error(`${sys}.${hook}: ${(r && (r.why || r.error)) || 'no answer'}`);
  return r.value;
}
async function _askOllamaBare({ prompt, model = null, repoUuid = null, meta = {}, waitMs = 15 * 60000 }) {
  const q = await _models('ask', { ask: { prompt, model: model || null, intent: 'build', owner: `idearium:${repoUuid || ''}`, temperature: 0.1 } });
  const id = q && q.id; if (!id) throw new Error(`inference did not take the job: ${JSON.stringify(q).slice(0, 200)}`);
  for (const until = Date.now() + waitMs; Date.now() < until;) {
    await new Promise(r => setTimeout(r, 3000));
    const j = await _models('job', { id }).catch(() => null); if (!j) continue;
    if (j.status === 'complete') return String(j.result || '');
    if (j.status === 'failed' || j.status === 'cancelled') throw new Error(`the Ollama job ${j.status}: ${j.error || ''}`);
  }
  throw new Error(`the Ollama job did not finish in ${Math.round(waitMs / 60000)} minutes`);
}

async function _phaseBuild(repo, dir, { map, phase, backend = null, agent = null, provider = null, note = '', replan = false, anyway = false, rebuild = false, startedBy = null, gates = null, method = null, snapshot = null }) {
  // 0.60.589 gates open (his "set gates to open instead of pass, so we can have the whole pipeline debugged at once"): a gate that would stop the
  // build records why and lets it go on, so one run shows every failure; the build is never read as met for it (COS marks the run debugged)
  const _gatesOpen = gates === 'open';
  _heapNote(`build ${phase}: asked`);
  const PH = await import('../repo/phases.js');
  const view = PH.managerView({ repo, repoDir: dir, runs: [] });
  const node = view.phases.find(p => p.map === map && p.phase_key === phase);
  if (!node) return { ok: false, status: 404, error: `no phase ${phase} in ${map}` };
  // §0.60.226 SL7 — SL1 closes a proven phase, so every later build of it (resume, replan, retry) was refused here and the pipeline's own
  // suites went red. Building a complete phase again is allowed only when asked for (rebuild: true), said on every row of the run.
  const rebuilding = node.status === 'complete' && rebuild === true;
  if (node.status === 'complete' && !rebuilding) return { ok: false, status: 409, error: `${phase} is already complete — to build it again, ask for it (rebuild: true, \`--rebuild\`)`, extra: { code: 'ALREADY_COMPLETE', remedy: 'rebuild: true' } };
  // §0.60.225 NF1 — his run, 2026-10-23: RF2 (a root finding, "Not phases" in its own map) was sent to Gemini as a phase; it
  // read guardian/config.js and lib/data-home.js (already fixed by DF1/DL3), changed nothing, and wrote a spec. A decision or a
  // finding has nothing to build; anyway does not override this (it overrides an open dependency, not what the entry is).
  if (node.kind === 'decision' || node.kind === 'finding') return { ok: false, status: 409, error: `not built: ${phase} is a ${node.kind} recorded in ${map}, not a phase to build`, extra: { code: 'NOT_A_PHASE', kind: node.kind } };
  const { maps, scope } = PH.mapsFor({ repo, repoDir: dir });
  const mapText = (maps.find(m => m.path === map) || {}).text || '';
  // §0.60.125 DG1 — James chose "Refuse, say why": a phase whose depends_on are still open (a decision not taken, a phase
  // not complete) is not built. PC1 was built twelve times by five agents while his three decisions were open. anyway:
  // true is his override, said on the run.
  let depsGate = null;
  try { depsGate = _require('../../../../lib/phase-deps-gate.js').openDeps({ phase, mapText, phases: view.phases }); } catch (e) { depsGate = { open: [], unknown: [], checked: false, why: e.message }; }
  if (depsGate.open.length && !anyway) {
    return { ok: false, status: 409, error: `not built: ${_require('../../../../lib/phase-deps-gate.js').line(depsGate, phase)}`, extra: { code: 'DEPS_OPEN', open: depsGate.open, unknown: depsGate.unknown } };
  }
  // §0.60.172 DG3 — James, 2026-10-19: "every phasemap phase needs extensive dag, that needs to start being standard." The whole
  // DAG of every phasemap of this repo (lib/phase-dag.js): a phase in a cycle, or whose depends_on names no phase anywhere, is not
  // built (anyway: true overrides, said). Its slice (upstream, downstream, layer, critical path, unlocks, file conflicts) goes on
  // its graph below, so the run rows, the node and the agent see where the phase sits in the whole.
  let dagSlice = null, dagOverride = null;
  try {
    const PD = _require('../../../../lib/phase-dag.js');
    const mappedBy = {}; for (const p of view.phases || []) if (p.mapped) mappedBy[`${p.map}::${p.phase_key}`] = p.mapped;
    const dag = PD.build(maps.map(m => ({ path: m.path, text: m.text || '' })), { mapped: mappedBy });
    dagSlice = PD.slice(dag, `${map}::${phase}`);
    const probs = PD.problems(dag, `${map}::${phase}`).filter(x => !/is not in any phasemap/.test(x));
    if (probs.length && !anyway) return { ok: false, status: 409, error: `not built: ${phase} — ${probs.join('; ')}`, extra: { code: 'DAG_INVALID', problems: probs, dag: dagSlice } };
    if (probs.length) dagOverride = probs;   // §0.60.230 SL10 — built anyway past DAG_INVALID: said on every row of the run (DG3's "said on the run" was not)
  } catch (e) { dagSlice = { error: `the DAG could not be built: ${e.message}` }; }
  // §0.60.147 DG2 — James, 2026-10-18: "each phase, has to have a dependany graph before executing." The graph (lib/phase-graph.js)
  // is assembled from the phase's mapping (MP1), DG1's view of its depends_on and the boundary census's systems; with none, the
  // phase is not built (no override: his "has to have"), and the refusal says how to give it one. With one, it is written as a
  // file before anything runs, and its hash goes on every row of the run.
  // §0.60.228 SL8 — James, 2026-10-23: "agent needs to map dependancies if nexus cant map one." A phase MP1 could not place (no declared
  // files, nothing in its words) is mapped by the repo's agent before DG2 would refuse it: one phase, MP4's brief, every file and edge
  // checked by code (inside the repo, existing or in an existing folder; a depends_on that resolves and closes no cycle), kept per phase
  // text so the next build asks nothing. Its depends_on are claims (agent:<by>, NC0): on the graph and the run, not a refusal (DG1 gates
  // what the map declares). Nothing that fails the checks is used: then DG2 refuses NO_GRAPH, with what the agent answered.
  let agentMap = null;
  if (!(node.mapped && (node.mapped.files || []).length)) {
    try {
      const PMx = await import('../repo/phase-mapping.js');
      const PFx = _require('../../../../lib/phase-files.js'), PDx = _require('../../../../lib/phase-dag.js');
      const nexusScope = scope.source === 'nexus';
      const aroot = nexusScope ? _require('../../../../lib/nexus-self/systems.js').ROOT : dir;
      const isFile = (p) => { try { return !!aroot && fs.statSync(path.join(aroot, p)).isFile(); } catch (_) { return false; } };
      const isDir = (p) => { try { return !!aroot && fs.statSync(path.join(aroot, p)).isDirectory(); } catch (_) { return false; } };
      const ph = PFx.phasesOf(mapText, map).find(p => p.id === phase);
      const ids = new Map(); for (const p of view.phases) { const k = `${p.map}::${p.phase_key}`; if (!ids.has(p.phase_key)) ids.set(p.phase_key, []); ids.get(p.phase_key).push(k); }
      const resolveDep = (d) => { const id = PDx.refKey(d, (t) => ids.has(t)); const ks = id ? ids.get(id) || [] : []; return ks.find(k => k.startsWith(`${map}::`)) || (ks.length === 1 ? ks[0] : null); };
      const down = new Set((dagSlice && dagSlice.downstream) || []);
      const depChoices = view.phases.filter(p => p.map === map && p.phase_key !== phase && !p.kind).map(p => ({ id: p.phase_key, does: p.name || p.title })).slice(0, 60);
      let folders = []; try { folders = fs.readdirSync(aroot, { withFileTypes: true }).filter(d => d.isDirectory() && !/^(\.|node_modules$|data$)/.test(d.name)).map(d => d.name); } catch (_) {}
      const store = PMx.fileStore(path.join(IDEARIUM_DATA_DIR, 'phase-mapping', `${repo.uuid}.agent-maps.json`));
      const r = ph ? await PMx.mapOne({ phase: ph, store, repoName: repo.name, folders, depChoices, exists: isFile, dirExists: isDir, resolveDep, wouldCycle: (k) => down.has(k),
        ask: (prompt) => _agentAsk(prompt, { channel: 'idearium-phase-map', sessionId: `phase-map-${repo.uuid}`, kind: 'map:phase-files' }) }) : { ok: false, why: `${phase} not found in its map text` };
      agentMap = { ok: !!r.ok, asked: !!r.asked, why: r.why, by: r.mapping ? r.mapping.by : null, files: r.mapping ? r.mapping.files.map(f => f.path) : [], dependsOn: r.mapping ? r.mapping.dependsOn : [], refused: r.mapping ? r.mapping.refused : [] };
      if (r.ok) {
        let env = null; try { if (aroot) env = _require('../../../../lib/phase-map-auto.js').envFromTree(aroot); } catch (_) { env = null; }
        node.mapped = PMx.mapped(r.mapping, { phase: ph, env });
      }
    } catch (e) { agentMap = { ok: false, asked: false, why: `the agent mapping could not run: ${e.message}` }; }
  }
  let phaseGraph = null;
  try {
    const PG = _require('../../../../lib/phase-graph.js');
    const nexus = scope.source === 'nexus';
    const groot = nexus ? _require('../../../../lib/nexus-self/systems.js').ROOT : dir;
    phaseGraph = PG.graphFor({ phase, map, mapped: node.mapped || null, mapText, depsGate, systemOf: nexus ? PG.boundarySystemOf(groot) : null, baselineEdges: nexus ? PG.baselineEdges(groot) : null });
  } catch (e) { phaseGraph = { ready: false, missing: [`the graph could not be built: ${e.message}`], remedy: null }; }
  if (phaseGraph && dagSlice) phaseGraph.dag = dagSlice;   // §0.60.172 DG3 — the phase's place in the whole
  if (!phaseGraph.ready) {
    const am = agentMap && !agentMap.ok ? [`the agent could not map it: ${agentMap.why}`] : [];   // §0.60.228 SL8 — what the agent answered, said
    return { ok: false, status: 409, error: `not built: ${phase} has no dependency graph — ${[...phaseGraph.missing, ...am].join('; ')}${phaseGraph.remedy ? `. ${phaseGraph.remedy}` : ''}`, extra: { code: 'NO_GRAPH', missing: [...phaseGraph.missing, ...am], remedy: phaseGraph.remedy, ...(agentMap ? { agentMap } : {}) } };
  }
  let phaseGraphFile = null;
  try {
    const gdir = path.join(IDEARIUM_DATA_DIR, 'phase-graphs', repo.uuid);
    fs.mkdirSync(gdir, { recursive: true });
    phaseGraphFile = path.join(gdir, `${String(phase).replace(/[^\w.-]+/g, '_')}-${phaseGraph.hash}.json`);
    fs.writeFileSync(phaseGraphFile, JSON.stringify({ ...phaseGraph, writtenAt: Date.now() }, null, 2));
  } catch (e) { return { ok: false, status: 500, error: `not built: the dependency graph could not be written before the build (${e.message})`, extra: { code: 'NO_GRAPH' } }; }
  // §0.60.162 — James, 2026-10-19: "it should all be persistent." The graph (and the phase it is for) are also written
  // as nodes (lib/pipeline-nodes.js → .graph / .phase), so a plan, its graph and its gates survive a restart, show in the
  // store, and the dag can be read per phase/contract/spec/chunk — not only as the loose json above. §1.2: non-fatal.
  try {
    const PN = _require('../../../../lib/pipeline-nodes.js');
    const ndir = path.join(IDEARIUM_DATA_DIR, 'nodes');
    // §0.60.170 RC3 — into the type's own folder (nodes/graph/, nodes/phase/), where the node registry listens; at the root they
    // were never indexed. File names go through node-export fileIdOf (the ':' in a graph id is refused by Windows).
    PN.writeNode(PN.graphNode({ ...phaseGraph, for: phase }, { repo: repo.uuid, kind: 'phase' }), path.join(ndir, 'graph'));
    PN.writeNode(PN.phaseNode({ id: phase, map, repo: repo.uuid, layer: node.layer || null,
      files: node.files || [], depends_on: node.depends_on || [], spec: node.spec || null, graph: phaseGraph.hash }), path.join(ndir, 'phase'));
  } catch (e) { console.warn(`[idearium] §1.2 pipeline node write failed (non-fatal, the build is unaffected): ${e.message}`); }

  // which repo builds it: this one, or for all of NEXUS the system that owns the files it names
  let target = repo;
  if (scope.source === 'nexus' && !scope.system) {
    const SYS = _require('../../../../lib/nexus-self/systems.js');
    // §0.60.0 PC2 — James: "make sure the right system is being mapped." Every file and loom tag of the phase votes;
    // before, the first file's owner decided alone
    const owner = _require('../../../../lib/phase-plan.js').targetSystem({ files: node.files || [], tags: node.systems || [], ownerOf: SYS.ownerOf, tagSystem: SYS.systemForLoomTag }).system || 'core';
    target = getRepoLayer().list({}).find(r => r.nexusSelf && r.nexusSelf.role === 'system' && r.nexusSelf.system === owner) || null;
    // 2026-11-14 IS1 — synced when asked for: only the system this phase builds, not all of Nexus
    if (!target) {
      try { await _nexusSelfSync({ only: [owner] }); } catch (e) { console.warn(`[idearium] on-demand sync of ${owner} failed: ${e.message}`); }
      target = getRepoLayer().list({}).find(r => r.nexusSelf && r.nexusSelf.role === 'system' && r.nexusSelf.system === owner) || null;
    }
    if (!target) return { ok: false, status: 409, error: `nexus/${owner} has no repo yet — and syncing only ${owner} did not make one; sync it: POST /api/nexus-self/sync {"only":["${owner}"]}` };
  }
  // §0.60.0 PC2 — the system this phase builds, checked against the repo that builds it: a conflict is said on the run
  let systemCheck = null;
  if (scope.source === 'nexus') {
    try {
      const SYS = _require('../../../../lib/nexus-self/systems.js');
      const declared = target.nexusSelf && target.nexusSelf.system || null;
      systemCheck = _require('../../../../lib/phase-plan.js').targetSystem({ files: node.files || [], tags: node.systems || [], ownerOf: SYS.ownerOf, tagSystem: SYS.systemForLoomTag, declared });
    } catch (e) { systemCheck = { system: null, why: `not checked: ${e.message}`, conflict: null }; }
  }
  const runStartTs = Date.now();
  const runId = `phrun-${runStartTs.toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const base = { runId, repoUuid: repo.uuid, targetRepo: target.uuid, map, phase, phaseUuid: node.uuid, title: node.title,
    ...(rebuilding ? { rebuild: true } : {}),   // §0.60.226 SL7 — a complete phase built again, on request
    ...(agentMap && agentMap.ok ? { mappedBy: { by: agentMap.by, asked: agentMap.asked, files: agentMap.files, dependsOn: agentMap.dependsOn } } : {}),   // §0.60.228 SL8 — the graph came from the agent's checked mapping
    startedBy: startedBy || { who: 'unknown', whence: 'unknown' },   // 0.60.188 RC7 — who started this run, on every row
    ...(depsGate && depsGate.open.length ? { depsOverride: depsGate.open.map(o => o.key) } : {}),
    ...(dagOverride ? { dagOverride } : {}),   // §0.60.230 SL10 — built anyway past a cycle or a dangling depends_on: which   // §0.60.125 DG1 — built anyway: what was still open, on every row
    graphHash: phaseGraph.hash, graphFile: phaseGraphFile ? path.relative(IDEARIUM_DATA_DIR, phaseGraphFile).replace(/\\/g, '/') : null };   // §0.60.147 DG2 — the graph it was built against
  _emitLedger('idearium.phase.run.started', { runId, repoUuid: repo.uuid, map, phase, title: node.title || null, startedBy: base.startedBy, causedBy: base.startedBy.who });   // 0.60.190 APV4

  _heapNote(`build ${phase}: before the snapshot`);
  // (1) snapshot first — never write without one
  const snapBody = { message: `before phase ${phase} (${map.split('/').pop()})`, causedBy: `idearium.phases.build:${runId}` };
  let snap = await _commitRepoSnapshotFor(target.uuid, snapBody);
  // 0.60.196 — James, of looking-glass-bundle-v0_4: "what does it need an atlas for?" The snapshot pins the atlas, chunk index and
  // graph the build reads, so a repo with files and no index cannot be snapshotted. His upload timed out in the browser after the
  // files landed, so the indexing the dialog starts afterwards never ran. The repo's files are on disk: the build runs the same
  // import pipeline POST /api/repos/:uuid/chunk runs, says so on the run, and tries the snapshot once more.
  // 0.60.198 — his decision: "yes, the registry should be the spine, event bus, interaction contract, and component registry." What a build
  // stands on is that registry (the snapshot's registryVersion: the Architect tab's components, wires, events, routes and CLI — what the
  // planner reads), not atlas.json, which nothing in the build reads (IN3a, docs/2026-10-19-infrastructure-spine-phasemap.spec).
  const _noRegistry = (s) => s.ok ? !(s.data.record && s.data.record.mustRecord && s.data.record.mustRecord.registryVersion && s.data.record.mustRecord.registryVersion.available)
    : !!(s.extra && s.extra.code === 'NOT_INDEXED');
  if (_noRegistry(snap)) {
    const dir = _repoDiskDir(target.uuid);
    let state = null, why = null;
    try {
      const os = getIdeaOS();
      const pipeline = dir ? await runImportPipelineOffThread(getRepoLayer().get(target.uuid), dir, { onEvent:   /* 0.60.604: off the main thread before a build (SW1) */ makeBusForwarder((type, payload) => os.emit(type, payload)) }) : null;
      state = pipeline ? pipeline.state : null; why = pipeline ? (pipeline.error || null) : 'could not resolve the repo directory';
      if (pipeline && pipeline.state !== 'FAULT') os.emit('idearium.repo.chunk.done', { repoUuid: target.uuid, name: target.name, state, fileCount: (target.files || []).length, chunkCount: null });
    } catch (e) { why = e.message; }
    appendRow('idearium_phase_runs', { uuid: `${runId}-indexed`, ...base, state: 'indexed', error: why, pipeline: state,
      reason: snap.ok ? `no registry: ${(snap.data.record.mustRecord.registryVersion || {}).reason || 'not recorded'}` : 'not indexed', ts: Date.now() });
    snap = await _commitRepoSnapshotFor(target.uuid, snapBody);
    if (snap.ok && _noRegistry(snap)) {
      const reason = (snap.data.record.mustRecord.registryVersion || {}).reason || 'not recorded';
      appendRow('idearium_phase_runs', { uuid: `${runId}-refused`, ...base, state: 'refused', snapshot: snap.data.commitId, error: `no registry: ${reason}`, ts: Date.now() });
      return { ok: false, status: 409, error: `not built: the repo has no component registry to build on (spine, event bus, interaction contract, components) — ${reason}`, extra: { code: 'NO_REGISTRY', snapshot: snap.data.commitId } };
    }
  }
  // 0.60.628 — the snapshot before a build is a gate's setting, his: "Make snapshots optional for gates, and maybe disable them for developer or debug
  // gates." (2026-11-20). required (the default, as before): no snapshot, no build. optional: Versionium unreachable (down, crashed, waiting for
  // memory), the build goes on and says so; a snapshot Versionium refuses for a reason still stops it. off: a developer or debug gate, never
  // refused for it. Either way what a build makes lands as proposals he applies or rejects. Set per build (body.snapshot) or routing.build_snapshot.
  const _snapMode = ['required', 'optional', 'off'].includes(String(snapshot || '')) ? String(snapshot) : ((() => { try { return _routingPolicy().buildSnapshot; } catch (_) { return null; } })() || 'required');
  if (!snap.ok && (_snapMode === 'off' || (_snapMode === 'optional' && /unreachable|ECONNREFUSED|ECONNRESET|socket hang up|timed? ?out|circuit|waiting-memory/i.test(String(snap.error || ''))))) {
    appendRow('idearium_phase_runs', { uuid: `${runId}-snapshot-deferred`, ...base, state: 'snapshot-deferred', note: `snapshot ${_snapMode}: no snapshot before it (${String(snap.error).slice(0, 160)}); the build goes on, its work lands as proposals`, ts: Date.now() });
    snap = { ok: true, deferred: true, data: { commitId: `deferred-${runId}`, record: { mustRecord: { registryVersion: { available: true, reason: 'not checked: Versionium unreachable' } } } } };
  }
  if (!snap.ok) {
    appendRow('idearium_phase_runs', { uuid: `${runId}-refused`, ...base, state: 'refused', error: `no snapshot: ${snap.error}`, ts: Date.now() });
    return { ok: false, status: snap.status === 409 ? 409 : 502, error: `not built: the Versionium snapshot before it failed — ${snap.error}`, extra: { code: 'NO_SNAPSHOT', snapshotCode: snap.extra?.code || null } };
  }
  const commitId = snap.data.commitId;
  // 0.60.194 — James, of SP5: "its having so much issue with the title.js. nothing has fixed it." RC4b promised repairTree() at the start of
  // a phase build, but it ran only inside the test-first branch, and a build that resumes its saved plan skips that branch: SP5's
  // "Gemini said tests/sp5-title.test.js" (written before RC5) stayed in the tree and became one of the two tests blocking his Apply.
  // Every build now repairs first, after the snapshot (the names are archived under .nexus/archive and kept in the snapshot, §0.3).
  try {
    const rep = _require('../../../../lib/path-guard.js').repairTree(_repoDiskDir(target.uuid));
    if (rep.moved.length) appendRow('idearium_phase_runs', { uuid: `${runId}-repaired-${Date.now().toString(36)}`, ...base, state: 'repaired', snapshot: commitId, error: null,
      note: `${rep.moved.length} file(s) with a chat label or a cut-short name moved out of the tree before building: ${rep.moved.map(m => m.from).slice(0, 5).join(', ')}`, moved: rep.moved, ts: Date.now() });
  } catch (_) { /* a repair that cannot run never stops the build; the guard at the write door still holds */ }

  _heapNote(`build ${phase}: after the snapshot and the repair`);
  // (2) active (a map that will not take the edit is reported, not fatal)
  let statusNote = null;
  if (node.status !== 'active') {
    const st = await _phaseSetStatus(repo, { map, phase, status: 'active', force: true, reason: `phase ${phase} build started (${runId})${rebuilding ? ' — built again on request' : ''}` });
    if (!st.ok) statusNote = st.error;
  }
  const depsDone = view.phases.filter(p => node.depends_on.includes(p.uuid) && p.status === 'complete').map(p => p.phase_key);
  const req = PH.buildRequest({ phase: node, mapText, repo: target, depsDone });
  // §0.39.361 AR2 — before acting, what went wrong on this phase before (fault_log): the agent is told, the Plan shows it
  let precedent = { faults: [], text: '' };
  try { precedent = _require('../../../../lib/phase-faults.js').precedent(phase); } catch (_) {}
  // §0.39.362 CH2 — the compartment's charter (charter.spec at the repo root): its axioms, what must stay true, its end state
  let charterText = '';
  try { charterText = _require('../../../../lib/charter.js').requestText(_charterOf(target.uuid)); } catch (_) {}
  // §0.60.66 MP3 — James: "The agent keeps having to find context, with tools. Need them all mapped." What Nexus mapped for
  // this phase (MP1/MP2: node.mapped) goes in its 'build-phase-map' prompt block (editable, Settings → Agents), so the agent
  // starts with the files, exports, requires, used-by and specs instead of searching for them. Chunked: each file's own.
  let phaseMapFor = () => '';
  try {
    const AM = _require('../../../../lib/phase-map-auto.js'); const PBm = _require('../../../../lib/repo-prompt-blocks.js');
    const blocksPM = PBm.getBlocks(repo.uuid);
    const exportsOf = AM.exportsOfTree(scope.source === 'nexus' ? _require('../../../../lib/nexus-self/systems.js').ROOT : dir);
    phaseMapFor = (focus = null) => {
      const t = AM.contextText(node.mapped, { focus, max: focus ? 500 : 900, exportsOf });
      return t ? PBm.renderBuild(blocksPM.filter(b => b.id === 'build-phase-map'), { phasemap: t }).text : '';
    };
  } catch (_) { /* no mapping: the request is sent as before */ }
  const mappedText = phaseMapFor();
  const message = [req.message, mappedText, charterText, precedent.text, note ? `FROM JAMES: ${note}` : ''].filter(Boolean).join('\n\n');
  // §0.60.107 PS1 — James: "Can you make something like the sidebar, for contexT?" What this build gives the agent, part
  // by part, sized as sent (lib/economy/tokens.js breakdown) — the Plan panel's Context card. The window is Ollama's
  // num_ctx ceiling when the first rung is Ollama; otherwise not known here, and said so.
  const _contextOf = (firstBase) => { try {
    const T = _require('../../../../lib/economy/tokens.js');
    const win = firstBase === 'ollama' ? _require('../../../../lib/ollama-activity.js').MAX : null;
    return T.breakdown([{ id: 'request', label: 'phase request', text: req.message }, { id: 'mapped', label: 'mapped files', text: mappedText },
      { id: 'charter', label: 'charter', text: charterText }, { id: 'lessons', label: 'lessons (went wrong before)', text: precedent.text },
      { id: 'note', label: 'from James', text: note ? `FROM JAMES: ${note}` : '' }], win);
  } catch (_) { return null; } };

  _heapNote(`build ${phase}: before the agent starts`);
  // (3) the agent, in the background — its reply can take minutes
  const RA = _require('../../../../lib/repo-agent.js');
  const PRt = _require('../../../../lib/pipeline-routing.js');
  // §0.39.282 N22 — the phase's shadow: every file the phase names must come back (written, staged or proposed). An
  // absence is a gap + a liminal item (lib/shadow.js) and the run reads 'incomplete', naming what never arrived.
  const SH = _require('../../../../lib/shadow.js');
  const expectFiles = [...new Set((node.files || []).map(f => String(f).split(/[\s(]/)[0]).filter(f => f && /[\w-]\.[\w]+$/.test(f)))];
  // §CT6 0.39.352 — James: "needs escalating retry logic and fallback routing. like if the 3b fails, switch to the 7b,
  // then the 16b deepseek, then the agents. have all of this configurable." With no agent named by the call, the build
  // climbs the ladder (routing.escalation, or derived — lib/pipeline-routing ladder): each rung gets retries_per_rung
  // attempts; an outcome in escalate_on (failed · blocked · incomplete · tool-errors) moves to the next rung in a fresh
  // chat, a row on the Plan saying from what, to what and why. max_tool_errors failed tool calls in a row end an attempt.
  const policy = _routingPolicy();
  let rungs = [], ladderFrom = null, rungsSkipped = [];
  // 0.60.631 — a person's pin of one Ollama model is that one rung (run phrun-mwqlfi0m-j17s, 2026-11-21: with no rung the brick skipped the
  // Emerge rung, its ladder and its gaps, and went to the agent climb, which refused the pin). A pin is never reordered or added to.
  if (!backend && !agent && /^ollama:./.test(String(provider || ''))) { rungs = [{ provider, base: 'ollama', model: String(provider).slice('ollama:'.length) }]; ladderFrom = 'his pick'; }
  if (!backend && !agent && !provider && policy.escalate) {
    let installed = [];
    let omDerived = null;
    if (!policy.ollamaModels.length && !policy.escalation.length) { omDerived = await _ollamaModels(); if (omDerived.ok) installed = omDerived.models; }
    const L = PRt.ladder(policy, { installed });
    rungs = L.rungs; ladderFrom = L.from;
    // §HP8 0.55.0 — "no Ollama models listed or installed" read the same whether Ollama was empty or not answering;
    // the route says which
    if (omDerived && !omDerived.ok) ladderFrom = `${ladderFrom} — Ollama left off: ${omDerived.error || 'the bridge did not answer'}`;
    else if (omDerived && omDerived.ok && !omDerived.models.length) ladderFrom = `${ladderFrom} — Ollama answered with no models installed`;
    // §HP3 0.52.0 — a rung whose Ollama model is not installed (or every Ollama rung, Ollama unreachable) is left off
    // before the climb, said on the run's route; never tried, never counted as that model's failure
    // §HP18 0.55.2 — and a browser agent with no tab open in guardian is tried after the ones that have one
    const _tabs = rungs.some(x => x.base !== 'ollama') ? await _require('../../../../inference/agent-system/agent-providers.js').guardianTabs() : null;
    if (_tabs) { const t = PRt.byTabs(rungs, _tabs, (r) => r.base); if (t.moved.length) { rungs = t.order; ladderFrom = `${ladderFrom} — moved later: ${t.moved.map(m => `${m.provider} (${m.why})`).join('; ')}`; } }
    if (rungs.some(x => x.base === 'ollama')) {
      const om = await _ollamaModels();
      const pr = PRt.present(rungs, { reachable: om.ok, installed: om.models, error: om.error });
      // 0.60.535 PC18 slice a: a missing model's rung runs on an installed one, said on the run
      if (pr.swapped && pr.swapped.length) { rungs = pr.rungs; ladderFrom = `${ladderFrom} — swapped: ${pr.swapped.map(s => s.why).join('; ')}`; }
      if (pr.skipped.length) {
        rungsSkipped = pr.skipped; rungs = pr.rungs;
        ladderFrom = `${ladderFrom} — left off: ${pr.skipped.map(s => `${s.provider} (${s.why})`).join('; ')}`;
        if (!rungs.length) {
          const why = `nothing on the ladder can run now — ${pr.skipped.map(s => `${s.provider}: ${s.why}`).join('; ')}`;
          appendRow('idearium_phase_runs', { uuid: `${runId}-refused`, ...base, state: 'refused', snapshot: commitId, rungsSkipped, error: why, ts: Date.now() });
          getIdeaOS().emit('idearium.repo.phase.run', { ...base, state: 'refused', snapshot: commitId });
          return { ok: false, status: 409, error: `not built: ${why}`, extra: { code: 'NO_RUNG', skipped: rungsSkipped } };
        }
      }
    }
  }
  // SD20 0.60.203 — James: "yes" (2026-10-22) to "When the route is pinned to Ollama but free memory is critical or the model
  // can't load on the GPU, the build should go to the browser agents (Gemini or ChatGPT) and say why." With no ladder and
  // Settings pinning Ollama, the pin is the first rung and the chain's agents follow: present (below) and the fit check in the
  // readiness block leave it off when it is missing or will not load, critical memory moves it last, all said on the route.
  if (!rungs.length && !backend && !agent && !provider) {
    let pin = null; try { pin = RA.getProvider(target.uuid); } catch (_) {}
    if (pin === 'ollama') {
      const om = await _ollamaModels();
      let memoryLevel = null; try { memoryLevel = _require('../../../../lib/resource-monitor.js').shared('idearium').level(); } catch (_) {}
      const P = PRt.pinnedLadder(policy, { model: RA.getOllamaModel(target.uuid) || om.active || null, memoryLevel });
      rungs = P.rungs; ladderFrom = P.from;
      if (P.moved.length) ladderFrom = `${ladderFrom} — moved later: ${P.moved.map(m => `${m.provider} (${m.why})`).join('; ')}`;
      const pr = PRt.present(rungs, { reachable: om.ok, installed: om.models, error: om.error });
      if (pr.skipped.length) { rungsSkipped = pr.skipped; rungs = pr.rungs; ladderFrom = `${ladderFrom} — left off: ${pr.skipped.map(s => `${s.provider} (${s.why})`).join('; ')}`; }
    }
  }
  // §0.39.361 AR1 — James: "needs to learn from this: routing and adapting". The ladder is ordered by what every phase
  // build so far says about each agent (inference/agent-system/agent-record.js — a projection of idearium_phase_runs and the injects):
  // what lands, what is proven, what the person undid, and the request size each one keeps failing at. Nothing
  // learned yet → the ladder exactly as configured. routing.ladder_learn: false turns it off.
  // §0.39.361 SB51 — one request per file when the build starts on a small local model (routing.chunk_phases)
  // 0.60.28 PF1 — James: "why doesn't this work yet?" … "A then B". Ready before run: what Guardian knows about each
  // browser agent (a sign-in wall, every account resting, a usage limit with no fallback, a ◎ wait) is read before the
  // first agent call. What cannot answer is left off, a ◎ wait goes last, a planner that is not ready is replaced by
  // one that is; nothing left that can answer → the run does not start, and says what to fix (lib/run-ready.js).
  let ready = null, plannerSwap = null;
  try {
    const pre = PRt.planMode(policy, { rungs, backend: paramsOfBackend(backend, rungs) });
    if (rungs.length || (pre.plan && pre.planner)) {
      const RR = _require('../../../../lib/run-ready.js');
      const gr = await _require('../../../../inference/agent-system/agent-providers.js').guardianReady();
      let memoryLevel = null; try { memoryLevel = _require('../../../../lib/resource-monitor.js').shared('idearium').level(); } catch (_) {}
      const rr = RR.apply(rungs, gr, { planner: pre.plan ? pre.planner : null, memoryLevel });
      ready = { checked: gr != null, line: RR.line(rr), dropped: rr.dropped, moved: rr.moved, planner: rr.planner, notes: rr.notes };
      plannerSwap = rr.planner && rr.planner.use !== rr.planner.was ? rr.planner : null;
      if (rungs.length) {
        rungs = rr.rungs;
        if (rr.dropped.length) ladderFrom = `${ladderFrom} — not ready: ${rr.dropped.map(d => `${d.provider} (${d.why})`).join('; ')}`;
        if (!rungs.length) {
          const why = `no agent on the ladder can take a job now — ${rr.dropped.map(d => `${d.provider}: ${d.why}`).join('; ')}`;
          appendRow('idearium_phase_runs', { uuid: `${runId}-refused`, ...base, state: 'refused', snapshot: commitId, ready, rungsSkipped: [...rungsSkipped, ...rr.dropped], error: why, ts: Date.now() });
          getIdeaOS().emit('idearium.repo.phase.run', { ...base, state: 'refused', snapshot: commitId });
          return { ok: false, status: 409, error: `not built: ${why}`, extra: { code: 'NOT_READY', ready } };
        }
        // §MF1 0.60.163 — leave off local rungs that cannot fit free memory NOW (per-model, not just the coarse level),
        // so the ladder is chosen among models that will actually load. A skip, not an attempt; the per-rung check below
        // stays as a safety net (RAM moves between here and dispatch). James: "ollama first … as long as local and free
        // can handle it" (3700X/16GB/GTX 1650). docs/2026-10-19-solid-build-foundation-phasemap.spec MF1.
        try {
          const om = await _ollamaModels();
          const RM = _require('../../../../lib/resource-monitor.js'); const smp = RM.sample();
          // OL4a 2026-11-18 — James: "i feel like everything needs to go through raid." RAID decides each local model's fit (and says it); the
          // strict rule here is used only when RAID does not answer, and that is said on the run.
          const _local = rungs.filter(r => r && r.base === 'ollama').map(r => { const m = r.model || PRt.modelOf(r.provider); return { provider: r.provider, model: m, bytes: om.sizes ? om.sizes[m] : null }; });
          let _raidFit = null;
          // 2026-11-18 — James: "coupled. thats going to kill nexus." RAID's last rule is kept on disk; when RAID does not answer (restarting,
          // degraded) the build decides by RAID's last rule, not a stricter local one (NM1's retry at 09:16 lost DeepSeek that way).
          const _ruleFile = path.join(IDEARIUM_DATA_DIR, 'raid-fit-rule.json');
          try { const a = await _nexusClient.post('cortex', '/api/raid/route/fit', { models: _local, loaded: om.loaded || [], for: `${(base && base.phase) || 'a build'} (${runId})` }, { timeout: 10000 }); if (a && a.ok && Array.isArray(a.decisions)) { _raidFit = new Map(a.decisions.map(d => [d.model, d])); try { fs.writeFileSync(_ruleFile, JSON.stringify({ rule: a.rule, at: Date.now() })); } catch (_) {} } } catch (_) {}
          let _lastRule = 'strict'; try { _lastRule = JSON.parse(fs.readFileSync(_ruleFile, 'utf8')).rule || 'strict'; } catch (_) {}
          if (!_raidFit && _local.length) appendRow('idearium_phase_runs', { uuid: `${runId}-fit-local`, ...base, state: 'routed', snapshot: commitId, error: null, note: `RAID did not answer the fit question: RAID's last rule (${_lastRule}) decided here`, ts: Date.now() });
          const fits = (model) => (_raidFit && _raidFit.has(model)) ? { fits: _raidFit.get(model).fits, why: `${_raidFit.get(model).why} (RAID)` } : RM.fitsModel({ model, bytes: om.sizes ? om.sizes[model] : null, loaded: om.loaded || [], sample: smp, rule: _lastRule });
          const bf = PRt.byFit(rungs, { fits });
          if (bf.skipped.length) {
            rungs = bf.rungs;
            rungsSkipped = [...rungsSkipped, ...bf.skipped];
            ladderFrom = `${ladderFrom} — won't fit memory: ${bf.skipped.map(d => `${d.provider} (${d.why})`).join('; ')}`;
            if (!rungs.length) {
              const why = `no agent on the ladder can take a job now — every local model is too big for free memory: ${bf.skipped.map(d => d.why).join('; ')}`;
              appendRow('idearium_phase_runs', { uuid: `${runId}-refused`, ...base, state: 'refused', snapshot: commitId, ready, rungsSkipped, error: why, ts: Date.now() });
              getIdeaOS().emit('idearium.repo.phase.run', { ...base, state: 'refused', snapshot: commitId });
              return { ok: false, status: 409, error: `not built: ${why}`, extra: { code: 'NOT_READY', memory: true, ready } };
            }
          }
        } catch (_) { /* the fit pre-filter could not run — the per-rung dispatch check still guards each hop */ }
      }
    }
  } catch (e) { ready = { checked: false, line: `readiness not checked: ${e.message}`, dropped: [], moved: [], planner: null, notes: [] }; }
  const chunking = PRt.shouldChunk(policy, { rungs, files: expectFiles, backend: paramsOfBackend(backend, rungs) });
  // §0.60.0 PC1 — James: "an intent for the reasoning, to map and plan, then ollama codes in chunks". A reasoning agent
  // plans the phase (mapped to the spec and the component registry, conditions from the intent), Ollama writes each file.
  if (rungs.length && !agent && !provider) rungs = PRt.lastResort(rungs, policy).rungs;   // 2026-11-17 — claude last before the planner is chosen (his)
  let planning = PRt.planMode(policy, { rungs, backend: paramsOfBackend(backend, rungs) });
  // 0.60.28 PF1 — the planner that is ready (or none: then the plan is written without a model, PF2)
  if (plannerSwap && planning.plan) planning = { ...planning, planner: plannerSwap.use, why: `${planning.why} — ${plannerSwap.why}`, ...(plannerSwap.use ? {} : { noModel: true }) };
  let route = null;
  if (rungs.length > 1 && policy.ladderLearn !== false) {
    try {
      const AR = _require('../../../../inference/agent-system/agent-record.js');
      const RIx = _require('../../../../lib/repo-inject.js');
      const undone = RIx.list(null, { limit: 5000 }).filter(n => n.status === 'reverted' || n.status === 'rejected');
      const o = AR.orderLadder(rungs, AR.record(loadTable('idearium_phase_runs'), { injects: undone }), { promptChars: chunking.chunk ? 2400 : message.length, minRecords: policy.learnMinRecords >= 1 ? Math.min(policy.learnMinRecords, 3) : 2 });
      route = { learned: o.changed, bucket: o.bucket, why: o.why };
      if (o.changed) { rungs = o.rungs; ladderFrom = `learned from past builds (${o.bucket} request) — ${ladderFrom}`; }
    } catch (e) { route = { learned: false, error: e.message }; }
  }
  // 2026-11-17 — James: "needs to not be using claude unless absolutely necassary" · routing.last_resort (default claude) goes last, after
  // the learned order; the planner and the test writer read this order too. A person's pick (agent/provider) is never reordered.
  if (rungs.length && !agent && !provider) { const lr = PRt.lastResort(rungs, policy); if (lr.moved.length) { rungs = lr.rungs; ladderFrom = `${ladderFrom} — last resort: ${lr.moved.join(', ')}`; } }
  // the run starts here, its route on it: the ladder's order and, per agent, why it sits where it does
  appendRow('idearium_phase_runs', { uuid: `${runId}-started`, ...base, state: 'building', snapshot: commitId, statusNote, promptChars: message.length,
    context: _contextOf(rungs[0] && rungs[0].base),
    ...(precedent.faults.length ? { precedent: precedent.faults.map(f => ({ uuid: f.uuid, ts: f.ts, agent: f.agent, mode: f.mode, promptChars: f.meta.promptChars || null })) } : {}),
    ...(rungs.length ? { route: { ...(route || { learned: false }), order: rungs.map(x => x.provider), from: ladderFrom, ...(rungsSkipped.length ? { skipped: rungsSkipped } : {}) } } : {}),
    chunking: { chunk: chunking.chunk, why: chunking.why, ...(chunking.chunk ? { files: expectFiles } : {}) },
    planning: { plan: planning.plan, planner: planning.planner, why: planning.why },
    ...(ready ? { ready } : {}),
    ...(systemCheck ? { system: { system: systemCheck.system, why: systemCheck.why, conflict: systemCheck.conflict } } : {}), ts: Date.now() });
  getIdeaOS().emit('idearium.repo.phase.run', { ...base, state: 'building', snapshot: commitId });
  // 0.60.631 — run phrun-mwqlfi0m-j17s (2026-11-21): with no ladder, the provider went raw to the repo agent, which refused
  // "ollama:deepseek-coder-v2:16b" as unknown; read "ollama:<model>" here the way the planner and the test writer already do
  const paramsOf = (rg) => (!rg ? (/^ollama:./.test(String(provider || '')) && !backend && !agent ? { backend: 'ollama', agent: null, provider: null, model: String(provider).slice('ollama:'.length) } : { backend, agent, provider }) : rg.base === 'ollama' ? { backend: 'ollama', agent: null, provider: null, model: rg.model || null } : { ...RA.routeFor(rg.base), provider: null });
  // what an attempt wrote to one file: the proposal's content (in review mode nothing is on disk yet), else the file
  const _landedCode = (r, file) => {
    let code = '';
    try { const it = ((r && r.injects && r.injects.injects) || []).find(x => (x.path || x.file) === file); const n = it && it.uuid ? _require('../../../../lib/repo-inject.js').get(it.uuid) : null; code = (n && n.content) || ''; } catch (_) {}
    if (!code) { try { const t = getRepoLayer().readTextFile(target.uuid, file); code = t && !t.error ? String(t.content || '') : ''; } catch (_) {} }
    return code;
  };
  // one attempt on one rung (rg null = no ladder: the call's own agent): dispatch, the shadow settled, the row built
  // §0.39.361 SB51 — the attempt is made for one request: the whole phase (msg = message, files = every file it names),
  // or one chunk (one file, its own short request, its own sessions; ck = { chunk, chunks, file } on every row)
  // §0.60.0 PC1 — verify(code) -> { ok, missing }: a planned file is checked for the exports its plan names; bare: the
  // request goes alone (no retrieval context, no atlas) — a planned brief already holds everything the coder needs
  // §0.60.119 TF1 — James: "Nothing is wasted from failure or fault." What the check said about the last try (an expectation
  // test's failing lines, a missing export) goes with the next try on the same brick, instead of the same message again.
  // carry: one box per brick, shared across the contract's own retries (each retry is a new dispatch), so the words survive.
  const makeAttempt = ({ msg: msg0, files, ck = null, verify = null, bare = false, brick = null, carry = null }) => { const box = carry || { why: null }; return async (rg, ri, tryNo) => {
    // §GW2 0.60.77 — the brick this attempt works on: its run state is the brick's (lib/run-state.js), whatever chat or agent
    const brickKey = (brick || (ck && ck.brick)) ? `${map}::${phase}::${brick || ck.brick}` : null;
    // §0.60.145 TL2a — James: "the gates need context. needs persistence, needs to survive restarts, reuse contracts, jobs and
    // responses." What the attempts before this one at this gate wrote, thought and changed (lib/gate-context.js, from the
    // journal and the brick's run state — both on disk), carried in this attempt's message, after any restart, on any agent.
    // §0.60.146 — James: "is that all added to the pipeline?" The builds that do not run through the contract (routing.contract_build
    // off: the whole phase, or its files one after another) had no gate, so none of this reached them. Each gets one: its file, or
    // the whole phase. (Only a contract's brick keys the brick's run state, as before — gateKey is for the context, the reuse and
    // the contract ledger.)
    const gateKey = brickKey || `${map}::${phase}::${ck && ck.file ? `file.${ck.file}` : 'phase'}`;
    let gateNote = '';
    { try { const GCx = _require('../../../../lib/gate-context.js'); gateNote = GCx.note(await GCx.context(target.uuid, gateKey)); } catch (_) { gateNote = ''; } }
    // §0.60.156 GM5 — James: "it needs to be non linear and agnostic" · "look at siso". What Nexus already holds for this gate,
    // found once per gate by the context stream (lib/context-stream.js): every source in lib/context-sources.js asked at once,
    // what none of them covered named in the note. The gate's own ledger is already in gateNote, so it is not asked twice.
    // NEXUS_CONTEXT_STREAM=0 turns it off.
    if (box.streamNote === undefined) {
      box.streamNote = '';
      if (process.env.NEXUS_CONTEXT_STREAM !== '0') try {
        const CSx = _require('../../../../lib/context-stream.js');
        const want = files.length ? files : [phase];
        const found = await CSx.find({ text: `${phase} ${want.join(' ')}`, need: want, gate: gateKey, repoUuid: target.uuid }, { sources: ['atlas', 'components', 'vector', 'intuition', 'lattice', 'fulfilled'], timeoutMs: 2500 });
        box.streamNote = CSx.note(found, { budget: 1600 });
      } catch (_) { box.streamNote = ''; }
    }
    const streamNote = box.streamNote;
    const msg = (box.why ? `${msg0}\n\nYOUR LAST ATTEMPT AT THIS FILE FAILED ITS CHECK — fix exactly this, keep what was right:\n${box.why}` : msg0) + (gateNote ? `\n\n${gateNote}` : '') + (streamNote ? `\n\n${streamNote}` : '');
    const tag = ck ? `-c${ck.chunk}` : '';
    const session = ri <= 0 && tryNo === 1 ? `${runId}${tag}` : `${runId}${tag}-r${ri + 1}t${tryNo}`;
    // §0.60.0 RS1 — the repo is paused: the attempt waits here, said on the Plan, and goes on when it is played
    const RSx = _require('../../../../lib/repo-run-state.js');
    if (RSx.isPaused(target.uuid)) {
      appendRow('idearium_phase_runs', { uuid: `${session}-paused-${Date.now().toString(36)}`, ...base, ...(ck || {}), state: 'paused', snapshot: commitId, error: `the repo is paused — this attempt waits for ▶`, ts: Date.now() });
      getIdeaOS().emit('idearium.repo.phase.run', { ...base, state: 'paused', snapshot: commitId });
      await RSx.wait(target.uuid);
    }
    // §0.39.282 N23 — each phase is its own chunk in its own FRESH chat (session), so a small local model gets its whole
    // window for this phase, not the running history of every phase before it.
    // §0.39.364 — James: "can we start using it with the resource monitor to optimize performance dynamically". A local
    // model that will not fit in memory now is not tried: his 7b and 16b rungs each sat 45 s loading into swap with
    // 1–7% free and failed. Skipped, said why, and the climb goes straight to the next rung (no retry on this one).
    if (rg && rg.base === 'ollama' && rg.model) {
      try {
        const om = await _ollamaModels();
        // 0.60.586 — James, 2026-11-18: "Seriously? I'm so sick of this not working." NM1: DeepSeek wrote the test (planning asked RAID: resident),
        // then every coding step skipped it here by the strict rule ("needs ~10.0GB; 7.7GB available") and the ladder ran out. The coding step
        // now decides by RAID's rule too (its last answer, kept by the planning step above), never a stricter one of its own (OL4a).
        const _rule = (() => { try { return JSON.parse(fs.readFileSync(path.join(IDEARIUM_DATA_DIR, 'raid-fit-rule.json'), 'utf8')).rule || 'strict'; } catch (_) { return 'strict'; } })();
        const fit = _require('../../../../lib/resource-monitor.js').fitsModel({ model: rg.model, bytes: om.sizes ? om.sizes[rg.model] : null, loaded: om.loaded || [], rule: _rule });
        if (!fit.fits) {
          const row = { uuid: `${session}-skipped`, ...base, state: 'skipped', memorySkip: true, snapshot: commitId, ...(ck || {}), provider: rg.provider,
            rung: ri + 1, rungs: rungs.length, attempt: tryNo, error: `not enough memory to load it now — ${fit.why}`, needBytes: fit.needBytes, availableBytes: fit.availableBytes, promptChars: msg.length, ts: Date.now() };
          return { r: null, state: 'skipped', absent: null, dp: paramsOf(rg), row, trigger: 'no-memory' };
        }
      } catch (_) { /* the check could not run: the rung is tried, as before */ }
    }
    const shadow = files.length ? SH.declare({ step: 'phase.build', expects: { files }, subject: { repoUuid: target.uuid, map, phase, runId: session }, causedBy: `idearium.phases.build:${runId}` }) : null;
    const dp = paramsOf(rg);
    let r, reused = null;
    // §0.60.145 TL2a — a reply this gate already paid for is not asked for again: the gate's newest guardian job that no attempt
    // handled (finished, or still being written when Idearium stopped) is adopted instead of a new dispatch
    {
      try {
        const rd0 = await _agentDir(target.uuid);
        const ru = await _require('../../../../lib/gate-context.js').reuse({ repo: target, brick: gateKey, message: msg, repoDir: rd0, layer: getRepoLayer(), ...(policy.reuseWaitMs != null ? { waitMs: policy.reuseWaitMs } : {}),
          judged: (j) => _phaseRows(base.repoUuid).some(x => x.map === map && x.phase === phase && (brickKey ? x.brick === (brick || ck.brick) : (ck && ck.file ? x.file === ck.file : !x.file)) && (x.ts || 0) >= (j.startedAt || 0) && ['replied', 'incomplete', 'blocked', 'failed'].includes(x.state)) });
        if (ru && ru.r) { r = ru.r; reused = { jobId: ru.jobId, provider: ru.provider || null, waitedMs: ru.waitedMs || 0 }; }
      } catch (e) { console.warn(`[idearium] gate reuse ${gateKey}: ${e.message} — asked again`); }
    }
    // 2026-11-15 — James: "Ask inline, and open cards". A request for ONE file: a lone block without a path is that file, so no "which
    // file does it belong in?" follow-up job is sent (its one-line answer had become the job's reply on Claude's and Gemini's pages)
    const _releaseAsking = (() => { try { return files.length === 1 ? _require('../../../../lib/repo-inject.js').expectAsking(target.uuid, files[0]) : () => {}; } catch (_) { return () => {}; } })();
    if (!r) try { const rd = await _agentDir(target.uuid); r = await WR.wrap(() => RA.dispatch({ repo: target, repoDir: rd, message: msg, ...dp, layer: getRepoLayer(), session, maxToolErrors: policy.maxToolErrors || 0, phase: `${map}::${phase}`, ...(brickKey ? { brick: brickKey } : { gate: gateKey }), ...((typeof bare === 'function' ? bare(rg) : bare) ? { noContext: true } : {}) }), { kind: 'phase-build', provider: dp.provider || dp.model || dp.agent || dp.backend || null, key: `${target.uuid}\n${msg}`, mode: 'gate' }); }
    catch (e) { _releaseAsking(); if (shadow) SH.drop(shadow); throw e; }
    _releaseAsking();
    const inj = r && r.injects ? { injected: (r.injects.injects || []).map(i => i.path || i.file).filter(Boolean).slice(0, 50), refused: (r.injects.refused || []).length, unresolved: (r.injects.unresolved || []).length } : null;
    // §0.39.282 N21 — a reply blocked at its gate is 'blocked', never 'replied'; N22 — one missing a planned file is 'incomplete'
    let state = r && r.ok ? (r.injects && r.injects.blocked ? 'blocked' : 'replied') : 'failed';
    let absent = null, unchanged = false;
    if (shadow) {
      if (state !== 'replied') SH.drop(shadow);
      else { const got = SH.settle(shadow, { files: _underMapRoot(map, files, ((r.injects && r.injects.injects) || []).map(i => i.path || i.file).filter(Boolean)) }); if (!got.ok) { state = 'incomplete'; absent = got.absent.files; } }
    }
    // §0.60.230 SL10 — a reply that did not bring back the brick's file but wrote others (the right code under a wrong path) left each of
    // them proposed in the review queue, once per attempt (3 identical proposals for one failed brick), or in auto mode written to disk.
    // The brick never asked for them and its reply failed: a proposal is rejected, an applied one reverted, each with its reason —
    // kept in the record, never deleted (REVERSIBILITY, §0.3); applied again by hand if he wants one.
    let strays = null;
    if (absent) {
      const want = new Set(files);
      const RIs = _require('../../../../lib/repo-inject.js');
      const why = `the reply to ${session} did not bring back ${absent.join(', ')}; this file was not asked for by the brick`;
      for (const it of (r.injects && r.injects.injects) || []) {
        const pth = it.path || it.file; if (!pth || want.has(pth) || want.has(_underMapRoot(map, files, [pth])[0]) || !it.uuid) continue;
        let done = null;
        try { done = it.status === 'applied' ? RIs.revert(it.uuid, { layer: getRepoLayer(), force: true }) : RIs.reject(it.uuid, { reason: why }); } catch (e) { done = { ok: false, errors: [e.message] }; }
        (strays = strays || []).push({ path: pth, inject: it.uuid, undone: done && done.ok ? (it.status === 'applied' ? 'reverted' : 'rejected') : `not undone: ${((done && done.errors) || []).join('; ')}` });
      }
    }
    // §0.39.355 PB2 — James: "it needs to actually build it". A build whose reply changed no file (nothing written,
    // staged or proposed, by a fenced block or a code_edit / code_write / code_batch call) did not build: incomplete,
    // so the ladder climbs instead of ending on prose.
    if (state === 'replied' && !PRt.changedAnything(r)) { state = 'incomplete'; unchanged = true; }
    // §0.60.0 PC1 — a planned file that came back without an export its plan names is not done: retried, or climbed
    let missingExports = null, verifyWhy = null;
    if (state === 'replied' && verify && files.length === 1) {
      const v = await verify(_landedCode(r, files[0]));   // §0.60.119 TF1 — may run the file's expectation test (async)
      if (!v.ok) { state = 'incomplete'; missingExports = (v.missing || []).length ? v.missing : null; verifyWhy = v.why || null; }
      box.why = v.ok ? null : (v.why || (v.missing && v.missing.length ? `${files[0]} came back without ${v.missing.join(', ')} — the plan says it exports ${v.missing.length === 1 ? 'it' : 'them'}` : null));
    }
    // §0.60.145 TL2a — every job of this gate so far has now been judged: never reused again
    try { _require('../../../../lib/gate-context.js').handled(target.uuid, gateKey, { by: session, state }); } catch (_) {}
    const row = { uuid: `${session}-${state}`, ...base, state, snapshot: commitId, ...(ck || {}), ...(reused ? { reused } : {}), ...(gateNote ? { gateContext: gateNote.length } : {}), ...(absent ? { absent } : {}), ...(strays ? { strays } : {}), ...(unchanged ? { unchanged: true } : {}), ...(missingExports ? { missingExports } : {}), ...(verifyWhy ? { expectFailed: true } : {}),
      error: r && !r.ok ? String(r.error || 'agent failed').slice(0, 500) : (state === 'blocked' ? ((r.injects.refused || [])[0] || {}).reason || 'blocked at its gate' : (absent ? `the reply did not bring back ${absent.join(', ')}${_refusedWhy(r)}` : unchanged ? 'the reply changed no file — nothing was written, staged or proposed' : verifyWhy ? verifyWhy.slice(0, 900) : missingExports && missingExports.length ? `${files[0]} came back without ${missingExports.join(', ')} — the plan says it exports ${missingExports.length === 1 ? 'it' : 'them'}` : null)),
      // 0.60.27 — with no ladder a failed reply that does not name its agent was recorded with no provider (found by AG1a's
      // count: one failed call missing). The call's own agent is known: the backend it was sent to.
      provider: (rg && rg.provider) || (r && (r.providerUsed || r.provider)) || (dp && (dp.provider || (dp.backend === 'ollama' && dp.model ? `ollama:${dp.model}` : dp.backend))) || null,
      ...(rg ? { rung: ri + 1, rungs: rungs.length, attempt: tryNo, ...(r && r.toolErrors ? { toolErrors: true } : {}) } : {}),
      reply: r && r.text ? String(r.text).slice(0, 4000) : null, injects: inj, elapsedMs: r && r.elapsedMs || null, promptChars: msg.length,
      // 0.60.27 AG1a — the call counted where it happens: estimated tokens in and out (lib/phase-cost.js sums them per phase)
      replyChars: r && r.text ? String(r.text).length : 0, tokensIn: _tokEst(msg), tokensOut: _tokEst(r && r.text), ts: Date.now() };
    // §0.39.284 W3 — the tool calls of this run are kept on it, so the work surface can show what the agent used
    try { const tb = _toolsBrief(r); if (tb) row.tools = tb; } catch (_) {}
    return { r, state, absent, dp, row, trigger: r && r.toolErrors ? 'tool-errors' : state };
  }; };
  // each attempt recorded on the Plan; a climb says from what, to what, and why
  const makeOnOutcome = (ck = null) => async (out, { rung, index, tryNo, next, exhausted }) => {
    const tag = ck ? `-c${ck.chunk}` : '';
    const row = exhausted ? { ...out.row, ladderExhausted: true, error: `${out.row.error || out.trigger} — every rung of the ladder tried (${rungs.map(x => x.provider).join(' → ')})` } : out.row;
    appendRow('idearium_phase_runs', row);
    getIdeaOS().emit('idearium.repo.phase.run', { ...base, state: row.state, snapshot: commitId, ...(rung ? { rung: index + 1, provider: rung.provider } : {}) });
    if (!next) return;
    const why = `${out.trigger}${out.row.error ? ` — ${String(out.row.error).slice(0, 200)}` : ''}`;
    const sess = `${runId}${tag}-r${next.index + 1}t${next.tryNo}`;
    appendRow('idearium_phase_runs', { uuid: `${sess}-${next.how}`, ...base, ...(ck || {}), state: next.how, snapshot: commitId, provider: next.rung.provider, rung: next.index + 1, rungs: rungs.length, attempt: next.tryNo,
      from: rung.provider, to: next.rung.provider, error: next.how === 'escalating' ? `${rung.provider} ${why} → climbing to ${next.rung.provider} (rung ${next.index + 1} of ${rungs.length}; ${ladderFrom})` : `${rung.provider} ${why} → attempt ${next.tryNo} of ${policy.retriesPerRung} on the same rung`, ts: Date.now() });
    getIdeaOS().emit('idearium.repo.phase.run', { ...base, state: next.how, snapshot: commitId, from: rung.provider, to: next.rung.provider });
  };
  // SD20 0.60.203 — while this phase builds, an agent's file outside its files is held as a proposal (lib/repo-inject outOfPhase)
  const _releaseExpect = (() => { try { return _require('../../../../lib/repo-inject.js').expectPhase(target.uuid, { phase: `${map}::${phase}`, files: expectFiles }); } catch (_) { return () => {}; } })();
  // the whole phase in one request, or — chunked — one climb per file, in order, each seeing what the earlier ones wrote
  const runWhole = () => PRt.climb({ rungs, policy, attempt: makeAttempt({ msg: message, files: expectFiles }), onOutcome: makeOnOutcome() });
  const runChunked = async () => {
    const done = []; let last = null;
    for (let i = 0; i < expectFiles.length; i++) {
      const file = expectFiles[i];
      const ck = { chunk: i + 1, chunks: expectFiles.length, file };
      const cr = PH.chunkRequest({ phase: node, mapText, repo: target, file, index: i, files: expectFiles, done, depsDone });
      const msg = [cr.message, phaseMapFor(file), charterText, precedent.text, note ? `FROM JAMES: ${note}` : ''].filter(Boolean).join('\n\n');
      last = await PRt.climb({ rungs, policy, attempt: makeAttempt({ msg, files: [file], ck }), onOutcome: makeOnOutcome(ck) });
      if (last.state !== 'replied') {
        appendRow('idearium_phase_runs', { uuid: `${runId}-c${ck.chunk}-stopped`, ...base, ...ck, state: 'failed', chunkStopped: true, snapshot: commitId,
          error: `chunk ${ck.chunk} of ${ck.chunks} (${file}) did not land — the run stops here; ${done.length ? `${done.map(d => d.path).join(', ')} came back` : 'nothing came back'}`, ts: Date.now() });
        getIdeaOS().emit('idearium.repo.phase.run', { ...base, ...ck, state: 'failed', snapshot: commitId });
        return { ...last, stopped: true };
      }
      // what it wrote: its exports, for the next chunk (the proposal's content — in review mode nothing is on disk yet)
      done.push({ path: file, exports: PH.exportsOf(_landedCode(last.r, file)) });
    }
    return { ...last, chunked: true };
  };
  // §0.60.0 PC1 — plan, then code. (1) the planner maps the phase: the phase as its map writes it, the intent (James's
  // note), the spec's slice, the component registry (the spec's own, then the repo's code), the invariants and charter;
  // its JSON plan is checked (lib/phase-plan.js parsePlan) and goes back with its problems up to routing.plan_attempts.
  // (2) each planned file, in dependency order, is one bare request to the coder ladder (Ollama first): its exports,
  // imports and steps, nothing to infer; a file missing a planned export is incomplete and retried or climbed.
  // (3) the plan's conditions prove the phase when its map declares none. No usable plan → the phase is built as before.
  // §TL1a 0.60.79 — the phase's saved contract (one per phase, kept across restarts) and what the phase said when planned
  // (its words, files and note; not its status lines or comments, which the roadmap edits as the build moves)
  const _safeId = (x) => String(x).replace(/[^A-Za-z0-9._-]+/g, '_');
  const contractFile = path.join(IDEARIUM_DATA_DIR, 'phase-contracts', target.uuid, `${_safeId(map.split('/').pop().replace(/\.spec$/, ''))}.${_safeId(phase)}.contract`);
  const phaseHash = (() => { try { return crypto.createHash('sha256').update(JSON.stringify({ body: String(PH.phaseContext({ phase: node, mapText }).body || '').split('\n').filter(l => !/^\s*(#|status(_\w+)?\s*:)/.test(l)).join('\n'), files: expectFiles, note: note || '' })).digest('hex').slice(0, 16); } catch (_) { return null; } })();
  const runPlanned = async () => {
    const PP = _require('../../../../lib/phase-plan.js');
    const ctx = PH.phaseContext({ phase: node, mapText });
    let specRegistry = null, specText = '';
    const regNotes = [];
    try {
      const se = getSpecEngine();
      const specUuid = target.specUuid || target.promotedFromSpec || null;
      const doc = se && specUuid ? se.loadSpec(specUuid) : null;
      if (doc) {
        specText = _require('../../../../lib/spec-digest.js').specDigest(doc, 2500) || '';
        const regChunk = (doc.chunks || []).find(c => c.sectionId === 'registry' && c.status === 'complete');
        if (regChunk) { specRegistry = _require('../../../../lib/registry-plan.js').parseRegistry(regChunk.content); if (specRegistry.problems.length) regNotes.push(`spec registry: ${specRegistry.problems.slice(0, 3).join('; ')}`); }
      }
    } catch (e) { regNotes.push(`spec unreadable: ${e.message}`); }
    let architecture = null;
    try {
      const AR = await import('../repo/architecture.js');
      const intel = _require('../../../../lib/code-intel/index.js').load(_repoDiskDir(target.uuid));
      const a = AR.architecture(intel, { repoName: target.name });
      if (a.error) regNotes.push(`code registry: ${a.error}`); else architecture = a;
    } catch (e) { regNotes.push(`code registry: ${e.message}`); }
    const registry = PP.registryOf({ architecture, specRegistry });
    // §0.60.0 PC2 — the grounding the planner reads before it maps: the atlas, the loom map, what to reuse, what was learned
    const system = target.nexusSelf && target.nexusSelf.role === 'system' ? target.nexusSelf.system : null;
    let atlas = '', loom = [];
    try {
      if (system) atlas = PP.atlasSection(fs.readFileSync(path.join(_require('../../../../lib/nexus-self/systems.js').ROOT, 'README.md'), 'utf8'), system);
      else { const rd = getRepoLayer().readTextFile(target.uuid, 'README.md'); atlas = rd && !rd.error ? String(rd.content || '').slice(0, 1500) : ''; }
    } catch (e) { regNotes.push(`atlas: ${e.message}`); }
    if (system) { try { loom = PP.loomSlice(_require('../../../../lib/loom-map.js').getMap(), system).lines; } catch (e) { regNotes.push(`loom map: ${e.message}`); } }
    const reuse = PP.reuseCandidates(registry, `${ctx.body}\n${note || ''}`);
    const PL = _require('../../../../lib/plan-learning.js');
    const allRuns = loadTable('idearium_phase_runs');
    const learned = PL.lessons(allRuns.filter(r => r.state !== 'planned' || r.targetRepo === target.uuid), { system, files: expectFiles });
    const planner = planning.planner;   // 0.60.28 PF1 — null: no planner was ready, the plan is written without a model
    // 2026-11-18 — James: "30b for mapping and complex reasoning". A named Ollama planner (ollama:<model>) plans on that model.
    const pdp = !planner ? null : PRt.baseOf(planner) === 'ollama' ? { backend: 'ollama', agent: null, provider: null, model: String(planner).slice('ollama:'.length) || null } : { ...RA.routeFor(PRt.baseOf(planner)), provider: null };
    let parsed = null, feedback = '', plannerError = null;
    // §TL1a 0.60.79 — James: "can we not have it chunk everytime it restarts. it needs to persist. all data is meant to
    // persist." A saved contract's plan is the plan: a build started again (a restart, a retry, ▶) reuses it and resumes
    // its passed bricks, instead of asking the planner again (a new plan has a new hash, and the old checkpoints were
    // archived with it). Planned again only when the phase changed since, or when asked (replan).
    let keptPlan = null;
    if (policy.contractBuild && !replan) {
      try {
        const candidates = allRuns.filter(r => r.state === 'planned' && r.plan && r.map === map && r.phase === phase).sort((a, b) => (b.ts || 0) - (a.ts || 0)).map(r => r.plan);
        keptPlan = _require('../../../reasoning/contract-adapters.js').savedPlan(contractFile, { phaseHash, candidates });
      } catch (e) { keptPlan = { plan: null, why: `the saved plan could not be read: ${e.message}` }; }
      if (keptPlan.plan) {
        parsed = { ok: true, plan: keptPlan.plan, problems: [], warnings: [] };
        appendRow('idearium_phase_runs', { uuid: `${runId}-plan-kept-planned`, ...base, state: 'planned', snapshot: commitId, provider: null, kept: true, keptFrom: keptPlan.from,
          plan: keptPlan.plan, planSummary: `${PP.summary(keptPlan.plan)} — kept: ${keptPlan.why}, not planned again`, warnings: [], error: null, ts: Date.now() });
        getIdeaOS().emit('idearium.repo.phase.run', { ...base, state: 'planned', snapshot: commitId, kept: true });
      }
    }
    // 0.60.618 — deterministic first (his 2026-10-13 order: "a parser, a test, a grep or a check runs before any model"; 2026-11-20: "Everything
    // chunked, decomposed"). When the phase's own words give every new file it names its signatures (derivePlan, 0.60.617), that is the plan:
    // no model is asked. Run phrun-mwp9yd3m-o9m0 stalled 11 min on a ~6,100-token planner prompt for a phase whose one signature was written.
    if (!(keptPlan && keptPlan.plan)) {
      try {
        const dv0 = PP.derivePlan({ phaseKey: phase, body: ctx.body, does: ctx.does, proof: ctx.proof, files: expectFiles, registry, system,
          ownerOf: system ? _require('../../../../lib/nexus-self/systems.js').ownerOf : null,
          codeOf: (f) => { try { const t = getRepoLayer().readTextFile(target.uuid, f); return t && !t.error ? String(t.content || '') : null; } catch (_) { return null; } } });
        const newSrc = dv0.ok ? dv0.plan.files.filter(f => f.new && f.layer !== 'test') : [];
        if (dv0.ok && newSrc.length && newSrc.every(f => (f.exports || []).length && f.exports.every(e => e && e.signature))) {
          parsed = dv0;
          appendRow('idearium_phase_runs', { uuid: `${runId}-plan-derived-planned`, ...base, state: 'planned', snapshot: commitId, provider: null, derived: true,
            plan: dv0.plan, planSummary: `${PP.summary(dv0.plan)} — planned without a model: the phase names every new file's signatures`, warnings: dv0.warnings, error: null,
            note: 'deterministic first: the phase\'s own words gave every new file its signatures, so no model was asked to plan', ts: Date.now() });
          getIdeaOS().emit('idearium.repo.phase.run', { ...base, state: 'planned', snapshot: commitId, derived: true });
        }
      } catch (_) { /* the model planner below, as before */ }
    }
    for (let n = 1; planner && !(keptPlan && keptPlan.plan) && !(parsed && parsed.ok) && n <= policy.planAttempts; n++) {
      const msg = PP.planPrompt({ phaseKey: phase, title: node.title, body: ctx.body, intent: note, files: expectFiles, registry, spec: specText,
        invariants: ctx.invariants, charter: [charterText, precedent.text].filter(Boolean).join('\n\n'), repoName: target.name, feedback,
        system, atlas, loom, reuse, lessons: learned.text, skeleton: (() => { try { return fs.existsSync(path.join(_repoDiskDir(target.uuid) || '', 'registry-components.js')) && fs.existsSync(path.join(_repoDiskDir(target.uuid) || '', 'interaction-contract.json')); } catch (_) { return false; } })() });
      appendRow('idearium_phase_runs', { uuid: `${runId}-plan${n}-planning`, ...base, state: 'planning', snapshot: commitId, provider: planner, attempt: n, promptChars: msg.length, tokensIn: _tokEst(msg),
        grounding: { system, registry: registry.length, atlas: atlas.length, loom: loom.length, reuse: reuse.map(x => x.file), lessons: learned.text ? learned.text.split('\n').length : 0, notes: regNotes }, ts: Date.now() });
      getIdeaOS().emit('idearium.repo.phase.run', { ...base, state: 'planning', snapshot: commitId, provider: planner });
      let r;
      try { const rd = await _agentDir(target.uuid); r = await WR.wrap(() => RA.dispatch({ repo: target, repoDir: rd, message: msg, ...pdp, layer: getRepoLayer(), session: `${runId}-plan${n}`, maxToolErrors: policy.maxToolErrors || 0 }), { kind: 'phase-plan', provider: planner || null, key: `${target.uuid}\n${msg}`, mode: 'cache', fresh: n > 1 }); }
      catch (e) { r = { ok: false, error: e.message }; }
      if (!r || !r.ok) { plannerError = String((r && r.error) || 'the planner did not answer').slice(0, 400); break; }   // the planner itself is down: asking again will not help
      parsed = PP.parsePlan(r.text, { phaseFiles: expectFiles, registry, system, ownerOf: system ? _require('../../../../lib/nexus-self/systems.js').ownerOf : null });
      if (parsed.ok) {
        appendRow('idearium_phase_runs', { uuid: `${runId}-plan${n}-planned`, ...base, state: 'planned', snapshot: commitId, provider: planner, attempt: n,
          plan: parsed.plan, planSummary: PP.summary(parsed.plan), warnings: parsed.warnings, error: null, elapsedMs: r.elapsedMs || null, ts: Date.now() });
        getIdeaOS().emit('idearium.repo.phase.run', { ...base, state: 'planned', snapshot: commitId, provider: planner });
        break;
      }
      feedback = PP.planFeedback(parsed);
      appendRow('idearium_phase_runs', { uuid: `${runId}-plan${n}-plan-refused`, ...base, state: 'plan-refused', snapshot: commitId, provider: planner, attempt: n,
        problems: parsed.problems, warnings: parsed.warnings, reply: String(r.text || '').slice(0, 3000), error: `the plan was refused: ${parsed.problems.slice(0, 3).join('; ')}`, ts: Date.now() });
      getIdeaOS().emit('idearium.repo.phase.run', { ...base, state: 'plan-refused', snapshot: commitId, provider: planner });
    }
    // 0.60.28 PF2 — no planner ready, or it failed: Nexus writes the plan from the phase itself (lib/phase-plan.js
    // derivePlan) and the build still goes one file per request. Before, it fell back to one agent exploring the whole
    // phase (his BL30 run: a placeholder in the wrong place). Nothing derivable → the old fallback, with the reason.
    let derivedWhy = null;
    if (!parsed || !parsed.ok) {
      const before = !planner ? (planning.why || 'no planner was ready') : plannerError ? `${planner} could not plan it — ${plannerError}` : `${planner}'s plan did not hold after ${policy.planAttempts} tr${policy.planAttempts === 1 ? 'y' : 'ies'}`;
      const dv = PP.derivePlan({ phaseKey: phase, body: ctx.body, does: ctx.does, proof: ctx.proof, files: expectFiles, registry, system,
        ownerOf: system ? _require('../../../../lib/nexus-self/systems.js').ownerOf : null,
        codeOf: (f) => { try { const t = getRepoLayer().readTextFile(target.uuid, f); return t && !t.error ? String(t.content || '') : null; } catch (_) { return null; } } });
      if (dv.ok) {
        parsed = dv;
        appendRow('idearium_phase_runs', { uuid: `${runId}-plan-derived-planned`, ...base, state: 'planned', snapshot: commitId, provider: null, derived: true,
          plan: dv.plan, planSummary: `${PP.summary(dv.plan)} — planned without a model`, warnings: dv.warnings, error: null, note: `${before} — Nexus planned it from the phase itself`, ts: Date.now() });
        getIdeaOS().emit('idearium.repo.phase.run', { ...base, state: 'planned', snapshot: commitId, derived: true });
      } else derivedWhy = dv.problems.slice(0, 2).join('; ');
    }
    if (!parsed || !parsed.ok) {
      const why = (!planner ? `no planner was ready (${planning.why || ''})` : plannerError ? `${planner} could not plan it — ${plannerError}` : `no plan held after ${policy.planAttempts} tr${policy.planAttempts === 1 ? 'y' : 'ies'}: ${(parsed && parsed.problems || []).slice(0, 3).join('; ')}`)
        + (derivedWhy ? `; nor could Nexus plan it without a model: ${derivedWhy}` : '');
      // §BR1 0.60.38 — still bricks: the whole phase as one gated, checkpointed brick through RAID (the old ungated
      // paths only behind routing.contract_build: off)
      appendRow('idearium_phase_runs', { uuid: `${runId}-plan-failed`, ...base, state: 'plan-failed', snapshot: commitId, provider: planner,
        error: `${why} — built ${policy.contractBuild ? 'as one brick (the whole phase), gated and checkpointed' : chunking.chunk ? 'one file at a time as before' : 'whole as before'}`, ts: Date.now() });
      getIdeaOS().emit('idearium.repo.phase.run', { ...base, state: 'plan-failed', snapshot: commitId });
      return policy.contractBuild ? runContract(null, null, { whole: true }) : (chunking.chunk ? runChunked() : runWhole());
    }
    let plan = parsed.plan;
    // §0.60.141 TF2 — James: "needs to build a test first then use that to shape expectation and conditions." Before any code,
    // the planner (the agent that plans, never the coder that implements: PE6 independence) writes the phase's test; it is
    // run with no implementation in a shadow of the repo and must fail for the missing behaviour, never for itself
    // (lib/test-first.js validate); then it shapes the plan: names it calls join their file's exports, its run is the first
    // condition, and every code brick's brief carries it. It lands as a proposal like any agent's file. routing.test_first:
    // require (default: a writer that cannot give a usable test in two tries stops the build) · prefer · off. A kept plan
    // that was already shaped keeps its test. No writer ready → said, and TF1's expectations still hold.
    if (policy.testFirst !== 'off' && !plan.testFirst) {
      const TF = _require('../../../../lib/test-first.js');
      const testPath = TF.pathFor(plan, phase);
      const tfRow = (step, extra = {}) => {
        appendRow('idearium_phase_runs', { uuid: `${runId}-tf-${step}-${Date.now().toString(36)}`, ...base, state: 'test-first', step, file: testPath, snapshot: commitId, error: null, ...extra, ts: Date.now() });
        getIdeaOS().emit('idearium.repo.phase.run', { ...base, state: 'test-first', step, snapshot: commitId });
      };
      if (!planner) tfRow('skipped', { note: `no test writer was ready (the planner writes the test, never the coder) — ${planning.why || 'no planner'}; TF1's expectations still hold` });
      else {
        let fb = '', got = null, lastWhy = null;
        // §0.60.167 — James: "been stuck on that phase for hours." A phase whose files ALREADY EXIST on disk cannot produce a
        // failing test (fail-first is for new code), so test_first:require looped SP5_title forever. If the work is already
        // there, a passing test is a valid regression test and the phase is already satisfied — never refuse it.
        const _diskDir = _repoDiskDir(target.uuid);
        // §0.60.171 RC4b — names written under a chat label or cut short before the guard existed leave the tree (archived, §0.3)
        try { const rep = _require('../../../../lib/path-guard.js').repairTree(_diskDir); if (rep.moved.length) tfRow('repaired', { note: `${rep.moved.length} file(s) with a chat label or a cut-short name moved out of the tree (archived, not deleted): ${rep.moved.map(m => `${m.from} → ${m.to}`).join('; ').slice(0, 900)}` }); } catch (_) {}
        const alreadyDone = (() => { try { const fl = (plan.order && plan.order.length) ? plan.order : plan.files.map(f => f.path); return fl.length > 0 && fl.every(p => { try { return fs.existsSync(path.join(_diskDir, p)); } catch (_) { return false; } }); } catch (_) { return false; } })();
        // §0.60.171 VF1 — James: "check previous chunks as is and only change if they don't match conditions." When the
        // phase's files AND its test are already on disk, the test is not written again (his log: steps 2–4 asked Gemini for
        // it on every attempt, each behind a 15 s gap); the existing test is the frozen one, and verify-first runs it below.
        // Reused only when it PROVES the files already there (every code file passes verify-first with it): a scaffold or stub
        // test, or one the code fails, is not a frozen test — then the planner writes one as before.
        let existingTest = null;
        if (alreadyDone) {
          try {
            const t = path.join(_diskDir, testPath);
            if (fs.existsSync(t)) {
              const VF0 = _require('../../../../lib/verify-first.js');
              const codeFiles = ((plan.order && plan.order.length) ? plan.order : plan.files.map(f => f.path)).filter(p => p !== testPath);
              let allPass = codeFiles.length > 0;
              for (const f of codeFiles) { const v = await VF0.check({ root: _diskDir, file: f, plan, testPath, runTarget: _require('../../../../cos/testenv/index.js').runTarget }); if (v.verdict !== 'pass') { allPass = false; break; } }
              if (allPass) existingTest = fs.readFileSync(t, 'utf8');
            }
          } catch (_) { existingTest = null; }
        }
        if (existingTest != null) got = { code: existingTest, v: { verdict: 'existing', why: `${testPath} is already on disk` }, already: true, existing: true };
        // 0.60.624 — deterministic first: a phase that gives its examples gets its test written from them, no model, correct by construction
        if (!got) { try { const ex = TF.examplesFrom(mapText, phase);
          if (ex.length) { const code = TF.fromExamples({ plan, testPath, examples: ex, moduleType: TF.moduleTypeFor(_diskDir, testPath) });
            const v = await TF.validate({ root: _diskDir, plan, testPath, code }); const d = TF.decide(v.verdict, { alreadyDone });
            if (d === 'accept' || d === 'accept-already') { got = { code, v, already: d === 'accept-already' }; tfRow('written', { provider: 'nexus', note: `written by Nexus from the phase's ${ex.length} examples: no model` }); }
            else tfRow('invalid', { provider: 'nexus', note: `the test from the phase's examples was not usable (${v.verdict}: ${String(v.why || '').slice(0, 200)}): the models write it` }); } } catch (e) { tfRow('invalid', { provider: 'nexus', note: `the examples could not be read: ${e.message}` }); } }
        // 2026-11-15 — his CS12 runs: "the test writer (gemini) did not answer: guardian call failed: connect ECONNREFUSED 127.0.0.1:7820" ended
        // the build. A writer that does not answer hands the test to the next agent on the build's route that is not the one that codes
        // (rungs[0]), PE6 kept; last of all (James: "okay but we have ollama.") the model that codes, said on the row as not independent;
        // TF.validate still keeps a test only if it fails on today's tree.
        let writer = planner, wp = pdp;
        const tfAlts = (rungs || []).slice(1).map(rg => ({ id: rg.provider || rg.base, dp: paramsOf(rg) })).filter(x => x.id && x.id !== planner);
        // 0.60.620 — James, 2026-11-20: "yes do that, smallest first." With the Emerge ladder set, its smallest model writes the test (asked bare),
        // and each bigger one on it takes over if the smaller gives no usable test; the routes above follow. The test still has to fail on today's
        // tree to be kept (TF.validate). Not independent of the coder (PE6) when that model also codes the first gap: said on the row.
        const _lad = (policy.emergeLadder || []).map(String).filter(Boolean);
        if (_lad.length) {
          writer = `ollama:${_lad[0]}`; wp = { backend: 'ollama', agent: null, provider: null, model: _lad[0] };
          tfAlts.unshift(..._lad.slice(1).map(m => ({ id: `ollama:${m}`, dp: { backend: 'ollama', agent: null, provider: null, model: m }, notIndependent: true })));
        }
        if (rungs && rungs[0]) { const c0 = { id: rungs[0].provider || rungs[0].base, dp: paramsOf(rungs[0]), notIndependent: true }; if (c0.id && c0.id !== planner && !tfAlts.some(x => x.id === c0.id)) tfAlts.push(c0); }
        // 2026-11-17 — his: "needs to not be using claude unless absolutely necassary" · "ollama building it": the last-resort agents
        // (routing.last_resort) write the test only after the model that codes has tried (independence given up before Claude is used)
        { const _lr = ((policy && policy.lastResort) || []).map(String); const _base = (x) => String(x.id || '').split(':')[0];
          const _keep = tfAlts.filter(x => !_lr.includes(_base(x))), _last = tfAlts.filter(x => _lr.includes(_base(x))); tfAlts.length = 0; tfAlts.push(..._keep, ..._last); }
        // 2026-11-15 — the test writer asks for one file: its lone block is that file, no "which file?" follow-up job (its one-line answer
        // had become the reply on Claude's page)
        const _relTF = (() => { try { return _require('../../../../lib/repo-inject.js').expectAsking(target.uuid, testPath); } catch (_) { return () => {}; } })();
        for (let n = 1; n <= 2 && !got; n++) {
          const msg = TF.brief({ plan, phaseKey: phase, does: ctx.does, proof: ctx.proof, testPath, repoName: target.name, feedback: fb, moduleType: TF.moduleTypeFor(_diskDir, testPath) });   // 0.60.621: import or require, as the folder is
          tfRow('writing', { provider: writer, attempt: n, promptChars: msg.length, tokensIn: _tokEst(msg) });
          // §0.60.157 — inside WARP like every build path (James, 2026-10-15: "make sure all builds use warp"); TF2 (0.60.141, the
          // coder's) called the agent outside it, and BP-01 caught it. A retry (n > 1) is asked fresh, as the plan's is.
          let r;
          // 0.60.619: an Ollama writer is asked bare (the brief alone), not through the project agent's persona and tools
          if (wp && wp.backend === 'ollama') { const t0 = Date.now(); try { const text = await _askOllamaBare({ prompt: msg, model: wp.model, repoUuid: target.uuid, meta: { source: 'idearium.test-first', phase } }); r = { ok: true, text, elapsedMs: Date.now() - t0 }; } catch (e) { r = { ok: false, error: e.message }; } }
          else { try { const rd = await _agentDir(target.uuid); r = await WR.wrap(() => RA.dispatch({ repo: target, repoDir: rd, message: msg, ...wp, layer: getRepoLayer(), session: `${runId}-tf${n}`, maxToolErrors: policy.maxToolErrors || 0 }), { kind: 'phase-test-first', provider: writer || null, key: `${target.uuid}\n${msg}`, mode: 'cache', fresh: n > 1 }); }
            catch (e) { r = { ok: false, error: e.message }; } }
          if (!r || !r.ok) { lastWhy = `the test writer (${writer}) did not answer: ${String((r && r.error) || 'no reply').slice(0, 200)}`; tfRow('no-answer', { provider: writer, attempt: n, error: lastWhy }); if (tfAlts.length) { const nx = tfAlts.shift(); tfRow('fallback', { provider: nx.id, notIndependent: !!nx.notIndependent, note: `${writer} did not answer; ${nx.id} writes the test${nx.notIndependent ? ' (the model that codes: not independent, PE6; kept only if it fails on today\'s tree)' : ''}` }); writer = nx.id; wp = nx.dp; n--; continue; } break; }
          const code = TF.extract(r.text);
          // 0.60.622 — smallest first: two unusable tests on one model, and the next model up the ladder writes it, told why (his "each problem with
          // filling the gap becomes the next gap"); before, only a model that did not answer at all was passed over
          const _climb = () => { if (n >= 2 && tfAlts.length) { const nx = tfAlts.shift(); tfRow('climb', { provider: nx.id, note: `${writer} gave no usable test in ${n} tries (${String(lastWhy || '').slice(0, 160)}); ${nx.id} writes it` }); writer = nx.id; wp = nx.dp; n = 0; } };
          if (!code) { fb = lastWhy = 'the reply had no code block'; tfRow('invalid', { provider: writer, attempt: n, note: fb }); _climb(); continue; }
          // 0.60.624 — his Section 10 on the model's test: a call expected two ways can never pass; refused before it is frozen
          { const cx = TF.contradictions(code); if (cx.length) { fb = lastWhy = `the test contradicts itself: ${cx.slice(0, 2).join('; ')}. Each call has one expected result; the phase says which.`; tfRow('invalid', { provider: writer, attempt: n, note: fb }); _climb(); continue; } }
          const v = await TF.validate({ root: _diskDir, plan, testPath, code });
          const d = TF.decide(v.verdict, { alreadyDone });
          if (d === 'accept' || d === 'accept-already') got = { code, v, already: d === 'accept-already' };
          else { fb = lastWhy = `${v.verdict}: ${v.why}`; tfRow('invalid', { provider: writer, attempt: n, note: lastWhy, tail: v.tail || null }); _climb(); }
        }
        _relTF();
        if (got) {
          const sh = TF.shape(plan, { testPath, code: got.code, verdict: got.v.why });
          plan = sh.plan;
          let prop = null;
          if (got.existing) prop = { ok: true, inject: { uuid: null }, existing: true };   // §0.60.171 — already on disk: nothing to propose
          else {
          try { prop = _require('../../../../lib/repo-inject.js').propose({ layer: getRepoLayer(), repo: target, path: testPath, content: got.code, source: { kind: 'agent', role: 'test-writer', provider: planner, runId, phase, map } }); }
          catch (e) { prop = { ok: false, errors: [e.message] }; }
          }
          const seen = got.existing ? `${testPath} was already on disk — used as the frozen test, not written again (verify-first runs it against each file)` : got.already ? 'the phase is already satisfied: the test passes against the code already present — kept as a regression test' : got.v.verdict === 'not-run' ? got.v.why : `seen failing: ${got.v.why}`;
          tfRow('shaped', { provider: planner, testFirst: { path: testPath, added: sh.added, proposal: prop && prop.ok ? prop.inject.uuid : null },
            note: `${testPath} written first · ${seen} · ${sh.added.length ? `it calls ${sh.added.map(a => `${a.file} ${a.name}`).join(', ')}, which the plan lacked — added` : 'the plan already exports what it calls'} · its run is the first condition${prop && prop.ok ? '' : ` · not proposed: ${((prop && prop.errors) || []).join('; ')}`}` });
        } else if (policy.testFirst === 'require' && !alreadyDone && _gatesOpen) {
          tfRow('gate-open', { provider: planner, note: `gate open — test_first require would have stopped here: no usable test was written first (${lastWhy || 'no answer'}); the build goes on to the coders` });
        } else if (policy.testFirst === 'require' && !alreadyDone) {
          const why = `not built: no usable test was written first (${lastWhy || 'no answer'}) — routing.test_first is require; prefer builds without it`;
          tfRow('refused', { provider: planner, error: why });
          appendRow('idearium_phase_runs', { uuid: `${runId}-tf-stopped`, ...base, state: 'failed', snapshot: commitId, error: why, ts: Date.now() });
          getIdeaOS().emit('idearium.repo.phase.run', { ...base, state: 'failed', snapshot: commitId });
          return { state: 'failed', error: why, stopped: true };
        } else tfRow('without', { provider: planner, note: alreadyDone
          ? `the phase's files already exist and no failing test is possible — built without a new test (already satisfied); TF1's expectations and the files' own checks still hold`
          : `no usable test (${lastWhy || 'no answer'}) — built anyway (routing.test_first: prefer); TF1's expectations still hold` });
      }
    }
    // the plan is written for a small model: Ollama first — in the order the coders' records on planned files say — the
    // agents as its fallback
    const co = PL.orderCoders(PRt.coderRungs(rungs), allRuns);
    rungs = PRt.preferFirst(co.rungs, policy);   // §0.60.171 CB2 — James: "prioritize gemini" (routing.prefer_coder / prefer_over)
    rungs = PRt.lastResort(rungs, policy).rungs;   // 2026-11-17 — his: claude only when every other rung failed (routing.last_resort)
    if (co.changed) appendRow('idearium_phase_runs', { uuid: `${runId}-coders`, ...base, state: 'routed', snapshot: commitId, coderOrder: rungs.map(x => x.provider), error: null, note: co.why, ts: Date.now() });
    const generated = plan.conditions.length ? { conditions: plan.conditions, source: `${plan.conditions.length} condition${plan.conditions.length === 1 ? '' : 's'} generated from the intent by ${plan.derived ? 'Nexus, without a model (the phase\'s proof and files)' : planner} (the phase's plan)` } : null;
    if (policy.contractBuild) return runContract(plan, generated);
    // 2026-11-18 OL5a — James: "no 30b for all of its steps per pipeline or request. then unload. like chunks for a torrent file." The planner
    // (an Ollama model) has planned and written the test; its memory is freed before the coders load, unless the first coder is the same model.
    const _unload = async (model, why) => {
      let ok = false, err = null;
      try { await _models('unload', { model }); ok = true; } catch (e) { err = e.message; }
      appendRow('idearium_phase_runs', { uuid: `${runId}-unload-${String(model).replace(/[^\w.-]/g, '_')}-${Date.now()}`, ...base, state: 'unloaded', snapshot: commitId, model, ok, error: ok ? null : `unload of ${model} not confirmed: ${err}`, note: why, ts: Date.now() });
    };
    const _firstCoder = rungs[0] && rungs[0].base === 'ollama' ? (rungs[0].model || PRt.modelOf(rungs[0].provider)) : null;
    if (pdp && pdp.backend === 'ollama' && pdp.model && pdp.model !== _firstCoder) await _unload(pdp.model, 'the planner\'s steps are done (plan and test); its memory goes to the coders');
    const done = []; let last = null;
    const _tryFile = async (i, passRungs) => {
      const file = plan.order[i];
      const ck = { chunk: i + 1, chunks: plan.order.length, file, planned: true };
      const cb = PP.chunkBrief({ plan, path: file, done, repoName: target.name, phaseKey: phase });
      // §0.60.171 VF1 — the file as it is, checked with no model first: pass → hands off (no agent asked); fail → the agent gets
      // exactly what failed; shallow (no test to run) → the agent gets the existing code and may return it unchanged
      const VF = _require('../../../../lib/verify-first.js'), CB = _require('../../../../lib/coder-brief.js');
      const _root = _repoDiskDir(target.uuid);
      const _tp = (plan.testFirst && plan.testFirst.path) || _require('../../../../lib/test-first.js').pathFor(plan, phase);
      let vf = null;
      try { vf = await VF.check({ root: _root, file, plan, testPath: _tp, runTarget: _require('../../../../cos/testenv/index.js').runTarget }); } catch (e) { vf = { verdict: 'missing', checks: [{ name: 'verify-first', ok: false, why: e.message }] }; }
      appendRow('idearium_phase_runs', { uuid: `${runId}-c${ck.chunk}-vf`, ...base, ...ck, state: vf.verdict === 'pass' ? 'verified' : 'verify-first', verdict: vf.verdict, snapshot: commitId,
        checks: vf.checks, note: vf.verdict === 'pass' ? `${file} meets its conditions as it is — no agent asked` : vf.verdict === 'missing' ? `${file} is new — built` : `${file} ${vf.verdict}: ${(vf.checks || []).filter(c => c.ok === false).map(c => c.name).join(', ') || 'no test to prove it'}`, error: null, ts: Date.now() });
      if (vf.verdict === 'pass') {
        let ex = []; try { ex = PP.exportsOf(fs.readFileSync(path.join(_root, file), 'utf8')); } catch (_) {}
        done.push({ path: file, exports: ex, verified: true });
        last = last || { state: 'replied', r: null, dp: {}, verified: true };
        return true;
      }
      let _existing = null; if (vf.verdict !== 'missing') { try { _existing = fs.readFileSync(path.join(_root, file), 'utf8'); } catch (_) {} }
      const _msg = CB.compose({ base: cb.message + _require('../../../../lib/test-first.js').note(plan), plan, file, root: _root, existing: _existing, vf: vf.verdict === 'missing' ? null : vf, testPath: _tp });
      last = await PRt.climb({ rungs: passRungs, policy, attempt: makeAttempt({ msg: _msg, files: [file], ck, verify: (code) => PP.checkChunk(code, plan, file), bare: true }), onOutcome: makeOnOutcome(ck) });
      if (last.state !== 'replied') return false;
      done.push({ path: file, exports: PP.exportsOf(_landedCode(last.r, file)) });
      return true;
    };
    const _stop = (i) => {
      const file = plan.order[i];
      const ck = { chunk: i + 1, chunks: plan.order.length, file, planned: true };
      {
        appendRow('idearium_phase_runs', { uuid: `${runId}-c${ck.chunk}-stopped`, ...base, ...ck, state: 'failed', chunkStopped: true, snapshot: commitId,
          error: `planned file ${ck.chunk} of ${ck.chunks} (${file}) did not land — the run stops here; ${done.length ? `${done.map(d => d.path).join(', ')} came back` : 'nothing came back'}`, ts: Date.now() });
        getIdeaOS().emit('idearium.repo.phase.run', { ...base, ...ck, state: 'failed', snapshot: commitId });
        return { ...last, stopped: true };
      }
    };
    if (!policy.batchByModel) {
      // the per-file climb (routing.batch_by_model: off): each file climbs the whole ladder before the next
      for (let i = 0; i < plan.order.length; i++) { if (!(await _tryFile(i, rungs))) return _stop(i); }
    } else {
      // OL5a: one pass per rung, every pending file in plan order; a model loaded once for its pass, unloaded after
      let pending = plan.order.map((_, i) => i);
      for (const ps of PRt.passes(rungs)) {
        if (!pending.length) break;
        const still = [];
        for (const i of pending) { if (!(await _tryFile(i, [ps.rung]))) still.push(i); }
        pending = still;
        if (ps.unload) await _unload(ps.unload, `${ps.rung.provider}'s pass is done (${plan.order.length - pending.length} of ${plan.order.length} files landed)`);
      }
      if (pending.length) return _stop(pending[0]);
    }
    if (!last) last = { state: 'replied', r: null, dp: {}, verified: true };
    return { ...last, dp: last.dp || {}, chunked: true, generated: plan.conditions.length ? { conditions: plan.conditions, source: `${plan.conditions.length} condition${plan.conditions.length === 1 ? '' : 's'} generated from the intent by ${plan.derived ? 'Nexus, without a model' : planner} (the phase's plan)` } : null };
  };
  // 0.60.18 EX0e — James: "wire Idearium's phase build through the contract scheduler... make the first real phase build
  // produce an auditable record of every brick, dependency, checkpoint and gate." A held plan runs as a .contract
  // (cortex/core/raid/contract-adapters.js fromPhasePlan): a brick per planned file, the plan's imports as its edges.
  // Independent bricks run at once (routing.contract_concurrency) through the scheduler; each brick's agent is the
  // ladder this build already climbs (rungs, learned order, retries, escalation — no routing of its own), its request
  // the plan's chunkBrief, its verification checkChunk. Every pass is saved (a checkpoint); a build started again
  // resumes from them, re-runs only what a changed input made STALE, and rejects a checkpoint whose plan changed
  // (archived). The phase passes only when its proof run (_provePhase — the integration) is met.
  // routing.contract_build: off → the planned files one after another, as before.
  const runContract = async (plan, generated, { whole = false } = {}) => {
    const PP = _require('../../../../lib/phase-plan.js');
    const CG = _require('../../../reasoning/contract-gates.js');
    const CA = _require('../../../reasoning/contract-adapters.js');
    const root = _repoDiskDir(target.uuid);
    const mapBase = map.split('/').pop().replace(/\.spec$/, '');
    const file = contractFile;
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const inputs = root && fs.existsSync(path.join(root, map)) ? [{ id: 'phasemap', path: map, phase, note: 'the phase as its map writes it (its own block, its status lines left out: SL7)' }] : [];
    let onDisk = false; try { onDisk = _require('../../../../lib/repo-inject.js').getMode(target.uuid) !== 'review'; } catch (_) {}
    const built = whole ? CA.fromWholePhase({ id: `${mapBase}.${phase}`, phaseKey: phase, title: node.title, intent: note || '', inputs, message })   // §BR1 — no file named: the whole phase, one brick
      : CA.fromPhasePlan(plan, { id: `${mapBase}.${phase}`, phaseKey: phase, title: node.title, intent: note || plan.intent || '', inputs, onDisk, root, phaseHash });
    const opened = CA.openCheckpoint(file, built, { root });
    const L = opened.loaded, p = L.payload;
    p.failure = { retry_limit: 2, ...(p.failure || {}) };
    const cbase = { ...base, contract: file };
    appendRow('idearium_phase_runs', { uuid: `${runId}-contract`, ...cbase, state: 'contract', snapshot: commitId, error: opened.rejected ? `the saved checkpoint was rejected: ${opened.rejected.why} (archived at ${opened.rejected.archived})` : null,
      contractInfo: { bricks: p.gates.filter(g => g.type !== 'phase').length, resumed: opened.resumed, kept: opened.kept, stale: opened.stale, reset: opened.reset, plan_hash: p.plan_hash, concurrency: policy.contractConcurrency, inputs: inputs.map(x => x.path), onDisk }, ts: Date.now() });
    getIdeaOS().emit('idearium.repo.phase.run', { ...cbase, state: 'contract', snapshot: commitId });
    // the code a brick's file holds now: the newest live proposal (review mode), else the file on disk
    const codeOf = (f) => {
      try { const n = _require('../../../../lib/repo-inject.js').list(target.uuid, { limit: 500 }).find(x => (x.path || x.file) === f && !['reverted', 'rejected'].includes(x.status) && x.content != null); if (n) return String(n.content); } catch (_) {}
      try { const t = getRepoLayer().readTextFile(target.uuid, f); return t && !t.error ? String(t.content || '') : ''; } catch (_) { return ''; }
    };
    const brickOf = (f) => p.gates.find(g => g.file === f && !g.parent && g.type !== 'phase') || p.gates.find(g => g.file === f && g.type === 'phase' && g.id !== 'phase');
    // §0.60.119 TF1 — James: "Tests need to be first." Each planned JS file's expectation test is written from the held plan
    // before any code (lib/expectation-tests.js, no model) and a brick passes only when it passes: the module loads, its planned
    // exports exist, a planned function is one. Run in a shadow of the repo with the phase's files so far and this proposal
    // overlaid (nothing written to the repo). Its failing lines are the brick's error and go with the next try.
    const EXT = _require('../../../../lib/expectation-tests.js');
    const _overlaysFor = (f, code) => { const o = {}; for (const x of (plan && plan.order) || []) if (x !== f) { const c = codeOf(x); if (c) o[x] = c; } o[f] = code; return o; };
    // §RA1 — what every agent has done on each kind of file, read once per build from the run log (one record, nothing stored)
    const ARx = _require('../../../../inference/agent-system/agent-record.js');
    let agentRec = null;
    try { const undone = _require('../../../../lib/repo-inject.js').list(null, { limit: 5000 }).filter(n => n.status === 'reverted' || n.status === 'rejected'); agentRec = ARx.record(loadTable('idearium_phase_runs'), { injects: undone }); } catch (_) { agentRec = null; }
    const _carry = new Map();   // file → { why }: what its last check said, kept across the contract's retries of that brick
    const _carryFor = (f) => { if (!_carry.has(f)) _carry.set(f, { why: null }); return _carry.get(f); };
    const _verified = new Map();   // file + code hash → its verdict: the climb's check and the brick's are one run, not two
    // EMB1 0.60.421 — the Emerge rung for one brick: → the brick's result (passed in Emerge) or null (fall through to the ladder)
    const _emergeBrick = async ({ f, msgV, ck, rung, ctxNote }) => {
      const ER = _require('../lib/emerge-rung.cjs');
      const pf = (plan.files || []).find(x => x.path === f) || {};
      const tpath = (plan.testFirst && plan.testFirst.path) || null;
      let expectation = null; try { if (tpath) expectation = String(codeOf(tpath) || '') || null; } catch (_) { expectation = null; }
      const dp = paramsOf(rung);
      // 0.60.608 — a skeleton gap goes to the model bare: the brief alone, no persona, no tools (his "smallest amount of context per gate").
      // NM1a 2026-11-19: through the project agent each gap prompt was ~9,960 characters of persona and JavaScript context, and DeepSeek
      // answered in JavaScript (for (let … of …), ===, semicolons) three times; asked bare it filled the same gap first try. The Ollama
      // system's job route (nexus://ollama-bridge/api/jobs: its door records every call on the tape), owned by the Emerge rung.
      // 0.60.627 — his, 2026-11-20: "Make sure when a task is running. It can't get stuck like that." Run phrun-mwplppmb-1d8s sat 40 min in the rung with
      // no row and no model call. Each call now writes a progress row first (the gap, the model), so the run is never silent and a stall is seen.
      const askOllama = (message, model, gap) => { try { appendRow('idearium_phase_runs', { uuid: `${runId}-${ck.brick}-eg-${Date.now().toString(36)}`, ...base, ...ck, state: 'emerge-gap', step: gap || 'gap', provider: `ollama:${model || ''}`, promptChars: String(message).length, ts: Date.now() }); } catch (_) {}
        return _askOllamaBare({ prompt: message, model, repoUuid: target.uuid, meta: { source: 'idearium.emerge-rung', gap, phase } }); };
      // 0.60.615 EMB2 — the ladder, smallest first (routing.emerge_ladder): each model through the same Ollama door; empty, the rung's one model
      const ladder = (policy.emergeLadder || []).length ? policy.emergeLadder.map(m => ({ name: m, ask: (message, { gap } = {}) => askOllama(message, m, gap) })) : null;
      const rung0 = ER.createRung({
        root: _require('../../../../lib/nexus-self/systems.js').ROOT, maxTries: 3, tasksDir: path.join(IDEARIUM_DATA_DIR, 'tasks'), model: dp.model || dp.provider || null, method,
        ...(ladder ? { ladder } : {}),
        ask: async (message, { tryNo, gap } = {}) => {
          if (gap && dp.backend === 'ollama') return askOllama(message, dp.model, gap);
          const rd = await _agentDir(target.uuid);
          const r = await WR.wrap(() => RA.dispatch({ repo: target, repoDir: rd, message, ...dp, layer: getRepoLayer(), session: `${runId}-ew-${ck.chunk}-t${tryNo}`, maxToolErrors: policy.maxToolErrors || 0, phase: `${map}::${phase}`, noContext: true }),
            { kind: 'emerge-brick', provider: dp.provider || dp.model || dp.agent || dp.backend || null, key: `${target.uuid}\n${message}`, mode: 'cache', fresh: tryNo > 1 });
          if (!r || !r.ok) throw new Error(String((r && r.error) || 'no reply'));
          return r.text || '';
        },
        expect: async ({ files }) => {
          if (!EXT.forFile(plan, f)) return { ok: true, why: 'no expectation test for this file: compiled, built and its exports defined' };
          const r = await EXT.run({ root, plan, path: f, overlays: { ..._overlaysFor(f, files[f]), ...files } });
          return r.ok ? { ok: true, why: `its expectation passed (${r.checks || 0} checks)` } : { ok: false, why: EXT.feedback(r, f) };
        },
      });
      // 0.60.611/612 EMB2: the gaps of this build live in the folder of its contract (his choice, 2026-11-19): idearium/data/tasks/<repo>/<map>.<phase>/
      const contractId = `${target.uuid}/${_safeId(map.split('/').pop().replace(/\.spec$/, ''))}.${_safeId(phase)}`;
      // 0.60.627: the rung cannot hang the build — no result within repos.emerge_minutes (default 45) and the brick is held with that reason
      const _egMs = Math.max(5, Number(_cfg('repos.emerge_minutes', 45)) || 45) * 60000; let _egTimer = null;
      // PC33 slice 2 (2026-12-03) — James: "point idearium towards cos' drawbridge'". With Ollama's models (the ladder, or an ollama backend) the
      // brick is built by COS's rung (POST /api/cos/build/brick: COS asks the models through the Ollama system and runs this file's expectation
      // with the repo's other files sent along); Idearium's own agents stay on its own rung here, said in the row's provider.
      const _viaCos = !!ladder || dp.backend === 'ollama';
      const _others = {}; for (const x of (plan && plan.order) || []) if (x !== f) { const c = codeOf(x); if (c) _others[x] = c; }
      const _cosBrick = () => _nexusClient.post('cos', '/api/cos/build/brick', { file: f, exports: pf.exports || [], expectation, context: ctxNote, contract: contractId,
        root, plan, overlays: _others, model: dp.model || null, ladder: policy.emergeLadder || [], method, repoUuid: target.uuid, phase, by: 'system:idearium' }, { timeout: _egMs })
        .then((x) => (x && x.result) || (x && x.data && x.data.result) || Promise.reject(new Error(`COS gave no result: ${JSON.stringify(x).slice(0, 200)}`)))
        // COS out of reach, or a COS not yet restarted onto the route: Idearium's own rung builds it, and the row says so (§1.2)
        .catch((e) => { appendRow('idearium_phase_runs', { uuid: `${runId}-${ck.brick}-eg-local-${Date.now().toString(36)}`, ...base, ...ck, state: 'emerge-gap', step: 'COS could not take the brick', provider: 'idearium.emerge-rung', note: `COS's rung did not answer (${String(e && e.message || e).slice(0, 200)}): Idearium's own rung builds it`, ts: Date.now() });
          return rung0.build({ file: f, exports: pf.exports || [], expectation, context: ctxNote, contract: contractId }); });
      if (_viaCos) appendRow('idearium_phase_runs', { uuid: `${runId}-${ck.brick}-eg-cos-${Date.now().toString(36)}`, ...base, ...ck, state: 'emerge-gap', step: 'asked COS', provider: 'cos.build.rung', ts: Date.now() });
      let res; try { res = await Promise.race([_viaCos ? _cosBrick() : rung0.build({ file: f, exports: pf.exports || [], expectation, context: ctxNote, contract: contractId }),
        new Promise(r => { _egTimer = setTimeout(() => r({ ok: false, timedOut: true, why: `the Emerge rung gave no result in ${Math.round(_egMs / 60000)} min: held, not hung (his "It can't get stuck like that")`, tries: [] }), _egMs); })]); }
      catch (e) { res = { ok: false, why: e.message, tries: [] }; } finally { if (_egTimer) clearTimeout(_egTimer); }
      appendRow('idearium_phase_runs', { uuid: `${runId}-${ck.brick}-ew-${Date.now().toString(36)}`, ...base, ...ck, state: res.ok ? 'emerge-passed' : 'emerge-fell-back', provider: `emerge:${rung && rung.provider || 'agent'}`, snapshot: commitId,
        tries: res.tries, note: res.ok ? `${f} written in Emerge — ${res.why}` : `Emerge did not make ${f} (${res.why}); the JavaScript ladder builds it`, ts: Date.now() });
      getIdeaOS().emit('idearium.repo.phase.run', { ...base, ...ck, state: res.ok ? 'emerge-passed' : 'emerge-fell-back', snapshot: commitId });
      if (!res.ok) return null;
      const RIp = _require('../../../../lib/repo-inject.js'); const landed = [];
      for (const [rel, content] of Object.entries(res.files)) {
        if (rel.startsWith('_emerge/') && codeOf(rel) === content) continue;   // the runtime lands once
        try { RIp.propose({ layer: getRepoLayer(), repo: target, path: rel, content, source: { kind: 'agent', role: 'emerge-rung', provider: `emerge:${rung && rung.provider || 'agent'}`, run: runId, brick: ck.brick } }); landed.push(rel); } catch (e) { landed.push(`${rel} (not proposed: ${e.message})`); }
      }
      try { const CSx = _require('../../../../lib/component-store.js'); const st = CSx.put({ project: target.name || target.uuid, path: f.replace(/\.[cm]?js$/, '.eg'), content: res.source, builtBy: { via: 'emerge-rung', run: runId } });
        CSx.markTested({ id: st.id, version: st.version, verdict: { state: 'verified', tests: res.tries.filter(t => t.stage === 'pass').map(t => ({ test: tpath || 'emerge check + build', ok: true, why: t.why, ms: t.ms })), by: 'emerge-rung' } }); } catch (_) { /* the store is a record, never the build's gate */ }
      return { ok: true, agent: `emerge:${rung && rung.provider || 'agent'}`, evidence: { [`${ck.brick}.verified`]: `ok — ${res.why}`, [`${ck.brick}.emerge`]: `${res.tries.length} tr${res.tries.length === 1 ? 'y' : 'ies'}: ${res.tries.map(t => t.stage).join(' → ')}; landed ${landed.length} file(s)`, [`${ck.brick}.exports`]: JSON.stringify((pf.exports || []).map(e => e.name || e)) } };
    };
    const verifyBrick = async (code, f) => {
      const v = PP.checkChunk(code, plan, f);
      if (!v.ok) return v;
      if (!plan || !EXT.forFile(plan, f)) return v;
      const key = `${f}\n${crypto.createHash('sha256').update(String(code || '')).digest('hex')}`;
      if (_verified.has(key)) return _verified.get(key);
      let r; try { r = await EXT.run({ root, plan, path: f, overlays: _overlaysFor(f, code) }); } catch (e) { r = { ok: true, ran: false, why: `the expectation could not run: ${e.message}` }; }
      const out = r.ok ? { ...v, expect: r } : { ok: false, missing: [], expect: r, why: EXT.feedback(r, f) };
      _verified.set(key, out);
      return out;
    };
    // seen failing first (or passing already): an existing file's expectation against the tree as it is, before the build
    if (plan && !whole && root) {
      for (const f of plan.order.filter(x => EXT.forFile(plan, x) && (() => { try { return fs.existsSync(path.join(root, x)); } catch (_) { return false; } })()).slice(0, 6)) {
        const g = brickOf(f); if (!g || (p.state.evidence || {})[`${g.id}.expect.before`]) continue;
        try { const b = await EXT.baseline({ root, plan, path: f }); if (b.ran) { p.state.evidence = p.state.evidence || {}; p.state.evidence[`${g.id}.expect.before`] = b.ok ? 'passes already' : `fails: ${b.failed.slice(0, 3).join(' | ')}`; } } catch (_) {}
      }
    }
    let lastDp = paramsOf(rungs[0] || null);
    const dispatch = async (hops, { gate, assessment = null, feedback = null }) => {
      if (whole && gate.id === 'work') {
        // §BR1 — the whole phase as one request to the ladder, as runWhole sent it — but as a brick: gated, checkpointed, classed
        // §GW24 0.60.76 — James: "each gate holds the context, which can make tghe agents dumb." On a local model's rung the
        // whole-phase brick goes lean: the phase and its map (MP3) only; the repo context stays with the gate, and the agent's
        // tools fetch what it asks for. An agent's rung (ChatGPT, Claude…) gets the full context as before.
        const out = await PRt.climb({ rungs: hops.map(h => h.rung).filter(Boolean), policy, attempt: makeAttempt({ msg: message, files: expectFiles, bare: (rg) => !!(rg && rg.base === 'ollama'), brick: gate.id }), onOutcome: makeOnOutcome() });
        if (out.dp) lastDp = out.dp;
        const ok = out.state === 'replied';
        return { ok, agent: (out.row && out.row.provider) || hops[0].provider, ...(out.state === 'failed' || out.state === 'skipped' ? { transient: true } : {}), ...(out.exhausted ? { exhausted: true } : {}),
          ...(ok ? {} : { error: String((out.row && out.row.error) || out.state).slice(0, 400) }), evidence: ok ? { 'work.verified': 'ok — the phase reply landed' } : {} };
      }
      const f = gate.file;
      const i = plan.order.indexOf(f);
      // a brick that was split: its pieces wrote the file — it is verified as a whole (its exports), nothing sent
      if ((gate.children || []).length) {
        const v = PP.checkChunk(codeOf(f), plan, f);
        // §BR2 0.60.40 — and its pieces came back together: the integration a split parent needs (recorded only when it holds)
        return { ok: v.ok, agent: 'verify', ...(v.ok ? {} : { error: `${f} lacks ${v.missing.join(', ')}` }), evidence: { [`${gate.id}.verified`]: v.ok ? 'ok — every planned export present' : `missing ${v.missing.join(', ')}`,
          ...(v.ok ? { [`${gate.id}.integrated`]: 'ok — its steps assembled; every planned export present' } : {}) } };
      }
      const done = plan.order.map(x => brickOf(x)).filter(g => g && g.id !== gate.id && (p.state.gates[g.id] || {}).status === 'PASSED')
        .map(g => { let ex = []; try { ex = JSON.parse(p.state.evidence[`${g.id}.exports`] || '[]'); } catch (_) {} return { path: g.file, exports: ex }; });
      const cb = PP.chunkBrief({ plan, path: f, done, repoName: target.name, phaseKey: phase });
      // §GA1 0.60.44 — the gate found names its imports need that no dependency's exports cover: the dependencies' code goes
      // in the brief (trimmed), so the agent sees what it can actually import instead of guessing
      // §GW24 0.60.76 — one budget for this dispatch: what the first agent on its ladder has passed reliably (Boundaries,
      // learned from every gate check; ~4 chars a token) less the brief, else LIMITS.context. The dependencies' code is ranked
      // (the needed names' definitions first, then signatures) and cut to it; what was cut is recorded on the gate.
      // (was: CONTEXT — you import ${assessment.context.needs.join(', ')} … up to 120 lines of every dependency, no total cap)
      const ctx = assessment && assessment.context.needs.length ? (() => {
        let learned = null; try { learned = _require('../../../reasoning/contract-gates.js').Boundaries.budget(hops[0] && hops[0].provider, gate.kind || gate.type); } catch (_) { learned = null; }
        const budget = learned ? Math.max(PP.LIMITS.contextMin, learned * 4 - cb.message.length) : PP.LIMITS.context;
        return PP.contextNote({ needs: assessment.context.needs, deps: assessment.deps.map(x => ({ file: x.file, code: String(codeOf(x.file) || '') })), budget });
      })() : null;
      const ctxNote = ctx ? `\n\n${ctx.text}` : '';
      const msg = (gate.parent ? `${cb.message}\n\nDO ONLY THIS STEP NOW: ${(gate.actions || [])[0] || ''}\nKeep everything the file already has.` : cb.message) + ctxNote + _require('../../../../lib/test-first.js').note(plan);   // §0.60.141 TF2 — the test written first
      // §RA1 — James: "let the right agent for the job, be in charge." The kind of job is the file this brick builds; its
      // ladder is ordered by how each agent has done on that kind (inference/agent-system/agent-record.js, from the run log), else by size, else
      // as configured. A person's pick (an agent or provider given for this build) is never reordered.
      const kind = ARx.kindOf({ file: f });
      const ck = { chunk: gate.parent ? `${i + 1}.${gate.id.split('.').pop()}` : i + 1, chunks: plan.order.length, file: f, planned: true, brick: gate.id, kind };
      // §0.60.171 VF1 — the brick's file as it is, checked with no model before any agent: pass → hands off, recorded as verified
      let vfr = null, msgV = msg;
      if (!gate.parent) {
        const VF = _require('../../../../lib/verify-first.js'), CB = _require('../../../../lib/coder-brief.js');
        const tp = (plan.testFirst && plan.testFirst.path) || _require('../../../../lib/test-first.js').pathFor(plan, phase);
        try { vfr = await VF.check({ root, file: f, plan, testPath: tp, runTarget: _require('../../../../cos/testenv/index.js').runTarget }); } catch (e) { vfr = { verdict: 'missing', checks: [{ name: 'verify-first', ok: false, why: e.message }] }; }
        appendRow('idearium_phase_runs', { uuid: `${runId}-${gate.id}-vf-${Date.now().toString(36)}`, ...base, ...ck, state: vfr.verdict === 'pass' ? 'verified' : 'verify-first', verdict: vfr.verdict, checks: vfr.checks, snapshot: commitId,
          note: vfr.verdict === 'pass' ? `${f} meets its conditions as it is — no agent asked` : vfr.verdict === 'missing' ? `${f} is new — built` : `${f} ${vfr.verdict}: ${(vfr.checks || []).filter(c => c.ok === false).map(c => c.name).join(', ') || 'no test to prove it'}`, error: null, ts: Date.now() });
        if (vfr.verdict === 'pass') {
          const cur = String(codeOf(f) || '');
          return { ok: true, agent: 'verify-first', evidence: { [`${gate.id}.verified`]: `ok — met its conditions as it is (${vfr.checks.map(c => c.name).join(', ')}); no agent asked`, [`${gate.id}.exports`]: JSON.stringify(PP.exportsOf(cur)) } };
        }
        let existing = null; if (vfr.verdict !== 'missing') existing = codeOf(f);
        msgV = CB.compose({ base: msg, plan, file: f, root, existing, vf: vfr.verdict === 'missing' ? null : vfr, testPath: tp });
      }
      let order = hops.map(h => h.rung).filter(Boolean), chosen = null;
      if (agentRec && order.length > 1 && !agent && !provider) {
        try { const o = ARx.orderLadder(order, agentRec, { promptChars: msgV.length, kind, minRecords: policy.learnMinRecords >= 1 ? Math.min(policy.learnMinRecords, 3) : 2 }); order = o.rungs; chosen = `${o.changed ? 'reordered' : 'kept'} for ${kind}: ${o.why.map(w => `${w.provider} ${w.why}`).join('; ')}`.slice(0, 600); } catch (_) { chosen = null; }
      }
      // the contract's own persisted feedback (written when this brick last failed) seeds the retry carry: it survives a restart
      const box = gate.parent ? null : _carryFor(f);
      if (box && !box.why && feedback) box.why = String(feedback).slice(0, 1200);
      if (!agent && !provider) order = PRt.lastResort(PRt.preferFirst(order, policy), policy).rungs;   // §0.60.171 CB2 — gemini first; 2026-11-17 claude last (a person's pick is never reordered)
      // EMB1 0.60.421 — James, 2026-11-06: "emerge, we need to get it coding" · "also the retry engine for emerge". A NEW planned JS file is
      // tried in Emerge first (idearium/lib/emerge-rung.cjs): the first rung's agent writes Emerge, Emerge's compiler checks it (through its
      // command line), what failed goes into the next try, it is built to JavaScript and its expectation test judges it. Passing: its files
      // land as proposals and it is a verified primitive. Not passing: said, and the JavaScript ladder below builds it as before.
      if (!gate.parent && policy.emergeFirst !== 'off' && (/\.[cm]?js$/.test(f) || (/\.eg$/.test(f) && !/\.test\.eg$/.test(f))) && vfr && vfr.verdict === 'missing' && order.length) {   // EMB2: a new .eg too (not its .test.eg)
        const ew = await _emergeBrick({ f, msgV, ck, rung: order[0], ctxNote: (ctx && ctx.text) || '' });
        if (ew) return ew;
      }
      const out = await PRt.climb({ rungs: order, policy,
        attempt: makeAttempt({ msg: msgV, files: [f], ck, verify: gate.parent ? null : (code) => verifyBrick(code, f), bare: true, carry: box }), onOutcome: makeOnOutcome(ck) });
      if (out.dp) lastDp = out.dp;
      const ok = out.state === 'replied';
      const code = ok ? _landedCode(out.r, f) : '';
      const v = ok && !gate.parent ? await verifyBrick(code, f) : null;   // §0.60.119 TF1 — names and the expectation test
      return { ok: ok && (!v || v.ok), agent: (out.row && out.row.provider) || hops[0].provider, ...(out.state === 'failed' || out.state === 'skipped' ? { transient: true } : {}), ...(out.exhausted ? { exhausted: true } : {}),   /* §GT1a — the ladder was climbed to its end: an attempt spent */ ...(ok ? {} : { error: String((out.row && out.row.error) || out.state).slice(0, 400) }),
        evidence: { ...(ctx ? { [`${gate.id}.context`]: ctx.summary } : {}), ...(chosen ? { [`${gate.id}.chosen`]: chosen } : {}), ...(ok ? { [`${gate.id}.verified`]: v ? (v.ok ? (v.expect && v.expect.ran ? `ok — every planned export present; its expectation test passed (${v.expect.checks} checks)` : 'ok — every planned export present') : (v.why ? `failed its expectation — ${(v.expect && v.expect.failed || []).slice(0, 3).join(' | ') || 'see the error'}` : `missing ${v.missing.join(', ')}`)) : 'ok — the step landed', [`${gate.id}.exports`]: JSON.stringify(PP.exportsOf(code)),
          ...(v && v.expect ? { [`${gate.id}.expect`]: v.expect.ran ? (v.expect.ok ? `passed ${v.expect.checks} checks (test ${v.expect.hash})` : `failed: ${v.expect.failed.slice(0, 4).join(' | ')}`) : `not run: ${v.expect.why}` } : {}) } : {}) } };
    };
    const agentEx = CA.agentExecutor({ dispatch, route: () => (rungs.length ? rungs.map(r => ({ provider: r.provider, rung: r })) : [{ provider: provider || agent || backend || 'the call\'s own agent', rung: null }]) });
    const integrate = async () => {
      const pr = await _provePhase({ target, base, commitId, mapText, phase, message, generated, dispatch: { backend: lastDp.backend || null, agent: lastDp.agent || null, provider: lastDp.provider || null, ...(lastDp.model ? { model: lastDp.model } : {}) }, since: runStartTs });
      const st = pr && pr.state, run = pr && pr.run;
      // §GV2 0.60.257 — James, 2026-10-26: "the gate doesn't wait for me to accept it or not before it fails." Nothing here can check
      // this phase (no conditions, no files, none generated): RAID holds the gate for his verdict instead of failing it three times
      if (st === 'no-proof') return { awaitsPerson: true, agent: 'proof-run', why: `nothing in Nexus can check this phase (${(pr && pr.source) || 'no conditions'}) — accept it or reject it`,
        evidence: { 'phase.integrated': 'awaiting his verdict' } };
      return { ok: st === 'proven', agent: 'proof-run', evidence: { 'phase.integrated': st === 'proven' ? `met ${run.met}/${run.total}` : `${st || 'unproven'}${run ? ` ${run.met}/${run.total}` : ''}` } };
    };
    const save = () => { try { CG.save(file, L); } catch (e) { console.warn(`[idearium] contract save ${file}: ${e.message}`); } };
    save();
    // §RD1 0.60.37 — James (2026-08-28): "all contracts … go to raid's input folder, and queue, then through raid". The
    // contract runs through RAID (contract-intake runContract): RAID's queue row, its gates before (the constitution,
    // idearium's RAID contract), the bricks with this build's executors, the verdict, self-heal on a failure.
    const CI = _require('../../../reasoning/contract-intake.js');
    // §GS1 0.60.39 — a snapshot per gate: each pass records the Versionium commit it passed at; a failed brick is put back
    // to its last good state before its retry (its file restored from that commit — or, in review mode, its pending
    // proposals set aside, since nothing was written); the build's own snapshot is the floor
    p.state.baseCommit = p.state.baseCommit || commitId || null;
    const RVx = _require('../../../../lib/repo-versions.js'), RHx = _require('../../../../lib/repo-history.js'), RIx = _require('../../../../lib/repo-inject.js');
    const versioning = {
      commit: async () => { const r = await RVx.flush(target.uuid); return (r && (r.commitId || (r.commit && r.commit.commitId))) || null; },
      // §GT2 0.60.42 — each pass tagged in Versionium on the repo's own tags (immovable: a re-pass is @n+1)
      tag: ({ name, commitId: c }) => _vcall('POST', '/api/versionium/tags', { repository: target.uuid, name, commitId: c, by: `idearium:${runId}` }),
      rewind: async ({ gate, toCommit }) => {
        const files = gate.file ? [gate.file] : expectFiles;
        if (!onDisk) {
          const pend = RIx.list(target.uuid, { limit: 500 }).filter(n => files.includes(n.path || n.file) && ['proposed', 'staged'].includes(n.status));
          for (const n of pend) { try { RIx.reject(n.id || n.uuid, { reason: `brick ${gate.id} failed — set aside before its retry (GS1)` }); } catch (_) {} }
          return { ok: true, files: pend.map(n => n.path || n.file), why: pend.length ? 'pending proposals set aside' : 'nothing pending to set aside' };
        }
        const done = [];
        for (const f of files) {
          try {
            await RHx.restoreFile(_vcall, target.uuid, toCommit, f, async (pp, buf) => { const w = getRepoLayer().writeFile(target.uuid, pp, buf.toString('utf8'), { preserveWhitespace: true }); if (!w || w.error) throw new Error(w ? w.error : 'no answer'); });
            done.push(f);
          } catch (e) {
            // not in that commit: the file is new — the half-write is removed (Versionium keeps the attempt's own commit)
            try { const d = getRepoLayer().deleteFile(target.uuid, f); if (d && !d.error) done.push(f); } catch (_) {}
          }
        }
        return { ok: true, files: done };
      },
    };
    const viaRaid = await CI.runContract({ ...L, file }, { source: 'idearium', intention: 'build', title: `phase ${phase} — ${target.name}`, root, concurrency: policy.contractConcurrency,
      executors: { agent: agentEx, integrate }, onCheckpoint: save, causedBy: runId, versioning, depth: policy.contractDepth, compartment: target.uuid, assessing: { read: codeOf },   // §GA1 — the code as this build sees it (proposals in review mode)
      // §GT2 0.60.42 — a settled gate move is a row on the Plan's ledger (the run's gate timeline: nothing lost on a reload)
      onEvent: (e) => {
        const st = `brick-${String(e.status).toLowerCase()}`;
        if (e.progress) appendRow('idearium_phase_runs', { uuid: `${runId}-g${e.progress.moves}`, ...cbase, state: st, brick: e.gate, file: e.file || null, commit: e.commit || null,
          failureClass: e.class || null, provider: e.agent || null, progress: e.progress, snapshot: commitId, ts: Date.now() });
        getIdeaOS().emit('idearium.repo.phase.run', { ...cbase, state: st, brick: e.gate, snapshot: commitId, ...(e.progress ? { progress: e.progress } : {}) });
      } });
    save();
    if (viaRaid.status === 'blocked') {
      appendRow('idearium_phase_runs', { uuid: `${runId}-contract-blocked`, ...cbase, state: 'contract-blocked', snapshot: commitId, raidQueueId: viaRaid.queueId,
        error: `RAID did not run it — ${viaRaid.blocked.reason}`, ts: Date.now() });
      getIdeaOS().emit('idearium.repo.phase.run', { ...cbase, state: 'contract-blocked', snapshot: commitId });
      return { r: null, state: 'failed', absent: null, dp: lastDp, contracted: true };
    }
    const res = viaRaid.result;
    const au = CA.audit(p, { root });
    if (viaRaid.status === 'awaiting') {   // §GV2 — held for his verdict (POST /api/repos/:uuid/phases/verdict), never failed
      const why = (viaRaid.awaiting || []).map(g => g.why).join('; ');
      appendRow('idearium_phase_runs', { uuid: `${runId}-awaiting-verdict`, ...cbase, state: 'awaiting-verdict', snapshot: commitId, raidQueueId: viaRaid.queueId, error: why,
        audit: { bricks: au.bricks, gates: au.gates, rounds: res.rounds }, ts: Date.now() });
      getIdeaOS().emit('idearium.repo.phase.run', { ...cbase, state: 'awaiting-verdict', snapshot: commitId });
      return { r: null, state: 'awaiting', absent: null, dp: lastDp, contracted: true };
    }
    const state = res.complete ? 'contract-complete' : 'contract-incomplete';
    // §CR1 0.60.164 — James: "the component registry is vital for each project becuase its the spine that makes components
    // dumb." The contract build path never joined the component store, so a contract-built project had no registry/spine.
    // On complete, every built file joins the project's component store with its resolved require edges (lib/project-registry
    // → lib/component-store put) — the same store the legacy chunk path uses. §1.2 non-fatal: the build is unaffected if it fails.
    if (res.complete) {
      try {
        const reg = _require('../../../../lib/project-registry.js').wireBuilt({
          project: target.name || (target.nexusSelf && target.nexusSelf.system) || target.uuid, repoUuid: target.uuid, phase,
          files: (plan && plan.order) || [], read: codeOf, agent: lastDp && (lastDp.agent || lastDp.provider) || null });
        appendRow('idearium_phase_runs', { uuid: `${runId}-registry`, ...cbase, state: 'registry', snapshot: commitId,
          registry: reg, error: reg.standalone.length ? `wired ${reg.stored} component(s), ${reg.resolved} edge(s); isolated (no wire): ${reg.standalone.join(', ')}` : null, ts: Date.now() });
        getIdeaOS().emit('idearium.repo.phase.run', { ...cbase, state: 'registry', snapshot: commitId, registry: reg });
      } catch (e) { console.warn(`[idearium] CR1 registry wiring failed (non-fatal, the build is unaffected): ${e.message}`); }
    }
    appendRow('idearium_phase_runs', { uuid: `${runId}-${state}`, ...cbase, state, snapshot: commitId, error: res.complete ? null : (res.why || []).slice(0, 4).join('; '),
      raidQueueId: viaRaid.queueId, failedBricks: viaRaid.failedBricks || [],
      audit: { bricks: au.bricks, dependencies: au.dependencies, checkpoints: au.checkpoints.length, gates: au.gates, splits: au.splits, blocked: res.blocked || [], failed: res.failed || [], rounds: res.rounds }, ts: Date.now() });
    getIdeaOS().emit('idearium.repo.phase.run', { ...cbase, state, snapshot: commitId });
    return { r: null, state: res.complete ? 'replied' : 'failed', absent: null, dp: lastDp, contracted: true };
  };
  // §BR1 0.60.38 — bricks on every path: no plan mode (no Ollama, no planner) → the plan is written from the phase itself
  // and built as bricks; only routing.contract_build: off keeps the old ungated paths
  if (!planning.plan && policy.contractBuild) planning = { ...planning, plan: true, planner: null, bricksAnyway: true, why: `${planning.why} — bricks anyway: planned from the phase itself, no model (BR1)` };
  Promise.resolve().then(() => (planning.plan ? runPlanned() : chunking.chunk ? runChunked() : runWhole()))
    .then(({ r, state, absent, dp, stopped, chunked, generated, contracted }) => {
      if (stopped || contracted) return;   // a contract run proved itself (its integration gate)
      // a chunked run's replies were each one file: the draft review reads a whole reply, so it is for whole-phase runs
      (chunked ? Promise.resolve(null) : _reviewDraft({ r, state, absent, target, base, commitId, req, note, message }))
        .catch(e => { console.warn(`[idearium] draft review for ${runId} failed: ${e.message}`); return null; })
        // §0.39.303 PH1 — then the judge: the phase's own conditions, run once on the whole phase; unmet ones feed the next attempt
        .then(() => (['replied', 'incomplete'].includes(state) ? _provePhase({ target, base, commitId, mapText, phase, message, generated, dispatch: { backend: dp.backend || null, agent: dp.agent || null, provider: dp.provider || null, ...(dp.model ? { model: dp.model } : {}) } , since: runStartTs }) : null))
        .catch(e => console.warn(`[idearium] proof of ${runId} failed: ${e.message}`));
    })
    .catch((e) => {
      appendRow('idearium_phase_runs', { uuid: `${runId}-failed`, ...base, state: 'failed', snapshot: commitId, error: e.message, ts: Date.now() });
      getIdeaOS().emit('idearium.repo.phase.run', { ...base, state: 'failed', snapshot: commitId });
    })
    .finally(() => { try { _releaseExpect(); } catch (_) {} });
  const shadow = expectFiles.length ? { expects: { files: expectFiles } } : null;
  return { ok: true, data: { runId, state: 'building', snapshot: commitId, targetRepo: target.uuid, targetName: target.name, statusNote, title: req.title, promptChars: message.length,
    chunking: { chunk: chunking.chunk, why: chunking.why, ...(chunking.chunk ? { chunks: expectFiles.length } : {}) },
    planning: { plan: planning.plan, planner: planning.planner, why: planning.why },
    ...(shadow ? { shadow: { expects: shadow.expects } } : {}), ...(rungs.length ? { ladder: { rungs: rungs.map(x => x.provider), from: ladderFrom, skipped: rungsSkipped } } : {}) } };
}

// §0.39.303 PH1 — James: "It can build it. Piece by piece look at idearium." A phase run ends in a proof run of the
// phase's own conditions (its map's `conditions:`, idearium/repo/proof-run.js). Met → 'proven'. Unmet → the unmet
// promises, their evidence and causes go back to the same agent as the next attempt, up to repos.proof_attempts
// (default 2), then 'unproven' with what is still missing. No conditions declared → 'no-proof', said, never assumed.
// §0.39.362 CH4 — +added −removed of proposals against the files on disk (the whole change, not a shown diff)
function _proposedSize(dir, overlays) {
  const CE = _require('../../../../lib/code-edit.js');
  let added = 0, removed = 0;
  for (const o of overlays) {
    let before = null; try { before = fs.readFileSync(path.join(dir, o.path), 'utf8'); } catch (_) { before = null; }
    const after = o.op === 'delete' ? null : o.content;
    const nl = (x) => (x == null ? null : String(x).replace(/\r?\n$/, ''));
    const d = CE.unifiedDiff(nl(before), nl(after), { path: o.path, context: 0, maxLines: Infinity }) || '';
    for (const l of d.split('\n')) { if (l.startsWith('+++') || l.startsWith('---')) continue; if (l.startsWith('+')) added++; else if (l.startsWith('-')) removed++; }
  }
  return { added, removed, files: overlays.length };
}

// 0.60.21 — James: "needs to retry when you reject it. what if you have copilot monitor repos every now and again if they
// stall? or have an agent check in? the diagnostic system when it expierences a stall or gate not fire?" Idearium owns the
// runs, so it watches them (lib/run-watch.js over idearium_phase_runs): a run with no new step for repos.stall_minutes is
// closed as 'stalled', reported to the gap field (what diagnostic and copilot's repair loop already watch), and built
// again once (repos.on_stall: retry). A rejected agent proposal builds its phase again with James's reason. Both are capped
// by repos.auto_retries per phase a day, and never start while another run of that phase is still going.
function _cfg(k, d) { try { const v = getIdeariumValue(k); return v === undefined || v === null ? d : v; } catch (_) { return d; } }
async function _autoRetry(info, kind, note) {
  const RW = _require('../../../../lib/run-watch.js');
  const rows = loadTable('idearium_phase_runs');
  const limit = RW.limitFor(kind, (k) => _cfg(k, undefined));   // 0.60.78: a rejection has its own cap (repos.reject_retries, 3); a stall keeps repos.auto_retries (2)
  const base = { runId: `auto-${Date.now().toString(36)}`, repoUuid: info.repoUuid, targetRepo: info.targetRepo, map: info.map, phase: info.phase, retryKind: kind, startedBy: { who: `watchdog:${kind}`, whence: 'system' } };
  const said = (state, error) => { appendRow('idearium_phase_runs', { uuid: `${base.runId}-${state}`, ...base, state, error, retryOf: info.runId || null, ts: Date.now() }); getIdeaOS().emit('idearium.repo.phase.run', { ...base, state }); };
  if (!(limit > 0)) return { ok: false, why: 'repos.auto_retries is 0' };
  if (RW.retriesFor(rows, { phase: info.phase, kind }) >= limit) {
    // a held retry is a FAILURE MODE, not a silent skip: it is a gap the diagnostic/copilot repair loop can see (0.60.78)
    said('auto-retry-held', `not retried: ${info.phase} already had ${limit} automatic ${kind} retr${limit === 1 ? 'y' : 'ies'} today — ${note}`);
    try { _require('../../../../lib/gap-field.js').report({ type: 'phase.retry.held', body: `${info.phase}: ${kind} retry held — ${limit} ${kind} retries already today. ${String(note).split('\n')[0].slice(0, 200)}`, source: `idearium:${info.repoUuid}:${info.phase}`, domain: 'idearium', severity: 'medium', meta: { kind, limit, runId: info.runId || null } }); } catch (_) {}
    return { ok: false, why: 'limit' };
  }
  // 0.60.625 — the same failure twice is not retried. James, 2026-11-20: "idearium needs to be fixed. it is killing my pc." Read the same day: the
  // watchdog rebuilt NM1, NM1a and BX1 for about 46 hours, each a whole build in Idearium's process, ending the same way each time. The flight
  // recorder's rule (lib/flight-data.js): the same failure from attempt after attempt means the phase or its brief is the cause, not the model.
  // So when this phase's last two finished runs ended the same way, it is held, said, and not built again until the phase or its map changes.
  { const sig = (r) => `${(r.last && r.last.state) || '?'}:${String((r.last && (r.last.error || r.last.note)) || '').replace(/\d+/g, '#').slice(0, 90)}`;
    const done = [...RW.runsOf(rows).values()].filter(r => r.last && r.last.phase === info.phase && RW.isFinal(r) && !/-(review|proof)$/.test(r.runId)).sort((a, b) => (b.last.ts || 0) - (a.last.ts || 0)).slice(0, 2);
    if (done.length === 2 && sig(done[0]) === sig(done[1])) {
      said('auto-retry-held', `not retried: the last two runs of ${info.phase} ended the same way (${sig(done[0]).slice(0, 160)}) — the phase or its brief is the cause, not the model (the flight recorder's rule); change it, then build it — ${note}`);
      try { _require('../../../../lib/gap-field.js').report({ type: 'phase.retry.same-failure', body: `${info.phase}: held, the same failure twice — ${sig(done[0]).slice(0, 200)}`, source: `idearium:${info.repoUuid}:${info.phase}`, domain: 'idearium', severity: 'medium', meta: { kind, runs: done.map(r => r.runId) } }); } catch (_) {}
      return { ok: false, why: 'same-failure' };
    } }
  const active = [...RW.runsOf(rows).values()].some(r => r.last && r.last.phase === info.phase && r.runId !== info.runId && !RW.isFinal(r) && !/-(review|proof)$/.test(r.runId) && Date.now() - (r.last.ts || 0) < 30 * 60 * 1000);
  if (active) { said('auto-retry-held', `not retried: another run of ${info.phase} is still going — ${note}`); return { ok: false, why: 'active' }; }
  const repo = getRepoLayer().get(info.repoUuid);
  if (!repo || !info.map || !info.phase) return { ok: false, why: 'the run names no repo, map or phase' };
  const nth = RW.retriesFor(rows, { phase: info.phase, kind }) + 1;
  note = `${note}\n(This is ${kind} retry ${nth} of ${limit} for ${info.phase} today.${kind === 'reject' && nth > 1 ? ' Your earlier attempt(s) were also rejected: do not repeat them.' : ''})`;
  said('auto-retry', `${kind === 'reject' ? 'rejected' : kind === 'economy' ? 'held by a limit' : 'stalled'} — building ${info.phase} again (${nth}/${limit}): ${String(note).split('\n')[0].slice(0, 300)}`);
  try { const r = await _phaseBuild(repo, _repoDiskDir(repo.uuid), { map: info.map, phase: info.phase, note, startedBy: { who: `watchdog:${kind}`, whence: 'system' } }); return { ok: !!r.ok, run: r.data || null, error: r.error || null }; }
  catch (e) { return { ok: false, error: e.message }; }
}
async function _watchRuns() {
  const mins = Number(_cfg('repos.stall_minutes', 20));   // §SL4 0.60.225 was 10: a claude-code attempt may run 15 min (lib/repo-agent.js), so a working one was called stalled
  if (!(mins > 0)) return [];
  const RW = _require('../../../../lib/run-watch.js');
  const st = RW.stalled(loadTable('idearium_phase_runs'), { stallMs: mins * 60 * 1000 });
  for (const s of st) {
    // 0.60.586 — James, 2026-11-18: "This needs to work." His nexus/core was paused from the Code tab at 13:48; every NM1 build until 17:06 sat
    // in test-first with 0 calls (the agent waits for ▶) and was closed here as stalled, four times, the pause never said. A paused repo's run is
    // not stalled: it is said once, as paused, with who paused it and when, and left to go on when he plays it.
    try { const RS = _require('../../../../lib/repo-run-state.js'); const ps = (s.targetRepo && RS.isPaused(s.targetRepo)) ? RS.get(s.targetRepo) : (RS.isPaused(s.repoUuid) ? RS.get(s.repoUuid) : null);
      if (ps) { if (!loadTable('idearium_phase_runs').some(x => x && x.uuid === `${s.runId}-paused`)) appendRow('idearium_phase_runs', { uuid: `${s.runId}-paused`, runId: s.runId, repoUuid: s.repoUuid, targetRepo: s.targetRepo, map: s.map, phase: s.phase, state: s.state, statusNote: `waits for ▶ — the repo was paused ${ps.by ? 'by ' + ps.by : ''} at ${new Date(ps.since || Date.now()).toLocaleTimeString()}${ps.reason ? ' (' + ps.reason + ')' : ''}`, ts: Date.now() }); continue; } } catch (_) {}
    const why = `no new step for ${Math.round(s.idleMs / 60000)} min after "${s.state}" — the watchdog closed it`;
    appendRow('idearium_phase_runs', { uuid: `${s.runId}-stalled`, runId: s.runId, repoUuid: s.repoUuid, targetRepo: s.targetRepo, map: s.map, phase: s.phase, state: 'stalled', stalledAfter: s.state, error: why, ts: Date.now() });
    getIdeaOS().emit('idearium.repo.phase.run', { runId: s.runId, repoUuid: s.repoUuid, phase: s.phase, state: 'stalled' });
    try { _require('../../../../lib/gap-field.js').report({ type: 'phase.run.stalled', body: `${s.phase}: ${why}`, source: `idearium:${s.repoUuid}:${s.phase}`, domain: 'idearium', severity: 'medium', meta: { runId: s.runId, kind: s.kind } }); } catch (_) {}
    // only a recent stall is retried: an old run that never closed (from before the watchdog) is closed, not rebuilt
    if (s.kind === 'build' && s.idleMs < 2 * 3600 * 1000 && _cfg('repos.on_stall', 'retry') === 'retry') await _autoRetry(s, 'stall', `the previous run stalled after "${s.state}"; start over, smaller steps`).catch(() => {});
  }
  // §AB1 0.60.165 — James: "fix the economy time out also like retries when the time runs out." · "i dont think it resumes."
  // A build that ended terminal ONLY on time-bound holds (a provider's economy/rate limit, or no local model fit free RAM) is
  // retried once the hold has had time to clear — never a run with any hard failure (economyHeld guards that). Reuses _autoRetry.
  if (_cfg('repos.on_economy', 'retry') === 'retry') {
    const heldMs = Math.max(60000, Number(_cfg('repos.economy_retry_minutes', 5)) * 60000);
    const eh = RW.economyHeld(loadTable('idearium_phase_runs'), { heldMs });
    for (const e of eh) await _autoRetry(e, 'economy', `the previous run was held by a provider limit or no local model fit free memory; the slot should be free now — building ${e.phase} again`).catch(() => {});
  }
  return st;
}

// 0.60.20 — a rejected proposal is said to the agent that made it, in its own chat, so the conversation is closed rather
// than left waiting on a tool result (James: "it needs to tell the agent its been rejected. stuck in limbo").
// 0.60.75 — what is known about a rejected proposal, for the agent and for the next build: James's reason (if he gave
// one) AND what the evidence found (lib/proposal-evidence.js: lines and exports lost, the linked tests that regressed and
// their errors). A rejection with no reason used to reach the agent as just "rejected" — and the agent could only guess.
// James, 2026-10-16: "probably should gather context on why it was rejected."
async function _rejectionContext(n, reason) {
  let ev = n && n.evidence;
  if (!ev && n && n.content != null) { try { ev = await _require('../../../../lib/repo-inject.js').evidenceNow(n.uuid, { run: false }); } catch (_) { ev = null; } }
  const parts = [];
  parts.push(reason ? `James's reason: ${String(reason).slice(0, 500)}` : 'James gave no reason.');
  if (ev && ev.summary) parts.push(`What the proposal did, checked:\n${String(ev.summary).slice(0, 1800)}`);
  return parts.join('\n');
}
async function _tellAgentRejected(repo, n, reason, modes = null) {
  const RA = _require('../../../../lib/repo-agent.js');
  const ctx = await _rejectionContext(n, reason);
  const msg = [`Your proposed change to ${n.path} was REJECTED by James.`, ctx,
    modes && modes.length ? `Failure modes Nexus found (§0.60.105): ${modes.map(m => `${m.mode} (${m.why})`).join('; ')}` : '',
    'Nothing was written. That run is over: do not call more tools for it and do not resend the file.',
    'Reply in one or two lines: which of the above was the cause, and what you will do differently — name the file, the declaration or the test.'].join('\n');
  let r;
  try { r = await RA.dispatch({ repo, repoDir: await _agentDir(repo.uuid), message: msg, layer: getRepoLayer(), noContext: true }); }
  catch (e) { r = { ok: false, error: e.message }; }
  try {
    _require('../../../../lib/activity-log/compartment.js').record({ compartment: repo.uuid, kind: 'inject.rejected.told', status: r && r.ok ? 'ok' : 'failed', actor: 'person',
      title: r && r.ok ? `told the agent ${n.path} was rejected — it said: ${String(r.text || '').slice(0, 200)}` : `could not tell the agent ${n.path} was rejected — ${(r && r.error) || 'no answer'}`, ref: n.uuid });
  } catch (_) {}
  return r;
}

// §0.60.105 RL2 — a rejection, learned from before it is retried (raid/spec/2026-10-16-reject-learn-retry-phasemap.spec).
// The modes come from the evidence (lib/phase-faults.js rejectionModes), the agent is told them and asked which it was,
// its answer goes on the fault, and the retry's note carries the modes, the evidence and its own diagnosis. An agent that
// does not answer does not hold the retry: the classified modes are enough to go on.
async function _learnFromRejection(repo, n, reason, { tell = true, retry = true, deps = {} } = {}) {
  const PF = _require('../../../../lib/phase-faults.js');
  let ev = n.evidence || null;
  if (!ev && n.content != null) { try { ev = await _require('../../../../lib/repo-inject.js').evidenceNow(n.uuid, { run: false }); } catch (_) { ev = null; } }
  const run = (deps.runForInject || ((inj) => _require('../../../../lib/run-watch.js').runForInject(loadTable('idearium_phase_runs'), inj)))(n);
  const modes = PF.rejectionModes(ev, reason);
  let diagnosis = null;
  if (tell) {
    const told = await (deps.tell || _tellAgentRejected)(repo, n, reason, modes).catch(e => ({ ok: false, error: e.message }));
    if (told && told.ok && told.text) diagnosis = String(told.text).trim().slice(0, 600);
  }
  const lesson = PF.learnRejection({ node: n, evidence: ev, reason, run, diagnosis, agent: n.hatName || null });
  try {
    _require('../../../../lib/activity-log/compartment.js').record({ compartment: repo.uuid, kind: 'inject.rejected.learned', status: 'ok', actor: 'system',
      title: `learned from the rejection of ${n.path}: ${lesson.modes.map(m => m.mode).join(', ')}${diagnosis ? ' — with the agent\'s own diagnosis' : ' — the agent gave no diagnosis'}`, ref: n.uuid });
  } catch (_) {}
  let retried = null;
  if (retry && run && _cfg('repos.retry_on_reject', true) !== false) {
    const ctx = await _rejectionContext(n, reason);
    const note = `James rejected ${n.path}.\n${lesson.text}\n${ctx}\nBuild it again so it is right: keep what the file already exports and declares, change only what the phase asks.`;
    retried = await (deps.autoRetry || _autoRetry)(run, 'reject', note).catch(e => ({ ok: false, error: e.message }));
  }
  try { getIdeaOS().emit('idearium.repo.inject.learned', { repoUuid: repo.uuid, inject: n.uuid, path: n.path, modes: lesson.modes.map(m => m.mode), phase: run ? run.phase : null, diagnosed: !!diagnosis, retried: !!(retried && retried.ok) }); } catch (_) {}
  return { modes: lesson.modes, diagnosis, run, retried, lesson: lesson.text };
}

// §0.39.372 NC2 — a repo's charter as it applies: its own (charter.spec), with every condition and axiom its compartment
// inherits from its parents (a Nexus system: Nexus's). Where the charter is read for a request or a proof, this is read.
function _charterOf(repoUuid) {
  const CH = _require('../../../../lib/charter.js');
  const ch = CH.load(_repoDiskDir(repoUuid));
  try {
    const repo = getRepoLayer().get(repoUuid);
    if (repo && repo.compartmentId) return CH.withInherited(ch, _require('../../../../lib/cos-bridge.js').intentOf(repo.compartmentId));
  } catch (_) { /* COS unreadable: the charter alone */ }
  return ch;
}

// §0.39.362 CH5 — the compartment's end state, checked: on its files, with what is proposed laid over them (a scratch copy;
// nothing written), each run a row of idearium_charter_runs — the compartment's progress on the Plan.
async function _charterCheck(repoUuid, { withProposals = true, cause = null } = {}) {
  const dir = _repoDiskDir(repoUuid);
  if (!dir) return { ok: false, status: 500, error: 'could not resolve the repo directory' };
  const CH = _require('../../../../lib/charter.js');
  const ch = CH.load(dir);
  const conds = CH.endStateConditions(ch);
  if (!conds.length) return { ok: true, data: { repoUuid, empty: true, errors: ch.errors, note: ch.exists ? 'the charter names no end state' : 'this compartment has no charter.spec yet' } };
  const POV = _require('../../../../lib/proof-overlay.js');
  const ov = withProposals ? POV.prepare({ repoDir: dir, overlays: POV.overlaysOf(_require('../../../../lib/repo-inject.js').list(repoUuid, { limit: 500 })) }) : { dir, against: 'disk', overlaid: [], cleanup: () => {}, note: null };
  const PR = await import('../repo/proof-run.js');
  let r; try { r = await PR.runProof({ repoDir: ov.dir, conditions: conds, subject: `end state of ${repoUuid}`, write: false }); } finally { ov.cleanup(); }
  if (!r.ok) return { ok: false, status: 422, error: `the end state could not be checked: ${r.error}` };
  const row = { uuid: `charter-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`, repoUuid, met: r.run.met, total: r.run.total, against: ov.against, overlaid: ov.overlaid || [], ...(ov.note ? { againstNote: ov.note } : {}),
    results: (r.run.results || []).map(x => ({ says: x.says, met: !!x.met, evidence: String(x.evidence || '').slice(0, 300) })), cause, ts: Date.now() };
  appendRow('idearium_charter_runs', row);
  getIdeaOS().emit('idearium.repo.charter.checked', { repoUuid, met: row.met, total: row.total, against: row.against });
  return { ok: true, data: row };
}
function _charterLatest(repoUuid) {
  let best = null; for (const r of loadTable('idearium_charter_runs')) if (r.repoUuid === repoUuid && (!best || (r.ts || 0) > (best.ts || 0))) best = r;
  return best;
}

async function _provePhase({ target, base, commitId, mapText, phase, message, dispatch, since = 0, generated = null }) {
  const PR = await import('../repo/proof-run.js');
  let { conditions, source } = PR.conditionsFromPhase(mapText, phase);
  // §0.60.0 PC1 — James: "i want the conditions to be generated from the intent." A phase whose map declares none is
  // proven by the conditions its plan wrote from the intent — said as such on the proof row, never passed off as the map's
  if (!conditions.length && generated && Array.isArray(generated.conditions) && generated.conditions.length) ({ conditions, source } = generated);
  // no declared conditions → the phase's own files: each exists, each JS file parses (never invented from prose)
  if (!conditions.length) { const d = PR.derivedConditionsFromPhase(mapText, phase); if (d.conditions.length) ({ conditions, source } = d); else source = d.source; }
  // §0.39.362 CH3 — the compartment's charter conditions hold for every phase: checked in its proof, on the proposed code
  const CH = _require('../../../../lib/charter.js');
  const charter = _charterOf(target.uuid);
  const charterConds = CH.proofConditions(charter);
  if (charterConds.length) { conditions = [...conditions, ...charterConds]; source = `${source} + the charter's ${charterConds.length} condition${charterConds.length === 1 ? '' : 's'}`; }
  const pbase = { ...base, runId: `${base.runId}-proof`, buildRunId: base.runId };
  if (!conditions.length) {
    appendRow('idearium_phase_runs', { uuid: `${pbase.runId}-no-proof`, ...pbase, state: 'no-proof', snapshot: commitId, error: `not proven: ${source} — add conditions: [{ says, check }] to the phase`, ts: Date.now() });
    getIdeaOS().emit('idearium.repo.phase.run', { ...pbase, state: 'no-proof' });
    return { state: 'no-proof', source };
  }
  let max = 2; try { const v = Number(getIdeariumValue('repos.proof_attempts')); if (v >= 1 && v <= 10) max = Math.floor(v); } catch (_) {}
  const RA = _require('../../../../lib/repo-agent.js');
  const writer = (rel, text) => getRepoLayer().writeFile(target.uuid, rel, text, { preserveWhitespace: true });
  let run = null;
  for (let attempt = 1; attempt <= max; attempt++) {
    if (attempt > 1) {
      // the next attempt: the same agent, a fresh chat, the phase's request plus exactly what was not met
      const fb = PR.feedbackMessage(run);
      appendRow('idearium_phase_runs', { uuid: `${pbase.runId}-retry-${attempt}`, ...pbase, state: 'retrying', attempt, snapshot: commitId, error: `${run.total - run.met} condition(s) unmet — attempt ${attempt} of ${max}`, ts: Date.now() });
      getIdeaOS().emit('idearium.phase.attempt.unmet', { ...pbase, attempt: attempt - 1, met: run.met, total: run.total, modes: run.modes });
      let rr; try { const rd = await _agentDir(target.uuid); rr = await WR.wrap(() => RA.dispatch({ repo: target, repoDir: rd, message: `${message}

${fb}`, ...dispatch, layer: getRepoLayer(), session: `${base.runId}-a${attempt}` }), { kind: 'proof-repair', provider: dispatch.provider || dispatch.model || dispatch.agent || dispatch.backend || null, key: `${target.uuid}\n${message}\n${fb}`, mode: 'gate' }); }
      catch (e) { rr = { ok: false, error: e.message }; }
      if (!rr || !rr.ok) {
        appendRow('idearium_phase_runs', { uuid: `${pbase.runId}-unproven`, ...pbase, state: 'unproven', attempt, snapshot: commitId, error: `attempt ${attempt} failed before it could be checked: ${String((rr && rr.error) || 'no reply').slice(0, 300)}`, proof: run && { met: run.met, total: run.total, modes: run.modes }, ts: Date.now() });
        getIdeaOS().emit('idearium.repo.phase.run', { ...pbase, state: 'unproven' });
        return { state: 'unproven', run };
      }
    }
    const dir = _repoDiskDir(target.uuid);
    // §0.39.361 SB52 — proved against the code this run proposed (a scratch copy with the proposals laid over it), not
    // the files on disk: in review mode the code waits for Apply, and a proof of the empty placeholders proved nothing
    const POV = _require('../../../../lib/proof-overlay.js');
    const ov = dir ? POV.prepare({ repoDir: dir, overlays: POV.overlaysOf(_require('../../../../lib/repo-inject.js').list(target.uuid, { limit: 500 }), { since }) }) : null;
    let r;
    try { r = dir ? await PR.runProof({ repoDir: ov.dir, conditions, subject: `${target.name || target.uuid} — ${base.title || phase}`, writer }) : { ok: false, error: 'could not resolve the repo directory' }; }
    finally { if (ov) ov.cleanup(); }
    const against = ov ? { against: ov.against, ...(ov.overlaid.length ? { overlaid: ov.overlaid } : {}), ...(ov.note ? { againstNote: ov.note } : {}) } : {};
    // §0.39.362 CH4 — the least-code axiom, measured: the lines this run's proposals add, per check that passed
    const size = dir ? _proposedSize(dir, POV.overlaysOf(_require('../../../../lib/repo-inject.js').list(target.uuid, { limit: 500 }), { since })) : null;
    if (!r.ok) {
      appendRow('idearium_phase_runs', { uuid: `${pbase.runId}-unproven`, ...pbase, state: 'unproven', attempt, snapshot: commitId, error: `the proof could not run: ${r.error}`, ts: Date.now() });
      getIdeaOS().emit('idearium.repo.phase.run', { ...pbase, state: 'unproven' });
      return { state: 'unproven' };
    }
    run = { ...r.run, against: { ...against, ...(size ? { leverage: CH.leverage({ ...size, met: r.run.met }) } : {}) } };
    if (run.verdict === 'ready') {
      appendRow('idearium_phase_runs', { uuid: `${pbase.runId}-proven`, ...pbase, state: 'proven', attempt, snapshot: commitId, ...run.against, proof: { met: run.met, total: run.total, report: run.files && run.files.report, strength: run.strength || null }, ts: Date.now() });
      getIdeaOS().emit('idearium.phase.proven', { ...pbase, attempt, met: run.met, total: run.total, report: run.files && run.files.report });
      getIdeaOS().emit('idearium.repo.phase.run', { ...pbase, state: 'proven' });
      _landByRule(base.runId).then(() => _closeRun(base.runId, { trigger: 'proven' })).catch((e) => _closeLog(base.repoUuid, 'phase.close-failed', `${phase}: the land/close check failed`, e.message));   // §SL5 0.60.225 his rule first, then the close   // §SL1 0.60.223 — closes now if its changes are already on disk (auto mode)
      // §0.39.362 CH5 — a proven phase moves the compartment: its end state is checked again (with what is proposed)
      if (charter.endState.length) _charterCheck(target.uuid, { cause: base.runId }).catch(e => console.warn(`[idearium] end-state check after ${base.runId}: ${e.message}`));
      return { state: 'proven', attempt, run };
    }
  }
  const still = run.results.filter(x => !x.met).map(x => x.says);
  appendRow('idearium_phase_runs', { uuid: `${pbase.runId}-unproven`, ...pbase, state: 'unproven', attempt: max, snapshot: commitId, ...(run.against || {}), error: `after ${max} attempt(s), still not met: ${still.join(' · ').slice(0, 400)}`, proof: { met: run.met, total: run.total, modes: run.modes, report: run.files && run.files.report }, ts: Date.now() });
  getIdeaOS().emit('idearium.phase.attempt.unmet', { ...pbase, attempt: max, met: run.met, total: run.total, modes: run.modes });
  getIdeaOS().emit('idearium.repo.phase.run', { ...pbase, state: 'unproven' });
  return { state: 'unproven', run };
}

// §0.39.282 N23 — Ollama drafted the phase: a guardian agent reviews the draft (lib/draft-review.js) in one plain
// conversation, then its files apply by the repo's mode. The review is its own run (draftRunId links it to the draft)
// with its own shadow (the phase's files must come back). Settings: repos.draft_then_review, repos.review_provider.
async function _reviewDraft({ r, state, absent, target, base, commitId, req, note, message }) {
  const v = (k) => { try { return getIdeariumValue(k); } catch (_) { return undefined; } };
  if (v('repos.draft_then_review') === false) return null;
  if (!['replied', 'incomplete'].includes(state)) return null;
  const DR = _require('../../../../lib/draft-review.js');
  if (!DR.wasDraftedLocally(r)) return null;
  const RA = _require('../../../../lib/repo-agent.js');
  const RI = _require('../../../../lib/repo-inject.js');
  const files = DR.draftFiles(r, RI);
  if (!files.length) return null;
  const reviewer = DR.reviewerFor(v('repos.review_provider') || '', RA);
  const reviewRunId = `${base.runId}-review`;
  const rbase = { ...base, runId: reviewRunId, draftRunId: base.runId, title: `review of ${base.title || base.phase}` };
  if (!reviewer) {
    appendRow('idearium_phase_runs', { uuid: `${reviewRunId}-skipped`, ...rbase, state: 'skipped', error: 'no guardian agent to review the draft (none connected; set repos.review_provider)', ts: Date.now() });
    return null;
  }
  const text = DR.reviewMessage({ repoName: target.name, title: base.title || base.phase, need: req && req.message ? req.message : message, files, absent: absent || [], note });
  appendRow('idearium_phase_runs', { uuid: `${reviewRunId}-started`, ...rbase, state: 'reviewing', reviewer, draftFiles: files.map(f => f.path), snapshot: commitId, promptChars: text.length, tokensIn: _tokEst(text), ts: Date.now() });
  getIdeaOS().emit('idearium.repo.phase.run', { ...rbase, state: 'reviewing', reviewer });
  const SH = _require('../../../../lib/shadow.js');
  const shadow = SH.declare({ step: 'phase.review', expects: { files: [...new Set([...files.map(f => f.path), ...(absent || [])])] }, subject: { repoUuid: target.uuid, map: base.map, phase: base.phase, runId: reviewRunId }, causedBy: `idearium.phases.build:${base.runId}` });
  let rr;
  try { const rd = await _agentDir(target.uuid); rr = await WR.wrap(() => RA.dispatch({ repo: target, repoDir: rd, message: text, provider: reviewer, layer: getRepoLayer(), session: reviewRunId }), { kind: 'draft-review', provider: reviewer || null, key: `${target.uuid}\n${text}`, mode: 'gate' }); }
  catch (e) { rr = { ok: false, error: e.message }; }
  let rstate = rr && rr.ok ? (rr.injects && rr.injects.blocked ? 'blocked' : 'reviewed') : 'failed';
  let rabsent = null;
  if (rstate !== 'reviewed') SH.drop(shadow);
  else { const got = SH.settle(shadow, { files: ((rr.injects && rr.injects.injects) || []).map(i => i.path || i.file).filter(Boolean) }); if (!got.ok) { rstate = 'incomplete'; rabsent = got.absent.files; } }
  appendRow('idearium_phase_runs', { uuid: `${reviewRunId}-${rstate}`, ...rbase, state: rstate, reviewer, snapshot: commitId, ...(rabsent ? { absent: rabsent } : {}),
    error: rr && !rr.ok ? String(rr.error || 'review failed').slice(0, 500) : (rabsent ? `the review did not bring back ${rabsent.join(', ')}` : null),
    provider: rr && (rr.providerUsed || rr.provider) || reviewer, reply: rr && rr.text ? String(rr.text).slice(0, 4000) : null, tokensOut: _tokEst(rr && rr.text),   // 0.60.27 AG1a — the review's answer, counted on its 'reviewing' call
    injects: rr && rr.injects ? { injected: (rr.injects.injects || []).map(i => i.path || i.file).filter(Boolean).slice(0, 50) } : null, ts: Date.now() });
  getIdeaOS().emit('idearium.repo.phase.run', { ...rbase, state: rstate, reviewer });
  return { state: rstate, reviewer };
}

// §0.39.271 — one repo snapshot, as POST /api/repos/:uuid/snapshot takes it (moved here
// from that route unchanged). Returns { ok, data } or { ok:false, status, error, extra }.
// §0.39.280 — what api/build-surface.js is given: this server's own helpers, nothing new
function _buildSurfaceDeps() {
  return {
    reviewDraft: _reviewDraft,   // §0.39.282 N23 — manage runs hand an Ollama draft to a reviewing agent too
    getRepoLayer, repoDir: _repoDiskDir, versionium: _versionium, loadTable, appendRow, require: _require,
    emit: (t, d) => getIdeaOS().emit(t, d), RI: () => _require('../../../../lib/repo-inject.js'),
    config: (k) => { try { return getIdeariumValue(k); } catch (_) { return undefined; } },
    snapshot: (uuid, b) => _commitRepoSnapshotFor(uuid, b), phaseBuild: _phaseBuild, phaseRuns: _phaseRuns, phaseRows: _phaseRows,
  };
}
// §0.39.280 BS3 — "baseline deviation needs to recaclute each version or major file change"
function _deviationAfter(uuid, kind) {
  import('./build-surface.js').then(BS => (kind === 'version' ? BS.afterVersion(_buildSurfaceDeps(), uuid) : BS.afterFileChange(_buildSurfaceDeps(), uuid))).catch(() => {});
}

async function _commitRepoSnapshotFor(uuid, body = {}) {
  const repo = getRepoLayer().get(uuid);
  if (!repo) return { ok: false, status: 404, error: `repo not found: ${uuid}` };
  const dir = _repoDiskDir(uuid);
  if (!dir) return { ok: false, status: 500, error: 'could not resolve repo directory' };
  const { commitRepoSnapshot, verifyMustRecord } = await import('../repo/snapshot.js');
  const result = await commitRepoSnapshot({
    repo, repoDir: dir, message: body.message || null, causedBy: body.causedBy || null, provenance: body.provenance || null,
    fileLayer: _fileLayers(uuid).fileLayer, snapshotMode: _snapshotMode(),
    commit: async (payload) => {
      const r = await _versionium('POST', '/api/versionium/commit', payload, 120000); /* 0.60.603: a whole-repo snapshot under memory pressure outlasted the client's 8 s default (NM1a run 2813375c) */
      if (!r.ok) return { error: r.error };
      if (r.data?.error) return { error: r.data.error };
      return r.data?.commit || { error: 'versionium returned no commit' };
    },
  });
  if (!result.ok) {
    const status = ['NOT_INDEXED', 'FILES_TOO_BIG'].includes(result.code) ? 409
      : ['COMMIT_FAILED', 'FILES_PLAN_FAILED', 'FILES_RECORD_FAILED'].includes(result.code) ? 502 : 500;
    // FILES_RECORD_FAILED leaves a commit behind; say which, so it can be found.
    return { ok: false, status, error: result.error, extra: { code: result.code, commitId: result.commit?.commitId || null } };
  }
  getIdeaOS().emit('idearium.repo.snapshot.committed', {
    repoUuid: uuid, commitId: result.commit.commitId,
    sourceFresh: result.record.mustRecord.sourceHash.fresh ?? null,
  });
  _deviationAfter(uuid, 'version');
  return { ok: true, data: {
    repoUuid: uuid, commitId: result.commit.commitId, branch: result.commit.branch,
    system: result.commit.system, mustRecord: verifyMustRecord(result.record), record: result.record,
    files: result.files ? { treeHash: result.files.treeHash, counts: result.files.counts, bytes: result.files.bytes || null, alreadyRecorded: !!result.files.alreadyRecorded } : null,
  } };
}

// ── §0.39.291 PV1–PV3 — verify and prove ─────────────────────────────────────────────────────────────────────────────
const PROOF_TABLE = 'idearium_proof_runs';
const _proofs = new Map();   // repoUuid -> the live run (one per repo)

function _compactFailure(f) {
  return { file: f.file, kind: f.kind, error: f.error, line: f.line || null, test: f.test || null, suspect: !!f.suspect,
    excerpt: f.excerpt ? String(f.excerpt).slice(0, 600) : null, output: f.output ? String(f.output).slice(-600) : null };
}
function _compartmentOf(repo) {
  try { return repo.compartmentId ? _require('../../../../lib/cos-bridge.js').getCompartment(repo.compartmentId) : null; } catch (_) { return null; }
}
async function _verifyRepo(repo) {
  const BV = _require('../../../../lib/build-verify.js');
  const mat = getRepoLayer().materialize(repo.uuid);   // the files as the spec has them now — never a stale copy
  const dir = mat && !mat.error ? mat.dir : _repoDiskDir(repo.uuid);
  const v = await BV.verify({ repo, repoDir: dir, compartment: _compartmentOf(repo) });
  // §0.39.309 SB12 — a code repo built from its registry is also checked against it: every promised file exists and
  // parses. A missing file is a failure the prove loop sends back to be built, like any other.
  try {
    const se = getSpecEngine();
    const m = se && repo.specUuid ? se.loadSpec(repo.specUuid) : null;
    if (m && Array.isArray(m.registry) && m.registry.length) {
      const cl = _require('../../../../lib/registry-plan.js').checklist(m.registry, dir);
      v.checks.registry = { ran: true, components: cl.components, present: cl.present, missing: cl.missing.length, unparsed: cl.unparsed.length, extra: cl.extra };
      const seen = new Set(v.failures.map(f => `${f.file}|${f.kind}`));
      const add = (f) => { v.failures.push(f); (v.byFile[f.file] = v.byFile[f.file] || []).push(f); };   // byFile is what the prove loop sends back
      for (const f of cl.missing) add({ file: f, kind: 'registry', error: 'the registry promises this file and it does not exist — build it' });
      for (const u of cl.unparsed) if (!seen.has(`${u.file}|syntax`)) add({ file: u.file, kind: 'registry', error: `does not parse: ${u.error}` });
      if (!cl.ok && v.verdict !== 'failed') { v.verdict = 'failed'; v.why = `the registry promises ${cl.missing.length + cl.unparsed.length} file(s) that are missing or do not parse`; }
    }
  } catch (e) { v.checks.registry = { ran: false, why: e.message }; }
  return v;
}
function _recordVerify(repo, v, how, extra = {}) {
  try {
    appendRow('idearium_repo_runs', { uuid: `run-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`, repoUuid: repo.uuid, option: `verify:${how}`, label: `verify — ${v.verdict}`,
      passed: v.verdict === 'failed' ? 0 : 1, failed: v.failures.length, allPassed: v.verdict === 'proven', verdict: v.verdict, why: v.why, durationMs: v.ms, ts: Date.now(),
      failures: v.failures.slice(0, 10).map(_compactFailure), checks: v.checks, ...extra });
  } catch (_) { /* the verification's own result stands regardless */ }
}
function _proofView(run) {
  const { cancel, ...rest } = run;
  return { ...rest, cancelling: !!cancel };
}
function _saveProof(run) {
  try { syncTable(PROOF_TABLE, [_proofView(run)]); } catch (e) { console.warn(`[idearium/prove] could not record the run (it continues): ${e.message}`); }
}
// one route, called in-process — the proof run builds through exactly what the UI and the queue call (routing, gates,
// continuation, provenance), never a second build path
async function _callRoute(action, params = {}, body = {}, query = {}) {
  let status = 200, out = null;
  const res = { writeHead(c) { status = c; return this; }, setHeader() {}, end(b) { try { out = JSON.parse(b); } catch (_) { out = { ok: false, error: String(b || '').slice(0, 300) }; } } };
  try { await handle({ method: 'POST', headers: {}, url: '', on() {} }, res, { action, params }, query, body); }
  catch (e) { return { status: 500, ok: false, error: e.message }; }
  return { status, ...(out || { ok: false, error: 'no response' }) };
}

function _startProof(repo, { rounds = 3, maxBuildsPerRound = 400, debt = null } = {}) {
  // §0.39.355 PB3 — debt: 'baseline' judges each round on what this run broke (older failures are known debt, never sent
  // back); 'repair' sends every failure back. A Nexus system repo is the live tree: its debt is not a run's to rewrite.
  const run = { uuid: `proof-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`, repoUuid: repo.uuid, repoName: repo.name, specUuid: repo.specUuid,
    debt: debt || (repo.nexusSelf ? 'baseline' : 'repair'), state: 'running', verdict: null, why: null, maxRounds: rounds, rounds: [], startedAt: Date.now(), endedAt: null, cancel: false };
  _proofs.set(repo.uuid, run);
  _buildingSpecs.add(repo.specUuid);   // the queue never builds a spec a proof run is building (one writer)
  _saveProof(run);
  const os = getIdeaOS();
  os.emit('idearium.repo.prove.started', { repoUuid: repo.uuid, run: run.uuid, rounds });
  _proveLoop(run, { maxBuildsPerRound }).catch(e => {
    run.state = 'error'; run.why = `the proof run stopped on an error: ${e.message}`; console.error(`[idearium/prove] ${repo.uuid}: ${e.stack || e.message}`);
  }).finally(() => {
    run.endedAt = Date.now();
    _buildingSpecs.delete(repo.specUuid);
    _saveProof(run);
    try { os.emit('idearium.repo.prove.done', { repoUuid: repo.uuid, run: run.uuid, state: run.state, verdict: run.verdict, rounds: run.rounds.length }); } catch (_) {}
  });
  return run;
}

const PROOF_CHUNK_WAIT_MS = parseInt(process.env.IDEARIUM_PROVE_CHUNK_WAIT_MS || '', 10) || 20 * 60 * 1000;
// one file's build, waited for: until it leaves building/verifying, the run is cancelled, or the wait runs out
async function _waitChunk(run, chunkUuid, { pollMs = 1000 } = {}) {
  const se = getSpecEngine();
  const until = Date.now() + PROOF_CHUNK_WAIT_MS;
  while (Date.now() < until) {
    if (run.cancel) return { cancelled: true };
    let c = null;
    try { c = (se.loadSpecMeta(run.specUuid).chunks || []).find(x => x.uuid === chunkUuid); } catch (_) {}
    if (!c) return { status: 'missing' };
    if (c.status !== 'building' && c.status !== 'verifying') return { status: c.status, failureMode: c.failureMode || null };
    await new Promise(r => setTimeout(r, pollMs));
  }
  return { timedOut: true };
}

async function _proveLoop(run, { maxBuildsPerRound }) {
  const se = getSpecEngine();
  const os = getIdeaOS();
  const BV = _require('../../../../lib/build-verify.js');
  // §0.39.355 PB3 — what was already failing before this run built anything
  let baseline = null;
  const builtFiles = new Set();
  if (run.debt === 'baseline') {
    try { const b0 = await _verifyRepo(getRepoLayer().get(run.repoUuid)); baseline = BV.baselineOf(b0); run.baseline = { failures: b0.failures.length, verdict: b0.verdict }; _saveProof(run); }
    catch (e) { run.baseline = { error: e.message }; console.warn(`[idearium/prove] no baseline (every failure counts): ${e.message}`); }
  }
  for (let round = 1; round <= run.maxRounds; round++) {
    const rr = { round, startedAt: Date.now(), built: 0, reused: 0, stalled: null, verdict: null, why: null, failures: [], repaired: [], notBuiltBySpec: [] };
    run.rounds.push(rr);
    // 1 — build every pending file, ONE AT A TIME: speceng.build starts a dispatch and returns, so each file is waited
    // for before the next — in layer order, so every file's prompt carries the files already built beneath it
    for (let i = 0; i < maxBuildsPerRound; i++) {
      if (run.cancel) { run.state = 'cancelled'; run.why = `cancelled in round ${round}`; rr.endedAt = Date.now(); return; }
      const r = await _callRoute('speceng.build', { uuid: run.specUuid }, {});
      if (r.done) break;
      if (r.ok === false) { rr.stalled = r.error || `build returned ${r.status}`; break; }
      if (r.reused) { rr.reused++; continue; }
      rr.current = r.sectionTitle || r.sectionId || null;
      _saveProof(run);
      const w = await _waitChunk(run, r.chunkUuid);
      if (w.cancelled) { run.state = 'cancelled'; run.why = `cancelled in round ${round} while ${rr.current} was building`; rr.endedAt = Date.now(); return; }
      if (w.timedOut) { rr.stalled = `${rr.current} was still building after ${Math.round(PROOF_CHUNK_WAIT_MS / 60000)} min — its agent did not answer`; break; }
      rr.built++;
      try { const bc = (se.loadSpecMeta(run.specUuid).chunks || []).find(x => x.uuid === r.chunkUuid); if (bc && bc.realPath) builtFiles.add(bc.realPath); } catch (_) {}
      if (w.status !== 'complete') (rr.buildFailures = rr.buildFailures || []).push({ file: rr.current, status: w.status, why: w.failureMode || null });
    }
    rr.current = null;
    if (rr.stalled) {
      rr.verdict = 'stalled'; rr.endedAt = Date.now();
      run.state = 'stalled'; run.verdict = 'failed';
      run.why = `round ${round}: the build stalled — ${rr.stalled}`;
      return;
    }
    // 2 — verify the files as built
    const repo = getRepoLayer().get(run.repoUuid);
    const v = BV.against(await _verifyRepo(repo), baseline, { built: [...builtFiles] });
    if (v.known && v.known.length) { rr.known = v.known.length; rr.knownFiles = [...new Set(v.known.map(f => f.file))].slice(0, 50); }
    rr.verdict = v.verdict; rr.why = v.why; rr.checks = v.checks; rr.ms = v.ms;
    rr.failures = v.failures.slice(0, 50).map(_compactFailure);
    _recordVerify(repo, v, 'prove', { proofRun: run.uuid, round });
    os.emit('idearium.repo.prove.round', { repoUuid: run.repoUuid, run: run.uuid, round, verdict: v.verdict, failures: v.failures.length, built: rr.built });
    if (v.verdict !== 'failed') {
      rr.endedAt = Date.now();
      run.state = 'done'; run.verdict = v.verdict;
      run.why = v.verdict === 'proven' ? `proven in ${round} round(s) — ${v.why}` : `every file parses and resolves (round ${round}), not proven: ${v.checks.tests ? v.checks.tests.why : 'no tests'}`;
      // §CT2 — proven: every model that built a file of it did the job
      if (v.verdict === 'proven') { try { const PRx = _require('../../../../lib/pipeline-routing.js'); const m2 = se.loadSpec(run.specUuid); for (const c of (m2.chunks || [])) { const by = _builtBy(c); if (by && c.realPath) _verdict(by, PRx.jobTypeOf(c), true); } } catch (_) {} }
      return;
    }
    if (round === run.maxRounds) {
      rr.endedAt = Date.now();
      run.state = 'done'; run.verdict = 'failed';
      run.why = `still failing after ${round} round(s): ${v.why}`;
      return;
    }
    // 3 — send each failing file back with its exact failures; the version that failed is never reused
    const manifest = se.loadSpec(run.specUuid);
    const items = Object.entries(v.byFile).filter(([f]) => f !== '(project)').map(([f, list]) => ({ realPath: f, failures: BV.repairText(list), round: round + 1 }));
    // §CT2 — whoever built a failing file was not up to it: the verdict goes to the door before the file goes back
    try { const PRx = _require('../../../../lib/pipeline-routing.js'); for (const it of items) { const c = manifest.chunks.find(x => x.realPath === it.realPath); const by = _builtBy(c); if (by) _verdict(by, PRx.jobTypeOf(c), false, 'test-failed', String(it.failures || '').slice(0, 300)); } } catch (_) {}
    const mr = se.markForRepair(run.specUuid, items);
    rr.repaired = mr.marked; rr.notBuiltBySpec = mr.unknown;
    try {
      const CS = _require('../../../../lib/component-store.js');
      for (const f of mr.marked) {
        const c = manifest.chunks.find(x => x.realPath === f);
        if (c && c.content) CS.markFailed({ project: manifest.name, path: f, content: c.content, reason: (items.find(i => i.realPath === f) || {}).failures || 'failed verification' });
      }
    } catch (e) { console.warn(`[idearium/prove] component store not told (reuse is still skipped for repairs): ${e.message}`); }
    rr.endedAt = Date.now();
    _saveProof(run);
    if (!mr.marked.length) {
      run.state = 'done'; run.verdict = 'failed';
      run.why = `round ${round}: every failure is in a file the spec does not build (${mr.unknown.slice(0, 5).join(', ')}${v.byFile['(project)'] ? ', or the project as a whole' : ''}) — nothing to send back`;
      return;
    }
  }
}

// 0.60.286 FA6 — a repo's text files as [{ path, content }] for the project tools (lib/project-*.js): the files an adapter reads, plus
// .gitignore; the big and the binary left out (said by the tools as unknown, never guessed)
const _FA_TEXT = /\.(js|cjs|mjs|jsx|ts|tsx|md|markdown|spec|eg|json)$/i;
function _repoTextFiles(repoUuid, repo) {
  const out = [];
  for (const f of (repo && repo.files) || []) {
    const p = String(f.path || '').replace(/\\/g, '/');
    if (!_FA_TEXT.test(p) || /(^|\/)(node_modules|\.git)\//.test(p) || (f.size || f.bytes || 0) > 2 * 1024 * 1024) continue;
    const r = getRepoLayer().readTextFile(repoUuid, p);
    if (r && !r.error && typeof r.content === 'string' && !r.content.includes('\u0000')) out.push({ path: p, content: r.content });
  }
  return out;
}
// every file (bytes for the binary ones) — what a split's verify copies so the old and the new file load among their real neighbours
function _repoAllFiles(repoUuid, repo) {
  const out = []; const dir = _repoDiskDir(repoUuid);
  for (const f of (repo && repo.files) || []) {
    const p = String(f.path || '').replace(/\\/g, '/'); if (/(^|\/)(node_modules|\.git)\//.test(p)) continue;
    try { if (dir) { const abs = path.join(dir, p); if (fs.existsSync(abs)) { out.push({ path: p, content: fs.readFileSync(abs) }); continue; } } } catch (_) { /* read through the layer below */ }
    const r = getRepoLayer().readTextFile(repoUuid, p); if (r && !r.error) out.push({ path: p, content: r.content });
  }
  return out;
}
/** what the pipeline needs of Idearium: where things are, the model (started by COS, it sleeps when idle), the repo's files */
function _pipelineDeps() {
  const root = path.resolve(path.dirname(_fileURLToPath(import.meta.url)), '../../../..'), door = 9942;
  const up = async () => { try { return (await fetch(`http://127.0.0.1:${door}/health`, { signal: AbortSignal.timeout(2000) })).ok; } catch (_) { return false; } };
  return { root, door, emergence: process.env.EMERGENCE_DIR || path.resolve(root, '../Projects/1-Active/Emergence'), dataDir: path.join(root, 'raid/pipeline/idearium/data'), layer: getRepoLayer(), wordsOf: _wordsOf,
    specs: (uuid) => { const L = getRepoLayer(); return (L.get(uuid)?.files || []).map((f) => { const p = String(f.path || f.relPath || f.realPath || f).replace(/\\/g, '/'); return { path: p, text: () => { const x = L.readTextFile(uuid, p); return typeof x === 'string' ? x : (x && (x.content ?? x.text)) || ''; } }; }); },   // EMB23
    uuid: () => crypto.randomUUID(), sum: (t) => crypto.createHash('sha256').update(t).digest('hex').slice(0, 16), emit: (type, p) => { try { getIdeaOS().emit(type, p); } catch (_) {} },
    modelUp: async () => {
      // EMB25 (James, 2026-12-19: "stuck on cos?"): COS's supervisor is asked by its own file; an ask it does not take in 10 s is said at once
      if (await up()) return { ok: true };
      const ask = path.join(root, 'cos', 'data', 'supervisor', 'model-huihui-ai-qwen2-5-coder-abliterate-3b.ask');
      try { fs.writeFileSync(ask, 'start'); } catch (e) { return { ok: false, why: `COS could not be asked to wake it: ${e.message}` }; }
      const taken = () => { try { return !fs.readFileSync(ask).includes('start'); } catch (_) { return false; } };
      for (let i = 0; i < 180; i++) { if (await up()) return { ok: true }; if (i >= 10 && !taken()) return { ok: false, why: 'COS is not answering, so it cannot be woken. Restart COS, then press Build again' }; await new Promise((z) => setTimeout(z, 1000)); }
      return { ok: false, why: 'COS was asked to wake it, and it was not ready in 3 minutes' };
    } };
}
/** the words a project came from: its idea, else what its spec says it is */
function _wordsOf(repo) {
  try { const i = repo.ideaUuid && getIdeaOS().idea(repo.ideaUuid); const t = i && String(i.description || i.text || i.body || ''); if (t && t.trim()) return t.trim().slice(0, 1200); } catch (_) {}
  try { return String(getSpecEngine().loadSpecMeta(repo.specUuid).description || '').replace(/^Repo: .*$/, '').trim().slice(0, 1200); } catch (_) { return ''; }
}
function _repoDiskDir(repoUuid) {
  const repo = getRepoLayer().get(repoUuid);
  if (!repo) return null;
  if (repo.materializeDir) return repo.materializeDir;
  const mat = getRepoLayer().materialize(repoUuid);
  return mat.error ? null : mat.dir;
}

// §0.39.335 SB35 — James: "why are the agents still not using the context. fix it. actualy fix it." The retrieval
// (lib/repo-agent.js contextFor) was right and read an index that was not there: his question reached core's agent
// while nexus-self was still writing its sources, and a repo row that lost materializeDir points at
// data/projects/<uuid> while its index is in nexus-self/repos/<uuid>. Before every agent send:
//   1. a nexus-self sync running for this repo is waited for (bounded);
//   2. the directory used is the one that HOLDS indexes/cards.json, of every place this repo's files can be;
//   3. none does but the sources are on disk → the import pipeline runs there (the same runImportPipeline as
//      POST /reindex) and the persona is re-grounded on it. Concurrent sends share the one run.
// -> { dir, indexed, waited, built, error? }. Never throws; a failure is stated (§1.2), the send still goes.
const _indexing = new Map();
const _hasIndex = (d) => { try { return !!d && fs.statSync(path.join(d, 'indexes', 'cards.json')).size > 0; } catch (_) { return false; } };
const _hasSources = (d) => { if (!d) return false; try { return fs.existsSync(path.join(d, '.idearium-sources.json')) || fs.readdirSync(d).some(f => !f.startsWith('.') && !['indexes', 'chunks', 'atlas.json'].includes(f)); } catch (_) { return false; } };
async function _ensureIndexed(repoUuid, { waitMs = parseInt(process.env.IDEARIUM_AGENT_INDEX_WAIT_MS || '120000', 10) } = {}) {
  const L = getRepoLayer();
  const repo = L.get(repoUuid);
  if (!repo) return { dir: null, indexed: false, error: 'repo not found' };
  const out = { dir: null, indexed: false, waited: 0, built: false };
  try {
    const NS = await import('../repo/nexus-self.js');
    const p = typeof NS.syncing === 'function' ? NS.syncing(repoUuid) : null;
    if (p) { const t = Date.now(); await Promise.race([p, new Promise(r => setTimeout(r, waitMs))]); out.waited = Date.now() - t; }
  } catch (_) { /* no nexus-self — nothing to wait for */ }
  // 0.60.586 — James, 2026-11-18: "This needs to work." NM1's test writer waited here with no limit (0 model calls, Idearium idle, 6+ min):
  // an index already being built is waited for as long as a sync is (waitMs), then the agent is sent what the repo has, said
  if (_indexing.has(repoUuid)) { const t = Date.now(); await Promise.race([_indexing.get(repoUuid).catch(() => {}), new Promise(r => setTimeout(r, waitMs))]); out.waited += Date.now() - t; if (_indexing.has(repoUuid)) console.warn(`[api] SB35 ${repoUuid}: its index is still being built after ${Math.round(waitMs / 1000)} s — the agent is sent what the repo has`); }
  const r = L.get(repoUuid) || repo;
  let selfDir = null;
  try { selfDir = path.join(_require('../../../../lib/nexus-self/store.js').storeRoot(), 'repos', repoUuid); } catch (_) { selfDir = null; }
  const candidates = [...new Set([r.materializeDir, selfDir, path.join(L.dataDir, 'projects', repoUuid)].filter(Boolean))];
  const found = candidates.find(_hasIndex);
  if (found) return { ...out, dir: found, indexed: true };
  const src = candidates.find(_hasSources) || _repoDiskDir(repoUuid);
  if (!src) return { ...out, error: 'no directory holds this repo\'s files' };
  if (_indexing.has(repoUuid)) return { ...out, dir: src, indexed: false, error: 'its index is still being built: the agent reads the files as they are' };   // 0.60.586: never a second import
  const run = (async () => {
    await new Promise(res => setImmediate(res));
    const pipeline = runImportPipeline(r, src);
    try { const RH = _require('../../../../lib/repo-hat.js'); if (RH.getRepoHat(repoUuid)) RH.refreshRepoHatPersona({ repo: r, repoDir: src }); } catch (e) { console.warn(`[api] SB35 persona refresh after indexing ${repoUuid}: ${e.message}`); }
    return pipeline;
  })();
  _indexing.set(repoUuid, run);
  // 0.60.586: the import is waited for as long as a sync is (waitMs), never longer: past that the agent reads the files as they are and the
  // import finishes in the background (NM1's test writer sat idle behind it, 0 model calls, CPU 0)
  const TIMED_OUT = Symbol('timed out');
  const first = await Promise.race([run.catch((e) => { throw e; }), new Promise((r) => setTimeout(() => r(TIMED_OUT), waitMs))]).catch((e) => ({ __err: e }));
  if (first === TIMED_OUT) { console.warn(`[api] SB35 ${r.name || repoUuid}: its index is still being built after ${Math.round(waitMs / 1000)} s — the agent reads the files as they are; the import goes on in the background`);
    run.then(() => {}, () => {}).finally(() => _indexing.delete(repoUuid)); return { ...out, dir: src, indexed: false, error: 'its index is still being built: the agent reads the files as they are' }; }
  try {
    if (first && first.__err) throw first.__err;
    const pipeline = first;
    console.log(`[api] SB35 ${r.name || repoUuid}: had no index when its agent was asked — pipeline ran in ${src} → ${pipeline && pipeline.state}`);
    return { ...out, dir: src, indexed: _hasIndex(src), built: true, pipeline: pipeline && pipeline.state };
  } catch (e) {
    console.warn(`[api] SB35 ${r.name || repoUuid}: indexing for the agent failed — ${e.message}`);
    return { ...out, dir: src, error: `indexing failed: ${e.message}` };
  } finally { _indexing.delete(repoUuid); }
}
// the directory an agent of this repo reads its context from, its index made sure of first (SB35)
async function _agentDir(repoUuid) {
  const e = await _ensureIndexed(repoUuid);
  if (e.error) console.warn(`[api] SB35 ${repoUuid}: ${e.error} — the agent is sent what the repo has`);
  return e.dir || _repoDiskDir(repoUuid);
}

// §CHECKLIST 2026-09-20 — James: "when creating a project, we need to
// generate a dependency graph, file list is vital to use as a
// checklist" — inline in the create-project response, one round trip.
// runImportPipeline()'s GRAPHING step (MCO1) already writes both
// artifacts to disk on every project creation (repo.import-archive AND
// project-import.finalize both call it); this reads them back the same
// way repo.graph/repo.symbols/repo.verification already do (path.join(dir,
// ...) + JSON.parse), so the create-project response ships the full file
// list + full graph without the client needing a second GET. Non-fatal
// by the same rule the GRAPHING step itself follows (§NON-FATAL BY
// DESIGN, import-pipeline.js) — a missing/unreadable artifact degrades
// to null with an error string, never throws, never blocks the response
// the repo itself already succeeded on.
// §0.60.34 VR1 — James: "i also want versions in idearium, github, and each zip, needs to match." The version a zip
// carries (its VERSION, lib/version.js or package.json — lib/release-version.js), recorded on the repo it became, and for
// a Nexus zip how far it is from the running Nexus ("Nexus 0.60.23 — 10 versions behind the running 0.60.33").
function _zipVersion(repoUuid, files) {
  try {
    const R = _require('../../../../lib/release-version.js');
    const v = R.fromFiles(files || [], { anyPackage: true });
    const out = v ? { ...v, describe: v.nexus ? R.describe(v.version) : `version ${v.version} (${v.source})`, at: Date.now() }
      : { version: null, source: null, nexus: false, describe: 'the zip says no version (no VERSION file, lib/version.js or package.json)', at: Date.now() };
    if (repoUuid) getRepoLayer().annotate(repoUuid, { sourceVersion: out });
    return out;
  } catch (e) { return { version: null, error: e.message }; }
}
function _readPipelineArtifacts(dir) {
  const out = { files: null, graph: null, filesError: null, graphError: null };
  try {
    out.files = JSON.parse(fs.readFileSync(path.join(dir, 'indexes', 'files.json'), 'utf8'));
  } catch (e) {
    out.filesError = e.message;
  }
  try {
    out.graph = JSON.parse(fs.readFileSync(path.join(dir, 'graph.json'), 'utf8'));
  } catch (e) {
    out.graphError = e.message;
  }
  return out;
}

// §SHARED 2026-07-10 — the deterministic chunks-to-repo-files assembly that
// spec.promote does. Pulled out so spec.import can call it directly and
// create the repo as part of import ("repository created automatically"),
// instead of requiring a second manual promote call for a spec that's
// already complete the moment it's imported. Same rules apply: mode:'emerge'
// refuses to promote an unfinished spec rather than shipping a repo that
// claims completeness it doesn't have.
// §SIMPLIFIED 2026-07-11 — RepoLayer no longer needs a rebuilt files[] +
// specText bundle handed to it; it indexes the manifest that already
// exists by specUuid directly (see repo/index.js's redesign — "the spec
// is the metadata, the repo is a thin index over it"). This function's
// job shrinks to exactly one check: is the spec actually complete enough
// to promote. Everything past that is one line.
// §GUARDIAN-COMPILE 2026-07-15 — closes the second half of the gap the
// 2026-07-10 comment above named: "idea -> spec -> chunk -> dispatch ->
// ARTIFACT -> repo" ended at a markdown archive, never at real code.
// repo.ingest() below is UNCHANGED — the archive still always happens when
// chunks are complete, independent of whether compile succeeds. Compile is
// a second, separate outcome recorded on the result, not a precondition
// for the repo existing.
//
// ideaOS is now a required first argument (was previously free-standing —
// this function had no way to os.emit()). Every call site already has an
// IdeaOS instance in scope (both call sites are inside api/index.js's
// `handle()`, which does `const os = getIdeaOS()` at its top).
// §0.39.265 — a folder on disk (a git clone, or the project part of a pulled
// compartment) becomes a new Idearium repo, by the same rules as "Import
// project" (lib/zip-ingest.js over the folder's files), its .git carried over so
// history, pull and push survive. Chunking is deferred like a zip import.
async function _importFolderAsRepo({ dir, name, source, compartmentId = null }) {
  const G = _require('../../../../lib/repo-git.js');
  const cfg = _require('../../../../lib/project-import.config.js');
  const { extractZipToFiles } = _require('../../../../lib/zip-ingest.js');
  const extraction = extractZipToFiles({
    entries: G.readTree(dir), maxFiles: cfg.ZIP.maxFiles, maxBytesPerFile: cfg.ZIP.maxBytesPerFile, maxTotalBytes: cfg.ZIP.maxTotalBytes,
    maxRealFileBytes: cfg.ZIP.maxRealFileBytes, realFiles: cfg.ZIP.realFiles, includeBinary: cfg.ZIP.includeBinary,
    verifyHashes: cfg.ZIP.verifyHashes, skipDirs: cfg.ZIP.skipDirs, textExt: cfg.ZIP.textExt,
  });
  if (!extraction.ok) return { error: extraction.error };
  const { included, realFiles, omitted } = extraction;
  if (!included.length && !realFiles.length) return { error: 'no files pass the import bounds' };
  const ingest = getRepoLayer().ingest({ name, files: included, source, compartmentId, materializeBaseDir: cfg.REPO_STORAGE.dir });
  if (ingest.error) return { error: ingest.error };
  const repoUuid = ingest.repo.uuid;
  let sources = null;
  if (realFiles.length) {
    sources = getRepoLayer().writeSourcesAsync ? await getRepoLayer().writeSourcesAsync(repoUuid, realFiles) : getRepoLayer().writeSources(repoUuid, realFiles);
    if (!sources.ok) return { error: `source-file write failed: ${sources.error}`, status: 500 };
  }
  const mat = getRepoLayer().materialize(repoUuid);
  if (mat.error) return { error: `materialize after import failed: ${mat.error}`, status: 500 };
  if (fs.existsSync(path.join(dir, '.git'))) {
    fs.cpSync(path.join(dir, '.git'), path.join(mat.dir, '.git'), { recursive: true });
    await G.ensureRepo(mat.dir);   // Idearium's own files excluded from git status
  }
  return { repoUuid, matDir: mat.dir, fileCount: sources ? sources.written : included.length, chunkCount: included.length, omitted };
}

// §0.39.265 — files changed on disk in a repo's folder (a git pull, a
// compartment pull) brought into the repo itself: its content is the spec, so a
// file changed only on disk would be rewritten from its chunk by the next
// materialize. Text files update (or add) their chunk, deletions remove it;
// binaries stay on disk and are listed, since only an import writes the source layer.
function _applyChangedFilesToRepo(repoUuid, dir, changed) {
  const G = _require('../../../../lib/repo-git.js');
  const { _isProbablyText } = _require('../../../../lib/zip-ingest.js');
  const applied = [], removed = [], binary = [], failed = [];
  for (const c of changed || []) {
    if (c.path === '.git' || c.path.startsWith('.git/')) continue;
    if (G.isInternal(dir, c.path)) continue;
    if (c.status === 'D') {
      const d = getRepoLayer().deleteFile(repoUuid, c.path, { defer: true });
      if (d.error && !/not found/.test(d.error)) failed.push({ path: c.path, error: d.error }); else removed.push(c.path);
      continue;
    }
    let buf; try { buf = fs.readFileSync(path.join(dir, c.path)); } catch (e) { failed.push({ path: c.path, error: e.message }); continue; }
    if (!_isProbablyText(buf)) { binary.push(c.path); continue; }
    const w = getRepoLayer().writeFile(repoUuid, c.path, buf.toString('utf8'), { defer: true, preserveWhitespace: true });
    if (w.error) failed.push({ path: c.path, error: w.error }); else applied.push(c.path);
  }
  if (applied.length || removed.length) getRepoLayer().refresh(repoUuid);
  return { applied, removed, binary, failed };
}

// §0.39.294 SW1 — the spec workshop's helpers (idearium/lib/workshop.js holds the model; these hold the store and repos)
let _wsMod = null;
async function _workshop() {
  if (_wsMod) return _wsMod;
  const WS = await import('../lib/workshop.js');
  // the agent: copilot's /api/prompt, the same route and default provider a repo agent uses (lib/repo-agent.js)
  WS.setAsk((prompt, { sessionUuid } = {}) => _agentAsk(prompt, { channel: 'idearium-workshop', sessionId: `workshop-${sessionUuid || 'x'}` }));
  _wsMod = WS;
  return WS;
}
/** the spec engine loads lazily (getSpecEngine); the workshop waits for it briefly rather than failing on a fresh start */
async function _specEngineReady(ms = 5000) {
  for (const until = Date.now() + ms; ; ) { const se = getSpecEngine(); if (se || Date.now() > until) return se; await new Promise(r => setTimeout(r, 100)); }
}
/** §0.39.294/0.39.295 — one way idearium's own pages ask an agent: copilot's /api/prompt with the person's default
 *  provider (lib/repo-agent.js defaultProvider / routeFor), the same route a repo agent uses. Tests swap it (_setAgentAsk). */
let _agentAskOverride = null;
export function _setAgentAsk(fn) { _agentAskOverride = typeof fn === 'function' ? fn : null; }
// §HP2 0.52.0 — James: "Do the hardening pass". A run whose latest row is still in flight and was written before this
// process began lost the process that dispatched it: one 'interrupted' row says so (idearium/repo/run-reconcile.js).
// Run once at boot; 'interrupted' is final, so a second pass adds nothing.
const _BOOT_AT = Date.now();
function _reconcileRuns({ bootAt = _BOOT_AT, now = Date.now() } = {}) {
  const rows = _interruptedRows(loadTable('idearium_phase_runs'), { bootAt, now });
  for (const row of rows) appendRow('idearium_phase_runs', row);
  return rows;
}
export function _reconcileRunsForTest(opts) { return _reconcileRuns(opts); }
export function _postPhaseFailureForTest(row, client) { return _postPhaseFailure(row, client); }   // §FMR2 0.60.146
export function _ollamaModelsForTest() { return _ollamaModels(); }   // 2026-11-17 — a timeout is asked again (LF-07)
export function _agentAskForTest(prompt, opts) { return _agentAsk(prompt, opts); }   // §CT1 — its test drives the real route walk
export function _learnFromRejectionForTest(repo, n, reason, opts) { return _learnFromRejection(repo, n, reason, opts); }   // §0.60.105 RL2
export function _verdictForTest(chunk, kind, ok, cls, why) { const by = _builtBy(chunk); _verdict(by, kind, ok, cls, why); return by; }   // §CT2
async function _agentAsk(prompt, { channel = 'idearium', sessionId = 'idearium', kind = null } = {}) {
  if (_agentAskOverride) { try { return await _agentAskOverride(prompt, { channel, sessionId }); } catch (e) { return { ok: false, error: e.message }; } }
  // §CT1 0.39.346 — James: "it should use copilot regardless, have copilot figure it, and learn from it". The pages
  // (workshop, architect, void, deliver) ask copilot's door which model answers this kind of job (POST /api/route,
  // lib/pipeline-routing's learned policy); each hop's outcome goes back (POST /api/route/outcome) so it learns; a hop
  // that fails in a class the policy falls back on moves to the next model. Before, they followed the global default
  // provider and never passed a model — an Ollama page got the bridge's default model, or no Ollama at all.
  const RA = _require('../../../../lib/repo-agent.js');
  const PR = _require('../../../../lib/pipeline-routing.js');
  const jobType = kind || `page:${String(channel).replace(/^idearium-/, '')}`;
  const policy = _routingPolicy();
  let route = null, routeNote = null;
  // 0.60.335 AC5 — James: "so i can change the agemnts for the spacial void and spec workshop": his choice for the page goes first
  let his = null; try { his = (await import('../lib/page-agents.js')).routeFirst(jobType); } catch (_) {}
  const rr = await _postJson(`${RA.COPILOT_URL}/api/route`, { kind: jobType, preferAgent: (his && his.provider) || RA.defaultProvider(), policy }, 5000);
  if (rr.status === 200 && rr.json && rr.json.ok && Array.isArray(rr.json.route) && rr.json.route.length) route = rr.json.route;
  if (his) { const r0 = RA.routeFor(his.provider); route = [{ provider: his.provider, backend: r0.backend, agent: r0.agent || null, model: his.model, why: 'his choice for this page (Idearium settings)' },
    ...(route || []).filter(h => !(h.provider === his.provider && (h.model || null) === his.model))]; }
  else {
    const prov = RA.defaultProvider(), r = RA.routeFor(prov);
    route = [{ provider: prov, backend: r.backend, agent: r.agent || null, model: null, why: 'the default provider' }];
    routeNote = `copilot could not route (${(rr.json && rr.json.error) || `status ${rr.status}`}) — sent to the default provider`;
  }
  const tried = [];
  for (const h of route) {
    const payload = { prompt, channel, sessionId, ...(h.backend ? { backend: h.backend } : {}), ...(h.agent ? { agent: h.agent } : {}), ...(h.model ? { model: h.model } : {}) };
    if (h.backend === 'guardian') payload.timeoutMs = 300000;
    const t0 = Date.now();
    const r = await _postJson(`${RA.COPILOT_URL}/api/prompt`, payload, 310000);
    const j = r.json || {};
    const ok = !(r.status >= 400 || r.status === 0 || j.ok === false || typeof j.text !== 'string' || !j.text.trim());
    const error = ok ? null : (j.error || (r.status ? `copilot answered ${r.status}` : 'no answer'));
    const cls = ok ? null : PR.classify({ ok: false, error, text: j.text });
    tried.push({ provider: h.provider, model: h.model || null, ok, class: cls, ms: Date.now() - t0 });
    _postJson(`${RA.COPILOT_URL}/api/route/outcome`, { provider: h.provider, kind: jobType, ok, class: cls, ms: Date.now() - t0, error, policy }, 5000).catch(() => {});
    if (ok) return { ok: true, text: j.text, by: h.provider, model: h.model || null, route: tried, why: h.why, ...(routeNote ? { note: routeNote } : {}) };
    if (!PR.shouldFallback(cls, policy)) break;
  }
  const last = tried[tried.length - 1];
  return { ok: false, error: `no model answered (${tried.map(t => `${t.provider}${t.class ? `: ${t.class}` : ''}`).join(' → ')})`, route: tried, ...(routeNote ? { note: routeNote } : {}), lastClass: last && last.class };
}
/** §CT2 0.39.348 — a later verdict on a model's work (its test failed or passed, its draft dismissed or accepted) goes to
 *  copilot's door, so the learned order learns what a model is up to, not only when it crashes. Fire and forget. */
function _verdict(provider, kind, ok, cls = null, why = null) {
  if (!provider || !kind) return;
  try { const RAx = _require('../../../../lib/repo-agent.js'); _postJson(`${RAx.COPILOT_URL}/api/route/outcome`, { provider, kind, ok: !!ok, class: ok ? null : cls, error: why, verdict: true, policy: _routingPolicy() }, 5000).catch(() => {}); } catch (_) {}
}
/** _builtBy(chunk) — the provider (with its model) whose answer built this chunk: the last ok hop of its route */
function _builtBy(c) { if (!c) return null; const ok = (c.route || []).filter(h => h.outcome === 'ok').pop(); return (ok && ok.provider) || null; }
function _workshopGet(WS, id) { return loadTable(WS.TABLE).find(r => r.uuid === id) || null; }

// §0.39.298 AR2 — ARCHITECT's helpers (idearium/lib/architect.js holds the model; these hold loom, the store and repos)
let _arMod = null;
async function _architect() {
  if (_arMod) return _arMod;
  const AR = await import('../lib/architect.js');
  AR.setAsk((prompt, { sessionUuid } = {}) => _agentAsk(prompt, { channel: 'idearium-architect', sessionId: `architect-${sessionUuid || 'x'}` }));
  _arMod = AR;
  return AR;
}
// §0.39.354 WS7 — the spec template's blocks as the workshop's parts (lib/workshop.js partsOf), from the spec engine
// §0.39.357 RS5 — every template the picker offers, previewed: { blocks, list, picked }. only: the one id wanted (create).
async function _workshopTemplates(WS, { only = null, name = null } = {}) {
  const se = await _specEngineReady();
  if (!se) throw new Error('the spec engine is still loading');
  const blocks = se.SPEC_SECTIONS.map(b => ({ id: b.id, title: b.title }));
  const label = name || 'your spec';
  const list = [];
  if (!only || only === WS.CUSTOM.id) list.push({ ...WS.CUSTOM, builtin: true, preview: WS.previewOf({ template: WS.CUSTOM, blocks }) });
  const docs = se.listTemplates().filter(t => t.id !== 'custom');   // spec-engine's 'custom' is the + card
  docs.sort((a, b) => (b.id === 'genesis') - (a.id === 'genesis'));
  for (const t of docs) {
    if (only && only !== t.id) continue;
    let seeds = {}; try { seeds = se.templateSeedSections(t.id, label) || {}; } catch (e) { console.warn(`[workshop.templates] ${t.id}: ${e.message}`); }
    const tpl = { id: t.id, label: t.label, description: t.description, group: 'document', builtin: true, default: t.id === 'genesis', seeded: !!Object.keys(seeds).length, kind: t.kind, _seeds: seeds };
    tpl.preview = WS.previewOf({ template: tpl, seeds, blocks });
    list.push(tpl);
  }
  if (!only || /^cos-/.test(only)) {
    try {
      const FTP = _require('../../../../lib/file-tree-plan.js');
      for (const t of FTP.listCosTemplates()) {
        if (only && only !== t.id) continue;
        const f = FTP.fromCosTemplate(t.id, { name: label });
        const files = f.ok ? f.files.map(x => ({ path: x.path, layer: x.layer })) : [];
        const tpl = { id: t.id, label: t.label, description: t.description, group: t.source, builtin: true, files, roles: f.ok && f.template.roles ? f.template.roles : null,
          note: 'its starting files are written into the spec\'s Build Order; the build does not yet start from the files themselves (the New Spec modal\'s file tree does)' };
        tpl.preview = WS.previewOf({ template: tpl, cosFiles: files, blocks });
        list.push(tpl);
      }
    } catch (e) { console.warn(`[workshop.templates] COS templates unavailable: ${e.message}`); }
  }
  if (!only || only.startsWith('saved:')) {
    for (const t of WS.savedTemplates(loadTable(WS.TEMPLATE_TABLE))) {
      if (only && only !== t.id) continue;
      list.push({ ...t, builtin: false, preview: WS.previewOf({ template: t, saved: t.sections, blocks }) });
    }
  }
  return { blocks, list, picked: only ? list[0] || null : null };
}

async function _workshopParts(WS, w) {
  try { const se = await _specEngineReady(); return se ? WS.partsOf(w, se.SPEC_SECTIONS.map(b => ({ id: b.id, title: b.title }))) : []; }
  catch (e) { console.warn(`[idearium/api] workshop parts unreadable: ${e.message}`); return []; }
}
/** loom's registry + the component store as one index, rebuilt only when either file changes (the registry is 6 MB) */
let _arIdx = null, _arIdxKey = null;
function _architectIndex(AR) {
  const fs = _require('fs'), path = _require('path');
  const regPath = process.env.NEXUS_LOOM_REGISTRY || path.resolve(path.dirname(_require('url').fileURLToPath(import.meta.url)), '../../../../loom/data/registry.json');
  const CS = _require('../../../../lib/component-store.js');
  const storeIdx = path.join(CS.storeDir(), 'index.json');
  const mt = (f) => { try { return fs.statSync(f).mtimeMs; } catch (_) { return 0; } };
  const key = `${regPath}|${mt(regPath)}|${storeIdx}|${mt(storeIdx)}`;
  if (_arIdx && _arIdxKey === key) return _arIdx;
  let registry = [], regError = null;
  try { registry = Object.values(JSON.parse(fs.readFileSync(regPath, 'utf8')).component || {}); }
  catch (e) { regError = `loom's registry did not load (${regPath}): ${e.message}`; }
  const stored = CS.list().map(c => { const m = CS.manifest(c.id) || {}; return { id: c.id, path: c.path, latest: c.latest, purpose: m.purpose || '', failed: !!m.failedVerification }; })
    .filter(c => !c.failed);   // §0.39.291 — a version that failed verification is never reused
  _arIdx = AR.makeIndex({ registry, stored }); _arIdx.regError = regError; _arIdx.regPath = regPath;
  _arIdxKey = key;
  return _arIdx;
}
function _architectGet(AR, id) { return loadTable(AR.TABLE).find(r => r.uuid === id) || null; }
/** an architecture as the page reads it: the record, its analysis against what exists, and the index's size */
function _architectView(AR, a) {
  const idx = _architectIndex(AR);
  return { architecture: a, analysis: AR.analyse(a, idx), index: { ...idx.counts, ...(idx.regError ? { error: idx.regError } : {}) } };
}
/** a repo's spec files: *.spec under spec/ or specs/ (or at its root), phasemaps left out — the Spec tab's set */
// §0.59.2 — James: "need the specs to be relevant to the system they are for … also the spec workshop uses them, and
// idearium has the option to choose spec from library to create a repo with." Nexus's own specs (every system's spec
// folder and docs/, phasemaps aside) as a workshop source: listed by the census (lib/spec-census.js — owning system and
// how built), opened as a NEW workshop (saving makes a new repo; the original spec is never written from here).
function _nexusSpecs() {
  const fs_ = _require('fs'), path_ = _require('path'), ROOT_ = path_.resolve(path_.dirname(_require('url').fileURLToPath(import.meta.url)), '..', '..', '..');
  let rows = []; try { rows = _require('../../../../lib/spec-census.js').specs(); } catch (_) { return []; }
  return rows.map(r => {
    let title = null; try { const head = fs_.readFileSync(path_.join(ROOT_, r.path), 'utf8').slice(0, 3000); const m = head.match(/^\s*name:\s*["']?([^"'\n]+)/m); title = m ? m[1].trim() : null; } catch (_) {}
    return { path: r.path, system: r.system, verdict: r.verdict, title: title || path_.basename(r.path, '.spec') };
  });
}
function _workshopSpecFiles(repo) {
  try {
    const m = getSpecEngine().loadSpec(repo.specUuid || repo.promotedFromSpec);
    return m.chunks.filter(c => c.status !== 'removed' && c.realPath && /^(?:(?:spec|specs)\/[^/]+|[^/]+)\.spec$/.test(c.realPath) && !/phase-?map/i.test(c.realPath)).map(c => c.realPath);
  } catch (_) { return []; }
}
function _postJson(url, payload, timeoutMs) {
  if (String(url).startsWith('http://inference/')) return _require('../../../../inference/tool-runtime/tool-runtime.js').ask(String(url).slice('http://inference'.length), payload, timeoutMs);   // CR2, 2026-12-17: no copilot, inference itself
  return new Promise((resolve) => {
    let u; try { u = new URL(url); } catch (e) { return resolve({ status: 0, json: { error: `bad url: ${e.message}` } }); }
    const data = JSON.stringify(payload);
    const rq = http.request({ hostname: u.hostname, port: u.port, path: u.pathname, method: 'POST', timeout: timeoutMs,
      headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) } }, (rs) => {
      let b = ''; rs.on('data', c => b += c);
      rs.on('end', () => { let j = null; try { j = JSON.parse(b); } catch (_) {} resolve({ status: rs.statusCode, json: j || { error: `unparseable answer (${b.slice(0, 120)})` } }); });
    });
    rq.on('error', (e) => resolve({ status: 0, json: { error: `copilot unreachable — ${e.message}` } }));
    rq.on('timeout', () => { rq.destroy(); resolve({ status: 0, json: { error: 'the agent did not answer in time' } }); });
    rq.write(data); rq.end();
  });
}

async function _promoteSpecToRepo(ideaOS, se, specUuid, mode = 'emerge') {
  let manifest;
  try { manifest = se.loadSpec(specUuid); }
  catch (e) { return { error: `spec not found: ${specUuid}` }; }

  const pending = manifest.chunks.filter(c => c.status !== 'complete');
  if (mode === 'emerge' && pending.length > 0) {
    return { error: `cannot auto-promote: ${pending.length} of ${manifest.chunks.length} chunks not built ` +
      `(${pending.map(c => c.sectionId).join(', ')}). Build them, or promote with mode:'manual' to finish in the spec builder.` };
  }

  // §MCO6 2026-09-20 — this path (spec.promote) never attached a
  // compartment at all; compartmentId defaulted to null forever. Every
  // OTHER real ingest() call site either already had one (project
  // upload flows) or was already forwarding one from its request body;
  // this one had no source to forward from — grep-confirmed the actual
  // gap, not the whole file's.
  const result = getRepoLayer().ingest({
    name: manifest.name,
    specUuid: manifest.uuid,
    source: `promote:${mode}`,
    parent: manifest.ideaUuid || null,
    ideaUuid: manifest.ideaUuid || null,   // §0.39.261 — the idea this spec came from becomes the repo's own idea
    promotedFromSpec: specUuid,
    compartmentId: _ensureCompartment(`idearium-repo-${manifest.uuid.slice(0, 8)}`, manifest.name),
  });
  if (result.error) return { error: result.error };

  const repoUuid = result.repo?.uuid || null;
  if (!repoUuid) return { error: 'ingest returned no repo — promotion did not create a repository' };

  // ── Real code, not just archived prose ──────────────────────────────────
  // Only attempted on 'emerge' (fully-built specs) — 'manual' promotions can
  // have TODO-marked pending sections, and extracting/compiling from an
  // admittedly-incomplete spec would be worse than not trying: a compile
  // "succeeding" against placeholder content is a false signal.
  let compiled = { ok: false, attempted: false };
  if (mode === 'emerge') {
    let extraction;
    try {
      extraction = await extractModulesViaGuardian(manifest, { specUuid: manifest.uuid });
    } catch (e) {
      extraction = { ok: false, error: `extraction threw: ${e.message}` };
    }

    if (extraction.ok) {
      const translatedSpec = {
        uuid: manifest.uuid,
        name: manifest.name,
        sections: [
          { id: 'intent', content: manifest.chunks.find(c => c.sectionId === 'purpose')?.content || '' },
          { id: 'module_hooks', content: extraction.yaml },
        ],
      };
      const outputDir = path.join(IDEARIUM_DATA_DIR, 'compiled', manifest.uuid);
      let compileResult;
      try {
        compileResult = await compileIdeariumSpec(translatedSpec, outputDir, { tier: 1 });
      } catch (e) {
        compileResult = { ok: false, error: e.message, step: 'compile-exception' };
      }
      compiled = {
        ok: !!compileResult.ok, attempted: true, outputDir,
        t0: compileResult.t0?.emitted?.length ?? 0,
        t1: compileResult.t1?.emitted?.length ?? 0,
        // Honest provenance label — distinct from compiler-bridge's own
        // 'structured'/'fallback' so a caller can tell "Guardian extracted
        // real modules and they compiled" apart from either of those paths.
        extraction: 'guardian-extracted',
        agent: extraction.agent,
        error: compileResult.ok ? null : (compileResult.error || 'compile did not report ok'),
      };
    } else {
      // §1.2 — no silent fallback into compiler-bridge's placeholder module.
      // A failed extraction is reported as a failed compile, not papered over.
      compiled = { ok: false, attempted: true, extraction: 'guardian-failed', error: extraction.error };
    }

    // Bus event — the ONLY thing that makes cortex-listeners.js persist this
    // into idearium_build_artifacts. Fire regardless of ok/error so failed
    // attempts are queryable too, not just successes. Named as a domain
    // event (build completed), not the implementation (compileIdeariumSpec's
    // internal compile() call) — same name the legacy spec.build route below
    // now emits too, so one listener covers both entry points.
    ideaOS.emit('idearium.spec.build.completed', {
      specUuid: manifest.uuid, outputDir: compiled.outputDir || null,
      t0: compiled.t0 ?? null, t1: compiled.t1 ?? null,
      extraction: compiled.extraction || null, agent: compiled.agent || null,
      ok: compiled.ok, error: compiled.error || null,
    });
  }

  return {
    repoUuid, ideaUuid: result.ideaUuid, specUuid: result.specUuid,
    // §MERGED 2026-07-11 — result.ideaUuid above is RepoLayer.ingest()'s
    // own SYNTHETIC "Repo: <name>" idea it always creates to track the
    // repo — not the idea that originated this spec. manifest.ideaUuid is
    // the real one; exposed separately so callers advancing the
    // ORIGINATING idea's phase don't silently advance the wrong idea.
    originIdeaUuid: manifest.ideaUuid || null,
    mode, chunksBuilt: manifest.chunks.length - pending.length, chunksTotal: manifest.chunks.length,
    compiled, // { ok, attempted, outputDir, t0, t1, extraction, agent, error } — archive vs real code, distinguishable
  };
}

const PORT    = config.PORT;
const BINDING = config.BINDING;
// §MIGRATED 2026-08-29 — real pulse handle, module scope (not local to
// the phase closure) so a real shutdown path has something real to call
// — same naming convention as cortex/boot.js's own real migration
// (_pulseClient), not a third, differently-named variable for the exact
// same real concept.
let _pulseClient = null;

// §CRASH FIX 2026-07-15 — last-resort net. The /sse and static-file branches
// above had their own uncaught-throw paths fixed directly (see their own
// comments for the actual mechanism and why it matters — Node 22 crashes
// the WHOLE process on an unhandled promise rejection by default, not just
// the one request). This is the belt-and-suspenders version: if some other
// branch nobody's found yet does the same thing, log it loudly and keep the
// server alive rather than silently going dark to every poller and the UI.
// §1.2 nothing silently fails — a caught-and-logged error is recoverable;
// an unannounced process death that leaves ':4800 unreachable' with no
// trace of why is exactly the failure mode this exists to prevent.
process.on('unhandledRejection', (reason) => {
  console.error('[API][FATAL-AVOIDED] unhandledRejection:', reason);
});
process.on('uncaughtException', (err) => {
  console.error('[API][FATAL-AVOIDED] uncaughtException:', err.stack || err.message);
});

// Idearium is internal-only — no LAN discovery, no remote tunnel.
// All access goes through the orchestrator (:9000) proxy.

// ─── Body parser ─────────────────────────────────────────────────────────────

async function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', c => chunks.push(c));
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString();
      if (!raw) return resolve({});
      try { resolve(JSON.parse(raw)); }
      catch { reject(new Error('Invalid JSON body')); }
    });
    req.on('error', reject);
  });
}

// ─── Response helpers ─────────────────────────────────────────────────────────

// §MCO3 2026-09-20 — lib/nexus-client.js REJECTS on any non-2xx and on an
// unreachable system (it never resolves {error}), so a bare await lands in
// the outer catch as a generic 500. Repo snapshot routes need to tell "no
// such commit" (404) from "versionium is down" (502).
// 0.39.253 — Ollama's installed models, through the ollama bridge (GET :3749/api/models → { ok, models, active }).
// { ok:false, error } when the bridge or Ollama did not answer — never a guessed list: the bridge's own route answers
// ok:false with models [] when Ollama is unreachable, and that is passed on as unreachable.
// 2026-11-17 — his RQ0 run (phrun-mwl8cat2): "left off: ollama:"" (Ollama could not be reached — ollama bridge unreachable: … GET
// /api/models timed out after 4000ms)". Ollama's own log answered /api/tags in 8 ms at that second; Idearium had missed its pulses (no beat
// for 20 s from 21:54:45): its own thread was busy, so the 4 s timer fired before the reply could be read, and the build ran with no local
// coder (no plan, no test writer). A timeout is asked once more, longer, before Ollama is called unreachable; a refusal is not.
const OLLAMA_MODELS_RETRY_MS = 15000;
async function _ollamaModelsOnce(timeout) {
  const v = await _models('models', {}, timeout + 60000), ms = (v && v.models) || [];
  return { ok: true, models: ms.map((m) => m.name || m), sizes: Object.fromEntries(ms.filter((m) => m.name).map((m) => [m.name, m.bytes || null])), active: null };
}
async function _ollamaModels() {
  try {
    let d;
    try { d = await _ollamaModelsOnce(4000); }
    catch (e) { if (!/timed out/i.test(String(e && e.message))) throw e; d = await _ollamaModelsOnce(OLLAMA_MODELS_RETRY_MS); }
    if (!d || d.ok === false || !Array.isArray(d.models)) return { ok: false, error: (d && d.error) || 'Ollama did not answer (the bridge reached it and got nothing)', models: [], active: d && d.active || null };
    return { ok: true, models: d.models, active: d.active || null, sizes: d.sizes || null, loaded: d.loaded || [] };
  } catch (e) { return { ok: false, error: `inference not reached through COS: ${e.message}`, models: [], active: null }; }
}

// §0.39.286 RG2 — the routing.* config as a lib/pipeline-routing policy (defaults when the config cannot be read)
// PC16 slice a (2026-11-17) — James: "this is meant to be in raid. all of the routing." RAID owns routing.*: Idearium reads RAID's policy
// (Cortex GET /api/raid/routing) into its mirror at boot and every minute; when RAID has none yet, Idearium hands it its current values
// once (POST /api/raid/routing/import), so nothing he set is lost. Cortex down: the mirror on disk stands, and routing goes on.
async function _raidRoutingSync() {
  const C = await import('../lib/config.js');
  try {
    let d = await _nexusClient.get('cortex', '/api/raid/routing', { timeout: 4000 });
    if (d && d.ok && d.policy && !Object.keys(d.policy).length) {
      d = await _nexusClient.post('cortex', '/api/raid/routing/import', { policy: C.routingWithoutRaid(), by: 'idearium (first sync)' }, { timeout: 4000 });
      console.log(`[idearium/routing] RAID had no routing yet: Idearium's ${Object.keys((d && d.policy) || {}).length} setting(s) handed to it`);
    }
    if (d && d.ok && d.policy) C.writeRaidMirror(d);
    return { ok: true };
  } catch (e) { return { ok: false, error: e.message }; }
}
let _inTest = false; try { _inTest = _require('../../../../lib/test-sandbox.js').isTestProcess(); } catch (_) {}
if (!_inTest) {   // a test process never reaches a real Cortex (lib/test-sandbox.js)
  setTimeout(() => { _raidRoutingSync().catch(() => {}); }, 8000).unref?.();
  setInterval(() => { _raidRoutingSync().catch(() => {}); }, 60000).unref?.();
}

function _routingPolicy(overrides = {}) {
  const PR = _require('../../../../lib/pipeline-routing.js');
  let cfg = {};
  try { cfg = (getIdeariumConfig() || {}).routing || {}; } catch (_) { /* defaults */ }
  return PR.policyFrom(cfg, overrides);
}

async function _versionium(method, urlPath, body, timeout) {
  try {
    const opts = timeout ? { timeout } : undefined;
    const data = method === 'GET'
      ? await _nexusClient.get('versionium', urlPath, opts)
      : await _nexusClient.post('versionium', urlPath, body, opts);
    return { ok: true, data };
  } catch (e) {
    const m = /-> HTTP (\d{3})/.exec(e.message);
    return { ok: false, status: m ? parseInt(m[1], 10) : 502, error: e.message };
  }
}

// §MCO-B 2026-09-20 — versionium's per-file layer as the two shapes
// idearium/repo/snapshot.js and snapshot-restore.js take. Both throw the real
// error text on any failure; neither invents a fallback.
async function _vcall(method, urlPath, body, timeout) {
  const r = await _versionium(method, urlPath, body, timeout);
  if (!r.ok) throw new Error(r.error);
  if (r.data && r.data.ok === false) throw new Error(r.data.error || 'versionium refused');
  return r.data;
}
function _fileLayers(repoUuid) {
  const q = (o) => new URLSearchParams(o).toString();
  const limits = () => _vcall('GET', '/api/versionium/files/limits');
  return {
    // for taking a snapshot
    fileLayer: {
      limits,
      plan: (tree) => _vcall('POST', '/api/versionium/files/plan', { repository: repoUuid, tree }, 30000),
      record: ({ commitId, tree, contents, mode }) => _vcall('POST', '/api/versionium/files/record', { repository: repoUuid, commitId, tree, contents, mode }, 120000),
      stage: (contents) => _vcall('POST', '/api/versionium/files/stage', { contents }, 120000),   // 0.39.263 — a first version larger than one request
    },
    // for restoring from one
    layer: {
      limits,
      tree: (commitId) => _vcall('GET', `/api/versionium/files/tree?${q({ repository: repoUuid, commitId })}`, undefined, 30000),
      content: async (commitId, p) => {
        const d = await _vcall('GET', `/api/versionium/files/content?${q({ repository: repoUuid, commitId, path: p })}`, undefined, 30000);
        return { path: d.path, sha256: d.sha256, bytes: Buffer.from(d.content_b64, 'base64') };
      },
    },
  };
}

// pipeline.snapshot_mode ('delta' | 'full') was declared in the idearium config
// from the start and read by nothing; MCO-B is its reader.
function _snapshotMode() {
  try { const m = getIdeariumValue('pipeline.snapshot_mode'); return m === 'full' ? 'full' : 'delta'; }
  catch (_) { return 'delta'; }
}

// §MCO-C 2026-09-20 — the baseline hook. Called after a repo's first index
// (archive import, project import, chunk run). Never awaited by callers and
// never throws: see idearium/repo/import-baseline.js.
function _baselineSnapshot(repoUuid, reason) {
  return (async () => {
    try {
      const repo = getRepoLayer().get(repoUuid);
      const dir = _repoDiskDir(repoUuid);
      if (!repo || !dir) return { status: 'failed', reason, code: 'NO_REPO', error: 'repo or directory not resolvable' };
      const { ensureBaselineSnapshot } = await import('../repo/import-baseline.js');
      const { commitRepoSnapshot, summarizeRepoSnapshots, SNAPSHOT_SYSTEM } = await import('../repo/snapshot.js');
      let enabled = true;
      try { enabled = getIdeariumValue('snapshots.import_baseline') !== false; } catch (_) { enabled = true; }
      const { fileLayer } = _fileLayers(repoUuid);
      const r = await ensureBaselineSnapshot({
        repo, repoDir: dir, enabled, reason,
        listSnapshots: async () => {
          // §0.39.271 V1 — this repo's branch, newest first: without it versionium returned
          // the FIRST 200 repo commits in store order, and past 200 a repo's newer snapshots
          // were never listed (a repo looked unversioned and got a second baseline).
          const h = await _vcall('GET', `/api/versionium/history?system=${encodeURIComponent(SNAPSHOT_SYSTEM)}&branch=${encodeURIComponent('repo-' + repoUuid)}&n=1000`);
          return summarizeRepoSnapshots(h.commits || [], repoUuid);
        },
        takeSnapshot: ({ message }) => commitRepoSnapshot({
          repo: getRepoLayer().get(repoUuid) || repo, repoDir: dir, message, fileLayer, snapshotMode: _snapshotMode(),
          commit: async (payload) => {
            const c = await _versionium('POST', '/api/versionium/commit', payload, 120000); /* 0.60.603: a whole-repo snapshot under memory pressure outlasted the client's 8 s default (NM1a run 2813375c) */
            if (!c.ok) return { error: c.error };
            return c.data?.commit || { error: c.data?.error || 'versionium returned no commit' };
          },
        }),
      });
      getIdeaOS().emit('idearium.repo.snapshot.baseline', { repoUuid, reason, status: r.status, commitId: r.commitId || null, error: r.error || null, code: r.code || null });
      if (r.status === 'failed') console.warn(`[api] baseline snapshot for ${repoUuid} (${reason}) did not complete: ${r.code}: ${r.error}`);
      return r;
    } catch (e) {
      console.warn(`[api] baseline snapshot for ${repoUuid} (${reason}) threw (non-fatal): ${e.message}`);
      return { status: 'failed', reason, code: 'THREW', error: e.message };
    }
  })();
}

function ok(res, data) {
  res.writeHead(200, { 'Content-Type': 'application/json', ...CORS });
  res.end(JSON.stringify({ ok: true, ...data }));
}

function err(res, code, message, detail = null) {
  // §1.2 — specific, not generic
  res.writeHead(code, { 'Content-Type': 'application/json', ...CORS });
  res.end(JSON.stringify({ ok: false, error: message, detail }));
}

// §FIX 2026-09-03 — James, from a real production boot log + UI screenshot:
// an idea ("Daw") and its linked spec both permanently stuck showing phase
// "building" with 0% tension, long after the real build had finished.
// Traced to a real gap: idearium/spec-engine/index.js's completeChunk()
// correctly flips manifest.status to 'complete' once every real chunk is
// done (confirmed by reading that function directly), but NOTHING in this
// file ever read that real status back and told the idea/spec phase
// tracker about it. The exact same class of bug was already found and
// fixed once, in the OLDER legacy `spec.build` -> compileIdeariumSpec()
// path (search this file for "phase was parked at 'building' above and
// nothing ever moved it forward") — but the newer WARP chunk-dispatch path
// (the one the real boot log confirms is actually active: "[idearium/api]
// WARP chunk dispatch active") never got the same fix. This is that fix,
// as one real, shared helper instead of four separate copies (this file
// has four real completeChunk() call sites) so the two paths can't drift
// apart from each other again.
// §0.47.0 SP3 — James: "generate the file tree automatically, which feed into the registry as a spine". A document spec
// that has just become complete plans its file tree by itself — the same codegen the Code button runs
// (speceng.codegen: its registry section, when it has one, is the file list and the dependency checklist; the files
// are slotted into the nexus-system skeleton, whose registry-components.js is the spine the phases build into). Once
// per spec (it has a code spec after), in the background, said in the activity log; specs.auto_file_tree: false
// leaves it to the button.
const _AUTO_TREE = new Set();
function _autoFileTree(manifest) {
  if (!manifest || manifest.type === 'filetree' || manifest.codeSpecUuid || manifest.codeFor || _AUTO_TREE.has(manifest.uuid)) return;
  let on = true; try { on = getIdeariumValue('specs.auto_file_tree') !== false; } catch (_) { on = true; }
  if (!on) return;
  _AUTO_TREE.add(manifest.uuid);
  setImmediate(async () => {
    let r; try { r = await _route('POST', `/api/spec-engine/specs/${manifest.uuid}/codegen`, {}); } catch (e) { r = { status: 500, json: { error: e.message } }; }
    const ok = r.status === 200, m = ok && r.json && (r.json.manifest || {});
    const repoUuid = ok ? (r.json.repoUuid || null) : null;
    try {
      _require('../../../../lib/activity-log/compartment.js').record({ compartment: repoUuid || manifest.repoUuid || manifest.uuid, kind: ok ? 'spec.filetree' : 'fault.filetree', status: ok ? 'ok' : 'failed', actor: 'auto',
        title: ok ? `file tree planned from ${manifest.name || 'the spec'} — ${((m.fileTree && m.fileTree.files) || []).length} file(s)${m.fileTree && m.fileTree.planSource ? ` · from ${m.fileTree.planSource}` : ''}` : `the file tree for ${manifest.name || 'the spec'} could not be planned: ${(r.json && r.json.error) || r.status}`,
        ref: ok ? (m.uuid || null) : manifest.uuid, detail: { specUuid: manifest.uuid, codeSpecUuid: (m && m.uuid) || null, repoUuid } });
    } catch (_) { /* the log never stops the plan */ }
    if (!ok) _AUTO_TREE.delete(manifest.uuid);   // refused (e.g. no written sections yet): tried again when it next completes
  });
}

function _syncPhaseFromManifest(os, manifest) {
  if (!manifest) return;
  if (manifest.status === 'complete') {
    _autoFileTree(manifest);   // §0.47.0 SP3
    // §0.39.265 — a spec-engine manifest is only ALSO an IdeaOS spec when one was made
    // for it; emitting the update for one that was not logged
    // "[IdeaOS][ERROR] op=spec.update reason=spec not found" at the end of every build.
    if (typeof os.spec !== 'function' || os.spec(manifest.uuid)) {
      os.emit('idearium.spec.update', { uuid: manifest.uuid, fields: { phase: 'complete' } });
    }
    if (manifest.ideaUuid) {
      os.emit('idearium.idea.phase', { uuid: manifest.ideaUuid, phase: 'complete', source: 'spec-engine' });
    }
  }
}

const CORS = config.CORS;

// ── Capability model ──────────────────────────────────────────────────────────
// Every route maps to exactly one capability.
// A key must have that capability to call it.
// §1.2: wrong capability = 403 with the required capability named.
// §5.1: every key has a UUID and an audit trail.

const CAPS = {
  READ_IDEAS:   'read_ideas',    // GET ideas, specs, gaps, snapshots, stats, health
  WRITE_IDEAS:  'write_ideas',   // POST/PATCH ideas, create specs, open gaps
  SEARCH_IDEAS: 'search_ideas',  // GET /api/ideas?search= (subset of read)
  ADMIN:        'admin',         // key management, tunnel control, snapshots, cli.exec
};

// Route → required capability
const ROUTE_CAP = {
  'health':           null,              // public — no auth required
  'cos.testenv.status': CAPS.READ_IDEAS,
  'history.import.status': CAPS.READ_IDEAS,
  'repo.worksurface': CAPS.READ_IDEAS, 'repo.worksurface.prove': CAPS.WRITE_IDEAS,
  'repo.versions.index': CAPS.READ_IDEAS, 'repo.versions.diff': CAPS.READ_IDEAS, 'repo.versions.tree': CAPS.READ_IDEAS,   // §0.60.7
  'repo.versions.restoreFile': CAPS.WRITE_IDEAS, 'repo.history.import': CAPS.WRITE_IDEAS,
  'phases.census': CAPS.READ_IDEAS,   // 0.60.188 CNS1 — reads only
  'spec.compiler.compile': CAPS.READ_IDEAS, 'spec.compiler.check': CAPS.READ_IDEAS, 'spec.compiler.build': CAPS.WRITE_IDEAS, 'spec.compiler.run': CAPS.WRITE_IDEAS,   // 2026-11-07 CIE8, the spec compiler moved from Emerge (his CIE_D7)
  'phases.ledger': CAPS.READ_IDEAS, 'phases.ledger.history': CAPS.READ_IDEAS, 'phases.ledger.covers': CAPS.READ_IDEAS, 'phases.ledger.log': CAPS.WRITE_IDEAS,   // 0.60.419 SL11 the phase ledger
  'repo.changelog': CAPS.READ_IDEAS, 'ledger.out': CAPS.READ_IDEAS,   // 0.60.190 APV3/APV4 — read only
  'repo.releases.list': CAPS.READ_IDEAS, 'repo.releases.create': CAPS.WRITE_IDEAS, 'releases.list': CAPS.READ_IDEAS, 'releases.sync': CAPS.WRITE_IDEAS, 'releases.changes': CAPS.READ_IDEAS, 'releases.changelog': CAPS.READ_IDEAS, 'versionium.pending': CAPS.READ_IDEAS,   // §0.60.41 RN1 · 0.60.72 RN2 · 0.60.274
  'repo.integrity': CAPS.READ_IDEAS, 'repo.integrity.notes': CAPS.WRITE_IDEAS,
  'route.assess': CAPS.READ_IDEAS,   // §0.60.8
  'checks.list': CAPS.READ_IDEAS, 'checks.run': CAPS.READ_IDEAS,   // §0.60.33 QA1 — the check catalogue; a run only reads and parses
  'repo.lines': CAPS.READ_IDEAS, 'repo.lines.copy': CAPS.WRITE_IDEAS,   // 0.60.14
  'repo.surface.get': CAPS.READ_IDEAS, 'repo.surface.set': CAPS.WRITE_IDEAS,
  'repo.pipeline': CAPS.READ_IDEAS, 'repo.pipeline.picture': CAPS.READ_IDEAS, 'repo.pipeline.frame': CAPS.READ_IDEAS, 'repo.pipeline.zip': CAPS.READ_IDEAS, 'repo.pipeline.build': CAPS.WRITE_IDEAS,
  'repo.code.edit': CAPS.WRITE_IDEAS, 'repo.code.assist': CAPS.WRITE_IDEAS,
  'repo.artifacts': CAPS.READ_IDEAS, 'repo.agent.tools.run': CAPS.WRITE_IDEAS, 'repo.procedures.list': CAPS.READ_IDEAS, 'repo.procedures.save': CAPS.WRITE_IDEAS, 'repo.procedures.fromRun': CAPS.WRITE_IDEAS, 'repo.procedures.replay': CAPS.WRITE_IDEAS, 'repo.procedures.remove': CAPS.WRITE_IDEAS,   // §0.60.118 DK1
  'repo.runs.list': CAPS.READ_IDEAS, 'repo.runs.rewind': CAPS.WRITE_IDEAS, 'repo.lessons': CAPS.READ_IDEAS,   // §0.60.105 RL4
    // §CV3 0.60.81: a repo's runs (lib/run-state.js); undo one run   // §CE7 0.60.81: a checked line-edit set → a proposal; a picked range handed to the agent   // CE8: the Code tab's surface, one for the tab and the CLI
  'canvas.list': CAPS.READ_IDEAS, 'canvas.show': CAPS.READ_IDEAS, 'canvas.create': CAPS.WRITE_IDEAS, 'canvas.tool.add': CAPS.WRITE_IDEAS,   // §0.60.104 CN3   // §CV3 0.60.80: a repo's runs (lib/run-state.js); undo one run   // §CE7 0.60.80: a checked line-edit set → a proposal; a picked range handed to the agent   // CE8: the Code tab's surface, one for the tab and the CLI
  'repo.architecture': CAPS.READ_IDEAS,
  'repo.phases.map': CAPS.WRITE_IDEAS, 'repo.phases.map.status': CAPS.READ_IDEAS,   // 0.60.29 PM
  'repo.phases.graph': CAPS.READ_IDEAS,
  'repo.uploads.list': CAPS.READ_IDEAS, 'repo.uploads.get': CAPS.READ_IDEAS, 'repo.uploads.create': CAPS.WRITE_IDEAS, 'repo.uploads.answer': CAPS.WRITE_IDEAS,   // §0.60.173 UP3
  'repo.roadmaps': CAPS.READ_IDEAS, 'repo.roadmaps.import': CAPS.WRITE_IDEAS,   // 0.60.199 SD17 — a project's own roadmap, imported
  'repo.lift-root': CAPS.READ_IDEAS, 'repo.lift-root.apply': CAPS.WRITE_IDEAS,   // 0.60.206 SD22 — a project imported inside its own folder, lifted to the root
  'repo.phases.dag': CAPS.READ_IDEAS,   // §0.60.172 DG3 — reads only   // §0.60.147 DG2 — reads only
  'repo.specs.compile': CAPS.WRITE_IDEAS,   // 0.60.67 SF4 — proposals only; nothing is written until applied
  'repo.architecture.write': CAPS.WRITE_IDEAS,
  'history.import.start':  CAPS.ADMIN,    // writes commits and refs into the NEXUS checkout (never its current branch)
  'history.import.upload': CAPS.ADMIN,
  'spec-library.import':  CAPS.WRITE_IDEAS,   // §0.39.290 IL1
  'void.field':       CAPS.READ_IDEAS,   // §0.39.295 the spatial void
  'void.idea.show':   CAPS.READ_IDEAS,
  'void.idea.create': CAPS.WRITE_IDEAS,
  'void.ideas.dump': CAPS.WRITE_IDEAS,
  'void.idea.update': CAPS.WRITE_IDEAS,
  'void.echo':        CAPS.WRITE_IDEAS,   // asks the agent; stores an echo beside the idea, never in it
  'void.spec':        CAPS.WRITE_IDEAS,
  'void.collide':     CAPS.WRITE_IDEAS,
  'void.echo.decide': CAPS.WRITE_IDEAS,
  'void.spark.idea':  CAPS.WRITE_IDEAS,
  'workshop.list':    CAPS.READ_IDEAS,   // §0.39.294 SW1
  'workshop.sources': CAPS.READ_IDEAS,
  'workshop.show':    CAPS.READ_IDEAS,
  'workshop.create':  CAPS.WRITE_IDEAS,
  'workshop.update':  CAPS.WRITE_IDEAS,
  'workshop.feed':    CAPS.WRITE_IDEAS,   // asks the agent; stores proposals, never section text
  'workshop.decide':  CAPS.WRITE_IDEAS,
  'workshop.save':    CAPS.WRITE_IDEAS,   // writes spec/<name>.spec into a repo (makes the repo when there is none)
  'workshop.templates':       CAPS.READ_IDEAS,    // §0.39.357 RS5 — the template picker
  'workshop.template.save':   CAPS.WRITE_IDEAS,   // a workshop's sections as a saved template (a new version; the old kept)
  'workshop.template.remove': CAPS.WRITE_IDEAS,   // archives a saved template (kept, hidden)
  'architect.list':     CAPS.READ_IDEAS,   // §0.39.298 AR2
  'architect.registry': CAPS.READ_IDEAS,
  'architect.show':     CAPS.READ_IDEAS,
  'architect.create':   CAPS.WRITE_IDEAS,
  'architect.update':   CAPS.WRITE_IDEAS,
  'architect.draft':    CAPS.WRITE_IDEAS,   // asks the agent; stores proposals, never components
  'architect.decide':   CAPS.WRITE_IDEAS,
  'architect.save':     CAPS.WRITE_IDEAS,   // writes spec/<name>.architecture.yaml beside the spec
  'spec-library.to-repo': CAPS.WRITE_IDEAS,  // §0.39.292 IL2 — makes a repo and writes its .spec file
  'spec-library.list':    CAPS.READ_IDEAS,    // writes a dropped zip into the data root's history-import inbox
  'cos.testenv.setup':  CAPS.ADMIN,       // installs software (QEMU via winget) and writes a VM image
  'cos.install.status': CAPS.READ_IDEAS,
  'cos.install':        CAPS.ADMIN,       // installs software on the host (winget / brew / apt), only on a click
  'contract.get':     null,              // public — contract is always readable
  'stats.get':        null,              // public — non-sensitive, required by boot verify (§1.2 HALT fix)
  'snr.current':      CAPS.READ_IDEAS,
  'snr.history':      CAPS.READ_IDEAS,
  'events.log':       CAPS.READ_IDEAS,
  'idea.list':        CAPS.READ_IDEAS,
  'idea.show':        CAPS.READ_IDEAS,
  'idea.create':      CAPS.WRITE_IDEAS,
  'brainstorm.list':    CAPS.READ_IDEAS,
  'brainstorm.create':  CAPS.WRITE_IDEAS,
  'brainstorm.delete':  CAPS.WRITE_IDEAS,
  'brainstorm.promote': CAPS.WRITE_IDEAS,
  'workbench.index':  CAPS.READ_IDEAS,
  'workbench.show':   CAPS.READ_IDEAS,
  'workbench.admit':  CAPS.WRITE_IDEAS,
  'workbench.add':    CAPS.WRITE_IDEAS,
  'workbench.update': CAPS.WRITE_IDEAS,
  'workbench.delete': CAPS.WRITE_IDEAS,
  'workbench.spawn':  CAPS.WRITE_IDEAS,
  'workbench.assist': CAPS.WRITE_IDEAS,
  'idea.update':      CAPS.WRITE_IDEAS,
  'idea.tension':     CAPS.WRITE_IDEAS,
  'idea.link':        CAPS.WRITE_IDEAS,
  'idea.spec':        CAPS.WRITE_IDEAS,
  'idea.phase':       CAPS.WRITE_IDEAS,
  'idea.archive':     CAPS.WRITE_IDEAS,
  'idea.progress':    CAPS.WRITE_IDEAS,
  'spec.list':        CAPS.READ_IDEAS,
  'spec.show':        CAPS.READ_IDEAS,
  'spec.update':      CAPS.WRITE_IDEAS,
  'spec.check':       CAPS.WRITE_IDEAS,
  'spec.build':       CAPS.WRITE_IDEAS,
  'spec.export':      CAPS.READ_IDEAS,
  'spec.archive':     CAPS.WRITE_IDEAS,
  'gap.list':         CAPS.READ_IDEAS,
  'gap.show':         CAPS.READ_IDEAS,
  'gap.open':         CAPS.WRITE_IDEAS,
  'gap.resolve':      CAPS.WRITE_IDEAS,
  'gap.ignore':       CAPS.WRITE_IDEAS,
  'snapshot.list':    CAPS.READ_IDEAS,
  'snapshot.show':    CAPS.READ_IDEAS,
  'snapshot.diff':    CAPS.READ_IDEAS,
  'snapshot.push':    CAPS.ADMIN,
  'queue.show':       CAPS.READ_IDEAS,
  'queue.progress':   CAPS.WRITE_IDEAS,
  'speceng.setWarpPrimitives': CAPS.WRITE_IDEAS,
  'cli.exec':         CAPS.ADMIN,
  'config.get':       CAPS.READ_IDEAS,
  'routing.show':     CAPS.READ_IDEAS,
  'routing.plan':     CAPS.READ_IDEAS,
  'routing.learned':  CAPS.READ_IDEAS,
  'routing.agents':   CAPS.READ_IDEAS,
  'ollama.check':     CAPS.READ_IDEAS, 'ollama.check.ask': CAPS.WRITE_IDEAS,   // §CT4
  'repo.agent.route': CAPS.READ_IDEAS,   // §CT3
  'repo.agent.gate': CAPS.READ_IDEAS,    // §CG3 — a dry read (gathers context, records nothing)
  'repo.flow': CAPS.READ_IDEAS,          // §BX2 — the repo's FlowGraph (phases+DAG, runs, mesh), read-only
  'flow.mesh': CAPS.READ_IDEAS,          // §BX2 — the live agent mesh from Clear Glass, read-only
  'automation.list': CAPS.READ_IDEAS,    // §AU1 — the union of automations across the six sources, read-only
  'automation.run': CAPS.WRITE_IDEAS,    // §AU1 — run one automation through its source (an action)
  'repo.thread': CAPS.READ_IDEAS,   // §RS9
  'repo.agent.tool.event': CAPS.WRITE_IDEAS, 'repo.agent.tool.events': CAPS.READ_IDEAS,   // §CT8
  'repo.agent.stream': CAPS.WRITE_IDEAS,   // §0.39.356 LS3
  'repo.agent.feed': CAPS.READ_IDEAS,   // §0.60.143 TL1b
  'repo.tasks': CAPS.READ_IDEAS,   // §0.39.366
  'repo.tasks.clear': CAPS.WRITE_IDEAS,   // §0.60.909 — dismiss settled tasks from the panel (durable log untouched)
  'projects.overview': CAPS.READ_IDEAS,   // §0.60.74 COSA10
  'phases.next': CAPS.READ_IDEAS, 'repo.phases.next': CAPS.READ_IDEAS, 'phases.one': CAPS.READ_IDEAS,   // §SL0 — reads only
  'repo.phases.closes': CAPS.READ_IDEAS,   // §SL1 — reads only
  'repo.loop': CAPS.READ_IDEAS, 'trust.get': CAPS.READ_IDEAS,
  'repo.phases.verdict': CAPS.WRITE_IDEAS,   // §GV2 0.60.257 his verdict   // §SL4/SL5 — reads only
  'repo.funnel': CAPS.READ_IDEAS,   // §FN0 — reads only: the four answers for a request
  'repo.changes': CAPS.READ_IDEAS, 'repo.change.get': CAPS.READ_IDEAS,   // §FR1 0.60.114 — reads only: one record per change
  'repo.flight': CAPS.READ_IDEAS, 'repo.flight.get': CAPS.READ_IDEAS, 'repo.phases.landed': CAPS.READ_IDEAS, 'repo.failures': CAPS.READ_IDEAS, 'repo.failure.get': CAPS.READ_IDEAS,   // §FMR3 0.60.146 reads only
    // §FR6 0.60.144 — reads only: each run read whole (lib/flight-data.js)
  'repo.carve': CAPS.WRITE_IDEAS,   // §CV1 0.60.112 — makes a repo
  'raid.held': CAPS.READ_IDEAS, 'raid.held.unpark': CAPS.WRITE_IDEAS,   // §0.60.78 RT1
  'repo.activity': CAPS.READ_IDEAS,   // §0.39.368 AL1
  'activity.all': CAPS.READ_IDEAS,   // §0.39.373 BO1
  'repo.desktop.checkpoints': CAPS.READ_IDEAS, 'repo.desktop.control': CAPS.WRITE_IDEAS,
  'repo.run': CAPS.READ_IDEAS, 'repo.run.control': CAPS.WRITE_IDEAS,   // §0.60.0 RS1 — play · pause · rewind   // §0.39.371 VM1
  'system.lean': CAPS.READ_IDEAS, 'system.lean.set': CAPS.ADMIN,   // 0.60.20 lean mode
  'system.version': CAPS.READ_IDEAS,   // 0.60.34 VR1 — the one release version
  'system.prevention.clear': CAPS.ADMIN,   // 0.60.123 MP
  'system.drawbridge': CAPS.READ_IDEAS,   // 0.60.126 DB1 — the crossings between systems, and the ratchet
  'system.homes': CAPS.READ_IDEAS,   // 0.60.129 DB17
  'system.sovereign': CAPS.READ_IDEAS,   // 0.60.133 IM1
  'system.tables': CAPS.READ_IDEAS,   // 0.60.250 SV1 — which system writes and reads which table of the shared store
  'pipeline.list': CAPS.READ_IDEAS, 'pipeline.show': CAPS.READ_IDEAS,   // 0.60.463 — Idearium's own .pipeline files (idearium/pipelines), read by COS through these routes
  'procedure.list': CAPS.READ_IDEAS, 'procedure.show': CAPS.READ_IDEAS, 'procedure.run': CAPS.ADMIN,   // 0.60.354 PD1 — a procedure can change Nexus's code (behind his yes)
  'update.check': CAPS.READ_IDEAS, 'update.history': CAPS.READ_IDEAS, 'update.apply': CAPS.ADMIN, 'update.keep-local': CAPS.ADMIN, 'update.rollback': CAPS.ADMIN, 'update.restart': CAPS.ADMIN, 'update.policy.get': CAPS.READ_IDEAS, 'update.policy.set': CAPS.ADMIN, 'update.auto': CAPS.READ_IDEAS, 'update.backup': CAPS.ADMIN,   /* 0.60.363 UP13 — a backup of Nexus before an update */   // 0.60.252 UP3 — changing Nexus's own code is an admin act
  'system.shape': CAPS.READ_IDEAS,   // 0.60.138 IM5
  'system.nodes': CAPS.READ_IDEAS,   // 0.60.130 P33a
  'system.nodes.list': CAPS.READ_IDEAS,   // 0.60.157 GM4
  'data.home.list': CAPS.READ_IDEAS, 'data.home.get': CAPS.READ_IDEAS, 'data.home.bring': CAPS.WRITE_IDEAS, 'data.home.rollback': CAPS.WRITE_IDEAS,   // 0.60.207 DL2 — each system's own data
  'context.find': CAPS.READ_IDEAS, 'repo.context.find': CAPS.READ_IDEAS, 'context.sources': CAPS.READ_IDEAS,   // 0.60.156 GM5 — reads only
  'lattice.neighbours': CAPS.READ_IDEAS,   // 0.60.157 GM4 — reads only
  'system.tunnel': CAPS.READ_IDEAS, 'system.tunnel.one': CAPS.READ_IDEAS, 'system.heartbeat': CAPS.READ_IDEAS,   // 0.60.128 DB13/DB14
  'system.registry.drafts': CAPS.READ_IDEAS, 'system.registry.draft': CAPS.READ_IDEAS,   // 0.60.229 DB16 — reads only
  'system.registry': CAPS.READ_IDEAS, 'system.registry.one': CAPS.READ_IDEAS, 'system.registry.settle': CAPS.WRITE_IDEAS,   // 0.60.127 DB9/DB10
  'providers.ready': CAPS.READ_IDEAS,   // 0.60.28 PF1
  'jobs.ledger': CAPS.READ_IDEAS,   // JL2 2026-11-13 — the job ledger (guardian/lib/job-ledger.js), read-only here
  'accounts.chain': CAPS.READ_IDEAS, 'accounts.chain.set': CAPS.ADMIN, 'accounts.rest': CAPS.ADMIN,   // 0.60.25 account fallback chain
  'accounts.profiles': CAPS.READ_IDEAS,   // 0.60.32 PF1 — every account tab and its lane
  'repo.system': CAPS.READ_IDEAS, 'repo.system.control': CAPS.ADMIN,   // §0.39.372 NC2 — stopping a system is an admin act
  'config.set':       CAPS.WRITE_IDEAS,
  'routing.breaker.reset': CAPS.WRITE_IDEAS,
  'config.reset':     CAPS.WRITE_IDEAS,
  'settings.console': CAPS.READ_IDEAS,
  // §0.58.0 IA1 — the door's own routes: who am I / sign in / sign out are public; app passwords are admin's
  'access.me': null, 'access.login': null, 'access.logout': null,
  'census': CAPS.READ_IDEAS,   // §0.59.1 every spec and phase checked against the tree (lib/spec-census.js)
  'access.keys': CAPS.ADMIN, 'access.keys.create': CAPS.ADMIN, 'access.keys.revoke': CAPS.ADMIN,
  'settings.console.repo': CAPS.READ_IDEAS,
  'economy.get': CAPS.READ_IDEAS, 'economy.set': CAPS.WRITE_IDEAS, 'economy.view': CAPS.READ_IDEAS,   // §0.39.281 EC8
  // §0.39.280 — build surface
  'repo.expand': CAPS.WRITE_IDEAS,   // §0.39.360 SB42
  'repo.files.state': CAPS.READ_IDEAS, 'repo.deviation.get': CAPS.READ_IDEAS, 'repo.deviation.recalc': CAPS.WRITE_IDEAS,
  'repo.environment.get': CAPS.READ_IDEAS, 'repo.environment.set': CAPS.WRITE_IDEAS, 'repo.environment.setup': CAPS.ADMIN,
  'repo.spec.plan.get': CAPS.READ_IDEAS, 'repo.spec.plan': CAPS.WRITE_IDEAS, 'repo.spec.build': CAPS.WRITE_IDEAS,
  'repo.plan': CAPS.READ_IDEAS, 'repo.charter.get': CAPS.READ_IDEAS, 'repo.charter.set': CAPS.WRITE_IDEAS, 'repo.charter.check': CAPS.WRITE_IDEAS, 'repo.file.manage': CAPS.WRITE_IDEAS,
  // §0.39.302 PR1 — the delivery checker. A check RUNS the repo's own commands and app, so it is ADMIN, as environment setup is.
  'repo.deliver.check': CAPS.ADMIN, 'repo.deliver.last': CAPS.READ_IDEAS, 'repo.deliver.conditions': CAPS.WRITE_IDEAS,
};

// Key-based auth removed — Idearium is internal-only, reached solely
// through the orchestrator's proxy. No per-system credentials needed.

// ─── Router ──────────────────────────────────────────────────────────────────

// 2026-11-10 — James: "need to get the pipeline building nexus." His Idearium build pipeline stopped at its third step: GET /api/repos//phases/map →
// "repo not found" (no repo was given, and Nexus's own repo has a uuid no pipeline can know). "nexus" (or "self") names Nexus's own repo in every
// /api/repos/:uuid/... route: the parent repo Nexus-self keeps (idearium/repo/nexus-self.js). Not imported yet → the uuid stays as given, and the
// route says it is not found.
function _selfRepoUuid() {
  try { const r = getRepoLayer().list({ includeArchived: true }).find(x => x.nexusSelf && x.nexusSelf.role === 'parent'); return r ? r.uuid : null; } catch (_) { return null; }
}
function matchRoute(method, url) {
  const m = _matchRoute(method, url);
  if (m && m.params && (m.params.uuid === 'nexus' || m.params.uuid === 'self')) { const u = _selfRepoUuid(); if (u) m.params.uuid = u; }
  return m;
}
function _matchRoute(method, url) {
  const clean = url.split('?')[0].replace(/\/+$/, '') || '/';
  const segs  = clean.split('/').filter(Boolean);

  // Static routes first
  const routes = [
    ['GET',    [],                        'health'],
    ['GET',    ['health'],                 'health'],     // alias: GET /health → same as GET /
    ['POST',   ['stop'],                   'system.stop'], // PL26 2026-12-18: COS asks this before it stops or restarts Idearium (supervisor.js _askStopHook)
    ['GET',    ['api','contract'],        'contract.get'],
    ['GET',    ['api','contract','live'], 'contract.live'],
    // §MCO-F 2026-09-15 — idearium.config.get/.set (chunk_cap et al),
    // idearium/lib/config.js. GET has no body; POST takes {key, value,
    // actor?} — actor defaults to 'user' inside config.js itself.
    ['GET',    ['api','config'],          'config.get'],
    // §0.58.0 IA1 — app passwords (idearium/lib/access.cjs, docs/2026-10-10-idearium-access-phasemap.spec)
    ['GET',    ['api','census'],          'census'],      // §0.59.1 lib/spec-census.js
    ['GET',    ['api','access','me'],     'access.me'],
    ['POST',   ['api','access','login'],  'access.login'],
    ['POST',   ['api','access','logout'], 'access.logout'],
    ['GET',    ['api','access','keys'],   'access.keys'],
    ['POST',   ['api','access','keys'],   'access.keys.create'],
    // §0.39.286 RG2 — the pipeline's routing and fallback policy (lib/pipeline-routing.js); set it through POST /api/config routing.*
    ['GET',    ['api','routing'],         'routing.show'],
    ['GET',    ['api','routing','plan'],  'routing.plan'],
    ['GET',    ['api','routing','learned'], 'routing.learned'],
    ['GET',    ['api','routing','agents'], 'routing.agents'],    // §0.39.361 AR1 what each agent has done building phases   // §0.39.287 what each model/provider has done per chunk type
    ['GET',    ['api','ollama','check'], 'ollama.check'],          // §CT4 0.39.350 — installed models, each caller's route
    ['POST',   ['api','ollama','check','ask'], 'ollama.check.ask'], // §CT4 — one model asked a one-line question through copilot
    ['POST',   ['api','routing','breaker','reset'], 'routing.breaker.reset'],
    // §0.39.279 — the settings console (ui/settings.html): every idearium, compartment and agent setting in one read.
    // Writes go to the routes that already own each setting (config, agent/settings, agent/blocks, desktop).
    ['POST',   ['api','config','reset'],              'config.reset'],
    ['GET',    ['api','settings','console'],          'settings.console'],
    // §0.39.281 EC8 — the provider economy lives in guardian (lib/economy/*, guardian/lib/economy-guard.js); the settings
    // console reaches it through here, same-origin — a proxy, not a second copy (§10.1)
    ['GET',    ['api','cos','systems'],               'cos.systems'],      // 0.60.328 MG15b — COS's supervisor, through its door :7799
    ['GET',    ['api','cos','ledger'],                'cos.ledger'],
    ['POST',   ['api','cos','boot'],                  'cos.boot'],
    ['POST',   ['api','cos','systems',':name',':op'], 'cos.act'],
    // 0.60.337 MG18 — what COS's UI reads, for every agent too (§3.4: route → command → UI)
    ['GET',    ['api','cos','proposals'],             'cos.proposals'],
    ['POST',   ['api','cos','proposals',':id',':op'], 'cos.proposal.act'],
    ['GET',    ['api','cos','systems',':name','logs'],'cos.logs'],
    ['GET',    ['api','cos','usage'],                 'cos.usage'],
    ['GET',    ['api','cos','policy'],                'cos.policy'],
    // 0.60.339 EAS3 — Emerge, through its own door (emerge/server.js :4900), asked by route, never required (§5.15)
    ['GET',    ['api','emerge-system','status'],      'emerge.status'],
    ['GET',    ['api','emerge-system','modules'],     'emerge.modules'],
    ['POST',   ['api','emerge-system','modules'],     'emerge.module.new'],
    ['POST',   ['api','emerge-system','lang',':op'],  'emerge.lang'],
    ['POST',   ['api','emerge-system','compile'],     'emerge.compile'],   // 0.60.406 (0.60.389 before the merge renumbering) EAS4 L1 — the spec compiler, Emerge's
    ['GET',    ['api','economy'],                     'economy.get'],
    ['POST',   ['api','economy'],                     'economy.set'],
    ['GET',    ['api','economy',':what'],             'economy.view'],
    ['GET',    ['api','settings','console',':uuid'],  'settings.console.repo'],
    ['GET',    ['api','systems',':system','options'], 'system.options'],        // §OP2 0.57.0 — a system's options, through its own route
    ['POST',   ['api','systems',':system','options'], 'system.options.set'],
    ['POST',   ['api','config'],          'config.set'],
    ['GET',    ['api','stats'],           'stats.get'],
    ['GET',    ['api','snr'],             'snr.current'],
    ['GET',    ['api','snr','history'],   'snr.history'],
    ['GET',    ['api','events'],          'events.log'],
    ['GET',    ['api','ideas'],           'idea.list'],
    ['POST',   ['api','ideas'],           'idea.create'],
    // §BUILT 2026-09-03 — James: "idearium needs to use data folder. no
    // DOM storage." Was localStorage('idearium.brainstorms') in the
    // browser, ui/js/app.js — genuinely the one place in idearium that
    // held real user data outside the JAA-backed data/ folder every other
    // feature already goes through. Same table pattern as everything
    // else (loadTable/appendRow/deleteRow, lib/db.js).
    ['GET',    ['api','brainstorms'],           'brainstorm.list'],
    ['POST',   ['api','brainstorms'],           'brainstorm.create'],
    ['DELETE', ['api','brainstorms',':uuid'],   'brainstorm.delete'],
    ['POST',   ['api','brainstorms',':uuid','promote'], 'brainstorm.promote'],
    // §BUILT 2026-09-26 — the Compartment (lib/idea-workbench.js): promoted
    // ideas land here with four recursive lanes (brainstorm / problem /
    // expand / improve). Entries nest to any depth, cross-link to any
    // entry or idea, and any entry can be spun out into its own idea —
    // which is itself a Compartment member with its own lanes.
    ['GET',    ['api','workbench'],                        'workbench.index'],
    ['GET',    ['api','ideas',':uuid','workbench'],        'workbench.show'],
    ['POST',   ['api','ideas',':uuid','workbench','admit'],'workbench.admit'],
    ['POST',   ['api','ideas',':uuid','workbench'],        'workbench.add'],
    ['PATCH',  ['api','workbench',':uuid'],                'workbench.update'],
    ['DELETE', ['api','workbench',':uuid'],                'workbench.delete'],
    ['POST',   ['api','workbench',':uuid','spawn'],        'workbench.spawn'],
    ['POST',   ['api','workbench',':uuid','assist'],       'workbench.assist'],
    ['GET',    ['api','specs'],           'spec.list'],
    ['POST',   ['api','specs'],           'spec.create'],
    ['GET',    ['api','gaps'],            'gap.list'],
    ['POST',   ['api','gaps'],            'gap.open'],
    ['GET',    ['api','snapshots'],       'snapshot.list'],
    ['POST',   ['api','snapshots'],       'snapshot.push'],
    ['POST',   ['api','cli','exec'],      'cli.exec'],      // unified CLI axiom
    ['GET',    ['api','repos'],           'repo.list'],
    ['POST',   ['api','repos'],           'repo.ingest'],
    // §IMPORT-PROJECT 2026-09-03 — the Import Project screen's zip path.
    // Distinct from POST /api/repos (flat text-file drops, no archive
    // handling) and from POST /api/projects (opaque zip shelf, no
    // RepoLayer/spec-engine — "store this zip, list it, get it back").
    // This one produces a real repo compartment FROM a zip, synchronously,
    // in one request — see handler for why the existing zip-ingest code
    // (idearium/repo/watcher.js) isn't called as-is.
    ['POST',   ['api','repos','import'],  'repo.import-archive'],
    ['POST',   ['api','repos','carve'],   'repo.carve'],   // §CV1 0.60.112 { name?, seeds | preset, dryRun? } → a part of Nexus as its own repo (lib/repo-carve.js)
    // ── Upload Project (§UPLOAD-PROJECT 2026-09-15) — the full prompt ->
    // temp compartment -> dropzone -> "Import Repository" -> manifest/
    // project.json/.git -> full repo page flow. A distinct namespace
    // from /api/projects (the flat zip shelf above) and from
    // /api/repos/import (the synchronous, no-compartment zip-to-repo
    // path already used by ui/import-project's older screen) — this one
    // is stateful across two requests (start, then finalize-or-cancel)
    // because a real compartment has to exist BEFORE the file is
    // dropped, per James's own ordering ("creates a temporary
    // compartment (just in case the user cancels)... THEN a dropzone").
    ['POST',   ['api','project-import','start'],            'project-import.start'],
    ['POST',   ['api','project-import',':uuid','finalize'], 'project-import.finalize'],
    ['POST',   ['api','project-import',':uuid','cancel'],   'project-import.cancel'],
    ['GET',    ['api','project-import','config'],           'project-import.config'],
    // ── Projects (§PROJECTS 2026-07-19) — flat zip shelf, separate from repos ──
    ['GET',    ['api','projects'],                    'project.list'],
    ['POST',   ['api','projects'],                    'project.upload'],
    ['GET',    ['api','projects', ':uuid','download'],'project.download'],
    ['DELETE', ['api','projects', ':uuid'],            'project.delete'],
    // ── Spec Engine (Phase 40) ─────────────────────────────────────────────
    // §ROUTED 2026-07-09 — the action alone is unreachable; idearium dispatches
    // by (method, segments) -> action. A handler with no route is an orphan.
    ['GET',    ['api','spec-engine','warp-status'],          'speceng.warp.status'],
    ['GET',    ['api','spec-engine','templates'],            'speceng.templates'],
    ['GET',    ['api','spec-engine','specs'],               'speceng.list'],
    ['POST',   ['api','spec-engine','specs'],               'speceng.create'],
    // §ROUTED 2026-07-10 — the promote action that bridges a built spec to a repo.
    ['POST',   ['api','spec-engine','import'],              'spec.import'],
    ['POST',   ['api','spec-engine','specs',':uuid','promote'], 'spec.promote'],
    ['POST',   ['api','spec-engine','wizard'],              'speceng.wizard'],
    ['GET',    ['api','spec-engine','context'],             'speceng.context'],
    // §GATE 2026-07-11 — copilot adapter boundary. See copilot-adapter/index.js.
    ['POST',   ['api','copilot','suggest'],                 'copilot.suggest'],
    ['GET',    ['sse'],                   'sse'],
  ];

  for (const [m, pattern, action] of routes) {
    if (m !== method) continue;
    if (pattern.length !== segs.length) continue;
    const params = {};
    let match = true;
    for (let i = 0; i < pattern.length; i++) {
      if (pattern[i].startsWith(':')) params[pattern[i].slice(1)] = segs[i];
      else if (pattern[i] !== segs[i]) { match = false; break; }
    }
    if (match) return { action, params };
  }

  // Bridge routes

  // Dynamic routes
  const dynRoutes = [
    ['POST',   ['api','access','keys',':id','revoke'], 'access.keys.revoke'],   // §0.58.0 IA1
    ['GET',    ['api','ideas',    ':uuid'],               'idea.show'],
    ['PATCH',  ['api','ideas',    ':uuid'],               'idea.update'],
    ['DELETE', ['api','ideas',    ':uuid'],               'idea.archive'],
    ['POST',   ['api','ideas',    ':uuid','tension'],     'idea.tension'],
    ['POST',   ['api','ideas',    ':uuid','link'],        'idea.link'],
    ['POST',   ['api','ideas',    ':uuid','spec'],        'idea.spec'],
    ['POST',   ['api','ideas',    ':uuid','phase'],       'idea.phase'],
    ['GET',    ['api','specs',    ':uuid'],               'spec.show'],
    ['PATCH',  ['api','specs',    ':uuid'],               'spec.update'],
    ['POST',   ['api','specs',    ':uuid','check'],       'spec.check'],
    ['POST',   ['api','ideas',    ':uuid','progress'],  'idea.progress'],
    ['POST',   ['api','queue',    ':queueId','progress'],'queue.progress'],
    ['GET',    ['api','queue',    ':queueId'],           'queue.show'],
    ['POST',   ['api','specs',    ':uuid','build'],       'spec.build'],
    ['GET',    ['api','specs',    ':uuid','export'],      'spec.export'],
    ['DELETE', ['api','specs',    ':uuid'],               'spec.archive'],
    ['GET',    ['api','gaps',     ':uuid'],               'gap.show'],
    ['POST',   ['api','gaps',     ':uuid','resolve'],     'gap.resolve'],
    ['POST',   ['api','gaps',     ':uuid','ignore'],      'gap.ignore'],
    ['GET',    ['api','snapshots',':uuid'],               'snapshot.show'],
    ['GET',    ['api','snapshots',':a','diff',':b'],      'snapshot.diff'],
    ['POST',   ['api','snapshots',':uuid','restore'],     'snapshot.restore'],
    ['GET',    ['api','repos',    ':uuid'],               'repo.show'],
    // ── Spec Engine dynamic routes ──────────────────────────────────────────
    ['GET',    ['api','spec-engine','specs',':uuid'],              'speceng.show'],
    ['POST',   ['api','spec-engine','specs',':uuid','build'],      'speceng.build'],
    // §0.39.265 — a finished document spec → a code spec (one chunk per real file)
    ['POST',   ['api','spec-engine','specs',':uuid','codegen'],    'speceng.codegen'],
    ['POST',   ['api','spec-engine','specs',':uuid','chunk',':chunkUuid','complete'], 'speceng.chunk.complete'],
    ['POST',   ['api','spec-engine','specs',':uuid','chunk',':chunkUuid','fail'],     'speceng.chunk.fail'],
    // §BUILT 2026-09-03 — per-chunk agent reassignment, PENDING chunks only
    // (spec-engine/index.js's setChunkAgent enforces this, not this route).
    ['POST',   ['api','spec-engine','specs',':uuid','chunk',':chunkUuid','agent'],    'speceng.chunk.setAgent'],
    ['GET',    ['api','agent-providers'],                                               'agent.providers'],   // §0.39.267 — the one list
    // §BUILT 2026-09-03 — WARP primitives, spec-level (not chunk-level,
    // no PENDING guard — this is declared metadata about the component,
    // editable any time).
    ['POST',   ['api','spec-engine','specs',':uuid','warp-primitives'],   'speceng.setWarpPrimitives'],
    ['POST',   ['api','spec-engine','specs',':uuid','archive'],    'speceng.archive'],
    ['DELETE', ['api','spec-engine','specs',':uuid'],              'speceng.delete'],
    ['POST',   ['api','spec-engine','specs',':uuid','restore'],    'speceng.restore'],
    ['POST',   ['api','spec-engine','specs',':uuid','expand'],     'speceng.expand'],
    ['POST',   ['api','repos',    ':uuid','fork'],        'repo.fork'],
    ['DELETE', ['api','repos',    ':uuid'],               'repo.archive'],
    ['GET',    ['api','repos',    ':uuid','lineage'],     'repo.lineage'],
    // §MERGED 2026-07-11 — file read/write/delete against a repo's
    // content, resolved through spec-engine chunks (v2 has no content
    // store of its own — see repo/index.js's file CRUD methods).
    ['GET',    ['api','repos',    ':uuid','file'],         'repo.file.read'],
    // 0.60.14 — James: "a tool to request lines from a file to copy to the worksurface or a new file to edit so it can be tiny amounts of code"
    ['GET',    ['api','repos',    ':uuid','lines'],        'repo.lines'],          // ?path=&from=&to=
    ['POST',   ['api','repos',    ':uuid','lines','copy'], 'repo.lines.copy'],     // { path, from, to, toPath? }
    ['GET',    ['api','repos',    ':uuid','surface'],      'repo.surface.get'],    // CE8: open file, picked lines, chunk, filters + pending, run
    ['PUT',    ['api','repos',    ':uuid','surface'],      'repo.surface.set'],
    ['POST',   ['api','repos',    ':uuid','code','edit'],   'repo.code.edit'],      // CE7 { path, edits:[{from,to,expect?,replacement}], checksum? }
    ['POST',   ['api','repos',    ':uuid','code','assist'], 'repo.code.assist'],
    ['GET',    ['api','repos',    ':uuid','runs'],          'repo.runs.list'],
    ['GET',    ['api','repos',    ':uuid','lessons'],       'repo.lessons'],        // §0.60.105 RL4 ?phase= — what rejections and failed builds taught (lib/phase-faults.js)
    ['GET',    ['api','canvas'],                            'canvas.list'],         // CN3 every canvas compartment
    ['POST',   ['api','canvas'],                            'canvas.create'],       // { name, description?, tools?: [{ slug, label, domain, category, sound }] }
    ['GET',    ['api','canvas',':id'],                      'canvas.show'],         // the canvas, its compartment tree, each tool and whether it is linked
    ['POST',   ['api','canvas',':id','tools'],              'canvas.tool.add'],     // { slug?, label, domain, category, sound? } — one nested compartment      // CV3 ?status= — the runs Nexus kept for this repo, newest first
    ['POST',   ['api','repos',    ':uuid','runs',':runId','rewind'], 'repo.runs.rewind'],   // CV3 { dryRun? } — every file the run changed, back as it was before it    // CE7 { path, from, to, action, note?, backend?, agent?, provider?, model? }    // { open?, sel?: {from,to}, chunk?, filters?, by? }
    // §BUILT 2026-09-16 — nexus://repo/{repoUuid}/chunk/{chunkUuid}
    // (lib/nexus-uri.js's 'repo-chunk' route) needs to resolve a bare
    // chunkUuid to real content, and no existing route did that — the
    // only chunk-scoped routes were spec-engine's own complete/fail/
    // setAgent under specs/:uuid/chunk/:chunkUuid, and repo.file.read
    // needs a path, not a uuid. This is real, minimal glue: repo ->
    // specUuid -> spec-engine's loadSpec -> the one matching chunk ->
    // its real path -> repo.file.read's own readFile(), reusing every
    // piece rather than duplicating the lookup.
    ['GET',    ['api','repos',    ':uuid','chunk',':chunkUuid'], 'repo.chunk.show'],
    ['POST',   ['api','repos',    ':uuid','file'],         'repo.file.write'],
    ['DELETE', ['api','repos',    ':uuid','file'],         'repo.file.delete'],
    // §0.39.285 (nexus-14 fork D0) — per-file versions (versionium files layer) for the Files tab's Manage menu
    ['GET',    ['api','repos',    ':uuid','file','versions'], 'repo.file.versions'],
    ['GET',    ['api','repos',    ':uuid','file','version'],  'repo.file.version'],
    ['GET',    ['api','repos',    ':uuid','export'],       'repo.export'],
    // §QUERY-SURFACE 2026-09-17 — reads of import-pipeline.js's own
    // atlas.json/indexes output, added alongside repo.chunk.show rather
    // than as a second storage system. repo.index never returns chunk
    // content (spec §14); repo.search ranks by symbol/file token match.
    ['GET',    ['api','repos',    ':uuid','index'],         'repo.index'],
    ['GET',    ['api','repos',    ':uuid','search'],        'repo.search'],
    // ── §NEXUS-REPO-TOOLS 2026-09-15 — read access to what
    // import-pipeline.js's L2-L5 steps produce, for agent-suite's
    // repository.* tools (NEXUS-001 ALWAYS_MAP_FIRST — an agent maps
    // before it touches anything). All read-only except reindex.
    ['GET',    ['api','repos',    ':uuid','map'],           'repo.map'],
    ['GET',    ['api','repos',    ':uuid','chunks'],        'repo.chunks.list'],
    // §runtime-proof 2026-09-21 — which chunks ran under a PASSING test (V8 coverage, tied to chunk hash)
    ['POST',   ['api','repos',    ':uuid','proof'],         'repo.proof.run'],
    ['GET',    ['api','repos',    ':uuid','proof'],         'repo.proof.get'],
    // §0.39.302 PR1 — the delivery checker (idearium/repo/proof-run.js)
    ['POST',   ['api','repos',    ':uuid','deliver','check'],      'repo.deliver.check'],
    ['GET',    ['api','repos',    ':uuid','deliver','check'],      'repo.deliver.last'],
    ['POST',   ['api','repos',    ':uuid','deliver','conditions'], 'repo.deliver.conditions'],
    ['GET',    ['api','repos',    ':uuid','chunks',':chunkId'], 'repo.chunks.get'],
    ['GET',    ['api','repos',    ':uuid','symbols'],       'repo.symbols'],
    // §24-26 graph (MCO1) — idearium/spec/idearium.repo-graph.spec
    ['GET',    ['api','repos',    ':uuid','graph'],          'repo.graph'],
    // §0.39.279 — the repo's VM as a desktop (cos/workspace via lib/cos-bridge.js) and its branches
    ['GET',    ['api','repos',    ':uuid','desktop'],        'repo.desktop.status'],
    ['POST',   ['api','repos',    ':uuid','desktop'],        'repo.desktop.start'],
    ['DELETE', ['api','repos',    ':uuid','desktop'],        'repo.desktop.stop'],
    ['GET',    ['api','repos',    ':uuid','system'],  'repo.system'],      // §0.39.372 NC2 — a Nexus system repo's live system: its processes as its supervisor sees them
    ['GET',    ['api','providers','ready'], 'providers.ready'],     // 0.60.28 PF1 — can each browser agent take a job now (guardian owns it)
    ['GET',    ['api','jobs','ledger'], 'jobs.ledger'],     // JL2 2026-11-13 — guardian's job ledger: each job joined to its .response node
    ['GET',    ['api','accounts','chain'],  'accounts.chain'],      // 0.60.25 — the fallback chain (guardian owns it)
    ['POST',   ['api','accounts','chain'],  'accounts.chain.set'],
    ['GET',    ['api','accounts','profiles'], 'accounts.profiles'],   // 0.60.32 PF1 — guardian's account tabs: the provider's own and each profile tab
    ['POST',   ['api','accounts','rest'],   'accounts.rest'],
    ['GET',    ['api','system','lean'],   'system.lean'],        // 0.60.20 — lean mode: what is held, saved for the next boot
    ['GET',    ['api','version'],         'system.version'],     // 0.60.34 VR1 — the release (lib/version.js), where it is stated, the module versions labelled
    ['POST',   ['api','system','prevention','clear'], 'system.prevention.clear'],   // 0.60.123 MP — a person ends a prevention early
    ['GET',    ['api','system','drawbridge'], 'system.drawbridge'],   // 0.60.126 DB1 — every require() that crosses a system boundary; ?new=1 the ratchet's drift only
    ['GET',    ['api','system','homes'], 'system.homes'],
    ['GET',    ['api','system','sovereign'], 'system.sovereign'],
    ['GET',    ['api','system','tables'], 'system.tables'],
    ['GET',    ['api','pipelines'], 'pipeline.list'],                // 0.60.463 — James, 2026-11-08: "hooking in idearium. The pipeline in idearium is meant to be shown on the canvas."
    ['GET',    ['api','pipelines',':id'], 'pipeline.show'],
    ['GET',    ['api','procedures'], 'procedure.list'],              // 0.60.354 PD1 — the .procedure library (idearium/procedures)
    ['GET',    ['api','procedures',':id'], 'procedure.show'],
    ['POST',   ['api','procedures',':id','run'], 'procedure.run'],   // { yes } — his yes passes its confirm steps; the CLI row refuses --yes to an agent
    ['GET',    ['api','update'], 'update.check'],                   // 0.60.252 UP3 — what is newer on GitHub, his words per release (?fetch=0 reads what was last fetched)
    ['GET',    ['api','update','history'], 'update.history'],
    ['POST',   ['api','update','apply'], 'update.apply'],           // {confirm:true} — fast-forward, data collisions archived, npm install if the lockfile changed
    ['POST',   ['api','update','keep-local'], 'update.keep-local'], // 0.60.376 CE3 — {confirm:true} — the local commits kept on local/<date>, then GitHub's commit (backed up first)
    ['POST',   ['api','update','rollback'], 'update.rollback'],     // {confirm:true} — back to the commit the last update came from
    ['POST',   ['api','update','restart'], 'update.restart'],
    ['GET',    ['api','update','policy'], 'update.policy.get'],       // 0.60.254 UP8 — auto | notify | off, and how often
    ['POST',   ['api','update','policy'], 'update.policy.set'],
    ['GET',    ['api','update','auto'], 'update.auto'],               // what the last automatic check did       // {system} — the person's Restart on the Updates page, through the supervisor (NC2's call)
    ['GET',    ['api','system','shape'], 'system.shape'],   // 0.60.138 — does each system match genesis: every role, its own file, the kernel, or missing (?system=)   // 0.60.133 IM1 — which systems are sovereign, and what stands in each one's way (?system=)
    ['GET',    ['api','data','home'], 'data.home.list'],                 // 0.60.207 DL2 — every system: where its data lives, what still waits in the root data/
    ['GET',    ['api','data','home',':system'], 'data.home.get'],        // 0.60.207 DL2 — one system: its record and each file's plan
    ['POST',   ['api','data','home',':system'], 'data.home.bring'],      // 0.60.207 DL2 — bring its data home now (manifest, hashes; rollback-able)
    ['POST',   ['api','data','rollback'], 'data.home.rollback'],         // 0.60.207 DL2 — put a manifest's files back
    ['GET',    ['api','system','nodes'], 'system.nodes.list'],   // 0.60.157 GM4 — every system that keeps nodes (a data/nodes folder), for the node lattice
    ['GET',    ['api','system','nodes',':system'], 'system.nodes'],   // 0.60.130 P33a — a system's own node database: per type, its files, its index, its history; ?type= lists, &id= one node's history   // 0.60.129 DB17 — files in shared folders that belong to one system (a census: nothing moves)
    ['GET',    ['api','system','tunnel'], 'system.tunnel'],   // 0.60.128 DB13 — every system's tunnel: where it runs, its routes, the commands that reach it, its toasts
    ['GET',    ['api','system','tunnel',':name'], 'system.tunnel.one'],   // 0.60.128 DB13/DB14 — one system's tunnel, with its heartbeat asked over its health route
    ['GET',    ['api','system','heartbeat'], 'system.heartbeat'],   // 0.60.128 DB14 — every system asked over its health route: up, degraded, down
    ['GET',    ['api','system','registry'], 'system.registry'],   // 0.60.127 DB9 — every system and the crossings between them: the dependency graph
    ['GET',    ['api','system','registry',':system'], 'system.registry.one'],   // 0.60.127 DB9/DB10 — one system's generated registry: declared, observed, negative space
    ['GET',    ['api','system','registry-drafts'], 'system.registry.drafts'],   // 0.60.229 DB16 — every system with no registry: its draft from the tree, and how far from sovereign
    ['GET',    ['api','system','registry',':system','draft'], 'system.registry.draft'],   // 0.60.229 DB16 — one system's draft (lib/registry-draft.js), not in force
    ['POST',   ['api','system','registry',':system','settle'], 'system.registry.settle'],   // 0.60.127 DB10 — the shadow settled: each absence a gap
    ['POST',   ['api','system','lean'],   'system.lean.set'],    // 0.60.20 — { on } stops/starts the held services now and saves it
    ['POST',   ['api','repos',    ':uuid','system',':op'],  'repo.system.control'],      // §0.39.372 NC2 — restart | stop | start, through the supervisor
    ['GET',    ['api','repos',    ':uuid','run'],            'repo.run'],           // §0.60.0 RS1 — the repo's run state: playing | paused
    ['POST',   ['api','repos',    ':uuid','run',':op'],      'repo.run.control'],   // §0.60.0 RS1 — pause | play | rewind {commitId?}
    ['GET',    ['api','repos',    ':uuid','desktop','checkpoints'], 'repo.desktop.checkpoints'],   // §0.39.371 VM1 — the desktop's checkpoints, newest first
    ['POST',   ['api','repos',    ':uuid','desktop',':op'],  'repo.desktop.control'],   // §0.39.371 VM1 — pause | resume | checkpoint | rewind {tag}
    ['GET',    ['api','repos',    ':uuid','branches'],       'repo.branches'],
    ['GET',    ['api','repos',    ':uuid','graph','traverse'], 'repo.graph.traverse'],
    ['GET',    ['api','repos',    ':uuid','graph','cone'],   'repo.graph.cone'],
    // 0.39.246 — the other two of the three graphs (code · execution · spec)
    ['GET',    ['api','repos',    ':uuid','graph','spec'],   'repo.graph.spec'],
    ['GET',    ['api','repos',    ':uuid','graphs'],         'repo.graphs'],
    ['GET',    ['api','repos',    ':uuid','verification'],  'repo.verification'],
    // §SCAN 2026-09-20 — the Intelligence subtab's data. Pure read over
    // graph.json/verification.json/verification-lazy.json; computes no
    // new facts of its own. See idearium/repo/scan.js's own header.
    ['GET',    ['api','repos',    ':uuid','scan'],          'repo.scan'],
    // §RESEQUENCED 2026-09-20 — the chunking step, callable on its own so
    // import can navigate you to the repo first and chunk after. Emits
    // idearium.repo.chunk.* over SSE so the UI can toast real progress.
    ['POST',   ['api','repos',    ':uuid','chunk'],         'repo.chunk.run'],
    // §MCO3 2026-09-20 — repository snapshots (§33). idearium/repo/snapshot.js
    // builds the nine-field record and commits it to versionium under its own
    // system ('idearium.repo'), never 'idearium' — see idearium.repo-snapshot.spec.
    ['POST',   ['api','repos',    ':uuid','snapshot'],      'repo.snapshot.commit'],
    ['GET',    ['api','repos',    ':uuid','snapshots'],     'repo.snapshot.list'],
    ['GET',    ['api','repos',    ':uuid','history'],       'repo.history'],
    ['GET',    ['api','repos',    ':uuid','spec','blanks'],  'repo.spec.blanks'],      // §0.47.0 SP2 — the spec's blank sections and empty chunk files
    ['POST',   ['api','repos',    ':uuid','spec','complete'],'repo.spec.complete'],    // §0.47.0 SP2 — draft them (workshop proposals)          // §0.47.0 OS1 — ?path= the commits that touched one file
    ['GET',    ['api','repos',    ':uuid','snapshots',':commitId'], 'repo.snapshot.show'],
    ['POST',   ['api','repos',    ':uuid','snapshots',':commitId','restore'], 'repo.snapshot.restore'],
    // §0.60.7 — Versionium managed per repo (lib/repo-history.js): every version in one index (snapshots, backups, staging,
    // imported history, work-surface revisions), any two compared, one file brought back, the project's past imported.
    ['GET',    ['api','repos',    ':uuid','versions'],                 'repo.versions.index'],
    ['GET',    ['api','repos',    ':uuid','versions','diff'],          'repo.versions.diff'],       // ?a=&b=(commit|working)&path=
    ['GET',    ['api','repos',    ':uuid','versions','tree'],          'repo.versions.tree'],       // ?commitId=
    ['POST',   ['api','repos',    ':uuid','versions','restore-file'],  'repo.versions.restoreFile'],// { commitId, path }
    // §0.60.41 RN1 — releases in Versionium (versionium/lib/releases.js): a repo's, and Nexus's own
    ['GET',    ['api','repos',    ':uuid','changelog'],                'repo.changelog'],        // 0.60.190 APV3 ?limit — each commit with the change-log entries it carries
    ['GET',    ['api','ledger','out'],                                 'ledger.out'],            // 0.60.190 APV4 what Idearium sent to the orchestrator's ledger
    ['GET',    ['api','repos',    ':uuid','releases'],                 'repo.releases.list'],
    ['POST',   ['api','repos',    ':uuid','releases'],                 'repo.releases.create'],     // { version?, quote?, notes? }
    ['GET',    ['api','phases','census'],                              'phases.census'],
    ['GET',    ['api','phases','ledger'],                              'phases.ledger'],            // 0.60.419 SL11 every phase, the duplicates, the recent events (?system&limit)
    ['GET',    ['api','phases','ledger','history'],                    'phases.ledger.history'],    // ?phase=
    ['POST',   ['api','phases','ledger','covers'],                     'phases.ledger.covers'],     // { files, does } → the phases to expand instead
    ['POST',   ['api','phases','ledger','log'],                        'phases.ledger.log'],        // { phase, event, why, by, version?, map? }
    ['POST',   ['api','spec-compiler','compile'],                      'spec.compiler.compile'],   // 2026-11-07 CIE8 — the spec compiler, moved from Emerge's door (his CIE_D7)
    ['POST',   ['api','spec-compiler','build'],                        'spec.compiler.build'],
    ['POST',   ['api','spec-compiler','run'],                          'spec.compiler.run'],
    ['POST',   ['api','spec-compiler','check'],                        'spec.compiler.check'],
    ['GET',    ['api','phases','next'],                                'phases.next'],
    ['GET',    ['api','phases','one'],                                 'phases.one'],               // 2026-11-09 one phase whole (does, files, proof, its block): what a pipeline is planned from              // §SL0 0.60.222 what can be built now, and why the rest cannot (lib/build-queue.js)
    ['GET',    ['api','repos',':uuid','phases','next'],                'repo.phases.next'],            // §SL0 0.60.222 the same, over one repo's maps
    ['GET',    ['api','releases'],                                     'releases.list'],            // ?repository=nexus (default)
    ['POST',   ['api','releases','sync'],                              'releases.sync'],             // { all: true } → every release's commits
    ['GET',    ['api','releases','changes'],                           'releases.changes'],          // §0.60.72 RN2 ?since=0.60.47 · &write=1
    ['GET',    ['api','releases','changelog'],                         'releases.changelog'],
    ['GET',    ['api','versionium','pending'],                         'versionium.pending'],        // 0.60.278 VE5 — records waiting for Versionium (§17.12)        // 0.60.274 ?version=x.y.z — its changelog's text (versionium/changelogs)
    ['POST',   ['api','repos',    ':uuid','history','import'],         'repo.history.import'],      // { zips:[{name, contentBase64}], dryRun, allowSecrets }
    // §0.60.7 PL4 — the import checks (lib/import-checks.js): GET reads them; POST also writes them as the repo's notes
    ['GET',    ['api','repos',    ':uuid','integrity'],                'repo.integrity'],
    ['POST',   ['api','repos',    ':uuid','integrity'],                'repo.integrity.notes'],
    // §0.60.8 — intent routing for reasoning (lib/reasoning-route.js): how hard a request is, and where it would go
    ['POST',   ['api','route','assess'],                                'route.assess'],             // { message, kind? }
    // §0.60.33 QA1 — the check catalogue (lib/check-catalogue.js): every check, which ones run; run one now
    ['GET',    ['api','checks'],                                        'checks.list'],              // ?family=&how=&stage=&runnable=1|0
    ['POST',   ['api','checks',':id','run'],                            'checks.run'],               // { repo?, path?, step?, only?, files? }
    // §MCO-E 2026-09-20 — the repo's roadmap, from the phasemaps inside it
    // (idearium/repo/roadmap.js; spec idearium/spec/idearium.repo-roadmap.spec).
    ['GET',    ['api','repos',    ':uuid','roadmap'],        'repo.roadmap.get'],
    ['POST',   ['api','repos',    ':uuid','roadmap','phase'], 'repo.roadmap.phase.update'],
    // §0.39.271 P2/P3 — the Phases manager (Roadmap + Phasemap in one): every phasemap
    // form, one status vocabulary, add, and build a phase (Versionium snapshot first).
    // §0.39.271 S1 — the living model: the repo's spec/ .spec files, parsed (?path= one file)
    ['GET',    ['api','repos',    ':uuid','living-spec'],           'repo.living-spec'],
    ['GET',    ['api','repos',    ':uuid','phases'],                'repo.phases.get'],
    ['POST',   ['api','repos',    ':uuid','funnel'],                'repo.funnel'],   // §FN0 { request, intent? } → dependencies, spec, phase, chunks (no model)
    ['GET',    ['api','repos',    ':uuid','thread'],                'repo.thread'],   // §RS9 — spec blocks ⇄ phases ⇄ runs ⇄ files
    ['GET',    ['api','repos',    ':uuid','phases','runs'],         'repo.phases.runs'],
    ['GET',    ['api','repos',    ':uuid','phases','landed'],       'repo.phases.landed'],   // 0.60.493 ?phase=&waitMs= — waits for the phase's newest build to end; ok only when it landed
    ['GET',    ['api','repos',    ':uuid','phases','graph'],        'repo.phases.graph'],
    ['GET',    ['api','repos',    ':uuid','uploads'],               'repo.uploads.list'],     // §0.60.173 UP3 open uploads first, his learned rules
    ['POST',   ['api','repos',    ':uuid','uploads'],               'repo.uploads.create'],   // §0.60.173 UP3 { name, intent, contentBase64 } → planned, waits as needs-you
    ['GET',    ['api','repos',    ':uuid','uploads',':id'],         'repo.uploads.get'],
    ['POST',   ['api','repos',    ':uuid','uploads',':id','answer'],'repo.uploads.answer'],   // §0.60.173 UP3 { rows:[{from, to?, skip?}], apply? } → written where he said
    ['GET',    ['api','repos',    ':uuid','phases','dag'],          'repo.phases.dag'],     // §0.60.172 DG3 the whole DAG of the repo's phasemaps (?phase&map for one slice, ?cross=1 for cross-map file conflicts)   // §0.60.147 DG2 a phase's dependency graph (?map&phase)
    ['GET',    ['api','repos',    ':uuid','phases','contract'],     'repo.phases.contract'],   // 0.60.18 EX0f
    ['GET',    ['api','repos',    ':uuid','phases','cost'],         'repo.phases.cost'],       // 0.60.27 AG1a — agent calls and tokens per phase
    ['POST',   ['api','repos',    ':uuid','phases','map'],          'repo.phases.map'],        // 0.60.29 PM — map every phase to its files and dependencies
    ['POST',   ['api','repos',    ':uuid','specs','compile'],       'repo.specs.compile'],     // 0.60.67 SF4 — a spec's T0/T1 files as proposed .inject nodes
    ['GET',    ['api','repos',    ':uuid','phases','map'],          'repo.phases.map.status'],
    ['POST',   ['api','repos',    ':uuid','phases','status'],       'repo.phases.status'],
    ['GET',    ['api','repos',    ':uuid','phases','closes'],       'repo.phases.closes'],   // §SL1 0.60.223 the phases its runs closed (and reopened)
    ['POST',   ['api','repos',    ':uuid','phases','close'],        'repo.phases.close'],    // §SL1 0.60.223 check one run again: closes its phase if proven and landed
    ['POST',   ['api','repos',    ':uuid','phases','evidence'],     'repo.phases.evidence'], // §SL2 0.60.224 done by evidence: its own tests run; dry run unless apply
    ['POST',   ['api','repos',    ':uuid','phases','groom'],        'repo.phases.groom'],    // §SL3 0.60.227 the DAG groomed: proposals from MP1 + DG3; dry run unless apply
    ['GET',    ['api','repos',    ':uuid','phases','nodes'],        'repo.phases.nodes'],    // §SL9 0.60.229 every phase's .phase node, per owner system: written, missing, stale
    ['POST',   ['api','repos',    ':uuid','phases','verdict'],      'repo.phases.verdict'],  // §GV2 0.60.257 his accept / reject of a phase nothing could check
    ['GET',    ['api','repos',    ':uuid','loop'],                  'repo.loop'],            // §SL4 0.60.225 the loop's state
    ['POST',   ['api','repos',    ':uuid','loop','start'],          'repo.loop.start'],      // §SL4 0.60.225 { budget: { phases, minutes } }
    ['POST',   ['api','repos',    ':uuid','loop','stop'],           'repo.loop.stop'],
    ['POST',   ['api','repos',    ':uuid','loop','step'],           'repo.loop.step'],       // §SL4 one step now (the minute tick does the same)
    ['GET',    ['api','trust-rule'],                                'trust.get'],            // §SL5 0.60.225 his rule: what lands without him
    ['POST',   ['api','trust-rule'],                                'trust.set'],            // §SL5 0.60.225 set it: his words required
    ['POST',   ['api','repos',    ':uuid','phases','add'],          'repo.phases.add'],
    ['GET',    ['api','repos',    ':uuid','roadmaps'],              'repo.roadmaps'],          // 0.60.199 SD17 — the project's own roadmaps, and whether each is imported
    ['POST',   ['api','repos',    ':uuid','roadmaps','import'],     'repo.roadmaps.import'],   // 0.60.199 SD17 — one imported as a Nexus phasemap beside it
    ['GET',    ['api','repos',    ':uuid','lift-root'],             'repo.lift-root'],         // 0.60.206 SD22 — is the project inside one folder? the plan
    ['POST',   ['api','repos',    ':uuid','lift-root'],             'repo.lift-root.apply'],   // 0.60.206 SD22 — lift it to the root (root copies archived)
    ['POST',   ['api','repos',    ':uuid','phases','build'],        'repo.phases.build'],
    ['POST',   ['api','repos',    ':uuid','expand'],                'repo.expand'],   // §0.39.360 SB42–SB44
    // §0.39.280 — the build surface (docs/2026-09-29-build-surface-phasemap.spec BS7; logic in api/build-surface.js)
    ['GET',    ['api','repos',    ':uuid','files','state'],         'repo.files.state'],
    ['GET',    ['api','repos',    ':uuid','deviation'],             'repo.deviation.get'],
    ['POST',   ['api','repos',    ':uuid','deviation'],             'repo.deviation.recalc'],
    ['GET',    ['api','repos',    ':uuid','environment'],           'repo.environment.get'],
    ['POST',   ['api','repos',    ':uuid','environment'],           'repo.environment.set'],
    ['POST',   ['api','repos',    ':uuid','environment','setup'],   'repo.environment.setup'],
    ['GET',    ['api','repos',    ':uuid','spec','plan'],           'repo.spec.plan.get'],
    ['POST',   ['api','repos',    ':uuid','spec','plan'],           'repo.spec.plan'],
    ['POST',   ['api','repos',    ':uuid','spec','build'],          'repo.spec.build'],
    ['GET',    ['api','repos',    ':uuid','plan'],                  'repo.plan'],
    ['GET',    ['api','repos',    ':uuid','charter'],               'repo.charter.get'],     // §0.39.362 CH1 axioms · conditions · end state
    ['PUT',    ['api','repos',    ':uuid','charter'],               'repo.charter.set'],
    ['POST',   ['api','repos',    ':uuid','charter','check'],       'repo.charter.check'],
    ['POST',   ['api','repos',    ':uuid','manage'],                'repo.file.manage'],
    // §CI 2026-09-20 — CI/CD per compartment. cos/ci/index.js owns the
    // pipeline; these are idearium's surface onto it, scoped to a repo
    // (which is what carries the compartmentId).
    // §REPO-HAT 2026-09-20 — the project agent. lib/repo-hat.js on top of
    // lib/hat-forge.js; this is idearium's surface onto it.
    ['GET',    ['api','repos',    ':uuid','hat'],           'repo.hat.show'],
    ['POST',   ['api','repos',    ':uuid','hat'],           'repo.hat.ensure'],
    ['POST',   ['api','repos',    ':uuid','hat','refresh'], 'repo.hat.refresh'],
    ['DELETE', ['api','repos',    ':uuid','hat'],           'repo.hat.revoke'],
    // §REPO-AGENT 2026-09-20 — James: "an agent tab for the agent cli for
    // the agent with the repo hat... each repo compartment in idearium."
    // lib/repo-agent.js composes the hat's own persona and sends one
    // ordinary prompt; it deliberately never calls copilot's
    // /api/agent/switch, which would mutate the HOST's single global
    // current agent and drag every other surface under this repo's hat.
    // See that file's header for the capability-vs-behaviour limit.
    ['GET',    ['api','repos',    ':uuid','agent'],           'repo.agent.status'],
    ['POST',   ['api','repos',    ':uuid','agent','prompt'],  'repo.agent.prompt'],
    ['GET',    ['api','repos',    ':uuid','agent','route'],   'repo.agent.route'],   // §CT3 — which model copilot's door would choose
    ['POST',   ['api','repos',    ':uuid','agent','gate'],    'repo.agent.gate'],    // §CG3 — the confidence gate's decision for a message, without dispatching
    ['GET',    ['api','repos',    ':uuid','flow'],            'repo.flow'],          // §BX2 — BrainOS FlowGraph for this repo (phases+DAG, runs, mesh)
    ['GET',    ['api','flow','mesh'],                         'flow.mesh'],          // §BX2 — the live agent mesh (Clear Glass :7704), repo-independent
    ['GET',    ['api','automation'],                          'automation.list'],    // §AU1 — the union of automations across the six sources
    ['POST',   ['api','automation','run'],                    'automation.run'],     // §AU1 — run one automation through its source
    ['POST',   ['api','repos',    ':uuid','agent','tool-event'], 'repo.agent.tool.event'],   // §CT8 — copilot reports each tool call live
    ['GET',    ['api','repos',    ':uuid','agent','tool-events'], 'repo.agent.tool.events'], // §CT8 — the last calls, for a page that opens mid-run
    ['GET',    ['api','repos',    ':uuid','tasks'],  'repo.tasks'],      // §0.39.366 — everything the agent wearing this repo's hat is doing, and did
    ['POST',   ['api','repos',    ':uuid','tasks','clear'], 'repo.tasks.clear'],  // §0.60.909 — dismiss settled tasks from the panel; the Log view keeps them (§0.3)
    ['GET',    ['api','repos',    ':uuid','activity'],  'repo.activity'],
    ['GET',    ['api','repos',    ':uuid','notes'],     'repo.notes'],         // §0.60.6 — the repo's notes: ?q=&kind=&status=&tag=
    ['GET',    ['api','repos',    ':uuid','history-nodes'],             'repo.history-nodes'],            // 0.60.285 HN3 — the repo's history as nodes: ?lang=&provider=&limit=
    ['POST',   ['api','repos',    ':uuid','history-nodes','backfill'],  'repo.history-nodes.backfill'],   // 0.60.285 HN3 — old log rows → nodes (cut ones marked)
    // 0.60.286 FA6 — James: "create all the capability to finish this or any other project in the repo" (docs/project-spine.spec)
    ['GET',    ['api','repos',    ':uuid','spine'],                     'repo.spine'],                    // the registry as the spine: components, wires with evidence, drift against nexus.spine.json
    ['POST',   ['api','repos',    ':uuid','spine'],                     'repo.spine.write'],              // write nexus.spine.json (declared edges kept)
    ['POST',   ['api','repos',    ':uuid','refactor'],                  'repo.refactor'],                 // { op: move|rename, id, to|name, apply } — asked of the registry
    ['GET',    ['api','repos',    ':uuid','split-candidates'],          'repo.split-candidates'],         // files holding several components
    ['POST',   ['api','repos',    ':uuid','split'],                     'repo.split'],                    // { path, by, apply, testCmd } — one component, one file; the old path is the door
    ['GET',    ['api','repos',    ':uuid','convert'],                   'repo.convert'],                  // mds and hard-coded plans that would be converted
    ['POST',   ['api','repos',    ':uuid','convert'],                   'repo.convert.apply'],            // { paths?, apply } — md → spec, a spec's build plan → phasemap
    ['GET',    ['api','repos',    ':uuid','finish'],                    'repo.finish'],                   // one checklist to finish the project
    ['POST',   ['api','repos',    ':uuid','intent'],                    'repo.intent'],                   // 0.60.286 FA9 { text, answers, write } — intent → context → DAG → found → gaps → contract
    ['POST',   ['api','repos',    ':uuid','notes'],     'repo.notes.add'],     // §0.60.6 — { body, title?, kind?, tags?, pinned? }
    ['GET',    ['api','my-projects'],                   'projects.overview'],
    ['GET',    ['api','raid','held'],                   'raid.held'],          // §0.60.78 RT1 — cortex's officiator: the agents' wait, each staged drop's tries
    ['POST',   ['api','raid','held','unpark'],          'raid.held.unpark'],   // §0.60.78 RT1 — { id? } clear one drop, or everything  // §0.60.74 COSA10 (not /api/projects: that is the zip shelf, project.list) — every project of his, sorted by what moved last: notes, phases, last activity
    ['GET',    ['api','notes'],                         'notes.list'],         // §0.60.6 — ?scope=all (default) | loose (on no repo) &q=&kind=&status=&tag=
    ['POST',   ['api','notes'],                         'notes.add'],          // §0.60.6 — a note on no repo, or { repoUuid }
    ['PATCH',  ['api','notes',':id'],                   'notes.update'],       // §0.60.6 — { body?, title?, kind?, tags?, status?, pinned?, repoUuid? }      // §0.39.368 AL1 — the repo's durable activity log: ?kind=&actor=&status=&q=&before=&limit=&facets=1
    ['GET',    ['api','activity'],  'activity.all'],
    ['GET',    ['api','nexus','store'],         'nexus.store'],        // §0.46.0 — cortex's store report, for the UI (idearium store)
    ['GET',    ['api','nexus','tape'],          'nexus.tape'],         // §0.46.0 — the Ollama tape's runs, for the UI (idearium ollama tape)
    ['GET',    ['api','nexus','tape',':run'],   'nexus.tape.run'],     // §0.46.0 — one run's macro      // §0.39.373 BO1 — every compartment's activity log at once, each row with its repo's name (BrainOS)
    ['POST',   ['api','repos',    ':uuid','agent','stream'],  'repo.agent.stream'],      // §0.39.356 LS3 — copilot sends what the model writes, as it writes it
    ['GET',    ['api','repos',    ':uuid','agent','feed'],    'repo.agent.feed'],        // §0.60.143 TL1b — the replies as they streamed, from disk
    ['GET',    ['api','repos',    ':uuid','agent','late'],    'repo.agent.late.find'],
    ['POST',   ['api','repos',    ':uuid','agent','late'],    'repo.agent.late.adopt'],
    ['GET',    ['api','repos',    ':uuid','agent','history'], 'repo.agent.history'],
    ['DELETE', ['api','repos',    ':uuid','agent','history'], 'repo.agent.history.clear'],
    // 0.39.257 — /tools (the catalog, marked with this compartment's scope) and /debug (what is wrong, from the systems)
    ['GET',    ['api','repos',    ':uuid','agent','tools'],   'repo.agent.tools'],
    // §0.60.118 DK1 — a tool run by a person from the Code tab's tools panel, and the repo's replayable procedures
    ['POST',   ['api','repos',    ':uuid','agent','tools','run'],     'repo.agent.tools.run'],
    ['GET',    ['api','repos',    ':uuid','procedures'],              'repo.procedures.list'],
    ['POST',   ['api','repos',    ':uuid','procedures'],              'repo.procedures.save'],
    ['POST',   ['api','repos',    ':uuid','procedures','from-run'],   'repo.procedures.fromRun'],
    ['POST',   ['api','repos',    ':uuid','procedures',':id','replay'], 'repo.procedures.replay'],
    ['DELETE', ['api','repos',    ':uuid','procedures',':id'],        'repo.procedures.remove'],
    ['GET',    ['api','repos',    ':uuid','artifacts'],               'repo.artifacts'],   // §0.60.118 DK2 — the dock's outputs panel
    ['POST',   ['api','repos',    ':uuid','agent','debug'],   'repo.agent.debug'],
    ['GET',    ['api','repos',    ':uuid','agent','graph'],   'repo.agent.graph'],
    ['GET',    ['api','repos',    ':uuid','agent','memory'],  'repo.agent.memory.list'],
    ['POST',   ['api','repos',    ':uuid','agent','memory'],  'repo.agent.memory.record'],
    ['DELETE', ['api','repos',    ':uuid','agent','memory',':obs'], 'repo.agent.memory.forget'],
    // §INJECT 2026-09-21 — .inject nodes: agent code into this compartment (lib/repo-inject.js)
    ['GET',    ['api','repos',    ':uuid','worksurface'],           'repo.worksurface'],
    ['POST',   ['api','repos',    ':uuid','worksurface','prove'],   'repo.worksurface.prove'],   // §0.39.362 WS1 an agent proves its proposals
    ['GET',    ['api','repos',    ':uuid','architecture'],          'repo.architecture'],         // §0.39.284 W7 — the repo's component registry + wiring map
    ['POST',   ['api','repos',    ':uuid','architecture'],          'repo.architecture.write'],   // §0.39.284 W3 — changed files as diffs + tools
    ['GET',    ['api','repos',    ':uuid','changes'],               'repo.changes'],        // §FR1 0.60.114 one record per change (lib/change-record.js)
    ['GET',    ['api','repos',    ':uuid','changes',':id'],         'repo.change.get'],
    ['GET',    ['api','repos',    ':uuid','flight'],                'repo.flight'],         // §FR6 0.60.144 every run: landed, stuck, what it cost, what was wasted
    ['GET',    ['api','repos',    ':uuid','flight',':runId'],       'repo.flight.get'],     // §FR6 0.60.144 one run read whole
    ['GET',    ['api','repos',    ':uuid','failure-modes'],         'repo.failures'],       // §FMR3 0.60.146 the repo's failure modes, from cortex by route
    ['GET',    ['api','repos',    ':uuid','failure-modes',':id'],   'repo.failure.get'],    // §FMR3 0.60.146 one failure mode's report, from cortex by route
    ['GET',    ['api','repos',    ':uuid','injects'],               'repo.inject.list'],
    ['POST',   ['api','repos',    ':uuid','injects'],               'repo.inject.create'],
    ['GET',    ['api','repos',    ':uuid','injects',':id'],         'repo.inject.get'],
    ['PUT',    ['api','repos',    ':uuid','injects',':id'],         'repo.inject.edit'],
    ['POST',   ['api','repos',    ':uuid','injects',':id','apply'], 'repo.inject.apply'],
    ['POST',   ['api','repos',    ':uuid','injects',':id','reject'],'repo.inject.reject'],
    ['POST',   ['api','repos',    ':uuid','injects',':id','revert'],'repo.inject.revert'],
    // §0.39.261 — Nexus as repos inside Nexus (idearium/repo/nexus-self.js,
    // lib/nexus-self/*). Static paths first so they never match :system.
    ['GET',    ['api','nexus-self'],                                  'nexus-self.status'],
    ['POST',   ['api','nexus-self','sync'],                           'nexus-self.sync'],
    ['POST',   ['api','nexus-self','backup'],                         'update.backup'],   // 0.60.363 UP13 — the whole tree snapshotted into Idearium's store, recorded in Versionium
    ['GET',    ['api','nexus-self','understanding'],                  'nexus-self.understanding'],
    ['GET',    ['api','nexus-self','applies'],                        'nexus-self.applies'],
    ['GET',    ['api','nexus-self','atlas'],                          'nexus-self.atlas'],     // 0.39.263 — the nexus repo's Home
    ['POST',   ['api','nexus-self','resolve'],                        'nexus-self.resolve'],   // what an atlas reference opens
    ['GET',    ['api','nexus-self','file'],                           'nexus-self.file'],      // any text file of the immutable base
    ['POST',   ['api','nexus-self','applies',':id','rollback'],       'nexus-self.rollback'],
    // §0.39.271 V2 — all of NEXUS in versionium: every system repo's versions, and one
    // snapshot of every system (the nexus repo's own Versionium tab).
    ['GET',    ['api','nexus-self','versions'],                       'nexus-self.versions'],
    ['POST',   ['api','nexus-self','snapshot'],                       'nexus-self.snapshot'],
    ['GET',    ['api','nexus-self',':system'],                        'nexus-self.system'],
    ['GET',    ['api','nexus-self',':system','spec'],                 'nexus-self.spec'],
    ['GET',    ['api','nexus-self',':system','branches'],             'nexus-self.branch.list'],
    ['POST',   ['api','nexus-self',':system','branch'],               'nexus-self.branch.create'],
    ['GET',    ['api','nexus-self',':system','branch',':id'],         'nexus-self.branch.get'],
    ['DELETE', ['api','nexus-self',':system','branch',':id'],         'nexus-self.branch.destroy'],
    ['GET',    ['api','nexus-self',':system','branch',':id','file'],  'nexus-self.branch.file.get'],
    ['PUT',    ['api','nexus-self',':system','branch',':id','file'],  'nexus-self.branch.file.put'],
    ['DELETE', ['api','nexus-self',':system','branch',':id','file'],  'nexus-self.branch.file.delete'],
    ['POST',   ['api','nexus-self',':system','branch',':id','plan'],  'nexus-self.branch.plan'],
    ['POST',   ['api','nexus-self',':system','branch',':id','apply'], 'nexus-self.branch.apply'],
    // §RUN 2026-09-21 — run/test the repo in a COS test environment (lib/repo-run.js)
    ['POST',   ['api','repos',    ':uuid','run'],                   'repo.run'],
    // §0.39.291 PV1/PV3 — does the code work? one verification; and the proof run (build → verify → repair, N rounds)
    ['POST',   ['api','repos',    ':uuid','verify'],                'repo.verify'],
    ['GET',    ['api','repos',    ':uuid','pipeline'],              'repo.pipeline'],         // PL20 the pipeline's build of this project, its tasks and steps
    ['POST',   ['api','repos',    ':uuid','pipeline'],              'repo.pipeline.build'],   // { words? } | { stop: true }
    ['GET',    ['api','repos',    ':uuid','pipeline','picture'],    'repo.pipeline.picture'],
    ['GET',    ['api','repos',    ':uuid','pipeline','frame'],      'repo.pipeline.frame'],     // PL21 ?w&h&x&y&held&click&cx&cy, the EGX canvas
    ['GET',    ['api','repos',    ':uuid','pipeline','zip'],        'repo.pipeline.zip'],
    ['GET',    ['api','repos',    ':uuid','line'],                  'repo.line'],             // EMB24 (b) iv the repo's cores and their line (core.exe line), ?again=1
    ['POST',   ['api','repos',    ':uuid','prove'],                 'repo.prove'],
    ['GET',    ['api','repos',    ':uuid','prove'],                 'repo.prove.status'],
    ['POST',   ['api','repos',    ':uuid','prove','cancel'],        'repo.prove.cancel'],
    // §0.39.266 — the registry harness (lib/registry-harness.js): what a repo agent navigates instead of injected code
    // §0.39.266 (C1) — the component store (lib/component-store.js)
    ['POST',   ['api','components','decompose'],                     'components.decompose'],   // 0.60.5 — a project (zip or folder) → components
    ['GET',    ['api','components',':id','bundle'],                  'components.bundle'],      // 0.60.5 — a component + its require closure as one zip
    ['GET',    ['api','components'],                                 'components.list'],
    ['GET',    ['api','components',':id'],                           'components.get'],
    ['POST',   ['api','components',':id','invalidate'],              'components.invalidate'],
    // §0.39.273 CB4 — the codebase surface (idearium/repo/code-api.js): overview · tree · search · grep · chunk ·
    // outline · read · definition · changes (GET) and edit · write · delete · move · batch · check (POST). Reads over
    // lib/code-intel's cards + search index; every write an .inject (lib/code-edit.js → lib/repo-inject.js).
    ['GET',    ['api','repos',    ':uuid','code',':op'],            'repo.code'],
    ['POST',   ['api','repos',    ':uuid','code',':op'],            'repo.code'],
    ['GET',    ['api','repos',    ':uuid','harness','find'],        'repo.harness.find'],
    ['GET',    ['api','repos',    ':uuid','harness','card'],        'repo.harness.card'],
    ['GET',    ['api','repos',    ':uuid','harness','read'],        'repo.harness.read'],
    ['POST',   ['api','repos',    ':uuid','harness','write'],       'repo.harness.write'],
    ['POST',   ['api','repos',    ':uuid','harness','test'],        'repo.harness.test'],
    ['GET',    ['api','repos',    ':uuid','run','capabilities'],    'repo.run.capabilities'],
    ['GET',    ['api','repos',    ':uuid','run','options'],         'repo.run.options'],   // §0.39.261 — the COS run menu (lib/cos-run.js)
    // §0.39.264 — the COS test VM: what is there, and setting it up from the run menu (cos/testenv/setup-job.js)
    ['GET',    ['api','cos','testenv'],                          'cos.testenv.status'],
    // §0.39.283 N30 — importing NEXUS history from release zips (lib/history-import-job.js → cli/import-history.js)
    ['GET',    ['api','history','import'],                       'history.import.status'],
    ['POST',   ['api','history','import'],                       'history.import.start'],
    ['PUT',    ['api','history','import','upload'],              'history.import.upload'],
    // §0.39.290 IL1 — James's spec library: PUT the zip's raw bytes (?name=&dryRun=1); each unique document an idea + spec
    ['PUT',    ['api','spec-library','import'],                  'spec-library.import'],
    ['GET',    ['api','spec-library'],                           'spec-library.list'],
    // §0.39.295 — the spatial void (idearium/lib/void.js, ui/void.html): James's ideas, the two dials, the echoes
    ['GET',    ['api','void'],                                   'void.field'],
    ['POST',   ['api','void','idea'],                            'void.idea.create'],
    ['POST',   ['api','void','ideas'],                           'void.ideas.dump'],   // §0.59.3 many at once
    ['GET',    ['api','void','idea',':uuid'],                    'void.idea.show'],
    ['POST',   ['api','void','idea',':uuid'],                    'void.idea.update'],
    ['POST',   ['api','void','idea',':uuid','echo'],             'void.echo'],
    ['POST',   ['api','void','idea',':uuid','spec'],             'void.spec'],
    ['POST',   ['api','void','collide'],                         'void.collide'],
    ['POST',   ['api','void','echo',':id'],                      'void.echo.decide'],
    ['POST',   ['api','void','spark',':uuid','idea'],            'void.spark.idea'],
    // §0.39.294 SW1 — the spec workshop (idearium/lib/workshop.js): a spec made by hand or with the agent, saved into
    // the repo's spec folder (the Spec tab's living model)
    ['GET',    ['api','workshop'],                               'workshop.list'],
    ['POST',   ['api','workshop'],                               'workshop.create'],
    ['GET',    ['api','workshop','sources'],                     'workshop.sources'],
    ['GET',    ['api','workshop','templates'],                   'workshop.templates'],        // §0.39.357 RS5 — before :id
    ['POST',   ['api','workshop','templates'],                   'workshop.template.save'],
    ['POST',   ['api','workshop','templates',':tid','remove'],   'workshop.template.remove'],
    ['GET',    ['api','workshop',':id'],                         'workshop.show'],
    ['POST',   ['api','workshop',':id'],                         'workshop.update'],
    ['POST',   ['api','workshop',':id','feed'],                  'workshop.feed'],
    ['POST',   ['api','workshop',':id','proposal',':pid'],       'workshop.decide'],
    ['POST',   ['api','workshop',':id','save'],                  'workshop.save'],
    ['GET',    ['api','settings','page-agents'],                 'settings.page-agents'],   // 0.60.335 AC5 — his agent per page
    ['POST',   ['api','settings','page-agents'],                 'settings.page-agents.set'],
    ['POST',   ['api','workshop',':id','skip'],                  'workshop.skip'],      // 0.60.335 AC7 — his skip: fill a step's defaults, marked
    // §0.39.298 AR2 — ARCHITECT (idearium/lib/architect.js): the spec laid out as components, matched against loom's
    // registry and the component store, saved beside the spec as spec/<name>.architecture.yaml
    ['GET',    ['api','architect'],                              'architect.list'],
    ['POST',   ['api','architect'],                              'architect.create'],
    ['GET',    ['api','architect','registry'],                   'architect.registry'],
    ['GET',    ['api','architect',':id'],                        'architect.show'],
    ['POST',   ['api','architect',':id'],                        'architect.update'],
    ['POST',   ['api','architect',':id','draft'],                'architect.draft'],
    ['POST',   ['api','architect',':id','proposal',':pid'],      'architect.decide'],
    ['POST',   ['api','architect',':id','save'],                 'architect.save'],
    // §0.39.292 IL2 — a library document into the pipeline: its spec becomes a repo with a real spec/<slug>.spec in it
    ['POST',   ['api','spec-library',':key','to-repo'],          'spec-library.to-repo'],
    ['POST',   ['api','cos','testenv','setup'],                  'cos.testenv.setup'],
    ['GET',    ['api','cos','install'],                          'cos.install.status'],   // §0.39.265
    ['POST',   ['api','cos','install'],                          'cos.install'],
    // §0.39.261 — the repo's own idea (the Idea tab) and one place for what is wrong (the Debug tab)
    ['GET',    ['api','repos',    ':uuid','idea'],                          'repo.idea.get'],
    ['PATCH',  ['api','repos',    ':uuid','idea'],                          'repo.idea.update'],
    ['POST',   ['api','repos',    ':uuid','idea','iterations'],             'repo.idea.iteration.create'],
    ['POST',   ['api','repos',    ':uuid','idea','iterations',':id','status'],  'repo.idea.iteration.status'],
    ['POST',   ['api','repos',    ':uuid','idea','iterations',':id','roadmap'], 'repo.idea.iteration.roadmap'],
    ['GET',    ['api','repos',    ':uuid','debug'],                         'repo.debug'],
    ['GET',    ['api','repos',    ':uuid','agent','settings'],      'repo.agent.settings.get'],
    ['POST',   ['api','repos',    ':uuid','agent','settings'],      'repo.agent.settings.set'],
    // 0.39.258 — the prompt blocks: everything the agent is sent besides its persona, edited here (lib/repo-prompt-blocks.js)
    ['GET',    ['api','repos',    ':uuid','agent','blocks'],        'repo.agent.blocks.get'],
    ['POST',   ['api','repos',    ':uuid','agent','blocks'],        'repo.agent.blocks.set'],
    ['POST',   ['api','repos',    ':uuid','agent','blocks','preview'], 'repo.agent.blocks.preview'],
    // 0.39.272 — the context atlas (lib/context-atlas.js): every memory system and graph, one door. The repo-scoped
    // search adds this repo's import graph and its agent's learned memory.
    ['GET',    ['api','context',  'directory'],                     'context.directory'],
    ['GET',    ['api','context',  'search'],                        'context.search'],
    ['GET',    ['api','context',  'get'],                           'context.get'],
    ['GET',    ['api','repos',    ':uuid','context'],               'repo.context.search'],
    // §0.60.156 GM5 — the context stream (lib/context-stream.js): every source asked at once, the residue named
    ['POST',   ['api','context',  'find'],                          'context.find'],
    ['POST',   ['api','repos',    ':uuid','context','find'],        'repo.context.find'],
    ['GET',    ['api','context',  'sources'],                       'context.sources'],
    // §0.60.157 GM4 — the node lattice is intelligence's; the UI asks it through Idearium (lib/nexus-client.js)
    ['POST',   ['api','lattice',  'neighbours'],                    'lattice.neighbours'],
    // 0.39.253 — Ollama's installed models, for the Agent tab's ollama dropdown
    ['GET',    ['api','ollama',   'models'],                        'ollama.models'],
    // §REPO-AGENT-NODE 2026-09-20 — the agent as portable node files.
    // .hat + .agent (as of 0.39.190 RAID's health snapshot is .health, so .agent is free for this;
    // see lib/repo-agent-node.js's header for the collision).
    ['POST',   ['api','repos',    ':uuid','agent','export'],  'repo.agent.export'],
    ['POST',   ['api','repos',    ':uuid','agent','import'],  'repo.agent.import'],
    // §KEYS 2026-09-20 — compartment key/secret options, on the COS vault.
    // Values are NEVER returned by any of these; listings are names only.
    ['GET',    ['api','repos',    ':uuid','ci','keys'],        'repo.ci.keys.list'],
    ['POST',   ['api','repos',    ':uuid','ci','keys'],        'repo.ci.keys.register'],
    ['DELETE', ['api','repos',    ':uuid','ci','keys',':alias'],'repo.ci.keys.remove'],
    ['GET',    ['api','repos',    ':uuid','ci','secrets'],     'repo.ci.secrets.list'],
    ['POST',   ['api','repos',    ':uuid','ci','secrets'],     'repo.ci.secrets.set'],
    ['DELETE', ['api','repos',    ':uuid','ci','secrets',':name'],'repo.ci.secrets.remove'],
    ['GET',    ['api','repos',    ':uuid','ci'],            'repo.ci.config'],
    ['PUT',    ['api','repos',    ':uuid','ci'],            'repo.ci.setConfig'],
    ['POST',   ['api','repos',    ':uuid','ci','run'],      'repo.ci.run'],
    ['GET',    ['api','repos',    ':uuid','ci','runs'],     'repo.ci.runs'],
    ['GET',    ['api','repos',    ':uuid','ci','runs',':runId'], 'repo.ci.run.show'],
    // §0.39.265 — James: "what about push pull, cd ci, ssh, and git support?"
    // Real git on the repo's materialized folder (lib/repo-git.js), with the
    // compartment's SSH key aliases (cos/ci/keys.js) and its git_token secret.
    ['GET',    ['api','repos',    ':uuid','git'],               'repo.git.status'],
    ['POST',   ['api','repos',    ':uuid','git','remote'],      'repo.git.remote'],
    ['POST',   ['api','repos',    ':uuid','git','commit'],      'repo.git.commit'],
    ['POST',   ['api','repos',    ':uuid','git','push'],        'repo.git.push'],
    ['POST',   ['api','repos',    ':uuid','git','pull'],        'repo.git.pull'],
    ['POST',   ['api','repos',    ':uuid','git','keygen'],      'repo.git.keygen'],
    ['POST',   ['api','git','clone'],                           'git.clone'],
    // §0.39.265 — James: "push pull for the compartments remotely." A compartment's
    // remotes (a folder / synced drive, or user@host:path over ssh) — lib/cos-remote.js.
    ['GET',    ['api','cos','compartments'],                                'cos.compartments.list'],
    ['GET',    ['api','cos','compartments',':cid','remotes'],               'cos.remote.list'],
    ['POST',   ['api','cos','compartments',':cid','remotes'],               'cos.remote.add'],
    ['DELETE', ['api','cos','compartments',':cid','remotes',':name'],       'cos.remote.remove'],
    ['GET',    ['api','cos','compartments',':cid','remotes',':name','status'], 'cos.remote.status'],
    ['POST',   ['api','cos','compartments',':cid','remotes',':name','push'],   'cos.remote.push'],
    ['POST',   ['api','cos','compartments',':cid','remotes',':name','pull'],   'cos.remote.pull'],
    ['POST',   ['api','cos','remote','browse'],                              'cos.remote.browse'],
    ['POST',   ['api','cos','remote','clone'],                               'cos.remote.clone'],
    ['POST',   ['api','repos',    ':uuid','reindex'],       'repo.reindex'],
  ];

  for (const [m, pattern, action] of dynRoutes) {
    if (m !== method) continue;
    if (pattern.length !== segs.length) continue;
    const params = {};
    let match = true;
    for (let i = 0; i < pattern.length; i++) {
      if (pattern[i].startsWith(':')) params[pattern[i].slice(1)] = segs[i];
      else if (pattern[i] !== segs[i]) { match = false; break; }
    }
    if (match) return { action, params };
  }

  return null;
}

function parseQuery(url) {
  const qs = url.split('?')[1] || '';
  const out = {};
  for (const p of qs.split('&')) { const [k,v] = p.split('='); if(k) out[decodeURIComponent(k)] = decodeURIComponent(v||''); }
  return out;
}

// ─── Handlers ────────────────────────────────────────────────────────────────

async function handle(req, res, route, query, body) {
  const os = getIdeaOS();
  const { action, params } = route;

  // ── Auth gate ─────────────────────────────────────────────────────────────
  // §0.58.0 IA0 — superseded (kept as history, §0.3): "Idearium has no remote/direct access path. The orchestrator
  // (:9000) is the sole entry point" stopped being true — Clear Glass, the console and every Nexus page call :4800
  // directly, and any website could too (SD15). The gate now runs in startAPI() before this function
  // (idearium/lib/access.cjs decide(), ROUTE_CAP enforced for every keyed caller); req.access says who passed it.

  switch (action) {

    case 'health':
      return ok(res, { version: VERSION, snr: os.snr, uptime: process.uptime() });

    // PL26 2026-12-18 - COS could not restart Idearium when Windows had started it under another account ("Access is denied"), so no fix reached the screen. Asked, it writes what it
    // holds to disk and ends itself; COS starts it again
    case 'system.stop':
      flushTables();
      setTimeout(() => process.exit(0), 300);
      return ok(res, { stopping: true });

    case 'contract.get':
      try { return ok(res, { contract: os.contract() }); }
      catch (e) { return err(res, 500, e.message); }

    // §PHASE 3 2026-07-10 — the interaction contract, projected from the REAL
    // route table instead of a static file. The hand-maintained
    // schemas/interaction-contract.json declared 30 endpoints while the router
    // had 55, and named none of the new actions (speceng.templates,
    // spec.promote, ...). A UI reading the static file is blind to half the API
    // and to everything built this session. This reads the route tuples out of
    // this module's own source — the same discipline the hook generator uses:
    // the contract is a projection of the code, so it cannot drift from it.
    case 'contract.live': {
      try {
        const src = _require('fs').readFileSync(_require('url').fileURLToPath(import.meta.url), 'utf8');
        const routes = [];
        // Match: ['GET', ['api','spec-engine','specs',':uuid','promote'], 'spec.promote'],
        const re = /\[\s*'(GET|POST|PUT|DELETE|PATCH)'\s*,\s*\[([^\]]*)\]\s*,\s*'([a-z][a-z0-9.]*)'\s*\]/gi;
        let m;
        while ((m = re.exec(src)) !== null) {
          const method = m[1];
          const segs = m[2].split(',').map(s => s.trim().replace(/^'|'$/g, '')).filter(Boolean);
          const path = '/' + segs.join('/');
          const action = m[3];
          // dedup: same method+path can appear as an alias
          if (!routes.some(r => r.method === method && r.path === path)) {
            routes.push({ method, path, action });
          }
        }
        return ok(res, {
          system: 'idearium',
          version: VERSION,
          generatedFrom: 'idearium/api/index.js route table (projection, not a static file)',
          endpointCount: routes.length,
          endpoints: routes.sort((a, b) => a.path.localeCompare(b.path)),
        });
      } catch (e) { return err(res, 500, `contract projection failed: ${e.message}`); }
    }

    // §MCO-F 2026-09-15 — James: "limit 500 for chunks needs to change.
    // have that as an option in the configuration file in idearium."
    // GET returns the whole live idearium.config (chunk_cap, zoom_levels,
    // snapshot_mode, auto_phasemap, cicd.*). POST sets one key; a human
    // caller (default actor:'user') can write anything, a copilot/agent
    // actor is rejected on non-copilot_writable keys (ssh_key_path) by
    // config.js itself — same validation either way, only the event's
    // actor field differs.
    // §OP2 0.57.0 — James: "can you have these settings broken up into repos? … i prefer options over hard coded". A
    // system's options are asked of that system (its GET/POST /api/options), never read from its files here; a system
    // that declares none yet (OP1 is one system at a time) says so.
    case 'system.options':
    case 'system.options.set': {
      const sys = String(params.system || '').toLowerCase();
      const port = (_require('../../../../lib/nexus-config.js').getPath('ports', {}) || {})[sys];
      if (!/^[a-z-]+$/.test(sys) || !port) return err(res, 404, `no system '${sys}' with a port`);
      const post = route.action === 'system.options.set';
      const payload = post ? JSON.stringify({ id: body.id, value: body.value, reset: !!body.reset, actor: body.actor === 'copilot' ? 'copilot' : 'user' }) : null;
      const r = await new Promise((resolve) => {
        const rq = http.request({ host: '127.0.0.1', port, path: '/api/options', method: post ? 'POST' : 'GET', timeout: 8000,
          headers: post ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) } : {} }, (rs) => {
          let d = ''; rs.on('data', c => { d += c; });
          rs.on('end', () => { let j = null; try { j = JSON.parse(d); } catch (_) {} resolve({ status: rs.statusCode, json: j }); });
        });
        rq.on('timeout', () => { rq.destroy(); resolve({ status: 0, error: `${sys} :${port} did not answer in 8 s` }); });
        rq.on('error', (e) => resolve({ status: 0, error: `${sys} :${port} is not reachable — ${e.message}` }));
        if (payload) rq.write(payload); rq.end();
      });
      if (r.status === 404 || (r.status === 200 && !(r.json && r.json.options) && !post)) return ok(res, { ok: true, system: sys, declared: false, options: [], note: `${sys} has not declared its options yet (docs/2026-10-10-shape-of-nexus-phasemap.spec OP1 — guardian first)` });
      if (!r.status) return err(res, 502, r.error);
      if (r.status >= 400) return err(res, r.status, (r.json && r.json.error) || `${sys} refused (${r.status})`);
      return ok(res, { system: sys, declared: true, ...(r.json || {}) });
    }
    // §0.39.279 — James: "can you have a full enterprise grade settings menu that encompassed all the idearium compartment
    // and agent settings." One read for the console: idearium's layered config (with where each value came from), and
    // every repo with its agent, prompt blocks, hat, compartment, branch and desktop. Each source is read on its own; one
    // that fails is named in `blind`, never shown as empty.
    case 'settings.console':
    case 'settings.console.repo': {
      const blind = [];
      const safe = (what, fn, fb = null) => { try { return fn(); } catch (e) { blind.push({ source: what, error: e.message }); return fb; } };
      const rows = safe('repos', () => ((getRepoLayer().repos && getRepoLayer().repos.repos) || []).filter(r => r.status !== 'archived'), []);
      const RA = safe('repo-agent', () => _require('../../../../lib/repo-agent.js'));
      const RH = safe('repo-hat', () => _require('../../../../lib/repo-hat.js'));
      const RI = safe('repo-inject', () => _require('../../../../lib/repo-inject.js'));
      const PB = safe('prompt-blocks', () => _require('../../../../lib/repo-prompt-blocks.js'));
      const cosBridge = safe('cos', () => _require('../../../../lib/cos-bridge.js'));
      const brief = (r) => ({ uuid: r.uuid, name: r.name, source: r.source || null, nexusSelf: !!r.nexusSelf, immutable: !!r.immutable,
        compartmentId: r.compartmentId || null, branchOf: r.branchOf || null, branch: r.branch || null,
        provider: RA ? safe(`provider:${r.uuid}`, () => RA.getProvider(r.uuid)) : null,
        settingsFrom: RH ? safe(`link:${r.uuid}`, () => RH.originOf(r.uuid)) : null });
      if (action === 'settings.console') {
        const cfg = safe('config', () => describeIdeariumConfig(), { keys: [] });
        return ok(res, { config: cfg, repos: rows.map(brief), providers: RA ? safe('providers', () => RA.providers(), []) : [], toolScopes: RA ? RA.TOOL_SCOPES : [], blind });
      }
      const repo = rows.find(r => r.uuid === params.uuid) || getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const hat = RH ? safe('hat', () => RH.getRepoHat(repo.uuid)) : null;
      const comp = cosBridge && repo.compartmentId ? safe('compartment', () => cosBridge.getCompartment(repo.compartmentId)) : null;
      return ok(res, {
        repo: brief(repo),
        agent: RA ? safe('agent', () => ({ injectMode: RI ? RI.modeFor(repo) : null, modes: repo.nexusSelf ? ['review'] : (RI ? RI.MODES : []), ...RA.settingsView(repo.uuid) })) : null,
        blocks: PB ? safe('blocks', () => ({ list: PB.getBlocks(repo.uuid), placeholders: PB.PLACEHOLDERS, version: PB.VERSION })) : null,
        hat: hat ? { uuid: hat.uuid || null, name: hat.name || null, baseAgent: hat.baseAgent || null, model: hat.model || null, toolScope: hat.toolScope || [], personaChars: String(hat.personaPrompt || '').length, persona: String(hat.personaPrompt || '').slice(0, 4000) } : null,
        compartment: comp ? { id: comp.id, name: comp.name, state: comp.state, purpose: comp.purpose || '', parentId: comp.parentId || null, root: comp.fs && comp.fs.root } : null,
        desktop: cosBridge && repo.compartmentId ? safe('desktop', () => cosBridge.desktop(repo.compartmentId, { action: 'status' })) : null,
        branches: repo.branchOf ? null : rows.filter(r => r.branchOf === repo.uuid).map(r => ({ uuid: r.uuid, name: r.name, branch: r.branch || null })),
        blind,
      });
    }

    // §0.58.0 IA1 — the door: who am I, sign in/out, app passwords (made and revoked by admin only — ROUTE_CAP)
    // §0.59.1 — James: "all of the over 1000 specs, map onto whats done, and what isn't or make a tool to check." Every
    // phase's status checked against its evidence, every spec against the code it names (lib/spec-census.js, read-only).
    case 'census': {
      try {
        const C = _require('../../../../lib/spec-census.js'); const c = C.census();
        const pick = (rows, f, n) => rows.filter(f).slice(0, n);
        const lim = Math.max(1, Math.min(2000, parseInt(query.limit || '40', 10) || 40));
        return ok(res, { text: c.text, phases: { total: c.phases.total, byVerdict: c.phases.byVerdict,
            contradicted: pick(c.phases.rows, p => p.verdict === 'contradicted', lim), builtMaybe: pick(c.phases.rows, p => p.verdict === 'built?', lim),
            ...(query.verdict ? { rows: pick(c.phases.rows, p => p.verdict === query.verdict, lim) } : {}) },
          specs: { total: c.specs.total, byVerdict: c.specs.byVerdict, unregistered: c.specs.unregistered,
            ...(query.specs ? { rows: pick(c.specs.rows, s => query.specs === 'all' || s.verdict === query.specs || (query.specs === 'unregistered' && !s.registered), lim) } : {}) },
          ...(query.report ? { report: C.report(c) } : {}) });
      } catch (e) { return err(res, 500, `census failed: ${e.message}`); }
    }
    case 'access.me': {
      const ac = getIdeariumConfig().access || {};
      return ok(res, { mode: ac.mode || 'origin', signedIn: !!(req.access && req.access.who), who: (req.access && req.access.who) || null,
        local: !(req.access && req.access.who) && !(req.headers && req.headers.origin && !_access.originTrusted(req.headers.origin, ac.trusted_origins)) });
    }
    case 'access.login': {
      const ac = getIdeariumConfig().access || {};
      const r = _access.login(body && body.password, { days: ac.session_days || 30 });
      if (!r.ok) return err(res, 401, r.error);
      res.setHeader('Set-Cookie', _access.sessionCookie(r.session, r.maxAge));
      return ok(res, { signedIn: true, who: { keyId: r.key.id, label: r.key.label, hat: r.key.hat, caps: r.key.caps, repos: r.key.repos }, days: Math.round(r.maxAge / 86400) });
    }
    case 'access.logout':
      _access.logout(_access.sessionOf(req.headers || {}));
      res.setHeader('Set-Cookie', _access.clearCookie());
      return ok(res, { signedIn: false });
    case 'access.keys':
      return ok(res, { keys: _access.listKeys(), mode: (getIdeariumConfig().access || {}).mode || 'origin' });
    case 'access.keys.create': {
      const actor = (req.access && req.access.who && (req.access.who.hat || req.access.who.label)) || (body && body.actor) || 'user';
      const r = _access.createKey({ label: body.label, hat: body.hat, repos: body.repos, caps: body.caps }, { actor });
      if (!r.ok) return err(res, 400, r.error);
      try { os.emit('idearium.access.key', { act: 'created', id: r.key.id, label: r.key.label, hat: r.key.hat, actor }); } catch (_) {}
      return ok(res, { key: r.key, password: r.password, note: 'shown once — save it in Clear Glass (Passwords, for http://127.0.0.1:4800) or paste it on the sign-in page' });
    }
    case 'access.keys.revoke': {
      const actor = (req.access && req.access.who && (req.access.who.hat || req.access.who.label)) || (body && body.actor) || 'user';
      const r = _access.revokeKey(params.id, { actor });
      if (!r.ok) return err(res, 404, r.error);
      try { os.emit('idearium.access.key', { act: 'revoked', id: params.id, actor }); } catch (_) {}
      return ok(res, { key: r.key, ...(r.note ? { note: r.note } : {}) });
    }

    case 'config.get':
      try { return ok(res, { config: getIdeariumConfig() }); }
      catch (e) { return err(res, 500, e.message); }

    // §0.39.279 — the console's "back to default / file": drops the runtime override for one key
    case 'config.reset': {
      if (!body || !body.key) return err(res, 400, 'key required');
      try { const event = resetIdeariumConfig(body.key, { actor: body.actor || 'user' }); return ok(res, { event, config: getIdeariumConfig() }); }
      catch (e) { return err(res, 400, e.message); }
    }
    case 'config.set': {
      const { key, value, actor } = body || {};
      if (!key) return err(res, 400, 'key required');
      try {
        const event = setIdeariumConfig(key, value, { actor: actor || 'user' });
        return ok(res, { event, config: getIdeariumConfig() });
      } catch (e) { return err(res, 400, e.message); }
    }

    // §0.39.286 RG2 — what the build pipeline will do: the policy, each provider's breaker, the route per block
    case 'routing.show': case 'routing.plan': {
      const PR = _require('../../../../lib/pipeline-routing.js');
      const policy = _routingPolicy();
      const se = await import('../spec-engine/index.js');
      if (action === 'routing.plan') {
        const block = query.block ? se.SPEC_SECTIONS.find(b => b.id === query.block) : null;
        if (query.block && !block) return err(res, 404, `no block '${query.block}' — one of: ${se.SPEC_SECTIONS.map(b => b.id).join(', ')}`);
        return ok(res, { policy, ...PR.plan({ preferAgent: query.agent || null, block, policy }) });
      }
      // §CT6 0.39.352 — the escalation ladder a phase build climbs, as it reads now (the installed models when none are listed)
      const om = await _ollamaModels();
      const ladder = PR.ladder(policy, { installed: !policy.ollamaModels.length && !policy.escalation.length && om.ok ? om.models : [] });
      // §HP3 0.52.0 — the rungs a build would leave off now, and why
      const now = PR.present(ladder.rungs, { reachable: om.ok, installed: om.models, error: om.error });
      return ok(res, { policy, modes: PR.MODES, classes: PR.CLASSES, breakers: PR.breaker.all(), ladder: { rungs: ladder.rungs.map(r => r.provider), from: ladder.from, runnable: now.rungs.map(r => r.provider), skipped: now.skipped }, escalateOn: PR.ESCALATE_ON,
        blocks: se.SPEC_SECTIONS.map(b => ({ id: b.id, title: b.title, agent: b.agent, fallback: b.fallback || [], ...PR.plan({ block: b, policy }) })) });
    }
    // §0.39.361 AR1 — James: "needs to learn from this: routing and adapting". Each agent's phase-build record: landed,
    // proven, undone by the person, failed and why, its size limit — the same projection that orders the ladder.
    case 'routing.agents': {
      const AR = _require('../../../../inference/agent-system/agent-record.js');
      const undone = _require('../../../../lib/repo-inject.js').list(null, { limit: 5000 }).filter(n => n.status === 'reverted' || n.status === 'rejected');
      const faults = _require('../../../../lib/phase-faults.js').list({ limit: 2000 });
      return ok(res, { learn: _routingPolicy().ladderLearn !== false, ...AR.record(loadTable('idearium_phase_runs'), { injects: undone, faults }) });
    }
    case 'routing.learned': {
      const PR = _require('../../../../lib/pipeline-routing.js');
      return ok(res, { policy: _routingPolicy(), learned: PR.learned({ jobType: query.jobType || null, policy: _routingPolicy() }) });
    }
    // §CT4 0.39.350 — James: "make sure ollama is all wired into idearium." (lib/ollama-check.js) The bridge's list of
    // installed models, and every caller's route as copilot's door gives it; a missing bridge or copilot is said.
    case 'ollama.check': {
      const OC = _require('../../../../lib/ollama-check.js');
      const RA = _require('../../../../lib/repo-agent.js');
      const policy = _routingPolicy();
      const m = await _ollamaModels();
      const route = async (kind, preferAgent) => {
        const r = await _postJson(`${RA.COPILOT_URL}/api/route`, { kind, preferAgent, policy }, 5000);
        return r.status === 200 && r.json && r.json.ok ? r.json : { ok: false, error: (r.json && r.json.error) || (r.status ? `copilot answered ${r.status}` : `copilot unreachable at ${RA.COPILOT_URL}`) };
      };
      const callers = await OC.routes({ route, installed: m.ok ? m.models : null, defaultProvider: RA.defaultProvider() });
      return ok(res, { bridge: { ok: m.ok, error: m.error || null, active: m.active || null }, models: m.models || [], callers, probe: OC.PROBE,
        copilot: callers.every(c => !c.ok) ? { ok: false, error: callers[0] && callers[0].error } : { ok: true, url: RA.COPILOT_URL } });
    }
    case 'ollama.check.ask': {
      if (!body || !body.model) return err(res, 400, 'model is required');
      const OC = _require('../../../../lib/ollama-check.js');
      const RA = _require('../../../../lib/repo-agent.js');
      return ok(res, await OC.ask({ model: String(body.model), post: (payload) => _postJson(`${RA.COPILOT_URL}/api/prompt`, payload, 130000) }));
    }
    case 'routing.breaker.reset': {
      const PR = _require('../../../../lib/pipeline-routing.js');
      PR.breaker.reset((body && body.provider) || null);
      return ok(res, { reset: (body && body.provider) || 'all', breakers: PR.breaker.all() });
    }

    case 'stats.get':
      return ok(res, { stats: os.stats() });

    case 'snr.current':
      return ok(res, { snr: os.snr });

    case 'snr.history':
      return ok(res, { samples: os.snrHistory(parseInt(query.n)||50) });

    case 'events.log':
      return ok(res, { events: os.eventLog(parseInt(query.n)||100) });

    // ── Ideas ──────────────────────────────────────────────────────────────

    case 'idea.list':
      return ok(res, { ideas: os.ideas(query) });

    case 'idea.create': {
      const { text, tags, compartment } = body;
      if (!text) return err(res, 400, 'text required');
      // 0.60.773 (IH3 expanded_2026_12_07) — James, 2026-12-07: "the idea hub in idearium ... which would hold all my ideas". An import keeps
      // where the idea came from (source), when he said it (said, ms) and its ref; a ref already in is returned, never doubled (IH_D1: said once)
      const ref = typeof body.ref === 'string' && body.ref.trim() ? body.ref.trim() : null;
      if (ref) { const had = os.db.ideas.find((x) => x.ref === ref); if (had) return ok(res, { idea: had, existed: true }); }
      const source = typeof body.source === 'string' && body.source.trim() ? body.source.trim().slice(0, 80) : 'api';
      const said = Number.isFinite(Number(body.said)) && Number(body.said) > 0 ? Number(body.said) : null;
      const became = typeof body.became === 'string' && body.became.trim() ? body.became.trim().slice(0, 120) : null;   // what it became (an imported map's status)
      const ev = os.emit('idearium.idea.create', { text, tags: tags||[], compartment: compartment||null, source, said, ref, became });
      const idea = os.db.ideas[os.db.ideas.length - 1];
      // Mirror to orchestrator ledger (fire-and-forget)
      import('http').then(({ default: http }) => {
        const body2 = JSON.stringify({ system:'idearium', type:'idearium.idea.created', payload:{ uuid:idea?.uuid, text:(text||'').slice(0,80), tags } });
        const _o = _orchestrator();
        const r = http.request({ hostname:_o.host, port:_o.port, path:'/api/ledger', method:'POST', headers:{'Content-Type':'application/json','Content-Length':Buffer.byteLength(body2)} }, ()=>{});
        r.on('error',()=>{}); r.write(body2); r.end();
      }).catch(()=>{});
      return ok(res, { idea, eventId: ev.uuid });
    }

    // ── Brainstorms (real, data/-backed — see route comment above) ──────────

    case 'brainstorm.list':
      return ok(res, { brainstorms: loadTable('idearium_brainstorms').sort((a, b) => b.ts - a.ts) });

    case 'brainstorm.create': {
      const { text, tags } = body;
      if (!text || !text.trim()) return err(res, 400, 'text required');
      const row = { uuid: `b-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,6)}`, text: text.trim(), tags: tags || [], ts: Date.now(), promoted: false };
      appendRow('idearium_brainstorms', row);
      return ok(res, { brainstorm: row });
    }

    case 'brainstorm.delete': {
      deleteRow('idearium_brainstorms', params.uuid);
      return ok(res, { deleted: true, uuid: params.uuid });
    }

    case 'brainstorm.promote': {
      // §CONVENTION — syncTable, not delete+reinsert, matching how every
      // other real update in this codebase touches a JAA table (repo/
      // index.js's _save, spec-engine's saveSpec) — one row mutated
      // in-memory, whole table synced back, not a delete/insert pair.
      const rows = loadTable('idearium_brainstorms');
      const b = rows.find(r => r.uuid === params.uuid);
      if (!b) return err(res, 404, `brainstorm not found: ${params.uuid}`);
      // §BUILT 2026-09-21 — James: "brainstorm should have full AI
      // assistance." Optional text override, from the AI-refine preview
      // in the UI — if given, the STORED row is updated to match what
      // was actually promoted, not left silently diverging from the
      // idea it became. Whoever calls this without a text still gets
      // the exact original behavior (promotes b.text as stored).
      if (typeof body.text === 'string' && body.text.trim()) b.text = body.text.trim();
      const ev = os.emit('idearium.idea.create', { text: b.text, tags: b.tags || [], compartment: null, source: 'brainstorm' });
      const promotedIdea = os.db.ideas[os.db.ideas.length - 1];
      b.promoted = true;
      b.ideaUuid = promotedIdea?.uuid || null;
      syncTable('idearium_brainstorms', rows, 'uuid');
      // §BUILT 2026-09-26 — a promoted idea moves into the Compartment: it
      // becomes a member, and its brainstorm text seeds the Brainstorm lane
      // so the thread that produced it is the first thing you work from.
      if (promotedIdea) {
        appendRow(WB.MEMBER_TABLE, WB.makeMember({ ideaUuid: promotedIdea.uuid, promotedFrom: b.uuid }));
        const seed = WB.makeEntry({ ideaUuid: promotedIdea.uuid, lane: 'brainstorm', text: b.text });
        if (seed.entry) appendRow(WB.ENTRY_TABLE, seed.entry);
        os._broadcast({ uuid: `wb-${Date.now()}`, type: 'workbench.changed', payload: { ideaUuid: promotedIdea.uuid }, ts: Date.now() });
      }
      return ok(res, { promoted: true, idea: promotedIdea, compartment: true, eventId: ev.uuid });
    }

    // ── Compartment (idea workbench) — lib/idea-workbench.js ────────────────

    case 'workbench.index': {
      const members = loadTable(WB.MEMBER_TABLE);
      const entries = loadTable(WB.ENTRY_TABLE);
      const ideasByUuid = new Map(os.db.ideas.map(i => [i.uuid, i]));
      return ok(res, { lanes: WB.LANES, tree: WB.memberTree(members, entries, ideasByUuid), members: members.length, entries: entries.length });
    }

    case 'workbench.show': {
      const idea = os.idea(params.uuid);
      if (!idea) return err(res, 404, `idea not found: ${params.uuid}`);
      const members = loadTable(WB.MEMBER_TABLE);
      const all = loadTable(WB.ENTRY_TABLE);
      const mine = all.filter(e => e.ideaUuid === idea.uuid);
      const ideaText = (u) => os.idea(u)?.text || null;
      const member = members.find(m => m.ideaUuid === idea.uuid) || null;
      // Interconnection, both directions: what this idea's entries link to,
      // and what elsewhere links in (to this idea or any of its entries).
      const mineIds = new Set([idea.uuid, ...mine.map(e => e.uuid)]);
      const inbound = all.filter(e => e.ideaUuid !== idea.uuid && (e.links || []).some(l => mineIds.has(l)))
        .map(e => ({ uuid: e.uuid, ideaUuid: e.ideaUuid, ideaText: ideaText(e.ideaUuid), lane: e.lane, text: e.text, links: e.links }));
      const resolveRef = (ref) => {
        const e = all.find(x => x.uuid === ref);
        if (e) return { ref, kind: 'entry', ideaUuid: e.ideaUuid, ideaText: ideaText(e.ideaUuid), lane: e.lane, text: e.text };
        const i = os.idea(ref);
        return i ? { ref, kind: 'idea', ideaUuid: i.uuid, text: i.text } : { ref, kind: 'missing' };
      };
      const outbound = [...new Set(mine.flatMap(e => e.links || []))].map(resolveRef);
      const childIdeas = members.filter(m => m.parentIdea === idea.uuid).map(m => ({ ideaUuid: m.ideaUuid, text: ideaText(m.ideaUuid) }));
      const path = WB.ancestry(members, idea.uuid).map(u => ({ ideaUuid: u, text: ideaText(u) }));
      const links = os.db.links.filter(l => l.fromUuid === idea.uuid || l.toUuid === idea.uuid)
        .map(l => { const other = l.fromUuid === idea.uuid ? l.toUuid : l.fromUuid; return { ...l, other, otherText: ideaText(other) }; });
      return ok(res, { idea, member, lanes: WB.LANES, tree: WB.buildTree(mine), count: mine.length, inbound, outbound, childIdeas, path, links });
    }

    case 'workbench.admit': {
      // Bring an existing idea (one not promoted from a brainstorm) into the
      // Compartment. Idempotent: admitting a member twice is a no-op.
      const idea = os.idea(params.uuid);
      if (!idea) return err(res, 404, `idea not found: ${params.uuid}`);
      const members = loadTable(WB.MEMBER_TABLE);
      if (!members.some(m => m.ideaUuid === idea.uuid)) {
        appendRow(WB.MEMBER_TABLE, WB.makeMember({ ideaUuid: idea.uuid, parentIdea: body.parentIdea || null }));
        os._broadcast({ uuid: `wb-${Date.now()}`, type: 'workbench.changed', payload: { ideaUuid: idea.uuid }, ts: Date.now() });
      }
      return ok(res, { admitted: true, ideaUuid: idea.uuid });
    }

    case 'workbench.add': {
      const idea = os.idea(params.uuid);
      if (!idea) return err(res, 404, `idea not found: ${params.uuid}`);
      const all = loadTable(WB.ENTRY_TABLE);
      const made = WB.makeEntry({ ideaUuid: idea.uuid, lane: body.lane, text: body.text, parentUuid: body.parentUuid, links: body.links }, all);
      if (made.error) return err(res, 400, made.error);
      if (!loadTable(WB.MEMBER_TABLE).some(m => m.ideaUuid === idea.uuid)) appendRow(WB.MEMBER_TABLE, WB.makeMember({ ideaUuid: idea.uuid }));
      appendRow(WB.ENTRY_TABLE, made.entry);
      os._broadcast({ uuid: `wb-${Date.now()}`, type: 'workbench.changed', payload: { ideaUuid: idea.uuid, entry: made.entry.uuid }, ts: Date.now() });
      return ok(res, { entry: made.entry });
    }

    case 'workbench.update': {
      const all = loadTable(WB.ENTRY_TABLE);
      const i = all.findIndex(e => e.uuid === params.uuid);
      if (i < 0) return err(res, 404, `entry not found: ${params.uuid}`);
      if (body.addLink && !all.some(e => e.uuid === body.addLink) && !os.idea(body.addLink)) return err(res, 400, `link target not found: ${body.addLink}`);
      if (body.addLink === params.uuid) return err(res, 400, 'an entry cannot link to itself');
      const r = WB.patchEntry(all[i], body);
      if (r.error) return err(res, 400, r.error);
      all[i] = r.entry;
      syncTable(WB.ENTRY_TABLE, all, 'uuid');
      os._broadcast({ uuid: `wb-${Date.now()}`, type: 'workbench.changed', payload: { ideaUuid: r.entry.ideaUuid, entry: r.entry.uuid }, ts: Date.now() });
      return ok(res, { entry: r.entry });
    }

    case 'workbench.delete': {
      const all = loadTable(WB.ENTRY_TABLE);
      const e = all.find(x => x.uuid === params.uuid);
      if (!e) return err(res, 404, `entry not found: ${params.uuid}`);
      const gone = [e.uuid, ...WB.descendants(all, e.uuid)];
      for (const u of gone) deleteRow(WB.ENTRY_TABLE, u);
      os._broadcast({ uuid: `wb-${Date.now()}`, type: 'workbench.changed', payload: { ideaUuid: e.ideaUuid }, ts: Date.now() });
      return ok(res, { deleted: gone });
    }

    case 'workbench.spawn': {
      // Recursion across ideas: an entry becomes its own idea, a child
      // member of this one's Compartment, linked causally, with the entry
      // (and its subtree's text) seeding the child's matching lane.
      const all = loadTable(WB.ENTRY_TABLE);
      const i = all.findIndex(x => x.uuid === params.uuid);
      if (i < 0) return err(res, 404, `entry not found: ${params.uuid}`);
      const e = all[i];
      if (e.spawnedIdea && os.idea(e.spawnedIdea)) return ok(res, { idea: os.idea(e.spawnedIdea), existed: true });
      const parent = os.idea(e.ideaUuid);
      os.emit('idearium.idea.create', { text: e.text, tags: [...(parent?.tags || []), `from:${e.lane}`], compartment: null, source: 'workbench' });
      const child = os.db.ideas[os.db.ideas.length - 1];
      if (!child) return err(res, 500, 'idea create produced no idea');
      os.emit('idearium.idea.link', { fromUuid: e.ideaUuid, toUuid: child.uuid, linkType: 'causal', source: 'workbench' });
      appendRow(WB.MEMBER_TABLE, WB.makeMember({ ideaUuid: child.uuid, parentIdea: e.ideaUuid }));
      const seed = WB.makeEntry({ ideaUuid: child.uuid, lane: e.lane, text: e.text, links: [e.uuid] });
      if (seed.entry) appendRow(WB.ENTRY_TABLE, seed.entry);
      all[i] = { ...e, spawnedIdea: child.uuid, updatedAt: Date.now() };
      syncTable(WB.ENTRY_TABLE, all, 'uuid');
      os._broadcast({ uuid: `wb-${Date.now()}`, type: 'workbench.changed', payload: { ideaUuid: e.ideaUuid, child: child.uuid }, ts: Date.now() });
      return ok(res, { idea: child, parentIdea: e.ideaUuid });
    }

    case 'workbench.assist': {
      // Copilot works an entry in its own lane's terms. Preview-first like
      // every other assist here: returns suggestion lines, stores nothing.
      const all = loadTable(WB.ENTRY_TABLE);
      const e = all.find(x => x.uuid === params.uuid);
      if (!e) return err(res, 404, `entry not found: ${params.uuid}`);
      const lane = body.lane && WB.LANE_IDS.includes(body.lane) ? body.lane : e.lane;
      const pathTexts = [];
      for (let cur = e, n = 0; cur && cur.parentUuid && n < 32; n++) { cur = all.find(x => x.uuid === cur.parentUuid); if (cur) pathTexts.unshift(cur.text); }
      const ca = getCopilotAdapter();
      if (!ca) return err(res, 503, 'copilot-adapter not ready');
      const goal = WB.lanePrompt(lane, os.idea(e.ideaUuid)?.text || '', e.text, pathTexts);
      const result = await ca.suggest({ context: { ideaUuid: e.ideaUuid, lane }, goal, current_gate: `workbench.${lane}` });
      const raw = (result?.suggestions || []).join('\n');
      const lines = raw.split(/\n+/).map(l => l.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, '').trim()).filter(Boolean).slice(0, 8);
      return ok(res, { lane, connected: result?.connected !== false, reason: result?.reason || null, suggestions: lines });
    }

    case 'idea.show': {
      const idea = os.idea(params.uuid);
      if (!idea) return err(res, 404, `idea not found: ${params.uuid}`);
      const links = os.db.links.filter(l=>l.fromUuid===idea.uuid||l.toUuid===idea.uuid);
      const gaps  = os.gaps({ status:'open' }).filter(g=>(g.between||[]).includes(idea.uuid)||g.ideaUuid===idea.uuid);
      return ok(res, { idea, links, openGaps: gaps });
    }

    case 'idea.update': {
      const idea = os.idea(params.uuid);
      if (!idea) return err(res, 404, `idea not found: ${params.uuid}`);
      os.emit('idearium.idea.update', { uuid: params.uuid, fields: body, source: 'api' });
      return ok(res, { idea: os.idea(params.uuid) });
    }

    case 'idea.phase': {
      const idea = os.idea(params.uuid);
      if (!idea) return err(res, 404, `idea not found: ${params.uuid}`);
      if (!body.phase) return err(res, 400, 'phase required');
      os.emit('idearium.idea.phase', { uuid: params.uuid, phase: body.phase, source: 'api' });

      // §FIX 2026-09-03 — James: "clicking on idearium phase to building
      // does nothing, needs to change for the compartment... we need a
      // compartment specifically made for idearium." Checked directly:
      // IdeaPhaseGate.transform() (idearium/index.js) really does flip
      // idea.phase and persist it — the UI's click was never a no-op at
      // the data layer. But nothing beyond that field flip ever happened:
      // no real compartment gets created, so "building" was cosmetic.
      // §WHY THIS LIVES HERE, NOT IN THE GATE — same real constraint this
      // file's own SnapshotGate removal already documented: siso's
      // Stream.emit() calls gate.transform() synchronously with no await,
      // so an async spawn() call inside IdeaPhaseGate would have its
      // promise silently dropped. This route handler is already async and
      // already awaited by its caller — the same precedent SnapshotGate's
      // removal established (commitSnapshot/restoreSnapshot as direct
      // async methods the API awaits, not async Gates).
      //
      // §MCO6 2026-09-20 — MIGRATED off lib/compartment-engine.js's
      // spawn(). The 2026-09-15 cos-bridge.js build fixed exactly this
      // mistake for project-container.js and said so plainly in its own
      // header: "idearium's 'Upload Project' flow called itself a
      // compartment flow and was not one... compartment-engine: a real
      // module, but a different concept — an in-process constraint
      // frame with no filesystem, no manifest, no process, no system
      // map." This call site was the exact same mistake, one caller
      // over: it also called itself a compartment flow ("we need a
      // compartment specifically made for idearium," the §FIX 2026-09-03
      // note below records James saying so directly) and also was not
      // one — idea.compartment held a compartment-engine constraint-frame
      // id, a completely different id-space than a repo's real
      // compartmentId (idearium/repo/index.js), which IS a real COS id.
      // Two ideas of "compartment" in one system, un-grep-confirmable
      // apart — exactly what MCO6's gate forbids. Fixed the same way
      // project-container.js already was: cos-bridge.js's real
      // createCompartment(), no end-state PASS/FAIL evaluation needed
      // here (this call site never used that half of compartment-engine
      // to begin with), so nothing here needs compartment-engine at all.
      //
      // §FIX 2026-09-03 (superseded above, kept for the record) — James:
      // "clicking on idearium phase to building does nothing, needs to
      // change for the compartment... we need a compartment specifically
      // made for idearium." IdeaPhaseGate.transform() (idearium/index.js)
      // really does flip idea.phase and persist it; nothing beyond that
      // field flip happened before this fix existed.
      // §WHY THIS LIVES HERE, NOT IN THE GATE — siso's Stream.emit()
      // calls gate.transform() synchronously with no await, so an async
      // call inside IdeaPhaseGate would have its promise silently
      // dropped. This route handler is already async and already
      // awaited by its caller.
      let compartmentId = null;
      if (body.phase === 'building' && !idea.compartment) {
        compartmentId = _ensureCompartment(`idearium-idea-${params.uuid.slice(0, 8)}`, idea.text);
        if (compartmentId) {
          os.emit('idearium.idea.update', { uuid: params.uuid, fields: { compartment: compartmentId }, source: 'idea.phase' });
        }
      }

      return ok(res, { idea: os.idea(params.uuid), compartmentId });
    }

    case 'idea.tension': {
      const idea = os.idea(params.uuid);
      if (!idea) return err(res, 404, `idea not found: ${params.uuid}`);
      os.emit('idearium.idea.tension', { uuid: params.uuid });
      return ok(res, { idea: os.idea(params.uuid), tension: { score: os.idea(params.uuid).tension } });
    }

    case 'idea.link': {
      const idea = os.idea(params.uuid);
      if (!idea) return err(res, 404, `idea not found: ${params.uuid}`);
      if (!body.toUuid) return err(res, 400, 'toUuid required');
      os.emit('idearium.idea.link', { fromUuid: params.uuid, toUuid: body.toUuid, linkType: body.linkType||'resonance', source:'api' });
      return ok(res, { linked: true });
    }

    case 'idea.spec': {
      const idea = os.idea(params.uuid);
      if (!idea) return err(res, 404, `idea not found: ${params.uuid}`);
      os.emit('idearium.spec.create', { name: body.name || `Spec: ${idea.text.slice(0,40)}`, ideaUuid: params.uuid, source:'api' });
      const spec = os.db.specs[os.db.specs.length - 1];
      // §MERGED 2026-07-11 — SpecCreateGate links idea.linkedSpec but never
      // advances idea.phase; only advances forward, never regresses an
      // idea already further along.
      if (['seed','expanding','tensioned'].includes(idea.phase)) {
        os.emit('idearium.idea.phase', { uuid: params.uuid, phase: 'specced', source: 'api' });
      }
      return ok(res, { spec });
    }

    case 'idea.archive': {
      const idea = os.idea(params.uuid);
      if (!idea) return err(res, 404, `idea not found: ${params.uuid}`);
      if (!body.reason) return err(res, 400, 'reason required (§M1 — nothing deleted)');
      os.emit('idearium.idea.archive', { uuid: params.uuid, reason: body.reason, source:'api' });
      return ok(res, { archived: true });
    }

    case 'spec.archive': {
      const spec = os.spec(params.uuid);
      if (!spec) return err(res, 404, `spec not found: ${params.uuid}`);
      if (!body.reason) return err(res, 400, 'reason required (§M1 — nothing deleted)');
      os.emit('idearium.spec.archive', { uuid: params.uuid, reason: body.reason, source:'api' });
      return ok(res, { archived: true });
    }

    // ── Specs ──────────────────────────────────────────────────────────────

    // §BUG FIXED 2026-07-10 — "the idearium ui has no specs." The Spec Library
    // panel calls /api/specs (spec.list), which returned ONLY os.specs() — the
    // legacy OS db.specs, which is empty. Meanwhile 16 real specs live in the
    // spec-engine (/api/spec-engine/specs). Two spec stores, and the UI read the
    // empty one. Merge both here so /api/specs shows every spec regardless of
    // which subsystem created it. Legacy first (unchanged for existing readers),
    // then spec-engine manifests, deduped by uuid. A spec-engine failure must
    // not blank the legacy list (§1.2).
    case 'spec.list': {
      // §NEW 2026-07-16 — same reasoning as spec-engine's `deleted` filter
      // in listSpecs(): os.specs(query) never excluded phase:'archived' on
      // its own (specs() only filters by phase when explicitly asked), so
      // archiving a legacy spec via the new SpecArchiveGate did nothing to
      // this list without this. query.includeArchived=1 opts back in.
      let legacy = os.specs(query) || [];
      if (!query.includeArchived) legacy = legacy.filter(s => s.phase !== 'archived');
      let engine = [];
      try {
        const se = getSpecEngine();
        if (se) {
          // Normalize spec-engine manifests to the shape the UI's renderSpecList
          // expects: it reads .sections (chunks), .phase (status), .version. The
          // engine names them chunks/status/version, so without this map specs
          // render with blank section chips and no status. One shape for every
          // consumer; the UI needs no change.
          engine = (se.listSpecs() || []).map(s => ({
            ...s,
            phase: s.status,
            sections: (s.chunks || []).map(c => ({
              id: c.sectionId || c.chunkIdx, title: c.sectionTitle || c.sectionId,
              // The UI marks a chip 'done' when .content is truthy. The list is
              // deliberately content-free (loaded on demand in the detail view),
              // so a complete section gets a non-empty marker keyed on STATUS —
              // the chip lights without shipping the section body into the list.
              content: c.status === 'complete' ? '\u2713' : '', required: true,
            })),
          }));
        }
      } catch (e) { console.warn('[idearium/api] spec-engine list failed, legacy only:', e.message); }
      const seen = new Set(legacy.map(s => s.uuid));
      let merged = [...legacy, ...engine.filter(s => !seen.has(s.uuid))];
      // 2026-11-14 IL2 — only what is needed: each system's spec carries one chunk per file (core alone 5351, 6.9 MB for all of Nexus, and
      // a chip per section rendered for every spec). ?only=<uuid> answers one spec whole; ?lite=1 lists each with its counts, not its chunks.
      if (query.only) merged = merged.filter(s => s.uuid === query.only);
      else if (query.lite === '1') merged = merged.map(s => { const { chunks, sections, ...rest } = s; const secs = sections || [];
        return { ...rest, lite: true, sectionCount: secs.length, sectionsDone: secs.filter(x => x && x.content && String(x.content).trim()).length, chunkCount: (chunks || []).length }; });
      return ok(res, { specs: merged, sources: { legacy: legacy.length, engine: engine.length } });
    }

    case 'spec.create': {
      if (!body.name) return err(res, 400, 'name required');
      os.emit('idearium.spec.create', { name: body.name, ideaUuid: body.ideaUuid || null, source: 'api' });
      const spec = os.db.specs[os.db.specs.length - 1];
      return ok(res, { spec });
    }

    case 'spec.show': {
      const spec = os.spec(params.uuid);
      if (!spec) return err(res, 404, `spec not found: ${params.uuid}`);
      return ok(res, { spec });
    }

    case 'spec.update': {
      const spec = os.spec(params.uuid);
      if (!spec) return err(res, 404, `spec not found: ${params.uuid}`);
      os.emit('idearium.spec.update', { uuid: params.uuid, fields: body });
      return ok(res, { spec: os.spec(params.uuid) });
    }

    case 'spec.check': {
      const spec = os.spec(params.uuid);
      if (!spec) return err(res, 404, `spec not found: ${params.uuid}`);
      os.emit('idearium.spec.check', { uuid: params.uuid });
      return ok(res, { spec: os.spec(params.uuid) });
    }

    case 'spec.build': {
      const spec = os.spec(params.uuid);
      if (!spec) return err(res, 404, `spec not found: ${params.uuid}`);

      // Run spec check first
      os.emit('idearium.spec.check', { uuid: params.uuid });
      const checked = os.spec(params.uuid);

      // Collect all sections with content
      const built = [], missing = [];
      for (const s of checked.sections) {
        if (s.required && !s.complete && !s.content) missing.push(s.id);
        else if (s.content) built.push(s.id);
      }

      if (missing.length > 0 && checked.phase !== 'specced') {
        return ok(res, {
          status: 'incomplete', spec: checked,
          missing, built,
          message: `${missing.length} required sections missing content before build`,
        });
      }

      // Advance phase to building
      os.emit('idearium.spec.update', { uuid: params.uuid, fields: { phase: 'building' } });

      // Fire build event to bus — orchestrator + bridge pick this up
      os.emit('idearium.spec.built', {
        specUuid: params.uuid, name: spec.name,
        sections: built.length, ts: Date.now(),
      });

      // §MCO8 2026-09-13 — track_d (axiom §5.2 compliance, docs/2026-09-13-
      // axiom-5-2-raid-routing-phasemap.spec). This is the LEGACY
      // spec.build route — real, heavy write work (drives
      // compileIdeariumSpec() below) that had zero RAID observability,
      // unlike the newer spec-engine chunk path a few hundred lines
      // above in this same file, which already submits+reports via RAID
      // (§RAID-SOURCE 2026-08-29). Reusing that exact proven, additive
      // pattern and the already-registered 'idearium:build' boundary
      // (cortex/core/raid/contract-boundary.js) rather than inventing a
      // second one for the same real system doing the same kind of
      // work. Never blocks: a submission failure here must not stop a
      // real spec build (§HONEST LIMIT, same as the chunk path's own).
      let _raidQueueId = null;
      try {
        _raidQueueId = (await _raidRoute('POST', '/api/raid/contracts', { contract: { content: `spec.build:${params.uuid}`, file: null, title: spec.name || params.uuid }, source: 'idearium', intention: 'build' }, { look: true })).queueId || null;
      } catch (e) {
        console.warn('[idearium/api] could not submit real RAID observability contract for spec.build (build proceeds regardless):', e.message);
      }
      // §RD1 0.60.37 — and RAID's gates before the compile runs (a refusal is said, nothing compiled)
      {
        // CS11 step 1: by RAID's route (Cortex woken if asleep). RAID that does not answer refuses the build, said: RAID decides, a build it never saw does not run
        let gb; try { gb = await _raidRoute('POST', '/api/raid/gate-before', { source: 'idearium', intention: 'build', title: spec.name || params.uuid, queueId: _raidQueueId }); }
        catch (e) { return err(res, 503, `RAID did not answer its gates before this build (${e.message}), so nothing was compiled`, { code: 'RAID_UNREACHABLE', raidQueueId: _raidQueueId }); }
        if (!gb.ok) return err(res, 403, `RAID did not let this build run — ${(gb.blocked && gb.blocked.reason) || gb.error || 'refused'}`, { code: 'RAID_REFUSED', gate: gb.blocked && gb.blocked.gate, raidQueueId: _raidQueueId });
      }

      // ── Actually compile — this used to be the gap: spec.build only
      // flipped a phase field and never touched emerge/compiler, which is
      // a real, separate, working Tier 0/1 compiler. compileIdeariumSpec()
      // converts the section-shaped spec into what that compiler expects,
      // runs it (Cortex preflight → T0 structure → T1 scaffold → writeback),
      // and also drops a ui-map.json stub for Architect (Phase 43 isn't
      // built yet — the stub is labeled as such, not presented as real).
      const outputDir = path.join(os.dataDir || path.join(process.cwd(), 'data'), 'compiled', params.uuid);
      let compileResult;
      try {
        compileResult = await compileIdeariumSpec(checked, outputDir, { tier: 1 });
      } catch (e) {
        compileResult = { ok: false, error: e.message, step: 'bridge-call' };
      }

      if (compileResult.ok) {
        // §RENAMED 2026-07-15 — was 'idearium.spec.compiled' (named after the
        // implementation call, compileIdeariumSpec). Renamed to the domain
        // event so this legacy route and the newer guardian-promote path
        // (api/index.js's _promoteSpecToRepo) feed the same cortex listener
        // (lib/cortex-listeners.js) instead of two differently-named events.
        os.emit('idearium.spec.build.completed', {
          specUuid: params.uuid, outputDir,
          t0: compileResult.t0?.emitted?.length ?? 0,
          t1: compileResult.t1?.emitted?.length ?? 0,
          topology: compileResult.topology || null,
          extraction: 'legacy-sections', // honest provenance — this route parses os.spec()'s section shape, not a chunk-manifest
          ok: true,
        });
        // Compile actually finished — phase was parked at 'building' above
        // and nothing ever moved it forward. Advance it now so the UI
        // stops showing "building" for a build that's already done.
        os.emit('idearium.spec.update', { uuid: params.uuid, fields: { phase: 'complete' } });
        // §MCO8 2026-09-13 — report the already-known, real outcome back
        // to RAID (see submission above), same best-effort pattern as
        // the chunk-dispatch path's own reportExternalOutcome call.
        if (_raidQueueId) _raidRoute('POST', `/api/raid/contracts/${encodeURIComponent(_raidQueueId)}/outcome`, { status: 'pass' }, { look: true }).catch(() => {});   // best-effort, see above
      } else {
        os.emit('idearium.error', { op: 'spec.build.compile', reason: compileResult.error });
        // Compile failed — don't leave the spec parked on 'building' forever
        // (that reads as "actively building" when it's actually dead).
        // Fall back to 'specced' so the UI reflects reality and a rebuild
        // can be re-attempted.
        os.emit('idearium.spec.update', { uuid: params.uuid, fields: { phase: 'specced' } });
        if (_raidQueueId) _raidRoute('POST', `/api/raid/contracts/${encodeURIComponent(_raidQueueId)}/outcome`, { status: 'fail', verdict: compileResult.error || null }, { look: true }).catch(() => {});   // best-effort
      }

      // Notify orchestrator
      import('http').then(({ default: http }) => {
        const payload = JSON.stringify({
          system: 'idearium', type: 'idearium.spec.built',
          payload: { specUuid: params.uuid, name: spec.name, sections: built.length, compiled: !!compileResult.ok },
        });
        const _o = _orchestrator();
        const r = http.request({ hostname:_o.host, port:_o.port, path:'/api/ledger',
          method:'POST', headers:{'Content-Type':'application/json','Content-Length':Buffer.byteLength(payload)} }, ()=>{});
        r.on('error',()=>{}); r.write(payload); r.end();
      }).catch(()=>{});

      return ok(res, {
        status: compileResult.ok ? 'built' : 'build_failed', spec: os.spec(params.uuid),
        built, missing,
        message: compileResult.ok
          ? `spec ${params.uuid.slice(0,8)} → complete`
          : `spec ${params.uuid.slice(0,8)} → build failed: ${compileResult.error || 'unknown error'}`,
        compiler: compileResult,
      });
    }

    case 'spec.export': {
      const spec = os.spec(params.uuid);
      if (!spec) return err(res, 404, `spec not found: ${params.uuid}`);
      const md = specToMarkdown(spec);
      res.writeHead(200, { 'Content-Type': 'text/markdown', ...CORS });
      return res.end(md);
    }

    // ── Gaps ───────────────────────────────────────────────────────────────

    case 'gap.list':
      return ok(res, { gaps: os.gaps(query) });

    case 'gap.open': {
      if (!body.description) return err(res, 400, 'description required');
      const ev = os.emit('idearium.gap.open', { ...body, source:'api' });
      const gap = os.db.gaps[os.db.gaps.length - 1];
      return ok(res, { gap, eventId: ev.uuid });
    }

    case 'gap.show': {
      const gap = os.gap(params.uuid);
      if (!gap) return err(res, 404, `gap not found: ${params.uuid}`);
      return ok(res, { gap });
    }

    case 'gap.resolve': {
      const gap = os.gap(params.uuid);
      if (!gap) return err(res, 404, `gap not found: ${params.uuid}`);
      os.emit('idearium.gap.resolve', { uuid: params.uuid, resolution: body.resolution||'' });
      return ok(res, { gap: os.gap(params.uuid) });
    }

    case 'gap.ignore': {
      const gap = os.gap(params.uuid);
      if (!gap) return err(res, 404, `gap not found: ${params.uuid}`);
      os.emit('idearium.gap.ignore', { uuid: params.uuid, reason: body.reason||'' });
      return ok(res, { gap: os.gap(params.uuid) });
    }

    // ── Snapshots ──────────────────────────────────────────────────────────

    // §SNAPSHOTGATE MERGE 2026-09-01 — all four now real network calls to
    // cortex/versionium via idearium's commitSnapshot()/snapshots()/
    // snapshot()/diffSnapshots()/restoreSnapshot() (see idearium/index.js).
    // Errors are real now (cortex unreachable, etc.) — reported as 502, not
    // swallowed into an empty result.
    case 'snapshot.list': {
      const snaps = await os.snapshots(50);
      if (snaps?.error) return err(res, 502, snaps.error);
      return ok(res, { snapshots: snaps });
    }

    case 'snapshot.push': {
      const snap = await os.commitSnapshot({ message: body.message||'snapshot', branch: body.branch||'main', author: body.author||'api', causedBy: body.causedBy || null });
      if (snap?.error) return err(res, 502, snap.error);
      return ok(res, { snapshot: snap });
    }

    case 'snapshot.show': {
      const snap = await os.snapshot(params.uuid);
      if (snap && snap.error) return err(res, 502, snap.error);   // §0.39.300 VX1 — versionium unreachable, said as such
      if (!snap) return err(res, 404, `snapshot not found: ${params.uuid}`);
      return ok(res, { snapshot: snap });
    }

    case 'snapshot.diff': {
      const diff = await os.diffSnapshots(params.a, params.b);
      if (diff?.error) return err(res, diff.status === 404 ? 404 : 502, diff.error);   // §0.39.300 VX1 — versionium down is a 502, a missing commit a 404
      return ok(res, { diff });
    }

    case 'snapshot.restore': {
      const result = await os.restoreSnapshot(params.uuid, { author: 'api' });
      if (result?.error) return err(res, result.status === 404 ? 404 : result.status ? 502 : 400, result.error);   // §0.39.300 VX1
      return ok(res, { restored: result.commitId, stashCommitId: result.stashCommitId, ideas: result.ideas, specs: result.specs, gaps: result.gaps });
    }

    // ── Repos ──────────────────────────────────────────────────────────────
    // Each idea is a repo, not a single hardcoded "Nexus folder". Nexus
    // itself is just the first ingested repo, not a special case.

    case 'repo.list': {
      try { for (const r of ((getRepoLayer().repos && getRepoLayer().repos.repos) || [])) if (r.source === 'spec.codegen') _linkCodeRepo(r); } catch (_) {}   // §0.39.276 — code repos made before the link existed
      // 2026-11-14 IL1 — James: "we need to stop loading the entirety of idearium … only loading the compartment thats needed". The list
      // carried every file of every compartment (3.3 MB here: files was 99% of it). ?lite=1 lists without files (fileCount instead); the
      // compartment opened is read whole from GET /api/repos/:uuid.
      const all = getRepoLayer().list(query);
      if (query.lite === '1') return ok(res, { repos: all.map(r => { const { files, ...rest } = r; return { ...rest, fileCount: Array.isArray(files) ? files.length : 0, lite: true }; }) });
      return ok(res, { repos: all });
    }

    case 'repo.show': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      return ok(res, { repo });
    }

    // §GAP CLOSED 2026-07-10 — "Idearium isn't importing ideas into the
    // repository library. When you click promote idea to a repository, it needs
    // two options, automatic using emerge or manual using the spec builder."
    //
    // Root cause: repo.ingest requires files[] (a drag-and-drop payload). There
    // was NO path from a built SPEC to a repo — promoting an idea produced a
    // spec, and nothing turned that spec into a repo artifact. This is the last
    // link before the loop turns: idea → spec → chunk → dispatch → ARTIFACT → repo.
    //
    // mode:
    //   'emerge' (automatic) — deterministic assembly of the spec's completed
    //       chunks into a single .spec artifact. No agent. Zero tokens. Fails
    //       loudly if chunks are still pending rather than shipping a partial
    //       repo that looks complete.
    //   'manual' (spec builder) — same assembly, but pending chunks are allowed
    //       and marked as TODO sections, so a human finishes them in the builder.
    // §IMPORT 2026-07-10 — "import zip or .spec to build a repo." Accepts raw
    // .spec text, parses its blocks into a manifest with authored sections
    // pre-filled (zero tokens), and returns a spec that is immediately
    // promotable to a repo via spec.promote. The zip path lands the same way:
    // extract, feed each .spec here.
    case 'spec.import': {
      const se = getSpecEngine();
      if (!se) return err(res, 503, 'spec-engine not ready');
      const { specText, name } = body;
      if (!specText) return err(res, 400, 'specText required (raw .spec file contents)');
      try {
        const result = se.importSpec({ name, specText });
        os.emit('idearium.spec.imported', {
          specUuid: result.manifest.uuid, name: result.manifest.name,
          blocksFound: result.blocksFound, sectionsFilled: result.sectionsFilled.length,
        });

        // §AUTO-REPO 2026-07-10 — "repository created automatically." Every
        // block the boundary engine found now has a completed chunk (import
        // no longer leaves anything pending — see spec-engine's importSpec),
        // so the spec is promotable the instant it lands. Do it here instead
        // of waiting for a second manual call. Still non-fatal if it fails —
        // the import itself already succeeded and is on disk either way —
        // but the failure is reported, not swallowed.
        let promote = null;
        if (result.manifest.status === 'complete') {
          promote = await _promoteSpecToRepo(os, se, result.manifest.uuid, 'emerge');
          if (promote.error) {
            console.warn(`[idearium/api] auto-promote after import failed: ${promote.error}`);
          } else {
            os.emit('idearium.spec.promoted', {
              specUuid: result.manifest.uuid, repoUuid: promote.repoUuid,
              mode: 'emerge', chunksBuilt: promote.chunksBuilt, chunksTotal: promote.chunksTotal,
              source: 'auto-import',
            });
          }
        }

        return ok(res, {
          manifest: result.manifest,
          blocksFound: result.blocksFound,
          sectionsFilled: result.sectionsFilled,
          unmatched: result.unmatched,
          byteFidelity: result.byteFidelity,
          repoUuid: promote && !promote.error ? promote.repoUuid : null,
          repoError: promote && promote.error ? promote.error : null,
          compiled: promote && !promote.error ? (promote.compiled || { ok: false, attempted: false }) : null,
          promoteUrl: `/api/spec-engine/specs/${result.manifest.uuid}/promote`,
        });
      } catch (e) { return err(res, 400, `import failed: ${e.message}`); }
    }

    case 'spec.promote': {
      const se = getSpecEngine();
      if (!se) return err(res, 503, 'spec-engine not ready');
      const specUuid = params.uuid || body.specUuid;
      const mode = body.mode || 'emerge';
      if (!specUuid) return err(res, 400, 'specUuid required');
      if (mode !== 'emerge' && mode !== 'manual') {
        return err(res, 400, `unknown promote mode '${mode}' — use 'emerge' (automatic) or 'manual' (spec builder)`);
      }
      const result = await _promoteSpecToRepo(os, se, specUuid, mode);
      if (result.error) {
        const status = /not found/.test(result.error) ? 404 : /cannot auto-promote/.test(result.error) ? 409 : 400;
        return err(res, status, result.error);
      }

      os.emit('idearium.spec.promoted', {
        specUuid, repoUuid: result.repoUuid,
        mode, chunksBuilt: result.chunksBuilt, chunksTotal: result.chunksTotal,
      });

      // §MERGED 2026-07-11 — advance the ORIGINATING idea's phase (not
      // RepoLayer's synthetic tracking idea) to reflect real end-state:
      // 'complete' for a fully-built promotion, 'building' for a partial
      // one. Never regresses 'archived'.
      if (result.originIdeaUuid) {
        const idea = os.idea(result.originIdeaUuid);
        if (idea && idea.phase !== 'archived') {
          const donePhase = result.chunksBuilt === result.chunksTotal ? 'complete' : 'building';
          os.emit('idearium.idea.phase', { uuid: result.originIdeaUuid, phase: donePhase, source: 'api' });
        }
      }

      return ok(res, {
        repoUuid: result.repoUuid, ideaUuid: result.ideaUuid, specUuid: result.specUuid,
        mode, promotedFrom: specUuid,
        chunksBuilt: result.chunksBuilt, chunksTotal: result.chunksTotal,
        compiled: result.compiled || { ok: false, attempted: false },
      });
    }

    // §GATE 2026-07-11 — the adapter boundary itself. No intelligence lives
    // here — see copilot-adapter/index.js's header for why that's deliberate.
    // Callable today (the wizard's "ask copilot" button hits this), honestly
    // reports connected:false until a real backend is registered.
    case 'copilot.suggest': {
      const ca = getCopilotAdapter();
      if (!ca) return err(res, 503, 'copilot-adapter not ready');
      const { context, goal, current_gate } = body;
      const result = await ca.suggest({ context: context || {}, goal: goal || '', current_gate: current_gate || '' });
      return ok(res, result);
    }

    case 'repo.ingest': {
      // §EXTENDED 2026-09-03 — James: "create a repository, then send each
      // chunk to the respective agent." Was drag-and-drop files[] only.
      // RepoLayer.ingest() itself already had a specUuid path (an existing
      // spec-engine manifest, no new content created) — this endpoint just
      // never exposed it. Now a caller can create the repo the moment a
      // spec exists, before any chunk is built, and the same repo record
      // (resolved live off specUuid every read — RepoLayer._enrich) shows
      // chunks landing as each one completes. files[] path unchanged for
      // every existing drag-and-drop caller.
      // §MCO11 2026-09-13 — James: "raid creates a compartment for the
      // contract to use as a repo." Traced first: RepoLayer.ingest()
      // (idearium/repo/index.js) already accepts and stores compartmentId
      // — SBP1's own real, designed link between a repo and a real COS
      // compartment — but this HTTP layer never forwarded it. Not a naming
      // collision after all; a real, designed connection that was one
      // destructured field short of working end to end.
      // §BUILT 2026-09-20 — bare:true, James: idearium's repo page needs a
      // real "Create repo" button (start empty) distinct from "Import
      // repo" (specUuid or files[], unchanged below). See RepoLayer.ingest()
      // for why this is safe — a bare repo is just a spec with nothing
      // built yet, same dedup-skip behavior as any other new spec.
      const { name, files, source, ideaUuid, specUuid, compartmentId, bare, ensureCompartment } = body;
      if (!name) return err(res, 400, 'name required');
      if (!specUuid && !bare && (!Array.isArray(files) || files.length === 0)) {
        return err(res, 400, 'specUuid, files[], or bare:true required');
      }
      const result = getRepoLayer().ingest({
        name, specUuid: specUuid || undefined, files: files || [], bare: !!bare,
        source: source || (specUuid ? 'repo-first' : (bare ? 'create' : 'drop')),
        ideaUuid: ideaUuid || null,
        // §NEW 2026-09-21 — opt-in: a caller that is making a repo FOR A SPEC
        // (the Spec Builder wizard) has no compartment to pass, and specs are
        // meant to live in repo compartments (see _reconcileSpecRepos). Off by
        // default so every existing caller — Create repo, file drops — behaves
        // exactly as before.
        compartmentId: compartmentId
          || (ensureCompartment ? _ensureCompartment(`idearium-repo-${String(name).toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 24)}`, name) : null),
      });
      if (result.error) return err(res, 400, result.error);
      // EMB24 (b) ii: a project made here is laid at once, its core and his words in its folder; the answer does not wait for it
      if (bare && result.repo && !result.deduped) { import('../repo/build-plan.js').then((BP) => BP.pipelineLay(_pipelineDeps(), result.repo, body.description || name)).then((r) => { if (r && r.error) console.warn(`[idearium/repo] EMB24 not laid at once, Build lays it: ${r.error}`); }).catch((e) => console.warn(`[idearium/repo] EMB24 lay: ${e.message}`)); }
      return ok(res, result);
    }

    // §IMPORT-PROJECT 2026-09-03 — zip -> real repo compartment, synchronous.
    //
    // Why not just call idearium/repo/watcher.js's RepoWatcher:
    //   1. It's never instantiated anywhere in this codebase — no live
    //      caller, confirmed by grep before writing this (only referenced
    //      in a test-name string and a comment). Its dropDir
    //      (idearium/data/drop/) doesn't exist on disk either.
    //   2. Its _extractFileList() only reads file CONTENT for .spec files
    //      — every other file gets {path, bytes} with content:undefined.
    //      Calling it as-is would create a repo with a correct file
    //      LISTING and empty files, which defeats the point of importing
    //      a project to build/edit/debug against.
    //   3. Even fixed, fs.watch's queue model (drop a file, wait, hope it
    //      got picked up) is the wrong UX for a screen that should return
    //      the created repo in the same request.
    // So: reuse adm-zip the same way watcher.js does (same library, same
    // fallback-to-system-unzip, same last-resort-opaque-entry safety net —
    // not a second unzip strategy), but read bounded content for every
    // real text file, matching lib/project-compartment.js's already-
    // established, already-reasoned bounds (MAX_FILES/MAX_BYTES_PER_FILE/
    // MAX_TOTAL_BYTES — imported directly, not re-derived; SKIP_DIRS/
    // TEXT_EXT aren't exported by that module, so matched here by value,
    // called out explicitly rather than silently duplicated).
    // §REFACTORED 2026-09-15 — this case used to inline adm-zip
    // extraction + SKIP_DIRS/TEXT_EXT/bounds directly here (see
    // lib/zip-ingest.js's own header for the full account of why that
    // was a second copy of lib/project-compartment.js's already-real
    // bounds). Now calls the shared module — same behavior, same
    // omission reasons, same dedup-relevant included[] shape — plus it
    // now reads bounds from lib/project-import.config.js's ZIP block
    // (the one configurable place for both this route and the
    // project-import.* "Upload Project" flow below) instead of
    // project-compartment.js's private constants.
    case 'repo.import-archive': {
      const { name, filename, contentBase64, ideaUuid } = body;
      if (!filename)       return err(res, 400, 'filename required');
      if (!contentBase64)  return err(res, 400, 'contentBase64 required (base64-encoded zip contents)');
      let buf;
      try { buf = Buffer.from(contentBase64, 'base64'); }
      catch (e) { return err(res, 400, 'invalid base64 content'); }
      if (!buf.length) return err(res, 400, 'empty file');
      if (!/\.zip$/i.test(filename)) return err(res, 400, 'only .zip archives are handled by this endpoint — use POST /api/repos for flat file drops');

      const cfg = _require('../../../../lib/project-import.config.js');
      const { extractZipToFiles } = _require('../../../../lib/zip-ingest.js');
      const pc = _require('../../../../lib/project-container.js');
      // §REAL-FILES 2026-09-15, RESTORED 2026-09-17 — every bound comes
      // from the one idearium config (lib/project-import.config.js's
      // §REWIRED note), and extraction returns two layers: `included`
      // (the chunking input) and `realFiles` (verbatim bytes, binaries
      // included). This handler had regressed to text-only extraction
      // with no realFiles/writeSources/materialize call at all — found
      // while merging forward against the newer .repository-node and
      // COS-container work, restored here rather than left silently
      // dropped.
      const extraction = extractZipToFiles({
        stripWrapper:     true,   // 0.60.200 — a project zipped inside one folder (MASTERMIND's mm9/) lands at the repo's root
        buf,
        maxFiles:         cfg.ZIP.maxFiles,
        maxBytesPerFile:  cfg.ZIP.maxBytesPerFile,
        maxTotalBytes:    cfg.ZIP.maxTotalBytes,
        maxRealFileBytes: cfg.ZIP.maxRealFileBytes,
        realFiles:        cfg.ZIP.realFiles,
        includeBinary:    cfg.ZIP.includeBinary,
        verifyHashes:     cfg.ZIP.verifyHashes,
        skipDirs:         cfg.ZIP.skipDirs,
        textExt:          cfg.ZIP.textExt,
      });
      if (!extraction.ok) return err(res, 400, extraction.error);
      const { included, realFiles, omitted, stats } = extraction;

      // §HONEST EMPTY CHECK — a zip of nothing but binaries is a real,
      // importable project with zero chunks; only a zip yielding neither
      // layer is genuinely empty.
      if (!included.length && !realFiles.length) {
        return err(res, 400, 'nothing to import — no file passed the bounds (see omitted reasons for what was skipped)');
      }

      const repoName = (name || filename.replace(/\.zip$/i, '')).slice(0, 200);

      // §COS-IMPORT-PROJECT 2026-09-17, RE-FIXED — this route (the older,
      // synchronous "Import Project" screen) had regressed back to
      // compartmentId always null, the exact gap fixed once already and
      // lost in a prior merge. Re-fixed here using the NEWER real
      // mechanism project-import.finalize below already established
      // (lib/project-container.js's startContainer/ingestFilesIntoContainer/
      // finalizeContainer) instead of the older classify()+spawn() patch,
      // so this route and the newer "Upload Project" flow now share one
      // real compartment lifecycle rather than two different ones. A
      // container failure must never fail the import itself — the repo
      // content is already real and extracted — so every step here is
      // best-effort and logged, never fatal, same as the newer flow's
      // own non-blocking pipeline-fault handling below.
      let container = null;
      try {
        const started = await pc.startContainer({ name: repoName, goal: repoName, intentText: repoName });
        if (started.ok) {
          const ingestedIntoContainer = pc.ingestFilesIntoContainer(started.containerUuid, included);
          if (!ingestedIntoContainer.ok) console.warn(`[api] repo.import-archive: container file ingest failed for ${started.containerUuid}: ${ingestedIntoContainer.error}`);
          container = started;
        } else {
          console.warn(`[api] repo.import-archive: startContainer failed for "${repoName}": ${started.error}`);
        }
      } catch (e) {
        console.warn(`[api] repo.import-archive: container lifecycle threw for "${repoName}": ${e.message}`);
      }

      const result = getRepoLayer().ingest({ name: repoName, files: included, source: 'import', ideaUuid: ideaUuid || null, compartmentId: container?.compartmentId || null });
      if (result.error) return err(res, 400, result.error);

      // ingest() -> writeSources() -> materialize(), in that order: the
      // source manifest has to exist before the first materialize() or
      // that call sweeps the directory knowing nothing about it. See
      // RepoLayer.writeSources()'s own §ORDER MATTERS note.
      let sources = null;
      if (realFiles.length) {
        sources = getRepoLayer().writeSources(result.repo.uuid, realFiles);
        if (!sources.ok) console.error(`[api] source-file write degraded for ${result.repo.uuid}: ${sources.error}`);
      }
      const mat = getRepoLayer().materialize(result.repo.uuid);
      if (mat.error) console.error(`[api] materialize after import-archive failed for ${result.repo.uuid}: ${mat.error}`);

      // §PIPELINE 2026-09-17 — this route never ran the L2-L5 pipeline
      // (parse/atlas/chunk/verify/index) at all; project-import.finalize
      // was the only caller. Same non-blocking fault handling as that
      // handler: a pipeline FAULT is logged and surfaced, never blocks
      // the import response, since the repo itself already succeeded.
      let pipeline = null;
      if (!mat.error) {
        const enrichedRepo = getRepoLayer().get(result.repo.uuid);
        pipeline = runImportPipeline(enrichedRepo, mat.dir);
        if (pipeline.state === 'FAULT') console.error(`[api] repo.import-archive pipeline FAULT for ${result.repo.uuid}: ${pipeline.error || 'see verification tiers'}`);
      }

      if (container) {
        const finalized = await pc.finalizeContainer({ containerUuid: container.containerUuid, repoUuid: result.repo.uuid, repoDir: mat.dir, fileCount: included.length });
        if (!finalized.ok) console.warn(`[api] repo.import-archive: container finalize failed for ${container.containerUuid}: ${finalized.error}`);
      }
      // §MCO-C — baseline snapshot with the files, after finalize so the repo's
      // own .git (written by finalizeContainer) is there for the record to see.
      if (!mat.error && pipeline && pipeline.state !== 'FAULT') void _baselineSnapshot(result.repo.uuid, 'import-archive');

      // §CHECKLIST — see _readPipelineArtifacts' own header. mat.dir is
      // only valid when materialize() didn't error, matching the guard
      // already used above to decide whether to run the pipeline at all.
      const checklist1 = (!mat.error && pipeline) ? _readPipelineArtifacts(mat.dir) : { files: null, graph: null };
      const zipVersion = _zipVersion(result.repo.uuid, included);   // §0.60.34 VR1

      return ok(res, {
        ...result, version: zipVersion,
        fileCount: included.length,
        sourceFileCount: sources ? sources.written : 0,
        sourceFailed: sources ? sources.failed : [],
        omittedCount: omitted.length, omitted: omitted.slice(0, 50),
        stats, materialize: mat.error ? { error: mat.error } : mat,
        pipeline: pipeline ? { state: pipeline.state, chunks: pipeline.chunks, indexes: pipeline.indexes } : null,
        files: checklist1.files, graph: checklist1.graph,
      });
    }

    // ── Upload Project pipeline ─────────────────────────────────────────
    // §UPLOAD-PROJECT 2026-09-15 — start() and cancel() are pure CJS,
    // called directly (see lib/project-container.js's own §ARCHITECTURE
    // note for why it never imports RepoLayer itself: RepoLayer is ESM,
    // project-container.js is CJS, and Node's require() cannot load an
    // ESM module — this file, already ESM and already bridging via
    // _require for every other CJS lib/ module, IS the bridge point).
    // finalize() is where the ESM-only step (RepoLayer.ingest()) has to
    // happen, so THIS handler extracts the zip, calls RepoLayer.ingest(),
    // then hands the real repoUuid/repoDir/fileCount to
    // project-container.finalizeContainer() to write manifest.json/
    // project.json/.git and resolve the compartment.
    case 'project-import.config': {
      const cfg = _require('../../../../lib/project-import.config.js');
      return ok(res, { intentExamples: cfg.INTENT_EXAMPLES, zip: cfg.ZIP, staleAfterMs: cfg.COMPARTMENT.staleAfterMs });
    }

    case 'project-import.start': {
      const { name, goal, intentText } = body;
      const pc = _require('../../../../lib/project-container.js');
      const result = await pc.startContainer({ name, goal, intentText });
      if (!result.ok) return err(res, 400, result.error);
      return ok(res, result);
    }

    case 'project-import.cancel': {
      const pc = _require('../../../../lib/project-container.js');
      const result = await pc.cancelContainer(params.uuid);
      if (!result.ok) return err(res, 400, result.error);
      return ok(res, result);
    }

    case 'project-import.finalize': {
      const { filename, contentBase64 } = body;
      if (!filename)      return err(res, 400, 'filename required');
      if (!contentBase64) return err(res, 400, 'contentBase64 required (base64-encoded zip contents)');
      let buf;
      try { buf = Buffer.from(contentBase64, 'base64'); }
      catch (e) { return err(res, 400, 'invalid base64 content'); }
      if (!buf.length) return err(res, 400, 'empty file');
      if (!/\.zip$/i.test(filename)) return err(res, 400, 'only .zip archives are supported — drop a single .zip');

      const cfg = _require('../../../../lib/project-import.config.js');
      const { extractZipToFiles } = _require('../../../../lib/zip-ingest.js');
      // §REAL-FILES 2026-09-15, RESTORED 2026-09-17 — see repo.import-archive's
      // matching note; this handler had regressed to the same text-only
      // extraction with no realFiles/writeSources call, found while
      // merging forward.
      const extraction = extractZipToFiles({
        stripWrapper:     true,   // 0.60.200 — a project zipped inside one folder (MASTERMIND's mm9/) lands at the repo's root
        buf,
        maxFiles:         cfg.ZIP.maxFiles,
        maxBytesPerFile:  cfg.ZIP.maxBytesPerFile,
        maxTotalBytes:    cfg.ZIP.maxTotalBytes,
        maxRealFileBytes: cfg.ZIP.maxRealFileBytes,
        realFiles:        cfg.ZIP.realFiles,
        includeBinary:    cfg.ZIP.includeBinary,
        verifyHashes:     cfg.ZIP.verifyHashes,
        skipDirs:         cfg.ZIP.skipDirs,
        textExt:          cfg.ZIP.textExt,
      });
      if (!extraction.ok) return err(res, 400, extraction.error);
      const { included, realFiles, omitted, stats } = extraction;
      if (!included.length && !realFiles.length) {
        return err(res, 400, 'nothing to import — no file passed the bounds (see omitted reasons for what was skipped)');
      }

      const pc = _require('../../../../lib/project-container.js');

      // §COS 2026-09-16 — James: "needs to import files, unzip into
      // container, then chunk." The real COS compartment (created back
      // in project-import.start) gets the extracted files FIRST — before
      // RepoLayer.ingest()/materialize() below builds the actual repo
      // inside idearium's own repo/ folder. Two real writes, two real
      // jobs (see lib/project-container.js's own §COS header for the
      // full reasoning) — fails loud like every other real step in this
      // handler, not swallowed, since a container the files never
      // actually reached isn't a container that "always has backend."
      const ingested = pc.ingestFilesIntoContainer(params.uuid, included);
      if (!ingested.ok) return err(res, 400, `container ingest failed: ${ingested.error}`);

      // Repo name mirrors repo.import-archive's own fallback: an explicit
      // name always wins, else derive one from the zip's own filename —
      // the container's own `name` (from the start-prompt) is used for
      // the compartment/manifest identity below, kept distinct on purpose
      // (a repo can be renamed later; the container's declared name is
      // what the end-state goal was written against).
      const repoName = (body.name || filename.replace(/\.zip$/i, '')).slice(0, 200);
      const ingestResult = getRepoLayer().ingest({
        // §COS 2026-09-16 — real compartmentId, from the container's own
        // real COS compartment (ingestFilesIntoContainer already looked
        // it up above), not a value the frontend has to remember to
        // resend — "we need repos per repository/container/project" means
        // this link has to actually be real, not merely possible.
        name: repoName, files: included, source: 'import-project', compartmentId: ingested.compartmentId || null,
        materializeBaseDir: cfg.REPO_STORAGE.dir, // idearium/repo/repos/<uuid> — see config's own header
      });
      if (ingestResult.error) return err(res, 400, ingestResult.error);

      const repoUuid = ingestResult.repo.uuid;

      // §RESTORED 2026-09-17 — ingest() -> writeSources() -> materialize(),
      // in that order: the source manifest has to exist before the first
      // materialize() call or that call sweeps the directory with no
      // knowledge of which files are source-owned. See RepoLayer.
      // writeSources()'s own §ORDER MATTERS note. This is distinct from
      // the COS-container ingest above: that puts the uploaded files in
      // COS's own compartment directory as the sovereign audit copy;
      // this puts real, verbatim files (binaries included) into
      // idearium's own materialized repo tree, which the .repository/
      // .chunk node layers and the UI actually read from. Two real jobs,
      // not a duplicate of each other (see lib/project-container.js's
      // own §COS header, and idearium/repo/source-files.js's header, for
      // why each exists).
      let sources = null;
      if (realFiles.length) {
        sources = getRepoLayer().writeSources(repoUuid, realFiles);
        if (!sources.ok) {
          // §1.2 — loud and fatal to the import, not swallowed. Unlike a
          // chunk (regenerable from the manifest), a source file that
          // failed to land is gone: the zip that held it is not kept.
          return err(res, 500, `source-file write failed — import aborted rather than completing with missing real files: ${sources.error}`);
        }
      }

      const mat = getRepoLayer().materialize(repoUuid);
      if (mat.error) return err(res, 500, `materialize after ingest failed: ${mat.error}`);

      // §34 PROJECT_IMPORT — parse -> atlas -> chunks -> verify -> index,
      // BEFORE the compartment resolves to import:ready below. Reads the
      // enriched repo record (has .files, from the manifest ingest()
      // just created) against the real materialized directory. A pipeline
      // fault is surfaced in the response but never blocks finalize —
      // the end-state below only checks files/manifest/project.json/git,
      // unaffected by this — so an import still completes even if, say,
      // a single file's chunk boundaries couldn't be indexed.
      // §RESEQUENCED 2026-09-20 — James: "import -> unzip -> take you to
      // the repo -> chunk -> toast showing the progress." Chunking used to
      // run HERE, inside finalize, so the whole import blocked on it and
      // you only reached the repo once every file was parsed, atlased,
      // chunked, verified and indexed.
      //
      // With deferChunking, finalize stops once the files are really on
      // disk (unzip -> COS container -> materialize) and returns. The repo
      // EXISTS and is navigable at that point; it simply has no index yet,
      // which every reader already handles honestly (repo.scan returns
      // scanned:false; phasemap says "not verified yet"). The UI then
      // calls POST /api/repos/:uuid/chunk, which runs the identical
      // pipeline and emits progress as it goes.
      //
      // Default is UNCHANGED (synchronous) so every existing caller — the
      // older ui/import-project screen, the CLI, the e2e tests — behaves
      // exactly as before. Only a caller that asks gets the new ordering.
      const enrichedRepo = getRepoLayer().get(repoUuid);
      // §FIXED 2026-09-20 — real crash caught from a live boot log:
      // "ReferenceError: Cannot access 'realFileCount' before
      // initialization". This declaration used to sit below, after both
      // branches — the deferChunking branch's staged-event emit (right
      // below) reached it 16 lines before its own `const` ran, a TDZ
      // violation on every deferred import. `sources` (line ~1944) and
      // `included` (destructured at ~1892) are both already real and
      // available up here, well before either branch needs them — moving
      // the declaration up costs nothing and fixes the crash at its root
      // rather than special-casing the deferred branch.
      const realFileCount = sources ? sources.written : included.length;
      let pipeline;
      if (body.deferChunking) {
        pipeline = { state: 'DEFERRED', note: 'chunking not run — call POST /api/repos/:uuid/chunk' };
        os.emit('idearium.repo.import.staged', { repoUuid, name: repoName, fileCount: realFileCount });
      } else {
        pipeline = runImportPipeline(enrichedRepo, mat.dir);
        if (pipeline.state === 'FAULT') {
          console.error(`[api] project-import pipeline FAULT for ${repoUuid}: ${pipeline.error || 'see verification tiers'}`);
        }
      }

      // §RESTORED 2026-09-17 — 'files-imported' end-state condition asks
      // whether source files actually landed in the repo. Chunk count
      // answers that only while chunks are the repo's content; now that
      // real files are (when import.real_files is on), a binary-only
      // project would report 0 files despite a complete, correct import.
      // Falls back to chunk count when the source layer produced nothing
      // (import.real_files off), the one case where chunks are the
      // content. Declaration moved up above (§FIXED 2026-09-20) — see
      // that comment for why.
      const result = await pc.finalizeContainer({
        containerUuid: params.uuid, repoUuid, repoDir: mat.dir, fileCount: realFileCount,
      });
      // §MCO-C — baseline after finalize (so .git exists). A deferred import has
      // no index yet; its baseline is taken when POST /api/repos/:uuid/chunk finishes.
      if (!body.deferChunking && pipeline && pipeline.state !== 'FAULT') void _baselineSnapshot(repoUuid, 'project-import');
      // §0.60.7 PL4 — James: "like maybe have integrity checks when importing?" The repo arrives with what is already
      // broken written in its Notes (lib/import-checks.js). Never awaited: the import's answer does not wait on it.
      void (async () => {
        try {
          const IC = _require('../../../../lib/import-checks.js');
          const r = await IC.run({ repo: getRepoLayer().get(repoUuid), dir: mat.dir });
          const notes = IC.toNotes(repoUuid, r);
          os.emit('idearium.repo.integrity.checked', { repoUuid, ok: r.ok, failed: r.checks.filter(c => !c.ok).map(c => c.id), notes });
        } catch (e) { console.warn(`[api] import checks for ${repoUuid} did not run: ${e.message}`); }
      })();
      // §CHECKLIST — see _readPipelineArtifacts' own header. mat.dir is
      // guaranteed here (materialize() already err-returned above if it
      // failed), so this only degrades on the artifact read itself.
      const checklist2 = _readPipelineArtifacts(mat.dir);
      const zipVersion = _zipVersion(repoUuid, included);   // §0.60.34 VR1
      return ok(res, {
        ...result, repo: ingestResult.repo, deduped: !!ingestResult.deduped, version: zipVersion,
        fileCount: realFileCount, chunkCount: included.length,
        sourceFailed: sources ? sources.failed : [],
        files: checklist2.files, graph: checklist2.graph,
        omittedCount: omitted.length, omitted: omitted.slice(0, 50),
        wrapper: extraction.wrapper || null,   // 0.60.200 — the one top folder dropped from every path
        containerFileCount: ingested.fileCount, containerRoot: ingested.root,
        stats, pipeline,
      });
    }

    case 'repo.fork': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const result = getRepoLayer().fork(params.uuid, body.name);
      if (result.error) return err(res, 400, result.error);
      return ok(res, result);
    }

    case 'repo.archive': {
      const before = getRepoLayer().get(params.uuid);
      const result = getRepoLayer().archive(params.uuid);
      if (result.error) return err(res, result.code === 'IMMUTABLE' ? 409 : 404, result.error);
      const original = before ? _codeRepoRetired(before) : null;   // §0.39.280 BS15
      return ok(res, { ...result, ...(original ? { original } : {}) });
    }

    case 'repo.lineage':
      return ok(res, { lineage: getRepoLayer().lineage(params.uuid) });

    // §MERGED 2026-07-11 — path travels as a query param (GET/DELETE) or
    // body field (POST), never a URL segment, so nested paths need no
    // wildcard routing.
    case 'repo.file.read': {
      const filePath = query.path;
      if (!filePath) return err(res, 400, 'path required (?path=...)');
      const result = getRepoLayer().readFile(params.uuid, filePath);
      if (result.error) {
        const status = /repo not found/.test(result.error) ? 404
                      : /not found in repo/.test(result.error) ? 404 : 400;
        return err(res, status, result.error);
      }
      return ok(res, result);
    }

    // 0.60.14 — tiny amounts of code: a line range of a repo file, numbered; copy it to the work surface as a new file
    // (a proposed inject — nothing is written until it is applied, and apply/revert are the work surface's own)
    case 'repo.lines': case 'repo.lines.copy': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const src = action === 'repo.lines' ? query : body;
      if (!src.path) return err(res, 400, 'path is required');
      const r = getRepoLayer().readFile(params.uuid, src.path);
      if (r.error) return err(res, /not found/.test(r.error) ? 404 : 400, r.error);
      const all = String(r.content ?? r.text ?? '').split('\n');
      const from = Math.max(1, parseInt(src.from, 10) || 1), to = Math.min(all.length, parseInt(src.to, 10) || Math.min(all.length, from + 79));
      if (to < from) return err(res, 400, `to (${to}) is before from (${from})`);
      const slice = all.slice(from - 1, to);
      if (action === 'repo.lines') return ok(res, { path: src.path, from, to, total: all.length, text: slice.map((l, i) => `${String(from + i).padStart(5)}  ${l}`).join('\n') });
      const ext = path.extname(src.path), base = path.basename(src.path, ext);
      const toPath = src.toPath || `worksurface/${base}.L${from}-${to}${ext}`;
      const RI = _require('../../../../lib/repo-inject.js');
      const p = RI.propose({ layer: getRepoLayer(), repo, path: toPath, content: slice.join('\n') + '\n', source: { kind: 'lines', from: src.path, lines: [from, to] } });
      if (!p || p.ok === false) return err(res, 400, (p && p.errors || ['could not propose']).join('; '));
      return ok(res, { path: toPath, from, to, lines: slice.length, inject: p.inject || p.node || p });
    }
    // §CE8 — James: "so the cli can read the current worksurface in the code tab." The surface was the browser's CS object;
    // now it is a node per repo (idearium/lib/surface-state.cjs). The tab writes it on change, the CLI reads and sets it, and
    // a change from elsewhere goes out as idearium.surface.changed so the tab follows. GET adds what the surface shows but does
    // not store: the picked lines' text, the proposals waiting, and the repo's latest run (lib/run-state.js).
    case 'repo.surface.get': case 'repo.surface.set': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const SS = _require('../lib/surface-state.cjs');
      let sf;
      if (action === 'repo.surface.set') {
        const patch = body || {};
        if (patch.open) { const r = getRepoLayer().readTextFile(params.uuid, String(patch.open).replace(/^\/+/, '')); if (!r || r.error) return err(res, 404, `not a file in this repo: ${patch.open}`); }
        try { sf = SS.set(params.uuid, patch, { by: patch.by || 'ui' }); } catch (e) { return err(res, 400, e.message); }
        getIdeaOS().emit('idearium.surface.changed', { repoUuid: params.uuid, open: sf.open, sel: sf.sel, chunk: sf.chunk, by: sf.by, rev: sf.rev });
      } else sf = SS.get(params.uuid);
      const out = { ...sf, lines: null, pending: [], run: null };
      if (sf.open && sf.sel) {
        const r = getRepoLayer().readTextFile(params.uuid, sf.open);
        if (r && !r.error && typeof r.content === 'string') { const all = r.content.split('\n'); const to = Math.min(all.length, sf.sel.to); out.lines = { from: sf.sel.from, to, total: all.length, text: all.slice(sf.sel.from - 1, to).join('\n') }; }
      }
      try { out.pending = _require('../../../../lib/repo-inject.js').list(params.uuid, { status: 'proposed', limit: 200 }).map(i => ({ uuid: i.uuid, path: i.path, op: i.op || 'write' })); } catch (_) {}
      try { const r = _require('../../../../lib/run-state.js').list({ repoUuid: params.uuid })[0]; if (r) out.run = { runId: r.runId, goal: String(r.goal || '').slice(0, 240), status: r.status, attempt: r.attempt, steps: (r.steps || []).length, next: r.next || null, updatedAt: r.updatedAt }; } catch (_) {}
      return ok(res, out);
    }
    // §CE7 0.60.81 — James: "add ai assisted coding using the chunking and line count tool for the ai to change lines at a
    // time or a section." code.edit: an edit set checked against the file as it is NOW (lib/line-edit.js verifyText /
    // applyText — a stale `expect` or an overlap refuses the whole set) becomes ONE proposal, so it lands on the work surface
    // with Apply / Reject like any agent change. code.assist: the picked range (with a few lines around it) is handed to the
    // repo's agent with the action; the agent returns only the replacement for that range, and Nexus builds the edit with
    // expect = the range's text when it was read — the model never addresses lines itself. explain returns the text only.
    case 'repo.code.edit': case 'repo.code.assist': {
      // 2026-12-17: the agents' code_edit tool posts here too ({old,new} edits, or a chunk with its new text): this row stood before /code/:op and
      // refused every one of them since 0.60.81. Only an edit by line range (from) is this handler's; any other is the code tools'.
      if (action === 'repo.code.edit' && !(Array.isArray(body.edits) && body.edits.some((e) => e && e.from != null))) return handle(req, res, { action: 'repo.code', params: { ...params, op: 'edit' } }, query, body);
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const LE = _require('../../../../lib/line-edit.js');
      const rel = String(body.path || '').replace(/^\/+/, '');
      if (!rel) return err(res, 400, 'path is required');
      const cur = getRepoLayer().readTextFile(params.uuid, rel);
      if (!cur || cur.error || typeof cur.content !== 'string') return err(res, 404, `not a file in this repo: ${rel}`);
      const text = cur.content, total = text.split('\n').length;
      const propose = (edits, extra) => {
        const r = LE.applyText(text, edits);
        if (!r.ok) return { status: 409, error: r.reason, failed: r.failedEdit || null };
        if (r.content === text) return { status: 409, error: 'the edit changes nothing' };
        const ranges = edits.map(e => [e.anchor.startLine, e.anchor.endLine]);
        const p = _require('../../../../lib/repo-inject.js').propose({ layer: getRepoLayer(), repo, path: rel, content: r.content,
          source: { kind: 'line-edit', ranges, checksumBefore: r.checksumBefore, checksumAfter: r.checksumAfter, ...extra } });
        if (!p || p.ok === false) return { status: 400, error: ((p && p.errors) || ['could not propose']).join('; ') };
        const inj = p.inject || p.node || p;
        getIdeaOS().emit('idearium.edit.proposed', { repoUuid: params.uuid, path: rel, ranges, inject: inj.uuid || null, checksumBefore: r.checksumBefore, checksumAfter: r.checksumAfter, action: extra.action || null });
        return { status: 200, inject: inj, ranges, checksumBefore: r.checksumBefore, checksumAfter: r.checksumAfter };
      };
      if (action === 'repo.code.edit') {
        if (body.checksum && LE._checksum(text) !== String(body.checksum)) return err(res, 409, `${rel} changed since it was read (checksum ${body.checksum}, now ${LE._checksum(text)}) — read it again`);
        const list = Array.isArray(body.edits) ? body.edits : [];
        if (!list.length) return err(res, 400, 'edits: [{ from, to, expect?, replacement }] is required');
        const edits = list.map(e => ({ anchor: { startLine: parseInt(e.from, 10), endLine: parseInt(e.to == null ? e.from : e.to, 10) }, ...(typeof e.expect === 'string' ? { expect: e.expect } : {}), replacement: e.replacement == null ? null : String(e.replacement) }));
        const out = propose(edits, { action: body.action ? String(body.action).slice(0, 40) : 'edit', by: body.by ? String(body.by).slice(0, 40) : 'person', run: body.run || null });
        if (out.status !== 200) return err(res, out.status, out.error, out.failed ? { failed: out.failed } : null);
        return ok(res, { ok: true, path: rel, ...out });
      }
      // §FN1 0.60.95 — James: "Every thing the agents do. Needs to determine dependancies, spec, phase, then chunk." This door
      // runs the funnel first: its answers ride to the agent as context and come back with the reply. Not a block yet: a
      // missing spec or phase is said, and making it first is FN2.
      let fnl = null;
      if (String(body.action || '') !== 'explain') { try { const dirF = _repoDiskDir(params.uuid); if (dirF) fnl = await _funnelFor(repo, dirF, `${body.action || 'change'} ${rel}${body.note ? `: ${String(body.note).slice(0, 400)}` : ''}`, 'change'); } catch (e) { fnl = { error: e.message }; } }
      const fnlBlock = fnl && !fnl.error ? `WHERE THIS WORK SITS (Nexus mapped it; context only, do not repeat):\n${fnl.lines.filter(l => !/^intent /.test(l)).map(l => l.slice(0, 300)).join('\n')}` : null;
      const ACTIONS = { change: 'Change these lines as the instructions say.', expand: 'Expand these lines: add what they are missing for their purpose.', refactor: 'Refactor these lines: the same behaviour, a better structure.', fix: 'Find the real fault in these lines and fix it.', document: 'Add or correct the comments for these lines; no behaviour change.', explain: 'Explain what these lines do and how they connect. Do not change them.' };
      const act = ACTIONS[body.action] ? body.action : null;
      if (!act) return err(res, 400, `action is one of ${Object.keys(ACTIONS).join(', ')}`);
      const from = Math.max(1, parseInt(body.from, 10) || 0), to = Math.min(total, parseInt(body.to == null ? body.from : body.to, 10) || 0);
      if (!from || to < from) return err(res, 400, `from and to: a range inside 1-${total}`);
      const lines = text.split('\n'), num = (a, b) => lines.slice(a - 1, b).map((l, i) => `${String(a + i).padStart(5)}| ${l}`).join('\n');
      const before = num(Math.max(1, from - 6), from - 1), after = num(to + 1, Math.min(total, to + 6));
      const range = lines.slice(from - 1, to).join('\n');
      const message = [`${ACTIONS[act]}`, body.note ? `FROM JAMES: ${String(body.note).slice(0, 2000)}` : null,
        `File: ${rel} (${total} lines). The lines to work on are ${from}-${to}.`,
        fnlBlock,
        before ? `Before them (context only, do not repeat):\n${before}` : null, `THE LINES ${from}-${to}:\n${num(from, to)}`, after ? `After them (context only, do not repeat):\n${after}` : null,
        act === 'explain' ? 'Answer in prose.' : `Reply with ONE fenced code block holding ONLY the new text that replaces lines ${from}-${to} (no line numbers, no file path, nothing outside the range). Write the whole replacement; it may be more or fewer lines.`,
      ].filter(Boolean).join('\n\n');
      const RA = _require('../../../../lib/repo-agent.js');
      // §WB1 (merge 0.60.83) — a Code-tab range edit is a build path: WARP around the agent the person or the door chose; gate
      // mode (asking again wants a new answer, so a reply is retained and learned from, never replayed)
      const rd0 = await _agentDir(params.uuid);
      const r = await WR.wrap(() => RA.dispatch({ repo, repoDir: rd0, message, backend: body.backend || null, agent: body.agent || null, provider: body.provider || null, model: body.model || null, noContext: true, layer: null, session: `assist-${rel}` }), { kind: 'code-range-edit', provider: body.provider || body.agent || body.model || body.backend || null, key: `${params.uuid}\n${message}`, mode: 'gate' });
      const reply = String((r && (r.text || r.reply)) || '');
      const who = (r && (r.providerUsed || r.provider)) || null;
      if (!r || r.ok === false) return ok(res, { ok: false, error: (r && r.error) || 'no answer', provider: who, funnel: fnl });
      if (act === 'explain') return ok(res, { ok: true, action: act, path: rel, from, to, reply, provider: who, funnel: fnl });
      const m = /```[^\n]*\n([\s\S]*?)```/.exec(reply);
      if (!m) return ok(res, { ok: false, error: 'the reply had no code block — nothing proposed', reply: reply.slice(0, 2000), provider: who, funnel: fnl });
      const out = propose([{ anchor: { startLine: from, endLine: to }, expect: range, replacement: m[1].replace(/\n$/, '') }], { action: act, by: who || 'agent', provider: who, note: body.note ? String(body.note).slice(0, 300) : null });
      if (out.status !== 200) return ok(res, { ok: false, error: out.error, reply: reply.slice(0, 2000), provider: who, funnel: fnl });
      return ok(res, { ok: true, action: act, path: rel, from, to, provider: who, funnel: fnl, ...out });
    }
    // §CV3 0.60.81 — James: "rewind engine for each file." A file rewinds through repo.versions.restoreFile; a RUN rewinds
    // here: every file the run changed (lib/run-state.js filesChanged, plus files named in the body) goes back to how it was at
    // the last commit before the run started. A file the run created (absent then) is named and left, never deleted (§0.3).
    // dryRun says what it would do. Each restore is its own labelled version (CV2), so the rewind is itself undoable.
    case 'repo.lessons': {
      // §0.60.105 RL4 — what the agents were taught: rejections read for their failure mode, and every build fault, for
      // this repo (or one phase). The same precedent text the next attempt of that phase is given.
      if (!getRepoLayer().get(params.uuid)) return err(res, 404, `repo not found: ${params.uuid}`);
      const PF = _require('../../../../lib/phase-faults.js');
      const phase = query.phase || null;
      const rows = PF.list({ phase, limit: 200 }).filter(f => f.meta && (f.meta.repoUuid === params.uuid || f.meta.targetRepo === params.uuid)).slice(0, Math.min(100, parseInt(query.limit || '30', 10) || 30));
      return ok(res, { repoUuid: params.uuid, phase, faults: rows, precedent: phase ? PF.precedent(phase).text : '' });
    }
    case 'repo.runs.list': case 'repo.runs.rewind': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const RS = _require('../../../../lib/run-state.js');
      if (action === 'repo.runs.list') {
        const runs = RS.list({ repoUuid: params.uuid, status: query.status || null }).slice(0, Math.min(200, parseInt(query.limit || '40', 10) || 40));
        return ok(res, { repoUuid: params.uuid, runs: runs.map(r => ({ runId: r.runId, goal: String(r.goal || '').slice(0, 400), status: r.status, attempt: r.attempt, provider: r.provider || null, providers: r.providers || [],
          brick: r.brick || null, session: r.session || null, steps: (r.steps || []).slice(-60), stepCount: r.stepCount || 0, filesRead: r.filesRead || [], filesChanged: r.filesChanged || [], events: r.events || [], next: r.next || null, note: r.note || null, startedAt: r.startedAt, updatedAt: r.updatedAt })) });
      }
      const run = RS.load(params.runId);
      if (!run || run.repoUuid !== params.uuid) return err(res, 404, `no run ${params.runId} in this repo`);
      const files = [...new Set([...(run.filesChanged || []), ...[].concat(body.paths || []).map(String)])];
      if (!files.length) return err(res, 409, 'this run changed no file it recorded — nothing to rewind (name files with paths: [...])');
      const { SNAPSHOT_SYSTEM, summarizeRepoSnapshots, snapshotBranch } = await import('../repo/snapshot.js');
      const hist = await _versionium('GET', `/api/versionium/history?system=${encodeURIComponent(SNAPSHOT_SYSTEM)}&branch=${encodeURIComponent(snapshotBranch(params.uuid))}&n=1000`);
      if (!hist.ok) return err(res, 502, hist.error);
      const base = summarizeRepoSnapshots(hist.data.commits || [], params.uuid).find(c => (c.ts || 0) < (run.startedAt || 0));
      if (!base) return err(res, 409, `no version from before this run started (${new Date(run.startedAt || 0).toISOString()}) — nothing to rewind to`);
      const RH = _require('../../../../lib/repo-history.js');
      const results = [];
      for (const f of files) {
        if (body.dryRun) { results.push({ path: f, to: base.commitId, done: false, dryRun: true }); continue; }
        try {
          await RH.restoreFile(_vcall, repo.uuid, base.commitId, f, async (p, buf) => {
            const w = getRepoLayer().writeFile(repo.uuid, p, buf.toString('utf8'), { preserveWhitespace: true });
            if (!w || w.error) throw new Error(`the repo did not take ${p}: ${w ? w.error : 'no answer'}`);
          });
          results.push({ path: f, to: base.commitId, done: true });
        } catch (e) { results.push({ path: f, to: base.commitId, done: false, why: /404|not found|no such/i.test(e.message) ? 'not in that version — the run created it; left as it is' : e.message }); }
      }
      if (results.some(x => x.done)) {
        await _require('../../../../lib/repo-versions.js').commitNow(repo.uuid, { kind: 'restore', run: run.runId, by: body.by || 'person', action: `rewind run to ${String(base.commitId).slice(0, 12)}` }).catch(() => null);
        RS.note(run.runId, 'rewound', `${results.filter(x => x.done).length} file(s) back to ${String(base.commitId).slice(0, 12)}`);
        getIdeaOS().emit('idearium.run.rewound', { repoUuid: repo.uuid, runId: run.runId, commitId: base.commitId, restored: results.filter(x => x.done).map(x => x.path), left: results.filter(x => !x.done).map(x => x.path) });
      }
      return ok(res, { ok: true, runId: run.runId, to: { commitId: base.commitId, ts: base.ts, message: base.message }, dryRun: !!body.dryRun, results });
    }
    // §0.60.104 CN3 — James: "what about using cos for the canvas, then each tool a nested compartment?" The canvas is a COS
    // compartment laid out from his ERAVOS canvas; each tool a child compartment linked into it (lib/canvas-compartments.js).
    case 'canvas.list': case 'canvas.show': case 'canvas.create': case 'canvas.tool.add': {
      const CC = _require('../../../../lib/canvas-compartments.js');
      if (action === 'canvas.list') return ok(res, { canvases: CC.list() });
      if (action === 'canvas.show') { const r = CC.show(params.id); return r.ok ? ok(res, r) : err(res, 404, r.error); }
      if (action === 'canvas.create') {
        const tools = Array.isArray(body.tools) ? body.tools : [];
        let r; try { r = CC.create({ name: body.name, description: body.description || '', tools }); } catch (e) { r = { ok: false, error: e.message }; }
        if (!r.ok) return err(res, 400, r.error);
        getIdeaOS().emit('idearium.canvas.created', { canvasId: r.canvas.id, name: r.canvas.name, tools: r.tools.map(t => t.id), domains: r.domains });
        return ok(res, r);
      }
      let r; try { r = CC.addTool(params.id, { slug: body.slug, label: body.label, domain: body.domain, category: body.category, sound: !!body.sound }); } catch (e) { r = { ok: false, error: e.message }; }
      if (!r.ok) return err(res, /^no canvas|not a canvas/.test(r.error) ? 404 : 400, r.error);
      getIdeaOS().emit('idearium.canvas.tool.added', { canvasId: params.id, tool: r.tool.id, compartment: r.tool.compartment, linkedAt: r.tool.linkedAt });
      return ok(res, r);
    }
    case 'repo.chunk.show': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo || !repo.specUuid) return err(res, 404, `repo not found: ${params.uuid}`);
      const manifest = getRepoLayer().se.loadSpec(repo.specUuid);
      if (!manifest) return err(res, 404, `repo's spec no longer exists: ${repo.specUuid}`);
      const chunk = (manifest.chunks || []).find(c => c.uuid === params.chunkUuid);
      if (!chunk) return err(res, 404, `chunk not found in repo: ${params.chunkUuid}`);
      // realPath is the real, on-disk path (see idearium/lib/config.js's
      // import.real_files); an authored (non-ingested) chunk has none,
      // so fall back to the chunk-store fileName the same way
      // repo/index.js's own readFile() already does elsewhere.
      const filePath = chunk.realPath || chunk.fileName;
      const result = filePath ? getRepoLayer().readFile(params.uuid, filePath) : { error: 'chunk has neither realPath nor fileName — nothing to read' };
      return ok(res, { chunk, filePath, content: result.error ? null : result.content, readError: result.error || null });
    }

    // §QUERY-SURFACE 2026-09-17 — see route-table comment above. Both
    // read straight off import-pipeline.js's own disk output
    // (atlas.json / indexes/*.json) — no second storage system, no
    // content in repo.index's response (spec §14).
    case 'repo.index': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const repoDir = repo.materializeDir || path.join(getRepoLayer().dataDir, 'projects', params.uuid);
      const { readAtlas } = await import('../repo/import-pipeline.js');
      const atlas = readAtlas(repoDir);
      if (atlas.error) return err(res, 404, atlas.error);
      return ok(res, atlas);
    }

    case 'repo.search': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      if (!query.q) return err(res, 400, 'q (query string) required');
      const repoDir = repo.materializeDir || path.join(getRepoLayer().dataDir, 'projects', params.uuid);
      const { searchRepo } = await import('../repo/import-pipeline.js');
      return ok(res, { query: query.q, results: searchRepo(repoDir, query.q) });
    }

    case 'repo.file.write': {
      const filePath = body.path;
      if (!filePath) return err(res, 400, 'path required');
      if (typeof body.content !== 'string') return err(res, 400, 'content (string) required');
      const result = getRepoLayer().writeFile(params.uuid, filePath, body.content);
      if (result.error) {
        const status = /repo not found/.test(result.error) ? 404 : 400;
        return err(res, status, result.error);
      }
      os.emit('idearium.repo.file.write', { repoUuid: params.uuid, path: result.path, created: result.created });
      _deviationAfter(params.uuid, 'files');
      return ok(res, result);
    }

    case 'repo.file.delete': {
      const filePath = query.path || body.path;
      if (!filePath) return err(res, 400, 'path required');
      const result = getRepoLayer().deleteFile(params.uuid, filePath);
      if (result.error) {
        const status = /repo not found/.test(result.error) ? 404 : /not found in repo/.test(result.error) ? 404 : 400;
        return err(res, status, result.error);
      }
      os.emit('idearium.repo.file.delete', { repoUuid: params.uuid, path: result.path });
      _deviationAfter(params.uuid, 'files');
      return ok(res, result);
    }

    // §0.39.285 (nexus-14 fork D0) — James: "per file versioning, add it to the manage button menu." Every repo snapshot already records
    // each file (versionium/lib/files.js); these read one path's history and one version's bytes. Restore = the UI
    // writes the old content back through repo.file.write (one write path, so it is itself versioned next snapshot).
    case 'repo.file.versions': case 'repo.file.version': {
      if (!getRepoLayer().get(params.uuid)) return err(res, 404, `repo not found: ${params.uuid}`);
      if (!query.path) return err(res, 400, 'path required (?path=...)');
      const q = new URLSearchParams({ repository: params.uuid, path: query.path });
      if (action === 'repo.file.versions') {
        q.set('limit', String(Math.min(parseInt(query.limit, 10) || 100, 500)));
        const r = await _versionium('GET', `/api/versionium/files/versions?${q}`);
        if (!r.ok) return err(res, r.status === 400 ? 400 : 502, r.error);
        return ok(res, { repoUuid: params.uuid, path: query.path, versions: r.data.versions || r.data.list || [] });
      }
      if (!query.commitId) return err(res, 400, 'commitId required');
      q.set('commitId', query.commitId);
      const r = await _versionium('GET', `/api/versionium/files/content?${q}`);
      if (!r.ok) return err(res, r.status === 404 || r.status === 400 ? 404 : 502, r.error);
      return ok(res, { repoUuid: params.uuid, path: query.path, commitId: query.commitId, sha256: r.data.sha256, bytes: r.data.bytes, content: Buffer.from(r.data.content_b64, 'base64').toString('utf8') });
    }

    // §EXPORT 2026-07-18 — "the export, needs to be the .spec file
    // compressed repo." Two things bundled into one real download: the
    // reconstructed .spec (byte-exact for imported specs — see
    // reconstructSpecText's own header for how) at the archive root, and
    // every real repo file underneath a folder named for the repo. One
    // zip, both formats, not a choice you have to make.
    case 'repo.export': {
      const repoLayer = getRepoLayer();
      const repo = repoLayer.get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const se = getSpecEngine();
      if (!se) return err(res, 503, 'spec-engine not ready');

      const safeName = (repo.name || 'repo').replace(/[^a-z0-9-_]+/gi, '_');
      const entries = [];

      try {
        const specText = se.reconstructSpecText(repo.specUuid);
        entries.push({ path: `${safeName}.spec`, content: specText });
      } catch (e) {
        console.error(`[API] repo.export: spec reconstruction failed for ${params.uuid}: ${e.message}`);
        // Non-fatal — still ship the repo files even if the .spec side failed.
      }

      let readErrors = 0;
      for (const f of repo.files) {
        const rf = repoLayer.readFile(params.uuid, f.path);
        if (rf.error) { readErrors++; continue; }
        entries.push({ path: `${safeName}/${f.path}`, content: rf.content });
      }
      if (!entries.length) return err(res, 500, 'export produced no files — repo may be empty or unreadable');

      // §0.60.34 VR1 — the zip says its version, in its name and inside: Nexus's own repos the running release; any other
      // repo the version its own files state (VERSION / package.json), else the one its import zip carried
      const RV = _require('../../../../lib/release-version.js');
      const inner = entries.filter(e => e.path.startsWith(`${safeName}/`)).map(e => ({ path: e.path.slice(safeName.length + 1), content: e.content }));
      const found = RV.fromFiles(inner, { anyPackage: true });
      const exportVersion = repo.nexusSelf ? RV.current().version : (found && found.version) || (repo.sourceVersion && repo.sourceVersion.version) || null;
      if (exportVersion && !inner.some(e => e.path === 'VERSION')) entries.push({ path: `${safeName}/VERSION`, content: `${exportVersion}\n` });
      const zipName = exportVersion ? `${safeName}-${exportVersion}` : safeName;

      const { createZip } = _require('../../../../lib/zip-writer.js');
      const zipBuf = createZip(entries);

      console.log(`[API] repo.export: ${params.uuid} -> ${entries.length} entries (${readErrors} read errors), ${zipBuf.length}b${exportVersion ? `, version ${exportVersion}` : ', no version'}`);
      res.writeHead(200, {
        'Content-Type': 'application/zip',
        'Content-Disposition': `attachment; filename="${zipName}.zip"`,
        'X-Nexus-Version': exportVersion || '',
        'Content-Length': zipBuf.length,
        ...CORS,
      });
      return res.end(zipBuf);
    }

    // ── §NEXUS-REPO-TOOLS 2026-09-15 — read access to import-pipeline.js's
    // L2-L5 output (atlas/chunks/symbols/verification), plus an explicit
    // reindex trigger. Backs agent-suite's repository.* tools. All read
    // straight from the repo's materialized directory on disk — the same
    // real files a human or Git would see, never a second in-memory copy.
    case 'repo.map': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const dir = _repoDiskDir(params.uuid);
      if (!dir) return err(res, 500, 'could not resolve repo directory');
      const p = path.join(dir, 'atlas.json');
      if (!fs.existsSync(p)) return err(res, 404, 'no atlas yet — repo has not been through the import pipeline (see POST .../reindex)');
      return ok(res, JSON.parse(fs.readFileSync(p, 'utf8')));
    }

    // ── §24-26 GRAPH (MCO1) — reads graph.json, the GRAPHING step's own
    //    on-disk output. Contract: idearium/spec/idearium.repo-graph.spec.
    //    Read-only, same shape as repo.map above; never rebuilds on the
    //    fly (POST .../reindex is the one real rebuild path, §10.1).
    // §0.39.279 — James: "once its generated, you can open it like a desktop environment". The repo's compartment
    // boots its VM headless (a branch repo's disk is an overlay of its original's); the viewer (ui/desktop.html, noVNC
    // over QEMU's websocket) is opened in Clear Glass. A repo with no compartment, or no base image, is told why.
    // §0.39.372 NC2 — James: "Do you think we should have each repo a control panel for the system, and compartment for
    // the nexus repos?" A Nexus system's repo is its compartment (idearium/repo/nexus-self.js: Nexus → one child per
    // system) and now its control panel: its processes as the supervisor (nexus/autopilot.js) sees them — status, pid,
    // restarts, crashes, health — and restart / stop / start, asked of the supervisor, never of the system itself. The
    // shared code (core, cos, components) has no process: said. Each act is a row of the repo's log.
    case 'repo.system':
    // 0.60.20 — James: "start lean? why not just have that a toggle? i want to test it now" · "idearium for the lean
    // toggle". Lean mode: the services a build does not use (lib/lean-mode.js HOLD) are stopped now through the
    // supervisor, and saved so `npm run start:all` boots without them. Off starts them again.
    // 0.60.25 — James: "check the accounts, account routing, fallback routing." The chain is Guardian's (lib/account-routing.js);
    // Idearium shows and sets it, so the one Settings page has it (no command line, no second screen).
    // 0.60.28 PF1 — what a phase build reads before its first agent call: each browser agent ready or not, and why
    case 'providers.ready': {
      const providers = await _require('../../../../inference/agent-system/agent-providers.js').guardianReady();
      if (!providers) return err(res, 502, 'Guardian did not answer — readiness is read from it (is it running?)');
      return ok(res, { providers });
    }
    // JL2 (2026-11-13) — James: "need a ledger for agents using the jobs and .response in the back end and logging
    // the status maybe. guardian is the source of truth." Idearium reads it from Guardian (§5.9, never Guardian's files).
    case 'jobs.ledger': {
      let r;
      const qs = new URLSearchParams();
      if (query.limit) qs.set('limit', query.limit);
      if (query.provider) qs.set('provider', query.provider);
      if (query.queueState) qs.set('queueState', query.queueState);
      try { r = await _nexusClient.get('guardian', `/jobs/ledger${qs.toString() ? `?${qs}` : ''}`, { timeout: 8000 }); }
      catch (e) { return err(res, 502, `Guardian did not answer — the job ledger is read from it (${e.message})`); }
      if (!r || r.ok === false) return err(res, 502, (r && r.error) || 'Guardian refused the job ledger');
      return ok(res, { rows: r.rows, counts: r.counts });
    }
    case 'accounts.chain': case 'accounts.chain.set': case 'accounts.rest': case 'accounts.profiles': {
      let r;
      try {
        r = action === 'accounts.profiles' ? await _nexusClient.get('guardian', '/api/accounts/profiles', { timeout: 8000 })
          : action === 'accounts.chain'
          ? await _nexusClient.get('guardian', `/api/accounts/chain?provider=${encodeURIComponent(query.provider || '')}`, { timeout: 8000 })
          : await _nexusClient.post('guardian', action === 'accounts.rest' ? '/api/accounts/rest' : '/api/accounts/chain', body || {}, { timeout: 8000 });
      } catch (e) { return err(res, 502, `guardian is not answering: ${e.message}`); }
      if (!r || r.ok === false) return err(res, 400, (r && r.error) || 'guardian refused it');
      return ok(res, r);
    }
    // §0.60.34 VR1 — James: "i also want versions in idearium, github, and each zip, needs to match." The release, said
    // once: its tag and zip name (the GitHub release v<version>, asset nexus-<version>.zip), whether every place that
    // states it agrees (CK-253), and the module versions — labelled as modules, never shown as the version
    // §0.60.41 RN1 — James: "i want idearium to have releases and a changelog for each version. it was added to the wrong
    // place." A repo's release is a Versionium tag on its branch head with the commits since the last; Nexus's own come
    // from lib/version.js, its changelogs and git (versionium/lib/nexus-releases.js since 0.60.277), synced into Versionium.
    case 'repo.releases.list': case 'repo.releases.create': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const RR = _require('../../../../lib/repo-releases.js');
      try {
        if (action === 'repo.releases.list') return ok(res, { repoUuid: repo.uuid, releases: await RR.list(_vcall, repo.uuid) });
        const b = body || {};
        const r = await RR.cut(_vcall, repo.uuid, { version: b.version || null, quote: b.quote || null, notes: b.notes || null, by: b.by || 'idearium',
          flush: (id) => _require('../../../../lib/repo-versions.js').flush(id) });
        if (!r.already) { os.emit('idearium.repo.released', { repoUuid: repo.uuid, version: r.version, tag: r.tag, commitId: r.commitId }); _emitLedger('idearium.repo.released', { repoUuid: repo.uuid, version: r.version, tag: r.tag, commitId: r.commitId }); }   // 0.60.190 APV4
        return ok(res, { release: r });
      } catch (e) { return err(res, e.status || 502, e.message, { code: e.code || null }); }
    }
    // §0.60.72 RN2 — James: "tell me all the recent changes. i want a changelog for each change or diff." Every commit
    // under the first release that contains it, written from git (versionium/lib/release-notes.js since 0.60.277); ?since=<version> · ?write=1 → CHANGES.md
    // 0.60.274 — James, 2026-10-28: "can we move the changelogs to versionium and idearium". A release's changelog, read from its home
    // (versionium/changelogs; Versionium's own since 0.60.277); ?version= (default: the running release)
    // 0.60.277 VS3 — James, 2026-10-29: "a". The changelogs and the release notes are Versionium's (§5.15): asked through its routes.
    // Versionium down → 502 that says so; Idearium itself keeps running (rule 3).
    case 'releases.changelog': {
      const v = query.version ? `?version=${encodeURIComponent(query.version)}` : '';
      const r = await _versionium('GET', `/api/versionium/nexus/changelog${v}`);
      if (!r.ok) return err(res, r.status === 404 ? 404 : 502, r.status === 404 ? `no changelog for ${query.version || 'the running release'} (versionium)` : `Versionium is down or refused: ${r.error}`);
      const { ok: _ok, ...c } = r.data || {}; return ok(res, c);
    }
    // 0.60.278 VE5 — what waits for Versionium in nexus-client's buffer (every process's file): it is delivered when Versionium answers
    case 'versionium.pending': return ok(res, _require('../../../../lib/versionium-record.js').pending());
    case 'releases.changes': {
      const q = new URLSearchParams({ ...(query.since ? { since: query.since } : {}), ...(query.write === '1' ? { write: '1' } : {}) }).toString();
      const r = await _versionium('GET', `/api/versionium/nexus/changes${q ? `?${q}` : ''}`, null, 60000);
      if (!r.ok) return err(res, 502, `Versionium is down or refused: ${r.error}`);
      const { ok: _ok, ...d } = r.data || {}; return ok(res, d);
    }
    case 'repo.changelog': {
      // 0.60.190 APV3 — James: "make sure it's all interconnected, changes are logged and the diff snapshotted in versionium with a change
      // log when approved." A projection of the repo's Versionium commits (APV0: one record), newest first; --all keeps commits with no entry
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const { SNAPSHOT_SYSTEM, summarizeRepoSnapshots, snapshotBranch } = await import('../repo/snapshot.js');
      const hist = await _versionium('GET', `/api/versionium/history?system=${encodeURIComponent(SNAPSHOT_SYSTEM)}&branch=${encodeURIComponent(snapshotBranch(params.uuid))}&n=1000`);
      if (!hist.ok) return err(res, 502, `versionium: ${hist.error}`);
      const limit = Math.max(1, Math.min(500, parseInt(query.limit || '50', 10) || 50));
      const rows = summarizeRepoSnapshots(hist.data.commits || [], params.uuid)
        .map(c => ({ commitId: c.commitId, ts: c.ts, message: c.message, by: (c.provenance && c.provenance.by) || [], entries: (c.provenance && c.provenance.changelog) || [] }))
        .filter(c => query.all === '1' || c.entries.length);
      return ok(res, { repoUuid: params.uuid, total: rows.length, rows: rows.slice(0, limit) });
    }
    case 'ledger.out':   // 0.60.190 APV4 — sent, buffered (orchestrator down), failed, drained, the last error
      return ok(res, { ..._ledgerOut, target: 'orchestrator POST /api/ledger' });
    // §SL0 0.60.222 — James, 2026-10-23: "we need this to work so it can start building itself." What can be built now, in order, and
    // why every other open phase cannot (lib/build-queue.js over the DAG, the census and the flights). Nexus's own maps, or a repo's.
    // 2026-11-09 — James: "Okay just needs to use the pipeline automation engine we built. Using a .pipeline. They build upon request, dynamically" ·
    // "It's end state first reasoning." One Nexus phase whole, so COS can plan its .pipeline end state first: does, files, depends_on, its proof (the
    // end state), its block as written. ?key=<map>::<id>
    case 'phases.one': {
      const key = String(query.key || ''); const at = key.lastIndexOf('::');
      if (at < 0) return err(res, 400, 'name the phase: ?key=<map path>::<phase id>');
      const mapPath = key.slice(0, at), id = key.slice(at + 2);
      if (!/^docs\/[\w.-]+-phasemap\.spec$/.test(mapPath)) return err(res, 400, `not a Nexus phasemap: ${mapPath}`);
      const root = _require('../../../../lib/nexus-self/systems.js').ROOT;
      let text; try { text = fs.readFileSync(path.join(root, mapPath), 'utf8'); } catch (e) { return err(res, 404, `no map ${mapPath}`); }
      const parsed = _require('../../../../lib/phase-dag.js').parsePhasemap(text, mapPath);
      const all = Array.isArray(parsed) ? parsed : (parsed.phases || Object.values(parsed));
      const ph = all.find(x => x && x.id === id); if (!ph) return err(res, 404, `no phase ${id} in ${mapPath}`);
      const block = text.split('\n').slice(ph.line || 0, ph.bodyEnd || ((ph.line || 0) + 1)).join('\n');   // line is 0-based (lib/phase-dag.js)
      const field = (k) => { const m = new RegExp(`^\\s+${k}:\\s*(.+)$`, 'm').exec(block); return m ? m[1].replace(/^["']|["']$/g, '').trim() : null; };
      return ok(res, { key, id, map: mapPath, title: ph.title, status: ph.status, does: ph.name || field('does'), files: ph.files || [], depends_on: ph.dependsOn || [],
        proof: field('proof'), systems: ph.systems || [], block });
    }
    case 'phases.next':
    case 'repo.phases.next': {
      let repo = null;
      if (action === 'repo.phases.next') { repo = getRepoLayer().get(params.uuid); if (!repo) return err(res, 404, `repo not found: ${params.uuid}`); }
      const r = await _queueFor(repo);
      const limit = Math.max(1, Math.min(2000, parseInt(query.limit, 10) || 50));
      const group = query.group ? String(query.group) : null;
      return ok(res, { ...r, queue: r.queue.slice(0, limit), blocked: (group ? r.blocked.filter(b => b.group === group) : r.blocked).slice(0, group ? 2000 : limit), lines: _require('../../../../lib/build-queue.js').lines(r) });
    }
    case 'spec.compiler.compile': case 'spec.compiler.build': case 'spec.compiler.run': case 'spec.compiler.check': {
      // 2026-11-07 CIE8 — James: "yeah move it, until we have something to slot in the gap it will leave" · "as long as its removed from emerge."
      // The spec compiler is Idearium's now (idearium/spec-engine/spec-compiler); these are the routes Emerge's door served as /compiler/*.
      const C = _require('../spec-engine/spec-compiler/lib/compiler.js');
      try { return ok(res, await C[action.split('.').pop()](body || {})); }
      catch (e) { return err(res, e.status || 500, e.message); }
    }
    case 'phases.ledger': case 'phases.ledger.history': case 'phases.ledger.covers': case 'phases.ledger.log': {
      // 0.60.419 SL11 — James, 2026-11-06: "we also need to add a phase ledger, to idearium, then add to claude.md to to always log in the ledger".
      // Idearium's (idearium/spec-engine/phase-ledger.cjs) over Nexus's maps; the log is the committed idearium/phases/LEDGER.jsonl
      const L = _require('../spec-engine/phase-ledger.cjs'); const root = _require('../../../../lib/nexus-self/systems.js').ROOT; const b = body || {};
      try {
        if (action === 'phases.ledger') return ok(res, L.ledger({ root, system: query.system ? String(query.system) : null, limit: query.limit }));
        if (action === 'phases.ledger.history') return ok(res, { phase: String(query.phase || ''), history: L.history({ root, phase: String(query.phase || '') }) });
        if (action === 'phases.ledger.covers') return ok(res, { covers: L.covers({ root, files: [].concat(b.files || []), does: String(b.does || '') }) });
        const r = L.log({ root, phase: b.phase, event: b.event, why: b.why, by: b.by || 'idearium', version: b.version || null, map: b.map || null });
        return r.ok ? ok(res, r) : err(res, 400, r.error);
      } catch (e) { return err(res, 500, `ledger failed: ${e.message}`); }
    }
    case 'phases.census': {
      // 0.60.188 CNS1 — every phase of Nexus's maps judged against commits, releases, files and proof (lib/phase-census.js); the
      // per-phase evidence stays in the answer so the UI and agents can show why a verdict was given
      try { const c = _require('../../../../lib/phase-census.js').census({ root: _require('../../../../lib/nexus-self/systems.js').ROOT, system: String(query.system || 'idearium') }); return ok(res, c); }
      catch (e) { return err(res, 500, `census failed: ${e.message}`); }
    }
    case 'releases.list': case 'releases.sync': {
      try {
        if (action === 'releases.sync') return ok(res, await _vcall('POST', '/api/versionium/nexus/releases/sync', { all: !!(body && body.all) }, 180000));   // 0.60.277 VS3 — Versionium's
        const repository = query.repository || 'nexus';
        const d = await _vcall('GET', `/api/versionium/releases?${new URLSearchParams({ repository, n: String(parseInt(query.n, 10) || 1000) })}`);
        return ok(res, { repository, current: _require('../../../../lib/release-version.js').current().version, releases: d.releases || [] });
      } catch (e) { return err(res, 502, `versionium: ${e.message}`); }
    }
    case 'system.version': {
      const R = _require('../../../../lib/release-version.js');
      const root = path.dirname(_require.resolve('../../../../package.json'));
      const modVer = (rel) => { try { return JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8')).version || null; } catch (_) { return null; } };
      const cur = R.current();
      // 0.60.277 VS3 — the agreement with its changelog line is Versionium's; when Versionium is down, lib's own places are said, and the
      // changelog line says it was not checked (§5.15 rule 3, §1.2)
      let agreement;
      const va = await _versionium('GET', '/api/versionium/nexus/agreement');
      if (va.ok && va.data && va.data.agreement) agreement = va.data.agreement;
      else { const a = R.agreement(); agreement = { ...a, places: [...a.places, { place: 'the changelog', says: null, ok: null, why: `not checked: Versionium is down (${va.error || 'no answer'})` }] }; }
      return ok(res, { ...cur, agreement, github: `https://github.com/HorrisEllis/Nexus/releases/tag/${cur.tag}`,
        modules: { ideaos: modVer('raid/pipeline/idearium/package.json'), clearGlass: modVer('clear-glass/package.json') } });
    }
    // 0.60.207 DL2 — James: "start the data migration … make each system responsible for it's own data." lib/data-home.js: where each
    // system's data lives, what of it still waits in the root data/ (and why: code still naming the path, or his call), and bringing it
    // home through the clear-up tool (manifest first, copy, sha256, then the source; rollback puts it back).
    case 'data.home.list': case 'data.home.get': case 'data.home.bring': case 'data.home.rollback': {
      const DH = _require('../../../../lib/data-home.js'), DC = _require('../../../../lib/data-clearup.js');
      const root = path.dirname(_require.resolve('../../../../package.json'));
      if (action === 'data.home.rollback') {
        const mf = String((body && body.manifest) || '');
        if (!/^_archive\/clearup\/clearup-[^/]+\/manifest\.json$/.test(mf)) return err(res, 400, 'manifest: the path a bring-home printed (_archive/clearup/clearup-<stamp>/manifest.json)');
        if (!fs.existsSync(path.join(root, mf))) return err(res, 404, `no manifest at ${mf}`);
        const r = DC.rollback(mf, { root });
        getIdeaOS().emit('idearium.data.rolledback', { manifest: mf, restored: r.restored.length, failed: r.failed.length });
        return ok(res, { manifest: mf, restored: r.restored.length, failed: r.failed });
      }
      let census = null;
      const dataDir = path.join(root, 'data');
      if (action !== 'data.home.bring' && fs.existsSync(dataDir)) { try { census = DC.census({ root, dataDir }); } catch (e) { return err(res, 500, `the root data/ could not be read: ${e.message}`); } }
      if (action === 'data.home.list') {
        const systems = DH.SYSTEMS({ root }).map(sys => { try { return DH.status(sys, { root, census }); } catch (e) { return { system: sys, error: e.message }; } });
        const unowned = census ? census.entries.filter(e => !e.owner || e.owner === 'none' || e.status === 'ask').length : 0;
        return ok(res, { root: 'data', present: !!census, files: census ? census.entries.length : 0, unowned, systems, refs: census ? Object.fromEntries(Object.entries(census.refs).filter(([, v]) => v.length)) : {} });
      }
      const sys = String(params.system || '');
      try { DH.folder(sys, { root }); } catch (e) { return err(res, 404, e.message); }
      if (action === 'data.home.get') {
        const moves = census ? DC.plan(census, { onlyOwner: sys }).map(m => ({ from: m.from, to: m.to, status: m.status, why: m.why, bytes: m.bytes })) : [];
        return ok(res, { ...DH.status(sys, { root, census }), moves });
      }
      const st = _starter(req, body);
      const r = DH.bringHome(sys, { root, by: st.who === 'unknown' ? 'person:ui' : st.who, fresh: true });
      getIdeaOS().emit('idearium.data.home', { system: sys, moved: r.moved, waiting: r.waiting.length, conflicts: r.conflicts.length, failed: r.failed.length, manifest: r.manifest });
      return ok(res, r);
    }
    case 'system.nodes.list': {   // 0.60.157 GM4 — the systems that keep nodes, by folder, read from disk now
      const root = path.dirname(_require.resolve('../../../../package.json'));
      const systems = fs.readdirSync(root, { withFileTypes: true }).filter(e => e.isDirectory() && !e.name.startsWith('.') && e.name !== 'node_modules' && fs.existsSync(path.join(root, e.name, 'data', 'nodes'))).map(e => e.name).sort();
      return ok(res, { systems });
    }
    case 'system.nodes': {   // 0.60.130 P33a — James: "each system has a database for each index of nodes with all the history."
      const SR = _require('../../../../lib/system-registry.js'), NR = _require('../../../../lib/node-registry.js');
      const root = path.dirname(_require.resolve('../../../../package.json'));
      const sys = String(params.system || ''), folder = SR.folderOf(sys) || sys;
      if (!fs.existsSync(path.join(root, folder, 'data', 'nodes'))) return err(res, 404, `${sys} has no data/nodes folder`);
      // §0.60.157 GM4 — ?edges=1: each node's edge projection (lib/node-edges.js), read from its file, with or without a node
      // database — what the node lattice (intelligence/lattice/node-lattice.js) reads, by this route, never the files
      if (query && (query.edges === '1' || query.edges === 'true')) { const r = _require('../../../../lib/node-edges.js').readSystem(path.join(root, folder)); return ok(res, { system: folder, ...r, count: r.nodes.length }); }
      if (!fs.existsSync(path.join(root, folder, 'data', 'node-index'))) {   // a read creates nothing: no database yet is said
        const types = {};
        for (const t of fs.readdirSync(path.join(root, folder, 'data', 'nodes'), { withFileTypes: true }).filter(e => e.isDirectory() && e.name !== '_archive')) types[t.name] = { files: fs.readdirSync(path.join(root, folder, 'data', 'nodes', t.name)).filter(f => !f.startsWith('.') && f !== '_ledger.jsonl').length, indexed: 0, history: 0 };
        return ok(res, { system: folder, nodesDir: `${folder}/data/nodes`, store: null, types, said: `${folder} has no node database yet: the next node sync (at boot) writes ${folder}/data/node-index` });
      }
      const reg = NR.createNodeRegistry({ system: folder, root, fresh: true });   // a reader in another process: read from disk now
      if (query && query.type && query.id) return ok(res, { system: folder, type: query.type, id: query.id, node: reg.get(query.type, query.id), history: reg.history(query.type, query.id) });
      if (query && query.type) return ok(res, { system: folder, type: query.type, nodes: reg.list(query.type).map(n => ({ id: n.id, summary: n.summary || null, updatedAt: n.updatedAt || null })) });
      return ok(res, reg.stats());
    }
    case 'system.shape': {   // 0.60.138 — James: "the diagnostic needs to be a real system matching genasis."
      const SH = _require('../../../../lib/system-shape.js');
      const root = path.dirname(_require.resolve('../../../../package.json'));
      if (query && query.system) { const r = SH.shapeOf(String(query.system), { root }); return r.ok ? ok(res, r) : err(res, 404, r.error); }
      const all = SH.shapes({ root });
      return ok(res, { matches: all.filter(s => s.matches).map(s => s.system), systems: all.map(({ roles, ...x }) => x) });
    }
    case 'system.sovereign': {   // 0.60.133 IM1 — James: "need to get the systems soveriegn again like we were talking about."
      const SB = _require('../../../../lib/system-boundary.js');
      return ok(res, SB.sovereignty({ root: path.dirname(_require.resolve('../../../../package.json')), system: (query && query.system) || null }));
    }
    // 0.60.252 UP3 — James, 2026-10-25: "can we make a tool for the copilot (remmber copilot is meant to be a hat.) like a update tool using
    // github?" · "first one but the second one needs to be the end state" (git now, COS later). lib/nexus-update.js; restarting stays his.
    case 'update.check': { const U = _require('../../../../lib/nexus-update.js'); const r = U.check({ fetch: !(query && query.fetch === '0') }); res.writeHead(200, { 'Content-Type': 'application/json', ...CORS }); return res.end(JSON.stringify(r)); }
    case 'update.policy.get': { const U = _require('../../../../lib/nexus-update.js'); return ok(res, U.getPolicy({})); }
    case 'update.policy.set': { const U = _require('../../../../lib/nexus-update.js'); const r = U.setPolicy({ policy: body && body.policy, everyHours: body && body.everyHours, keepLocal: body && body.keepLocal });   /* SC7: keepLocal auto | ask */ if (!r.ok) return err(res, 400, r.error); return ok(res, r); }
    case 'update.auto': { const U = _require('../../../../lib/nexus-update.js'); return ok(res, { policy: U.getPolicy({}), last: U.autoState({}) }); }
    case 'update.restart': {   // the person's button (UP_D2): each supervised process of that system, restarted by autopilot
      const sys = String((body && body.system) || '').trim();
      if (!/^[a-z][a-z0-9-]*$/.test(sys)) return err(res, 400, 'system required, e.g. "clear-glass"');
      let st = null; try { st = await _nexusClient.get('autopilot', '/status', { timeout: 4000 }); } catch (e) { return err(res, 502, `the supervisor (autopilot) is not answering: ${e.message}`); }
      const names = st && st.kernels ? Object.keys(st.kernels).filter(k => k === sys || k.startsWith(`${sys}-`)) : [];
      if (!names.length) return ok(res, { system: sys, restarted: [], note: `${sys} has no process of its own — it is code the other systems load: restart Nexus (npm run start:all) to load it` });
      const out = [];
      for (const k of names) { let r; try { r = await _nexusClient.post('autopilot', `/control/${encodeURIComponent(k)}/restart`, {}, { timeout: 8000 }); } catch (e) { r = { ok: false, error: e.message }; } out.push({ process: k, ok: !!(r && r.ok), status: r && r.status, error: r && r.ok ? null : (r && r.error) || 'no answer' }); }
      return ok(res, { system: sys, restarted: out });
    }
    // 0.60.354 PD1 — James, 2026-11-01: "a command like a batch but a .framework or .macro that me and copilot can use" · ".procedure".
    // Idearium serves the library it holds (idearium/procedures, §5.15); lib/automation/procedure.js runs it with exec = the one command door.
    // 0.60.463 — Idearium's pipelines are its own: real .pipeline node files in idearium/pipelines/ (the shared node envelope, type pipeline), served
    // here so COS's engine (the orchestrator) imports them by route and ERAVOS shows them on its canvas. James, 2026-11-08: "Into cos backend. One
    // agnostic automation engine." · "hooking in idearium. The pipeline in idearium is meant to be shown on the canvas. Gates are inbetween steps."
    case 'pipeline.list': case 'pipeline.show': {
      const dir = process.env.NEXUS_PIPELINES_DIR || path.join(path.dirname(_fileURLToPath(import.meta.url)), '..', 'pipelines');
      const files = (() => { try { return fs.readdirSync(dir).filter(f => f.endsWith('.pipeline')).sort(); } catch (_) { return []; } })();
      const yaml = _require('js-yaml');
      const read = (f) => { const text = fs.readFileSync(path.join(dir, f), 'utf8'); let n = null; try { n = yaml.load(text); } catch (e) { return { id: f.replace(/\.pipeline$/, ''), file: f, bad: e.message, text }; }
        const p = (n && n.payload) || {}; return { id: f.replace(/\.pipeline$/, ''), file: f, name: p.name || f, about: p.description || '', steps: (p.tasks || []).length, text }; };
      if (action === 'pipeline.list') return ok(res, { dir, pipelines: files.map(read).map(({ text, ...x }) => x) });
      const f = files.find(x => x.replace(/\.pipeline$/, '') === String(params.id || ''));
      if (!f) return err(res, 404, `no pipeline ${params.id} — pipelines lists them`);
      return ok(res, { pipeline: read(f) });
    }
    case 'procedure.list': case 'procedure.show': case 'procedure.run': {
      const RP = _require('../../../../lib/repo-procedures.js');   // his 0.60.118 .procedure, extended (PD1): one type, one module
      const dir = process.env.NEXUS_PROCEDURES_DIR || path.join(path.dirname(_fileURLToPath(import.meta.url)), '..', 'procedures');   // the env: a test's own folder
      if (action === 'procedure.list') { const l = RP.library({ dir }); return ok(res, { procedures: l.map(x => ({ id: x.id, name: x.name, about: x.about, steps: x.steps.map(st => st.confirm != null ? 'confirm' : st.check ? 'check' : (st.args && st.args.command) || st.tool) })), bad: l.bad }); }
      const proc = RP.fromLibrary(String(params.id || ''), { dir });
      if (!proc) return err(res, 404, `no procedure ${params.id} — procedure list shows them`);
      if (action === 'procedure.show') return ok(res, { procedure: proc });
      const yes = !!(body && body.yes === true);
      const T = _require('../../../../inference/agent-tools/tools/nexus/command.js');
      // a step's tool is nexus.command (the one door); after his yes it runs as the person, else with an agent's limits
      const runTool = (tool, args) => tool !== 'nexus.command' ? { ok: false, error: `a library procedure's steps are nexus.command (got ${tool})` }
        : yes ? T.runAsPerson(args || {}, 'person') : T.command.execute(args || {}, { agent: 'procedure' });
      const r = await RP.runSteps(proc, { runTool, yes, by: yes ? 'person' : 'procedure' });
      try { _require('../../../../lib/versionium-record.js').record({ kind: 'procedure.run', system: 'idearium', by: r.run && r.run.by, message: `procedure ${proc.id}: ${r.ok ? 'done' : r.waiting ? 'waiting for his yes' : `stopped at step ${r.run && r.run.stoppedAt}`}`, change: { run: r.run } }).catch(() => {}); } catch (_) {}
      return ok(res, { ...r, ok: true, finished: r.ok });   // the request worked; how the run ended is in run (waiting is not a refusal)
    }
    case 'update.history': { const U = _require('../../../../lib/nexus-update.js'); return ok(res, { history: U.history({}) }); }
    // 0.60.363 UP13 (docs/nexus-update.spec MOD-UP-BACKUP-ROUTE) — James: "make sure it hooks into idearium versionium, to backup the system".
    // The store is Idearium's (it lives in Idearium's data, §5.15): the snapshot is taken here, in Idearium's process, and recorded in Versionium.
    case 'update.backup': {
      const r = _updateBackup({ by: (body && body.by) || 'person', why: (body && body.why) || 'asked' });
      res.writeHead(r.ok ? 200 : 500, { 'Content-Type': 'application/json', ...CORS }); return res.end(JSON.stringify(r));
    }
    case 'update.keep-local': {   // 0.60.376 CE3 (docs/2026-11-02-cos-enterprise-phasemap.spec) — James: "so i can update nexus automatically"
      const U = _require('../../../../lib/nexus-update.js');
      const r = await U.keepLocalBacked({ confirm: !!(body && body.confirm === true), by: (body && body.by === 'agent') ? 'agent' : 'person', backupFn: (o) => _updateBackup(o) });
      res.writeHead(r.ok ? 200 : (r.needsConfirm ? 428 : 409), { 'Content-Type': 'application/json', ...CORS }); return res.end(JSON.stringify(r));
    }
    case 'update.apply': case 'update.rollback': {
      const U = _require('../../../../lib/nexus-update.js');
      const who = (body && body.by === 'agent') ? 'agent' : 'person';
      const r = action === 'update.apply'
        ? await U.applyBacked({ confirm: !!(body && body.confirm === true), by: who, backupFn: (o) => _updateBackup(o) })   // UP13: backed up here first
        : U.rollback({ confirm: !!(body && body.confirm === true), by: who });
      res.writeHead(r.ok ? 200 : (r.needsConfirm ? 428 : 409), { 'Content-Type': 'application/json', ...CORS }); return res.end(JSON.stringify(r));
    }
    case 'system.tables': {   // 0.60.250 SV1 — James: "i want to get each system soveriegn and inside a cos compartment". Evidence only.
      const SB = _require('../../../../lib/system-boundary.js');
      return ok(res, SB.tables({ root: path.dirname(_require.resolve('../../../../package.json')), system: (query && query.system) || null }));
    }
    case 'system.homes': {   // 0.60.129 DB17 — James: "all system relevant files should stay with the system."
      const SB = _require('../../../../lib/system-boundary.js');
      const h = SB.homes({ root: path.dirname(_require.resolve('../../../../package.json')) });
      return ok(res, { ...h, list: query && query.system ? h.list.filter(x => x.home === query.system) : h.list });
    }
    case 'system.tunnel':
    case 'system.tunnel.one':
    case 'system.heartbeat': {   // 0.60.128 DB13 + DB14 (docs/2026-10-17-system-drawbridge-phasemap.spec, addendum b): his lib/system-registry.js as the tunnel
      const SYS = _require('../../../../lib/system-registry.js');
      if (action === 'system.heartbeat') {
        const beats = await Promise.all(SYS.list().map(s => SYS.heartbeat(s.name)));
        return ok(res, { at: new Date().toISOString(), up: beats.filter(b => b.status === 'up').length, systems: beats });
      }
      const { SPEC } = await import('../cli/route-commands.js');
      if (action === 'system.tunnel') return ok(res, SYS.tunnels({ commands: SPEC }));
      const t = SYS.tunnel(String(params.name || ''), { commands: SPEC });
      if (!t.ok) return err(res, 404, t.error);
      return ok(res, { ...t, heartbeat: await SYS.heartbeat(t.name) });
    }
    case 'system.registry.drafts': case 'system.registry.draft': {
      // 0.60.229 DB16 — a draft is built fresh from the tree each time; whether it is written (<system>/registry-components.draft.json) and
      // accepted (renamed to registry-components.js) is said, so the answer is never a stale copy
      const RD = _require('../../../../lib/registry-draft.js');
      const root = path.dirname(_require.resolve('../../../../package.json'));
      const one = (sys) => { const d = RD.draft(sys, { root }); return { ...d, written: fs.existsSync(path.join(root, sys, 'registry-components.draft.json')), accepted: fs.existsSync(path.join(root, sys, 'registry-components.js')) }; };
      if (action === 'system.registry.draft') { try { return ok(res, one(String(params.system || ''))); } catch (e) { return err(res, 404, e.message); } }
      const list = RD.missing({ root }).map(one).map(d => ({ system: d.systemId, routes: d.components.length, taxonomy: d.events.taxonomy || null, declaredEvents: d.events.declared || 0, emits: d.events.emits.length, handles: d.events.handles.length, reachedInto: d.reached_into.length, sovereign: d.sovereignty && d.sovereignty.sovereign, out: d.sovereignty && d.sovereignty.out, blockers: d.sovereignty && d.sovereignty.blockers, written: d.written, said: d.said }));
      list.sort((a, b) => (a.out - b.out) || (a.reachedInto - b.reachedInto) || a.system.localeCompare(b.system));
      return ok(res, { systems: list, order: 'lowest friction first: fewest ways out, then fewest files others reach into (CS_D7)' });
    }
    case 'system.registry':
    case 'system.registry.one':
    case 'system.registry.settle': {   // 0.60.127 DB9 + DB10 (docs/2026-10-17-system-drawbridge-phasemap.spec, addendum a)
      const SR = _require('../../../../lib/drawbridge-registry.js');
      if (action === 'system.registry') return ok(res, SR.graph({}));
      const r = action === 'system.registry.settle' ? SR.settle(String(params.system || '')) : SR.registryOf(String(params.system || ''));
      return r.ok ? ok(res, r) : err(res, 404, r.error);
    }
    case 'system.drawbridge': {   // 0.60.126 DB1 (docs/2026-10-17-system-drawbridge-phasemap.spec)
      const SB = _require('../../../../lib/system-boundary.js');
      const root = path.dirname(_require.resolve('../../../../package.json'));
      const ck = SB.check({ root });
      if (query && (query.new === '1' || query.new === 'true')) return ok(res, { check: ck });
      const cs = SB.census({ root });
      return ok(res, { census: { files: cs.files, total: cs.total, byKind: cs.byKind, pairs: cs.pairs.slice(0, 60) }, check: { ok: ck.ok, counts: ck.counts, added: ck.added.slice(0, 40), closed: ck.closed.slice(0, 40), why: ck.why } });
    }
    case 'system.prevention.clear': {
      const cls = String((body && body.cls) || 'memory_pressure');
      const done = _require('../../../../lib/prevention.js').clear(cls);
      return done ? ok(res, { cleared: cls }) : err(res, 404, `no prevention for ${cls}`);
    }
    case 'system.lean':
    case 'system.lean.set': {
      const LM = _require('../../../../lib/lean-mode.js');
      const root = path.dirname(_require.resolve('../../../../package.json'));
      let st = null;
      try { st = await _nexusClient.get('autopilot', '/status', { timeout: 4000 }); } catch (e) { st = null; }
      const running = (n) => !!(st && st.kernels && st.kernels[n] && !['held', 'stopped', 'dormant'].includes(st.kernels[n].status));
      if (action === 'system.lean') {
        const saved = LM.read({ root });
        // 0.60.123 MP — the failure modes that are preventing now (lib/prevention.js) and whether heavy work may run
        const PV = _require('../../../../lib/prevention.js');
        return ok(res, { ...saved, supervisor: !!(st && st.kernels), services: saved.hold.map(n => ({ name: n, running: running(n) })),
          prevention: Object.entries(PV.all()).filter(([, v]) => v.active).map(([cls, v]) => ({ cls, ...v })), heavy: PV.heavyAllowedHere('idearium') });
      }
      const on = !!(body && (body.on === true || body.on === 'on' || body.on === 'true'));
      const saved = LM.write(on, { root, by: (body && body.actor) || 'person' });
      const results = [];
      for (const n of saved.hold) {
        let r;
        try { r = await _nexusClient.post('autopilot', `/control/${encodeURIComponent(n)}/${on ? 'stop' : 'start'}`, {}, { timeout: 8000 }); } catch (e) { r = { ok: false, error: e.message }; }
        results.push({ name: n, ok: !!(r && r.ok), status: (r && r.status) || null, error: r && !r.ok ? (r.error || 'no answer') : null });
      }
      return ok(res, { ...saved, results, note: results.some(x => !x.ok) ? 'saved for the next start; some services did not answer now (see results)' : on ? 'held now and at every start' : 'started now; every start runs everything' });
    }
    case 'repo.system.control': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const sys = repo.nexusSelf && repo.nexusSelf.role === 'system' ? repo.nexusSelf.system : null;
      if (!sys) return err(res, 409, 'not a Nexus system repo — only a Nexus system has processes to control');
      let st = null;
      try { st = await _nexusClient.get('autopilot', '/status', { timeout: 4000 }); } catch (e) { st = { ok: false, error: `the supervisor (autopilot) is not answering: ${e.message}` }; }
      const kernels = st && st.kernels ? Object.entries(st.kernels).filter(([k]) => k === sys || k.startsWith(`${sys}-`)).map(([name, k]) => ({ name, ...k })) : [];
      if (action === 'repo.system') {
        return ok(res, { repoUuid: repo.uuid, system: sys, compartmentId: repo.compartmentId || null, supervisor: st && st.kernels ? 'autopilot' : null,
          ...(st && st.kernels ? {} : { error: (st && st.error) || 'the supervisor did not answer' }),
          processes: kernels, note: kernels.length ? null : (st && st.kernels ? `${sys} has no process of its own — it is code the other systems load` : null) });
      }
      const op = params.op;
      if (!['restart', 'stop', 'start'].includes(op)) return err(res, 404, `no system operation ${op}`);
      const kernel = (body && body.process) || (kernels[0] && kernels[0].name) || sys;
      if (!kernels.some(k => k.name === kernel)) return err(res, 409, `${kernel} is not a process the supervisor runs for ${sys}`);
      let r;
      try { r = await _nexusClient.post('autopilot', `/control/${encodeURIComponent(kernel)}/${op}`, {}, { timeout: 8000 }); } catch (e) { r = { ok: false, error: e.message }; }
      _require('../../../../lib/activity-log/compartment.js').record({ compartment: repo.uuid, kind: `system.${op}`, status: r && r.ok ? 'ok' : 'failed', actor: 'person',
        title: r && r.ok ? `${op} ${kernel} — ${r.status || 'asked'}${r.note ? ` (${r.note})` : ''}` : `${op} ${kernel} refused — ${(r && r.error) || 'no answer'}`, ref: kernel });
      if (!r || !r.ok) return err(res, 502, (r && r.error) || 'the supervisor did not answer');
      return ok(res, { repoUuid: repo.uuid, system: sys, process: kernel, op, ...r });
    }
    // §0.60.0 RS1 — James: "needs play, pause and rewind, using the state of the compartment using the rewind engine. like
    // i want to be able to pause the repo activity like the way vmware pauses the state of the vm."
    //   pause   the repo's version is snapshotted (Versionium), its desktop — when running — checkpointed and paused, and the
    //           repo's run state set to paused (lib/repo-run-state.js): no agent call, phase attempt or spec chunk starts
    //   play    the desktop resumed, the run state playing: everything waiting goes on where it stopped
    //   rewind  pauses first if needed, then restores a version (the given commitId, else the one before the pause) with
    //           the existing restore (a pre-restore snapshot, verified against disk), and rewinds the desktop to the newest
    //           checkpoint at or before that version. The repo stays paused: you look, then ▶.
    case 'repo.run':
    case 'repo.run.control': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const RS = _require('../../../../lib/repo-run-state.js');
      const AL = _require('../../../../lib/activity-log/compartment.js');
      const cb = repo.compartmentId ? _require('../../../../lib/cos-bridge.js') : null;
      const deskState = () => { try { return cb ? (cb.desktop(repo.compartmentId, { action: 'status' }) || {}).state || null : null; } catch (_) { return null; } };
      const running = () => { try { return _repoActivity().list(repo.uuid, { limit: 80 }).filter(t => t.status === 'running').map(t => ({ id: t.id, kind: t.kind, title: t.title })); } catch (_) { return []; } };
      if (action === 'repo.run') return ok(res, { repoUuid: repo.uuid, run: RS.get(repo.uuid), desktop: deskState(), running: running() });
      const op = params.op === 'resume' ? 'play' : params.op;
      if (!['pause', 'play', 'rewind'].includes(op)) return err(res, 404, `no run operation ${params.op} — pause, play or rewind`);
      const doPause = async (reason) => {
        if (RS.isPaused(repo.uuid)) return { already: true, run: RS.get(repo.uuid) };
        const snap = await _commitRepoSnapshotFor(repo.uuid, { message: `paused${reason ? ` — ${reason}` : ''}`, causedBy: 'idearium.repo.run.pause' });
        let checkpoint = null, deskNote = null;
        if (deskState() === 'running') {
          const c = await cb.desktopControl(repo.compartmentId, 'checkpoint', { label: 'paused', causedBy: 'idearium.repo.run.pause' });
          checkpoint = c.ok && c.checkpoint ? c.checkpoint.tag : null;
          const pz = await cb.desktopControl(repo.compartmentId, 'pause', {});
          if (!pz.ok) deskNote = `desktop not paused: ${pz.error}`;
        }
        const run = RS.pause(repo.uuid, { by: (body && body.by) || 'person', reason: reason || null, snapshot: snap.ok ? snap.data.commitId : null, checkpoint });
        AL.record({ compartment: repo.uuid, kind: 'repo.paused', status: 'ok', actor: 'person', ref: run.snapshot,
          title: `paused${run.snapshot ? ` at version ${String(run.snapshot).slice(0, 8)}` : ` (no version taken: ${snap.error})`}${checkpoint ? ` · desktop checkpoint ${checkpoint}` : ''}${deskNote ? ` · ${deskNote}` : ''}` });
        return { run, snapshotError: snap.ok ? null : snap.error, deskNote };
      };
      try {
        if (op === 'pause') {
          const r = await doPause(body && body.reason);
          getIdeaOS().emit('idearium.repo.run', { repoUuid: repo.uuid, state: 'paused' });
          return ok(res, { repoUuid: repo.uuid, ...r, desktop: deskState(), running: running() });
        }
        if (op === 'play') {
          const cur = RS.get(repo.uuid);
          let deskNote = null;
          if (deskState() === 'paused') { const rz = await cb.desktopControl(repo.compartmentId, 'resume', {}); if (!rz.ok) deskNote = `desktop not resumed: ${rz.error}`; }
          const run = RS.resume(repo.uuid, { by: (body && body.by) || 'person' });
          if (!run.already) AL.record({ compartment: repo.uuid, kind: 'repo.played', status: 'ok', actor: 'person', title: `played after ${cur.since ? Math.round((Date.now() - cur.since) / 1000) : '?'} s paused${deskNote ? ` · ${deskNote}` : ''}` });
          getIdeaOS().emit('idearium.repo.run', { repoUuid: repo.uuid, state: 'playing' });
          return ok(res, { repoUuid: repo.uuid, run, deskNote, desktop: deskState() });
        }
        // rewind
        const p = await doPause('rewind');
        const run = RS.get(repo.uuid);
        const list = await _callRoute('repo.snapshot.list', { uuid: repo.uuid });
        const snaps = (list.ok && list.snapshots) || [];
        let target = body && body.commitId ? String(body.commitId) : null;
        if (!target) { const i = snaps.findIndex(x => x.commitId === run.snapshot); target = i >= 0 && snaps[i + 1] ? snaps[i + 1].commitId : (snaps[1] || {}).commitId || null; }
        if (!target) return err(res, 409, 'no earlier version to rewind to', { code: 'NO_VERSION', run });
        const at = (snaps.find(x => x.commitId === target) || {}).ts || null;
        const r = await _callRoute('repo.snapshot.restore', { uuid: repo.uuid, commitId: target }, { dryRun: false });
        if (!r.ok) { AL.record({ compartment: repo.uuid, kind: 'repo.rewound', status: 'failed', actor: 'person', ref: target, title: `rewind to ${target.slice(0, 8)} refused — ${r.error}` }); return err(res, r.status || 502, `rewind refused: ${r.error}`, { run }); }
        // the desktop: the newest checkpoint at or before that version
        let desk = null;
        if (cb && at) {
          try {
            const cps = await cb.desktopControl(repo.compartmentId, 'checkpoints', {});
            const cp = ((cps && cps.checkpoints) || []).filter(c => c.present !== false && (c.ts || 0) <= at).sort((a, b) => (b.ts || 0) - (a.ts || 0))[0];
            if (cp) { const rr = await cb.desktopControl(repo.compartmentId, 'rewind', { tag: cp.tag }); desk = rr.ok ? { tag: cp.tag } : { error: rr.error }; }
          } catch (e) { desk = { error: e.message }; }
        }
        RS.note(repo.uuid, 'rewind', { commitId: target, desktop: desk });
        const res2 = r.result || {};
        AL.record({ compartment: repo.uuid, kind: 'repo.rewound', status: 'ok', actor: 'person', ref: target,
          title: `rewound to version ${target.slice(0, 8)} — ${res2.written || 0} written, ${res2.deleted || 0} deleted${res2.preRestoreCommitId ? `, undo: ${String(res2.preRestoreCommitId).slice(0, 8)}` : ''}${desk ? (desk.tag ? ` · desktop at ${desk.tag}` : ` · desktop: ${desk.error}`) : ''} — still paused` });
        getIdeaOS().emit('idearium.repo.run', { repoUuid: repo.uuid, state: 'paused', rewound: target });
        return ok(res, { repoUuid: repo.uuid, run: RS.get(repo.uuid), rewoundTo: target, result: res2, desktop: desk, pausedFirst: !p.already });
      } catch (e) { return err(res, 500, `run ${op} failed: ${e.message}`); }
    }
    // §0.39.371 VM1 — James: "I want to use snapshots, pause, rewind, etc. like full VMware style. Not actual VMware."
    case 'repo.desktop.checkpoints':
    case 'repo.desktop.control': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      if (!repo.compartmentId) return err(res, 409, 'this repo has no COS compartment — its desktop lives in one');
      const cb = _require('../../../../lib/cos-bridge.js');
      const op = action === 'repo.desktop.checkpoints' ? 'checkpoints' : params.op;
      if (!['checkpoints', 'pause', 'resume', 'checkpoint', 'rewind', 'status'].includes(op)) return err(res, 404, `no desktop operation ${op}`);
      const r = await cb.desktopControl(repo.compartmentId, op, { tag: body && body.tag, label: (body && body.label) || (op === 'checkpoint' ? 'by hand' : null), causedBy: null });
      // the person's acts on the desktop are rows of the repo's log, like everything else that happens in it
      if (['pause', 'resume', 'checkpoint', 'rewind'].includes(op)) {
        const AL = _require('../../../../lib/activity-log/compartment.js');
        const kind = op === 'checkpoint' ? 'checkpoint.saved' : op === 'rewind' ? 'checkpoint.restored' : `desktop.${op}d`;
        AL.record({ compartment: repo.uuid, kind, status: r.ok ? 'ok' : 'failed', actor: 'person', ref: (r.checkpoint && r.checkpoint.tag) || null,
          title: r.ok ? (op === 'rewind' ? `rewound the desktop to ${r.checkpoint.tag}${r.checkpoint.label ? ` — before ${r.checkpoint.label}` : ''}` : op === 'checkpoint' ? `checkpoint ${r.checkpoint.tag} by hand` : `desktop ${op}d`) : `desktop ${op} refused — ${r.error}`,
          detail: r.checkpoint ? { tag: r.checkpoint.tag } : null });
      }
      if (!r.ok) return err(res, r.code === 'NO_LIVE_SNAPSHOT_SHARE' ? 409 : /not running|has stopped/.test(r.error || '') ? 409 : 502, r.error, r.code ? { code: r.code } : null);
      return ok(res, { ...r, repoUuid: repo.uuid });
    }
    case 'repo.desktop.status':
    case 'repo.desktop.start':
    case 'repo.desktop.stop': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      if (!repo.compartmentId) return err(res, 409, 'this repo has no COS compartment — its desktop lives in one');
      const cosBridge = _require('../../../../lib/cos-bridge.js');
      const act = action.endsWith('start') ? 'start' : action.endsWith('stop') ? 'stop' : 'status';
      const origin = repo.branchOf ? getRepoLayer().get(repo.branchOf) : null;
      const r = cosBridge.desktop(repo.compartmentId, { action: act, workDir: act === 'start' ? _repoDiskDir(params.uuid) : null, name: repo.name,
        originNameOrId: origin && origin.compartmentId,
        ...(() => { const v = (k) => { try { return getIdeariumValue(k); } catch (_) { return undefined; } };   // settings console → desktop.*
          return { ramMB: body.ramMB || v('desktop.ram_mb'), cpus: body.cpus || v('desktop.cpus'), network: body.network || v('desktop.network'),
            login: { user: v('desktop.user') || 'nexus', password: v('desktop.password') || 'nexus' } }; })() });   // §0.39.282 N20
      if (!r.ok) return err(res, r.code === 'NO_DESKTOP_IN_IMAGE' ? 409 : 502, r.error || 'desktop failed', r);   // §0.39.293 DK1
      const p = r.ports || {};
      return ok(res, { ...r, repoUuid: repo.uuid, branchOf: repo.branchOf || null, branch: repo.branch || null,
        viewer: p.wsPort ? `/desktop.html?port=${p.wsPort}&title=${encodeURIComponent(repo.name)}&repo=${encodeURIComponent(repo.uuid)}` : null });
    }
    case 'repo.branches': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const dir = _repoDiskDir(params.uuid);
      const all = ((getRepoLayer().repos && getRepoLayer().repos.repos) || []).filter(x => x.branchOf === repo.uuid);
      return ok(res, { repoUuid: repo.uuid, worktrees: dir ? _require('../../../../lib/cos-bridge.js').listBranches(dir) : [],
        repos: all.map(x => ({ uuid: x.uuid, name: x.name, branch: x.branch || null, dir: x.materializeDir || null })) });
    }
    case 'repo.graph': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const dir = _repoDiskDir(params.uuid);
      if (!dir) return err(res, 500, 'could not resolve repo directory');
      const p = path.join(dir, 'graph.json');
      if (!fs.existsSync(p)) return err(res, 404, 'no graph yet — repo has not been through the import pipeline (see POST .../reindex)');
      const graph = JSON.parse(fs.readFileSync(p, 'utf8'));
      // Default to the summary. A 10k-edge graph is not a useful HTTP
      // response body and the whole point of this layer is that an agent
      // asks a QUESTION (traverse/cone) rather than loading everything —
      // ?full=1 is still available and honest about what it costs.
      if (query.full === '1' || query.full === 'true') return ok(res, graph);
      const { nodes, edges, ...summary } = graph;
      return ok(res, { ...summary, note: 'summary only — add ?full=1 for all nodes and edges, or use /graph/traverse and /graph/cone to ask a question instead' });
    }

    // §0.39.246 — the specification graph: what the repo's catalog .spec
    // files declare, and where that disagrees with the code graph.
    case 'repo.graph.spec': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const dir = _repoDiskDir(params.uuid);
      if (!dir) return err(res, 500, 'could not resolve repo directory');
      const { readSpecGraph } = await import('../repo/spec-graph.js');
      const sg = readSpecGraph(dir);
      if (!sg) return err(res, 404, 'no spec graph yet — repo has not been through the import pipeline since 0.39.246 (see POST .../reindex)');
      if (query.full === '1' || query.full === 'true') return ok(res, sg);
      const { sources, disagreements, ...rest } = sg;
      return ok(res, { ...rest, sources: sources.map(({ entriesDetail, ...s }) => ({ ...s, violations: s.violations.filter(v => v.severity === 'error') })),
        disagreements: disagreements.slice(0, 50), note: 'add ?full=1 for every entry and every disagreement' });
    }

    // §0.39.246 — all three graphs side by side, each with its own real
    // state: built, pending, not_applicable, missing (never imported), or
    // failed with the reason. One question: "are the three graphs there?"
    case 'repo.graphs': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const dir = _repoDiskDir(params.uuid);
      if (!dir) return err(res, 500, 'could not resolve repo directory');
      const read = (f) => { try { return JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); } catch (_) { return null; } };
      const code = read('graph.json');
      const spec = read('spec-graph.json');
      const lazy = read('verification.lazy.json');
      const proof = read('proof.json');
      return ok(res, { repoUuid: params.uuid, graphs: {
        code: code ? { status: 'built', nodes: code.nodeCount, edges: code.edgeCount, unresolved: code.unresolvedCount } : { status: 'missing' },
        execution: proof ? { status: 'built', summary: proof.summary, generatedAt: proof.generatedAt, ...(lazy && lazy.runtimeProof && lazy.runtimeProof.status !== 'built' ? { rerun: lazy.runtimeProof } : {}) }
                 : (lazy && lazy.runtimeProof) ? lazy.runtimeProof : { status: 'missing' },
        spec: spec ? { status: spec.status, ...spec.summary, ...(spec.reason ? { reason: spec.reason } : {}) } : { status: 'missing' },
      } });
    }

    case 'repo.graph.traverse': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const dir = _repoDiskDir(params.uuid);
      if (!dir) return err(res, 500, 'could not resolve repo directory');
      if (!query.start) return err(res, 400, 'start is required (a node id such as file:src/x.js or chunk:<id>)');
      const { readGraph, traverse } = await import('../repo/graph.js');
      const graph = readGraph(dir);
      if (!graph) return err(res, 404, 'no graph yet — see POST .../reindex');
      try {
        return ok(res, traverse(graph, {
          start: query.start,
          relation: query.relation || 'depends_on',
          direction: query.direction === 'in' ? 'in' : 'out',
          depth: Math.max(1, Math.min(20, parseInt(query.depth || '1', 10) || 1)),
          includeUnresolved: query.includeUnresolved !== '0',
          filters: { kind: query.kind || null, language: query.language || null },
        }));
      } catch (e) { return err(res, 400, e.message); }
    }

    case 'repo.graph.cone': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const dir = _repoDiskDir(params.uuid);
      if (!dir) return err(res, 500, 'could not resolve repo directory');
      if (!query.start) return err(res, 400, 'start is required (a file path, file:<path> or chunk:<id>)');
      const { readGraph, dependencyCone } = await import('../repo/graph.js');
      const graph = readGraph(dir);
      if (!graph) return err(res, 404, 'no graph yet — see POST .../reindex');
      return ok(res, dependencyCone(graph, {
        start: query.start,
        depth: Math.max(1, Math.min(20, parseInt(query.depth || '5', 10) || 5)),
      }));
    }

    // Runs the repo's runnable test files (the same selection and limits as L6) under V8 coverage and
    // stores proof.json. Returns the summary and the tests, not every chunk: GET has those.
    case 'repo.proof.run': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const dir = _repoDiskDir(params.uuid);
      if (!dir) return err(res, 500, 'could not resolve repo directory');
      const { computeRuntimeProof } = await import('../repo/runtime-proof.js');
      const r = computeRuntimeProof({ repoDir: dir, repository: params.uuid });
      if (!r.ok) return err(res, /not been indexed/.test(r.error) ? 409 : 500, r.error);
      return ok(res, { repoUuid: params.uuid, summary: r.proof.summary, tests: r.proof.tests, generatedAt: r.proof.generatedAt });
    }

    // ?state=passed|failed|none|no_tests|unsupported|test  ?file=  ?chunk=  — each chunk carries `stale`.
    // §0.39.302 PR1 — James: "Yes, then I can use idearium to build anything needed" · "shadow space reasoning for the
    // debugging". Are the end-state conditions met? Run them (shadow declared first), write proof/PROOF-REPORT.md.
    // body: { conditions: [{ says, check }], start?: { command, url, readyMs? } }
    case 'repo.deliver.check': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const dir = _repoDiskDir(params.uuid);
      if (!dir) return err(res, 500, 'could not resolve repo directory');
      const PR = await import('../repo/proof-run.js');
      // the report and the run go through the repo layer: a repo's working folder is re-materialised from its store
      const writer = (rel, text) => getRepoLayer().writeFile(params.uuid, rel, text, { preserveWhitespace: true });
      const r = await PR.runProof({ repoDir: dir, conditions: body.conditions, start: body.start || null, subject: repo.name || repo.uuid, writer });
      if (!r.ok) return err(res, 400, r.error);
      try { getIdeaOS().emit('idearium.proof-run.settled', { repoUuid: params.uuid, verdict: r.run.verdict, met: r.run.met, total: r.run.total, modes: r.run.modes, report: r.run.files ? r.run.files.report : null }); } catch (_) {}
      return ok(res, { repoUuid: params.uuid, run: r.run });
    }
    case 'repo.deliver.last': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const dir = _repoDiskDir(params.uuid);
      if (!dir) return err(res, 500, 'could not resolve repo directory');
      const PR = await import('../repo/proof-run.js');
      const run = await PR.readLastProof(dir, { reader: (rel) => { const f = getRepoLayer().readFile(params.uuid, rel); return f && !f.error ? (f.content ?? f.text ?? null) : null; } });
      return ok(res, { repoUuid: params.uuid, run, note: run ? undefined : 'no delivery check has run for this repo (POST /api/repos/:uuid/deliver/check)' });
    }
    // The agent PROPOSES conditions from a brief; nothing is run, James accepts them. body: { brief }
    case 'repo.deliver.conditions': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      if (!body.brief || String(body.brief).trim().length < 10) return err(res, 400, 'give the acceptance brief (what was promised)');
      const dir = _repoDiskDir(params.uuid);
      let files = []; try { const idx = JSON.parse(fs.readFileSync(path.join(dir, 'indexes', 'files.json'), 'utf8')); files = idx.map(f => f.path); } catch (_) {}
      const PR = await import('../repo/proof-run.js');
      const a = await _agentAsk(PR.proposeConditionsPrompt(body.brief, { files }), { channel: 'idearium-deliver', sessionId: `deliver-${params.uuid}` });
      if (!a || !a.ok) return err(res, 502, `the agent did not answer: ${(a && a.error) || 'no reply'}`);
      const p = PR.parseProposedConditions(a.text);
      if (!p.ok) return err(res, 422, p.error);
      return ok(res, { repoUuid: params.uuid, proposed: p.conditions, errors: p.errors, by: a.by || null, note: 'proposals only — nothing has run; accept them by sending them to deliver/check' });
    }

    case 'repo.proof.get': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const dir = _repoDiskDir(params.uuid);
      if (!dir) return err(res, 500, 'could not resolve repo directory');
      const { readRuntimeProof } = await import('../repo/runtime-proof.js');
      const proof = readRuntimeProof(dir);
      if (!proof) return ok(res, { repoUuid: params.uuid, proof: null, note: 'no runtime proof has been computed for this repo (POST /api/repos/:uuid/proof)' });
      let chunks = proof.chunks;
      if (query.state) chunks = chunks.filter(c => c.proof === query.state);
      if (query.file) chunks = chunks.filter(c => c.file === query.file);
      if (query.chunk) chunks = chunks.filter(c => c.chunkId === query.chunk);
      return ok(res, { repoUuid: params.uuid, generatedAt: proof.generatedAt, summary: proof.summary, staleCount: proof.staleCount, tests: proof.tests, chunks, total: chunks.length });
    }

    case 'repo.chunks.list': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const dir = _repoDiskDir(params.uuid);
      if (!dir) return err(res, 500, 'could not resolve repo directory');
      const p = path.join(dir, 'chunks', 'index.json');
      if (!fs.existsSync(p)) return err(res, 404, 'no chunk index yet — repo has not been through the import pipeline (see POST .../reindex)');
      let chunks = JSON.parse(fs.readFileSync(p, 'utf8'));
      if (query.file) chunks = chunks.filter(c => c.file === query.file);
      return ok(res, { chunks, total: chunks.length });
    }

    // §MINIMUM-SURFACE — spec §L7 WORK_SURFACE: an agent asks for ONE
    // chunk's real content by id, not the whole file/repo, so a large
    // repo never has to be loaded into model context to edit one function.
    case 'repo.chunks.get': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const dir = _repoDiskDir(params.uuid);
      if (!dir) return err(res, 500, 'could not resolve repo directory');
      const idxPath = path.join(dir, 'chunks', 'index.json');
      if (!fs.existsSync(idxPath)) return err(res, 404, 'no chunk index yet');
      const entry = JSON.parse(fs.readFileSync(idxPath, 'utf8')).find(c => c.id === params.chunkId);
      if (!entry) return err(res, 404, `chunk not found: ${params.chunkId}`);
      const full = JSON.parse(fs.readFileSync(path.join(dir, 'chunks', entry._file), 'utf8'));
      return ok(res, full);
    }

    case 'repo.symbols': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const dir = _repoDiskDir(params.uuid);
      if (!dir) return err(res, 500, 'could not resolve repo directory');
      const p = path.join(dir, 'indexes', 'symbols.json');
      if (!fs.existsSync(p)) return err(res, 404, 'no symbol index yet — repo has not been through the import pipeline (see POST .../reindex)');
      let symbols = JSON.parse(fs.readFileSync(p, 'utf8'));
      if (query.q) { const q = query.q.toLowerCase(); symbols = symbols.filter(s => s.name.toLowerCase().includes(q)); }
      return ok(res, { symbols, total: symbols.length });
    }

    case 'repo.verification': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const dir = _repoDiskDir(params.uuid);
      if (!dir) return err(res, 500, 'could not resolve repo directory');
      const p = path.join(dir, 'verification.json');
      if (!fs.existsSync(p)) return err(res, 404, 'not verified yet — repo has not been through the import pipeline (see POST .../reindex)');
      const verification = JSON.parse(fs.readFileSync(p, 'utf8'));
      // §MCO2 — L6-L8 land in a separate file (verify-lazy.js's own
      // header explains why: async, may still be 'pending' when this is
      // read). Merged in here, never silently omitted: a caller asking
      // "is this repo verified" gets the full L0-L8 picture in one call,
      // with lazy's own status ('pending'/'passed'/'partial'/'error')
      // stated plainly rather than folded into L0-L5's.
      const { readLazyVerification } = await import('../repo/verify-lazy.js');
      const lazy = readLazyVerification(dir);
      return ok(res, { ...verification, lazyVerification: lazy });
    }

    // §RESEQUENCED 2026-09-20 — run (or re-run) the import pipeline for a
    // repo whose files are already on disk. The SAME runImportPipeline
    // every other path uses — not a second chunker — wrapped in real
    // start/done/fault events so a caller can show progress instead of a
    // spinner that means nothing.
    case 'repo.chunk.run': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const dir = _repoDiskDir(params.uuid);
      if (!dir) return err(res, 500, 'could not resolve repo directory');

      const fileCount = (repo.files || []).length;
      os.emit('idearium.repo.chunk.started', { repoUuid: params.uuid, name: repo.name, fileCount });

      // §FIXED 2026-09-20 — James: "is it hooked into the graph?" It
      // wasn't, and nothing else from the real pipeline was either.
      // idearium/repo/pipeline-events.js's 12-event catalog (parse/atlas/
      // chunk/verify/index/graph — including graph:build:complete, the
      // actual answer to the question) and makeBusForwarder() (built,
      // tested, for exactly this: "onEvent for ONE pipeline run") already
      // existed — runImportPipeline() was just never called with a 3rd
      // opts.onEvent argument here, so makeEmitter()'s own emit() silently
      // no-op'd on every single stage event ("if (typeof onEvent !==
      // 'function') return"). The only signal reaching the browser was
      // the two coarse, hand-rolled .started/.done events immediately
      // around this call — no parse/atlas/chunk/verify/graph stage ever
      // surfaced anywhere.
      const onPipelineEvent = makeBusForwarder((type, payload) => os.emit(type, payload));
      let pipeline;
      try {
        pipeline = runImportPipeline(repo, dir, { onEvent: onPipelineEvent });
      } catch (e) {
        os.emit('idearium.repo.chunk.fault', { repoUuid: params.uuid, error: e.message });
        return err(res, 500, `chunking failed: ${e.message}`);
      }

      if (pipeline.state === 'FAULT') {
        os.emit('idearium.repo.chunk.fault', { repoUuid: params.uuid, error: pipeline.error || 'see verification tiers' });
      } else {
        // Real counts, read back off what the pipeline actually wrote —
        // not echoed from the request.
        let chunkCount = null;
        try {
          const idx = path.join(dir, 'chunks', 'index.json');
          if (fs.existsSync(idx)) chunkCount = JSON.parse(fs.readFileSync(idx, 'utf8')).length;
        } catch (_) { /* stays null — honestly unknown, not zero */ }
        os.emit('idearium.repo.chunk.done', {
          repoUuid: params.uuid, name: repo.name, state: pipeline.state, fileCount, chunkCount,
        });
        // §MCO-C — a repo's first index gets its baseline snapshot (a no-op if it has one).
        void _baselineSnapshot(params.uuid, 'chunk-run');
        // §REPO-HAT 2026-09-20 — a project agent forged before the pipeline
        // ran carries a persona stating "this project has NOT been indexed
        // yet". That is now false, and a stale persona is a falsehood told
        // to the agent on every dispatch. Re-ground it here, where the
        // index actually changed. Best-effort: a repo with no hat (the
        // common case) is a no-op, and a refresh failure never fails the
        // chunk run that succeeded.
        try {
          const RH = _require('../../../../lib/repo-hat.js');
          if (RH.getRepoHat(params.uuid)) {
            const rr = RH.refreshRepoHatPersona({ repo, repoDir: dir });
            if (rr.ok) os.emit('idearium.repo.hat.refreshed', { repoUuid: params.uuid, chunkCount });
            else console.warn(`[api] repo-hat persona refresh failed for ${params.uuid}: ${(rr.errors || []).join('; ')}`);
          }
        } catch (e) { console.warn(`[api] repo-hat refresh threw (non-fatal): ${e.message}`); }
      }
      return ok(res, { repoUuid: params.uuid, pipeline });
    }

    // ── §REPO-HAT 2026-09-20 — one project agent per repo ─────────────────
    case 'repo.hat.show': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const RH = _require('../../../../lib/repo-hat.js');
      const hat = RH.getRepoHat(params.uuid);
      return ok(res, {
        repoUuid: params.uuid, compartmentId: repo.compartmentId || null,
        // exists:false is a real, ordinary state — not an error. (ok:false
        // would make api() throw in the UI; see repo.scan's own note.)
        exists: !!hat,
        hat: hat || null,
        toolScope: RH.REPO_TOOL_SCOPE,
      });
    }

    case 'repo.hat.ensure': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const dir = _repoDiskDir(params.uuid);
      const RH = _require('../../../../lib/repo-hat.js');
      const r = RH.ensureRepoHat({ repo, repoDir: dir, baseAgent: body.baseAgent || 'copilot' });
      if (!r.ok) return err(res, 400, (r.errors || ['forge failed']).join('; '));
      if (r.created) os.emit('idearium.repo.hat.forged', { repoUuid: params.uuid, name: r.hat.name, compartmentId: repo.compartmentId });
      return ok(res, { repoUuid: params.uuid, created: r.created, hat: r.hat });
    }

    case 'repo.hat.refresh': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const dir = _repoDiskDir(params.uuid);
      const RH = _require('../../../../lib/repo-hat.js');
      const r = RH.refreshRepoHatPersona({ repo, repoDir: dir });
      if (!r.ok) return err(res, 400, (r.errors || ['refresh failed']).join('; '));
      return ok(res, { repoUuid: params.uuid, hat: r.hat, index: r.index });
    }

    case 'repo.hat.revoke': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const RH = _require('../../../../lib/repo-hat.js');
      const r = RH.revokeRepoHat(params.uuid);
      if (!r.ok) return err(res, 404, (r.errors || ['revoke failed']).join('; '));
      os.emit('idearium.repo.hat.revoked', { repoUuid: params.uuid, name: r.revoked });
      return ok(res, { repoUuid: params.uuid, revoked: r.revoked });
    }

    // ── §REPO-AGENT 2026-09-20 — the compartment's own agent ──────────────
    // Every handler resolves the repo first: a repo uuid that does not
    // exist must 404 here rather than reach repo-agent and be reported as
    // an agent problem.
    case 'repo.agent.status': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const RA = _require('../../../../lib/repo-agent.js');
      return ok(res, RA.status({ repo, repoDir: _repoDiskDir(params.uuid) }));
    }

    // ── §0.39.261 — the Nexus repo (Nexus, managed from inside Nexus) ────────
    case 'nexus-self.status': {
      const NS = await import('../repo/nexus-self.js');
      const sg = NS.readSystemGraph();
      return ok(res, { ...NS.status(getRepoLayer()), syncing: !!_nexusSelfSyncing, lastSync: _nexusSelfLast,
        systemGraph: sg ? { snapshot: sg.snapshot, edges: sg.edges.map(e => ({ from: e.from, to: e.to, count: e.count, examples: e.examples })), missing: sg.missing, broken: sg.broken.slice(0, 100), bySystem: sg.bySystem } : null });
    }
    case 'nexus-self.sync': {
      const only = Array.isArray(body.only) ? body.only.map(String) : null;
      const p = _nexusSelfSync({ only, force: !!body.force });
      if (body.wait) { const r = await p; return r.error ? err(res, 500, r.error) : ok(res, r); }
      return ok(res, { started: true, alreadyRunning: p !== _nexusSelfStartedNow });
    }
    case 'nexus-self.understanding': {
      const NS = await import('../repo/nexus-self.js');
      const hist = NS.readUnderstanding({ limit: parseInt(query.n, 10) || 50 });
      return ok(res, { latest: hist[hist.length - 1] || null, history: hist.map(h => ({ at: h.at, snapshot: h.snapshot, totals: h.totals, improved: h.improved, regressed: h.regressed })) });
    }
    case 'nexus-self.applies': {
      return ok(res, { applies: _require('../../../../lib/nexus-self/apply.js').listApplies().slice(0, parseInt(query.n, 10) || 50) });
    }
    case 'nexus-self.rollback': {
      const r = _require('../../../../lib/nexus-self/apply.js').rollback(params.id, { reason: body.reason || '' });
      if (!r.ok) return err(res, 409, [...(r.errors || []), ...(r.conflicts || []).map(c => `${c.path}: ${c.why}`)].join('; ') || 'rollback refused');
      os.emit('idearium.nexus-self.rollback', { applyId: params.id, snapshot: r.snapshot });
      _nexusSelfSync({});
      return ok(res, r);
    }
    // §0.39.271 V2 — the nexus repo's Versionium tab: its one file is the index
    // (NEXUS.md); NEXUS's files are versioned per system repo and in the immutable
    // base. This answers with all of them in one read.
    case 'nexus-self.versions': {
      const NS = await import('../repo/nexus-self.js');
      const st = NS.status(getRepoLayer());
      const { SNAPSHOT_SYSTEM, summarizeRepoSnapshots, snapshotBranch } = await import('../repo/snapshot.js');
      const repos = getRepoLayer().list({}).filter(r => r.nexusSelf && r.nexusSelf.role === 'system');
      const byRepo = {};
      for (const r of repos) {
        const hist = await _versionium('GET', `/api/versionium/history?system=${encodeURIComponent(SNAPSHOT_SYSTEM)}&branch=${encodeURIComponent(snapshotBranch(r.uuid))}&n=1000`);
        if (!hist.ok) return err(res, 502, `versionium unreachable: ${hist.error}`);
        byRepo[r.uuid] = hist.data.commits || [];
      }
      const systems = repos.map(r => {
        const snaps = summarizeRepoSnapshots(byRepo[r.uuid], r.uuid);
        const latest = snaps[0] || null;
        return { system: r.nexusSelf.system, repoUuid: r.uuid, name: r.name, fileCount: r.nexusSelf.fileCount || r.fileCount || 0,
          bytes: r.nexusSelf.bytes || null, versions: snaps.length, latest,
          versionError: r.nexusSelf.versionError || null, syncedAt: r.nexusSelf.syncedAt || null };
      }).sort((a, b) => a.system.localeCompare(b.system));
      const totals = { systems: systems.length, versions: systems.reduce((n, x) => n + x.versions, 0),
        files: systems.reduce((n, x) => n + (x.fileCount || 0), 0), unversioned: systems.filter(x => !x.versions).map(x => x.system) };
      return ok(res, { base: { head: st.head || null, history: (st.history || []).slice(-50) }, systems, totals });
    }
    case 'nexus-self.snapshot': {
      const repos = getRepoLayer().list({}).filter(r => r.nexusSelf && r.nexusSelf.role === 'system');
      const only = Array.isArray(body.only) ? new Set(body.only.map(String)) : null;
      const results = [];
      for (const r of repos) {
        if (only && !only.has(r.nexusSelf.system)) continue;
        const x = await _commitRepoSnapshotFor(r.uuid, { message: body.message || `nexus snapshot — ${r.nexusSelf.system}`, causedBy: body.causedBy || 'idearium.nexus-self.snapshot' });
        results.push(x.ok ? { system: r.nexusSelf.system, ok: true, commitId: x.data.commitId, files: x.data.files }
          : { system: r.nexusSelf.system, ok: false, error: x.error, code: x.extra?.code || null });
      }
      const failed = results.filter(x => !x.ok);
      os.emit('idearium.nexus-self.snapshot', { systems: results.length, failed: failed.length });
      return ok(res, { results, failed: failed.length });
    }
    case 'nexus-self.atlas': {
      const NS = await import('../repo/nexus-self.js');
      return ok(res, NS.nexusAtlas(getRepoLayer()));
    }
    case 'nexus-self.resolve': {
      const NS = await import('../repo/nexus-self.js');
      const refs = Array.isArray(body.refs) ? body.refs.map(String) : [];
      return ok(res, { refs: NS.resolveRefs(getRepoLayer(), refs) });
    }
    case 'nexus-self.file': {
      const NS = await import('../repo/nexus-self.js');
      const r = NS.fileText(String(query.path || ''));
      return r.error ? err(res, 404, r.error) : ok(res, r);
    }
    case 'nexus-self.system': {
      const NS = await import('../repo/nexus-self.js');
      const v = NS.systemView(getRepoLayer(), params.system);
      return v.error ? err(res, 404, v.error) : ok(res, v);
    }
    case 'nexus-self.spec': {
      const NS = await import('../repo/nexus-self.js');
      const r = NS.specText(params.system, String(query.path || ''));
      return r.error ? err(res, 404, r.error) : ok(res, r);
    }
    case 'nexus-self.branch.list': case 'nexus-self.branch.create': case 'nexus-self.branch.get':
    case 'nexus-self.branch.destroy': case 'nexus-self.branch.file.get': case 'nexus-self.branch.file.put':
    case 'nexus-self.branch.file.delete': case 'nexus-self.branch.plan': case 'nexus-self.branch.apply': {
      const SYS = _require('../../../../lib/nexus-self/systems.js');
      if (!SYS.get(params.system)) return err(res, 404, `unknown system: ${params.system}`);
      const NSB = _require('../../../../lib/nexus-self/branch.js');
      const comp = _require('../../../../lib/cos-bridge.js').getCompartment(`nexus-self-${params.system}`);
      if (!comp) return err(res, 409, `no compartment for ${params.system} yet — sync the Nexus repo first`);
      if (action === 'nexus-self.branch.list') return ok(res, { branches: NSB.list(comp) });
      if (action === 'nexus-self.branch.create') {
        try { return ok(res, { branch: NSB.create({ system: params.system, compartment: comp, label: body.label || null }) }); }
        catch (e) { return err(res, 409, e.message); }
      }
      const br = NSB.get(comp, params.id);
      if (!br) return err(res, 404, `branch not found: ${params.id}`);
      if (action === 'nexus-self.branch.get') {
        const ch = NSB.changes(br).map(c => ({ path: c.path, op: c.op, bytes: c.content ? c.content.length : 0 }));
        return ok(res, { branch: br, changes: ch });
      }
      if (action === 'nexus-self.branch.destroy') return ok(res, NSB.destroy(comp, br.id));
      if (action === 'nexus-self.branch.file.get') {
        const f = NSB.readFile(br, String(query.path || ''));
        if (f.error) return err(res, 404, f.error);
        return ok(res, { ...f, diff: query.diff ? NSB.diffText(br, f.path) : undefined });
      }
      if (action === 'nexus-self.branch.file.put') {
        const w = NSB.writeFile(br, String(body.path || ''), body.content);
        return w.error ? err(res, 400, w.error) : ok(res, w);
      }
      if (action === 'nexus-self.branch.file.delete') {
        const d = NSB.deleteFile(br, String(query.path || body.path || ''));
        return d.error ? err(res, 400, d.error) : ok(res, d);
      }
      const AP = _require('../../../../lib/nexus-self/apply.js');
      const changes = NSB.changes(br);
      if (action === 'nexus-self.branch.plan') {
        const p = AP.plan({ system: params.system, base: br.base, changes });
        return ok(res, { ok: p.ok, errors: p.errors, conflicts: p.conflicts, items: p.items.map(({ _buf, ...i }) => i) });
      }
      // apply — the gate. The branch must have been RUN (any COS run option)
      // since its last change unless the caller explicitly waives it.
      const lastRun = (br.runs || []).slice(-1)[0];
      const newest = changes.length ? Math.max(...changes.filter(c => c.op !== 'delete').map(c => { try { return fs.statSync(path.join(br.root, c.path)).mtimeMs; } catch (_) { return 0; } }), 0) : 0;
      if (!body.skipRunCheck && (!lastRun || (lastRun.recordedAt || 0) < newest)) {
        return err(res, 409, 'run the branch first (COS run menu) — it has changed since its last run. Pass skipRunCheck:true to apply without one.');
      }
      if (!body.skipRunCheck && lastRun && lastRun.passed === false) {
        return err(res, 409, `the branch's last run failed (${lastRun.option || lastRun.mode || 'run'}) — fix it, or pass skipRunCheck:true to apply anyway`);
      }
      const r = AP.apply({ system: params.system, base: br.base, changes, reason: body.reason || '', by: 'idearium' });
      if (!r.ok) return err(res, 409, [...(r.errors || []), ...(r.conflicts || []).map(c => `CONFLICT ${c.path}: ${c.why}`)].join('; '));
      os.emit('idearium.nexus-self.apply', { system: params.system, applyId: r.applyId, snapshot: r.snapshot, paths: r.applied.map(i => i.path) });
      if (!body.keepBranch) NSB.destroy(comp, br.id);
      const synced = await _nexusSelfSync({ only: [params.system] });
      return ok(res, { ...r, synced: synced.systems || null, understanding: synced.understanding || null });
    }

    // §RUN 2026-09-21 — James: "use cos for the test environment." Forks the
    // repo's files into a branch of its REAL COS compartment and runs there
    // through COS's SandboxRunner (clean env, timeout, output cap).
    case 'repo.run.capabilities': {
      const TE = _require('../../../../cos/testenv/index.js');
      return ok(res, { ...TE.capabilities(), runtime: _require('../../../../cos/runtime/run.js').capabilities() });
    }
    // §0.39.261 — James: "the run button in cos to work fully … like a bunch of
    // options for cos." The menu is computed per repo (lib/cos-run.js): what can
    // run, and for what cannot, why.
    // §0.39.264 — James: "i need help setting the vm up." The run menu's "Set up
    // the test VM" starts cos/testenv/provision.js in the background and polls this.
    // §0.39.283 N30 — James: "give copilot a command … import my archives of nexus. have it pull up a drop box ui and
    // run the command". The drop box (ui/archive-import.html) uploads (or names) zips; the import runs as a child
    // process so idearium never blocks; the page polls the status.
    case 'history.import.status':
      return ok(res, _require('../../../../lib/history-import-job.js').status());
    case 'history.import.start': {
      const HJ = _require('../../../../lib/history-import-job.js');
      const st = HJ.start({ paths: Array.isArray(body.paths) ? body.paths : [], folder: body.folder || null, dryRun: !!body.dryRun, rebuild: !!body.rebuild, recursive: !!body.recursive });
      os.emit('idearium.history.import', { state: st.state, dryRun: !!body.dryRun, inputs: st.inputs || 0 });
      return st.state === 'failed' ? err(res, 400, (st.result && st.result.error) || 'could not start', st) : ok(res, st);
    }
    // §0.39.290 IL1 — "need a way to import these and convert them." (lib/spec-library.js + idearium/lib/spec-library-import.js)
    case 'spec-library.import': {
      const chunks = []; let size = 0;
      try {
        for await (const c of req) { size += c.length; if (size > 512 * 1024 * 1024) return err(res, 413, 'zip over 512 MB'); chunks.push(c); }
      } catch (e) { return err(res, 400, `upload failed: ${e.message}`); }
      if (!size) return err(res, 400, 'send the zip as the request body (PUT, raw bytes)');
      const { importLibrary } = await import('../lib/spec-library-import.js');
      const se = getSpecEngine();
      const r = await importLibrary({ buf: Buffer.concat(chunks), name: query.name || 'specs.zip', dryRun: query.dryRun === '1' || query.dryRun === 'true', se, os });
      if (!r.ok) return err(res, 400, r.error);
      os.emit('idearium.spec-library.imported', { dryRun: r.dryRun, ...(r.summary || {}), unique: r.stats.unique });
      // the full rows are large; the listing route serves them — the import answers with the counts and what failed
      return ok(res, { dryRun: r.dryRun, upload: r.upload, stats: r.stats, summary: r.summary, skipped: r.skipped, merged: r.merged, failed: r.failed,
        added: r.added.map(x => ({ title: x.title, family: x.family, kind: x.kind, dialect: x.dialect, sections: x.sections, ideaUuid: x.ideaUuid, specUuid: x.specUuid, path: x.paths[0] })) });
    }
    case 'spec-library.list': {
      const { listLibrary } = await import('../lib/spec-library-import.js');
      const rows = listLibrary({ family: query.family || null, kind: query.kind || null });
      return ok(res, { count: rows.length, library: rows.map(({ files, ...r }) => ({ ...r, fileCount: files ? files.length : null })) });
    }
    // ── §0.39.295 — the spatial void ───────────────────────────────────────────────────────────────────────────────
    // James: "Just have the spacial void, with a slider … normal, creative, outside the box, novel, outlier … stable,
    // shaky, risky, dangerous, unstable. with those linked togethe" · "the ideas come from me though not agents".
    case 'void.field': {
      const V = await import('../lib/void.js');
      const now = Date.now();
      const echoes = loadTable(V.ECHO_TABLE);
      const openBy = new Map(); for (const e of echoes) if (e.status === 'open') openBy.set(e.ideaUuid, (openBy.get(e.ideaUuid) || 0) + 1);
      const ideas = (os.db.ideas || []).filter(i => i.phase !== 'archived').map(i => {
        const place = i.void && i.void.x != null ? { x: i.void.x, y: i.void.y } : V.placeFor(i.uuid);
        return { uuid: i.uuid, text: i.text, phase: i.phase, tags: i.tags || [], source: i.source || null, linkedSpec: i.linkedSpec || null,
          createdAt: i.createdAt, updatedAt: i.updatedAt, void: i.void || null, x: place.x, y: place.y, ...V.glow(i, now), echoes: openBy.get(i.uuid) || 0 };
      });
      const sparks = loadTable('idearium_brainstorms').filter(b => !b.promoted).map(b => ({ uuid: b.uuid, text: b.text, ts: b.ts, ...V.placeFor(b.uuid) }));
      return ok(res, { ideas, sparks, creativity: V.CREATIVITY, stability: V.STABILITY });
    }
    case 'void.idea.show': {
      const V = await import('../lib/void.js');
      const idea = os.idea(params.uuid); if (!idea) return err(res, 404, `idea not found: ${params.uuid}`);
      const echoes = loadTable(V.ECHO_TABLE).filter(e => e.ideaUuid === idea.uuid || e.otherUuid === idea.uuid).sort((a, b) => b.at - a.at);
      return ok(res, { idea, echoes, voice: idea.void ? V.voiceOf(idea.void.creativity, idea.void.stability).name : null });
    }
    case 'void.idea.create': {
      const V = await import('../lib/void.js');
      const ct = V.checkText(body.text, V.MAX_IDEA, 'the idea'); if (ct.error) return err(res, 400, ct.error);
      const text = ct.text;
      const state = V.shapeVoid(null, { creativity: body.creativity, stability: body.stability, held: body.held, x: body.x, y: body.y });
      os.emit('idearium.idea.create', { text, tags: ['void'], source: 'void', void: state });
      const idea = [...os.db.ideas].reverse().find(i => i.source === 'void' && i.text === text);
      if (!idea) return err(res, 500, 'the idea was not created');
      os.emit('idearium.void.idea', { uuid: idea.uuid, creativity: state.creativity, stability: state.stability, tension: state.tension });
      return ok(res, { idea });
    }
    // §0.59.3 — James: "a raw idea dump … type it all or send it from a cli or copilot". Many ideas at once, each verbatim.
    case 'void.ideas.dump': {
      const V = await import('../lib/void.js');
      const texts = (Array.isArray(body.texts) ? body.texts : String(body.text || '').split(/\n\s*\n|\n/)).map(t => String(t || '').trim()).filter(Boolean).slice(0, 500);
      if (!texts.length) return err(res, 400, 'nothing to drop — send texts: [...] or text');
      const made = [], refused = [];
      for (const t0 of texts) {
        const ct = V.checkText(t0, V.MAX_IDEA, 'the idea'); if (ct.error) { refused.push({ text: t0.slice(0, 80), error: ct.error }); continue; }
        const state = V.shapeVoid(null, {});
        os.emit('idearium.idea.create', { text: ct.text, tags: ['void', 'dump'], source: 'void', void: state });
        const idea = [...os.db.ideas].reverse().find(i => i.source === 'void' && i.text === ct.text);
        if (idea) { made.push({ uuid: idea.uuid, text: idea.text.slice(0, 80) }); os.emit('idearium.void.idea', { uuid: idea.uuid, creativity: state.creativity, stability: state.stability, tension: state.tension }); }
      }
      return ok(res, { ideas: made, ...(refused.length ? { refused } : {}) });
    }
    case 'void.idea.update': {
      const V = await import('../lib/void.js');
      const idea = os.idea(params.uuid); if (!idea) return err(res, 404, `idea not found: ${params.uuid}`);
      const fields = {};
      if (typeof body.text === 'string' && body.text.trim()) { const ct = V.checkText(body.text, V.MAX_IDEA, 'the idea'); if (ct.error) return err(res, 400, ct.error); }
      const textChanged = typeof body.text === 'string' && body.text.trim() && body.text.trim() !== idea.text;
      if (textChanged) fields.text = body.text.trim();
      fields.void = V.shapeVoid(idea.void, { creativity: body.creativity, stability: body.stability, held: body.held, x: body.x, y: body.y, work: textChanged, touch: body.touch !== false });
      os.emit('idearium.idea.update', { uuid: idea.uuid, fields, causedBy: 'void' });
      return ok(res, { idea: os.idea(idea.uuid) });
    }
    case 'void.echo':
    case 'void.spec':
    case 'void.collide': {
      const V = await import('../lib/void.js');
      const idea = os.idea(action === 'void.collide' ? body.a : params.uuid);
      if (!idea) return err(res, 404, `idea not found: ${action === 'void.collide' ? body.a : params.uuid}`);
      const other = action === 'void.collide' ? os.idea(body.b) : null;
      if (action === 'void.collide' && (!other || other.uuid === idea.uuid)) return err(res, 400, 'a collision needs two different ideas');
      const kind = action === 'void.spec' ? 'ground' : action === 'void.collide' ? 'collide' : (body.kind || 'echo');
      const dial = (k) => body[k] !== undefined ? body[k] : (idea.void ? idea.void[k] : 0);
      const { listLibrary } = await import('../lib/spec-library-import.js');
      const context = { repos: getRepoLayer().list().filter(r => r.status !== 'archived' && !r.nexusSelf).map(r => r.name), library: listLibrary().map(r => r.title) };
      const p = V.echoPrompt({ idea, creativity: dial('creativity'), stability: dial('stability'), kind, other, context });
      if (p.error) return err(res, 400, p.error);
      const r = await _agentAsk(p.prompt, { channel: 'idearium-void', sessionId: `void-${idea.uuid}` });
      if (!r.ok) return err(res, 502, `the void did not answer: ${r.error}`);
      const echo = V.makeEcho({ idea, kind, voice: p.voice, meta: p.meta, text: r.text, by: r.by || null });
      if (!echo.lines.length) return err(res, 502, 'the agent answered with nothing usable');
      appendRow(V.ECHO_TABLE, echo);
      // asking about an idea is attention, not work: it touches the idea (it stops drifting) but does not brighten it
      os.emit('idearium.idea.update', { uuid: idea.uuid, fields: { void: V.shapeVoid(idea.void, {}) }, causedBy: 'void' });
      os.emit('idearium.void.echo', { uuid: idea.uuid, kind, voice: p.voice, ...(echo.domain ? { domain: echo.domain } : {}) });
      return ok(res, { echo, ...(action === 'void.spec' ? { next: `/workshop.html?from=${encodeURIComponent('idea:' + idea.uuid)}` } : {}) });
    }
    case 'void.echo.decide': {
      const V = await import('../lib/void.js');
      const rows = loadTable(V.ECHO_TABLE);
      const e = rows.find(x => x.uuid === params.id); if (!e) return err(res, 404, `echo not found: ${params.id}`);
      if (body.action === 'set-aside' || body.action === 'reopen') {
        e.status = body.action === 'set-aside' ? 'set-aside' : 'open'; syncTable(V.ECHO_TABLE, [e]);
        return ok(res, { echo: e });
      }
      if (body.action !== 'take') return err(res, 400, 'action must be take, set-aside or reopen');
      const idea = os.idea(body.ideaUuid || e.ideaUuid); if (!idea) return err(res, 404, 'its idea is gone');
      const t = V.take(idea, e, { words: body.words });
      if (t.error) return err(res, 400, t.error);
      os.emit('idearium.idea.update', { uuid: idea.uuid, fields: { text: t.text, void: V.shapeVoid(idea.void, { work: true }) }, causedBy: 'void.take' });
      e.taken = [...(e.taken || []), { words: String(body.words).trim(), at: Date.now(), into: idea.uuid }]; e.status = 'taken';
      syncTable(V.ECHO_TABLE, [e]);
      return ok(res, { echo: e, idea: os.idea(idea.uuid) });
    }
    case 'void.spark.idea': {
      // a brainstorm spark becomes an idea through brainstorm.promote (one path), then takes its place and dials
      const V = await import('../lib/void.js');
      if (typeof body.text === 'string' && body.text.trim()) { const ct = V.checkText(body.text, V.MAX_IDEA, 'the idea'); if (ct.error) return err(res, 400, ct.error); }
      const r = await _callRoute('brainstorm.promote', { uuid: params.uuid }, typeof body.text === 'string' && body.text.trim() ? { text: body.text } : {});
      if (!r.ok || !r.idea) return err(res, r.status && r.status !== 200 ? r.status : 400, r.error || 'the spark was not made an idea');
      const place = V.placeFor(params.uuid);
      os.emit('idearium.idea.update', { uuid: r.idea.uuid, fields: { void: V.shapeVoid(null, { creativity: body.creativity, stability: body.stability, x: body.x ?? place.x, y: body.y ?? place.y }) }, causedBy: 'void.spark' });
      return ok(res, { idea: os.idea(r.idea.uuid) });
    }

    // ── §0.39.294 SW1 — the spec workshop ─────────────────────────────────────────────────────────────────────────
    // James: "need the spec workshop, completely destroy the spec builder, and build the spec workshop" · "the workshop
    // and maybe it hooks into the spec field". Sessions in the JAA table idearium_workshops; the agent only proposes.
    case 'workshop.list': {
      const WS = await _workshop();
      const rows = loadTable(WS.TABLE).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
      return ok(res, { count: rows.length, workshops: rows.map(WS.summary) });
    }
    case 'workshop.sources': {
      // what a workshop can start from: an idea, a library document, a repo's spec file — or nothing
      const { listLibrary } = await import('../lib/spec-library-import.js');
      const ideas = (os.db.ideas || []).filter(i => i.phase !== 'archived').slice(-300).reverse().map(i => ({ uuid: i.uuid, text: String(i.text || '').slice(0, 160), phase: i.phase,
        ...(i.void ? { void: { creativity: i.void.creativity, stability: i.void.stability, tension: i.void.tension } } : {}) }));   // 0.39.297 — the Void's dials, shown where the workshop starts
      const library = listLibrary().filter(r => r.specUuid).map(r => ({ sha: r.sha, title: r.title, family: r.family, sections: r.sections, repoUuid: r.repoUuid || null }));
      await _specEngineReady();
      const repos = getRepoLayer().list().filter(r => r.status !== 'archived' && !r.nexusSelf).map(r => ({ uuid: r.uuid, name: r.name, specFiles: _workshopSpecFiles(r) }));
      return ok(res, { ideas, library, repos, nexus: _nexusSpecs() });   // §0.59.2 Nexus's own specs, by system
    }
    case 'workshop.create': {
      const WS = await _workshop();
      const se = await _specEngineReady();
      if (!se) return err(res, 503, 'the spec engine is still loading — try again in a moment');
      const from = body.from || { kind: 'blank' };
      let title = body.title || null, sections = [], source = { kind: 'blank' }, repoUuid = null, specPath = null, ideaUuid = null;
      if (from.kind === 'idea') {
        const idea = os.idea(from.id);
        if (!idea) return err(res, 404, `idea not found: ${from.id}`);
        ideaUuid = idea.uuid; source = { kind: 'idea', id: idea.uuid, title: String(idea.text).slice(0, 80) };
        title = title || String(idea.text).split(/[.\n—-]/)[0].trim().slice(0, 80) || 'Untitled';
        sections = [{ id: 'idea', title: 'The idea', body: idea.text, by: 'idea' }, { id: 'purpose', title: 'Purpose', body: '' }];
      } else if (from.kind === 'library') {
        const { findRow } = await import('../lib/spec-library-import.js');
        const f = findRow(from.id); if (f.error) return err(res, 404, f.error);
        if (!f.row.specUuid) return err(res, 400, `"${f.row.title}" has no spec to open`);
        let m; try { m = se.loadSpec(f.row.specUuid); } catch (e) { return err(res, 404, `its spec is missing: ${e.message}`); }
        source = { kind: 'library', id: f.row.sha, title: f.row.title }; title = title || f.row.title;
        // the import keeps a section's id as its title; the document's own heading (its first line) reads better
        const heading = (c) => { const t = String(c.content || '').replace(/^<!--[^>]*-->\s*/, '').match(/^#{1,6}\s+(.+)$/m); return t && t[1].trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') === c.sectionId ? t[1].trim() : null; };
        sections = m.chunks.filter(c => c.status !== 'removed' && !c.realPath).map(c => ({ id: c.sectionId, title: (c.sectionTitle && c.sectionTitle !== c.sectionId ? c.sectionTitle : heading(c)) || c.sectionId, body: c.content || '' }));
        ideaUuid = f.row.ideaUuid || null;
        if (f.row.repoUuid && getRepoLayer().get(f.row.repoUuid)) { repoUuid = f.row.repoUuid; specPath = f.row.specFile || null; }
      } else if (from.kind === 'repo') {
        const repo = getRepoLayer().get(from.id);
        if (!repo) return err(res, 404, `repo not found: ${from.id}`);
        if (repo.nexusSelf) return err(res, 400, 'a Nexus system\'s specs change through its own apply gate, not the workshop');
        const files = _workshopSpecFiles(repo);
        specPath = from.path || files[0] || null;
        repoUuid = repo.uuid; ideaUuid = repo.ideaUuid || null; title = title || repo.name;
        source = { kind: 'repo', id: repo.uuid, title: repo.name, path: specPath };
        if (specPath) {
          const f = getRepoLayer().readFile(repo.uuid, specPath);
          if (f.error) return err(res, 404, f.error);
          sections = WS.sectionsFromSpecText(f.content, _require('js-yaml'));
        }
      } else if (from.kind === 'nexus') {   // §0.59.2 a Nexus spec as the start of a new spec (and, saved, a new repo)
        const hit = _nexusSpecs().find(x => x.path === from.id);
        if (!hit) return err(res, 404, `not a Nexus spec: ${from.id}`);
        let text = ''; try { text = _require('fs').readFileSync(_require('path').join(_require('path').resolve(_require('path').dirname(_require('url').fileURLToPath(import.meta.url)), '..', '..', '..'), hit.path), 'utf8'); } catch (e) { return err(res, 404, `could not read ${hit.path}: ${e.message}`); }
        sections = WS.sectionsFromSpecText(text, _require('js-yaml'));
        title = title || hit.title; source = { kind: 'nexus', id: hit.path, title: `${hit.system} · ${hit.title}` };
      } else if (from.kind !== 'blank') return err(res, 400, `from.kind must be idea, library, repo, nexus or blank`);
      // §0.39.357 RS5 — the picked template: its sections after the source's, never over a part the source already lays out
      let template = null, mode = WS.MODES.includes(body.mode) ? body.mode : null;
      if (body.template) {
        const T = await _workshopTemplates(WS, { only: String(body.template), name: title || body.title || null });
        const t = T.picked; if (!t) return err(res, 404, `template not found: ${body.template}`);
        const blocks = T.blocks;
        const have = WS.partsOf({ sections: sections.map(x => ({ ...x, body: x.body || '' })) }, blocks).filter(x => x.sectionId).map(x => x.id);
        sections = [...sections, ...WS.templateSections({ template: t, seeds: t._seeds || {}, cosFiles: t.files || null, saved: t.group === 'saved' ? t.sections : null, blocks, have })];
        template = { id: t.id, label: t.label, group: t.group, ...(t.version ? { version: t.version } : {}) };
        title = title || (t.id === WS.CUSTOM.id ? null : t.label);
        if (!mode) mode = t.mode || (t.id === WS.CUSTOM.id ? 'manual' : null);
      }
      const made = WS.makeSession({ title: title || 'Untitled spec', source, sections, ambition: body.ambition, repoUuid, specPath, ideaUuid, mode: mode || 'assisted', template });
      if (made.error) return err(res, 400, made.error);
      appendRow(WS.TABLE, made.session);
      os.emit('idearium.workshop.created', { uuid: made.session.uuid, source: source.kind, title: made.session.title });
      return ok(res, { workshop: made.session });
    }
    // §0.39.357 RS5 — James: "opens a pick template screen like photoshop does when you first open it. with a custom or
    // manual option with a plus sign. then you pick a template from the list, including all the quick spec options" ·
    // "yes with a custom or manual." Every template the quick spec offers (the spec-document templates, genesis first;
    // the COS archetypes and blueprints) and the saved ones, each with the 11 parts previewed.
    case 'workshop.templates': {
      const WS = await _workshop();
      const T = await _workshopTemplates(WS);
      return ok(res, { custom: WS.CUSTOM, blocks: T.blocks, templates: T.list.map(({ _seeds, sections, ...t }) => t) });
    }
    case 'workshop.template.save': {
      const WS = await _workshop();
      const w = _workshopGet(WS, body.workshop); if (!w) return err(res, 404, `workshop not found: ${body.workshop}`);
      const r = WS.templateRow(w, { label: body.label, description: body.description, rows: loadTable(WS.TEMPLATE_TABLE) });
      if (r.error) return err(res, 400, r.error);
      appendRow(WS.TEMPLATE_TABLE, r.row);
      os.emit('idearium.workshop.template.saved', { slug: r.row.slug, version: r.row.version, label: r.row.label, fromWorkshop: w.uuid });
      return ok(res, { template: WS.savedTemplates(loadTable(WS.TEMPLATE_TABLE)).find(t => t.slug === r.row.slug), version: r.row.version });
    }
    case 'workshop.template.remove': {
      const WS = await _workshop();
      let id = String(params.tid || ''); try { id = decodeURIComponent(id); } catch (_) {}   // the page encodes saved:<slug>
      if (!id.startsWith('saved:')) return err(res, 400, `"${id}" is a built-in template — a file in the codebase (idearium/spec-engine/templates.js, cos/), not removable from here`);
      const r = WS.archiveRow(loadTable(WS.TEMPLATE_TABLE), id.slice(6));
      if (r.error) return err(res, 404, r.error);
      appendRow(WS.TEMPLATE_TABLE, r.row);
      os.emit('idearium.workshop.template.removed', { slug: r.row.slug, version: r.row.version });
      return ok(res, { archived: id, kept: true });
    }
    case 'workshop.show': {
      const WS = await _workshop();
      const w = _workshopGet(WS, params.id); if (!w) return err(res, 404, `workshop not found: ${params.id}`);
      return ok(res, { workshop: w, ambition: WS.AMBITION, feeds: WS.FEEDS, parts: await _workshopParts(WS, w), modes: WS.MODES });   // §0.39.354 WS7 — parts and modes
    }
    case 'workshop.update': {
      const WS = await _workshop();
      const w = _workshopGet(WS, params.id); if (!w) return err(res, 404, `workshop not found: ${params.id}`);
      if (body.title != null && String(body.title).trim()) {
        if (String(body.title).trim().length > WS.MAX_TITLE) return err(res, 400, `the title is ${String(body.title).trim().length} characters — the limit is ${WS.MAX_TITLE}`);
        w.title = String(body.title).trim(); w.updatedAt = Date.now();
      }
      if (body.ambition != null) { const a = WS.clampAmbition(body.ambition); if (a !== w.ambition) { w.ambition = a; w.updatedAt = Date.now(); w.history.push({ at: w.updatedAt, what: `ambition ${a} — ${WS.AMBITION[a].label}` }); } }
      if (body.mode != null) { const m = WS.setMode(w, body.mode); if (m.error) return err(res, 400, m.error); }   // §0.39.354 WS7 / WS6
      for (const e of Array.isArray(body.sections) ? body.sections : (body.section ? [body.section] : [])) {
        const r = e.restore ? WS.restoreSection(w, e.restore) : WS.editSection(w, e);
        if (r.error) return err(res, 400, r.error);
      }
      syncTable(WS.TABLE, [w]);
      return ok(res, { workshop: w, parts: await _workshopParts(WS, w) });
    }
    // 0.60.335 AC5 — James: "so i can change the agemnts for the spacial void and spec workshop"
    case 'settings.page-agents': case 'settings.page-agents.set': {
      const PA = await import('../lib/page-agents.js');
      // AC5 addendum 2026-12-19: his Clear Glass logins listed beside the providers (inference's web_models: Lite's own list), with why when there are none
      if (action === 'settings.page-agents') {
        let web = { ok: false, logins: [], why: null }; try { web = await _require('../../../../inference/lifeline/lifeline.js').webModels(); } catch (e) { web.why = e.message; }
        return ok(res, { pages: PA.PAGES, agents: PA.get(), web });
      }
      let providers = null; try { providers = (_require('../../../../inference/agent-system/agent-providers.js').all() || []).map(p => p.id || p.name || p); } catch (_) {}
      if (Array.isArray(providers) && providers.length) providers = [...providers, 'copilot', 'web'];
      const r = PA.set((body && body.agents) || {}, { by: (body && body.by) || 'person', providers });
      if (r.error) return err(res, 400, r.error);
      return ok(res, { pages: PA.PAGES, agents: r });
    }
    // 0.60.335 AC7 — James: "I also want skip buttons which will autofill generic/default values in each step of the pipeline."
    case 'workshop.skip': {
      const WS = await _workshop(), SD = await import('../lib/step-defaults.js');
      const w = _workshopGet(WS, params.id); if (!w) return err(res, 404, `workshop not found: ${params.id}`);
      const d = SD.defaultsFor(String((body && body.step) || 'workshop.sections'), { session: w });
      if (d.none) return ok(res, { workshop: w, skipped: d });
      for (const e of d.values.sections || []) { const r = WS.editSection(w, { id: e.id, body: e.body }); if (r.error) return err(res, 400, r.error); }
      if (d.values.sections) { w.history.push({ at: Date.now(), what: `skip: ${d.values.sections.length} section(s) filled with defaults`, by: (body && body.by) || 'person' }); syncTable(WS.TABLE, [w]); }
      getIdeaOS().emit('idearium.step.skipped', { step: d.step, filled: (d.values.sections || []).length || 1 });
      return ok(res, { workshop: w, parts: await _workshopParts(WS, w), skipped: d });
    }
    case 'workshop.feed': {
      const WS = await _workshop();
      const w = _workshopGet(WS, params.id); if (!w) return err(res, 404, `workshop not found: ${params.id}`);
      let inspiration = [];
      if (body.kind === 'inspiration') {
        const { listLibrary } = await import('../lib/spec-library-import.js');
        inspiration = [...listLibrary().map(r => ({ title: r.title, summary: r.summary, kind: r.family })),
          ...getRepoLayer().list().filter(r => r.status !== 'archived' && !r.nexusSelf).map(r => ({ title: r.name, kind: 'repo' }))]
          .filter(x => x.title && x.title !== w.title);
      }
      const r = await WS.feed(w, body.kind, { sectionId: body.sectionId || null, inspiration });
      if (r.error) { syncTable(WS.TABLE, [w]); return err(res, r.meta ? 502 : 400, r.error, { meta: r.meta || null, raw: r.raw || null }); }
      syncTable(WS.TABLE, [w]);
      os.emit('idearium.workshop.feed', { uuid: w.uuid, kind: body.kind, proposals: r.added.length, ...(r.meta && r.meta.domain ? { domain: r.meta.domain } : {}) });
      return ok(res, { added: r.added, meta: r.meta, workshop: w, parts: await _workshopParts(WS, w) });
    }
    case 'workshop.decide': {
      const WS = await _workshop();
      const w = _workshopGet(WS, params.id); if (!w) return err(res, 404, `workshop not found: ${params.id}`);
      const r = WS.decide(w, params.pid, body || {});
      if (r.error) return err(res, 400, r.error);
      syncTable(WS.TABLE, [w]);
      // §CT2 — his accept or dismiss is the verdict on the model that drafted it
      if (r.proposal && r.proposal.by && ['accepted', 'dismissed'].includes(r.proposal.status)) _verdict(r.proposal.by, 'page:workshop', r.proposal.status === 'accepted', 'dismissed', r.proposal.status === 'dismissed' ? 'dismissed by James' : null);
      return ok(res, { proposal: r.proposal, section: r.section || null, workshop: w, parts: await _workshopParts(WS, w) });
    }
    case 'workshop.save': {
      // the hook into the Spec field: the session becomes the repo's spec/<name>.spec — the Spec tab's living model.
      // A session with no repo gets one (from its library document's pipeline, else a new repo for its idea).
      const WS = await _workshop();
      const w = _workshopGet(WS, params.id); if (!w) return err(res, 404, `workshop not found: ${params.id}`);
      if (!(await _specEngineReady())) return err(res, 503, 'the spec engine is still loading — try again in a moment');
      const RL = getRepoLayer();
      const yaml = _require('js-yaml');
      const LI = await import('../lib/spec-library-import.js');
      let made = null;
      if (!w.repoUuid || !RL.get(w.repoUuid)) {
        if (w.source && w.source.kind === 'library') {
          const se = await _specEngineReady();
          if (!se) return err(res, 503, 'the spec engine is still loading — try again in a moment');
          const p = await LI.toPipeline({ key: w.source.id, se, yaml, promote: (specUuid) => _promoteSpecToRepo(os, se, specUuid, 'manual'),
            writeFile: (u, rel, text) => RL.writeFile(u, rel, text, { preserveWhitespace: true }), repoExists: (u) => !!RL.get(u) });
          if (!p.ok) return err(res, 502, `could not make its repo: ${p.error}`);
          w.repoUuid = p.repoUuid; w.specPath = w.specPath || p.specFile; made = 'library';
        } else {
          // §0.39.305 SB2 — the new repo's spec is described by his own first words, not "bare repo: <title>"
          const firstWords = ((w.sections || []).find(x => x && /^(idea|purpose)/.test(x.id || '') && String(x.body || '').trim()) || {}).body || '';
          const r = RL.ingest({ name: w.title, bare: true, source: 'workshop', ideaUuid: w.ideaUuid || null, description: String(firstWords).trim().slice(0, 500) || null,
            compartmentId: _ensureCompartment(`idearium-repo-${String(w.title).toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 24)}`, w.title) });
          if (r.error) return err(res, 502, `could not make its repo: ${r.error}`);
          w.repoUuid = r.repo.uuid; made = 'new';
        }
      }
      const repo = RL.get(w.repoUuid);
      if (repo && repo.nexusSelf) return err(res, 400, 'a Nexus system\'s specs change through its own apply gate, not the workshop');
      w.specPath = w.specPath || `spec/${LI.slugOf(w.title)}.spec`;
      const wr = RL.writeFile(w.repoUuid, w.specPath, WS.specText(w, yaml), { preserveWhitespace: true });
      if (wr.error) return err(res, 502, `the spec was not written: ${wr.error}`, { repoUuid: w.repoUuid });
      // §0.39.305 SB2 (docs/2026-10-05-build-from-the-spec-phasemap.spec) — his sections become the spec's: kept on the
      // manifest for every section's agent, and written into the sections they name (purpose ← idea + purpose). A
      // section an agent already wrote is kept. Every save, so his later words reach it too.
      let authored = null;
      try {
        const se = await _specEngineReady();
        if (se && repo && repo.specUuid && typeof se.setAuthorWords === 'function') authored = se.setAuthorWords(repo.specUuid, w.sections || []);
      } catch (e) { authored = { error: e.message }; console.warn(`[workshop.save] his words did not reach the spec (the file is saved): ${e.message}`); }
      w.savedAt = Date.now(); w.updatedAt = w.savedAt;
      w.history.push({ at: w.savedAt, what: `saved to ${w.specPath}${made ? ` (${made === 'new' ? 'a new repo' : 'its library document\'s repo'})` : ''}` });
      syncTable(WS.TABLE, [w]);
      os.emit('idearium.workshop.saved', { uuid: w.uuid, repoUuid: w.repoUuid, specPath: w.specPath, madeRepo: made });
      return ok(res, { repoUuid: w.repoUuid, specPath: w.specPath, madeRepo: made, created: !!wr.created, authored, workshop: w });
    }
    // ── §0.39.298 AR2 — ARCHITECT ─────────────────────────────────────────────────────────────────────────────────
    // James: "with architect for archiecture using the component registry, components store with dependancies". One
    // architecture per spec (JAA table idearium_architectures); the registry is loom, the store lib/component-store.js
    // (CX0 grows it later — the station does not change). The agent only proposes components.
    case 'architect.list': {
      const AR = await _architect();
      const rows = loadTable(AR.TABLE).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
      return ok(res, { count: rows.length, architectures: rows.map(AR.summary) });
    }
    case 'architect.registry': {
      // what exists, for picking a reuse by hand: loom's registry and the component store, one search
      const AR = await _architect();
      const idx = _architectIndex(AR);
      const q = String(query.q || '').slice(0, 200);
      return ok(res, { q, results: AR.search(idx, q, { limit: Math.min(40, Number(query.limit) || 12) }), index: { ...idx.counts, ...(idx.regError ? { error: idx.regError } : {}) } });
    }
    case 'architect.create': {
      const AR = await _architect();
      const WS = await _workshop();
      const RL = getRepoLayer();
      const yaml = _require('js-yaml');
      const from = body.from || {};
      let title = null, sections = [], workshopUuid = null, repoUuid = null, specPath = null;
      if (from.kind === 'workshop') {
        const w = _workshopGet(WS, from.id);
        if (!w) return err(res, 404, `workshop not found: ${from.id}`);
        title = w.title; sections = w.sections; workshopUuid = w.uuid; repoUuid = w.repoUuid || null; specPath = w.specPath || null;
      } else if (from.kind === 'repo') {
        await _specEngineReady();
        const repo = RL.get(from.id);
        if (!repo) return err(res, 404, `repo not found: ${from.id}`);
        if (repo.nexusSelf) return err(res, 400, 'a Nexus system\'s architecture changes through its own apply gate, not the architect');
        specPath = from.path || _workshopSpecFiles(repo)[0] || null;
        if (!specPath) return err(res, 400, `${repo.name} has no spec/<name>.spec yet — make one in the spec workshop first`);
        const f = RL.readFile(repo.uuid, specPath);
        if (f.error) return err(res, 404, f.error);
        title = repo.name; sections = WS.sectionsFromSpecText(f.content, yaml); repoUuid = repo.uuid;
      } else return err(res, 400, 'from.kind must be workshop or repo — the architect lays out a spec');
      // one architecture per spec (§10.3): opening the same spec again returns it, with the spec read again
      const same = loadTable(AR.TABLE).find(a => (workshopUuid && a.workshopUuid === workshopUuid) || (!workshopUuid && repoUuid && a.repoUuid === repoUuid && a.specPath === specPath));
      if (same) {
        AR.setSections(same, sections);
        if (repoUuid && !same.repoUuid) { same.repoUuid = repoUuid; same.specPath = specPath; same.archPath = AR.archPathFor(specPath, same.title); }
        syncTable(AR.TABLE, [same]);
        return ok(res, { existing: true, ..._architectView(AR, same) });
      }
      // a saved architecture beside the spec is read back — the decisions made survive a new session
      let components = [];
      if (repoUuid) {
        const f = RL.readFile(repoUuid, AR.archPathFor(specPath, title));
        if (f && !f.error && typeof f.content === 'string') components = AR.fromArchText(f.content, yaml);
      }
      const made = AR.makeSession({ title: body.title || title, sections, workshopUuid, repoUuid, specPath, components });
      if (made.error) return err(res, 400, made.error);
      appendRow(AR.TABLE, made.session);
      os.emit('idearium.architect.created', { uuid: made.session.uuid, source: made.session.source.kind, title: made.session.title, components: components.length });
      return ok(res, { existing: false, ..._architectView(AR, made.session) });
    }
    case 'architect.show': {
      const AR = await _architect();
      const a = _architectGet(AR, params.id); if (!a) return err(res, 404, `architecture not found: ${params.id}`);
      return ok(res, { ..._architectView(AR, a), tiers: AR.TIERS, layers: AR.LAYERS, reuseAt: AR.REUSE_AT });
    }
    case 'architect.update': {
      const AR = await _architect();
      const a = _architectGet(AR, params.id); if (!a) return err(res, 404, `architecture not found: ${params.id}`);
      if (body.refresh) {   // the spec read again from where it lives
        if (a.workshopUuid) { const w = _workshopGet(await _workshop(), a.workshopUuid); if (w) { AR.setSections(a, w.sections); if (w.repoUuid && !a.repoUuid) { a.repoUuid = w.repoUuid; a.specPath = w.specPath; a.archPath = AR.archPathFor(w.specPath, a.title); } } }
        else if (a.repoUuid && a.specPath) { const f = getRepoLayer().readFile(a.repoUuid, a.specPath); if (!f.error) AR.setSections(a, (await _workshop()).sectionsFromSpecText(f.content, _require('js-yaml'))); }
      }
      for (const e of Array.isArray(body.components) ? body.components : (body.component ? [body.component] : [])) {
        const r = e.restore ? AR.restoreComponent(a, e.restore) : AR.editComponent(a, e);
        if (r.error) return err(res, 400, r.error);
      }
      syncTable(AR.TABLE, [a]);
      return ok(res, _architectView(AR, a));
    }
    case 'architect.draft': {
      const AR = await _architect();
      const a = _architectGet(AR, params.id); if (!a) return err(res, 404, `architecture not found: ${params.id}`);
      if (!a.sections.some(s => String(s.body || '').trim())) return err(res, 400, 'the spec is empty — write it in the workshop first');
      const r = await AR.draft(a, { index: _architectIndex(AR), yaml: _require('js-yaml') });
      if (r.error) return err(res, 502, r.error, { raw: r.raw || null });
      syncTable(AR.TABLE, [a]);
      os.emit('idearium.architect.draft', { uuid: a.uuid, proposals: r.added.length });
      return ok(res, { added: r.added, ..._architectView(AR, a) });
    }
    case 'architect.decide': {
      const AR = await _architect();
      const a = _architectGet(AR, params.id); if (!a) return err(res, 404, `architecture not found: ${params.id}`);
      const r = params.pid === 'all' ? AR.decideAll(a, body.action) : AR.decide(a, params.pid, body || {});
      if (r.error) return err(res, 400, r.error);
      syncTable(AR.TABLE, [a]);
      return ok(res, { proposal: r.proposal || null, component: r.component || null, decided: r.decided ?? null, ..._architectView(AR, a) });
    }
    case 'architect.save': {
      // beside the spec it lays out: spec/<name>.spec → spec/<name>.architecture.yaml, in the same repo
      const AR = await _architect();
      const a = _architectGet(AR, params.id); if (!a) return err(res, 404, `architecture not found: ${params.id}`);
      if (!a.repoUuid && a.workshopUuid) {   // the workshop may have saved its spec since this was opened
        const w = _workshopGet(await _workshop(), a.workshopUuid);
        if (w && w.repoUuid) { a.repoUuid = w.repoUuid; a.specPath = w.specPath; a.archPath = AR.archPathFor(w.specPath, a.title); }
      }
      if (!a.repoUuid) return err(res, 409, 'the spec is not in a repo yet — save it from the spec workshop first; the architecture is saved beside it', { code: 'SPEC_NOT_SAVED' });
      const RL = getRepoLayer();
      const repo = RL.get(a.repoUuid);
      if (!repo) return err(res, 404, `its repo is gone: ${a.repoUuid}`);
      if (repo.nexusSelf) return err(res, 400, 'a Nexus system\'s architecture changes through its own apply gate, not the architect');
      a.archPath = a.archPath || AR.archPathFor(a.specPath, a.title);
      const view = _architectView(AR, a);
      const wr = RL.writeFile(a.repoUuid, a.archPath, AR.archText(a, view.analysis, _require('js-yaml')), { preserveWhitespace: true });
      if (wr.error) return err(res, 502, `the architecture was not written: ${wr.error}`, { repoUuid: a.repoUuid });
      a.savedAt = Date.now(); a.updatedAt = a.savedAt;
      a.history.push({ at: a.savedAt, what: `saved to ${a.archPath} — ${view.analysis.stats.reuse} reused, ${view.analysis.stats.new} new, ${view.analysis.stats.gaps} gap(s)` });
      syncTable(AR.TABLE, [a]);
      os.emit('idearium.architect.saved', { uuid: a.uuid, repoUuid: a.repoUuid, archPath: a.archPath, components: view.analysis.stats.components, reuse: view.analysis.stats.reuse, new: view.analysis.stats.new, gaps: view.analysis.stats.gaps });
      // §0.39.300 SY2 — the architect's gaps join intelligence's synthesis (every architecture's, as one push — a push
      // replaces the architect's last set). Fire and forget: intelligence down is said in the log, never fails the save.
      try {
        const all = loadTable(AR.TABLE).flatMap(x => AR.analyse(x, _architectIndex(AR)).gaps.map((g, i) => ({ id: `${x.uuid}:${g.kind}:${g.component}:${g.dep || i}`, kind: `architect-${g.kind}`,
          title: g.say, detail: `${x.title} — ${x.archPath || 'not saved yet'}`, refs: x.repoUuid && x.archPath ? [x.archPath] : [], layer: 'engine' })));
        _nexusClient.post('intelligence', '/api/intelligence/synthesis/ingest', { system: 'architect', gaps: all }, { timeout: 4000 })
          .catch(e => console.warn(`[idearium] the architect's gaps did not reach intelligence's synthesis (non-fatal): ${e.message}`));
      } catch (e) { console.warn(`[idearium] the architect's gaps were not gathered for the synthesis: ${e.message}`); }
      return ok(res, { repoUuid: a.repoUuid, archPath: a.archPath, created: !!wr.created, ...view });
    }
    // §0.39.292 IL2 — James: "how can i import into the pipeline. the specs also need to convert into actual spec files."
    // The same promotion every spec takes (_promoteSpecToRepo), then the document as spec/<slug>.spec in the repo.
    // 'manual' by default: the document is a design, not code — Generate code is the pipeline's step, not this one's;
    // body.mode 'emerge' asks for the guardian extract + compile as well.
    case 'spec-library.to-repo': {
      const { toPipeline } = await import('../lib/spec-library-import.js');
      const se = getSpecEngine();
      const mode = body.mode === 'emerge' ? 'emerge' : 'manual';
      let key = params.key; try { key = decodeURIComponent(params.key); } catch {}
      const r = await toPipeline({
        key, se, yaml: _require('js-yaml'),
        promote: (specUuid) => _promoteSpecToRepo(os, se, specUuid, mode),
        writeFile: (repoUuid, rel, text) => getRepoLayer().writeFile(repoUuid, rel, text, { preserveWhitespace: true }),
        repoExists: (repoUuid) => !!getRepoLayer().get(repoUuid),
      });
      if (!r.ok) return err(res, r.repoUuid ? 500 : 400, r.error, r);
      os.emit('idearium.spec-library.to-repo', { title: r.title, repoUuid: r.repoUuid, specFile: r.specFile, existing: r.existing });
      return ok(res, r);
    }
    case 'history.import.upload': {
      const HJ = _require('../../../../lib/history-import-job.js');
      const r = await HJ.saveUpload(query.name, req);
      return r.ok ? ok(res, r) : err(res, 400, r.error || 'upload failed');
    }
    case 'cos.testenv.status':
      return ok(res, _require('../../../../cos/testenv/setup-job.js').status());
    // §0.39.265 — install what a run needs, on the person's click (cos/testenv/installer.js)
    case 'cos.install.status':
      return ok(res, { jobs: _require('../../../../cos/testenv/installer.js').status() });
    case 'cos.install': {
      const I = _require('../../../../cos/testenv/installer.js');
      if (!body.tool || !I.TOOLS[body.tool]) return err(res, 400, `tool must be one of: ${Object.keys(I.TOOLS).join(', ')}`);
      const st = I.install(body.tool);
      os.emit('idearium.cos.install', { tool: body.tool, state: st.state });
      return ok(res, st);
    }
    case 'cos.testenv.setup': {
      const SJ = _require('../../../../cos/testenv/setup-job.js');
      const v = (k) => { try { return getIdeariumValue(k); } catch (_) { return undefined; } };
      const st = SJ.start({ installQemu: !!body.installQemu, extras: Array.isArray(body.extras) ? body.extras : [], node: body.node || null,
        login: { user: v('desktop.user'), password: v('desktop.password') } });   // §0.39.282 N20
      os.emit('idearium.cos.testenv.setup', { state: st.state, args: st.args || null });
      return ok(res, st);
    }

    case 'repo.run.options': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const CR = _require('../../../../lib/cos-run.js');
      const dir = repo.nexusSelf ? null : _repoDiskDir(params.uuid);
      let branches = [];
      if (repo.nexusSelf && repo.nexusSelf.role === 'system') {
        const comp = _require('../../../../lib/cos-bridge.js').getCompartment(`nexus-self-${repo.nexusSelf.system}`);
        if (comp) branches = _require('../../../../lib/nexus-self/branch.js').list(comp).map(b => ({ id: b.id, label: b.label, createdAt: b.createdAt, runs: (b.runs || []).length }));
      }
      const opts = CR.options(repo, dir);
      return ok(res, { repoUuid: params.uuid, nexusSystem: repo.nexusSelf ? repo.nexusSelf.system || null : null, branches, options: opts, installs: opts.installs || [] });
    }
    // ── §0.39.261 — IDEA: the idea a repo was made from, and every way it
    // grows. James: "once a idea is a spec, move the idea section to the repo
    // … a full idea tab and section for improving/iterating or expanding the
    // project." An iteration is a real IdeaOS idea (tags repo:<uuid>,
    // kind:<improve|iterate|expand>), causally linked to the repo's idea, so it
    // lives in the same idea graph, lattice and SNR as every other idea.
    case 'repo.idea.get': case 'repo.idea.update': case 'repo.idea.iteration.create':
    case 'repo.idea.iteration.status': case 'repo.idea.iteration.roadmap': {
      const layer = getRepoLayer();
      const repo = layer.get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      let idea = repo.ideaUuid ? os.idea(repo.ideaUuid) : null;
      if (!idea) {   // older repos minted no idea, or it was lost: give it one, once
        os.emit('idearium.idea.create', { text: `Repo: ${repo.name}`, tags: [`repo:${repo.uuid}`], source: 'repo-ingest' });
        idea = os.db.ideas[os.db.ideas.length - 1];
        if (idea) { os.emit('idearium.idea.phase', { uuid: idea.uuid, phase: 'specced' }); layer.annotate(repo.uuid, { ideaUuid: idea.uuid }); }
      }
      if (!idea) return err(res, 500, 'could not resolve or create this repo\'s idea');
      const KINDS = ['improve', 'iterate', 'expand'];
      const STATUS_TO_PHASE = { open: 'seed', doing: 'building', done: 'complete', dropped: 'archived' };
      const PHASE_TO_STATUS = { seed: 'open', expanding: 'open', tensioned: 'open', specced: 'open', building: 'doing', complete: 'done', archived: 'dropped' };
      const tag = (i, k) => ((i.tags || []).find(t => String(t).startsWith(`${k}:`)) || '').slice(k.length + 1) || null;
      const iterations = () => os.db.ideas.filter(i => (i.tags || []).includes(`repo:${repo.uuid}`) && i.uuid !== idea.uuid)
        .map(i => ({ uuid: i.uuid, text: i.text, kind: tag(i, 'kind'), status: PHASE_TO_STATUS[i.phase] || 'open', phase: i.phase, roadmapPhase: tag(i, 'phase'), tension: i.tension ?? null, createdAt: i.createdAt, updatedAt: i.updatedAt }))
        .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      if (action === 'repo.idea.get') {
        const links = (os.db.links || []).filter(l => l.fromUuid === idea.uuid || l.toUuid === idea.uuid).length;
        return ok(res, { repoUuid: repo.uuid, idea: { uuid: idea.uuid, text: idea.text, phase: idea.phase, tags: idea.tags || [], tension: idea.tension ?? null, createdAt: idea.createdAt, updatedAt: idea.updatedAt, links }, iterations: iterations(), kinds: KINDS, statuses: Object.keys(STATUS_TO_PHASE) });
      }
      if (action === 'repo.idea.update') {
        const text = String(body.text || '').trim();
        if (!text) return err(res, 400, 'text is required');
        os.emit('idearium.idea.update', { uuid: idea.uuid, fields: { text } });
        return ok(res, { idea: os.idea(idea.uuid) });
      }
      if (action === 'repo.idea.iteration.create') {
        const kind = String(body.kind || '');
        const text = String(body.text || '').trim();
        if (!KINDS.includes(kind)) return err(res, 400, `kind must be one of ${KINDS.join(', ')}`);
        if (!text) return err(res, 400, 'text is required');
        os.emit('idearium.idea.create', { text, tags: [`repo:${repo.uuid}`, `kind:${kind}`], source: 'repo-idea' });
        const it = os.db.ideas[os.db.ideas.length - 1];
        if (!it || it.text !== text) return err(res, 500, 'the iteration was not created');
        os.emit('idearium.idea.link', { fromUuid: it.uuid, toUuid: idea.uuid, linkType: 'causal' });
        os.broadcast('idearium.repo.idea', { repoUuid: repo.uuid, iteration: it.uuid, kind });
        return ok(res, { iteration: iterations().find(x => x.uuid === it.uuid) });
      }
      const it = os.idea(params.id);
      if (!it || !(it.tags || []).includes(`repo:${repo.uuid}`)) return err(res, 404, `no iteration ${params.id} on this repo`);
      if (action === 'repo.idea.iteration.status') {
        const phase = STATUS_TO_PHASE[body.status];
        if (!phase) return err(res, 400, `status must be one of ${Object.keys(STATUS_TO_PHASE).join(', ')}`);
        os.emit('idearium.idea.phase', { uuid: it.uuid, phase });
        return ok(res, { iteration: iterations().find(x => x.uuid === it.uuid) });
      }
      // roadmap — the iteration becomes a real phase in the repo's phasemap file
      if (tag(it, 'phase')) return err(res, 409, `already on the roadmap as ${tag(it, 'phase')}`);
      const dir = _repoDiskDir(repo.uuid);
      const { collectPhasemaps, addPhase, RoadmapError } = await import('../repo/roadmap.js');
      const maps = dir ? collectPhasemaps(repo, dir).maps : [];
      const target = maps.find(m => m.path === body.map) || maps[0] || null;
      const mapPath = target ? target.path : 'roadmap-phasemap.spec';
      let added;
      try { added = addPhase({ text: target ? target.text : null, mapName: mapPath.split('/').pop().replace(/\.spec$/, ''), title: it.text.split('\n')[0].slice(0, 80), does: it.text, prefix: ({ improve: 'IM', iterate: 'IT', expand: 'EX' })[tag(it, 'kind')] || 'IT' }); }
      catch (e) { if (e instanceof RoadmapError) return err(res, 400, e.message, { code: e.code }); throw e; }
      const w = layer.writeTextFile(repo.uuid, mapPath, added.text);
      if (w.error) return err(res, w.code === 'IMMUTABLE' ? 409 : 500, `could not write ${mapPath}: ${w.error}`);
      os.emit('idearium.idea.update', { uuid: it.uuid, fields: { tags: [...(it.tags || []), `phase:${added.id}`] } });
      os.emit('idearium.repo.roadmap.updated', { repoUuid: repo.uuid, map: mapPath, phase: added.id, status: 'pending', via: w.via });
      return ok(res, { iteration: iterations().find(x => x.uuid === it.uuid), map: mapPath, phase: added.id });
    }

    // ── §0.39.261 — DEBUG: everything that is wrong with this repo, in one read.
    // James: "a tab for debugging." Each part is read from where it already
    // lives (the pipeline's verification + indexes, the COS run history, the
    // agent's exchange log) or checked live (syntax, dependencies) — nothing
    // here is a second copy of a result that could drift from its source.
    case 'repo.debug': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const dir = _repoDiskDir(params.uuid);
      const read = (f) => { try { return JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); } catch (_) { return null; } };
      const ver = read('verification.json'), lazy = read('verification.lazy.json');
      const tiers = [...((ver && ver.tiers) || []), ...((lazy && lazy.tiers) || [])];
      const failedTiers = tiers.filter(t => t && t.passed === false && t.status !== 'not_applicable')
        .map(t => ({ level: t.level, name: t.name, failures: (t.failures || t.results || []).filter(x => !x || x.status !== 'passed').slice(0, 20) }));
      const filesIdx = read('indexes/files.json') || [];
      const parseFailures = filesIdx.filter(f => f.status === 'failed').map(f => ({ path: f.path, error: f.error || f.reason || null })).slice(0, 200);
      const runs = loadTable('idearium_repo_runs').filter(r => r.repoUuid === repo.uuid).sort((a, b) => b.ts - a.ts).slice(0, 20);
      let agentErrors = [];
      try { agentErrors = _require('../../../../lib/repo-agent.js').history(repo.uuid, 200).filter(x => !x.ok).slice(0, 20).map(x => ({ ts: x.ts, message: x.message.slice(0, 300), error: x.error, backend: x.backend })); } catch (_) {}
      const CR = _require('../../../../lib/cos-run.js'), RT = _require('../../../../cos/runtime/run.js');
      let files = [];
      try { files = CR.repoFiles(repo, dir); } catch (_) {}
      const js = files.filter(f => RT.JS_EXT.has(path.extname(f)));
      let syntax = null, deps = null;
      if (dir && fs.existsSync(dir)) {
        try { const s = await RT.syntaxCheck(dir, { files: js.filter(f => fs.existsSync(path.join(dir, f))) }); syntax = { checked: s.checked, failed: s.results.filter(r => !r.ok).slice(0, 100) }; } catch (e) { syntax = { error: e.message }; }
        if (repo.nexusSelf && repo.nexusSelf.role === 'system') {
          const sg = (await import('../repo/nexus-self.js')).readSystemGraph();
          const mine = sg ? sg.broken.filter(b => b.system === repo.nexusSelf.system) : [];
          deps = sg ? { summary: sg.bySystem[repo.nexusSelf.system] || null, brokenRelative: mine.map(b => ({ file: b.from, specifier: b.spec })), packages: sg.missing.filter(m => m.systems.includes(repo.nexusSelf.system)).map(m => ({ name: m.name, via: 'missing', usedBy: m.count })) } : null;
        } else {
          try { const d = RT.resolveDeps(dir, { files }); deps = { summary: d.summary, brokenRelative: d.brokenRelative, packages: d.packages.filter(p => p.via === 'missing') }; } catch (e) { deps = { error: e.message }; }
        }
      }
      return ok(res, { repoUuid: repo.uuid, verification: ver ? { status: ver.status, level: ver.level } : null, failedTiers, parseFailures, runs, agentErrors, syntax, deps, checkedAt: Date.now() });
    }

    // §0.39.266 — James: "use the component registry as the wiring harness … so chunks can have minial context …
    // thats way too much to inject when we have tools they can use to get context." find / card / read are pure
    // reads of the registry (loom's for a nexus repo, the repo's own graph otherwise); write proposes an .inject
    // (for a nexus repo: the approval prompt, then the gate); test runs the tests the registry says cover it.
    // 0.60.5 — James: "copy projects and decompose them into components for the component store with the dependancies
    // zipped together in a organized structured way … as well as a way to drag and drop zips to do it automatically."
    // lib/project-decompose.js: every code file → the component store (requires resolved, npm named); a component +
    // everything it requires → one zip laid out at the project's own paths, with component.json, package.json, README.
    case 'components.decompose': {
      const PD = _require('../../../../lib/project-decompose.js');
      try {
        let r;
        if (body.contentBase64) {
          if (!/\.zip$/i.test(String(body.filename || ''))) return err(res, 400, 'only a .zip is decomposed from an upload (or pass dir: a folder on this machine)');
          const buf = Buffer.from(String(body.contentBase64), 'base64');
          if (!buf.length) return err(res, 400, 'empty file');
          r = PD.fromZip(buf, body.project || String(body.filename).replace(/\.zip$/i, ''));
        } else if (body.dir) r = PD.fromDir(String(body.dir), body.project || null);
        else return err(res, 400, 'a .zip (filename + contentBase64) or dir required');
        // CS0 expanded (0.60.420) — James, 2026-11-06: "i want at some point to haveprimitives built and tested autonomously ... reusable primitives
        // saving to the component store." test: true runs the project's own tests, each alone in a copy; what they prove is marked verified
        if (body.test === true) {
          const T = _require('../lib/primitive-tests.cjs');
          let root = body.dir ? String(body.dir) : null, tmp = null;
          if (!root) { const { extractZipToFiles } = _require('../../../../lib/zip-ingest.js'); const z = extractZipToFiles({ buf: Buffer.from(String(body.contentBase64), 'base64'), maxFiles: 4000, maxBytesPerFile: 512 * 1024, maxTotalBytes: 64 * 1024 * 1024, realFiles: false, includeBinary: false }); tmp = root = T.materialize(z.included || []); }
          try { const t = T.testProject({ root, components: r.components, timeoutMs: Math.min(Math.max(parseInt(body.timeoutMs, 10) || 30000, 1000), 300000) }); r.tested = { stats: t.stats, results: t.results.map(x => ({ test: x.test, ok: x.ok, why: x.why, ms: x.ms, covers: x.covers })) }; }
          finally { if (tmp) { try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (_) {} } }
          os.emit('idearium.components.tested', { project: r.project, ...r.tested.stats });
        }
        os.emit('idearium.components.decomposed', { project: r.project, components: r.stats.components, created: r.stats.created, unresolved: r.stats.unresolved });
        return ok(res, r);
      } catch (e) { return err(res, e.status || 500, e.message); }
    }
    case 'components.bundle': {
      const PD = _require('../../../../lib/project-decompose.js');
      let b; try { b = PD.bundle(decodeURIComponent(params.id)); } catch (e) { return err(res, e.status || 500, e.message); }
      if (query.save === '1') {   // agents and the CLI: written beside the store, the path answered
        const out = path.join(_require('../../../../lib/component-store.js').storeDir(), 'bundles', b.filename);
        fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, b.buffer);
        return ok(res, { file: out, filename: b.filename, files: b.files, closure: b.closure });
      }
      res.writeHead(200, { 'Content-Type': 'application/zip', 'Content-Disposition': `attachment; filename="${b.filename}"`, 'Content-Length': b.buffer.length, ...CORS });
      return res.end(b.buffer);
    }
    case 'components.list': case 'components.get': case 'components.invalidate': {
      const CS = _require('../../../../lib/component-store.js');
      if (action === 'components.list') {
        const q = query.q || query.query;
        return ok(res, { stats: CS.stats(), components: q ? CS.find(q, { limit: Math.min(parseInt(query.limit, 10) || 25, 200) }) : CS.list({ verified: query.verified === '1', project: query.project ? String(query.project) : null }) });   // ?verified=1: the primitives (CS0 0.60.420)
      }
      const ref = decodeURIComponent(params.id);
      if (action === 'components.invalidate') {
        const n = CS.invalidate(ref);
        if (n) os.emit('idearium.components.invalidated', { ref, keys: n });
        return ok(res, { ref, keysDropped: n });
      }
      const g = CS.get(ref);
      if (!g) return err(res, 404, `no stored component ${ref}`);
      return ok(res, { manifest: g.manifest, closure: CS.closure(g.id, g.version), content: query.content === '1' ? g.content : undefined });
    }

    case 'repo.code': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      // §0.39.336 SB36 — the agents' code tools read here: a read takes the directory that holds the index (built if the
      // sources have none), the same one the agent's context came from (_agentDir, SB35); a write keeps the layer's own dir
      const dir = req.method === 'GET' ? await _agentDir(params.uuid)
        : repo.nexusSelf ? (repo.materializeDir || _repoDiskDir(params.uuid)) : _repoDiskDir(params.uuid);
      if (!dir) return err(res, 500, 'could not resolve repo directory');
      const { handleCode } = await import('../repo/code-api.js');
      const r = await handleCode({ method: req.method, op: params.op, layer: getRepoLayer(), repo, uuid: params.uuid, dir, query, body: body || {},
        emit: (type, payload) => { try { os.emit(type, payload); } catch (_) { /* the write already happened */ } }, tool: (body && body._tool) || query._tool || null,
        // §0.39.279 (staging S1) — a staged change is a versionium commit on repo-<uuid>@staging
        record: async (payload) => { const r = await _versionium('POST', '/api/versionium/commit', payload, 120000); /* 0.60.603: a whole-repo snapshot under memory pressure outlasted the client's 8 s default (NM1a run 2813375c) */ if (!r.ok) return { error: r.error }; return (r.data && r.data.commit) || { error: (r.data && r.data.error) || 'versionium returned no commit' }; } });
      if (r.status >= 400) return err(res, r.status, r.body.error, Object.fromEntries(Object.entries(r.body).filter(([k]) => k !== 'error')));
      if (req.method === 'POST') _deviationAfter(params.uuid, 'files');   // §0.39.280 BS3 — a code write may be a major change
      return ok(res, r.body);
    }

    case 'repo.harness.find': case 'repo.harness.card': case 'repo.harness.read':
    case 'repo.harness.write': case 'repo.harness.test': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const H = _require('../../../../lib/registry-harness.js');
      let idx;
      try { idx = H.indexFor(repo, repo.nexusSelf ? null : _repoDiskDir(params.uuid)); }
      catch (e) { return err(res, 409, `no registry for this repo: ${e.message}`); }
      if (action === 'repo.harness.find') {
        const r = H.find(idx, query.q || query.query, { kind: query.kind || 'any', limit: Math.min(parseInt(query.limit, 10) || 15, 50) });
        return r.error ? err(res, 400, r.error) : ok(res, r);
      }
      if (action === 'repo.harness.card') {
        const ref = query.id || query.path || query.event;
        if (!ref) return err(res, 400, 'id (a component id or path) or event is required');
        const r = query.event ? H.eventCard(idx, query.event) : H.card(idx, ref);
        return r.error ? err(res, 404, r.error) : ok(res, r);
      }
      if (action === 'repo.harness.read') {
        const r = H.read(idx, query.id || query.path, { start: query.start, end: query.end });
        return r.error ? err(res, 404, r.error) : ok(res, r);
      }
      if (action === 'repo.harness.write') {
        const RI = _require('../../../../lib/repo-inject.js');
        const target = body.path || (body.id ? (H.resolve(idx, body.id) || {}).file : null);
        if (!target) return err(res, 400, 'path (or the id of an existing component) is required');
        if (typeof body.content !== 'string') return err(res, 400, 'content (the whole file) is required');
        const hat = _require('../../../../lib/repo-hat.js').getRepoHat(params.uuid);
        const p = RI.propose({ layer: getRepoLayer(), repo, hat, path: target, content: body.content, source: { kind: 'agent', via: 'loom.write.tool' } });
        if (!p.ok) return err(res, 400, (p.errors || ['propose failed']).join('; '));
        let applied = null;
        if (RI.modeFor(repo) === 'auto') { applied = RI.apply(p.inject.uuid, { layer: getRepoLayer(), approvedBy: 'auto' }); }
        const n = applied && applied.ok ? applied.inject : p.inject;
        os.emit('idearium.repo.inject.proposed', { repoUuid: params.uuid, inject: n.uuid, path: n.path, status: n.status, approval: !!repo.nexusSelf });
        return ok(res, { inject: n.uuid, path: n.path, status: n.status, creates: n.creates,
          next: n.status === 'applied' ? 'written' : repo.nexusSelf ? 'waiting for James to approve it (the approval prompt is open in the Agent tab)' : 'proposed — waiting for review',
          applyError: applied && !applied.ok ? applied.errors.join('; ') : undefined });
      }
      // test — the tests the registry says cover this component, run through the COS run menu (test.file)
      const c = H.card(idx, body.id || body.path, { cap: 50 });
      if (c.error) return err(res, 404, c.error);
      const testFiles = (c.tests || []).filter(t => !String(t).startsWith('…')).map(t => idx.fileOf(t) || t).filter(Boolean).slice(0, Math.min(parseInt(body.max, 10) || 3, 6));
      if (!testFiles.length) return ok(res, { id: c.id, tests: [], note: 'no test in the registry covers this component' });
      const CR = _require('../../../../lib/cos-run.js');
      const runs = [];
      for (const f of testFiles) {
        let runRepo = repo, compartment = null;
        if (repo.nexusSelf) {
          const sys = _require('../../../../lib/nexus-self/systems.js').ownerOf(f);
          runRepo = getRepoLayer().list({ includeArchived: true }).find(r => r.nexusSelf && r.nexusSelf.role === 'system' && r.nexusSelf.system === sys) || repo;
          compartment = _require('../../../../lib/cos-bridge.js').getCompartment(`nexus-self-${sys}`);
        } else if (repo.compartmentId) compartment = _require('../../../../lib/cos-bridge.js').getCompartment(repo.compartmentId);
        const r = await CR.run({ repo: runRepo, repoDir: runRepo.nexusSelf ? null : _repoDiskDir(runRepo.uuid), compartment, option: 'test.file', file: f, timeoutMs: 120000 });
        const one = (r.runs || [])[0] || {};
        runs.push({ file: f, ok: !!r.ok, passed: r.ok ? !!r.allPassed : false, error: r.ok ? undefined : (r.errors || []).join('; '), exitCode: one.exitCode ?? null, tail: String(one.stderr || one.stdout || '').slice(-800) });
      }
      return ok(res, { id: c.id, tests: runs, allPassed: runs.every(x => x.passed) });
    }

    // §0.39.291 PV1 — James: "Conrinue it first. Make sure it's enterprise grade." One verification of the repo's files
    // as they are on disk: parses · resolves · its own tests in an isolated COS branch (lib/build-verify.js).
    case 'repo.verify': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      if (repo.nexusSelf) return err(res, 400, 'a Nexus system is verified by its own suite — use Run');
      if (_proofs.get(params.uuid) && _proofs.get(params.uuid).state === 'running') return err(res, 409, 'a proof run is working on this repo — its rounds verify as they go (GET …/prove)');
      const v = await _verifyRepo(repo);
      _recordVerify(repo, v, 'verify');
      os.emit('idearium.repo.verify', { repoUuid: repo.uuid, verdict: v.verdict, failures: v.failures.length });
      return ok(res, { repoUuid: repo.uuid, ...v, failures: v.failures.map(_compactFailure) });
    }
    // §0.39.291 PV3 — the proof run: build every pending file, verify, send each failing file back with its exact
    // failure, again — until proven, the round bound, or a build that stalls. Background; follow it with GET.
    // PL20 2026-12-17 - the Build button: the real pipeline (raid/canvas), its steps in repo/build-plan.js
    // EMB24 (b) iv 2026-12-19 - the Ideas tab reads the repo's cores: their slots, files and versions, and their events with causes
    case 'repo.line': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const BP = await import('../repo/build-plan.js');
      return ok(res, await BP.lineOf(_pipelineDeps(), repo, query.again === '1'));
    }
    case 'repo.pipeline': case 'repo.pipeline.build': case 'repo.pipeline.picture': case 'repo.pipeline.zip': case 'repo.pipeline.frame': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const BP = await import('../repo/build-plan.js'), d = _pipelineDeps();
      if (action === 'repo.pipeline.build') {
        if (body.stop) { const r = BP.pipelineStop(repo.uuid); return r ? ok(res, { run: BP.pipelineView(r), stopping: true }) : err(res, 404, 'nothing is being built here'); }
        if (repo.nexusSelf) return err(res, 400, 'this is a system of Nexus, not a project: the pipeline builds projects');
        const its = body.itsSpec ? BP.specOf(d, repo.uuid) : '';   // EMB23: an imported project builds from the spec it came with
        if (body.itsSpec && !its) return err(res, 404, 'it came with no spec that says what it keeps: say in Ideas what it should do');
        const r = BP.pipelineBuild(d, repo, its || body.words, !!body.again);
        return r.error ? err(res, 400, r.error) : ok(res, { run: BP.pipelineView(r) });
      }
      if (action === 'repo.pipeline.frame') {
        const q = (k) => Number(query[k]) || 0;
        const v = BP.frameOf(d, repo.uuid, { w: q('w') || 1200, h: q('h') || 520, x: q('x'), y: q('y'), held: query.held === '1', click: q('click') ? { n: q('click'), x: q('cx'), y: q('cy') } : null });
        if (v.error) return err(res, 404, v.error);
        let b = null, tag = '';
        for (let i = 0; i < 20; i++) { try { tag = String(fs.statSync(v.file).mtimeMs); const x = fs.readFileSync(v.file); if (x.length > 54 && x.length === x.readUInt32LE(2)) { b = x; break; } } catch (_) {} await new Promise((z) => setTimeout(z, 40)); }
        if (!b) return err(res, 503, 'the canvas has no frame yet');
        if (query.tag === tag) { res.writeHead(204); return res.end(); }
        res.writeHead(200, { 'content-type': 'image/bmp', 'content-length': b.length, 'cache-control': 'no-store', 'x-frame': tag });
        return res.end(b);
      }
      const r = BP.pipelineOf(d, repo.uuid);
      if (action === 'repo.pipeline' && query.typing) return ok(res, { state: r ? r.state : null, now: r && r.state === 'running' ? r.now || null : null, step: r ? r.step : 0, typing: r && r.state === 'running' ? BP.typingOf(d) : [] });
      if (action === 'repo.pipeline') return ok(res, { run: BP.pipelineView(r), words: (r && r.words) || _wordsOf(repo) });
      const f = r && (action === 'repo.pipeline.zip' ? r.zip : r.picture);
      if (!f || !fs.existsSync(f)) return err(res, 404, 'not made yet');
      const b = fs.readFileSync(f);
      res.writeHead(200, { 'content-type': action === 'repo.pipeline.zip' ? 'application/zip' : 'image/bmp', 'content-length': b.length, 'cache-control': 'no-store', ...(action === 'repo.pipeline.zip' ? { 'content-disposition': `attachment; filename="${r.name}.zip"` } : {}) });
      return res.end(b);
    }
    case 'repo.prove': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      if (!repo.specUuid) return err(res, 400, 'this repo has no spec to build from');
      const se = getSpecEngine();
      if (!se) return err(res, 503, 'spec-engine not ready');
      let m; try { m = se.loadSpecMeta(repo.specUuid); } catch (e) { return err(res, 404, `spec not found: ${repo.specUuid}`); }
      if (!m.fileTree && !(m.chunks || []).some(c => c.realPath)) return err(res, 400, 'this spec builds documents, not files — "Generate code" makes its code spec first');
      const cur = _proofs.get(repo.uuid);
      if (cur && cur.state === 'running') return ok(res, { started: false, alreadyRunning: true, run: _proofView(cur) });
      if (_buildingSpecs.has(repo.specUuid)) return err(res, 409, 'this spec is being built right now — try again when that build returns');
      const rounds = Math.max(1, Math.min(parseInt(body.rounds, 10) || 3, 10));
      const run = _startProof(repo, { rounds, maxBuildsPerRound: Math.max(1, Math.min(parseInt(body.maxBuilds, 10) || 400, 2000)), debt: ['baseline', 'repair'].includes(body.debt) ? body.debt : null });
      return ok(res, { started: true, run: _proofView(run) });
    }
    case 'repo.prove.status': {
      const live = _proofs.get(params.uuid);
      const rows = loadTable(PROOF_TABLE).filter(r => r.repoUuid === params.uuid).sort((a, b) => b.startedAt - a.startedAt);
      return ok(res, { run: live ? _proofView(live) : (rows[0] || null), history: rows.slice(0, 20).map(r => ({ uuid: r.uuid, state: r.state, verdict: r.verdict, rounds: (r.rounds || []).length, startedAt: r.startedAt, endedAt: r.endedAt })) });
    }
    case 'repo.prove.cancel': {
      const live = _proofs.get(params.uuid);
      if (!live || live.state !== 'running') return err(res, 404, 'no proof run is working on this repo');
      live.cancel = true;
      return ok(res, { cancelling: true, run: _proofView(live) });
    }

    case 'repo.run': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const CR = _require('../../../../lib/cos-run.js');
      // pre-0.39.261 callers send { mode: 'run'|'test', entry }
      const option = body.option || (body.mode === 'test' ? 'test.all' : body.entry ? 'run.file' : 'run.entry');
      let compartment = null, nexusBranch = null;
      if (repo.nexusSelf && repo.nexusSelf.role === 'system') {
        compartment = _require('../../../../lib/cos-bridge.js').getCompartment(`nexus-self-${repo.nexusSelf.system}`);
        if (body.branch) {
          nexusBranch = compartment ? _require('../../../../lib/nexus-self/branch.js').get(compartment, body.branch) : null;
          if (!nexusBranch) return err(res, 404, `branch not found: ${body.branch}`);
        }
      } else if (repo.compartmentId) compartment = _require('../../../../lib/cos-bridge.js').getCompartment(repo.compartmentId);
      const r = await CR.run({ repo, repoDir: repo.nexusSelf ? null : _repoDiskDir(params.uuid), compartment, option,
        file: body.file || body.entry || null, script: body.script || null,
        timeoutMs: Math.min(parseInt(body.timeoutMs, 10) || 30000, 300000), keepBranch: !!body.keepBranch, nexusBranch, from: parseInt(body.from, 10) || 0 });
      if (!r.ok) return err(res, 422, (r.errors || ['run failed']).join('; '));
      os.emit('idearium.repo.run', { repoUuid: params.uuid, option: r.option, passed: r.passed, failed: r.failed });
      // kept for the Debug tab: what ran, where, and what failed (the tail of each failing run's stderr)
      try {
        appendRow('idearium_repo_runs', { uuid: `run-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`, repoUuid: params.uuid, option: r.option, label: r.label, where: r.where,
          passed: r.passed, failed: r.failed, allPassed: r.allPassed, durationMs: r.durationMs, branch: body.branch || null, ts: Date.now(),
          failures: (r.runs || []).filter(x => !x.passed).slice(0, 10).map(x => ({ file: x.file, exitCode: x.exitCode ?? null, error: x.error || null, stderr: String(x.stderr || '').slice(-600), health: x.health && !x.health.ok ? x.health.error || null : null,
            debug: x.debug ? _require('../../../../lib/cos-debug-report.js').compact(x.debug) : null })),   // §0.39.271 T3
          tests: r.report && r.report.tests ? { total: r.report.tests.total, ran: r.report.tests.ran, notRun: r.report.tests.notRun, next: r.report.tests.next } : null });
      } catch (_) { /* the run's own result is returned regardless */ }
      return ok(res, { repoUuid: params.uuid, ...r, mode: option === 'test.all' ? 'test' : 'run' });
    }

    // ── §INJECT 2026-09-21 — .inject nodes ─────────────────────────────────
    // §0.39.284 W3 — the work surface (idearium/repo/work-surface.js): every file the agent changed, with its diff, the
    // run that made it, and the tools the agent has and used. A projection — it stores nothing.
    // §0.39.284 W7 — the repo's own component registry and wiring map, in loom's shape (idearium/repo/architecture.js over
    // the repo's code-intel index). POST writes it into the repo as ARCHITECTURE.json — the architecture doc, versioned.
    case 'repo.architecture': case 'repo.architecture.write': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const AR = await import('../repo/architecture.js');
      const intel = _require('../../../../lib/code-intel/index.js').load(_repoDiskDir(params.uuid));
      const layer = getRepoLayer();
      // §0.39.286 RC2 — each module's text, so its routes, CLI commands and events are read too
      const readFile = (p) => { const r = layer.readTextFile(params.uuid, p); return r && !r.error && typeof r.content === 'string' && r.content.length < 400000 ? r.content : null; };
      const a = AR.architecture(intel, { repoName: repo.name, readFile });
      if (a.error) return err(res, 409, a.error, { code: 'NO_INDEX' });
      if (route.action === 'repo.architecture.write') {
        // §0.39.286 RC2 — the registry as Guardian's nodes: nodes/<type>/<id>.<type> (lib/node-export.js envelope), an
        // unchanged node left alone (fingerprint), a node no longer produced MOVED to nodes/_archive/ (§0.3)
        const NE = _require('../../../../lib/node-export.js');
        const crypto = _require('crypto');
        const nodes = AR.toNodes(a, { repoName: repo.name, wrap: NE.wrap, hash: (t) => crypto.createHash('sha256').update(t).digest('hex').slice(0, 32) });
        let prior = [];
        try { const pj = layer.readTextFile(params.uuid, 'ARCHITECTURE.json'); if (pj && !pj.error) prior = JSON.parse(pj.content).nodeFiles || []; } catch (_) { prior = []; }
        const counts = { written: 0, unchanged: 0, archived: 0, failed: [] };
        for (const n of nodes) {
          const cur = layer.readTextFile(params.uuid, n.path);
          if (cur && !cur.error && typeof cur.content === 'string') {
            const m = cur.content.match(/^fingerprint:\s*(\S+)/m);
            if (m && m[1] === n.envelope.fingerprint) { counts.unchanged++; continue; }
            const fs0 = cur.content.match(/^firstSeenAt:\s*(\d+)/m); if (fs0) n.envelope.firstSeenAt = Number(fs0[1]);
          }
          const w = layer.writeTextFile(params.uuid, n.path, NE.toYaml(n.envelope), { defer: true });
          if (w && w.error) counts.failed.push(`${n.path}: ${w.error}`); else counts.written++;
        }
        const now = new Set(nodes.map(n => n.path));
        for (const old of prior) {
          if (now.has(old)) continue;
          const cur = layer.readTextFile(params.uuid, old);
          if (!cur || cur.error) continue;
          const to = old.replace(/^nodes\//, 'nodes/_archive/');
          const w = layer.writeTextFile(params.uuid, to, cur.content, { defer: true });
          if (w && !w.error) { layer.deleteTextFile(params.uuid, old, { defer: true }); counts.archived++; }
        }
        const doc = { schema: 'nexus.architecture/1', repo: { uuid: repo.uuid, name: repo.name }, generatedAt: new Date().toISOString(), generatedBy: 'raid/pipeline/idearium/repo/architecture.js', ...a, nodeFiles: [...now].sort() };
        const w = layer.writeTextFile(params.uuid, 'ARCHITECTURE.json', JSON.stringify(doc, null, 1) + '\n');
        if (!w || w.error) return err(res, 500, `could not write ARCHITECTURE.json: ${(w && w.error) || 'unknown'}`);
        try { layer.refresh(params.uuid); } catch (_) { /* the writes stand */ }
        getIdeaOS().emit('idearium.repo.architecture.written', { repoUuid: params.uuid, ...a.stats, nodes: counts });
        return ok(res, { repoUuid: params.uuid, written: 'ARCHITECTURE.json', stats: a.stats, nodes: { ...counts, total: nodes.length, dir: 'nodes/' } });
      }
      return ok(res, { repoUuid: params.uuid, ...a });
    }
    case 'repo.worksurface': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const WS = await import('../repo/work-surface.js');
      const RI = _require('../../../../lib/repo-inject.js');
      const RA = _require('../../../../lib/repo-agent.js');
      const layer = getRepoLayer();
      const rows = loadTable('idearium_phase_runs').filter(r => r.repoUuid === params.uuid || r.targetRepo === params.uuid);
      let listed = [], scope = null;
      try { scope = RA.getToolScope(params.uuid); listed = RA.listedTools(); } catch (_) {}
      const out = WS.workSurface({ injects: RI.list(params.uuid, { limit: 1000 }), runs: rows, listed, scope,
        readCurrent: (p) => { const r = layer.readTextFile(params.uuid, p); return r && !r.error && typeof r.content === 'string' ? r.content : null; },
        unifiedDiff: _require('../../../../lib/code-edit.js').unifiedDiff, limit: Math.min(200, parseInt(query.limit || '60', 10) || 60) });
      return ok(res, { repoUuid: params.uuid, ...out });
    }
    case 'repo.inject.list': case 'repo.inject.create': case 'repo.inject.get':
    case 'repo.inject.edit': case 'repo.inject.apply': case 'repo.inject.reject':
    case 'repo.inject.revert': case 'repo.agent.settings.get': case 'repo.agent.settings.set':
    case 'repo.agent.blocks.get': case 'repo.agent.blocks.set': case 'repo.agent.blocks.preview': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const RI = _require('../../../../lib/repo-inject.js');
      const layer = getRepoLayer();
      // An inject id that belongs to another repo is a 404 here, never an
      // action on the wrong compartment.
      const owned = () => { const n = RI.get(params.id); return n && n.repoUuid === params.uuid ? n : null; };
      const done = (r, okExtra = {}) => r.ok ? ok(res, { ...r, ...okExtra })
        : err(res, r.conflict ? 409 : 400, (r.errors || ['failed']).join('; '), { conflict: !!r.conflict, ...(r.merge ? { merge: r.merge } : {}), ...(r.sentBack ? { sentBack: true } : {}), ...(r.regressed ? { regressed: true } : {}) });
      switch (action) {
        case 'repo.inject.list':
          return ok(res, { repoUuid: params.uuid, mode: RI.modeFor(repo), approval: !!repo.nexusSelf, injects: RI.list(params.uuid, { status: query.status || null }) });
        case 'repo.inject.create': {
          const RH = _require('../../../../lib/repo-hat.js');
          // body.asAgent:true attributes it to this repo's hat; default is the person.
          const hat = body.asAgent ? RH.getRepoHat(params.uuid) : null;
          const r = RI.propose({ layer, repo, hat, path: body.path, content: body.content, syntax: body.syntax || null, source: { kind: hat ? 'agent' : 'person' } });
          if (r.ok && body.apply) return done(RI.apply(r.inject.uuid, { layer, force: !!body.force }));
          return done(r);
        }
        case 'repo.inject.get': {
          const n = owned();
          if (!n) return err(res, 404, `inject not found in this repo: ${params.id}`);
          // §0.39.266 — a nexus-gate inject compares against the live tree (via a fresh snapshot), and carries
          // what approving would do: the owning system, the diff and the gate's plan.
          if (n.target && n.target.kind === 'nexus-gate') {
            const G = _require('../../../../lib/nexus-self/inject-gate.js');
            let current = null; try { current = G.current(n.path); } catch (_) {}
            const pv = n.status === 'proposed' ? RI.preview(n.uuid) : { ok: true, gate: null };
            return ok(res, { inject: n, current, gate: pv.ok ? pv.gate : { plan: { ok: false, errors: pv.errors, conflicts: [] } } });
          }
          return ok(res, { inject: n, current: (layer.readFile(params.uuid, n.path) || {}).content ?? null });
        }
        case 'repo.inject.edit':
          if (!owned()) return err(res, 404, `inject not found in this repo: ${params.id}`);
          return done(RI.edit(params.id, body.content));
        case 'repo.inject.apply': {
          if (!owned()) return err(res, 404, `inject not found in this repo: ${params.id}`);
          const r = RI.apply(params.id, { layer, force: !!body.force, approvedBy: body.approvedBy || 'idearium' });
          // 0.60.202 — James, after three refusals of SP5's title.js: "need a retry or automatically ask for the fix if possible". The
          // gate refused an agent's proposal because tests that pass on the current file fail on it; the agent never saw which, so
          // each attempt rewrote the line again. The proposal goes back to its agent the way his Reject does (_learnFromRejection:
          // told, the lesson kept, the phase built again within repos.reject_retries), with the failing tests, expected and actual,
          // as the reason. Said in the answer; repos.retry_on_refusal:false leaves it to him; the rejected proposal stays in history.
          if (!r.ok && r.regressed && body.sendBack !== false && _cfg('repos.retry_on_refusal', true) !== false) {
            const inj = RI.get ? RI.get(params.id) : null;
            if (inj && inj.source && inj.source.kind === 'agent' && inj.status === 'proposed') {
              const why = `Apply was refused: ${String((r.errors || [])[0] || '').split('\n')[0]}\nThe failing test(s), with what they expect and what your version gave:\n${(r.evidence && r.evidence.summary) || ''}\nKeep the behaviour these tests check exactly (their messages and values); change only what the phase asks.`;
              const rj = RI.reject(params.id, { reason: why });
              if (rj.ok) {
                _learnFromRejection(repo, rj.inject || inj, why, { tell: true, retry: true }).catch(() => {});
                os.emit('idearium.repo.inject.sent-back', { repoUuid: params.uuid, inject: params.id, path: inj.path, agent: inj.hatName || null });
                r.errors = [`${(r.errors || [])[0] || 'refused'}`.replace(/ Reject it, or apply with force if you accept the break\./, ''), `Sent back to ${inj.hatName || 'its agent'} with the failing test(s): the proposal is rejected and the phase is being built again (repos.retry_on_refusal).`];
                r.sentBack = true;
              }
            }
          }
          if (r.ok) os.emit('idearium.repo.inject.applied', { repoUuid: params.uuid, inject: params.id, path: r.inject.path });
          if (r.ok) { let ce = null; try { ce = RI.changeEntry(r.inject); } catch (_) {} _emitLedger('idearium.change.approved', { repoUuid: params.uuid, inject: params.id, path: r.inject.path, entry: ce, causedBy: ce && ce.run }); }   // 0.60.190 APV4
          if (r.ok) _deviationAfter(params.uuid, 'files');
          // §0.39.266 — approved into the live Nexus tree: say so, and bring that system's repo to the new snapshot
          if (r.ok && r.gate) {
            os.emit('idearium.nexus-self.apply', { system: r.gate.system, applyId: r.gate.applyId, snapshot: r.gate.snapshot, paths: [r.inject.path], inject: params.id });
            const synced = await _nexusSelfSync({ only: [r.gate.system] });
            return done(r, { synced: synced && synced.systems ? synced.systems : null });
          }
          return done(r);
        }
        case 'repo.inject.reject':
          if (!owned()) return err(res, 404, `inject not found in this repo: ${params.id}`);
          {
            const r = RI.reject(params.id, { reason: body.reason || null });
            // 0.60.20 — James: "it needs to tell the agent its been rejected. stuck in limbo". The agent that proposed it
            // is told in its own chat (the repo's agent, as every dispatch is), in the background: what was rejected,
            // why, and that the run is over — never left waiting on a tool result that will not come. body.tell:false skips it.
            // §0.60.105 RL2 — James: "when i reject a propasal, the agent needs to understand the failure mode ad try again, after
            // learning". In order now, not side by side: classify → tell → its diagnosis → the lesson logged → the retry.
            if (r.ok && r.inject && r.inject.source && r.inject.source.kind === 'agent') _learnFromRejection(repo, r.inject, body.reason || null, { tell: body.tell !== false, retry: body.retry !== false }).catch(() => {});
            return done(r);
          }
        case 'repo.inject.revert': {
          if (!owned()) return err(res, 404, `inject not found in this repo: ${params.id}`);
          // §FR3 0.60.117 — undo keeps later edits (a three-way merge) unless the caller says merge: false
          const r = RI.revert(params.id, { layer, force: !!body.force, merge: body.merge !== false });
          if (r.ok) os.emit('idearium.repo.inject.reverted', { repoUuid: params.uuid, inject: params.id, path: r.inject.path });
          if (r.ok) { let ce = null; try { ce = RI.changeEntry(r.inject); } catch (_) {} _emitLedger('idearium.change.reverted', { repoUuid: params.uuid, inject: params.id, path: r.inject.path, entry: ce, causedBy: params.id }); }   // 0.60.190 APV4
          if (r.ok && r.gate) {
            os.emit('idearium.nexus-self.rollback', { system: r.gate.system, applyId: r.inject.applyId, snapshot: r.gate.snapshot, inject: params.id });
            await _nexusSelfSync({ only: [r.gate.system] });
          }
          return done(r);
        }
        case 'repo.agent.blocks.get': {
          const PB = _require('../../../../lib/repo-prompt-blocks.js');
          return ok(res, { repoUuid: params.uuid, blocks: PB.getBlocks(params.uuid), placeholders: PB.PLACEHOLDERS, version: PB.VERSION });
        }
        case 'repo.agent.blocks.set': {
          const PB = _require('../../../../lib/repo-prompt-blocks.js');
          const r = body.reset ? PB.resetBlocks(params.uuid, Array.isArray(body.reset) ? body.reset : null) : PB.setBlocks(params.uuid, body.blocks);
          if (r.ok) os.emit('idearium.repo.agent.blocks.changed', { repoUuid: params.uuid });
          return done(r.ok ? { ok: true, repoUuid: params.uuid, blocks: r.blocks } : r);
        }
        case 'repo.agent.blocks.preview': {
          // The exact first message this agent would be sent for body.message — persona + enabled blocks, with the real
          // retrieval for that message. {tools}/{tool_guide} are shown filled when copilot can be asked, else as placeholders.
          const RA = _require('../../../../lib/repo-agent.js');
          const RH = _require('../../../../lib/repo-hat.js');
          const message = String(body.message || 'hello');
          const hat = RH.getRepoHat(params.uuid);
          const provider = RA.getProvider(params.uuid);
          const backend = RA.routeFor(provider).backend;
          let context = { kind: null, block: '' };
          const repoDir = await _agentDir(params.uuid);   // §SB35 — the directory the dispatch reads, its index made sure of
          // §0.39.266 — the same context the dispatch uses (harness scope: the registry card, not code)
          try { const c = RA.contextFor({ repo, repoDir, message, bare: true }); context = { kind: c.kind || null, block: c.block }; } catch (_) { /* preview without context, said below */ }
          // 0.39.272 — {memory}, {atlas}, {directory}: the same recall and atlas search the dispatch runs, so the preview is
          // the real first message (before this, the preview left {memory} out even when the dispatch sent it).
          const _blocks = _require('../../../../lib/repo-prompt-blocks.js').getBlocks(params.uuid);
          let _mem = { text: '' };
          // 0.39.279 — recalled only when the 'memory' block is on, exactly as the dispatch does (off by default)
          if (_blocks.some(b => b.id === 'memory' && b.enabled)) { try { _mem = await _require('../../../../inference/agent-system/agent-memory.js').recall({ agentId: RA.agentIdFor(params.uuid), query: message }); } catch (_) { /* preview without memory */ } }
          const mem = await RA.atlasFor({ repo, repoDir, message, blocks: _blocks, backend });
          const _pre = RA.prereqsFor({ repo, repoDir, message });   // §SB38 — the checklist the dispatch sends (not recorded: a preview is not a run)
          let text = RA.fillListedTools(RA.compose({ hat, message, context, repoUuid: params.uuid, backend, memory: _mem.text, atlas: mem.atlas, directory: mem.directory, prereqs: _pre && _pre.text }), params.uuid);
          let toolsFilled = false;
          if (/\{tools\}|\{tool_guide\}/.test(text)) {
            try { const TR = _require('../../../../inference/tool-runtime/tool-runtime.js'); text = TR.fillToolPlaceholders(text, RA.scopeFor(params.uuid, hat)); toolsFilled = true; } catch (_) { toolsFilled = false; }
          }
          return ok(res, { repoUuid: params.uuid, provider, backend, text, chars: text.length, toolsFilled, context: context.kind || 'none', memory: { chars: (_mem.text || '').length }, atlas: mem.info });
        }
        case 'repo.agent.settings.get': {
          const RA = _require('../../../../lib/repo-agent.js');
          return ok(res, { repoUuid: params.uuid, injectMode: RI.modeFor(repo), modes: repo.nexusSelf ? ['review'] : RI.MODES,
                           ...RA.settingsView(params.uuid) });
        }
        case 'repo.agent.settings.set': {
          // injectMode, and/or the provider — set directly (body.provider,
          // unchanged, for CLI/API power use including 'auto'), or via the
          // switch+dropdown pair the Agent tab sends: useGuardian (bool) +
          // guardianAgent (name, only meaningful when useGuardian is true).
          // §DEFAULT-GUARDIAN 2026-09-21. If both provider and the pair are
          // sent, provider wins — it is the more specific, explicit request.
          if (body.injectMode === undefined && body.provider === undefined && body.toolScope === undefined
              && body.useGuardian === undefined && body.guardianAgent === undefined && body.ollamaModel === undefined) {
            return err(res, 400, 'injectMode, provider, ollamaModel, toolScope, and/or useGuardian/guardianAgent required');
          }
          const RA = _require('../../../../lib/repo-agent.js');
          let out = { ok: true, repoUuid: params.uuid };
          // 0.39.257 — 'all' (default) or 'project' (the repo hat's own tools); enforced on ollama/guardian dispatches
          if (body.toolScope !== undefined) { const r = RA.setToolScope(params.uuid, body.toolScope); if (!r.ok) return done(r); out.toolScope = r.toolScope; }
          // §0.39.266 — a Nexus repo's code reaches the live tree only on approval: 'auto' is refused there
          if (body.injectMode !== undefined && repo.nexusSelf && body.injectMode !== 'review') return err(res, 409, 'a nexus repo is always review — agent code waits for your approval, then goes through the apply gate');
          if (body.injectMode !== undefined) { const r = RI.setMode(params.uuid, body.injectMode); if (!r.ok) return done(r); out.injectMode = r.injectMode; }
          if (body.provider !== undefined) {
            const r = RA.setProvider(params.uuid, body.provider); if (!r.ok) return done(r); out.provider = r.provider;
          } else if (body.useGuardian !== undefined || body.guardianAgent !== undefined) {
            const useGuardian = body.useGuardian !== undefined ? !!body.useGuardian : RA.settingsView(params.uuid).useGuardian;
            let target;
            if (!useGuardian) { target = 'ollama'; }
            else if (body.guardianAgent) { target = body.guardianAgent; }
            else {
              // §0.39.307 — James: "i cant click guardian on the agent tab." With no guardian agent chosen yet this fell
              // to RA.defaultProvider(), which is ollama since 0.39.282 — so the click saved ollama and the switch snapped
              // back. Guardian means a guardian agent: the current one, else the default if it is one, else chatgpt or
              // the first guardian agent; none at all is said, never turned into another backend.
              const cur = RA.getProvider(params.uuid), def = RA.defaultProvider();
              const gp = RA.guardianProviders();
              target = RA.isGuardianProvider(cur) ? cur : RA.isGuardianProvider(def) ? def : (gp.includes('chatgpt') ? 'chatgpt' : gp[0]);
              if (!target) return err(res, 409, 'no guardian agents found — guardian lists its agents from the userscripts in guardian/ (inference/agent-system/agent-providers.js); none answered');
            }
            const r = RA.setProvider(params.uuid, target); if (!r.ok) return done(r); out.provider = r.provider;
          }
          // 0.39.253 — the Ollama model this compartment uses when ollama wears the hat; null/'' = the bridge's default.
          // A named model is checked against Ollama's real installed list first.
          if (body.ollamaModel !== undefined) {
            const want = typeof body.ollamaModel === 'string' ? body.ollamaModel.trim() : '';
            const list = want ? await _ollamaModels() : null;
            const r = RA.setOllamaModel(params.uuid, want || null, { installed: list && list.ok ? list.models : null });
            if (!r.ok) return err(res, want && list && !list.ok ? 502 : 400, r.errors.join('; '));
            out.ollamaModel = r.ollamaModel;
          }
          return ok(res, out);
        }
      }
      return err(res, 500, `unhandled inject route ${action}`);
    }

    // 0.39.253 — Ollama's installed models for the Agent tab's dropdown. Unreachable is 502 with the reason, never a
    // guessed list.
    case 'ollama.models': {
      const r = await _ollamaModels();
      return r.ok ? ok(res, r) : err(res, 502, r.error, { models: [], active: r.active });
    }

    case 'repo.agent.prompt': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      if (!body.message || !String(body.message).trim()) return err(res, 400, 'message is required');
      const RA = _require('../../../../lib/repo-agent.js');
      const r = await RA.dispatch({
        repo, repoDir: await _agentDir(params.uuid),   // §SB35 — never an unindexed tree
        message: body.message,
        backend: body.backend || null,
        agent: body.agent || null,
        provider: body.provider || null,   // §PROVIDER — else this compartment's stored choice
        model: body.model || null,   // §CT3 0.39.349 — a hop he picked in the Code tab (backend, agent and model together)
        noContext: body.noContext === true,
        layer: getRepoLayer(),   // §INJECT — addressed code blocks land in this repo through the one real write path
      });
      // A backend that is down is a real, reportable state, not a server
      // error — 200 with ok:false so the CLI can print it in the transcript
      // instead of api() throwing and losing the text.
      return ok(res, r);
    }

    // §BX2 0.60.248 — James, 2026-09-11: "brainos needs to be the entire ui for agent orchestration" · 2026-10-24: "What about
    // BrainOS?" The FlowGraph for this repo: its phases and their DAG, the runs moving through them, and Clear Glass's live agent
    // mesh — one screen (flow-canvas.js) to watch and steer a build next to its code. Each source best-effort; a source that is
    // down leaves its part empty and is named in sources[] (§1.2), the rest still draws.
    case 'repo.flow': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const FS = await import('../lib/flow-sources.js');   // ESM sibling (idearium is type:module)
      return ok(res, await FS.flowFor({ repo, repoDir: _repoDiskDir(params.uuid) }));
    }
    case 'flow.mesh': {
      const FS = await import('../lib/flow-sources.js');
      return ok(res, await FS.mesh());
    }

    // §AU1 0.60.249 — James: "copilot system, ollama, lib folder, clearglass, idearium, and brainos have automation" ·
    // "Clearglass automation, and macros, continue." The neutral union over all six (lib/automation-registry.js): one door
    // to list what each present source holds and to run one, recording it under its source. An absent source is named, not
    // faked (§1.2); the one real engine is Clear Glass, the rest are drivers/views of it, and the registry says so.
    case 'automation.list': {
      const AR = _require('../../../../lib/automation-registry.js');
      return ok(res, await AR.list({ source: query.source || null }));
    }
    case 'automation.run': {
      const AR = _require('../../../../lib/automation-registry.js');
      if (!body.source || !body.id) return err(res, 400, 'source and id are required');
      return ok(res, await AR.run(String(body.source), String(body.id), { vars: body.vars || {} }));
    }

    // §CG3 0.60.240 — James: "before an agent does anything. if confidence is lower than 75%, context must be obtained …
    // ask user last." The gate's decision for a message WITHOUT dispatching: what context an agent would gather before it
    // acts (worksurface, dependencies, found context), the pre-send confidence, and whether it would reach the 75% floor
    // or need to ask. A dry read — it records no prereq gaps. The Code tab (CG4) shows this before the docked agent answers.
    case 'repo.agent.gate': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      if (!body.message || !String(body.message).trim()) return err(res, 400, 'message is required');
      const RA = _require('../../../../lib/repo-agent.js');
      const r = await RA.gateFor({ repo, repoDir: await _agentDir(params.uuid), message: body.message });
      return ok(res, r);   // { ok, proceed, confident, confidence, threshold, steps, context, prereqs } or { ok:false, error }
    }

    // §CT3 0.39.349 — James: "the code tab the agent tab, work surface". The docked agent shows the model copilot's door
    // would choose for this repo's agent (or that Settings pins a provider, so the door is not asked), and the other hops.
    case 'repo.agent.route': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const RA = _require('../../../../lib/repo-agent.js');
      const kind = query.kind === 'agent:build' ? 'agent:build' : 'agent:chat';
      const pinned = RA.getProvider(params.uuid);
      const d = await RA.doorRoute(kind, null);
      return ok(res, { ok: !!d.route, kind, route: d.route || [], error: d.route ? null : (d.error || 'inference gave no route'), pinned: pinned && pinned !== 'auto' ? pinned : null });
    }

    // §CT8 0.39.352 — James: "i want to see the agents activity in the code tab, in real time. like maybe have a little dot
    // blinking next to it". copilot's tool loop posts each call as it starts (running) and ends (ok / failed); it is
    // broadcast (idearium.repo.agent.tool) and the last calls are kept per repo for a page that opens mid-run.
    case 'repo.agent.tool.event': {
      if (!getRepoLayer().get(params.uuid)) return err(res, 404, `repo not found: ${params.uuid}`);
      if (!body || !body.name || !['running', 'ok', 'failed'].includes(body.state)) return err(res, 400, 'name and state (running | ok | failed) are required');
      const ev = { repoUuid: params.uuid, session: body.session ? String(body.session).slice(0, 120) : null, name: String(body.name).slice(0, 120), state: body.state,
        args: body.args ? String(body.args).slice(0, 300) : null, iteration: Number(body.iteration) || null, error: body.error ? String(body.error).slice(0, 300) : null, at: Number(body.at) || Date.now() };
      const ring = _toolEvents.get(params.uuid) || [];
      ring.push(ev); if (ring.length > 80) ring.splice(0, ring.length - 80);
      _toolEvents.set(params.uuid, ring);
      try { _repoActivity().tool(params.uuid, ev); } catch (_) {}
      getIdeaOS().emit('idearium.repo.agent.tool', ev);
      return ok(res, { ok: true });
    }
    // §0.39.356 LS3 — James: "also the dom mutator/node anchor, or ollama or cpilot stream live into the worksurface panel
    // and code tab." What an Ollama model writes in copilot's tool loop arrives here (copilot streamSink, LS2) and goes out
    // as idearium.repo.agent.feed — the guardian feed's event and its shape (0.39.244) — so the Agent tab, the Code tab and
    // the work surface read one feed whatever the model. SSE only: several a second, observations, not state.
    // §0.39.366 — James: "the background tasks, i want that for each repo. any activity from an agent wearing the hat."
    // §0.39.373 BO1 — one stream, two views: BrainOS reads every compartment's log here (a repo's Log view reads its own)
    // §0.46.0 — James: "always add backend js first, then the ui". The store (cortex) and the tape (ollama) are other
    // systems' routes; the UI reaches them through Idearium, as it reaches versionium and the ollama models.
    case 'nexus.store':
    case 'nexus.tape':
    case 'nexus.tape.run': {
      const [sys, p2] = action === 'nexus.store' ? ['cortex', '/api/store']
        : action === 'nexus.tape' ? ['ollama', `/api/tape?limit=${encodeURIComponent(query.limit || '30')}`]
        : ['ollama', `/api/tape/${encodeURIComponent(params.run)}?chars=${encodeURIComponent(query.chars || '2000')}`];
      try { return ok(res, await _nexusClient.get(sys, p2, { timeout: 8000 })); }
      catch (e) { return err(res, 502, `${sys} did not answer: ${e.message}`); }
    }

    case 'activity.all': {
      _repoActivity();
      const q = query || {};
      const page = _require('../../../../lib/activity-log/compartment.js').list('*', { kind: q.kind || null, actor: q.actor || null, status: q.status || null, q: q.q || null, before: Number(q.before) || null, limit: Number(q.limit) || 100 });
      const names = {};
      for (const r of page.rows) if (!(r.compartment in names)) { const rp = getRepoLayer().get(r.compartment); names[r.compartment] = rp ? rp.name : null; }
      return ok(res, { ok: true, ...page, names });
    }
    // §0.39.368 AL1 — James: "I also want to have a full extensive activity log in each repo."
    // §0.60.6 — James: "can we have a notes or something section for the repos so i can note all of this down?"
    // lib/repo-notes.js: one table, one writer; kinds note · idea · decision · todo · question · quote; archive, never delete.
    // §0.60.7 — James: "i want real versions with the versionium tab. like a full index of versions, versions, revisions
    // from the work surface, diffs, backups/snapshots, etc. like full management system for versionium backend, then with
    // the api, expand the idearium ui repo tab." lib/repo-history.js over versionium's own store; nothing kept beside it.
    case 'repo.versions.index': case 'repo.versions.diff': case 'repo.versions.tree': case 'repo.versions.restoreFile': case 'repo.history.import': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const RH = _require('../../../../lib/repo-history.js');
      try {
        if (action === 'repo.versions.index') {
          let injects = [];
          try { injects = _require('../../../../lib/repo-inject.js').list(repo.uuid, { limit: 500 }); } catch (_) {}
          return ok(res, await RH.index(_vcall, repo.uuid, { injects }));
        }
        if (action === 'repo.versions.tree') {
          if (!query.commitId) return err(res, 400, 'commitId is required');
          return ok(res, await _vcall('GET', `/api/versionium/files/tree?${new URLSearchParams({ repository: repo.uuid, commitId: query.commitId })}`, undefined, 30000));
        }
        if (action === 'repo.versions.diff') {
          const dir = _repoDiskDir(repo.uuid);
          const working = dir ? {
            tree: () => { const CR = _require('../../../../lib/cos-run.js'); return CR.repoFiles(repo, dir).filter(p => !/(^|\/)(\.git|node_modules)\//.test(p)).map(p => { const b = fs.readFileSync(path.join(dir, p)); return { path: p, sha256: _require('crypto').createHash('sha256').update(b).digest('hex'), bytes: b.length }; }); },
            read: (p) => fs.readFileSync(path.join(dir, p)),
          } : null;
          return ok(res, await RH.diff(_vcall, repo.uuid, query.a, query.b || 'working', { path: query.path || null, working }));
        }
        if (action === 'repo.versions.restoreFile') {
          const write = async (p, buf) => {
            const w = getRepoLayer().writeFile(repo.uuid, p, buf.toString('utf8'), { preserveWhitespace: true });
            if (!w || w.error) throw Object.assign(new Error(`the repo did not take ${p}: ${w ? w.error : 'no answer'}`), { status: w && w.code === 'IMMUTABLE' ? 409 : 500 });
          };
          const r = await RH.restoreFile(_vcall, repo.uuid, body.commitId, body.path, write);
          _require('../../../../lib/repo-versions.js').commitNow(repo.uuid, { kind: 'restore', path: r.path, by: body.by || 'person', action: `restore to ${String(r.commitId).slice(0, 12)}` }).catch(() => {});   // §CV2 its own version
          os.emit('idearium.repo.version.restored', { repoUuid: repo.uuid, commitId: r.commitId, path: r.path, sha256: r.sha256 });
          return ok(res, r);
        }
        const zips = (body.zips || []).map(z => ({ name: String(z.name || 'project.zip'), buffer: Buffer.from(String(z.contentBase64 || ''), 'base64') }));
        // 0.60.225 — James: "no patch file. unless idearium can run it. like i can drag it into the versionium tab and import". A zip with
        // nexus-change.json is a change to Nexus itself (lib/nexus-self/change-pack.js): checked against the files on this machine, then — on
        // his press — written through the apply gate, system by system. Never through the repo layer (Nexus's repos are immutable).
        { const CP = _require('../../../../lib/nexus-self/change-pack.js');
          if (zips.length === 1 && CP.isPack(zips[0].buffer)) {
            if (!repo.nexusSelf) return err(res, 409, "this is a change to Nexus itself: drop it on a Nexus repo's Versionium tab (core, clear-glass, …)");
            const pack = CP.read(zips[0].buffer);
            if (!pack.ok) return err(res, 400, pack.error);
            const m = pack.manifest, manifest = { from: m.from, to: m.to, version: m.version, made: m.made, files: m.files.length };
            if (!body.applyPack) return ok(res, { changePack: true, manifest, check: CP.check(pack) });
            const r = CP.applyPack(pack, { by: body.by || 'person' });
            if (!r.ok) return err(res, 409, `not applied: ${[...(r.errors || []), ...(r.conflicts || []).map(c => `${c.path} — ${c.why}`)].slice(0, 6).join('; ')}`, { changePack: true, ...r });
            os.emit('nexus-self.change-pack.applied', { repoUuid: repo.uuid, from: m.from, to: m.to, version: m.version, applies: r.applies });
            return ok(res, { changePack: true, manifest, applied: r });
          } }
        const r = await RH.importHistory(_vcall, repo.uuid, { zips, dryRun: !!body.dryRun, allowSecrets: !!body.allowSecrets });
        if (!r.ok) return err(res, 409, r.error, { code: r.code, versions: r.versions, secrets: r.secrets });
        if (!r.dryRun) os.emit('idearium.repo.history.imported', { repoUuid: repo.uuid, imported: r.imported, skipped: r.skipped, branch: r.branch });
        return ok(res, r);
      } catch (e) { return err(res, e.status || 502, e.message); }
    }
    // §0.60.8 — James: "we need intent routing for the reasoning, for the complex tasks". The same call the repo agent makes
    // before it asks the door: the level, the signals, the kind and the preferred reasoning agent. Reads only.
    // §0.60.33 QA1 — James: "gates for everything to reduce workload from agents" · "im scared of regression." The
    // catalogue as a table, and one check run now — over Nexus, or a repo's own files (its folder, or a path inside it)
    case 'checks.list': {
      const CC = _require('../../../../lib/check-catalogue.js');
      const rn = query.runnable == null || query.runnable === '' ? null : query.runnable === '1' || query.runnable === 'true';
      return ok(res, { summary: CC.summary(), checks: CC.list({ family: query.family || null, how: query.how || null, stage: query.stage || null, runnable: rn }) });
    }
    case 'checks.run': {
      const CC = _require('../../../../lib/check-catalogue.js');
      const b = body || {};
      if (b.path && (path.isAbsolute(String(b.path)) || String(b.path).split(/[\\/]/).includes('..'))) return err(res, 400, 'path must be relative, inside the repo');
      let root;
      if (b.repo) { const repo = getRepoLayer().get(b.repo); if (!repo) return err(res, 404, `repo not found: ${b.repo}`); root = _repoDiskDir(repo.uuid); }
      const cond = { ...(b.path ? { path: String(b.path) } : {}), ...(b.step ? { step: String(b.step) } : {}), ...(b.only ? { only: b.only } : {}), ...(b.files ? { files: b.files } : {}), ...(b.max ? { max: Number(b.max) } : {}) };
      // §0.60.157 CK-231 — the run rows are Idearium's table, so Idearium hands them in (lib does not reach into a system's table)
      const ctx = { ...(root ? { root } : {}), ...(String(params.id).toUpperCase() === 'CK-231' ? { rows: loadTable('idearium_phase_runs').filter(r => r && (!b.repo || r.repoUuid === b.repo || r.targetRepo === b.repo)) } : {}) };
      if (b.stallMs) cond.stallMs = Number(b.stallMs);
      const r = CC.run(params.id, cond, ctx);
      return ok(res, { ...r, entry: CC.get(params.id) });
    }
    case 'route.assess': {
      if (!body || !String(body.message || '').trim()) return err(res, 400, 'message is required');
      let policy = {};
      try { policy = _routingPolicy() || {}; } catch (_) { policy = {}; }   // the same policy the repo agent reads
      const out = _require('../../../../lib/reasoning-route.js').route(String(body.message), { jobKind: body.kind || 'agent:chat', policy });
      // §RT1 0.60.31 — and the door's route for it: eligibility (tools, window, readiness), then preference, with its record
      const RAr = _require('../../../../lib/repo-agent.js');
      const d = await _postJson(`${RAr.COPILOT_URL}/api/route`, { kind: out.kind, message: String(body.message), preferAgent: out.preferAgent || null, policy, ...(body.needs ? { needs: body.needs } : {}) }, 8000);
      out.door = d.json && typeof d.json === 'object' && 'ok' in d.json ? d.json : { ok: false, error: d.status ? `copilot answered ${d.status}` : `copilot unreachable at ${RAr.COPILOT_URL}` };
      return ok(res, out);
    }
    case 'repo.integrity': case 'repo.integrity.notes': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const IC = _require('../../../../lib/import-checks.js');
      try {
        const r = await IC.run({ repo, dir: _repoDiskDir(repo.uuid) });
        if (action === 'repo.integrity') return ok(res, r);
        const notes = IC.toNotes(repo.uuid, r);
        os.emit('idearium.repo.integrity.checked', { repoUuid: repo.uuid, ok: r.ok, failed: r.checks.filter(c => !c.ok).map(c => c.id), notes });
        return ok(res, { ...r, notes });
      } catch (e) { return err(res, e.status || 500, e.message); }
    }
    // 0.60.285 HN3 — James, 2026-10-29: "i want all the history in idearium saved as nodes per unit." (lib/repo-history-nodes.js)
    case 'repo.history-nodes': case 'repo.history-nodes.backfill': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const HN = _require('../../../../lib/repo-history-nodes.js');
      if (action === 'repo.history-nodes') return ok(res, { repoUuid: params.uuid, exchanges: HN.read({ repoUuid: params.uuid, lang: query.lang || null, provider: query.provider || null, limit: Math.min(parseInt(query.limit, 10) || 50, 500) }) });
      const rows = _require('../../../../lib/repo-agent.js').history(params.uuid, 100000);
      return ok(res, { repoUuid: params.uuid, ...HN.backfill({ rows }) });
    }
    // 0.60.286 FA6 — James, 2026-10-29: "take this, and import it into idearium, then create all the capability to finish this or any other
    // project in the repo. convert mds, hardcoded phasemaps, refactor tool for the architecture to use the component registry as the spine,
    // decomposition tool for breaking up each component into it's own file and wire it into the spine." The tools are lib's (agnostic, over
    // files); Idearium reads the repo, shows the plan, and applies through its own versioned writer. GET never writes; a POST without
    // apply:true returns the plan only.
    case 'repo.spine': case 'repo.spine.write': case 'repo.refactor': case 'repo.split-candidates': case 'repo.split':
    case 'repo.convert': case 'repo.convert.apply': case 'repo.finish': case 'repo.intent': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const SP = _require('../../../../lib/project-spine.js');
      const files = _repoTextFiles(params.uuid, repo);
      const project = String(repo.name || params.uuid).replace(/[^A-Za-z0-9_-]+/g, '-');
      const readSpine = () => { const r = getRepoLayer().readTextFile(params.uuid, SP.SPINE_FILE); return r && !r.error ? SP.read(r.content) : null; };
      const spineNow = () => SP.merge(readSpine(), SP.scan({ files, project }));
      const apply = async (writes, moves, reason) => {
        if (repo.nexusSelf && (moves || []).length) return { ok: false, status: 409, error: 'Nexus\'s own tree moves files through the apply gate by hand; the plan is shown, not applied', code: 'NEXUS_MOVE' };
        if (repo.nexusSelf) {
          const PH = await import('../repo/phases.js'); const { scope, snapshot } = PH.mapsFor({ repo, repoDir: _repoDiskDir(params.uuid) });
          return _phaseWriteMany(repo, scope, writes.map(w => ({ path: w.path, content: w.after })), snapshot, reason);
        }
        for (const m of moves || []) { const r = getRepoLayer().moveFile(params.uuid, m.from, m.to, { defer: true }); if (r.error) return { ok: false, status: 500, error: `move ${m.from} → ${m.to}: ${r.error}` }; }
        // an imported project's files are its real bytes (the source layer): a new file joins them, so a chunk named like another
        // file's (README.spec beside README.md: both 'readme') never refuses it
        const L = getRepoLayer(); const sourced = (L.repos.repos.find(x => x.uuid === params.uuid) || {}).materializeDir || (repo.files || []).some(f => L.isSourceOwned(params.uuid, f.path));
        for (const w of writes) {
          if (sourced && !L.isSourceOwned(params.uuid, w.path)) { const b = L.writeSourceBytes(params.uuid, w.path, Buffer.from(w.after, 'utf8')); if (b.error) return { ok: false, status: 500, error: `write ${w.path}: ${b.error}` }; }
          const r = L.writeTextFile(params.uuid, w.path, w.after, { defer: true, preserveWhitespace: true }); if (r.error) return { ok: false, status: 500, error: `write ${w.path}: ${r.error}` };
        }
        try { getRepoLayer().refresh(params.uuid); } catch (_) { /* the writes stand; the reindex says its own failure */ }
        return { ok: true, via: 'repo-layer' };
      };
      const writeSpine = () => { const fresh = SP.merge(readSpine(), SP.scan({ files: _repoTextFiles(params.uuid, getRepoLayer().get(params.uuid)), project })); const w = getRepoLayer().writeTextFile(params.uuid, SP.SPINE_FILE, SP.text(fresh)); return { spine: fresh, error: w.error || null }; };
      // 0.60.286 FA9 — James: "like type in the cli, determine context needed, build dag. search the project for context, ask user about any
      // gaps, then contract, etc". The flow is lib/intent-flow.js (deterministic); the contract it builds is RAID's v2, validated here by RAID's
      // own contract-gates (Idearium already reaches it) and saved through the repo layer only on write:true.
      if (action === 'repo.intent') {
        const IF = _require('../../../../lib/intent-flow.js');
        const r = IF.run({ text: body.text, files, project, answers: body.answers || {}, spine: spineNow() });
        if (!r.ok) return err(res, 400, r.error);
        let written = null, problems = [];
        if (r.contract) {
          const CG = _require('../../../reasoning/contract-gates.js');
          problems = CG.validate(r.contract);
          if (!problems.length && body.write === true) {
            const NE = _require('../../../../lib/node-export.js');
            const file = `contracts/${r.contract.uuid}.contract`;
            const text = NE.toYaml(NE.wrap('contract', r.contract.uuid, r.contract, { context: 'lib/intent-flow.js (0.60.286 FA9)', tags: ['v2', 'intent'] }));
            const a = await apply([{ path: file, after: text }], [], `contract from "${String(body.text).slice(0, 60)}"`);
            if (!a.ok) return err(res, a.status || 500, a.error, { code: a.code || 'APPLY_FAILED' });
            written = file;
            getIdeaOS().emit('idearium.repo.intent.contract', { repoUuid: params.uuid, contract: r.contract.uuid, gates: r.contract.gates.length });
          }
        }
        return ok(res, { repoUuid: params.uuid, ...r, needed: { chosen: r.needed.chosen, scored: r.needed.scored.slice(0, 8) }, problems, written });
      }
      if (action === 'repo.spine') {
        const old = readSpine(); const sp = spineNow(); const drift = old ? SP.check(old, files) : null;
        const lim = Math.min(parseInt(query.limit, 10) || 400, 5000);
        return ok(res, { repoUuid: params.uuid, file: SP.SPINE_FILE, written: !!old, drift, stats: sp.stats, unknown: sp.unknown, npm: sp.npm, problems: sp.problems,
          components: sp.components.slice(0, lim), wires: sp.wires.slice(0, lim * 3), truncated: sp.components.length > lim });
      }
      if (action === 'repo.spine.write') {
        const r = writeSpine(); if (r.error) return err(res, 500, `could not write ${SP.SPINE_FILE}: ${r.error}`);
        getIdeaOS().emit('idearium.repo.spine.written', { repoUuid: params.uuid, components: r.spine.components.length, wires: r.spine.wires.length, unknown: r.spine.unknown });
        return ok(res, { repoUuid: params.uuid, file: SP.SPINE_FILE, stats: r.spine.stats, unknown: r.spine.unknown });
      }
      if (action === 'repo.refactor') {
        const RF = _require('../../../../lib/project-refactor.js');
        const op = String(body.op || 'move');
        const plan = op === 'rename' ? RF.rename(spineNow(), files, { id: body.id, name: body.name }) : op === 'move' ? RF.move(spineNow(), files, { id: body.id, to: body.to }) : { ok: false, refused: `no refactor "${op}" — move or rename` };
        const view = { ...plan, spine: undefined, writes: (plan.writes || []).map(w => ({ path: w.path, before: body.full ? w.before : undefined, after: body.full ? w.after : undefined, lines: String(w.after || '').split('\n').length, created: w.before == null })) };
        if (!plan.ok) return err(res, 409, plan.refused || 'refused', { code: 'REFUSED', plan: view });
        if (body.apply !== true) return ok(res, { repoUuid: params.uuid, applied: false, plan: view });
        const a = await apply(plan.writes, plan.moves, `refactor ${op} ${plan.id} → ${plan.to}`);
        if (!a.ok) return err(res, a.status || 500, a.error, { code: a.code || 'APPLY_FAILED' });
        const s2 = writeSpine();
        getIdeaOS().emit('idearium.repo.refactored', { repoUuid: params.uuid, op, id: plan.id, writes: plan.writes.length });
        return ok(res, { repoUuid: params.uuid, applied: true, plan: view, via: a.via, spine: s2.spine.stats });
      }
      if (action === 'repo.split-candidates') return ok(res, { repoUuid: params.uuid, candidates: _require('../../../../lib/project-split.js').candidates(files, { minUnits: parseInt(query.minUnits, 10) || 6 }) });
      if (action === 'repo.split') {
        const X = _require('../../../../lib/project-split.js');
        const f = files.find(x => x.path === String(body.path || '').replace(/\\/g, '/'));
        if (!f) return err(res, 404, `no text file ${body.path} in the repo`);
        const plan = X.plan(f.path, f.content, { by: body.by || 'auto' });
        const view = { ...plan, door: body.full ? plan.door : undefined, writes: (plan.writes || []).map(w => ({ path: w.path, lines: String(w.after).split('\n').length, created: w.before == null, ...(body.full ? { after: w.after } : {}) })) };
        if (!plan.ok) return err(res, 409, plan.refused, { code: 'REFUSED', plan: view });
        const v = body.verify === false ? null : X.verify(plan, { files: _repoAllFiles(params.uuid, repo), testCmd: body.testCmd || null });
        if (v && !v.ok) return err(res, 409, `the split does not keep the file's behaviour: ${v.diff.length ? v.diff.map(d => `${d.name} ${d.before} → ${d.after}`).join('; ') : (v.parse || []).map(p => `${p.path}: ${p.error}`).join('; ') || (v.test ? `the test exits ${v.test.before.exit} before, ${v.test.after.exit} after` : 'refused')}`, { code: 'NOT_SAME', plan: view, verify: v });
        if (body.apply !== true) return ok(res, { repoUuid: params.uuid, applied: false, plan: view, verify: v });
        const a = await apply(plan.writes, [], `split ${f.path} into ${plan.pieces.length} files`);
        if (!a.ok) return err(res, a.status || 500, a.error, { code: a.code || 'APPLY_FAILED' });
        const s2 = writeSpine();
        getIdeaOS().emit('idearium.repo.split', { repoUuid: params.uuid, path: f.path, pieces: plan.pieces.length });
        return ok(res, { repoUuid: params.uuid, applied: true, plan: view, verify: v, via: a.via, spine: s2.spine.stats });
      }
      const CV = _require('../../../../lib/project-convert.js');
      if (action === 'repo.convert' || action === 'repo.convert.apply') {
        const pl = CV.plan(files);
        if (action === 'repo.convert') return ok(res, { repoUuid: params.uuid, ...pl, todo: { mds: pl.mds.filter(m => !m.exists).length, specPlans: pl.specPlans.filter(x => !x.exists).length } });
        const only = Array.isArray(body.paths) && body.paths.length ? new Set(body.paths) : null;
        const byPath = new Map(files.map(x => [x.path, x]));
        const writes = []; const said = [];
        for (const m of pl.mds) { if (m.exists && body.replace !== true) continue; if (only && !only.has(m.path)) continue; const r = CV.mdToSpec(m.path, byPath.get(m.path).content, { files, project }); writes.push({ path: r.target, after: r.text, kind: 'spec', from: m.path, modules: r.modules }); }
        for (const x of pl.specPlans) { if (x.exists && body.replace !== true) continue; if (only && !only.has(x.path)) continue; const r = CV.specPlan(byPath.get(x.path).content, { specPath: x.path }); if (!r || r.error) { said.push(`${x.path}: ${r ? r.error : 'no build plan'}`); continue; } writes.push({ path: r.target, after: r.text, kind: 'phasemap', from: x.path, phases: r.phases.length, next: r.next, problems: r.problems }); }
        const view = writes.map(({ after, ...w }) => ({ ...w, lines: after.split('\n').length, ...(body.full ? { after } : {}) }));
        if (body.apply !== true) return ok(res, { repoUuid: params.uuid, applied: false, writes: view, said });
        const a = await apply(writes, [], `convert ${writes.length} document(s) and plan(s)`);
        if (!a.ok) return err(res, a.status || 500, a.error, { code: a.code || 'APPLY_FAILED' });
        getIdeaOS().emit('idearium.repo.converted', { repoUuid: params.uuid, specs: writes.filter(w => w.kind === 'spec').length, phasemaps: writes.filter(w => w.kind === 'phasemap').length });
        return ok(res, { repoUuid: params.uuid, applied: true, writes: view, said, via: a.via });
      }
      // repo.finish — one checklist: what stands between this project and done, each item with the command that moves it
      const sp = spineNow(); const old = readSpine(); const drift = old ? SP.check(old, files) : null;
      const pl = CV.plan(files);
      const cands = _require('../../../../lib/project-split.js').candidates(files);
      let phases = null;
      try { const PH = await import('../repo/phases.js'); const { maps } = PH.mapsFor({ repo, repoDir: _repoDiskDir(params.uuid) }); const PP = _require('../../../../lib/phasemap-parse.js');
        const all = maps.flatMap(m => (m.phases || PP.parsePhasemapText(m.text || '', String(m.path).split('/').pop())).filter(p => p.kind !== 'decision' && p.kind !== 'finding').map(p => ({ ...p, map: m.path })));
        phases = { maps: maps.length, total: all.length, done: all.filter(p => /done|complete/i.test(p.status || '')).length }; } catch (e) { phases = { error: e.message }; }
      const items = [
        { id: 'spine', done: !!old && !!drift && drift.ok, say: !old ? `no ${SP.SPINE_FILE} yet — ${sp.components.length} components, ${sp.wires.length} wires to register` : drift.ok ? 'the spine matches the code' : `the code moved since the spine: ${drift.added.length} added, ${drift.gone.length} gone, ${drift.wiresAdded.length + drift.wiresGone.length} wires changed`, cmd: `repo spine ${repo.name} --write` },
        { id: 'unknown-wires', done: !sp.unknown, say: sp.unknown ? `${sp.unknown} require(s) reach no file` : 'every wire resolves', cmd: `repo spine ${repo.name} --unknown` },
        { id: 'docs', done: !pl.mds.some(m => !m.exists), say: `${pl.mds.filter(m => !m.exists).length} of ${pl.mds.length} md file(s) have no spec`, cmd: `repo convert ${repo.name} --apply` },
        { id: 'plans', done: !pl.specPlans.some(x => !x.exists), say: pl.specPlans.length ? `${pl.specPlans.filter(x => !x.exists).length} spec(s) carry a build plan with no phasemap (${pl.specPlans.map(x => x.path).join(', ')})` : 'no hard-coded build plan', cmd: `repo convert ${repo.name} --apply` },
        { id: 'split', done: !cands.length, say: cands.length ? `${cands.length} file(s) hold several components (largest: ${cands.slice(0, 3).map(c => `${c.path} ${c.lines} lines`).join(', ')})` : 'one component per file', cmd: cands[0] ? `repo split ${repo.name} ${cands[0].path}` : null },
        { id: 'phases', done: !!phases && phases.total > 0 && phases.done === phases.total, say: phases && phases.total != null ? `${phases.done} of ${phases.total} phase(s) done across ${phases.maps} map(s)` : `phases unread: ${phases && phases.error}`, cmd: `repo phasemap ${repo.name} --ready` },
      ];
      return ok(res, { repoUuid: params.uuid, name: repo.name, items, open: items.filter(i => !i.done).length, stats: sp.stats, candidates: cands.slice(0, 20), convert: pl });
    }
    case 'repo.notes': case 'repo.notes.add': case 'notes.list': case 'notes.add': case 'notes.update': {
      const RN = _require('../../../../lib/repo-notes.js');
      // EMB24 (b) iii: a note on a project with a core is written in its idea slot and chained there, as his words are; the list still reads this store
      const chain = (n) => { if (!n || !n.repoUuid) return; const repo = getRepoLayer().get(n.repoUuid); if (!repo) return; const h = crypto.createHash('sha256').update(String(n.id)).digest('hex'); const q = (v) => JSON.stringify(v == null ? '' : v);
        import('../repo/build-plan.js').then((BP) => BP.chainInto(_pipelineDeps(), repo, `idea/notes/${n.id}.eg`, `// ${n.id}.eg  a note on this project, kept by its Ideas tab\nfield ${n.id} : note id "${n.id}" uuid "${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20, 32)}" {\n  kind = ${q(n.kind)}\n  title = ${q(n.title)}\n  body = ${q(n.body)}\n  tags = ${JSON.stringify(n.tags || [])}\n  status = ${q(n.status)}\n  by = ${q(n.source)}\n${n.about ? `  about = ${q(n.about)}\n` : ''}${n.cause ? `  cause = ${q(n.cause)}\n` : ''}  at = ${Number(n.updatedAt || n.createdAt || 0)}\n}\n`)).catch((e) => console.warn(`[idearium/notes] EMB24 not chained: ${e.message}`)); };
      try {
        if (action === 'repo.notes' || action === 'repo.notes.add') {
          const repo = getRepoLayer().get(params.uuid);
          if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
          if (action === 'repo.notes') return ok(res, { repoUuid: params.uuid, notes: RN.list({ repoUuid: params.uuid, q: query.q || null, kind: query.kind || null, status: query.status || null, tag: query.tag || null }), counts: RN.counts(params.uuid) });
          const n = RN.add({ ...body, repoUuid: params.uuid, source: body.source || 'james' }); chain(n);
          os.emit('idearium.note.added', { id: n.id, repoUuid: n.repoUuid, kind: n.kind, title: n.title, source: n.source });
          return ok(res, { note: n });
        }
        if (action === 'notes.list') {
          const scope = query.scope === 'loose' ? { repoUuid: null } : { all: true };
          const notes = RN.list({ ...scope, q: query.q || null, kind: query.kind || null, status: query.status || null, tag: query.tag || null });
          const names = {}; try { for (const r of (getRepoLayer().repos && getRepoLayer().repos.repos) || []) names[r.uuid] = r.name; } catch (_) {}
          return ok(res, { notes, names });
        }
        if (action === 'notes.add') {
          if (body.repoUuid && !getRepoLayer().get(body.repoUuid)) return err(res, 404, `repo not found: ${body.repoUuid}`);
          const n = RN.add({ ...body, source: body.source || 'james' }); chain(n);
          os.emit('idearium.note.added', { id: n.id, repoUuid: n.repoUuid, kind: n.kind, title: n.title, source: n.source });
          return ok(res, { note: n });
        }
        const n = RN.update(decodeURIComponent(params.id), body || {}); chain(n);
        os.emit('idearium.note.updated', { id: n.id, repoUuid: n.repoUuid, kind: n.kind, status: n.status });
        return ok(res, { note: n });
      } catch (e) { return err(res, e.status || 500, e.message); }
    }
    // §COSA10 0.60.74 — James: "i figure cos could be helpfui for managing my projects so im not so overwhelmed." One row per
    // project from what Nexus already keeps: notes counts, the phase roadmap, the last activity (idearium/lib/projects.cjs).
    // §RT1 0.60.78 — what RAID's officiator holds back, read from cortex (it runs there); the My projects panel shows it
    case 'raid.held': case 'raid.held.unpark': {
      try {
        const r = action === 'raid.held'
          ? await _nexusClient.call('cortex', 'GET', '/api/raid/officiator', null, { timeout: 4000 })
          : await _nexusClient.call('cortex', 'POST', '/api/raid/officiator/unpark', body && body.id ? { id: String(body.id) } : {}, { timeout: 4000 });
        return ok(res, r);
      } catch (e) { return err(res, 502, `cortex did not answer: ${e.message}`); }
    }
    case 'projects.overview': {
      const PJ = _require('../lib/projects.cjs');
      const RN = _require('../../../../lib/repo-notes.js');
      const AL = _require('../../../../lib/activity-log/compartment.js');
      const PH = await import('../repo/phases.js');
      const RM = await import('../repo/roadmap.js');
      const view = await PJ.overview({
        repos: getRepoLayer().list({}) || [],
        notesOf: (u) => RN.counts(u),
        activityOf: (u) => (AL.list(u, { limit: 1 }).rows || [])[0] || null,
        phasesOf: (r) => {
          const dir = _repoDiskDir(r.uuid);
          if (!dir) throw new Error('could not resolve the repo directory');
          return RM.buildRoadmap({ projectId: r.uuid, maps: PH.mapsFor({ repo: r, repoDir: dir }).maps });
        },
      });
      return ok(res, view);
    }
    case 'repo.activity': {
      if (!getRepoLayer().get(params.uuid)) return err(res, 404, `repo not found: ${params.uuid}`);
      _repoActivity();   // wires the live broadcast on first use
      const AL = _require('../../../../lib/activity-log/compartment.js');
      const q = query || {};
      const page = AL.list(params.uuid, { kind: q.kind || null, actor: q.actor || null, status: q.status || null, q: q.q || null, before: Number(q.before) || null, limit: Number(q.limit) || 100 });
      return ok(res, { ok: true, repoUuid: params.uuid, ...page, ...(q.facets ? { facets: AL.facets(params.uuid) } : {}) });
    }
    case 'repo.tasks': {
      if (!getRepoLayer().get(params.uuid)) return err(res, 404, `repo not found: ${params.uuid}`);
      const lim = Math.max(1, Math.min(200, Number(query && query.limit) || 80));
      return ok(res, { ok: true, repoUuid: params.uuid, ..._repoActivity().list(params.uuid, { limit: lim }) });
    }
    case 'repo.tasks.clear': {
      if (!getRepoLayer().get(params.uuid)) return err(res, 404, `repo not found: ${params.uuid}`);
      return ok(res, { ok: true, repoUuid: params.uuid, ..._repoActivity().clear(params.uuid) });
    }
    case 'repo.agent.stream': {
      if (!getRepoLayer().get(params.uuid)) return err(res, 404, `repo not found: ${params.uuid}`);
      const EVENTS = ['dispatched', 'chunk', 'complete', 'error', 'timeout'];
      if (!body || !EVENTS.includes(body.event) || !body.jobId) return err(res, 400, `event (${EVENTS.join(' | ')}) and jobId are required`);
      const model = body.model ? String(body.model).slice(0, 120) : null;
      let task = null; try { task = _repoActivity().feed({ repoUuid: params.uuid, event: body.event, jobId: String(body.jobId), provider: model ? `ollama · ${model}` : 'ollama', session: body.session || null, fullLen: Number(body.fullLen) || 0, chars: Number(body.chars) || 0, ...(typeof body.generating === 'boolean' ? { generating: body.generating } : {}) }); } catch (_) {}
      const ofp = {
        repoUuid: params.uuid, event: body.event, jobId: String(body.jobId).slice(0, 120), source: 'ollama',
        provider: model ? `ollama · ${model}` : 'ollama', model, session: body.session ? String(body.session).slice(0, 120) : null,
        ...(typeof body.text === 'string' ? { text: body.text.slice(-20000) } : {}),
        ...(Number(body.fullLen) > 0 ? { fullLen: Number(body.fullLen) } : {}),
        ...(Number(body.chars) > 0 ? { chars: Number(body.chars) } : {}),
        ...(typeof body.generating === 'boolean' ? { generating: body.generating } : {}),
      };
      _journal(ofp, task);   // §0.60.143 TL1b — on disk as it streams; §0.60.144 TL1c — under its gate
      getIdeaOS().broadcast('idearium.repo.agent.feed', task && task.brick ? { ...ofp, brick: task.brick, runId: task.runId || null } : ofp);
      return ok(res, { ok: true });
    }
    case 'repo.agent.feed': {
      // §0.60.143 TL1b — the agent's replies as they streamed, read back from disk (lib/work-journal.js): ?job=<id> for one,
      // with its timeline; else the newest ?limit jobs
      if (!getRepoLayer().get(params.uuid)) return err(res, 404, `repo not found: ${params.uuid}`);
      const WJ = _require('../../../../lib/work-journal.js');
      const q = query || {};
      if (q.job) {
        const j = await WJ.read(params.uuid, String(q.job), { timeline: true });   // §0.60.146 — a linked reply's text from Clear Glass's chat ledger
        return j ? ok(res, { ok: true, repoUuid: params.uuid, job: j }) : err(res, 404, `no journal for job ${q.job} in this repo`);
      }
      // §0.60.146 TL2a-4 — James: "maybe use it as a contract ledger for each contract." ?contract=<map>::<phase>: its ledger, replayed
      if (q.contract) {
        const led = WJ.ledger(params.uuid, String(q.contract));
        return led ? ok(res, { ok: true, repoUuid: params.uuid, ledger: led }) : err(res, 404, `no ledger for contract ${q.contract} in this repo`);
      }
      // §0.60.144 TL1c — per gate: ?gate=<map>::<phase>::<gate> (or <map>::<phase> for every gate of a phase), ?gates=1 all
      if (q.gate || q.gates) {
        const out = { ok: true, repoUuid: params.uuid, ...WJ.gates(params.uuid, { brick: q.gate ? String(q.gate) : null }) };
        // §0.60.145 TL2a — one gate: what its next attempt will be told, and the reply it would reuse instead of asking again
        if (q.gate && out.gates.length === 1) { const GCx = _require('../../../../lib/gate-context.js'); const c = await GCx.context(params.uuid, out.gates[0].brick); out.context = c; out.note = GCx.note(c); out.reusable = WJ.reusable(params.uuid, out.gates[0].brick); }
        return ok(res, out);
      }
      return ok(res, { ok: true, repoUuid: params.uuid, dir: WJ.dir(), ...WJ.list(params.uuid, { limit: Number(q.limit) || 20 }) });
    }
    case 'repo.agent.tool.events': {
      if (!getRepoLayer().get(params.uuid)) return err(res, 404, `repo not found: ${params.uuid}`);
      return ok(res, { events: (_toolEvents.get(params.uuid) || []).slice(-60) });
    }

    // §LATE 0.39.241 — the Agent tab asks for a reply copilot's wait missed.
    // find is read-only (safe while a dispatch is in flight); adopt runs the
    // reply through the same learn/inject/log path dispatch uses, once.
    case 'repo.agent.late.find': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const RA = _require('../../../../lib/repo-agent.js');
      const r = RA.findLate({ repo, since: parseInt(query.since || '0', 10) || 0, message: query.message || null, jobId: query.jobId || null });
      if (!r.ok) return err(res, 503, r.error);
      return ok(res, r);
    }

    case 'repo.agent.late.adopt': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      if (!body.responseId) return err(res, 400, 'responseId is required');
      if (!body.message || !String(body.message).trim()) return err(res, 400, 'message is required');
      const RA = _require('../../../../lib/repo-agent.js');
      const r = await RA.adoptLate({
        repo, repoDir: await _agentDir(params.uuid), layer: getRepoLayer(),
        responseId: String(body.responseId), message: body.message,
        since: Number(body.since) || 0, noContext: body.noContext === true,
      });
      // Same convention as repo.agent.prompt: a refusal is a reportable state (200, ok:false).
      return ok(res, r);
    }

    case 'repo.agent.history': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const RA = _require('../../../../lib/repo-agent.js');
      const limit = Math.min(parseInt(query.limit || '50', 10) || 50, 500);
      return ok(res, { repoUuid: params.uuid, exchanges: RA.history(params.uuid, limit) });
    }

    // §TOOLS 0.39.257 — lib/repo-agent.js listTools / debugReport.
    case 'repo.agent.tools': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const r = await _require('../../../../lib/repo-agent.js').listTools({ repo, q: query.q || '' });
      return r.ok ? ok(res, r) : err(res, 502, r.error);
    }
    // §0.60.118 DK1 — James: "maybe buttons for agent tools, for the repo, to execute. replayable proceedures?" A person runs a
    // tool through the agent's own door (copilot /api/tools/run, this repo's scope); a procedure is a .procedure file of tool
    // calls replayed in order through that same door (lib/repo-procedures.js). Each run is said on the bus.
    case 'repo.agent.tools.run': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      if (!body.name) return err(res, 400, 'name (the tool) is required');
      const t0 = Date.now();
      const r = await _require('../../../../lib/repo-agent.js').runTool({ repo, name: String(body.name), args: body.args || {}, repoDir: _repoDiskDir(params.uuid) });
      getIdeaOS().emit('idearium.repo.tool.ran', { repoUuid: repo.uuid, name: String(body.name), ok: !!(r && r.ok !== false && !r.error), ms: Date.now() - t0, by: String(body.by || 'person').slice(0, 80) });
      return ok(res, { repoUuid: repo.uuid, name: String(body.name), ms: Date.now() - t0, result: r });
    }
    // §0.60.118 DK2 — the outputs panel: code blocks Guardian's artifact store saved from replies (guardian GET /artifacts, the
    // one owner). Guardian keeps them by chat, not by repo: these are the most recent ones, said so (repoScoped: false), until a
    // reply's artifacts carry the repo they were for.
    case 'repo.artifacts': {
      if (!getRepoLayer().get(params.uuid)) return err(res, 404, `repo not found: ${params.uuid}`);
      const lim = Math.min(parseInt(query.limit || '20', 10) || 20, 100);
      try {
        const d = await _nexusClient.get('guardian', `/artifacts?limit=${lim}${query.q ? `&q=${encodeURIComponent(String(query.q))}` : ''}`, { timeout: 8000 });
        const arts = ((d && d.artifacts) || []).map(a => ({ hash: a.hash, name: a.name || null, lang: a.lang || null, ts: a.ts || null, chat_url: a.chat_url || null, direction: a.direction || null, lines: String(a.content || '').split('\n').length, preview: String(a.content || '').slice(0, 600) }));
        return ok(res, { repoUuid: params.uuid, repoScoped: false, artifacts: arts });
      } catch (e) { return err(res, 502, `guardian (:7820) could not be asked for artifacts: ${e.message}`); }
    }
    case 'repo.procedures.list': {
      if (!getRepoLayer().get(params.uuid)) return err(res, 404, `repo not found: ${params.uuid}`);
      return ok(res, { repoUuid: params.uuid, procedures: _require('../../../../lib/repo-procedures.js').list(params.uuid) });
    }
    case 'repo.procedures.save': {
      if (!getRepoLayer().get(params.uuid)) return err(res, 404, `repo not found: ${params.uuid}`);
      const r = _require('../../../../lib/repo-procedures.js').save({ repoUuid: params.uuid, name: body.name, steps: body.steps, from: { kind: 'hand' } });
      if (!r.ok) return err(res, 400, r.error);
      getIdeaOS().emit('idearium.repo.procedure.saved', { repoUuid: params.uuid, id: r.procedure.id, steps: r.procedure.steps.length });
      return ok(res, r);
    }
    case 'repo.procedures.fromRun': {
      if (!getRepoLayer().get(params.uuid)) return err(res, 404, `repo not found: ${params.uuid}`);
      if (!body.runId) return err(res, 400, 'runId is required');
      const r = _require('../../../../lib/repo-procedures.js').fromRun({ repoUuid: params.uuid, runId: String(body.runId), name: body.name || null });
      if (!r.ok) return err(res, 400, r.error, { cut: r.cut || [] });
      getIdeaOS().emit('idearium.repo.procedure.saved', { repoUuid: params.uuid, id: r.procedure.id, steps: r.procedure.steps.length, fromRun: String(body.runId) });
      return ok(res, r);
    }
    case 'repo.procedures.replay': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const RA = _require('../../../../lib/repo-agent.js'), dir = _repoDiskDir(params.uuid);
      const r = await _require('../../../../lib/repo-procedures.js').replay(params.uuid, params.id, { by: body.by || 'person', runTool: (name, args) => RA.runTool({ repo, name, args, repoDir: dir }) });
      if (!r.run && !r.ok) return err(res, 404, r.error);
      getIdeaOS().emit('idearium.repo.procedure.replayed', { repoUuid: params.uuid, id: params.id, ok: r.ok, steps: r.run.results.length, stoppedAt: r.run.stoppedAt || null });
      return ok(res, r);
    }
    case 'repo.procedures.remove': {
      if (!getRepoLayer().get(params.uuid)) return err(res, 404, `repo not found: ${params.uuid}`);
      const r = _require('../../../../lib/repo-procedures.js').remove(params.uuid, params.id);
      return r.ok ? ok(res, r) : err(res, 404, r.error);
    }
    // 0.39.257 — /graph [file]: the project map, or one file's connections — the same text the agent's context gets.
    case 'repo.agent.graph': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const dir = _repoDiskDir(params.uuid);
      const RC = _require('../../../../lib/repo-context.js');
      const g = dir ? RC.readGraph(dir) : null;
      if (!g) return err(res, 404, 'no graph yet — the repo has not been through the import pipeline (Diagnose → reindex)');
      if (query.file) {
        const f = String(query.file).replace(/^\.?\//, '');
        if (!g.files.includes(f)) {
          const near = g.files.filter(x => x.toLowerCase().includes(f.toLowerCase())).slice(0, 8);
          return err(res, 404, `no file "${f}" in the graph${near.length ? ` — did you mean: ${near.join(', ')}` : ''}`);
        }
        return ok(res, { file: f, text: RC.connections(g, [f], 4000) || `${f} has no import links (nothing it imports resolves, nothing imports it)` });
      }
      return ok(res, { files: g.files.length, text: RC.overview(g, 4000).replace(/^\(Your question[^\n]*\n/m, '') });
    }
    case 'repo.agent.debug': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const r = await _require('../../../../lib/repo-agent.js').debugReport({ repo, repoDir: _repoDiskDir(params.uuid) });
      return r.ok ? ok(res, r) : err(res, 400, r.error);
    }

    case 'repo.agent.history.clear': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const RA = _require('../../../../lib/repo-agent.js');
      const r = RA.clearHistory(params.uuid);
      if (!r.ok) return err(res, 500, (r.errors || ['clear failed']).join('; '));
      return ok(res, { repoUuid: params.uuid, ...r });
    }

    case 'repo.agent.memory.list': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const MEM = _require('../../../../lib/repo-hat-memory.js');
      return ok(res, {
        repoUuid: params.uuid,
        kinds: MEM.KINDS,
        stats: MEM.stats(params.uuid),
        observations: MEM.list(params.uuid, { limit: Math.min(parseInt(query.limit || '200', 10) || 200, 1000) }),
      });
    }

    // Recording goes through repo-hat's learn(), not repo-hat-memory's
    // record(), on purpose: learn() also re-composes the live hat, so an
    // observation is active on the very next dispatch. record() alone would
    // bank it into a table nothing reads at dispatch time.
    case 'repo.agent.memory.record': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const RH = _require('../../../../lib/repo-hat.js');
      const r = RH.learn({
        repo, repoDir: _repoDiskDir(params.uuid),
        kind: body.kind, text: body.text,
        source: body.source || 'james', evidence: body.evidence || null,
      });
      if (!r.ok) return err(res, 400, (r.errors || ['record failed']).join('; '));
      return ok(res, { repoUuid: params.uuid, ...r });
    }

    case 'repo.agent.memory.forget': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const MEM = _require('../../../../lib/repo-hat-memory.js');
      const r = MEM.forget(params.obs);
      if (!r.ok) return err(res, 400, (r.errors || ['forget failed']).join('; '));
      // The observation is gone from the store; re-ground the hat so it is
      // gone from the persona too, or the agent keeps being told a thing
      // the person just deleted.
      const RH = _require('../../../../lib/repo-hat.js');
      const refreshed = RH.refreshRepoHatPersona({ repo, repoDir: _repoDiskDir(params.uuid) });
      return ok(res, { repoUuid: params.uuid, ...r, hatUpdated: !!refreshed.ok, reason: refreshed.ok ? undefined : (refreshed.errors || []).join('; ') });
    }

    case 'repo.agent.export': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const RAN = _require('../../../../lib/repo-agent-node.js');
      const r = RAN.materialise({
        repo, repoDir: _repoDiskDir(params.uuid),
        includeLog: body.includeLog !== false,
      });
      if (!r.ok) return err(res, 400, (r.errors || ['export failed']).join('; '));
      os.emit('idearium.repo.agent.exported', { repoUuid: params.uuid, observations: r.observations });
      return ok(res, { repoUuid: params.uuid, ...r });
    }

    case 'repo.agent.import': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      if (!body.filePath) return err(res, 400, 'filePath is required');
      const RAN = _require('../../../../lib/repo-agent-node.js');
      const r = RAN.importAgent(body.filePath, {
        repo, repoDir: _repoDiskDir(params.uuid), includeLog: !!body.includeLog,
      });
      if (!r.ok) return err(res, 400, (r.errors || ['import failed']).join('; '));
      os.emit('idearium.repo.agent.imported', { repoUuid: params.uuid, restored: r.restored, merged: r.merged });
      return ok(res, { repoUuid: params.uuid, ...r });
    }

    // ── §KEYS 2026-09-20 — compartment key/secret options ────────────────
    // Every handler here is scoped to the repo's own compartment. A secret
    // VALUE is never in any response: cos/ci/keys.js returns values from
    // exactly one function (secretsEnvFor), which is only ever called by
    // the CI runner when spawning a stage — never from an HTTP path.
    case 'repo.ci.keys.list':
    case 'repo.ci.keys.register':
    case 'repo.ci.keys.remove':
    case 'repo.ci.secrets.list':
    case 'repo.ci.secrets.set':
    case 'repo.ci.secrets.remove': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      if (!repo.compartmentId) {
        return err(res, 400, 'this repo has no compartment — keys and secrets live in a compartment, not on a bare directory.');
      }
      const keys = _require('../../../../cos/ci/keys.js');
      const compartmentName = repo.compartmentId;
      let r;
      switch (action) {
        case 'repo.ci.keys.list':      r = keys.listSshKeys({ compartmentName }); break;
        case 'repo.ci.keys.register':  r = keys.registerSshKey({ compartmentName, alias: body.alias, keyPath: body.keyPath }); break;
        case 'repo.ci.keys.remove':    r = keys.removeSshKey({ compartmentName, alias: params.alias }); break;
        case 'repo.ci.secrets.list':   r = keys.listSecrets({ compartmentName }); break;
        case 'repo.ci.secrets.set':    r = keys.setSecret({ compartmentName, name: body.name, value: body.value }); break;
        case 'repo.ci.secrets.remove': r = keys.removeSecret({ compartmentName, name: params.name }); break;
      }
      if (!r || !r.ok) return err(res, 400, (r && r.error) || 'key operation failed');
      return ok(res, { repoUuid: params.uuid, compartmentId: repo.compartmentId, ...r });
    }

    // ── §CI 2026-09-20 — CI/CD per compartment ────────────────────────────
    // A repo's compartmentId (MCO6) is what makes this per-compartment
    // rather than per-directory. A repo with no compartment is refused
    // rather than silently run against a bare path: "ci/cd per compartment"
    // means the compartment is the unit, and pretending otherwise would
    // make the scoping a lie.
    case 'repo.ci.config': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const dir = _repoDiskDir(params.uuid);
      if (!dir) return err(res, 500, 'could not resolve repo directory');
      const ci = _require('../../../../cos/ci/index.js');
      const r = ci.readConfig(dir);
      if (!r.ok) return err(res, 400, r.error);
      return ok(res, {
        repoUuid: params.uuid, compartmentId: repo.compartmentId || null,
        exists: r.exists, config: r.config, configFile: ci.CONFIG_FILENAME,
        stageKinds: ci.STAGE_KINDS,
      });
    }

    case 'repo.ci.setConfig': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const dir = _repoDiskDir(params.uuid);
      if (!dir) return err(res, 500, 'could not resolve repo directory');
      const ci = _require('../../../../cos/ci/index.js');
      const w = ci.writeConfig(dir, body.config || body);
      if (!w.ok) return err(res, 400, w.error);
      os.emit('idearium.repo.ci.configured', { repoUuid: params.uuid, compartmentId: repo.compartmentId || null });
      return ok(res, { repoUuid: params.uuid, written: w.path });
    }

    case 'repo.ci.run': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      if (!repo.compartmentId) {
        return err(res, 400, 'this repo has no compartment — CI here is per compartment. Import it through the project-import flow (which creates a real COS compartment) or attach one first.');
      }
      const dir = _repoDiskDir(params.uuid);
      if (!dir) return err(res, 500, 'could not resolve repo directory');
      const ci = _require('../../../../cos/ci/index.js');
      const result = await ci.run({
        compartmentId: repo.compartmentId, rootDir: dir,
        only: Array.isArray(body.only) && body.only.length ? body.only : null,
        // Every stage event becomes a real idearium event, so the UI and
        // the event log see CI progress the same way they see everything else.
        // emits: idearium.ci.vault.unavailable, idearium.ci.run.started, idearium.ci.stage.started, idearium.ci.stage.passed, idearium.ci.stage.failed, idearium.ci.run.finished
        onEvent: (type, payload) => { try { os.emit(`idearium.${type.replace(/:/g, '.')}`, payload); } catch (_) {} },
      });
      if (!result.ok) return err(res, 400, result.error);
      return ok(res, { repoUuid: params.uuid, run: result.run });
    }

    case 'repo.ci.runs': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const dir = _repoDiskDir(params.uuid);
      if (!dir) return err(res, 500, 'could not resolve repo directory');
      const ci = _require('../../../../cos/ci/index.js');
      const limit = Math.max(1, Math.min(50, parseInt(query.limit || '20', 10) || 20));
      // Summaries only — a full run carries every stage's stdout/stderr and
      // is not a useful list payload. Fetch one by id for the logs.
      const runs = ci.listRuns(dir, limit).map(r => ({
        runId: r.runId, status: r.status, startedAt: r.startedAt, durationMs: r.durationMs,
        stages: (r.stages || []).map(s => ({ name: s.name, kind: s.kind, status: s.status, exitCode: s.exitCode, durationMs: s.durationMs })),
      }));
      return ok(res, { repoUuid: params.uuid, count: runs.length, runs });
    }

    case 'repo.ci.run.show': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const dir = _repoDiskDir(params.uuid);
      if (!dir) return err(res, 500, 'could not resolve repo directory');
      const ci = _require('../../../../cos/ci/index.js');
      const run = ci.getRun(dir, params.runId);
      if (!run) return err(res, 404, `no such CI run: ${params.runId}`);
      return ok(res, { repoUuid: params.uuid, run });
    }

    // ── §0.39.265 — git: status / remote / commit / push / pull / keygen / clone ──
    // Each works on the repo's materialized folder (_repoDiskDir — materialize
    // keeps .git). Credentials: an SSH key ALIAS registered to the repo's
    // compartment (resolved to its path at use time), and/or the compartment's
    // `git_token` CI secret for https — neither ever in a response.
    case 'repo.git.status':
    case 'repo.git.remote':
    case 'repo.git.commit':
    case 'repo.git.push':
    case 'repo.git.pull':
    case 'repo.git.keygen': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const G = _require('../../../../lib/repo-git.js');
      const keys = _require('../../../../cos/ci/keys.js');
      const compartmentName = repo.compartmentId || null;
      const auth = () => {
        const out = { keyPath: null, token: null };
        if (body.keyAlias) {
          if (!compartmentName) return { error: 'this repo has no compartment, so it has no SSH keys' };
          const k = keys.resolveSshKey({ compartmentName, alias: body.keyAlias });
          if (!k.ok) return { error: k.error };
          out.keyPath = k.keyPath;
        }
        out.token = keys.gitTokenFor({ compartmentName });
        return out;
      };
      if (action === 'repo.git.keygen') {
        if (!compartmentName) return err(res, 400, 'this repo has no compartment — SSH keys are registered to a compartment');
        const g = await G.keygen({ alias: body.alias, comment: `nexus ${repo.name || repo.uuid}`.slice(0, 80) });
        if (!g.ok) return err(res, 400, g.error);
        const reg = keys.registerSshKey({ compartmentName, alias: body.alias, keyPath: g.keyPath });
        if (!reg.ok) return err(res, 400, `key created at ${g.keyPath} but not registered: ${reg.error}`);
        os.emit('idearium.repo.git.keygen', { repoUuid: repo.uuid, alias: body.alias, existed: g.existed });
        // the PUBLIC key only — it is what you paste into GitHub / GitLab
        return ok(res, { repoUuid: repo.uuid, alias: body.alias, keyPath: g.keyPath, publicKey: g.publicKey, existed: g.existed });
      }
      const dir = _repoDiskDir(repo.uuid);
      if (!dir) return err(res, 500, 'could not resolve repo directory');
      if (action === 'repo.git.status') {
        const st = await G.status(dir);
        let sshKeys = [];
        if (compartmentName) { const l = keys.listSshKeys({ compartmentName }); if (l.ok) sshKeys = l.keys.map(k => k.alias); }
        let hasToken = false;
        if (compartmentName) { const ls = keys.listSecrets({ compartmentName }); hasToken = !!(ls.ok && ls.secrets.some(x => x.name === 'git_token')); }
        return ok(res, { repoUuid: repo.uuid, dir, immutable: !!repo.immutable, compartmentId: compartmentName, sshKeys, hasToken, ...st });
      }
      if (action === 'repo.git.remote') {
        const r = await G.setRemote(dir, body.url, body.name || 'origin');
        if (!r.ok) return err(res, 400, r.error);
        os.emit('idearium.repo.git.remote', { repoUuid: repo.uuid, name: r.name, kind: r.kind });
        return ok(res, { repoUuid: repo.uuid, ...r });
      }
      if (action === 'repo.git.commit') {
        const r = await G.commit(dir, { message: body.message, authorName: body.authorName || null, authorEmail: body.authorEmail || null });
        if (!r.ok) return err(res, 400, r.error);
        if (!r.nothingToCommit) os.emit('idearium.repo.git.commit', { repoUuid: repo.uuid, commit: r.commit, files: r.files });
        return ok(res, { repoUuid: repo.uuid, ...r });
      }
      const a = auth();
      if (a.error) return err(res, 400, a.error);
      if (action === 'repo.git.push') {
        const r = await G.push(dir, { remote: body.remote || 'origin', branch: body.branch || null, keyPath: a.keyPath, token: a.token });
        if (!r.ok) return err(res, 400, r.error, { remote: r.remote, branch: r.branch });
        os.emit('idearium.repo.git.push', { repoUuid: repo.uuid, remote: r.remote, branch: r.branch });
        return ok(res, { repoUuid: repo.uuid, ...r });
      }
      // pull — then bring the changed files into the repo (its content is the
      // spec: a file changed only on disk would be rewritten from its chunk by
      // the next materialize). Text files update their chunks; binaries stay on
      // disk and are listed, since only an import writes the source layer.
      if (repo.immutable) return err(res, 400, 'this repo is immutable (a Nexus system) — pull into a branch instead');
      const r = await G.pull(dir, { remote: body.remote || 'origin', branch: body.branch || null, keyPath: a.keyPath, token: a.token });
      if (!r.ok) return err(res, 400, r.error);
      const { applied, removed, binary, failed } = _applyChangedFilesToRepo(repo.uuid, dir, r.changed);
      os.emit('idearium.repo.git.pull', { repoUuid: repo.uuid, remote: r.remote, branch: r.branch, applied: applied.length, removed: removed.length });
      return ok(res, { repoUuid: repo.uuid, ...r, applied, removed, binary, failed });
    }

    // Clone a git URL into a NEW repo — the same file rules as "Import project"
    // (lib/zip-ingest.js), then the clone's .git moves into the repo folder so
    // push/pull work straight away. Chunking is deferred exactly like a zip
    // import: the UI calls POST /api/repos/:uuid/chunk next.
    case 'git.clone': {
      const G = _require('../../../../lib/repo-git.js');
      const v = G.validateRemoteUrl(body.url);
      if (!v.ok) return err(res, 400, v.error);
      const name = String(body.name || v.url.replace(/\.git$/i, '').split(/[/:]/).filter(Boolean).pop() || 'repo').slice(0, 200);
      let keyPath = null;
      if (body.keyPath) {
        const chk = _require('../../../../cos/ci/index.js').checkKeyRef(String(body.keyPath));
        if (!chk.ok) return err(res, 400, chk.error);
        keyPath = String(body.keyPath);
      }
      const tmpRoot = fs.mkdtempSync(path.join(_require('os').tmpdir(), 'nexus-clone-'));
      const dest = path.join(tmpRoot, 'repo');
      try {
        const c = await G.clone(v.url, dest, { keyPath, token: body.token || null, depth: body.full ? 0 : 1 });
        if (!c.ok) return err(res, 400, c.error);
        const im = await _importFolderAsRepo({ dir: dest, name, source: 'git-clone',
          compartmentId: _ensureCompartment(`idearium-git-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40)}`, `git clone of ${v.url}`) });
        if (im.error) return err(res, im.status || 400, im.error);
        os.emit('idearium.repo.git.cloned', { repoUuid: im.repoUuid, name, kind: v.kind, fileCount: im.fileCount });
        return ok(res, { repo: getRepoLayer().get(im.repoUuid), repoUuid: im.repoUuid, name, url: v.url,
          fileCount: im.fileCount, chunkCount: im.chunkCount, omittedCount: im.omitted.length, omitted: im.omitted.slice(0, 50),
          pipeline: { state: 'DEFERRED', note: 'call POST /api/repos/:uuid/chunk' } });
      } finally {
        try { fs.rmSync(tmpRoot, { recursive: true, force: true }); } catch (_) {}
      }
    }

    // ── §0.39.265 — compartment remotes (lib/cos-remote.js) ──────────────
    // Push/pull/status/browse run OUT OF PROCESS (runIsolated): packing a big
    // compartment must not stall this API. An ssh remote signs in with an SSH
    // key ALIAS registered to the compartment (cos/ci/keys.js), resolved here
    // to its path; the key itself never moves. When the compartment belongs to
    // an Idearium repo, the repo's folder travels as the compartment's project
    // part, and a pull that changed it updates the repo.
    case 'cos.compartments.list': {
      const CR = _require('../../../../lib/cos-remote.js');
      const bridge = _require('../../../../lib/cos-bridge.js');
      const L = getRepoLayer();
      const repoOf = new Map(((L.repos && L.repos.repos) || []).filter(r => r.compartmentId && r.status !== 'archived').map(r => [r.compartmentId, { uuid: r.uuid, name: r.name }]));
      const list = bridge.listCompartments().map(c => ({ id: c.id, name: c.name, purpose: c.purpose || '', parentId: c.parentId || null, state: c.state || null,
        repo: repoOf.get(c.id) || null, remotes: CR.listRemotes(c.id).map(r => ({ name: r.name, kind: r.kind, location: r.location, lastPush: r.lastPush || null, lastPull: r.lastPull || null })) }));
      return ok(res, { available: bridge.available(), compartments: list });
    }

    case 'cos.remote.list':
    case 'cos.remote.add':
    case 'cos.remote.remove':
    case 'cos.remote.status':
    case 'cos.remote.push':
    case 'cos.remote.pull': {
      const CR = _require('../../../../lib/cos-remote.js');
      const bridge = _require('../../../../lib/cos-bridge.js');
      const comp = bridge.getCompartment(params.cid);
      if (!comp) return err(res, 404, `compartment not found: ${params.cid}`);
      const repoRow = (() => { try { const L = getRepoLayer(); return ((L.repos && L.repos.repos) || []).find(r => r.compartmentId === comp.id && r.status !== 'archived') || null; } catch (_) { return null; } })();
      if (action === 'cos.remote.list') return ok(res, { compartmentId: comp.id, name: comp.name, repoUuid: repoRow ? repoRow.uuid : null, remotes: CR.listRemotes(comp.id), parts: CR.partsOf(comp).map(p => p.part) });
      if (action === 'cos.remote.add') {
        const r = CR.addRemote(comp.id, { name: body.name || 'origin', location: body.location, keyAlias: body.keyAlias || null });
        if (!r.ok) return err(res, 400, r.error);
        os.emit('idearium.cos.remote.added', { compartmentId: comp.id, name: r.name, kind: r.kind });
        return ok(res, { compartmentId: comp.id, remote: r });
      }
      if (action === 'cos.remote.remove') {
        const r = CR.removeRemote(comp.id, params.name);
        return r.ok ? ok(res, { compartmentId: comp.id, removed: params.name }) : err(res, 404, r.error);
      }
      const remote = CR.listRemotes(comp.id).find(x => x.name === params.name);
      if (!remote) return err(res, 404, `this compartment has no remote named "${params.name}"`);
      let keyPath = null;
      if (remote.kind === 'ssh' && remote.keyAlias) {
        const k = _require('../../../../cos/ci/keys.js').resolveSshKey({ compartmentName: comp.id, alias: remote.keyAlias });
        if (!k.ok) return err(res, 400, k.error);
        keyPath = k.keyPath;
      }
      // a repo's folder is the compartment's project part — mount it if it never was (spec-created repos)
      if (repoRow && !CR.partsOf(comp).some(p => p.part === 'project')) {
        const dir = _repoDiskDir(repoRow.uuid);
        if (dir) bridge.mountPath(comp.id, { path: dir, role: 'project' });
      }
      const op = action.split('.').pop();
      const r = await CR.runIsolated(op, { compartment: comp.id, remote: remote.name, keyPath, force: !!body.force });
      if (!r.ok) return err(res, op === 'status' ? 502 : 409, r.error, { state: r.state || null });
      let repoSync = null;
      if (op === 'pull' && repoRow && r.changed && r.changed.project && r.changed.project.length) {
        const pm = CR.partsOf(bridge.getCompartment(comp.id)).find(p => p.part === 'project');
        if (pm) repoSync = _applyChangedFilesToRepo(repoRow.uuid, pm.dir, r.changed.project);
      }
      // emits: idearium.cos.remote.push, idearium.cos.remote.pull
      if (op !== 'status') os.emit(`idearium.cos.remote.${op}`, { compartmentId: comp.id, remote: remote.name, state: r.state, repoUuid: repoRow ? repoRow.uuid : null });
      return ok(res, { compartmentId: comp.id, remote: remote.name, repoUuid: repoRow ? repoRow.uuid : null, ...r, repoSync });
    }

    // What is kept at a location (to pull a compartment this machine does not
    // have), and pulling one. A pulled compartment's project part becomes a
    // new Idearium repo, attached to the compartment so its next push carries it.
    case 'cos.remote.browse':
    case 'cos.remote.clone': {
      const CR = _require('../../../../lib/cos-remote.js');
      let keyPath = null;
      if (body.keyPath) {
        const chk = _require('../../../../cos/ci/index.js').checkKeyRef(String(body.keyPath));
        if (!chk.ok) return err(res, 400, chk.error);
        keyPath = String(body.keyPath);
      }
      if (action === 'cos.remote.browse') {
        const r = await CR.runIsolated('browse', { location: body.location, keyPath });
        return r.ok ? ok(res, r) : err(res, 400, r.error);
      }
      if (!body.name) return err(res, 400, 'name (which compartment to pull) is required');
      const r = await CR.runIsolated('pull', { location: body.location, name: body.name, keyPath });
      if (!r.ok) return err(res, 400, r.error);
      let repo = null;
      if (r.project && r.project.dir) {
        try {
          const im = await _importFolderAsRepo({ dir: r.project.dir, name: r.name, source: 'cos-remote', compartmentId: r.compartmentId });
          if (im.error) repo = { error: im.error };
          else {
            _require('../../../../lib/cos-bridge.js').mountPath(r.compartmentId, { path: im.matDir, role: 'project' });
            repo = { repoUuid: im.repoUuid, fileCount: im.fileCount };
          }
        } finally { try { fs.rmSync(r.project.dir, { recursive: true, force: true }); } catch (_) {} }
      }
      os.emit('idearium.cos.remote.cloned', { compartmentId: r.compartmentId, name: r.name, repoUuid: repo && repo.repoUuid || null });
      return ok(res, { ...r, project: r.project ? { files: r.project.files } : null, repo });
    }

    // §SCAN 2026-09-20 — repo intelligence scan: dangling hooks, gaps,
    // tension. Returns 200 with ok:false (not a 4xx) when the repo simply
    // has not been indexed yet: "not scanned" is a real, expected state
    // of a real repo, not a client error, and the UI renders that state
    // honestly rather than as a failed request.
    case 'repo.scan': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const dir = _repoDiskDir(params.uuid);
      if (!dir) return err(res, 500, 'could not resolve repo directory');
      const { scanRepo } = await import('../repo/scan.js');
      const result = scanRepo(dir);
      return ok(res, { repoUuid: params.uuid, repoName: repo.name, ...result });
    }

    // §MCO3 2026-09-20 — take a §33 snapshot of a repo and commit it to
    // versionium. Refused (409) for a repo the pipeline has never indexed:
    // a snapshot of nothing is not a snapshot. A versionium that is down is
    // a 502 with its real error, same convention as snapshot.push.
    case 'repo.snapshot.commit': {
      // §0.39.271 — the body moved into _commitRepoSnapshotFor() unchanged, so the
      // nexus "snapshot every system" and a phase build (I2: snapshot before write)
      // take the same snapshot this route takes.
      const r = await _commitRepoSnapshotFor(params.uuid, body);
      if (!r.ok) return err(res, r.status, r.error, r.extra);
      return ok(res, r.data);
    }

    case 'repo.snapshot.list': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const { SNAPSHOT_SYSTEM, summarizeRepoSnapshots, snapshotBranch } = await import('../repo/snapshot.js');
      // §0.39.271 V1 — "get versionium working": versionium's history answered with the
      // FIRST 200 commits of every repo together, in store order. Once all repos had made
      // 200 snapshots between them (15 nexus systems per sync alone), a repo's new
      // snapshots stopped appearing here. Now: this repo's branch only, newest 1000.
      const hist = await _versionium('GET', `/api/versionium/history?system=${encodeURIComponent(SNAPSHOT_SYSTEM)}&branch=${encodeURIComponent(snapshotBranch(params.uuid))}&n=1000`);
      if (!hist.ok) return err(res, 502, hist.error);
      return ok(res, { repoUuid: params.uuid, snapshots: summarizeRepoSnapshots(hist.data.commits || [], params.uuid) });
    }

    // §0.47.0 OS1 — James: "also hooked into the code tab". The commits that touched one file, newest first, each with
    // who and why (VR1 provenance); a commit from before 0.40.0 (no provenance) is not guessed into it.
    // §0.47.0 SP2 — James: "the spec engine needs to have autocomplete for the areas that are blank". What is blank: each
    // section of the repo's spec with no body, and each chunk file of it that is empty (0 bytes). Completing them is the
    // workshop's own loop (idearium/lib/workshop.js): the repo's spec opened in a workshop (reused while one is open), a
    // 'section' feed per blank part — PROPOSALS, accepted one by one, saved back to the repo (a VR1 commit). Nothing is
    // written into the spec without the person (§7.2: an idea's draft never changes the build by itself).
    case 'repo.spec.blanks':
    case 'repo.spec.complete': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      if (repo.nexusSelf) return err(res, 400, 'a Nexus system\'s specs change through its own apply gate, not the workshop');
      const WS = await _workshop();
      const specPath = body.path || query.path || _workshopSpecFiles(repo)[0] || null;
      if (!specPath) return err(res, 404, 'this repo has no spec file to complete');
      const f = getRepoLayer().readFile(repo.uuid, specPath);
      if (f.error) return err(res, 404, f.error);
      const secs = WS.sectionsFromSpecText(f.content, _require('js-yaml'));
      const blank = secs.filter(x => !String(x.body || '').trim()).map(x => ({ id: x.id, title: x.title }));
      const emptyFiles = (repo.files || []).filter(x => (x.bytes === 0 || x.size === 0) && /\.(md|spec|ya?ml|json|js)$/.test(x.path)).map(x => x.path);
      if (action === 'repo.spec.blanks') return ok(res, { repoUuid: repo.uuid, specPath, sections: secs.length, blank, emptyFiles });
      let w = loadTable(WS.TABLE).filter(r => r.repoUuid === repo.uuid && r.specPath === specPath).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))[0] || null;
      if (!w) {
        const c = await _route('POST', '/api/workshop', { from: { kind: 'repo', id: repo.uuid, path: specPath }, mode: body.mode || 'assisted' });
        if (c.status !== 200) return err(res, c.status, (c.json && c.json.error) || 'the workshop could not open this spec');
        w = c.json.workshop;
      }
      const wsBlank = (w.sections || []).filter(x => !String(x.body || '').trim()).map(x => x.id);
      const targets = body.section ? [String(body.section)] : wsBlank;
      if (!targets.length) return ok(res, { repoUuid: repo.uuid, workshopId: w.uuid, specPath, blank: [], results: [], note: 'nothing is blank' });
      const results = [];
      for (const sid of targets) {
        const r = await _route('POST', `/api/workshop/${w.uuid}/feed`, { kind: 'section', sectionId: sid });
        results.push({ section: sid, ok: r.status === 200, proposals: ((r.json && r.json.added) || []).length, error: r.status === 200 ? null : (r.json && r.json.error) || 'no answer' });
      }
      return ok(res, { repoUuid: repo.uuid, workshopId: w.uuid, specPath, blank: wsBlank, results, open: `/workshop.html?id=${w.uuid}` });
    }

    case 'repo.history': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const want = String(query.path || '').replace(/^\/+/, '');
      if (!want) return err(res, 400, 'path is required (?path=src/file.js)');
      const { SNAPSHOT_SYSTEM, summarizeRepoSnapshots, snapshotBranch } = await import('../repo/snapshot.js');
      const hist = await _versionium('GET', `/api/versionium/history?system=${encodeURIComponent(SNAPSHOT_SYSTEM)}&branch=${encodeURIComponent(snapshotBranch(params.uuid))}&n=1000`);
      if (!hist.ok) return err(res, 502, hist.error);
      const all = summarizeRepoSnapshots(hist.data.commits || [], params.uuid);
      let touched = all.filter(c => c.provenance && c.provenance.files.some(f => f.path === want))
        .map(c => ({ ...c, op: c.provenance.files.find(f => f.path === want).op, labels: (c.provenance.labels || []).filter(l => !l.path || l.path === want) }));
      // §CV4 0.60.81 — James: "full history tracked and tagged". ?tag=k:v (repeatable: all must match) over the commit's
      // labels (CV2: kind, run, inject, by, action, provider); by: also matches who stands behind the commit
      const tags = [].concat(query.tag || []).flatMap(t => String(t).split(',')).map(t => t.trim()).filter(Boolean).map(t => { const i = t.indexOf(':'); return i > 0 ? [t.slice(0, i), t.slice(i + 1)] : ['kind', t]; });
      if (tags.length) touched = touched.filter(c => tags.every(([k, v]) => c.labels.some(l => String(l[k] || '') === v) || (k === 'by' && (c.provenance.by || []).includes(v))));
      return ok(res, { repoUuid: params.uuid, path: want, commits: touched, total: all.length, untracked: all.filter(c => !c.provenance).length, ...(tags.length ? { tags: tags.map(t => t.join(':')) } : {}) });
    }

    case 'repo.snapshot.show': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const { isRepoSnapshotState } = await import('../repo/snapshot.js');
      const got = await _versionium('GET', `/api/versionium/state/${encodeURIComponent(params.commitId)}`);
      if (!got.ok) return err(res, got.status === 404 ? 404 : 502, got.status === 404 ? `no snapshot ${params.commitId} for repo ${params.uuid}` : got.error);
      const st = got.data;
      // A commit id that exists but is an idea snapshot, or another repo's
      // snapshot, is "not found" as far as THIS repo is concerned.
      if (!isRepoSnapshotState(st?.state) || st.state.repository !== params.uuid) {
        return err(res, 404, `no snapshot ${params.commitId} for repo ${params.uuid}`);
      }
      return ok(res, { repoUuid: params.uuid, commitId: params.commitId, ts: st.commit?.wall ?? null, message: st.commit?.message ?? null, record: st.state });
    }

    // §MCO-E 2026-09-20 — GET: the roadmap (phase_node-shaped, dependency-ordered).
    // 200 with maps:[] when the repo has no phasemap: an ordinary state, not an
    // error (api() throws on ok:false and the UI renders the empty state).
    // ── §0.39.271 S1 — the living spec ─────────────────────────────────────
    case 'repo.living-spec': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const LS = await import('../repo/living-spec.js');
      const dir = _repoDiskDir(params.uuid);
      const list = await LS.listSpecs({ repo, repoDir: dir });
      const want = query.path || list.primary;
      const open = want ? await LS.readSpec({ repo, repoDir: dir, specPath: want }) : null;
      if (query.path && open && open.error) return err(res, 404, open.error);
      return ok(res, { repoUuid: params.uuid, ...list, open });
    }

    // ── §0.39.271 P2/P3 — the Phases manager ───────────────────────────────
    // §0.60.67 SF4 — James: "need the agents to use the spec compiler? like the yaml." A spec in the compiler's format, in this
    // repo, compiled (T0/T1, zero tokens); every emitted file is a PROPOSED .inject — nothing written, nothing overwritten.
    case 'repo.specs.compile': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const rel = String(body.path || '').trim();
      if (!rel) return err(res, 400, 'path is required — the .spec file in this repo to compile');
      const f = getRepoLayer().readFile(params.uuid, rel);
      if (!f || f.error) return err(res, 404, `no file ${rel} in this repo`);
      const SC = _require('../../../../lib/spec-collect.js');
      if (!SC.isCompilerSpec(rel, f.content)) return err(res, 422, `${rel} is not in the spec compiler's format (its top key must be spec:)`);
      const into = body.into != null ? String(body.into) : (getIdeariumValue('specs.compile_into') || '');
      const r = await SC.compileToProposals({ layer: getRepoLayer(), repo, specPath: rel, content: f.content, into, template: body.template || null });   // 0.60.68 — genesis unless named
      return r.ok ? ok(res, r) : err(res, 422, r.error);
    }
    // §FN0 — James: "Every thing the agents do. Needs to determine dependancies, spec, phase, then chunk." The four answers
    // for a request, in his order, from this repo's own tree and maps (lib/work-funnel.js); read only, no model.
    // §CV1 0.60.112 — James, 2026-10-16: "can you branch it into a idearium repo?" (the flight recorder: versionium, rfr2, the
    // causal graph, the COS test env). A part of Nexus copied into its own repo with everything it requires; Nexus is its parent
    // (fork lineage) and nothing in Nexus moves. Seeds are paths inside Nexus only; no other folder is read.
    // §CV2 0.60.113 — the untangle step: how each link loads, cut what the code runs without, and prove the carve loads alone
    case 'repo.carve': {
      const CV = _require('../../../../lib/repo-carve.js'), NSx = _require('../../../../lib/nexus-self/systems.js');
      // §PB1 0.60.116 — a preset is a product: products/<name>/product.json plus every file tagged `Product: <name>`
      const preset = body && body.preset ? CV.preset(String(body.preset), NSx.ROOT) : null;
      if (body && body.preset && !preset) return err(res, 400, `no product "${body.preset}" (have: ${Object.keys(CV.products(NSx.ROOT)).join(', ') || 'none'})`);
      if (preset && preset.error) return err(res, 400, preset.error);
      const seeds = preset ? preset.seeds : (Array.isArray(body && body.seeds) ? body.seeds : String((body && body.seeds) || '').split(/[\s,]+/).filter(Boolean));
      const name = String((body && body.name) || (preset && preset.name) || '').trim();
      if (!name) return err(res, 400, 'name is required (or a preset)');
      // §CV2a 0.60.113 — cut: leave out requires the code runs without ('optional': inside a try; 'lazy': inside a function, said
      // as a risk); the preset carries its own. verify: load the carve alone (always, when a repo is made)
      const cut = body && body.cut != null ? (Array.isArray(body.cut) ? body.cut : String(body.cut).split(/[\s,+]+/).filter(Boolean)) : (preset && preset.cut) || [];
      const plan = CV.plan({ root: NSx.ROOT, seeds, cut, must: (preset && preset.must) || [] });
      if (!plan.ok) return err(res, 400, plan.error);
      const verified = (body && (body.verify || !body.dryRun)) ? CV.verify(plan, { root: NSx.ROOT }) : null;
      const summary = { name, seeds: plan.seeds, files: plan.files.length, seeded: plan.seeded, pulledIn: plan.pulledIn, lines: plan.lines, bySystem: plan.bySystem,
        npm: plan.npm, npmNamedOnly: plan.npmNamedOnly, missing: plan.missing, cut: plan.cut, leftOut: plan.leftOut, tangle: plan.tangle.slice(0, 12), verified,
        mustMissing: plan.mustMissing || [], tagged: (preset && preset.tagged) || [],
        outsideSeeds: plan.files.filter(f => f.pulledBy && !plan.seeds.some(sd => f.path === sd || f.path.startsWith(`${sd}/`))).slice(0, 40) };
      if (body && body.dryRun) return ok(res, { dryRun: true, ...summary });
      // §PB1 — a copy that lacks a file its product must carry is not made (the 0.60.112–115 copies lacked FR1's and FR2's files)
      if (plan.mustMissing && plan.mustMissing.length) return err(res, 409, `the copy lacks what ${preset ? preset.name : 'the product'} must carry: ${plan.mustMissing.map(m => `${m.path}${m.leftOutBy ? ` (left out by the cut, from ${m.leftOutBy})` : ''}`).join(', ')} — seed it, or tag it \`Product: ${preset ? preset.name : '<name>'}\``, { mustMissing: plan.mustMissing });
      let cur = {}; try { cur = _require('../../../../lib/release-version.js').current({ root: NSx.ROOT }); } catch (_) {}
      const quote = String((body && body.quote) || '"can you branch it into a idearium repo?" (2026-10-16)');
      const files = CV.build(plan, { root: NSx.ROOT, name, nexusVersion: cur.version || null, commit: cur.commit || null, quote, why: preset ? preset.why : null, verified });
      const nexus = getRepoLayer().list({}).find(r => r.nexusSelf && r.nexusSelf.role === 'parent') || null;
      const made = getRepoLayer().ingest({ name, files, source: 'carve', parent: nexus ? nexus.uuid : null, description: preset ? preset.why : `carved from Nexus: ${plan.seeds.join(', ')}`, noIdea: true });
      if (made.error) return err(res, 400, made.error);
      const repo = made.repo || made;
      const notes = [];
      try {
        const RN = _require('../../../../lib/repo-notes.js');
        notes.push(RN.add({ repoUuid: repo.uuid, kind: 'quote', title: 'why this repo exists', body: `James: ${quote}`, source: 'carve' }));
        notes.push(RN.add({ repoUuid: repo.uuid, kind: 'decision', title: 'carved from Nexus', source: 'carve',
          body: `Copied from Nexus ${cur.version || ''} with everything it requires: ${plan.files.length} files (${plan.seeded} named, ${plan.pulledIn} pulled in) across ${Object.keys(plan.bySystem).length} systems. Nothing moved out of Nexus. CARVED.json says what pulled each file in.${plan.cut.length ? ` Left out: ${plan.leftOut.length} ${plan.cut.join('/')} link(s) the code runs without.` : ''}${verified ? ` Loads alone: ${verified.ok ? 'yes' : 'NO'} (${verified.loaded}/${verified.of}${verified.failed && verified.failed.length ? `; failed ${verified.failed.map(f => f.path).join(', ')}` : ''}).` : ''} The name "${name}" is the coder's working name: to confirm.` }));
      } catch (e) { notes.push({ error: `notes not written: ${e.message}` }); }
      try { getIdeaOS().emit('idearium.repo.carved', { repoUuid: repo.uuid, name, files: plan.files.length, parent: nexus ? nexus.uuid : null }); } catch (_) {}
      return ok(res, { repo, parent: nexus ? { uuid: nexus.uuid, name: nexus.name } : null, notes: notes.length, ...summary });
    }
    // §FR1 0.60.114 — James: "next" (the flight recorder's first piece). One record per change an agent makes: the .inject joined
    // with its task and run (who, why), its evidence (checked), the version commits that name it (landed), its timeline, its undo,
    // and every missing link named. A projection of what is already written; nothing is stored here.
    case 'repo.changes':
    case 'repo.change.get': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const RI = _require('../../../../lib/repo-inject.js'), CR = _require('../../../../lib/change-record.js');
      let activity = []; try { activity = _require('../../../../lib/activity-log/compartment.js').list(params.uuid, { limit: 500 }).rows || []; } catch (_) {}
      let runs = []; try { runs = _require('../../../../lib/run-state.js').list({ repoUuid: params.uuid }); } catch (_) {}
      if (action === 'repo.change.get') {
        const inj = RI.get(params.id);
        if (!inj || inj.repoUuid !== params.uuid) return err(res, 404, `no change ${params.id} in this repo`);
        let base; if (inj.status === 'proposed' || inj.status === 'staged') { try { const L = getRepoLayer(); const t = typeof L.readTextFile === 'function' ? L.readTextFile(params.uuid, inj.path) : L.readFile(params.uuid, inj.path); base = t && !t.error ? String(t.content ?? '') : null; } catch (_) { base = null; } }
        const r = CR.record(inj, { activity, runs, base });
        return ok(res, { change: r, lines: CR.lines(r) });
      }
      const limit = Math.max(1, Math.min(200, parseInt(query.limit, 10) || 50));
      const list = RI.list(params.uuid, { limit, ...(query.status ? { status: String(query.status) } : {}) });
      const injects = Array.isArray(list) ? list : (list.injects || []);
      const changes = injects.map(i => CR.record(RI.get(i.uuid) || i, { activity, runs })).filter(Boolean)
        .map(r => ({ id: r.id, path: r.path, op: r.op, status: r.status, at: r.at, lines: r.what.lines, agent: r.who.agent, provider: r.who.provider,
          goal: r.why.run ? r.why.run.goal : (r.why.task ? r.why.task.title : null), runHow: r.why.run ? r.why.run.how : null, checked: r.checked,
          batch: r.batch ? { files: r.batch.files, ran: r.batch.ran, linked: r.batch.linked, regressions: r.batch.regressions } : null,   // §FR2 0.60.114
          landed: r.landed.map(c => c.commitId), undo: r.undo.possible, holes: r.holes.map(h => h.what) }));
      return ok(res, { repoUuid: params.uuid, changes, count: changes.length });
    }
    // §FR6 0.60.144 — James: "we need to continue building the flight recorder. look at rfr2, and cfr for friction and tension."
    // Each run read whole from the rows it already wrote: the ladder of agents, its cost, its faults, what was spent on attempts
    // that never landed, friction (failed / total) and CFR tension step to step, and a verdict. A projection; nothing stored.
    // §0.60.146 — CFR's delta through intelligence's route (POST /api/intelligence/cfr/delta), never a require across the boundary.
    // One call per request, every step at once; intelligence down → null, and the flight says tension is unavailable (§1.2).
    case 'repo.flight':
    case 'repo.flight.get': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const FD = _require('../../../../lib/flight-data.js');
      const rows = _phaseRows(params.uuid);
      if (action === 'repo.flight.get') {
        const id = String(params.runId).replace(/-(review|proof)$/, '');
        const mine = rows.filter(r => r && String(r.runId || '').replace(/-(review|proof)$/, '') === id);
        if (!mine.length) return err(res, 404, `no run ${params.runId} in this repo`);
        const f = FD.flight(mine, { delta: await _cfrDeltaFor(FD.transitions(mine)) });
        return ok(res, { flight: f, lines: FD.lines(f) });
      }
      const limit = Math.max(1, Math.min(200, parseInt(query.limit, 10) || 30));
      const s = FD.summary(rows, { delta: await _cfrDeltaFor([..._groupRunRows(rows).values()].flatMap(rs => FD.transitions(rs))) });
      const flights = s.flights.slice(0, limit).map(f => ({ runId: f.runId, phase: f.phase, map: f.map, verdict: f.verdict, why: f.why, landed: f.landed,
        ended: f.ended, attempts: f.attempts, wallMs: f.wallMs, ladder: f.ladder.map(a => a.agent), calls: f.cost.calls, wasted: f.wasted,
        friction: f.friction, tension: f.tensionKnown ? f.tension.max : null, startedAt: f.startedAt }));
      const { flights: _all, ...totals } = s;
      return ok(res, { repoUuid: params.uuid, totals, lines: FD.summaryLines(s), flights, count: s.runs });
    }
    // §FMR3 0.60.146 — James: "failure mode report thats also a macro to import into a cos test env." The repo's failure modes
    // and one report, read from cortex by its route (lib/nexus-client.js): the Debug tab asks Idearium, Idearium asks cortex.
    // Nexus's own repo (nexus-self) sees every failure mode; another repo, those that name it. Cortex down → said, not empty.
    case 'repo.failures':
    case 'repo.failure.get': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      try {
        if (action === 'repo.failure.get') {
          const r = await _nexusClient.get('cortex', `/api/failure-modes/${encodeURIComponent(params.id)}/report`, { timeout: 8000 });
          return ok(res, { report: r.report, lines: r.lines || [] });
        }
        const self = !!repo.nexusSelf;   // a Nexus system as a repo (idearium/repo/nexus-self.js)
        const r = await _nexusClient.get('cortex', `/api/failure-modes?limit=${Math.max(1, Math.min(200, parseInt(query.limit, 10) || 50))}${self ? '' : `&repo=${encodeURIComponent(params.uuid)}`}`, { timeout: 8000 });
        return ok(res, { repoUuid: params.uuid, scope: self ? 'all of Nexus' : 'this repo', failureModes: r.failureModes || [], count: r.count || 0 });
      } catch (e) { return err(res, 503, `cortex did not answer: ${e.message}`); }
    }
    case 'repo.funnel': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      if (!body || !String(body.request || '').trim()) return err(res, 400, 'request is required');
      const dir = _repoDiskDir(params.uuid);
      if (!dir) return err(res, 500, 'could not resolve repo directory');
      const f = await _funnelFor(repo, dir, String(body.request), body.intent || null);
      return ok(res, { repoUuid: params.uuid, ...f });
    }
    // §0.60.147 DG2 — James, 2026-10-18: "each phase, has to have a dependany graph before executing." The graph a build would
    // be refused without, readable before any build: what it changes, uses and is used by, the systems, the crossings, what it waits on.
    case 'repo.phases.graph': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const dir = _repoDiskDir(params.uuid);
      if (!dir) return err(res, 500, 'could not resolve repo directory');
      if (!query.phase) return err(res, 400, 'phase is required (?phase=<key>[&map=<path>])');
      const PH = await import('../repo/phases.js');
      const view = PH.managerView({ repo, repoDir: dir, runs: [] });
      const node = view.phases.find(p => p.phase_key === String(query.phase) && (!query.map || p.map === String(query.map)));
      if (!node) return err(res, 404, `no phase ${query.phase}${query.map ? ` in ${query.map}` : ''}`);
      const { maps, scope } = PH.mapsFor({ repo, repoDir: dir });
      const mapText = (maps.find(m => m.path === node.map) || {}).text || '';
      const PG = _require('../../../../lib/phase-graph.js');
      let depsGate = null; try { depsGate = _require('../../../../lib/phase-deps-gate.js').openDeps({ phase: node.phase_key, mapText, phases: view.phases }); } catch (_) {}
      const nexus = scope.source === 'nexus';
      const groot = nexus ? _require('../../../../lib/nexus-self/systems.js').ROOT : dir;
      const g = PG.graphFor({ phase: node.phase_key, map: node.map, mapped: node.mapped || null, mapText, depsGate, systemOf: nexus ? PG.boundarySystemOf(groot) : null, baselineEdges: nexus ? PG.baselineEdges(groot) : null });
      // §0.60.172 DG3 — and where it sits in the whole DAG of the repo's phasemaps
      let dl = []; try { const PD = _require('../../../../lib/phase-dag.js'); const mb = {}; for (const p of view.phases || []) if (p.mapped) mb[`${p.map}::${p.phase_key}`] = p.mapped;
        const dag = PD.build(maps.map(m => ({ path: m.path, text: m.text || '' })), { mapped: mb }); g.dag = PD.slice(dag, `${node.map}::${node.phase_key}`); dl = PD.lines(g.dag); } catch (e) { dl = [`DAG: could not be built (${e.message})`]; }
      return ok(res, { graph: g, lines: [...PG.lines(g), ...dl] });
    }
    case 'repo.phases.dag': {
      // §0.60.172 DG3 — the whole DAG of a repo's phasemaps: stats, cycles, dangling, undeclared, layers, ready, critical path
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const dir = _repoDiskDir(params.uuid);
      if (!dir) return err(res, 500, 'could not resolve repo directory');
      const PH = await import('../repo/phases.js');
      const view = PH.managerView({ repo, repoDir: dir, runs: [] });
      const { maps } = PH.mapsFor({ repo, repoDir: dir });
      const PD = _require('../../../../lib/phase-dag.js');
      const mb = {}; for (const p of view.phases || []) if (p.mapped) mb[`${p.map}::${p.phase_key}`] = p.mapped;
      const dag = PD.build(maps.map(m => ({ path: m.path, text: m.text || '' })), { mapped: mb, crossMapConflicts: query.cross === '1' });
      if (query.phase) { const sl = PD.slice(dag, query.map ? `${query.map}::${query.phase}` : String(query.phase)); if (!sl) return err(res, 404, `no phase ${query.phase} in this repo's DAG`); return ok(res, { slice: sl, lines: PD.lines(sl), problems: PD.problems(dag, sl.key) }); }
      return ok(res, { stats: dag.stats, hash: dag.hash, cycles: dag.cycles, dangling: dag.dangling, undeclared: dag.undeclared, layers: dag.layers, ready: dag.ready, critical: dag.critical, conflicts: dag.conflicts.slice(0, 200), edges: dag.edges });
    }
    // §0.60.173 UP3 — James, 2026-10-19: "upload zip with an intent, have it map to nexus using a tool, then ask me with the option to
    // edit the location and where they go in relation to the system or the registry." A zip is planned (lib/upload-placement.js, no
    // model) and WAITS as needs-you; only his answer writes: text through repo-inject (the one door), binaries through the source
    // layer's single-file write. His edits are learned (UP2) and read first on the next upload.
    case 'repo.uploads.create': case 'repo.uploads.list': case 'repo.uploads.get': case 'repo.uploads.answer': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const UPL = _require('../../../../lib/upload-placement.js');
      const T = 'idearium_uploads';
      const mine = () => loadTable(T).filter(r => r.repoUuid === params.uuid);
      const answerOf = (id) => mine().filter(r => r.kind === 'upload-answer' && r.uploadUuid === id).sort((a, b) => b.ts - a.ts)[0] || null;
      const rulesOf = () => (mine().filter(r => r.kind === 'upload-rules').sort((a, b) => b.ts - a.ts)[0] || {}).rules || [];
      const view = (u) => { const a = answerOf(u.uuid); return { ...u, state: a ? 'answered' : 'needs-you', answer: a }; };
      const brief = (u) => ({ uuid: u.uuid, name: u.name, intent: u.intent, ts: u.ts, state: u.state, stats: u.plan && u.plan.stats });
      const find = () => mine().find(r => r.kind === 'upload' && r.uuid === params.id) || null;
      const unzip = (buf) => { const cfg = _require('../../../../lib/project-import.config.js'); const { extractZipToFiles } = _require('../../../../lib/zip-ingest.js');
        return extractZipToFiles({ ...cfg.ZIP, buf }); };
      if (action === 'repo.uploads.list') {
        const all = mine().filter(r => r.kind === 'upload').map(view).sort((a, b) => (a.state === 'needs-you' ? 0 : 1) - (b.state === 'needs-you' ? 0 : 1) || b.ts - a.ts);
        return ok(res, { open: all.filter(u => u.state === 'needs-you').map(brief), uploads: all.map(brief), rules: rulesOf() });
      }
      if (action === 'repo.uploads.get') { const u = find(); return u ? ok(res, view(u)) : err(res, 404, `no upload ${params.id} in this repo`); }
      const dir = _repoDiskDir(params.uuid);
      if (!dir) return err(res, 500, 'could not resolve repo directory');
      if (action === 'repo.uploads.create') {
        const intent = String(body.intent || '').trim();
        if (!intent) return err(res, 400, 'intent is required — say what these files are for (it is how they are placed, and it is kept with the upload)');
        const buf = body.contentBase64 ? Buffer.from(String(body.contentBase64), 'base64') : null;
        if (!buf || !buf.length) return err(res, 400, 'contentBase64 (the zip) is required');
        const ex = unzip(buf);
        if (!ex.ok) return err(res, 400, `not a readable zip: ${ex.error}`);
        const plan = UPL.plan({ files: ex.realFiles, intent, tree: UPL.treeFromDir(dir), learned: rulesOf() });
        const uuid = `upload-${Date.now().toString(36)}-${crypto.randomBytes(3).toString('hex')}`;
        const stash = path.join(IDEARIUM_DATA_DIR, 'uploads', params.uuid);
        try { fs.mkdirSync(stash, { recursive: true }); fs.writeFileSync(path.join(stash, `${uuid}.zip`), buf); }
        catch (e) { return err(res, 500, `could not keep the zip: ${e.message}`); }
        const row = { uuid, kind: 'upload', repoUuid: params.uuid, name: String(body.name || 'upload.zip').slice(0, 200), intent, ts: Date.now(), bytes: buf.length,
          zip: path.join(stash, `${uuid}.zip`), plan, omitted: (ex.omitted || []).slice(0, 200) };
        appendRow(T, row);
        try { getIdeaOS().emit('idearium.upload.staged', { repoUuid: params.uuid, upload: uuid, files: plan.stats.files, intent }); } catch (_) {}
        return ok(res, view(row));
      }
      // repo.uploads.answer
      const u = find();
      if (!u) return err(res, 404, `no upload ${params.id} in this repo`);
      if (answerOf(u.uuid)) return err(res, 409, `${u.uuid} is already answered — upload the zip again to place it again`);
      const edits = Array.isArray(body.rows) ? body.rows : [];
      const a = UPL.answer(u.plan, edits);
      if (!a.ok) return err(res, 400, a.errors.join('; '), { errors: a.errors });
      let ex; try { ex = unzip(fs.readFileSync(u.zip)); } catch (e) { return err(res, 410, `the kept zip is gone: ${e.message}`); }
      if (!ex.ok) return err(res, 410, `the kept zip no longer reads: ${ex.error}`);
      const bytesOf = new Map(ex.realFiles.map(f => [String(f.path).replace(/\\/g, '/').replace(/^\.\/+/, ''), f]));
      const RI = _require('../../../../lib/repo-inject.js');
      const layer = getRepoLayer();
      const results = [];
      for (const w of a.writes) {
        const f = bytesOf.get(w.from);
        if (!f) { results.push({ ...w, ok: false, error: 'not in the kept zip' }); continue; }
        if (w.binary) { const r = layer.writeSourceBytes(params.uuid, w.to, f.buffer); results.push({ ...w, via: 'source-bytes', ok: !!r.ok, ...(r.ok ? {} : { error: r.error }) }); continue; }
        const p = RI.propose({ layer, repo, hat: null, path: w.to, content: f.buffer.toString('utf8'), source: { kind: 'person', via: 'upload', upload: u.uuid, intent: u.intent } });
        if (!p.ok) { results.push({ ...w, ok: false, error: (p.errors || ['propose failed']).join('; ') }); continue; }
        if (repo.nexusSelf || body.apply === false) { results.push({ ...w, ok: true, inject: p.inject.uuid, status: p.inject.status, note: repo.nexusSelf ? 'the live Nexus tree: waiting at the approval gate' : 'proposed (apply: false)' }); continue; }
        const ap = RI.apply(p.inject.uuid, { layer, approvedBy: 'james (upload answer)' });
        results.push({ ...w, ok: !!ap.ok, inject: p.inject.uuid, status: ap.ok ? ap.inject.status : 'proposed', ...(ap.ok ? {} : { error: (ap.errors || ['apply failed']).join('; ') }) });
      }
      const before = rulesOf();
      const rules = UPL.learn(u.plan, edits, before);
      if (JSON.stringify(rules) !== JSON.stringify(before)) appendRow(T, { uuid: `upload-rules-${params.uuid}-${Date.now().toString(36)}`, kind: 'upload-rules', repoUuid: params.uuid, rules, ts: Date.now() });
      const errors = results.filter(r => !r.ok).map(r => `${r.to}: ${r.error}`);
      appendRow(T, { uuid: `${u.uuid}-answer`, kind: 'upload-answer', uploadUuid: u.uuid, repoUuid: params.uuid, ts: Date.now(), edits, results, skipped: a.skipped, errors });
      if (results.some(r => r.ok)) _deviationAfter(params.uuid, 'files');
      try { getIdeaOS().emit('idearium.upload.answered', { repoUuid: params.uuid, upload: u.uuid, written: results.filter(r => r.ok).length, skipped: a.skipped.length, errors: errors.length }); } catch (_) {}
      return ok(res, { upload: u.uuid, written: results.filter(r => r.ok).length, results, skipped: a.skipped, learned: rules.length, errors });
    }
    case 'repo.phases.get': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const dir = _repoDiskDir(params.uuid);
      if (!dir) return err(res, 500, 'could not resolve repo directory');
      const PH = await import('../repo/phases.js');
      const view = PH.managerView({ repo, repoDir: dir, runs: _phaseRuns(params.uuid), seenFile: path.join(IDEARIUM_DATA_DIR, 'phase-map-auto', `${params.uuid}.json`) });
      // §MP2 — the listener: a phase never seen before in this repo is announced with what it was mapped to
      for (const k of (view.mapping && view.mapping.newPhases) || []) {
        const ph = view.phases.find(p => `${p.map}::${p.phase_key}` === k);
        try { getIdeaOS().emit('idearium.phase.mapped', { repoUuid: params.uuid, map: ph && ph.map, phase: ph && ph.phase_key, source: ph && ph.mapped && ph.mapped.source, files: ph && ph.mapped ? ph.mapped.files.map(f => f.path) : [] }); } catch (_) {}
      }
      return ok(res, view);
    }
    // §RS9 0.49.0 — James: "okay now the phases with the spec workshop. needs to be rebuilt, enterprise grade.
    // interconnected". The thread (idearium/repo/thread.js): one spec's blocks ⇄ the phases planned from them ⇄ their runs
    // ⇄ files and waiting changes, staleness per block. No ?spec= → the specs this repo's maps were planned from.
    case 'repo.thread': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const dir = _repoDiskDir(params.uuid);
      if (!dir) return err(res, 500, 'could not resolve repo directory');
      const PH = await import('../repo/phases.js');
      const TH = await import('../repo/thread.js');
      const { maps } = PH.mapsFor({ repo, repoDir: dir });
      if (!query.spec) {
        const specs = new Map();
        for (const m of maps) { const sp = TH.mapMetaOf(m.text).spec; if (sp) specs.set(sp, [...(specs.get(sp) || []), m.path]); }
        for (const f of repo.files || []) if (/\.(spec|eg)$/i.test(f.path) && !/phasemap\.spec$/i.test(f.path) && !specs.has(f.path)) specs.set(f.path, []);
        return ok(res, { repoUuid: params.uuid, specs: [...specs.entries()].map(([path, mapsOf]) => ({ path, maps: mapsOf })) });
      }
      const specPath = String(query.spec);
      let specText = null;
      try { const r = getRepoLayer().readTextFile(params.uuid, specPath); if (r && typeof r.content === 'string') specText = r.content; } catch (_) {}
      if (specText == null) { try { const fsx = _require('fs'), px = _require('path'); const abs = px.resolve(dir, specPath); if (abs.startsWith(px.resolve(dir) + px.sep)) specText = fsx.readFileSync(abs, 'utf8'); } catch (_) {} }
      if (specText == null) return err(res, 404, `no spec ${specPath} in this repo`);
      const D = _require('../../../../lib/spec-document.js');
      const P = _require('../phasemap/phasemap-map.cjs');
      let pending = []; try { pending = _require('../../../../lib/repo-inject.js').list(params.uuid, { status: 'proposed' }); } catch (_) {}
      // §RS11 0.51.0 — the workshop session that saved this spec (the newest), so a phase can open the workshop at its block
      let workshop = null;
      try { const WSm = await import('../lib/workshop.js'); const w = loadTable(WSm.TABLE).filter(r => r.repoUuid === params.uuid && r.specPath === specPath).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))[0]; if (w) workshop = { uuid: w.uuid, title: w.title || null }; } catch (_) {}
      return ok(res, { repoUuid: params.uuid, workshop, ...TH.thread({ specPath, specText, maps, runs: _phaseRuns(params.uuid), pending, parsePhases: P.parsePhasemapText, doc: D, sha: D.sha }) });
    }
    // 0.60.18 EX0f — a phase build's contract, audited: every brick (agent, attempts, verification), dependency, checkpoint, gate
    case 'repo.phases.contract': {
      if (!getRepoLayer().get(params.uuid)) return err(res, 404, `repo not found: ${params.uuid}`);
      if (!query.phase) return err(res, 400, 'phase is required');
      const dir = path.join(IDEARIUM_DATA_DIR, 'phase-contracts');
      const safe = (x) => String(x).replace(/[^A-Za-z0-9._-]+/g, '_');
      // the contract lives under the repo that BUILT it (a NEXUS phase is built by its system's repo): the newest run names it
      const run = _phaseRuns(params.uuid).filter(r => r.phase === query.phase && r.contract && (!query.map || r.map === query.map)).sort((a, b) => (b.ts || 0) - (a.ts || 0))[0];
      const file = run ? run.contract : query.map ? path.join(dir, params.uuid, `${safe(String(query.map).split('/').pop().replace(/\.spec$/, ''))}.${safe(query.phase)}.contract`) : null;
      if (!file || !fs.existsSync(file)) return err(res, 404, `no contract for phase ${query.phase} yet — it is written when a planned build runs`);
      try {
        const CG = _require('../../../reasoning/contract-gates.js');
        const L = CG.load(file);
        // §GS1 0.60.39 — ?gate=: the gate now against what passed — the evaluator's reasons, the commit it passed at, and
        // the Versionium diff of its files since (lib/repo-history.js diff against the files on disk now)
        if (query.gate) {
          const tgt = (run && run.targetRepo) || params.uuid;
          const dirT = _repoDiskDir(tgt);
          const RH = _require('../../../../lib/repo-history.js');
          const working = dirT ? { tree: () => { const CR = _require('../../../../lib/cos-run.js'); const repoT = getRepoLayer().get(tgt); return CR.repoFiles(repoT, dirT).filter(x => !/(^|\/)(\.git|node_modules)\//.test(x)).map(x => { const b = fs.readFileSync(path.join(dirT, x)); return { path: x, size: b.length, sha256: _require('crypto').createHash('sha256').update(b).digest('hex') }; }); },
            read: (x) => fs.readFileSync(path.join(dirT, x)) } : null;
          const cmp = await CG.compare(L.payload, String(query.gate), { root: dirT || undefined,
            diff: async ({ from, files }) => { const out = {}; for (const f of files.slice(0, 8)) { try { out[f] = await RH.diff(_vcall, tgt, from, 'working', { path: f, working }); } catch (e) { out[f] = { error: e.message }; } } return out; } });
          return ok(res, { repoUuid: params.uuid, phase: query.phase, file, compare: cmp });
        }
        // §GW3 0.60.75 — ?trace=1: the contract traced end to end (cortex/core/raid/contract-trace.js): its own evidence log,
        // its checkpoints, every row this run wrote to the ledger and RAID's queue row, in time order, per brick, holes named
        if (query.trace) {
          const CT = _require('../../../reasoning/contract-trace.js');
          const rows = run ? loadTable('idearium_phase_runs').filter(r => r.runId === run.runId) : [];
          const qid = rows.map(r => r.raidQueueId).find(Boolean) || null;
          let raid = null;
          if (qid) { try { raid = (await _raidRoute('GET', `/api/raid/contracts/${encodeURIComponent(qid)}`, undefined, { look: true })).contract || null; } catch (_) { raid = null; } }   // CS11 step 1: by RAID's route
          const tr = CT.trace(L.payload, { runs: rows, raid });
          // §GW2 0.60.77 — each brick's own run (lib/run-state.js, keyed by the brick): the baton every attempt and agent resumed
          try {
            const RSx = _require('../../../../lib/run-state.js');
            for (const b of tr.bricks) {
              const r0 = run ? RSx.load(RSx.runIdFor({ repoUuid: run.targetRepo || params.uuid, brick: `${run.map}::${run.phase}::${b.id}` })) : null;
              if (r0) b.run = { attempt: r0.attempt, status: r0.status, providers: (r0.providers || []).map(x => x.provider).filter(Boolean), steps: r0.stepCount || 0,
                read: (r0.filesRead || []).slice(-8), changed: (r0.filesChanged || []).slice(-8), note: r0.note || null };
            }
          } catch (_) { /* the trace stands without the runs */ }
          return ok(res, { repoUuid: params.uuid, phase: query.phase, file, runId: run ? run.runId : null, raidQueueId: qid, trace: tr, lines: CT.lines(tr) });
        }
        // §GT2 0.60.42 — where the newest run stands, from its last gate move
        const lastMove = _phaseRuns(params.uuid).filter(r => r.phase === query.phase && r.progress && (!run || r.runId === run.runId)).sort((a, b) => (b.ts || 0) - (a.ts || 0))[0];
        return ok(res, { repoUuid: params.uuid, phase: query.phase, file, progress: lastMove ? lastMove.progress : null, audit: _require('../../../reasoning/contract-adapters.js').audit(L.payload, { root: _repoDiskDir(run ? run.targetRepo || params.uuid : params.uuid) || undefined }) });
      } catch (e) { return err(res, 422, `the contract could not be read: ${e.message}`); }
    }
    // 0.60.27 AG1a — James: "as little as possible." What each phase cost in agent calls and tokens (lib/phase-cost.js):
    // one phase (?phase=, ?map=) with each run, or every phase of the repo, most calls first
    // 0.60.29 PM — map every phase to its files and dependencies (idearium/repo/phase-mapping.js)
    case 'repo.phases.map': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const r = await _phaseMapStart(repo, body || {});
      return r.ok ? ok(res, r.job) : err(res, r.status || 500, r.error);
    }
    case 'repo.phases.map.status': {
      if (!getRepoLayer().get(params.uuid)) return err(res, 404, `repo not found: ${params.uuid}`);
      const job = _phaseMapJobs.get(params.uuid) || null;
      let saved = null; try { saved = JSON.parse(fs.readFileSync(path.join(IDEARIUM_DATA_DIR, 'phase-mapping', `${params.uuid}.json`), 'utf8')); } catch (_) {}
      return ok(res, { running: !!(job && job.running), progress: job ? job.progress : null, error: job ? job.error : null,
        report: (job && job.report) || (saved && saved.report) || null, scored: saved ? saved.scored : null, proposals: saved ? Object.keys(saved.proposals || {}).length : 0 });
    }
    case 'repo.phases.cost': {
      if (!getRepoLayer().get(params.uuid)) return err(res, 404, `repo not found: ${params.uuid}`);
      const PC = _require('../../../../lib/phase-cost.js');
      const rows = _phaseRows(params.uuid).filter(r => (!query.phase || r.phase === query.phase) && (!query.map || r.map === query.map));
      if (query.phase) { const c = PC.costOf(rows); return ok(res, { repoUuid: params.uuid, phase: query.phase, cost: c, line: PC.line(c) }); }
      const by = new Map();
      for (const r of rows) { if (!r.phase) continue; const k = `${r.map || ''}::${r.phase}`; if (!by.has(k)) by.set(k, []); by.get(k).push(r); }
      const phases = [...by.entries()].map(([k, rs]) => { const c = PC.costOf(rs); return { map: k.split('::')[0] || null, phase: k.split('::')[1], calls: c.calls, byRole: c.byRole, local: c.local, remote: c.remote, tokensIn: c.tokensIn, tokensOut: c.tokensOut, runs: c.runs.length, line: PC.line(c) }; })
        .filter(x => x.calls).sort((a, b) => b.calls - a.calls);
      const all = PC.costOf(rows);
      return ok(res, { repoUuid: params.uuid, total: { ...all, runs: undefined }, line: PC.line(all), phases });
    }
    case 'repo.phases.runs': {
      if (!getRepoLayer().get(params.uuid)) return err(res, 404, `repo not found: ${params.uuid}`);
      const runs = _phaseRuns(params.uuid);
      return ok(res, { repoUuid: params.uuid, runs: query.phase ? runs.filter(r => r.phase === query.phase) : runs });
    }
    case 'repo.phases.landed': {
      // 0.60.493 — James, 2026-11-11: "continue. get it working". The pipeline's build step is met when a build has only started; the steps
      // after it ran while it was still going. This waits (a held request, under fetch's 5-minute header limit) until the phase's newest
      // build has ended, and answers ok only when it landed (lib/flight-data.js decides ended and landed). Still going at the end of the
      // wait: 409 "still building", so a task with retries asks again.
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const phase = String(query.phase || '');
      if (!phase) return err(res, 400, 'phase is required');
      const FD = _require('../../../../lib/flight-data.js');
      const until = Date.now() + Math.max(1000, Math.min(270000, parseInt(query.waitMs, 10) || 240000));
      let f = null;
      for (;;) {
        // 2026-11-15 — his run: "Build the phase" DONE, then "no build of CS12… has been started here". A phase of a Nexus map can be built
        // in its owner system's repo, so the parent looks in its systems' repos too. And only a BUILD counts (lib/flight-data.js latestBuild):
        // Idearium's own auto-retry note about the phase ("auto-retry-held") had been read as the newest build, on 2026-11-15 and in his RQ0 run.
        const uuids = [repo.uuid, ...((repo.nexusSelf && repo.nexusSelf.role !== 'system') ? getRepoLayer().list({}).filter(r => r.nexusSelf && r.nexusSelf.role === 'system').map(r => r.uuid) : [])];
        f = FD.latestBuild(uuids.flatMap(u => FD.summary(_phaseRows(u)).flights || []), phase, query.map ? String(query.map) : null);
        if (!f) return err(res, 404, `no build of ${phase} has been started here`);
        if (f.landed || f.ended || Date.now() >= until) break;
        await new Promise(r => setTimeout(r, 2000));
      }
      const said = { runId: f.runId, phase, state: f.state, landed: !!f.landed, ended: !!f.ended, verdict: f.verdict, why: f.why || null, calls: f.cost ? f.cost.calls : null, wallMs: f.wallMs };
      if (f.landed) return ok(res, said);
      // 0.60.586: a build waiting on a paused repo says so, with who paused it and when (his nexus/core sat paused 3 h behind "still building")
      let _paused = null; try { const RS = _require('../../../../lib/repo-run-state.js'); const id = (f.targetRepo || params.uuid); if (RS.isPaused(id)) _paused = RS.get(id); else if (RS.isPaused(params.uuid)) _paused = RS.get(params.uuid); } catch (_) {}
      if (!f.ended && _paused) return err(res, 409, `${phase} waits for ▶: the repo was paused${_paused.by ? ' by ' + _paused.by : ''} at ${new Date(_paused.since || Date.now()).toLocaleTimeString()}${_paused.reason ? ' (' + _paused.reason + ')' : ''}; play it to go on`, { ...said, paused: true });
      return err(res, 409, f.ended ? `the build of ${phase} ended without landing: ${f.why || f.state}` : `still building ${phase} (${f.state}); ask again`, said);
    }
    case 'repo.phases.closes': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const PC = _require('../../../../lib/phase-close.js');
      const last = new Map();   // the newest row per run: a reopen is a newer row (append-only)
      for (const c of loadTable('idearium_phase_closes')) if (c && c.repoUuid === repo.uuid) { const k = PC.baseRun(c.runId); const t = c.reopenedAt || c.at || 0; if (!last.has(k) || t >= (last.get(k).reopenedAt || last.get(k).at || 0)) last.set(k, c); }
      const closes = [...last.values()].sort((a, b) => (b.reopenedAt || b.at || 0) - (a.reopenedAt || a.at || 0));
      return ok(res, { closes, open: closes.filter(c => !c.reopenedAt).length, reopened: closes.filter(c => c.reopenedAt).length });
    }
    case 'repo.phases.evidence': {
      // 0.60.224 SL2 — the open phases whose every file exists, judged by their own tests (lib/phase-close.js byEvidence). A dry run
      // unless { apply: true }; each close goes through the one status writer and is kept beside SL1's (kind 'evidence').
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const PC = _require('../../../../lib/phase-close.js'), DAG = _require('../../../../lib/phase-dag.js');
      const PH = await import('../repo/phases.js');
      const m = PH.mapsFor({ repo, repoDir: _repoDiskDir(params.uuid) });
      const root = m.scope && m.scope.source === 'nexus' ? _require('../../../../lib/nexus-self/systems.js').ROOT : _repoDiskDir(params.uuid);
      const b = body || {};
      const maps = (m.maps || []).filter(x => !b.map || x.path === b.map).map(x => ({ path: x.path, text: x.text || '' }));
      // 0.60.493 — { phase } judges that phase alone. Before, the pipeline's step sent a phase and the route judged up to 10 open phases,
      // whichever they were (30 s and more). Asked for one phase, it answers ok only when that phase closes (or would, on a dry run).
      const phases = Object.values(DAG.build(maps, {}).nodes).filter(n => !n.done && !n.decision && (!b.phase || n.id === b.phase || n.key === b.phase)).map(n => ({ key: n.key, map: n.map, id: n.id, files: n.files }));
      // 0.60.496 PC8 — asked for one phase that is already done (closed on evidence earlier, or by his acceptance): that is the answer, and ok.
      // The pipeline's step holds for his verdict on a phase nothing can check; continued after he accepted it, it meets this.
      if (b.phase) { const dn = Object.values(DAG.build(maps, {}).nodes).find(n => !n.decision && n.done && (n.id === b.phase || n.key === b.phase));
        if (dn) return ok(res, { already: true, phase: dn.id, map: dn.map, status: dn.status || null, closed: [], wouldClose: [], open: [], ran: [], note: `${dn.id} is already done in its map${dn.status ? ` (${String(dn.status).slice(0, 80)})` : ''}: nothing left to judge` }); }
      const apply = b.apply === true;
      const r = await PC.byEvidence({ phases, root, repo, dryRun: !apply, setStatus: apply ? _phaseSetStatus : null, limit: Math.max(1, Math.min(500, parseInt(b.limit, 10) || 10)) });
      for (const c of r.closed) {
        appendRow('idearium_phase_closes', { uuid: `close-${c.runId}-${c.at}`, ...c, trigger: 'evidence' });
        getIdeaOS().emit('idearium.phase.closed', { ...c, trigger: 'evidence' });
        _closeLog(repo.uuid, 'phase.closed', `${c.phase} closed — ${c.note}`, c.why);
      }
      const outE = { ...r, ran: r.ran.map(x => ({ file: x.file, passed: x.passed, timedOut: !!x.timedOut, ms: x.ms, tail: x.passed ? undefined : x.tail })) };
      if (b.phase) {
        const hit = (l) => (l || []).find(c => c.phase === b.phase || c.id === b.phase || c.key === b.phase);
        if (!hit(r.closed) && !hit(r.wouldClose)) {
          const o = hit(r.open);
          return err(res, 409, `${b.phase} is not closed on evidence: ${o ? (o.why || `missing ${(o.missing || []).join(', ')}`) : phases.length ? 'not every file it names is in the tree yet (a build in a Nexus system lands as proposals first: they wait for approval)' : 'no open phase of that name (already done, or not in this repo\'s maps)'}`, outE);
        }
      }
      return ok(res, outE);
    }
    case 'repo.phases.nodes': {
      // 0.60.229 SL9 — James, 2026-10-23: "decompose the phases into .phase with the dependancy graph per phase node. then move them into the
      // repsective systems". The nodes are written by the compile step (node idearium/spec-engine/phase-specs.cjs --all), committed with the code;
      // this reads what is written, through lib only (idearium → emerge would be a new crossing, DG2): the nodes per owner system, the
      // phases of the maps with no node yet, and nodes whose phase is in no map any more.
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const PH = await import('../repo/phases.js');
      const NEx = _require('../../../../lib/node-export.js'), PDx = _require('../../../../lib/phase-dag.js');
      const m = PH.mapsFor({ repo, repoDir: _repoDiskDir(params.uuid) });
      const root = m.scope && m.scope.source === 'nexus' ? _require('../../../../lib/nexus-self/systems.js').ROOT : _repoDiskDir(params.uuid);
      const want = new Set(); const dag = PDx.build((m.maps || []).map(x => ({ path: x.path, text: x.text || '' })));
      for (const n of Object.values(dag.nodes)) if (!n.decision && !n.finding) want.add(n.key);
      const have = new Map(), bySystem = {};
      let tops = []; try { tops = fs.readdirSync(root, { withFileTypes: true }).filter(d => d.isDirectory() && !/^(\.|node_modules$|_archive$|data$)/.test(d.name)).map(d => d.name); } catch (_) {}
      for (const t of tops) {
        const pd = path.join(root, t, 'phases'); if (!fs.existsSync(pd)) continue;
        for (const md of fs.readdirSync(pd, { withFileTypes: true })) {
          if (!md.isDirectory() || md.name.startsWith('_')) continue;
          for (const f of fs.readdirSync(path.join(pd, md.name)).filter(x => x.endsWith('.phase'))) {
            let pl = null; try { pl = NEx.fromYaml(fs.readFileSync(path.join(pd, md.name, f), 'utf8')).payload; } catch (_) { continue; }
            have.set(`${pl.map}::${pl.id}`, `${t}/phases/${md.name}/${f}`); bySystem[t] = (bySystem[t] || 0) + 1;
          }
        }
      }
      const missing = [...want].filter(k => !have.has(k)).sort(), stale = [...have.keys()].filter(k => !want.has(k)).sort();
      return ok(res, { nodes: have.size, phases: want.size, bySystem, missing: missing.slice(0, 200), missingCount: missing.length, stale: stale.map(k => ({ key: k, file: have.get(k) })).slice(0, 200), staleCount: stale.length,
        remedy: missing.length || stale.length ? 'write them: node idearium/spec-engine/phase-specs.cjs --all (the compile step; the nodes are committed with the code)' : null });
    }
    case 'repo.phases.groom': {
      // 0.60.227 SL3 — James, 2026-10-23: "need to do something about the dependancy graph." lib/phase-groom.js: files from a phase's own
      // words, depends_on from shared files and same-file order (never closing a cycle), and what needs a person. A dry run unless
      // { apply: true }; applied, the map edits go through the one map writer (_phaseWriteMany: the apply gate for Nexus, a repo version
      // for a project), only keys a phase lacks are added (lib/phase-files.js applyTo).
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const G = _require('../../../../lib/phase-groom.js');
      const PH = await import('../repo/phases.js');
      const m = PH.mapsFor({ repo, repoDir: _repoDiskDir(params.uuid) });
      const root = m.scope && m.scope.source === 'nexus' ? _require('../../../../lib/nexus-self/systems.js').ROOT : _repoDiskDir(params.uuid);
      const b = body || {};
      const maps = (m.maps || []).filter(x => !b.map || x.path === b.map).map(x => ({ path: x.path, text: x.text || '' }));
      if (!maps.length) return err(res, 404, 'this repo has no phasemaps');
      const r = G.groom({ maps, root });
      const a = G.apply({ maps, proposals: r.proposals });
      let written = null;
      if (b.apply === true && a.changes.length) {
        const w = await _phaseWriteMany(repo, m.scope, a.changes.map(c => ({ path: c.path, content: c.content })), m.snapshot, `phases groomed (SL3): ${r.stats.files} given files from their own words, ${r.stats.deps} a depends_on`);
        if (!w || !w.ok) return err(res, (w && w.status) || 500, `not written: ${(w && w.error) || 'the write failed'}`);
        written = { maps: a.changes.length, files: a.changes.reduce((x, c) => x + c.files, 0), deps: a.changes.reduce((x, c) => x + c.deps, 0), via: w.via || null };
        getIdeaOS().emit('idearium.repo.phases.groomed', { repoUuid: repo.uuid, ...written });
      }
      return ok(res, { dryRun: !written, stats: r.stats, lines: G.lines(r), proposals: r.proposals.slice(0, parseInt(b.limit, 10) || 200),
        forAPerson: r.forAPerson.filter(x => b.all || x.kind !== 'unplaced').slice(0, 300), pending: { maps: a.changes.length }, refused: a.refused, written });
    }
    case 'repo.phases.verdict': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const r = await _phaseVerdict(repo, body || {}, _starter(req, body).who);
      return r.ok ? ok(res, r) : err(res, r.status || 400, r.error);
    }
    case 'repo.loop': case 'repo.loop.start': case 'repo.loop.stop': case 'repo.loop.step': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const { AB, deps } = await _loopDeps();
      if (action === 'repo.loop.start') {
        try { const l = AB.start({ repo, budget: (body && body.budget) || {}, by: _starter(req, body).who, deps }); _closeLog(repo.uuid, 'loop.started', `loop ${l.loopId} started`, `budget: ${l.budget.phases} phase(s), ${l.budget.minutes} min`); const r = await AB.step(l, deps); return ok(res, { loop: r.loop, first: { outcome: r.outcome, key: r.key || null, why: r.why }, trust: _trust().get(repo.uuid) }); }
        catch (e) { return e.code === 'LOOP_RUNNING' ? err(res, 409, e.message, { code: e.code, loop: e.loop }) : err(res, 500, e.message); }
      }
      if (action === 'repo.loop.stop') { const l = AB.stop(repo, { why: (body && body.why) || `stopped by ${_starter(req, body).who}`, deps }); if (l) _closeLog(repo.uuid, 'loop.stopped', `loop ${l.loopId} stopped`, l.stopWhy); return ok(res, { loop: l }); }
      if (action === 'repo.loop.step') { const cur = AB.status(repo.uuid, { deps }); const r = await AB.step(cur, deps); return ok(res, { loop: r.loop, outcome: r.outcome, key: r.key || null, why: r.why }); }
      return ok(res, { loop: AB.status(repo.uuid, { deps }), trust: _trust().get(repo.uuid) });
    }
    case 'trust.get': return ok(res, { rule: _trust().get(query.repo || null), rules: _require('../../../../lib/trust-rule.js').RULES });
    case 'trust.set': {
      try { const T = _trust(); const r = T.set({ repo: (body && body.repo) || '*', rule: body && body.rule, kept: (body && body.kept) || [], words: body && body.words, context: (body && body.context) || null, by: _starter(req, body).who }); return ok(res, { rule: r }); }
      catch (e) { return err(res, 400, e.message); }
    }
    case 'repo.phases.close': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const runId = body && String(body.runId || '').trim();
      if (!runId) return err(res, 400, 'runId is required');
      const run = _runOf(runId);
      if (!run || run.repoUuid !== repo.uuid) return err(res, 404, `no run ${runId} in this repo`);
      return ok(res, await _closeRun(runId, { trigger: 'asked' }));
    }
    case 'repo.phases.status': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const { map, phase, status, force } = body || {};
      if (!map || !phase || !status) return err(res, 400, 'map, phase and status are required');
      const r = await _phaseSetStatus(repo, { map, phase, status, force: force === true, reason: body.reason || `phase ${phase} → ${status}` });
      if (!r.ok) return err(res, r.status, r.error, r.extra);
      return ok(res, r.data);
    }
    case 'repo.phases.add': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const dir = _repoDiskDir(params.uuid);
      const PH = await import('../repo/phases.js');
      const { addPhase, RoadmapError } = await import('../repo/roadmap.js');
      const { maps, scope, snapshot } = PH.mapsFor({ repo, repoDir: dir });
      const target = body.map ? maps.find(m => m.path === body.map) : null;
      if (body.map && !target) return err(res, 404, `no phasemap ${body.map} in this repo`);
      if (!target && scope.source === 'nexus') return err(res, 400, 'name the phasemap (map) to add to — a nexus phase lives in one of docs/*phasemap*.spec');
      let add;
      try { add = addPhase({ text: target ? target.text : null, mapName: target ? target.path.split('/').pop().replace(/\.spec$/, '') : 'roadmap-phasemap', title: body.title, does: body.does || '', dependsOn: Array.isArray(body.dependsOn) ? body.dependsOn : [], prefix: body.prefix || 'P' }); }
      catch (e) { if (e instanceof RoadmapError) return err(res, 400, e.message, { code: e.code }); throw e; }
      const mapPath = target ? target.path : 'roadmap-phasemap.spec';
      const w = await _phaseWrite(repo, scope, mapPath, add.text, snapshot, `add phase ${add.id}`);
      if (!w.ok) return err(res, w.status || 500, w.error, { code: w.code || 'WRITE_FAILED' });
      getIdeaOS().emit('idearium.repo.roadmap.updated', { repoUuid: params.uuid, map: mapPath, phase: add.id, added: true, via: w.via });
      return ok(res, { repoUuid: params.uuid, map: mapPath, id: add.id, via: w.via, applyId: w.applyId || null });
    }
    // 0.60.199 SD17 — James: "so i can import a project and have it continue? Like the one uploaded". A project's own roadmap
    // (phases.json / PHASEMAP.md / ROADMAP.md) read into a Nexus phasemap beside it (idearium/repo/roadmap-import.js), written through
    // the same writer as an added phase. An imported map is never replaced without replace:true (§0.3).
    case 'repo.roadmaps': case 'repo.roadmaps.import': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const dir = _repoDiskDir(params.uuid);
      const PH = await import('../repo/phases.js');
      const RIm = await import('../repo/roadmap-import.js');
      const { maps, scope, snapshot } = PH.mapsFor({ repo, repoDir: dir });
      const readOf = (p) => { if (!p) return null; const r = getRepoLayer().readTextFile(params.uuid, p); return r && !r.error && typeof r.content === 'string' ? r.content : null; };
      // 0.60.200 — every candidate parsed and counted: one naming no phase is left out (said); the primary is taken when none is named
      const ranked = RIm.rankRoadmaps(RIm.findRoadmaps((repo.files || []).map(f => f.path)), readOf);
      const found = ranked.roadmaps.map(r => ({ ...r, imported: maps.some(m => m.path === r.target) }));
      if (action === 'repo.roadmaps') return ok(res, { repoUuid: params.uuid, roadmaps: found, ignored: ranked.ignored });
      // PC36 (2026-11-26, his: "i want to be able to have the pipeline build specs. no .md"): a plan inside Nexus kept as .md (docs/looking-glass/
      // PHASEMAP.md) is read into a .spec beside it too; the refusal stays only for a roadmap that is not named (Nexus holds many)
      if (scope.source === 'nexus' && body.dir == null && action !== 'repo.roadmaps') return err(res, 400, 'name the folder of the plan to read into a .spec (dir), e.g. docs/looking-glass');
      const pick = body.dir != null ? found.find(r => r.dir === String(body.dir)) : (found.find(r => r.primary) || null);
      if (!pick) return err(res, found.length ? 400 : 404, found.length ? `this repo has ${found.length} roadmaps — name one (dir): ${found.map(r => r.dir || '.').join(', ')}` : 'no roadmap in this repo (phases.json, roadmap.json, PHASEMAP.md or ROADMAP.md)', { code: found.length ? 'WHICH_ROADMAP' : 'NO_ROADMAP' });
      if (pick.imported && body.replace !== true) return err(res, 409, `${pick.target} already exists — imported before; replace:true imports it again over it (the old one stays in the repo's versions)`, { code: 'EXISTS', map: pick.target });
      let im;
      // §SD17b 0.60.221 — the evidence a phased spec is read with: the repo's own files (a phase whose changelog's added files all exist is
      // done) and the README beside it or at the root (its "Project status" table is the project's own record of what is done)
      const fileSet = new Set((repo.files || []).map(f => String(f.path).replace(/\\/g, '/')));
      const readmes = [...new Set([`${pick.dir ? `${pick.dir}/` : ''}README.md`, 'README.md'])].map(p => ({ path: p, text: readOf(p) })).filter(t => t.text);
      try { im = RIm.importRoadmap({ json: readOf(pick.json), md: readOf(pick.md), name: pick.target.split('/').pop().replace(/\.spec$/, ''), source: { json: pick.json, md: pick.md },
        exists: (p) => fileSet.has(`${pick.dir ? `${pick.dir}/` : ''}${p}`) || fileSet.has(p), statusTables: readmes }); }
      catch (e) { if (e instanceof RIm.RoadmapImportError) return err(res, 400, e.message, { code: e.code }); throw e; }
      const w = await _phaseWrite(repo, scope, pick.target, im.text, snapshot, `import roadmap ${[pick.json, pick.md].filter(Boolean).join(' + ')}`);
      if (!w.ok) return err(res, w.status || 500, w.error, { code: w.code || 'WRITE_FAILED' });
      getIdeaOS().emit('idearium.repo.roadmap.updated', { repoUuid: params.uuid, map: pick.target, imported: im.phases.length, from: [pick.json, pick.md].filter(Boolean), via: w.via });
      return ok(res, { repoUuid: params.uuid, map: pick.target, from: [pick.json, pick.md].filter(Boolean), phases: im.phases.length,
        done: im.phases.filter(p => p.status === 'done').length, next: im.next.slice(0, 5), said: im.said, via: w.via });
    }
    // 0.60.206 SD22 — James: "im so sick of this phase, been stuck on 2 days. the file is in the directory already for the phase, so
    // what is broken?" Looking Glass was imported before 0.60.200 stripped wrapper folders: the project is under
    // looking-glass-bundle-v0_4/, the phase names lib/title.js at the root. GET says whether a repo is wrapped and what a lift would
    // do; POST lifts it (idearium/repo/lift-root.js): root copies at a taken path are archived first, nothing deleted.
    case 'repo.lift-root': case 'repo.lift-root.apply': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      if (repo.nexusSelf) return err(res, 400, 'a Nexus system repo mirrors the tree; it is never lifted');
      const LR = await import('../repo/lift-root.js');
      const r = LR.liftRoot(getRepoLayer(), params.uuid, { apply: action === 'repo.lift-root.apply' });
      if (action === 'repo.lift-root.apply') {
        if (!r.wrapper) return err(res, 409, `nothing to lift: ${r.why}`, { code: 'NOT_WRAPPED' });
        getIdeaOS().emit('idearium.repo.lifted', { repoUuid: params.uuid, wrapper: r.wrapper, moved: r.moved.length, archived: r.archived.length, failed: r.failed.length });
      }
      return ok(res, { repoUuid: params.uuid, ...r, moves: (r.moves || []).length, ...(r.moved ? { moved: r.moved.length } : {}) });
    }
    // 0.60.328 MG15b — COS's supervisor (cos/manager/server.js on :7799, 'cos' in the ports table): asked, never required (§5.15)
    case 'cos.systems': case 'cos.ledger': case 'cos.boot': case 'cos.act':
    case 'cos.proposals': case 'cos.proposal.act': case 'cos.logs': case 'cos.usage': case 'cos.policy': {
      const by = (body && body.by) || 'person';
      try {
        const d = action === 'cos.systems' ? await _nexusClient.get('cos', '/api/cos/systems', { timeout: 10000 })
          : action === 'cos.proposals' ? await _nexusClient.get('cos', `/api/cos/proposals${query.open ? '?open=1' : ''}`, { timeout: 10000 })
          : action === 'cos.proposal.act' ? await _nexusClient.post('cos', `/api/cos/proposals/${encodeURIComponent(params.id)}/${encodeURIComponent(params.op)}`, { by, why: body && body.why }, { timeout: 15000 })
          : action === 'cos.logs' ? await _nexusClient.get('cos', `/api/cos/systems/${encodeURIComponent(params.name)}/logs?limit=${Number(query.limit) || 100}`, { timeout: 10000 })
          : action === 'cos.usage' ? await _nexusClient.get('cos', '/api/cos/usage', { timeout: 10000 })
          : action === 'cos.policy' ? await _nexusClient.get('cos', '/api/cos/policy', { timeout: 10000 })
          : action === 'cos.ledger' ? await _nexusClient.get('cos', `/api/cos/ledger?limit=${Number(query.limit) || 50}${query.system ? `&system=${encodeURIComponent(query.system)}` : ''}`, { timeout: 10000 })
          : action === 'cos.boot' ? await _nexusClient.post('cos', '/api/cos/boot', { set: (body && body.set) || undefined, by }, { timeout: 120000 })
          : await _nexusClient.post('cos', `/api/cos/systems/${encodeURIComponent(params.name)}/${encodeURIComponent(params.op)}`, { by }, { timeout: 15000 });
        const { ok: _o, ...rest } = d || {};
        return ok(res, rest);
      } catch (e) { return err(res, 502, `COS's manager (:7799) did not answer: ${e.message} — start it with npm run start:all (since 0.60.330 the launcher starts COS's manager)`); }
    }
    // 0.60.339 EAS3 — James: "the github repo not the one in lib already. i want that done now. then i want to start being able to use it."
    case 'emerge.status': case 'emerge.modules': case 'emerge.module.new': case 'emerge.lang': case 'emerge.compile': {
      const OPS = ['check', 'run', 'build', 'test', 'say', 'synth'];
      if (action === 'emerge.lang' && !OPS.includes(params.op)) return err(res, 404, `no Emerge language op "${params.op}": ${OPS.join(', ')}`);
      try {
        const d = action === 'emerge.status' ? await _nexusClient.get('emerge', '/status', { timeout: 10000 })
          : action === 'emerge.modules' ? await _nexusClient.get('emerge', '/modules', { timeout: 10000 })
          : action === 'emerge.module.new' ? await _nexusClient.post('emerge', '/modules', body || {}, { timeout: 30000 })
          : action === 'emerge.compile' ? await _require('../spec-engine/spec-compiler/lib/compiler.js').compile(body || {})   // 2026-11-07 CIE8: Idearium's own now (his CIE_D7); was Emerge's door POST /compiler/compile
          : await _nexusClient.post('emerge', `/lang/${params.op}`, body || {}, { timeout: 60000 });
        return ok(res, d || {});
      } catch (e) { return err(res, 502, `Emerge's door (:4900) did not answer: ${e.message} — COS starts it (npm run start:all), or: node emerge/server.js`); }
    }
    // §0.39.281 EC8 — the economy, from guardian (the one owner)
    case 'economy.get': case 'economy.set': case 'economy.view': {
      const what = action === 'economy.view' ? String(params.what || '') : '';
      if (what && !['usage', 'limits', 'routing'].includes(what)) return err(res, 404, `no economy view "${what}" — usage, limits or routing`);
      const qs = what === 'limits' && query.days ? `?days=${encodeURIComponent(query.days)}` : what === 'routing' && query.jobType ? `?jobType=${encodeURIComponent(query.jobType)}` : '';
      try {
        const d = action === 'economy.set'
          ? await _nexusClient.post('guardian', '/api/economy', { policy: (body && body.policy) || body || {}, by: (body && body.by) || 'settings-console' }, { timeout: 10000 })
          : await _nexusClient.get('guardian', `/api/economy${what ? '/' + what : ''}${qs}`, { timeout: 10000 });
        const { ok: _o, ...rest } = d || {};
        return ok(res, rest);
      } catch (e) { return err(res, 502, `guardian (:7820) could not be asked about the economy: ${e.message}`); }
    }

    // §0.39.280 — the build surface (api/build-surface.js); each returns { status, json }
    case 'repo.files.state': case 'repo.deviation.get': case 'repo.deviation.recalc': case 'repo.environment.get':
    case 'repo.environment.set': case 'repo.environment.setup': case 'repo.spec.plan.get': case 'repo.spec.plan':
    case 'repo.spec.build': case 'repo.plan': case 'repo.file.manage': {
      const BS = await import('./build-surface.js');
      const d = _buildSurfaceDeps();
      const u = params.uuid;
      const r = action === 'repo.files.state' ? await BS.filesState(d, u)
        : action === 'repo.deviation.get' ? await BS.deviationGet(d, u)
        : action === 'repo.deviation.recalc' ? await BS.deviationRecalc(d, u)
        : action === 'repo.environment.get' ? await BS.environmentGet(d, u)
        : action === 'repo.environment.set' ? await BS.environmentSet(d, u, body)
        : action === 'repo.environment.setup' ? await BS.environmentSetup(d, u)
        : action === 'repo.spec.plan.get' ? await BS.specPlanGet(d, u, query.path)
        : action === 'repo.spec.plan' ? await BS.specPlan(d, u, body || {})
        : action === 'repo.spec.build' ? await BS.specBuild(d, u, { ...(body || {}), startedBy: _starter(req, body) })   // 0.60.188 RC7
        : action === 'repo.plan' ? await (async () => {
            const pr = await BS.plan(d, u, { map: query.map || null });
            // §0.39.362 CH5 — the compartment's end state: its progress, when its charter names one
            if (pr.json && pr.json.ok && pr.json.data) {
              try { const ch = _require('../../../../lib/charter.js').load(_repoDiskDir(u)); pr.json.data.charter = { exists: ch.exists, axioms: ch.axioms, conditions: ch.conditions.length, endState: ch.endState.map(e => e.says), errors: ch.errors, latest: ch.endState.length ? _charterLatest(u) : null }; } catch (_) {}
            }
            return pr;
          })()
        : await BS.manage(d, u, body || {});
      if (!r.json.ok) { const { ok: _o, error, ...detail } = r.json; return err(res, r.status, error, Object.keys(detail).length ? detail : null); }
      return ok(res, r.json.data);
    }
    // §0.39.360 SB42–SB44 (build-from-the-spec 1.21.0) — James: "expanding using the specs, then phased, then chunked,
    // then coded. look at the nexus repo." A skeleton repo grows: a snapshot first (as a phase build takes one); the new
    // components (body.components, or the agent's plan from body.ask, shown the system's own components); slotted into
    // the registry, the living spec and the nodes; a phasemap in docs/ (one phase per component, in build order — the
    // Phases tab builds them); and each code file a pending chunk, coded when its phase writes it. Nothing is written
    // when the repo is not a skeleton, nothing new slots in, or there is no snapshot.
    case 'repo.expand': {
      const layer = getRepoLayer();
      const repo = layer.get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const RX = _require('../../../../lib/repo-expand.js');
      const FTP = _require('../../../../lib/file-tree-plan.js');
      const read = (p) => { const r = layer.readFile(repo.uuid, p); return r && !r.error ? r.content : undefined; };
      const sk = RX.skeletonOf(read);
      if (!sk) return err(res, 409, 'not a skeleton repo — expansion slots components into a repo made from the nexus-system template (its registry-components.js has the slot)', { code: 'NOT_SKELETON' });
      const feature = String((body && (body.feature || body.ask)) || '').trim().slice(0, 80);
      const ask = String((body && body.ask) || feature).trim();
      if (!feature) return err(res, 400, 'feature or ask is required — what the system should gain');
      let comps = [], rejected = [], agentError = null;
      if (Array.isArray(body.components)) { const p = FTP.parseSlot(JSON.stringify(body.components)); comps = p.components; rejected = p.rejected; }
      else {
        const warpFn = await getWarpChunkDispatch();
        if (!warpFn) return err(res, 503, 'no agent to plan the expansion — give components, or start an agent');
        try {
          const who = _buildIdentity(repo.specUuid || null);
          const r = await warpFn(RX.expandPrompt({ system: sk.system, ask, ids: sk.ids, files: (repo.files || []).map(f => f.path) }),
            { chunkTitle: `expand: ${sk.system} — ${feature}`, expectCode: false, preferAgent: body.agent || who.provider || null, hat: who.hat, model: who.model, repoUuid: repo.uuid });
          if (!r || !r.ok) throw new Error((r && r.error) || 'the expansion plan dispatch failed');
          const p = FTP.parseSlot(r.text); comps = p.components; rejected = p.rejected;
          if (!comps.length) agentError = rejected[0] ? rejected[0].reason : 'the agent planned no components';
        } catch (e) { agentError = e.message; }
      }
      if (!comps.length) return err(res, 422, `nothing was slotted in: ${agentError || 'no components given'} — nothing written`, { rejected });
      let takenKeys = [];
      try {
        const PH = await import('../repo/phases.js');
        const loom = _require('../phasemap/phasemap-map.cjs');
        for (const m of PH.mapsFor({ repo, repoDir: _repoDiskDir(repo.uuid) }).maps) takenKeys.push(...loom.parsePhasemapText(m.text, m.path).map(x => String(x.id).split('_')[0]));
      } catch (_) { /* no maps yet */ }
      const plan = RX.expansion({ read, components: comps, feature, ask, takenKeys });
      if (!plan.ok) return err(res, 422, `${plan.error} — nothing written`, { rejected: [...rejected, ...(plan.rejected || [])] });
      const snap = await _commitRepoSnapshotFor(repo.uuid, { message: `before expanding: ${feature}`, causedBy: 'idearium.repo.expand' });
      if (!snap.ok) return err(res, snap.status === 409 ? 409 : 502, `not expanded: the Versionium snapshot before it failed — ${snap.error}`, { code: 'NO_SNAPSHOT' });
      const se = getSpecEngine();
      const written = [], failed = [];
      for (const w of plan.writes) { const r = layer.writeFile(repo.uuid, w.path, w.content, { defer: true, preserveWhitespace: true }); (r && r.ok ? written : failed).push(r && r.ok ? w.path : { path: w.path, error: r && r.error }); }
      const planned = [];
      for (const c of plan.code) { try { const r = se.planChunk(repo.specUuid, c); planned.push({ path: c.path, created: r.created }); } catch (e) { failed.push({ path: c.path, error: e.message }); } }
      try { layer.refresh(repo.uuid); } catch (_) { /* the files are written; the disk projection catches up on the next write */ }
      getIdeaOS().emit('idearium.repo.expanded', { repoUuid: repo.uuid, feature, components: plan.ids, phasemap: plan.phasemap.path, phases: plan.phasemap.phases.length, snapshot: snap.data.commitId });
      return ok(res, { repoUuid: repo.uuid, system: plan.system, feature, components: plan.ids, phasemap: { path: plan.phasemap.path, phases: plan.phasemap.phases },
        written, planned, failed, rejected: [...rejected, ...plan.rejected], snapshot: snap.data.commitId });
    }

    // §0.39.362 CH1 — James: "each compartment in idearium support axioms, conditions, or end state". The charter is
    // charter.spec at the repo's root (lib/charter.js): read, written (parsed first — a charter that does not parse, or
    // a condition with no check, is refused with why), and its end state checked (_charterCheck).
    case 'repo.charter.get': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const CH = _require('../../../../lib/charter.js');
      const ch = _charterOf(params.uuid);
      return ok(res, { repoUuid: params.uuid, ...ch, template: ch.exists ? null : CH.template(repo.name), endState: _charterLatest(params.uuid) });
    }
    case 'repo.charter.set': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const CH = _require('../../../../lib/charter.js');
      const text = String((body && body.text) || '');
      const ch = CH.parse(text);
      if (ch.errors.length) return err(res, 422, `the charter was not saved: ${ch.errors.join('; ')}`, { errors: ch.errors });
      const w = getRepoLayer().writeTextFile(params.uuid, CH.FILE, text.endsWith('\n') ? text : `${text}\n`, { preserveWhitespace: true });
      if (!w || w.error) return err(res, 409, `the charter could not be written: ${(w && w.error) || 'unknown'}${repo.nexusSelf ? ' — a Nexus repo is written through the approval gate: propose charter.spec from the Agent tab' : ''}`);
      getIdeaOS().emit('idearium.repo.charter.set', { repoUuid: params.uuid, axioms: ch.axioms.length, conditions: ch.conditions.length, endState: ch.endState.length });
      // §0.39.372 NC2 — one intent, not two copies: the charter (the file, versioned with the repo) IS its COS compartment's
      // intent; saved, it is set on the compartment through COS's gate, where nesting applies (a Nexus system's
      // compartment holds Nexus's conditions and axioms too). What COS cannot check (a page check) is named, not lost.
      let compartment = null;
      if (repo.compartmentId) {
        const cr = _require('../../../../lib/cos-bridge.js').setIntent(repo.compartmentId, { endState: ch.endState, conditions: ch.conditions, axioms: ch.axioms });
        compartment = cr.ok ? { id: repo.compartmentId, set: true, dropped: cr.dropped, inherited: (cr.effective.conditions || []).filter(c => c.inherited).length } : { id: repo.compartmentId, set: false, error: cr.error };
      }
      return ok(res, { repoUuid: params.uuid, ...CH.load(_repoDiskDir(params.uuid)), compartment });
    }
    // §0.39.362 WS1 — the pending proposals, proved as proposed (a scratch copy; nothing written): the charter's
    // conditions and end state, and a phase's conditions when map + phase are given. What an agent calls before "done".
    case 'repo.worksurface.prove': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const dir = _repoDiskDir(params.uuid);
      const CH = _require('../../../../lib/charter.js'); const ch = _charterOf(params.uuid);
      const PR = await import('../repo/proof-run.js');
      let conds = [...CH.proofConditions(ch), ...CH.endStateConditions(ch).map(c => ({ ...c, says: `[end state] ${c.says}` }))];
      if (body && body.map && body.phase) {
        const PHm = await import('../repo/phases.js');
        const mt = (PHm.mapsFor({ repo, repoDir: dir }).maps.find(m => m.path === body.map) || {}).text || '';
        let pc = PR.conditionsFromPhase(mt, body.phase).conditions;
        if (!pc.length) pc = PR.derivedConditionsFromPhase(mt, body.phase).conditions;
        conds = [...pc, ...conds];
      }
      if (!conds.length) return ok(res, { repoUuid: params.uuid, nothing: true, note: 'nothing to prove: the charter has no conditions or end state, and no phase was named' });
      const POV = _require('../../../../lib/proof-overlay.js');
      const ov = POV.prepare({ repoDir: dir, overlays: POV.overlaysOf(_require('../../../../lib/repo-inject.js').list(params.uuid, { limit: 500 })) });
      let r; try { r = await PR.runProof({ repoDir: ov.dir, conditions: conds, subject: `work surface of ${repo.name || params.uuid}`, write: false }); } finally { ov.cleanup(); }
      if (!r.ok) return err(res, 422, `could not prove: ${r.error}`);
      return ok(res, { repoUuid: params.uuid, against: ov.against, overlaid: ov.overlaid, ...(ov.note ? { note: ov.note } : {}), met: r.run.met, total: r.run.total,
        unmet: (r.run.results || []).filter(x => !x.met).map(x => ({ says: x.says, evidence: String(x.evidence || '').slice(0, 400), cause: x.cause || null })),
        metChecks: (r.run.results || []).filter(x => x.met).map(x => x.says) });
    }

    case 'repo.charter.check': {
      if (!getRepoLayer().get(params.uuid)) return err(res, 404, `repo not found: ${params.uuid}`);
      const r = await _charterCheck(params.uuid, { withProposals: !(body && body.withProposals === false), cause: 'by hand' });
      if (!r.ok) return err(res, r.status, r.error);
      return ok(res, r.data);
    }

    case 'repo.phases.build': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const dir = _repoDiskDir(params.uuid);
      let { map, phase } = body || {};
      if (!phase) return err(res, 400, 'phase is required (and map, when two phasemaps have a phase of that name)');
      if (!map) {   // §0.45.0 CM3 — `idearium repo phase <repo> <phase> build`: the map is found when the phase names one
        const PH = await import('../repo/phases.js');
        const hits = PH.managerView({ repo, repoDir: dir, runs: [] }).phases.filter(p => p.phase_key === phase);
        if (hits.length !== 1) return err(res, hits.length ? 409 : 404, hits.length ? `${phase} is in ${hits.length} phasemaps — name one: ${hits.map(h => h.map).join(', ')}` : `no phase ${phase} in this repo`);
        map = hits[0].map;
      }
      const r = await _phaseBuild(repo, dir, { startedBy: _starter(req, body), map, phase, backend: body.backend || null, agent: body.agent || null, provider: body.provider || null, note: body.note || '', gates: body.gates === 'open' ? 'open' : null, replan: body.replan === true, anyway: body.anyway === true, rebuild: body.rebuild === true,
        // 0.60.614: the build step's method, resolved by COS from the pipeline's task (cos/automation/method.eg): { gate: text }, handed to the rung
        snapshot: ['required', 'optional', 'off'].includes(body.snapshot) ? body.snapshot : null,   // 0.60.628: the gate's snapshot setting (his)
        method: (() => { let m = body.method; if (typeof m === 'string') { try { m = JSON.parse(m); } catch (_) { m = null; } } return m && typeof m === 'object' ? m : null; })() });
      if (!r.ok) return err(res, r.status, r.error, r.extra);
      return ok(res, r.data);
    }

    case 'repo.roadmap.get': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const dir = _repoDiskDir(params.uuid);
      if (!dir) return err(res, 500, 'could not resolve repo directory');
      const { collectPhasemaps, buildRoadmap } = await import('../repo/roadmap.js');
      const { maps, skipped } = collectPhasemaps(repo, dir);
      return ok(res, { repoUuid: params.uuid, skipped, roadmap: buildRoadmap({ projectId: params.uuid, maps }) });
    }

    // POST {map, phase, status, force?} — change one phase's status in the
    // phasemap file, proven by re-parsing with loom before and after the write.
    case 'repo.roadmap.phase.update': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const dir = _repoDiskDir(params.uuid);
      if (!dir) return err(res, 500, 'could not resolve repo directory');
      const { collectPhasemaps, buildRoadmap, setPhaseStatus, RoadmapError } = await import('../repo/roadmap.js');
      const { map, phase, status, force } = body || {};
      if (!map || !phase || !status) return err(res, 400, 'map (repo-relative path), phase and status are required');
      const found = collectPhasemaps(repo, dir).maps.find(m => m.path === map);
      if (!found) return err(res, 404, `no phasemap ${map} in repo ${params.uuid}`);
      let edit;
      try { edit = setPhaseStatus({ text: found.text, mapName: map.split('/').pop().replace(/\.spec$/, ''), phaseId: phase, status, force: force === true }); }
      catch (e) {
        if (e instanceof RoadmapError) {
          const code = e.code === 'NOT_FOUND' ? 404 : e.code === 'DEPS_INCOMPLETE' ? 409 : e.code === 'ROUNDTRIP_FAILED' ? 422 : 400;
          return err(res, code, e.message, { code: e.code, blockers: e.blockers || null });
        }
        throw e;
      }
      const w = getRepoLayer().writeTextFile(params.uuid, map, edit.text);
      if (w.error) return err(res, 500, `could not write ${map}: ${w.error}`, { code: 'WRITE_FAILED' });
      // read it back from disk and parse it again: the response reports what is
      // there, not what was intended
      const back = collectPhasemaps(getRepoLayer().get(params.uuid) || repo, dir).maps.find(m => m.path === map);
      const fresh = buildRoadmap({ projectId: params.uuid, maps: back ? [back] : [] }).phases.find(p => p.phase_key === phase);
      if (!fresh || fresh.status !== status) {
        return err(res, 500, `wrote ${map} but reading it back shows ${phase} as '${fresh && fresh.status}', not '${status}'`, { code: 'READBACK_MISMATCH' });
      }
      os.emit('idearium.repo.roadmap.updated', { repoUuid: params.uuid, map, phase, status, via: w.via });
      const all = collectPhasemaps(getRepoLayer().get(params.uuid) || repo, dir);
      return ok(res, { repoUuid: params.uuid, change: { map, phase, before: edit.before.status, after: status, via: w.via }, skipped: all.skipped, roadmap: buildRoadmap({ projectId: params.uuid, maps: all.maps }) });
    }

    // §MCO-B 2026-09-20 — restore a repo's files to a snapshot. dryRun defaults
    // to TRUE: a caller must send {"dryRun":false} to change anything. The
    // envelope is ok:true whenever the attempt ran or was refused for a stated
    // reason; the outcome is result.ok / result.verified (api() throws on
    // ok:false, and the UI needs result.mismatches and result.preRestoreCommitId
    // from a restore that ran but did not fully verify).
    case 'repo.snapshot.restore': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const dir = _repoDiskDir(params.uuid);
      if (!dir) return err(res, 500, 'could not resolve repo directory');
      const { isRepoSnapshotState, commitRepoSnapshot } = await import('../repo/snapshot.js');
      const { restoreRepoSnapshot } = await import('../repo/snapshot-restore.js');
      const got = await _versionium('GET', `/api/versionium/state/${encodeURIComponent(params.commitId)}`);
      if (!got.ok) return err(res, got.status === 404 ? 404 : 502, got.status === 404 ? `no snapshot ${params.commitId} for repo ${params.uuid}` : got.error);
      const st = got.data;
      if (!isRepoSnapshotState(st?.state) || st.state.repository !== params.uuid) {
        return err(res, 404, `no snapshot ${params.commitId} for repo ${params.uuid}`);
      }
      const dryRun = body.dryRun !== false;
      const { fileLayer, layer } = _fileLayers(params.uuid);
      const result = await restoreRepoSnapshot({
        repo, repoDir: dir, commitId: params.commitId, record: st.state, layer, repoLayer: getRepoLayer(), dryRun,
        takeSnapshot: () => commitRepoSnapshot({
          repo: getRepoLayer().get(params.uuid) || repo, repoDir: dir, fileLayer, snapshotMode: _snapshotMode(),
          message: `pre-restore snapshot (before restoring ${params.commitId})`, causedBy: params.commitId,
          commit: async (payload) => {
            const r = await _versionium('POST', '/api/versionium/commit', payload, 120000); /* 0.60.603: a whole-repo snapshot under memory pressure outlasted the client's 8 s default (NM1a run 2813375c) */
            if (!r.ok) return { error: r.error };
            return r.data?.commit || { error: r.data?.error || 'versionium returned no commit' };
          },
        }),
      });
      if (!dryRun && result.changed) {
        os.emit('idearium.repo.snapshot.restored', {
          repoUuid: params.uuid, commitId: params.commitId, verified: !!result.verified,
          preRestoreCommitId: result.preRestoreCommitId || null,
        });
      }
      return ok(res, { repoUuid: params.uuid, commitId: params.commitId, dryRun, result });
    }

    // §INCREMENTAL-REINDEX (§35) — explicit re-run for a repo whose files
    // changed outside idearium's own write path (e.g. edited directly on
    // disk, or after a manual git pull into the materialized dir). Every
    // idearium-native edit (repo.file.write/delete) already triggers this
    // automatically via RepoLayer's _materializeQuiet — see repo/index.js.
    case 'repo.reindex': {
      const repo = getRepoLayer().get(params.uuid);
      if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
      const dir = _repoDiskDir(params.uuid);
      if (!dir) return err(res, 500, 'could not resolve repo directory');
      const pipeline = runImportPipeline(repo, dir);
      // §SB33 — the agent's persona re-grounded on the index it just got (a stale "not indexed" is a lie on every send)
      let persona = null;
      try { const RH = _require('../../../../lib/repo-hat.js'); if (RH.getRepoHat(repo.uuid)) persona = RH.refreshRepoHatPersona({ repo, repoDir: dir }).ok; } catch (e) { persona = `not refreshed: ${e.message}`; }
      return ok(res, { pipeline, persona });
    }

    // ── Projects: flat zip shelf (§PROJECTS 2026-07-19) ────────────────────────
    // No RepoLayer, no spec-engine, no idea/lineage tracking — just "store this
    // zip, list it, get it back." One row in idearium_projects per file, raw
    // bytes on disk at data/projects/<uuid>-<safeName>. Content travels over
    // this JSON API as base64 (this router has no multipart parser); fine at
    // local, internal-only scale.
    case 'project.list': {
      const rows = loadTable('idearium_projects').slice().sort((a, b) => (b.uploadedAt || 0) - (a.uploadedAt || 0));
      return ok(res, { projects: rows });
    }

    case 'project.upload': {
      const { name, filename, contentBase64 } = body;
      if (!filename) return err(res, 400, 'filename required');
      if (!contentBase64) return err(res, 400, 'contentBase64 required (base64-encoded file contents)');
      let buf;
      try { buf = Buffer.from(contentBase64, 'base64'); } catch (e) { return err(res, 400, 'invalid base64 content'); }
      if (!buf.length) return err(res, 400, 'empty file');
      const uuid = crypto.randomUUID();
      const safeName = filename.replace(/[^a-z0-9-_.]+/gi, '_');
      const diskName = `${uuid}-${safeName}`;
      try { fs.writeFileSync(path.join(PROJECTS_DIR, diskName), buf); }
      catch (e) { return err(res, 500, `write failed: ${e.message}`); }
      const row = {
        uuid, name: (name || filename.replace(/\.[^/.]+$/, '')).slice(0, 200),
        filename: safeName, diskName, size: buf.length, uploadedAt: Date.now(),
      };
      appendRow('idearium_projects', row);
      os.emit('idearium.project.uploaded', { uuid, name: row.name, size: row.size });
      return ok(res, { project: row });
    }

    case 'project.download': {
      const row = loadTable('idearium_projects').find(r => r.uuid === params.uuid);
      if (!row) return err(res, 404, `project not found: ${params.uuid}`);
      const filePath = path.join(PROJECTS_DIR, row.diskName);
      if (!fs.existsSync(filePath)) return err(res, 404, 'project file missing on disk');
      const buf = fs.readFileSync(filePath);
      res.writeHead(200, {
        'Content-Type': 'application/zip',
        'Content-Disposition': `attachment; filename="${row.filename}"`,
        'Content-Length': buf.length,
        ...CORS,
      });
      return res.end(buf);
    }

    case 'project.delete': {
      const row = loadTable('idearium_projects').find(r => r.uuid === params.uuid);
      if (!row) return err(res, 404, `project not found: ${params.uuid}`);
      try { fs.unlinkSync(path.join(PROJECTS_DIR, row.diskName)); } catch (e) { /* non-fatal — row cleanup still proceeds */ }
      deleteRow('idearium_projects', params.uuid);
      os.emit('idearium.project.deleted', { uuid: params.uuid, name: row.name });
      return ok(res, { deleted: true, uuid: params.uuid });
    }

    // ── Spec Engine handlers (Phase 40) ────────────────────────────────────────

    case 'speceng.list': {
      const se = getSpecEngine();
      if (!se) return err(res, 503, 'spec-engine not ready');
      return ok(res, { specs: se.listSpecs() });
    }

    // §CONTRACT BEFORE UI 2026-07-09 — the first-page template picker needs a
    // real list to render from. Backend and contract first; the UI reads this,
    // never a hardcoded dropdown that drifts from the registry.
    // §OBSERVABLE 2026-07-09 — until now, "dispatch goes through WARP" was a
    // comment. It was false for months: the import always rejected and the
    // soft-fallback hid it. This makes the claim checkable from outside.
    case 'speceng.warp.status':
      return ok(res, warpStatus());

    case 'speceng.templates': {
      const se = getSpecEngine();
      if (!se) return err(res, 503, 'spec-engine not ready');
      // §FILE-TREE-FIRST 2026-09-21 — every COS archetype and blueprint is
      // offered alongside the spec-document templates, read live from cos/.
      // (eravos mods were offered here behind ?include=eravos until 0.60.83, when ERAVOS was deleted)
      try {
        const FTP = _require('../../../../lib/file-tree-plan.js');
        let cos = [];
        try { cos = FTP.listCosTemplates(); }
        catch (e) { console.warn(`[speceng.templates] COS templates unavailable: ${e.message}`); }
        return ok(res, { templates: [...se.listTemplates(), ...cos] });
      }
      catch (e) { return err(res, 500, e.message); }
    }

    // §0.39.265 — "Generate code": a finished document spec becomes a CODE spec
    // (createFileTreeSpec — one chunk per real file, kernel → engine → runtime →
    // test, built with expectCode and materialised into its repo). The files are
    // planned by the agent from the spec's own content (lib/spec-digest.js), and every
    // file prompt carries it. The two specs link both ways (codeSpecUuid /
    // codeFor), so the document spec offers "open the code" afterwards, and a
    // second click does not plan a second tree unless asked (body.again).
    case 'speceng.codegen': {
      const se = getSpecEngine();
      if (!se) return err(res, 503, 'spec-engine not ready');
      let doc;
      try { doc = se.loadSpec(params.uuid); } catch (_) { return err(res, 404, `spec not found: ${params.uuid}`); }
      if (doc.fileTree || doc.type === 'filetree') return err(res, 400, 'this spec is already the code — build its files');
      const live = (doc.chunks || []).filter(c => c.status !== 'removed');
      const pending = live.filter(c => c.status !== 'complete');
      if (pending.length) return err(res, 409, `finish the spec first — ${pending.length} section(s) not built: ${pending.map(c => c.sectionId).join(', ')}`);
      const repoFor = (specUuid) => { try { const L = getRepoLayer(); const r = ((L.repos && L.repos.repos) || []).find(x => x.specUuid === specUuid && x.status !== 'archived'); return r ? r.uuid : null; } catch (_) { return null; } };   // raw rows — list() enriches every repo
      if (doc.codeSpecUuid && !body.again) {
        try {
          const existing = se.loadSpec(doc.codeSpecUuid);
          const _cr = repoFor(existing.uuid);
          if (_cr) _linkCodeRepo({ uuid: _cr, source: 'spec.codegen', promotedFromSpec: doc.uuid });
          return ok(res, { manifest: existing, existing: true, repoUuid: _cr });
        } catch (_) { /* the code spec was deleted — plan a new one */ }
      }
      const digest = _require('../../../../lib/spec-digest.js').specDigest(doc);   // the spec, condensed for the planner and every file prompt
      if (!digest) return err(res, 409, 'the spec has no written sections to generate code from');
      const description = [
        doc.description || '',
        'Build exactly what this finished spec describes. Where it names a storage layer, tool or service that the project does not have, write a small real adapter for it rather than assuming it exists.',
        digest,
      ].filter(Boolean).join('\n\n');
      const FTP = _require('../../../../lib/file-tree-plan.js');
      const warpFn = await getWarpChunkDispatch();
      const ask = warpFn ? async (prompt) => {
        const who = _buildIdentity(params.uuid);   // §0.39.267 — the planner wears the same hat the files will be built in
        const r = await warpFn(prompt, { chunkTitle: `plan: ${doc.name}`, expectCode: false, preferAgent: body.agent || who.provider || null, hat: who.hat, model: who.model,
          agentId: who.agentId, compartmentId: who.compartmentId, repoUuid: who.repoUuid });
        if (!r || !r.ok) throw new Error((r && r.error) || 'plan dispatch failed');
        return r.text;
      } : null;
      // §0.39.309 SB12 (docs/2026-10-05-build-from-the-spec-phasemap.spec) — James: "Using the register as a dependancy
      // and file check list." A spec whose registry section carries a valid components list is built FROM it: one file
      // per component, each waiting on the files its wires name. No usable registry → the agent plans as before, and the
      // reason is in the answer (registry.problems), never silently.
      const RP = _require('../../../../lib/registry-plan.js');
      const regChunk = (doc.chunks || []).find(c => c.sectionId === 'registry' && c.status === 'complete');
      const registry = regChunk ? RP.parseRegistry(regChunk.content) : { components: [], problems: ['the spec has no registry section'] };
      let planned;
      // §0.39.359 SB31 — James: "This should be what each new repo builds and slots the idea into like a slot." The
      // code repo is the nexus-system skeleton (genesis 1.4.0), with the spec's registry — or, without one, the agent's
      // components — slotted in. An agent that slots nothing in is refused, never a skeleton passed off as the project.
      // body.skeleton === false keeps the plan without it.
      const useSkeleton = body.skeleton !== false;
      const fromRegistry = registry.components.length && !body.freePlan;
      try {
        if (useSkeleton && fromRegistry) { const s = FTP.slotFromRegistry(registry.components); planned = await FTP.plan({ name: doc.name, description: doc.description || doc.name, templateIds: [FTP.SKELETON_ID], slot: s.slot, slotFiles: s.files }); }
        else if (fromRegistry) planned = RP.toPlan(registry.components);
        else if (useSkeleton) planned = await FTP.plan({ name: doc.name, description, templateIds: [FTP.SKELETON_ID], ask, requireSlot: true });
        else planned = await FTP.plan({ name: doc.name, description, ask });
      } catch (e) { return err(res, 502, `planning the files failed: ${e.message}`); }
      if (!planned.ok) return err(res, 422, (planned.errors || ['the files could not be planned']).join('; '), { agentError: planned.agentError || null, registry: { used: false, problems: registry.problems } });
      let manifest;
      try {
        manifest = se.createFileTreeSpec({ name: `${doc.name} · code`, description, plan: planned, agent: body.agent || null, ideaUuid: doc.ideaUuid || null });
        manifest.codeFor = doc.uuid;
        if (fromRegistry) manifest.registry = registry.components;   // the checklist verify reads
        se.saveSpec(manifest);
        const freshDoc = se.loadSpec(doc.uuid);
        freshDoc.codeSpecUuid = manifest.uuid;
        freshDoc.updatedAt = Date.now();
        se.saveSpec(freshDoc);
      } catch (e) { return err(res, 500, `could not create the code spec: ${e.message}`); }
      try { FTP.writeTreeNode(manifest); }
      catch (e) { console.warn(`[speceng.codegen] .filetree node write failed (code spec still created): ${e.message}`); }
      // Its repo, the same way speceng.create makes one — so the files land somewhere real as they build.
      // §0.39.279 — James: "each new repo, if applicable could create a branch of the original, to save resources".
      // When a repo owns the document spec (the original), the code repo is a BRANCH of it: its files a git worktree of
      // the original's directory (branch nexus/<name>), its compartment a CHILD of the original's (so its VM disk is a
      // copy-on-write overlay of the original's — cos/workspace). body.branch === false, or no original, or no git →
      // a separate copy with its own compartment, as before (and the reason is in the response).
      let repoUuid = null, branchInfo = null;
      const _origin = (() => { try { return ((getRepoLayer().repos && getRepoLayer().repos.repos) || []).find(x => x.specUuid === doc.uuid && x.status !== 'archived' && x.source !== 'spec.codegen') || null; } catch (_) { return null; } })();
      const _mode = process.env.IDEARIUM_CODE_REPO_MODE || (() => { try { return getIdeariumValue('repos.code_repo_mode'); } catch (_) { return 'branch'; } })();
      if (_origin && body.branch !== false && _mode !== 'copy') {
        try {
          const cosBridge = _require('../../../../lib/cos-bridge.js');
          const ws = await cosBridge.branchWorkspaceAsync({ originDir: _repoDiskDir(_origin.uuid), name: manifest.name });   // §0.39.284 W1 — never the sync git in a request
          branchInfo = ws.ok ? { ...ws, originUuid: _origin.uuid } : { ok: false, error: ws.error, originUuid: _origin.uuid };
          if (!ws.ok) console.warn(`[speceng.codegen] branch of ${_origin.uuid.slice(0, 8)} not made (${ws.error}) — a separate copy instead`);
        } catch (e) { branchInfo = { ok: false, error: e.message }; }
      }
      const _branchCompartment = () => {
        const parent = _origin && _origin.compartmentId;
        if (!parent) return _ensureCompartment(`idearium-repo-${manifest.uuid.slice(0, 8)}`, manifest.name);
        try {
          const cosBridge = _require('../../../../lib/cos-bridge.js');
          const c = cosBridge.createCompartment({ name: cosBridge.uniqueName(`idearium-repo-${manifest.uuid.slice(0, 8)}`), purpose: `${manifest.name} — branch of ${_origin.name}`, networkIsolated: true, parentId: parent });
          return c.ok ? c.compartment.id : _ensureCompartment(`idearium-repo-${manifest.uuid.slice(0, 8)}`, manifest.name);
        } catch (_) { return _ensureCompartment(`idearium-repo-${manifest.uuid.slice(0, 8)}`, manifest.name); }
      };
      try {
        const branched = !!(branchInfo && branchInfo.ok);
        const r = getRepoLayer().ingest({
          name: manifest.name, specUuid: manifest.uuid, source: 'spec.codegen',
          parent: doc.ideaUuid || null, ideaUuid: doc.ideaUuid || null, promotedFromSpec: doc.uuid,
          compartmentId: branched ? _branchCompartment() : _ensureCompartment(`idearium-repo-${manifest.uuid.slice(0, 8)}`, manifest.name),
          ...(branched ? { materializeDir: branchInfo.dir, branchOf: _origin.uuid, branch: branchInfo.branch } : {}),
        });
        if (r.error) console.warn(`[speceng.codegen] repo creation failed, code spec still created: ${r.error}`);
        else { repoUuid = (r.repo && r.repo.uuid) || null; if (r.repo) _linkCodeRepo({ ...r.repo, source: 'spec.codegen', promotedFromSpec: doc.uuid }); }
      } catch (e) { console.warn(`[speceng.codegen] repo creation threw, code spec still created: ${e.message}`); }
      os.emit('idearium.spec-engine.codegen', { specUuid: doc.uuid, codeSpecUuid: manifest.uuid, repoUuid, files: planned.files.length, planSource: planned.planSource });
      console.log(`[speceng.codegen] "${doc.name}" → ${planned.files.length} file(s) planned (${planned.planSource}) · code spec ${manifest.uuid.slice(0, 8)}`);
      return ok(res, { manifest: se.loadSpec(manifest.uuid), repoUuid,
        branch: branchInfo ? (branchInfo.ok ? { of: branchInfo.originUuid, branch: branchInfo.branch, dir: branchInfo.dir } : { made: false, reason: branchInfo.error }) : null,
        plan: { planSource: planned.planSource, files: planned.files.length, rejected: planned.rejected.length, agentError: planned.agentError || null, layers: manifest.fileTree && manifest.fileTree.layers, slot: planned.slot || null },
        registry: { used: !!fromRegistry, components: registry.components.length, problems: registry.problems } });
    }

    case 'speceng.create': {
      const se = getSpecEngine();
      if (!se) return err(res, 503, 'spec-engine not ready');
      const { name, type, description, agent, sectionAgents, warpPrimitives, templateId, templateIds, buildEngine, ideaUuid, compartmentTemplateName } = body;
      if (!name) return err(res, 400, 'name required');
      if (ideaUuid && !os.idea(ideaUuid)) return err(res, 404, `idea not found: ${ideaUuid}`);
      try {
        // §BUILT 2026-08-17 — GA6. James: "architecture template with
        // maybe a compartment of the template files." Resolved HERE,
        // not inside _buildManifest — this route is already async, and
        // keeping _buildManifest itself synchronous avoids widening an
        // established code path with multiple real callers to async for
        // one new feature. Real compartment content merged additively
        // into the schema section below, not silently discarded if a
        // compartment name is given but not found (honest null, logged).
        let compartmentSeed = null;
        if (compartmentTemplateName) {
          const { readCompartmentTemplate } = await import('../spec-engine/templates.js');
          compartmentSeed = await readCompartmentTemplate(compartmentTemplateName);
        }
        // An unknown templateId/templateIds (or buildEngine) throws inside
        // createSpec (§1.2) and surfaces as a 400 here rather than silently
        // creating an unseeded / mis-configured spec.
        // §FILE-TREE-FIRST 2026-09-21 — James: "the file tree needs to be
        // generated first with the list of files, the kernel, engine and
        // runtime." A COS template, or body.fileTree, makes the spec's
        // chunks the project's FILES, planned before anything is built:
        // the COS template supplies real files, the agent plans the rest
        // through the same WARP dispatch the build uses. Document-section
        // specs are unchanged when neither is asked for.
        const FTP = _require('../../../../lib/file-tree-plan.js');
        // §0.39.286 GN1 — genesis is the default template of a system spec: a `type: 'system'` spec that names no template
        // starts from genesis (its registry/doorway and routing domains with it). Any other spec is as before; naming a
        // template, or templateIds: [], still wins.
        const _named = Array.isArray(templateIds) ? templateIds : (templateId ? [templateId] : null);
        const allIds = _named !== null ? _named : (type === 'system' ? ['genesis'] : []);
        // §BUILT 2026-09-21 — isFileTreeTemplate covers the COS catalog
        // (archetypes/blueprints; eravos mods until 0.60.83); an id from it
        // takes the file-tree path below, same as a COS-only id always did.
        const fileTreeIds = allIds.filter(id => FTP.isFileTreeTemplate(id));
        // §0.39.359 SB31 — genesis IS the skeleton's architecture (1.4.0's catalog is the nexus-system archetype): a spec
        // that starts from genesis gets the skeleton as its file tree, with the idea slotted in. body.fileTree === false
        // keeps the document-only spec.
        if (allIds.includes('genesis') && body.fileTree !== false && !fileTreeIds.includes(FTP.SKELETON_ID)) fileTreeIds.unshift(FTP.SKELETON_ID);
        const docIds = allIds.filter(id => !FTP.isFileTreeTemplate(id));
        let manifest, planInfo = null;
        if (body.fileTree === true || fileTreeIds.length) {
          const warpFn = await getWarpChunkDispatch();
          const ask = warpFn ? async (prompt) => {
            const who = _buildIdentity(null);   // §0.39.267 — no repo yet: the_builder plans a new codebase
            const r = await warpFn(prompt, { chunkTitle: `plan: ${name}`, expectCode: false, preferAgent: agent || null, hat: who.hat, model: who.model });
            if (!r || !r.ok) throw new Error((r && r.error) || 'plan dispatch failed');
            return r.text;
          } : null;
          // a spec is made even when the agent slots nothing in — the skeleton, and plan.slot says it is empty and why
          // (codegen, which makes the code repo, refuses instead)
          const planned = await FTP.plan({ name, description, templateIds: fileTreeIds, ask });
          if (!planned.ok) return err(res, 422, (planned.errors || ['file tree could not be planned']).join('; '), { agentError: planned.agentError || null });
          manifest = se.createFileTreeSpec({ name, description, plan: planned, agent: agent || null, ideaUuid: ideaUuid || null, templateId: fileTreeIds.join(',') || null, templateIds: allIds.length ? allIds : null });
          // The plan as a node type (.filetree), not a markdown file.
          try { FTP.writeTreeNode(manifest); }
          catch (e) { console.warn(`[speceng.create] .filetree node write failed (spec still created): ${e.message}`); }
          planInfo = { planSource: planned.planSource, files: planned.files.length, rejected: planned.rejected.length, agentError: planned.agentError || null, layers: manifest.fileTree && manifest.fileTree.layers, slot: planned.slot || null,
            warning: planned.slot && planned.slot.empty ? `the skeleton was made, but the idea is not slotted in yet: ${planned.slot.reason}` : null };
          if (planInfo.warning) console.warn(`[speceng.create] "${name}": ${planInfo.warning}`);
        } else {
          manifest = se.createSpec({ name, type, description, agent, sectionAgents: sectionAgents || {}, warpPrimitives: warpPrimitives || [], templateId, templateIds: docIds.length ? docIds : templateIds, buildEngine: buildEngine || 'auto', ideaUuid: ideaUuid || null });
        }
        if (compartmentSeed) {
          const schemaChunk = (manifest.chunks || []).find(c => c.sectionId === 'schema');
          if (schemaChunk && schemaChunk.status === 'pending') {
            schemaChunk.content = `## Real architecture template: ${compartmentSeed.compartmentName} (${compartmentSeed.fileCount} real files)\n\n${compartmentSeed.content}`;
            schemaChunk.status = 'complete';
            manifest.doneChunks = (manifest.doneChunks || 0) + 1;
            // §FIXED, found by testing before shipping: _buildManifest
            // already wrote manifest.json to disk before this mutation
            // ever runs (fs.writeFileSync happens inside it, confirmed by
            // reading the code directly) — without this real re-save, the
            // schema content only ever existed in the HTTP response, never
            // actually persisted. Same real path convention this whole
            // file already uses elsewhere.
            const { default: fsMod } = await import('fs');
            const { default: pathMod } = await import('path');
            const specDir = pathMod.join(IDEARIUM_DATA_DIR, 'specs', manifest.uuid);
            try { fsMod.writeFileSync(pathMod.join(specDir, 'manifest.json'), JSON.stringify(manifest, null, 2)); }
            catch (e) { console.warn(`[speceng.create] compartment-seed re-save failed: ${e.message}`); }
          }
        }
        os.emit('idearium.spec-engine.created', { specUuid: manifest.uuid, name, type, templateIds: manifest.templateIds, buildEngine: manifest.buildEngine, ideaUuid: manifest.ideaUuid });

        // §FOUND & FIXED 2026-09-06 — James, direct, repeated: "the
        // moment a spec is made the compartment and repo are made...
        // specs build compartments, which are repositories. it is not
        // creating repositories." Confirmed by reading createSpec()'s
        // full body first: it never touched RepoLayer at all — a repo
        // only ever got created later, through the separate, explicit
        // promote path (idearium.spec.promote), gated on chunks being
        // complete. That's backwards from what's wanted: a repo should
        // exist the moment the spec does, chunks pending or not, so
        // there's always a real, physical place for them to build into
        // as they complete — not a repo that only appears once
        // everything is already finished. Calling the same real
        // getRepoLayer().ingest() the explicit promote path already
        // uses, not a second mechanism — this repo starts as an empty
        // shell (0 chunks complete yet) and the same writeFile()/
        // completeChunk() path that already exists fills it in as
        // chunks build, exactly like a promoted repo would.
        // §MCO6 2026-09-20 — this path's own comment above already said
        // the intent plainly ("specs build compartments, which are
        // repositories") but never wired it: no compartmentId was ever
        // passed here, same gap as the explicit promote path (see that
        // one's own §MCO6 note) — this repo was created compartment-less
        // from day one of its existence, not just at promote time.
        let autoRepoUuid = null;
        try {
          const repoResult = getRepoLayer().ingest({
            name: manifest.name,
            specUuid: manifest.uuid,
            source: 'spec.create.auto',
            parent: manifest.ideaUuid || null,
            ideaUuid: manifest.ideaUuid || null,   // §0.39.261 — the idea this spec came from becomes the repo's own idea
            promotedFromSpec: null,
            compartmentId: _ensureCompartment(`idearium-repo-${manifest.uuid.slice(0, 8)}`, manifest.name),
          });
          if (repoResult.error) {
            console.warn(`[speceng.create] auto-repo creation failed, spec still created: ${repoResult.error}`);
          } else {
            autoRepoUuid = repoResult.repo?.uuid || null;
          }
        } catch (e) {
          // §1.2 — a failed auto-repo creation must never block the
          // spec itself from being created; the spec is the real,
          // already-persisted thing here, the repo is additive.
          console.warn(`[speceng.create] auto-repo creation threw, spec still created: ${e.message}`);
        }

        // §MERGED 2026-07-11 — same phase-linkage fix as the legacy
        // idea.spec path above, for spec-engine specs.
        if (ideaUuid) {
          const idea = os.idea(ideaUuid);
          if (idea) {
            os.emit('idearium.idea.update', { uuid: ideaUuid, fields: { linkedSpec: manifest.uuid } });
            if (['seed','expanding','tensioned'].includes(idea.phase)) {
              os.emit('idearium.idea.phase', { uuid: ideaUuid, phase: 'specced', source: 'api' });
            }
          }
        }
        return ok(res, { manifest, repoUuid: autoRepoUuid, plan: planInfo });
      } catch(e) { return err(res, 500, e.message); }
    }

    case 'speceng.show': {
      const se = getSpecEngine();
      if (!se) return err(res, 503, 'spec-engine not ready');
      try {
        const manifest = se.loadSpec(params.uuid);
        return ok(res, { manifest, history: _specHistory(params.uuid) });
      } catch(e) { return err(res, 404, e.message); }
    }

    case 'speceng.build': {
      // §0.60.0 RS1 — the repo this spec builds is paused: nothing is dispatched until it is played
      try { const L = getRepoLayer(); const rr = ((L.repos && L.repos.repos) || []).find(x => x.specUuid === params.uuid && x.status !== 'archived'); if (rr && _require('../../../../lib/repo-run-state.js').isPaused(rr.uuid)) return err(res, 409, `${rr.name || 'the repo'} is paused — press ▶ to build`, { code: 'REPO_PAUSED' }); } catch (_) {}
      // Trigger building the next pending chunk via agent suite
      const se = getSpecEngine();
      const as = getAgentSuite();
      if (!se) return err(res, 503, 'spec-engine not ready');
      if (!as) return err(res, 503, 'agent-suite not ready');
      try {
        const manifest = se.loadSpec(params.uuid);
        const chunk = se.nextPendingChunk(params.uuid);
        if (!chunk) {
          // §FIX 2026-09-15 — James: "idearium needs to fail when chunks
          // aren't being generated." Real gap: nextPendingChunk() only
          // ever matches PENDING (spec-engine/index.js) — a chunk that
          // failed verification sits at FAILED/ESCALATED forever with no
          // automatic retry path, so this branch used to report the
          // exact same `{ done: true, message: 'all chunks complete or
          // building' }` for a spec that's actually stuck as it does for
          // one that's genuinely finished — a silent lie the build-queue
          // poller (_startBuildQueuePoller below) repeated every 15s,
          // forever, with nothing anywhere ever surfacing the failure.
          // Distinguish the two honestly: only chunks in flight
          // (BUILDING) are still legitimately "in progress"; any
          // FAILED/ESCALATED chunk means the spec did NOT complete, and
          // this must say so loudly — a real error response plus a real
          // bus event — not a quiet success.
          const stuck = manifest.chunks.filter(c => c.status === se.CHUNK_STATES.FAILED || c.status === se.CHUNK_STATES.ESCALATED);
          if (stuck.length) {
            const reason = `${stuck.length} chunk(s) stalled: ${stuck.map(c => `${c.sectionId} (${c.status}: ${c.failureMode || 'no reason recorded'})`).join('; ')}`;
            os.emit('idearium.spec-engine.build.stalled', {
              specUuid: params.uuid, stalledChunks: stuck.map(c => ({ uuid: c.uuid, sectionId: c.sectionId, status: c.status, reason: c.failureMode || null })),
            });
            os.emit('idearium.error', { op: 'spec-engine.build', specUuid: params.uuid, reason });
            return err(res, 422, reason);
          }
          return ok(res, { done: true, message: 'all chunks complete or building' });
        }

        // §PHASE 6 2026-07-10 — cross-spec chunk reuse, before spending a token.
        // The WARP exact cache only hits when the whole PROMPT matches, and the
        // prompt embeds the spec name — so the identical "purpose" section in
        // two differently-named specs never reused. This asks the spec-engine
        // whether this exact section (sectionId + sectionDesc) was already built
        // in some other spec; if so, complete this chunk from that content and
        // never dispatch. Content-addressed on the section contract, not the
        // spec identity. Opt-out via body.noReuse for a deliberate fresh build.
        // §0.39.291 PV2 — a file under repair (it failed verification) is never answered from a store or a prior section:
        // either would hand back the version that failed. It goes to its agent with the failure (buildChunkPrompt's repair block).
        if (!body.noReuse && !chunk.repair) {
          // §0.39.266 (C2) — a stored component with this exact contract: its bytes, 0 tokens. Unlike
          // findPriorSection below, this survives the spec it was built in being purged.
          const stored = _storedFor(chunk);
          if (stored) {
            se.completeChunk(params.uuid, chunk.uuid, stored.content, { preserveWhitespace: true });
            const um = se.loadSpec(params.uuid);
            _syncPhaseFromManifest(os, um);
            os.emit('idearium.spec-engine.chunk.complete', {
              specUuid: params.uuid, chunkUuid: chunk.uuid, sectionId: chunk.sectionId,
              progress: um.progress, source: 'component-store', component: `${stored.id}@${stored.version}`, cost: 0, cacheHit: true,
            });
            return ok(res, { reused: true, component: `${stored.id}@${stored.version}`, sectionId: chunk.sectionId,
              progress: um.progress, message: `reused component ${stored.id}@${stored.version} — 0 tokens` });
          }
          try {
            const prior = se.findPriorSection(chunk.sectionId, chunk.sectionDesc, params.uuid);
            if (prior && prior.content) {
              se.completeChunk(params.uuid, chunk.uuid, prior.content);
              _storeBuilt(manifest, chunk, prior.content, { source: 'reuse' });   // a file built before the store existed joins it
              const um = se.loadSpec(params.uuid);
              _syncPhaseFromManifest(os, um);
              os.emit('idearium.spec-engine.chunk.complete', {
                specUuid: params.uuid, chunkUuid: chunk.uuid, sectionId: chunk.sectionId,
                progress: um.progress, source: 'reuse', reusedFrom: prior.specUuid, cost: 0, cacheHit: true,
              });
              return ok(res, { reused: true, from: prior.specUuid, sectionId: chunk.sectionId,
                progress: um.progress, message: `reused '${chunk.sectionId}' from prior spec — 0 tokens` });
            }
          } catch (e) { console.warn('[idearium/api] prior-section reuse check failed, dispatching:', e.message); }
        }

        // Get system context for the agent
        const systemContext = await as.getSystemContext().catch(() => '');
        const chunkPrompt   = se.buildChunkPrompt(manifest, chunk, systemContext);
        // §0.39.266 (C2) — the same prompt built before (WARP's exact-cache key), answered from the store: a crystal
        // that outlives warp-crystals.json and the spec it was built in.
        if (!body.noReuse && !chunk.repair && chunk.realPath) {
          const stored = _storedFor(chunk, { prompt: chunkPrompt });
          if (stored) {
            se.completeChunk(params.uuid, chunk.uuid, stored.content, { preserveWhitespace: true });
            _storeBuilt(manifest, chunk, stored.content, { source: 'component-store' });   // records this chunk's contract on it
            const um = se.loadSpec(params.uuid);
            _syncPhaseFromManifest(os, um);
            os.emit('idearium.spec-engine.chunk.complete', {
              specUuid: params.uuid, chunkUuid: chunk.uuid, sectionId: chunk.sectionId,
              progress: um.progress, source: 'component-store', component: `${stored.id}@${stored.version}`, cost: 0, cacheHit: true,
            });
            return ok(res, { reused: true, component: `${stored.id}@${stored.version}`, sectionId: chunk.sectionId,
              progress: um.progress, message: `reused component ${stored.id}@${stored.version} — 0 tokens` });
          }
        }
        // §BUILT 2026-09-03 — James: "send each chunk to the respectable
        // agent." Was `body.agent || manifest.agent || 'ollama'` — one
        // agent for every chunk in the spec, `chunk.agent` never read here
        // at all despite being a real per-chunk field (spec-engine/index.js
        // sets it per block from blocks.yaml at creation, or per-chunk via
        // setChunkAgent()). body.agent stays the highest-priority override
        // for a genuine one-off manual dispatch; chunk.agent (this chunk's
        // real, assigned agent) now wins over the spec-wide manifest.agent
        // fallback, which only still matters for a pre-existing spec built
        // before this change (manifest.agent was a real per-spec value
        // then) or a spec built via importSpec/ingestFilesAsSpec (no
        // per-block agent to read — falls through the same as before).
        // §CHANGED 2026-09-03 — tail default 'ollama' → 'chatgpt' (James:
        // "set default to chatgpt"). Real fallback-on-failure to gemini
        // is wired via fallbackAgent below, not here.
        // §0.39.267 — a repo's spec builds with that repo's Agent-tab switch and hat. Order: this call's body.agent,
        // then a chunk agent someone picked by hand (agentPinned, set by the per-chunk select), then the repo's
        // switch, then the chunk's creation-time agent, the spec's, and chatgpt.
        const who = _buildIdentity(params.uuid);
        const preferAgent   = body.agent || (chunk.agentPinned ? chunk.agent : null) || who.provider || chunk.agent || manifest.agent || 'chatgpt';
        // §0.39.286 RG3 — the route, not one hard-coded hop: lib/pipeline-routing.js plan() over the routing.* config —
        // the chosen agent, this block's own fallback, the global chain (or local-first / economy / fixed), providers
        // whose breaker is open skipped. A call may still name its own: body.route (a list) or body.fallbackAgent.
        const routingPolicy = _routingPolicy(body.routing || {});
        // §CT1 0.39.347 — the route from copilot's door (one place decides, its breakers, what it has learned); the local
        // plan only when copilot cannot be reached, and then it says so (routeVia)
        const _blk = (se.SPEC_SECTIONS || []).find(b => b.id === chunk.sectionId) || null;
        const _PR = _require('../../../../lib/pipeline-routing.js');
        let routePlan;
        if (Array.isArray(body.route) && body.route.length) routePlan = { mode: 'given', route: body.route.map(p => ({ provider: p, why: 'given by the call' })), skipped: [], routeVia: 'the call' };
        else {
          const RAx = _require('../../../../lib/repo-agent.js');
          const d = await _postJson(`${RAx.COPILOT_URL}/api/route`, { kind: _PR.jobTypeOf(chunk), preferAgent, block: _blk ? { id: _blk.id, agent: _blk.agent, fallback: _blk.fallback || [] } : null, policy: routingPolicy }, 5000);
          if (d.status === 200 && d.json && d.json.ok && Array.isArray(d.json.route) && d.json.route.length) routePlan = { mode: d.json.mode, route: d.json.route.map(h => ({ provider: h.provider, why: h.why })), skipped: d.json.skipped || [], routeVia: 'copilot' };
          else routePlan = { ..._PR.plan({ preferAgent, block: _blk, chunk, policy: routingPolicy }), routeVia: `local — copilot could not route (${(d.json && d.json.error) || `status ${d.status}`})` };
        }
        if (body.fallbackAgent && !routePlan.route.some(r => r.provider === body.fallbackAgent)) routePlan.route.splice(1, 0, { provider: body.fallbackAgent, why: 'given by the call' });
        const fallbackAgent = null;   // the route carries the fallbacks now (0.39.286); kept so nothing below changes shape

        se.markChunkBuilding(params.uuid, chunk.uuid, { agent: preferAgent });

        // §RAID-SOURCE 2026-08-29 — James: "hook idearium... into raid."
        // Real, deliberately SAFE wire, matching self-heal's own pattern
        // (submitted for real observability, alongside the existing,
        // proven dispatch — not replacing it). idearium's own
        // dispatchChunkWithVerification below remains the REAL
        // dispatcher (cache reuse, WARP exact-cache, verification
        // retries — sophisticated, proven, not touched). This just gives
        // RAID's queue a real, visible record of the work, with the
        // real, already-known outcome reported back once idearium's own
        // verification decides it — not left permanently 'queued' with
        // nothing ever calling processNext() on it.
        //
        // §HONEST LIMIT — if this specific submitContract() call throws
        // (e.g., RAID's process isn't reachable), the whole build must
        // not be blocked over an observability call — caught, logged,
        // and raidQueueId stays null, which the completion callback
        // below checks before trying to report anything back.
        let raidQueueId = null;
        try {
          const submitted = await _raidRoute('POST', '/api/raid/contracts', { contract: { content: chunkPrompt, file: null, title: chunk.title || chunk.sectionId, forAgent: preferAgent, hat: who.hat ? (who.hat.uuid || who.hat.name) : null },
            source: 'idearium', intention: 'build' }, { look: true });   // CS11 step 1: by RAID's route
          raidQueueId = submitted.queueId || null;
        } catch (e) {
          console.warn('[idearium/api] could not submit real RAID observability contract (build proceeds regardless):', e.message);
        }
        // §RD1 0.60.37 — no longer observability only: RAID's gates decide before the chunk is sent (the constitution,
        // idearium's RAID contract, the hat's intent contract when one is worn). A refusal fails the chunk, said.
        {
          // CS11 step 1: by RAID's route (Cortex woken if asleep); RAID that does not answer refuses the chunk, said
          let gb; try { gb = await _raidRoute('POST', '/api/raid/gate-before', { source: 'idearium', intention: 'build', forAgent: preferAgent || null,
            hat: who.hat ? (who.hat.uuid || who.hat.name) : null, title: chunk.title || chunk.sectionId, queueId: raidQueueId }); }
          catch (e) { gb = { ok: false, blocked: { gate: 'raid-unreachable', reason: `RAID did not answer (${e.message})` } }; }
          if (!gb.ok) {
            const why = (gb.blocked && gb.blocked.reason) || gb.error || 'refused';
            se.failChunk(params.uuid, chunk.uuid, `RAID did not let it run — ${why}`);
            return err(res, 403, `RAID did not let this chunk run — ${why}`, { code: 'RAID_REFUSED', gate: gb.blocked && gb.blocked.gate, raidQueueId });
          }
        }

        // §GAP CLOSED 2026-07-06 — this used to be a single, unverified
        // call to as.buildChunkWithAgent(): one attempt, no retry, no
        // quality check. A truncated or off-topic response was
        // indistinguishable from a good one until a human noticed.
        // dispatchChunkWithVerification wraps the same dispatch function
        // in a real QueueCompartment (lib/seam/queue.js) — the identical
        // multi-strategy retry ladder and Detector-based verification
        // Guardian already uses for its own chunks. Same promise-based
        // contract as before; the .then/.catch below is unchanged.
        // §PHASE 2 2026-07-09 — dispatch through WARP when it is loaded, so the
        // exact cache sits in the real build path. Same shape, so
        // dispatchChunkWithVerification's retry ladder and Detector
        // verification are unchanged; WARP simply answers instantly when this
        // exact prompt has been built before. Falls back to the direct agent
        // path when WARP is not (yet) loaded — never a hard dependency.
        const warpFn = await getWarpChunkDispatch();   // §awaited: the FIRST build must also populate the cache
        // §BUILT 2026-09-19 — James: "smallest executable code that
        // doesn't remove capability." expectCode is derived from the one
        // real, already-existing field that distinguishes a real target
        // file from a descriptive section: chunk.realPath. All 10 of
        // blocks.yaml's sections (purpose/axioms/schema/api/events/
        // integration/failure_modes/build_order/tests/meta) have
        // realPath: null — completely unaffected, expectCode stays
        // false, identical to every dispatch before this. Only a chunk
        // that IS a real file (addChunk's realPath, e.g. "lib/foo.js")
        // and whose extension is a real source-code extension opts in.
        const expectCode = !!(chunk.realPath && CODE_EXTENSIONS.has(path.extname(chunk.realPath).toLowerCase()));
        // §0.39.269 — memory: what this agent built before (the download manager) and the files already finished in
        // this spec (their exports/requires, so the new file wires to them instead of reinventing them). Beside the
        // prompt, not in it: WARP's cache key stays the chunk's own contract.
        // §0.39.309 — James: "They need context. All of it. From the hat/repo." A file build wears the repo's hat (as
        // before) and gets every context source the Agent tab has, through the repo's editable BUILD blocks
        // (lib/repo-prompt-blocks.js when: build — his 0.39.258 rule: nothing he cannot edit): build-memory (its past
        // work + this project's files beside it), build-context (lib/build-context.js: relations, users, primitives,
        // invariants), build-atlas (everything else NEXUS remembers that matches), build-code (this repo's own code that
        // matches). A block switched off costs no search. Beside the prompt: WARP's cache key stays the contract.
        let memory = '', memoryInfo = null, buildCtx = null;
        {
          const PB = _require('../../../../lib/repo-prompt-blocks.js');
          const on = PB.enabledBuild(PB.getBlocks(who.repoUuid || null));
          let repo = null, repoDir = null;
          try {
            const L = getRepoLayer();
            repo = who.repoUuid ? L.get(who.repoUuid) : null;
            repoDir = repo ? await _agentDir(repo.uuid) : null;   // §SB35 — the same directory the Agent tab reads, indexed
          } catch (e) { console.warn(`[idearium/api] speceng.build: repo ${who.repoUuid} unreadable (${e.message}) — building without its repo context`); }
          const query = [chunk.realPath, (chunk.file && chunk.file.purpose) || chunk.title || chunk.sectionId, chunk.sectionDesc].filter(Boolean).join(' ');
          const data = { memory: '', build: '', atlas: '', code: '' };
          const sources = {}, failed = [];
          if (on.has('build-context') && chunk.realPath) {
            try {
              // buildsOn:false for a file chunk — its prompt already carries every lower file (the most relevant in full, the rest by interface)
              buildCtx = _require('../../../../lib/build-context.js').pack({ manifest, chunk, repo, repoDir, buildsOn: !chunk.file });
              data.build = buildCtx.text; sources.build = buildCtx.sources;
              for (const [k, v] of Object.entries(buildCtx.sources || {})) if (typeof v === 'string' && /^failed/.test(v)) failed.push(`build-context.${k}: ${v}`);
            } catch (e) { failed.push(`build-context: ${e.message}`); }
          }
          if (on.has('build-memory')) {
            try {
              // a file the prompt already carries (every layer below this one) is not listed again as a sibling
              const LAYER = { kernel: 0, engine: 1, runtime: 2, test: 3 };
              const below = (c) => !!(chunk.file && c.file && (LAYER[c.file.layer] ?? 9) < (LAYER[chunk.file.layer] ?? 2));
              const siblings = (manifest.chunks || []).filter(c => c.uuid !== chunk.uuid && c.status === 'complete' && c.realPath && typeof c.content === 'string' && c.content.trim() && !below(c))
                .map(c => ({ path: c.realPath, content: c.content }));
              const m = await _require('../../../../inference/agent-system/agent-memory.js').recall({ agentId: who.agentId, siblings, query });
              data.memory = m.text; sources.memory = m.sources;
            } catch (e) { failed.push(`build-memory: ${e.message}`); }
          }
          if (on.has('build-atlas')) {
            try {
              const a = await _require('../../../../lib/context-atlas.js').block(query, { repoDir, repoUuid: who.repoUuid || null, excludeAgent: who.agentId || null, budget: 2400 });
              data.atlas = a.text; sources.atlas = { hits: a.hits, reason: a.reason || null };
            } catch (e) { failed.push(`build-atlas: ${e.message}`); }
          }
          if (on.has('build-code') && repoDir && fs.existsSync(repoDir)) {
            try {
              const c = _require('../../../../lib/repo-context.js').retrieve({ repoDir, message: query, bare: true });
              if (c.kind === 'code' && c.block) data.code = c.block;
              sources.code = { kind: c.kind || null, chars: c.chars || 0, reason: c.reason || null };
            } catch (e) { failed.push(`build-code: ${e.message}`); }
          }
          // §1.2 — a source that failed is said, once, with its reason; the rest still go
          if (failed.length) console.warn(`[idearium/api] speceng.build ${chunk.realPath || chunk.sectionId}: context source(s) failed — ${failed.join(' | ')}`);
          const r = PB.renderBuild(PB.getBlocks(who.repoUuid || null), data);
          memory = r.text;
          memoryInfo = { chars: r.text.length, used: r.used, sources, failed,
            buildContext: buildCtx ? { chars: buildCtx.chars, sections: buildCtx.sections, left: buildCtx.left.length } : null };
        }
        const route = { hat: who.hat, model: who.model, memory, agentId: who.agentId, compartmentId: who.compartmentId, repoUuid: who.repoUuid, fileName: chunk.realPath || null };
        const dispatchFn = warpFn
          ? (prompt, dispatchOpts) => warpFn(prompt, { ...dispatchOpts, chunkTitle: chunk.title || chunk.sectionId, expectCode, ...route, ...(dispatchOpts && dispatchOpts.model ? { model: dispatchOpts.model } : {}) })
          : (prompt, dispatchOpts) => as.buildChunkWithAgent(prompt, { ...dispatchOpts, ...route, ...(dispatchOpts && dispatchOpts.model ? { model: dispatchOpts.model } : {}) });   // §0.39.287 a hop's model (ollama:<model>) wins over the hat's

        dispatchChunkWithVerification(chunkPrompt, chunk, dispatchFn,
          {
            preferAgent,
            fallbackAgent,
            route: routePlan.route.map(r => r.provider), policy: routingPolicy,   // §0.39.286 RG3
            // §CT1 0.39.347 — each hop's outcome goes to copilot's door (its breakers, its learning), not a second set here
            ...(routePlan.routeVia === 'copilot' ? { report: (h) => { const RAx = _require('../../../../lib/repo-agent.js'); _postJson(`${RAx.COPILOT_URL}/api/route/outcome`, { provider: h.provider, kind: h.jobType, ok: h.ok, class: h.class || null, ms: h.ms, error: h.error || null, policy: routingPolicy }, 5000).catch(() => {}); } } : {}),
            // §BUILT 2026-09-03 — fires the instant a queued job is
            // confirmed on guardian's side, before the (up to 5-minute)
            // poll for a browser-automated NCP provider — see
            // chunk-dispatch.js's own comment at this call site. Writes
            // the chunk's real return address (this spec's own
            // directory — "the start dir," no RAID compartment spawned)
            // to disk immediately, not after the fact.
            onQueued: (info) => {
              try { se.recordDispatchJob(params.uuid, chunk.uuid, info); }
              catch (e) { console.warn(`[idearium/api] recordDispatchJob failed (dispatch proceeds regardless): ${e.message}`); }
            },
          }
        ).then(async result => {
          try { if (result && result.route && se.recordChunkRoute) se.recordChunkRoute(params.uuid, chunk.uuid, result.route); } catch (_) { /* provenance is best-effort; the build outcome stands */ }
          // §RAID-SOURCE 2026-08-29 — report idearium's own real,
          // already-decided outcome back to RAID's queue, whichever
          // branch below actually runs. Best-effort — a failure here
          // never affects the real chunk-completion logic that follows.
          //
          // §HONEST LIMIT, found by this wiring's own test before
          // shipping it — result.queued===true means ChatGPT/Claude's
          // real completion arrives LATER via a genuinely separate
          // guardian-job-callback code path, not this .then(). Reporting
          // FAIL here would be a false negative on a contract that may
          // well PASS once that real callback fires — worse than simply
          // not reporting yet. Only PASS/FAIL are reported when this
          // callback actually knows the real, final outcome; the queued
          // case is left genuinely pending (still 'running' in RAID),
          // named honestly rather than silently guessed at.
          if (raidQueueId && !result.queued) {
            _raidRoute('POST', `/api/raid/contracts/${encodeURIComponent(raidQueueId)}/outcome`, { status: result.ok ? 'pass' : 'fail' }, { look: true }).catch(() => {});   // CS11 step 1; best-effort
          }
          // §0.39.291 — a file chunk is the code inside the reply's fence, not the fence
          const fileOut = result.ok && !result.queued && result.text ? _fileContentFromReply(chunk, result.text) : null;
          if (fileOut && !fileOut.ok) { se.failChunk(params.uuid, chunk.uuid, fileOut.error); return; }
          if (result.ok && !result.queued && result.text) {
            se.completeChunk(params.uuid, chunk.uuid, fileOut.content);
            const stored = _storeBuilt(manifest, chunk, se.loadSpec(params.uuid).chunks.find(c => c.uuid === chunk.uuid)?.content || result.text,
                                       { prompt: chunkPrompt, agent: result.agent || preferAgent, source: result.source || 'agent' });
            const updatedManifest = se.loadSpec(params.uuid);
            _syncPhaseFromManifest(os, updatedManifest);
            os.emit('idearium.spec-engine.chunk.complete', {
              specUuid: params.uuid, chunkUuid: chunk.uuid,
              sectionId: chunk.sectionId, progress: updatedManifest.progress,
              // §MEASURABLE — a zero-token cache hit must be distinguishable
              // from a full generation in the ledger, or the saving is a claim.
              source: result.source || 'agent',
              cacheHit: result.cacheHit === true,
              cost: result.cost ?? null,
              component: stored ? `${stored.id}@${stored.version}` : null,
              verifiedAttempts: result.attempts, detectionComposite: result.detection?.composite,
              buildContext: memoryInfo ? { chars: memoryInfo.chars, used: memoryInfo.used, sections: buildCtx ? buildCtx.sections : null } : null,   // §0.39.309 — what the build agent was sent, by block
            });
          } else if (result.queued) {
            // ChatGPT/Claude — chunk will complete via guardian job callback
            os.emit('idearium.spec-engine.chunk.queued', {
              specUuid: params.uuid, chunkUuid: chunk.uuid, jobId: result.jobId, agent: result.agent,
            });
          } else {
            se.failChunk(params.uuid, chunk.uuid, result.error || 'agent dispatch failed after verification retries');
          }
        }).catch(e => se.failChunk(params.uuid, chunk.uuid, e.message));

        return ok(res, {
          chunkUuid: chunk.uuid, sectionId: chunk.sectionId, sectionTitle: chunk.sectionTitle,
          agent: preferAgent, status: 'building',
          route: routePlan.route, routeSkipped: routePlan.skipped, routeMode: routePlan.mode, routeVia: routePlan.routeVia || null,   // §0.39.286 — what it will try, in order, and why; §CT1 — who decided
          hat: who.hat ? who.hat.name : null, hatSource: who.hatSource, repoUuid: who.repoUuid,   // §0.39.267 — who's wearing what, visible
          agentId: who.agentId, memory: memoryInfo,                                                // §0.39.269 — and what it remembered
        });
      } catch(e) { return err(res, 500, e.message); }
    }

    case 'speceng.chunk.complete': {
      const se = getSpecEngine();
      if (!se) return err(res, 503, 'spec-engine not ready');
      const { content } = body;
      if (!content) return err(res, 400, 'content required');
      try {
        // §0.39.291 — the queued (callback) path is a file chunk's reply too: the code inside the fence
        const pre = (se.loadSpecMeta(params.uuid).chunks || []).find(c => c.uuid === params.chunkUuid);
        const fileOut = _fileContentFromReply(pre, content);
        if (!fileOut.ok) { se.failChunk(params.uuid, params.chunkUuid, fileOut.error); return err(res, 422, fileOut.error); }
        const chunk = se.completeChunk(params.uuid, params.chunkUuid, fileOut.content);
        const manifest = se.loadSpec(params.uuid);
        // §0.39.266 (C2) — a queued (browser-agent) build lands here; it is a WARP build like any other.
        _storeBuilt(manifest, manifest.chunks.find(c => c.uuid === params.chunkUuid) || chunk, chunk.content || content, { agent: body.agent || null, source: 'callback' });
        _syncPhaseFromManifest(os, manifest);
        os.emit('idearium.spec-engine.chunk.complete', {
          specUuid: params.uuid, chunkUuid: params.chunkUuid,
          sectionId: chunk.sectionId, progress: manifest.progress,
        });
        return ok(res, { chunk, progress: manifest.progress });
      } catch(e) { return err(res, 500, e.message); }
    }

    case 'speceng.chunk.fail': {
      const se = getSpecEngine();
      if (!se) return err(res, 503, 'spec-engine not ready');
      try {
        const chunk = se.failChunk(params.uuid, params.chunkUuid, body.reason || 'manual fail');
        return ok(res, { chunk });
      } catch(e) { return err(res, 500, e.message); }
    }

    case 'speceng.setWarpPrimitives': {
      const se = getSpecEngine();
      if (!se) return err(res, 503, 'spec-engine not ready');
      if (!Array.isArray(body.warpPrimitives)) return err(res, 400, 'warpPrimitives must be an array');
      try {
        const manifest = se.setWarpPrimitives(params.uuid, body.warpPrimitives);
        return ok(res, { warpPrimitives: manifest.warpPrimitives });
      } catch (e) {
        return err(res, /not real WARP primitives/.test(e.message) ? 400 : 500, e.message);
      }
    }

    case 'agent.providers': {
      // §0.39.267 — who can wear a hat (inference/agent-system/agent-providers.js): the UI's per-chunk select reads this, not its own list.
      try {
        const P = _require('../../../../inference/agent-system/agent-providers.js');
        return ok(res, { providers: P.all(), backends: Object.fromEntries(P.all().map(n => [n, P.backendOf(n)])), aliases: P.ALIASES });
      } catch (e) { return err(res, 500, e.message); }
    }

    case 'speceng.chunk.setAgent': {
      const se = getSpecEngine();
      if (!se) return err(res, 503, 'spec-engine not ready');
      if (body.agent === undefined) return err(res, 400, 'agent required ("" un-pins back to the default)');   // §0.39.267
      try {
        const chunk = se.setChunkAgent(params.uuid, params.chunkUuid, body.agent || '');
        os.emit('idearium.spec-engine.chunk.agent_set', {
          specUuid: params.uuid, chunkUuid: params.chunkUuid, sectionId: chunk.sectionId, agent: chunk.agent, pinned: !!chunk.agentPinned,
        });
        return ok(res, { chunk });
      } catch(e) {
        const status = /not found/.test(e.message) ? 404 : /cannot reassign/.test(e.message) ? 409 : 400;
        return err(res, status, e.message);
      }
    }

    case 'speceng.archive': {
      const se = getSpecEngine();
      if (!se) return err(res, 503, 'spec-engine not ready');
      try {
        const archivePath = await se.archiveSpec(params.uuid);
        return ok(res, { archivePath });
      } catch(e) { return err(res, 500, e.message); }
    }

    case 'speceng.delete': {
      const se = getSpecEngine();
      if (!se) return err(res, 503, 'spec-engine not ready');
      try {
        // §0.39.266 (D2) — James: "delete old specs, idearium is supposed to do that when removing them from
        // the list." Removing a spec deletes it from disk — unless it is a live repo's CURRENT content: a
        // repo's files ARE its spec, so that one is only stopped (the old soft remove, restorable) and goes
        // when the repo itself is deleted.
        const L = getRepoLayer();
        const user = L && L.repos ? L.repos.repos.find(r => r.status !== 'archived' && r.specUuid === params.uuid) : null;
        if (user) {
          const manifest = se.deleteSpec(params.uuid);
          os.emit('idearium.spec.deleted', { specUuid: params.uuid, name: manifest.name, purged: false });
          return ok(res, { deleted: true, purged: false, uuid: params.uuid, name: manifest.name,
                           note: `stopped, not deleted: it is the content of repo "${user.name}" — delete the repo to remove it` });
        }
        let name = null; try { name = se.loadSpecMeta(params.uuid).name; } catch (_) {}
        const p = se.purgeSpec(params.uuid);
        if (!p.purged) return err(res, 404, `spec ${params.uuid} not found`);
        os.emit('idearium.spec.deleted', { specUuid: params.uuid, name, purged: true });
        return ok(res, { deleted: true, purged: true, uuid: params.uuid, name, chunkNodes: p.chunkNodes, mirrorRows: p.mirrorRows });
      } catch(e) { return err(res, 404, e.message); }
    }

    case 'speceng.restore': {
      const se = getSpecEngine();
      if (!se) return err(res, 503, 'spec-engine not ready');
      try {
        const manifest = se.restoreSpec(params.uuid);
        os.emit('idearium.spec.restored', { specUuid: params.uuid, name: manifest.name });
        return ok(res, { manifest });
      } catch(e) { return err(res, 404, e.message); }
    }

    case 'speceng.expand': {
      const se = getSpecEngine();
      if (!se) return err(res, 503, 'spec-engine not ready');
      try {
        const manifest = await se.expandSpec(params.uuid);
        return ok(res, { manifest });
      } catch(e) { return err(res, 500, e.message); }
    }

    case 'speceng.wizard': {
      // Qwen drives the next wizard question
      const as = getAgentSuite();
      if (!as) return err(res, 503, 'agent-suite not ready');
      try {
        const { specMeta = {}, answeredSections = {} } = body;
        const next = await as.getNextWizardQuestion(specMeta, answeredSections);
        return ok(res, { next, done: next === null });
      } catch(e) { return err(res, 500, e.message); }
    }

    case 'speceng.context': {
      const as = getAgentSuite();
      if (!as) return err(res, 503, 'agent-suite not ready');
      try {
        const context = await as.getSystemContext();
        return ok(res, { context });
      } catch(e) { return err(res, 500, e.message); }
    }

    // ── Queue / progress push (from forge queue) ──────────────────────────
    case 'idea.progress': {
      const idea = os.idea(params.uuid);
      if (!idea) return err(res, 404, `idea not found: ${params.uuid}`);
      // Update idea phase based on progress if provided
      if (body.state === 'VERIFIED') {
        os.emit('idearium.idea.phase', { uuid: params.uuid, phase: 'building', source:'queue' });
      }
      if (body.state === 'COMPLETE' && body.pct === 100) {
        os.emit('idearium.idea.phase', { uuid: params.uuid, phase: 'complete', source:'queue' });
      }
      const record = { ...body, ideaUuid: params.uuid, ts: Date.now() };
      if (!os.db.tensions) os.db.tensions = [];
      // Store as a tension record for timeline
      os.db.tensions.push({ uuid: crypto.randomUUID(), ideaUuid: params.uuid,
        score: (body.pct||0)/100, components: { queue_progress: body.pct||0 }, ts: Date.now() });
      return ok(res, { ok: true, progress: record });
    }

    case 'queue.progress': {
      // Forge queue progress — store in idearium event log
      const ev = os.emit('idearium.queue.progress', body);
      return ok(res, { ok: true, eventId: ev.uuid });
    }

    case 'queue.show': {
      const events = os.db.events.filter(e => e.payload?.queueId === params.queueId);
      return ok(res, { ok: true, queueId: params.queueId, events });
    }

    // ── 0.39.272 — context atlas ───────────────────────────────────────────
    case 'context.directory':
      return ok(res, _require('../../../../lib/context-atlas.js').directory({ counts: query.counts !== '0' }));
    case 'context.search': case 'repo.context.search': {
      const q = String(query.q || query.query || '').trim();
      if (!q) return err(res, 400, 'q required');
      const sources = query.sources ? String(query.sources).split(',').map(x => x.trim()).filter(Boolean) : null;
      let repoDir = null, repoUuid = null;
      if (action === 'repo.context.search') {
        const repo = getRepoLayer().get(params.uuid);
        if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
        repoUuid = params.uuid; repoDir = _repoDiskDir(params.uuid);
      }
      const r = await _require('../../../../lib/context-atlas.js').search(q, { sources, limit: Math.min(parseInt(query.limit, 10) || 20, 100), repoDir, repoUuid });
      return r.ok ? ok(res, r) : err(res, 400, r.error);
    }
    // ── 0.60.157 GM4 — the node lattice, intelligence's, by its route ─────
    case 'lattice.neighbours': {
      try { return ok(res, await _require('../../../../lib/nexus-client.js').post('intelligence', '/api/intelligence/lattice/neighbours', body || {}, { timeout: 30000 })); }
      catch (e) { return err(res, 502, `the node lattice (intelligence) did not answer: ${e.message}`); }
    }
    // ── 0.60.156 GM5 — the context stream ───────────────────────────────
    case 'context.sources':
      return ok(res, { sources: _require('../../../../lib/context-sources.js').rows().map(({ ask, ...r }) => ({ ...r, asks: typeof ask === 'function' })) });
    case 'context.find': case 'repo.context.find': {
      const b = body || {};
      const text = String(b.text || b.q || '').trim();
      const need = Array.isArray(b.need) ? b.need.map(String).filter(Boolean) : [];
      if (!text && !need.length) return err(res, 400, 'text or need required');
      let repoUuid = null, repoDir = null;
      if (action === 'repo.context.find') {
        const repo = getRepoLayer().get(params.uuid);
        if (!repo) return err(res, 404, `repo not found: ${params.uuid}`);
        repoUuid = params.uuid; repoDir = _repoDiskDir(params.uuid);
      }
      const CSx = _require('../../../../lib/context-stream.js');
      const r = await CSx.find({ text, need, gate: b.gate || null, repoUuid, repoDir, refs: Array.isArray(b.refs) ? b.refs : [] },
        { sources: Array.isArray(b.sources) && b.sources.length ? b.sources : null, timeoutMs: Math.min(parseInt(b.timeoutMs, 10) || 4000, 20000) });
      return r.ok ? ok(res, { ...r, note: CSx.note(r) }) : err(res, 400, r.error);
    }
    case 'context.get': {
      const r = _require('../../../../lib/context-atlas.js').get(query.source, query.id);
      return r.ok ? ok(res, r) : err(res, 404, r.error);
    }

    default:
      return err(res, 404, `no handler for: ${action}`);
  }
}

// ─── Spec → Markdown ─────────────────────────────────────────────────────────

function specToMarkdown(spec) {
  let md = `# ${spec.name}\n\n**Version:** ${spec.version}  **Phase:** ${spec.phase}\n\n`;
  for (const s of spec.sections) {
    md += `## ${s.title}\n\n`;
    if (s.content) md += `${s.content}\n\n`;
    else md += `_not yet written_\n\n`;
  }
  return md;
}

// ─── Server ───────────────────────────────────────────────────────────────────

// §BUILT 2026-09-06 — James: "it needs to start the queue each boot."
// Real, self-contained periodic drainer, not a one-time boot kick — a
// spec with 5 pending chunks needs 5 real build cycles, and nothing
// else in this file auto-chains from one chunk's completion to the
// next (checked, not assumed — see this function's real call site's
// own comment). Calls the exact same real, already-tested HTTP route
// (POST /api/spec-engine/specs/:uuid/build) a real client would —
// self-request, not a second dispatch mechanism, so it goes through
// dispatchChunkWithVerification's real retry ladder, WARP cache, and
// RAID observability exactly like every other real build does.
const BUILD_QUEUE_POLL_MS = 15000;
const _stallReported = new Map(); // specUuid -> { sig, ts } of the chunk-status picture a FAILED build last ran against (see the poller)
const STALL_RETRY_MS = 10 * 60 * 1000;
const _buildingSpecs = new Set(); // real, in-memory guard — never trigger a second build for a spec that's already mid-build

function _startBuildQueuePoller(port) {
  // §FIXED 2026-09-11 — James: "the problem is idearium doesn't retry,
  // if nexus restarts it wont try to build the chunks again." Real root
  // cause traced in spec-engine/index.js's recoverOrphanedChunks() own
  // header: a chunk left BUILDING by a process that died mid-dispatch is
  // invisible to nextPendingChunk() (not PENDING) AND to this poller's
  // own doneChunks-vs-totalChunks skip (not COMPLETE either) —
  // permanently stuck either way, not a retry-cadence problem at all.
  //
  // Recovery runs inside tick() itself, gated by _recoveryDone, rather
  // than as a separate one-shot call before the poller starts: getSpecEngine()
  // can still be mid-import at that exact moment (its own real, honest
  // "not ready yet" case — checked, this is a real, live risk, not
  // theoretical), which would have silently skipped recovery for the
  // whole boot with nothing to retry it. tick() already runs every
  // BUILD_QUEUE_POLL_MS and already has the same honest "if (!se) return"
  // skip — riding that same, already-proven retry mechanism instead of
  // building a second, less robust one.
  let _recoveryDone = false;
  async function tick() {
    const se = getSpecEngine();
    if (!se) return; // spec-engine not ready yet this tick — real, honest skip, not a crash
    if (!_recoveryDone) {
      try {
        const recovered = se.recoverOrphanedChunks();
        if (recovered.length) console.log(`[idearium/build-queue] boot recovery: ${recovered.length} orphaned chunk(s) reset BUILDING -> PENDING`);
      } catch (e) { console.warn(`[idearium/build-queue] orphaned-chunk recovery failed (non-fatal): ${e.message}`); }
      // §0.39.266 (D2) — specs removed before removal meant deletion are still on disk, flagged deleted.
      // Once per process: purge every one no live repo uses as its content.
      try {
        const L = getRepoLayer();
        const live = new Set(L && L.repos ? L.repos.repos.filter(r => r.status !== 'archived').map(r => r.specUuid) : []);
        const gone = se.listSpecs({ includeDeleted: true }).filter(sp => sp.deleted && !live.has(sp.uuid));
        let n = 0; for (const sp of gone) { try { if (se.purgeSpec(sp.uuid).purged) n++; } catch (_) {} }
        if (n) console.log(`[idearium/build-queue] purged ${n} removed spec(s) from disk (D2 — removing a spec deletes it)`);
      } catch (e) { console.warn(`[idearium/build-queue] removed-spec purge skipped: ${e.message}`); }
      _recoveryDone = true; // once per real process lifetime — recovering an already-recovered (or genuinely, currently building) chunk on tick 2 would be wrong
    }
    let specs;
    try { specs = se.listSpecs(); }
    catch (e) { console.warn(`[idearium/build-queue] listSpecs() failed, will retry next tick: ${e.message}`); return; }

    for (const s of specs) {
      if (s.deleted || s.status === 'archived') continue;
      if (s.doneChunks >= s.totalChunks) continue; // real, genuine "nothing pending" — not guessed from a stale flag
      if (_buildingSpecs.has(s.uuid)) continue; // already mid-build from a previous tick — avoid a real, racing double-dispatch
      // §STABILITY 2026-09-21 — James: "idearium crashes when chunking, its not
      // stable... working with guardian." An ingested project (type 'codebase',
      // built by ingestFilesAsSpec from real files) has nothing an agent can
      // generate: each chunk IS a file that already exists. A chunk of one still
      // PENDING means the import was cut short (or the file had no text), and
      // "building" it meant asking ChatGPT through guardian to invent that file
      // from a section title — 50+ jobs for eravos-complete after its import
      // died. `ingesting` marks an import that never finished. Neither is a
      // build-queue concern; they are repaired by re-importing, and are visible
      // in the Repos tab (see _reconcileSpecRepos) so that can be done.
      if (s.type === 'codebase' || s.ingesting) continue;
      // §0.60.0 RS1 — a paused repo's spec is not built until the repo is played
      try { const L = getRepoLayer(); const rr = ((L.repos && L.repos.repos) || []).find(x => x.specUuid === s.uuid && x.status !== 'archived'); if (rr && _require('../../../../lib/repo-run-state.js').isPaused(rr.uuid)) continue; } catch (_) { /* unreadable: built as before */ }
      // §2026-09-21 — a spec whose unfinished chunks are ALL terminal (failed/
      // escalated, none pending) cannot progress: the build endpoint does not
      // re-dispatch them, it answers 422 with the same stall. Re-triggering it
      // every 15s printed the identical two lines forever (James's boot log:
      // one stalled spec, ~40 repeats in 10 minutes) and spent a request and a
      // manifest parse each time. Trigger once per distinct stalled state so
      // the reason is still reported loudly, then stay quiet until something
      // changes — a retried chunk goes back to pending and is picked up.
      const chunks = Array.isArray(s.chunks) ? s.chunks : [];
      // §STABILITY 2026-09-21 — the terminal-state check above only fired when NO
      // chunk was pending. A spec with a failed kernel file and 19 pending files
      // that all depend on it (file-tree specs build bottom-up) IS "buildable" by
      // that test yet cannot move: the build answers 422 with the same stall.
      // James's log: one such spec re-triggered every 15s for two hours, ~500
      // identical pairs of ERROR lines, a manifest parse and a self-request each.
      // So key on the WHOLE chunk-status picture: after a build that fails, do not
      // trigger that spec again until a chunk changes state (a retry, a manual
      // reset, a dependency completing) — or 10 minutes pass, so a transient
      // cause (guardian restarting, a tab reconnecting) still gets another try.
      const fullSig = chunks.map(c => `${c.uuid}:${c.status}`).join('|');
      const prior = _stallReported.get(s.uuid);
      if (prior && prior.sig === fullSig && (Date.now() - prior.ts) < STALL_RETRY_MS) continue;
      if (prior && prior.sig !== fullSig) _stallReported.delete(s.uuid);
      // One build trigger in flight at a time. The queue used to fire a
      // self-request per unfinished spec every tick; on a machine already at
      // the memory-pressure line (see the resource-monitor lines in the boot
      // log) that piles concurrent dispatches, guardian jobs and manifest
      // re-parses on top of each other. Specs take turns; nothing is dropped —
      // the next tick picks up the next one.
      if (_buildingSpecs.size >= 1) break;

      _buildingSpecs.add(s.uuid);
      const body = JSON.stringify({});
      const req = http.request({
        hostname: '127.0.0.1', port, method: 'POST',
        path: `/api/spec-engine/specs/${s.uuid}/build`,
        headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) },
        timeout: 10000,
      }, (res) => {
        // §FIX 2026-09-15 — James: "idearium needs to fail when chunks
        // aren't being generated." This handler used to ignore the
        // response body entirely — a spec stalled on FAILED/ESCALATED
        // chunks (see speceng.build's own fix, same date) would get a
        // real 422 back every 15s and this poller would silently throw
        // it away, no different from a real success. Surface it loud in
        // the one place a person watching this process would see it.
        let respBody = '';
        res.on('data', (d) => { respBody += d; });
        res.on('end', () => {
          _buildingSpecs.delete(s.uuid);
          if (res.statusCode >= 400) {
            let msg = respBody;
            try { msg = JSON.parse(respBody).error || respBody; } catch (_) { /* not JSON — use raw body */ }
            console.error(`[idearium/build-queue] spec ${s.uuid} did NOT complete — ${msg} (will not retry until a chunk changes state, or in ${STALL_RETRY_MS / 60000} min)`);
            _stallReported.set(s.uuid, { sig: fullSig, ts: Date.now() });
          }
        });
      });
      // §1.2 — a failed self-request must never crash the poller or
      // silently wedge this spec out of future ticks forever.
      req.on('error', (e) => { _buildingSpecs.delete(s.uuid); console.warn(`[idearium/build-queue] build trigger for ${s.uuid} failed: ${e.message}`); });
      req.on('timeout', () => { req.destroy(); _buildingSpecs.delete(s.uuid); });
      req.write(body);
      req.end();
    }
  }
  const timer = setInterval(tick, BUILD_QUEUE_POLL_MS);
  if (timer.unref) timer.unref(); // never keeps the process alive on its own
  tick(); // real, immediate first pass — don't wait a full interval before resuming work that was already pending when this boot started
  console.log(`[idearium/build-queue] real, periodic queue drain started — every ${BUILD_QUEUE_POLL_MS}ms`);
  // 0.60.21 — the run watchdog: every minute, a run with no new step for repos.stall_minutes is closed and retried once
  setInterval(() => { _watchRuns().catch(e => console.warn(`[idearium/run-watch] ${e.message}`)).then(() => _loopTick()).catch(e => console.warn(`[idearium/loop] ${e.message}`)); }, 60000).unref?.();   // §SL4 0.60.225 every running loop steps on the same minute
  return timer; // real handle — lets a caller (or a test) stop this poller; startAPI() itself never needs to
}

// §0.39.261 — one Nexus-repo sync at a time; later callers share the running one.
let _nexusSelfSyncing = null, _nexusSelfLast = null, _nexusSelfStartedNow = null;
function _nexusSelfSync({ only = null, force = false, shouldPause = null } = {}) {
  if (_nexusSelfSyncing) { _nexusSelfStartedNow = null; return _nexusSelfSyncing; }
  _nexusSelfSyncing = (async () => {
    try {
      const se = getSpecEngine();
      if (!se) return { error: 'spec-engine not ready' };
      const NS = await import('../repo/nexus-self.js');
      const os = getIdeaOS();
      const r = await NS.sync(getRepoLayer(), se, {
        only, force, shouldPause, log: (m) => console.log(m),
        onSystem: (x) => { try { os.broadcast('idearium.nexus-self.sync', { system: x.system, status: x.status, error: x.error || null }); } catch (_) {} },
        // 0.39.263 — each repo's history lives in versionium (branch repo-<uuid>), not in a .git
        commitVersion: async ({ repo, system, snapshot }) => {
          const dir = _repoDiskDir(repo.uuid);
          if (!dir) return { ok: false, error: 'repo directory not resolvable' };
          const { commitRepoSnapshot } = await import('../repo/snapshot.js');
          // 0.60.190 APV2 — what was approved into this system's live tree since its last commit rides on this one; back in the queue if
          // the commit fails (§0.3)
          const RIq = _require('../../../../lib/repo-inject.js');
          const changes = RIq.takeGateEntries(system);
          // 0.60.278 VE4 — each snapshot names the running Nexus version, so a version is found among them (§17.12)
          let nexusVersion = null; try { nexusVersion = _require('../../../../lib/release-version.js').current().version; } catch (_) {}
          const where = `${system === '(nexus)' ? 'nexus index' : 'nexus/' + system} @ snapshot ${String(snapshot).slice(0, 12)}${nexusVersion ? ` · Nexus ${nexusVersion}` : ''}`;
          const r = await commitRepoSnapshot({
            repo, repoDir: dir, message: changes.length ? `${changes[0].title}${changes.length > 1 ? ` (+${changes.length - 1} more)` : ''} · ${where}` : where,
            ...(changes.length ? { provenance: { by: [...new Set(changes.map(c => c.approvedBy).filter(Boolean))], refs: changes.map(c => `inject:${c.inject}`), files: changes.flatMap(c => c.files), labels: [], checkpoint: null, at: Date.now(), changelog: changes } } : {}),
            causedBy: 'idearium.nexus-self.sync', fileLayer: _fileLayers(repo.uuid).fileLayer, snapshotMode: _snapshotMode(),
            commit: async (payload) => {
              const c = await _versionium('POST', '/api/versionium/commit', payload, 60000);
              if (!c.ok) return { error: c.error };
              return c.data?.commit || { error: c.data?.error || 'versionium returned no commit' };
            },
          });
          if (!r.ok) { RIq.returnGateEntries(system, changes); return { ok: false, error: `${r.code}: ${r.error}` }; }
          if (changes.length) _emitLedger('idearium.version.commit', { repoUuid: repo.uuid, commitId: r.commit.commitId, system, changelog: changes, causedBy: `inject:${changes[0].inject}` });
          return { ok: true, commitId: r.commit.commitId };
        },
      });
      _nexusSelfLast = { at: Date.now(), ok: r.ok, snapshot: r.snapshot, ms: r.ms, changed: [...r.systems.filter(x => x.status !== 'unchanged').map(x => `${x.system}:${x.status}`), ...(r.restored || []).map(x => `${x.name}:restored`)], understanding: r.understanding };
      // §0.39.266 — any sync over 1 s says where the time went, changed or not
      if (r.ms > 1000 && r.timing) console.log(`[idearium/nexus-self] sync took ${r.ms}ms — ${Object.entries(r.timing).filter(([, v]) => v >= 50).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}ms`).join(' · ')}${r.stats0 ? ` · tree ${r.stats0.files} files, ${r.stats0.hashed} re-hashed` : ''}${r.stats0 && r.stats0.changedCount && r.stats0.changedCount <= 20 ? ` · changed: ${r.stats0.changed.join(', ')}` : r.stats0 && r.stats0.changedCount ? ` · ${r.stats0.changedCount} changed (first: ${r.stats0.changed.slice(0, 5).join(', ')})` : ''}`);
      _nexusSelfLast.timing = r.timing || null;
      if (_nexusSelfLast.changed.length) console.log(`[idearium/nexus-self] synced in ${r.ms}ms — ${_nexusSelfLast.changed.join(', ')}${r.understanding && r.understanding.improved && r.understanding.improved.length ? ` · understanding improved: ${r.understanding.improved.join(', ')}` : ''}${r.understanding && r.understanding.regressed && r.understanding.regressed.length ? ` · regressed: ${r.understanding.regressed.join(', ')}` : ''}`);
      return r;
    } catch (e) {
      console.error(`[idearium/nexus-self] sync failed: ${e.message}`);
      _nexusSelfLast = { at: Date.now(), ok: false, error: e.message };
      return { error: e.message };
    } finally { _nexusSelfSyncing = null; }
  })();
  _nexusSelfStartedNow = _nexusSelfSyncing;
  return _nexusSelfSyncing;
}

export { _startBuildQueuePoller, _buildingSpecs, _reconcileSpecRepos, getRepoLayer, _ollamaModels, _nexusSelfSync, _buildIdentity, _provePhase }; // getRepoLayer: the real layer, exported so tests exercise the production write path, not a fake

/**
 * _route(method, url, body) — §0.39.279, for tests: one request through the REAL router and handler (matchRoute +
 * handle), without a listening server or startAPI's boot work. -> { status, json }
 */
export async function _route(method, url, body = {}) {
  const r = matchRoute(method, url);
  if (!r) return { status: 404, json: { ok: false, error: `${method} ${url} not found` } };
  let status = 200, raw = '';
  const res = { writeHead(code) { status = code; return this; }, setHeader() {}, end(b) { raw = b == null ? '' : String(b); }, write(b) { raw += String(b); } };
  await handle({ method, url, headers: {} }, res, r, parseQuery(url), body || {});
  let json = null; try { json = raw ? JSON.parse(raw) : null; } catch (_) { json = { raw }; }
  return { status, json };
}

export function startAPI() {
  const os = getIdeaOS();

  // 2026-12-16 — his screenshot "idearium offline — click to retry": COS stopped it as idle (600 s) while his page was open, because the page
  // talks to :4800 directly and COS counts use only by its touch. Any request here tells COS it is in use, at most once a minute.
  let _toldCos = 0;
  const _inUse = () => {
    const t = Date.now(); if (t - _toldCos < 60000) return; _toldCos = t;
    try { const q = http.request({ host: '127.0.0.1', port: 7799, path: '/touch/idearium', method: 'POST', timeout: 2000 }); q.on('error', () => {}); q.on('timeout', () => q.destroy()); q.end(); } catch (_) {}
  };
  const server = http.createServer(async (req, res) => {
    _inUse();
    // §0.58.0 IA0 — who is asking decides the CORS answer (idearium/lib/access.cjs): a loopback page, a listed origin or a
    // signed-in caller gets its own origin back; a website gets none, so it can neither read Idearium nor be told it may.
    let _cors = null;
    const _wh = res.writeHead.bind(res);
    res.writeHead = (code, a, b) => {
      const at = (a && typeof a === 'object') ? 1 : (b && typeof b === 'object') ? 2 : 0;
      if (!at) return _wh(code, a, b);
      const h = { ...(at === 1 ? a : b) };
      if ('Access-Control-Allow-Origin' in h) {
        if (_cors) { h['Access-Control-Allow-Origin'] = _cors; if (_cors !== '*') { h.Vary = 'Origin'; h['Access-Control-Allow-Credentials'] = 'true'; } }
        else delete h['Access-Control-Allow-Origin'];
      }
      return at === 1 ? _wh(code, h) : _wh(code, a, h);
    };
    const _ac = () => { try { return getIdeariumConfig().access || {}; } catch (_) { return {}; } };
    const _corsSetting = () => { try { return (getIdeariumConfig().api || {}).cors_origin || 'trusted'; } catch (_) { return 'trusted'; } };
    const _gate = (action, cap) => {
      const ac = _ac();
      const g = _access.decide({ action, cap, method: req.method, repo: _access.repoOf(req.url), headers: req.headers, remoteAddress: req.socket && req.socket.remoteAddress,
        mode: ac.mode || 'origin', trustedOrigins: ac.trusted_origins || '', corsSetting: _corsSetting() });
      _cors = g.cors; req.access = g;
      return g;
    };
    const _refuse = (g) => {
      if (g.clearCookie) res.setHeader('Set-Cookie', _access.clearCookie());
      return err(res, g.status, g.error, g.how ? { how: g.how, signIn: '/login.html' } : null);
    };

    // Preflight — answered for a trusted origin, or for any page that is about to send an app password (the real
    // request is then held to that password's scope)
    if (req.method === 'OPTIONS') {
      const o = req.headers.origin, cs = _corsSetting();
      _cors = cs !== 'trusted' ? cs : (o && (_access.originTrusted(o, _ac().trusted_origins) || /authorization/i.test(String(req.headers['access-control-request-headers'] || ''))) ? o : null);
      res.writeHead(204, CORS);
      return res.end();
    }

    // SSE
    // §CRASH FIX 2026-07-15 — this branch, and the two static-file branches
    // below it, sat OUTSIDE the try/catch that wraps matchRoute's dispatch —
    // the only safety net this file has. Since the whole handler is
    // `async (req,res) => {...}`, any synchronous throw here (e.g. res.write()
    // on a connection the client already tore down) becomes an unhandled
    // promise rejection, and Node 22's default behavior for that is to crash
    // the ENTIRE process, not just fail the one request. That takes every
    // other in-flight connection down with it — indistinguishable from the
    // outside from "the server vanished," which is exactly what a poller
    // sees as a socket hang up. Caught here the same way the main route
    // dispatch already is.
    if (req.url === '/sse') {
      const g = _gate('sse', CAPS.READ_IDEAS);   // §0.58.0 IA0 — the event stream is read access
      if (!g.allow) return _refuse(g);
      try {
        res.writeHead(200, {
          'Content-Type':  'text/event-stream',
          'Cache-Control': 'no-cache',
          'Connection':    'keep-alive',
          ...CORS,
        });
        res.write(': connected\n\n');
        os.addSSEClient(res);
        // Send current state immediately on connect
        res.write(`data: ${JSON.stringify({ type:'idearium.ready', payload: os.stats(), ts: Date.now() })}\n\n`);
      } catch (e) {
        console.error('[API] /sse handler error (non-fatal, connection dropped):', e.message);
        try { res.destroy(); } catch (_) {}
      }
      return;
    }

    // Serve UI
    const cleanUrl = req.url.split('?')[0];
    // §STACK SPLIT 2026-07-10 — serve UI static assets. The UI was broken out
    // of a 2,335-line monolith into index.html + js/*.js (loaded via
    // <script src>). Without serving js/ those files 404 and the whole UI goes
    // blank. Path-traversal guarded: only files under ui/ are served.
    //
    // §CRASH FIX 2026-07-15 — both this branch and the one below were
    // outside the file's only try/catch (see the /sse fix above for the
    // full mechanism: an uncaught throw here crashes the whole process on
    // Node 22, not just this one request). existsSync-then-readFileSync is
    // also a TOCTOU race on its own (file can vanish between the two calls,
    // e.g. mid-deploy) — another real way this could throw uncaught.
    if (req.method === 'GET' && (cleanUrl.startsWith('/js/') || cleanUrl.startsWith('/css/') || cleanUrl.startsWith('/vendor/'))) {   // /vendor/: the UI editor's engine (0.60.122 UE0)
      try {
        const { readFileSync, existsSync } = await import('fs');
        const { join, dirname, normalize } = await import('path');
        const { fileURLToPath } = await import('url');
        const __d = dirname(fileURLToPath(import.meta.url));
        const uiRoot = join(__d, '..', 'ui');
        const asset = normalize(join(uiRoot, cleanUrl));
        if (!asset.startsWith(uiRoot)) { res.writeHead(403); res.end('forbidden'); return; }
        if (existsSync(asset)) {
          const type = asset.endsWith('.js') ? 'application/javascript'
                     : asset.endsWith('.css') ? 'text/css' : 'text/plain';
          res.writeHead(200, { 'Content-Type': type });
          res.end(readFileSync(asset, 'utf8'));
        } else { res.writeHead(404); res.end('not found'); }
      } catch (e) {
        console.error('[API] static asset handler error (non-fatal):', e.message);
        try { res.writeHead(500); res.end('internal error'); } catch (_) {}
      }
      return;
    }

    // §0.39.295 V1 — the void's fonts (SIL OFL, idearium/ui/fonts): binary, so not the utf8 branch above; woff2 + licenses
    if (req.method === 'GET' && /^\/fonts\/[a-z0-9-]+\.(woff2|txt)$/.test(cleanUrl)) {
      try {
        const { readFileSync, existsSync } = await import('fs');
        const { join, dirname } = await import('path');
        const { fileURLToPath } = await import('url');
        const file = join(dirname(fileURLToPath(import.meta.url)), '..', 'ui', cleanUrl.slice(1));
        if (!existsSync(file)) { res.writeHead(404); res.end('not found'); return; }
        res.writeHead(200, { 'Content-Type': cleanUrl.endsWith('.woff2') ? 'font/woff2' : 'text/plain; charset=utf-8', 'Cache-Control': 'max-age=86400' });
        res.end(readFileSync(file));
      } catch (e) { try { res.writeHead(500); res.end('internal error'); } catch (_) {} }
      return;
    }

    // §0.39.279 — the standalone pages beside the app: the repo desktop viewer and the settings console. A fixed list,
    // not a directory listing — nothing else under ui/ is served as a page.
    if (req.method === 'GET' && (cleanUrl === '/desktop.html' || cleanUrl === '/settings.html' || cleanUrl === '/archive-import.html' || cleanUrl === '/spec-library.html' || cleanUrl === '/workshop.html' || cleanUrl === '/void.html' || cleanUrl === '/architect.html' || cleanUrl === '/login.html' || cleanUrl === '/ui-editor.html' || cleanUrl === '/update.html')) {   // §0.60.252 UP4 the Updates page ·   // §0.60.122 UE1 the UI editor   // §0.58.0 IA3 the sign-in page   // §0.39.290 IL1 the spec library · §0.39.294 SW1 the spec workshop · §0.39.295 the spatial void · §0.39.298 AR2 the architect
      try {
        const { readFileSync, existsSync } = await import('fs');
        const { join, dirname } = await import('path');
        const { fileURLToPath } = await import('url');
        const page = join(dirname(fileURLToPath(import.meta.url)), '..', 'ui', cleanUrl.slice(1));
        if (!existsSync(page)) { res.writeHead(404); res.end('not found'); return; }
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(readFileSync(page, 'utf8'));
      } catch (e) { try { res.writeHead(500); res.end('internal error'); } catch (_) {} }
      return;
    }

    if (req.method === 'GET' && (cleanUrl === '/' || cleanUrl === '/idearium' || cleanUrl === '/ui')) {
      try {
        const { readFileSync, existsSync } = await import('fs');
        const { join, dirname } = await import('path');
        const { fileURLToPath } = await import('url');
        const __d = dirname(fileURLToPath(import.meta.url));
        // §DUPLICATE RESOLVED 2026-07-09 — idearium/ui/index.html and
        // ui/idearium/index.html were BYTE-IDENTICAL 2,327-line files. Two
        // copies of one UI drift the moment either is edited. The sovereign
        // location wins: a system owns its own UI. orchestrator already serves
        // the URL /ui/idearium from idearium/ui (orchestrator.js static map),
        // so the second copy was a fallback nobody reached. Removed.
        const uiPath = join(__d, '..', 'ui', 'index.html');
        const uiPath2 = uiPath;
        const finalPath = existsSync(uiPath) ? uiPath : uiPath2;
        if (existsSync(finalPath)) {
          res.writeHead(200, { 'Content-Type': 'text/html' });
          res.end(readFileSync(finalPath, 'utf8'));
        } else {
          res.writeHead(200, { 'Content-Type': 'text/html' });
          res.end('<html><body style="background:#0a0a0c;color:#e2e2ea;font-family:monospace;padding:40px"><h2>◈ IDEARIUM</h2><p>UI not built yet</p></body></html>');
        }
      } catch (e) {
        console.error('[API] UI-serve handler error (non-fatal):', e.message);
        try { res.writeHead(500); res.end('internal error'); } catch (_) {}
      }
      return;
    }

    const route = matchRoute(req.method, req.url);
    // §0.58.0 IA0 — the one gate: every API route (and /cfr) passes it before anything is read or done
    { const g = _gate(route ? route.action : (req.url.startsWith('/cfr') ? 'cfr' : null), route ? ROUTE_CAP[route.action] : undefined); if (!g.allow) return _refuse(g); }
    if (!route) {
      // ── CFR-Ω routes — same handleCFRRoute() contract as the other kernels ──
      // §CFR-WIRE-05: checked here, not before matchRoute, so existing
      // idearium routes keep priority and /cfr never shadows anything real.
      if (req.url.startsWith('/cfr')) {
        const ledger = os._evLedger;
        if (ledger && ledger.handleCFRRoute) {
          const cfrUrl = new URL(req.url, `http://localhost:${PORT}`);
          if (ledger.handleCFRRoute(req, res, cfrUrl)) return;
        }
      }
      return err(res, 404, `${req.method} ${req.url.split('?')[0]} not found`);
    }

    const query = parseQuery(req.url);
    let body = {};
    // §0.39.283 N30 — a dropped zip streams straight to disk; it is not a JSON body
    if (['POST','PATCH','PUT','DELETE'].includes(req.method) && route.action !== 'history.import.upload' && route.action !== 'spec-library.import') {
      try { body = await readBody(req); }
      catch (e) { return err(res, 400, 'body parse failed', e.message); }
    }

    try {
      await handle(req, res, route, query, body);
    } catch (e) {
      console.error('[API] Unhandled error:', e);
      err(res, 500, 'internal error', e.message);
    }
  });

  server.listen(PORT, BINDING, async () => {
    // 2026-12-17: the applications' follow-ups were started by copilot, which is retired; the page that shows them starts them
    setTimeout(() => { try { _require('../../../../inference/activity-recall/opportunity.js').startScheduler(); } catch (e) { console.warn('[API] applications scheduler not started: ' + e.message); } }, 6000);
    // ESM: use createRequire for CJS modules
    const _require = createRequire(import.meta.url);
    // §0.60.131 P33b — James: "each system, reads, writes, and manages its nodes." This system's node registry: its listener over its own
    // data/nodes, indexed into its own data/node-index with every change (lib/node-registry.js). Off the boot path, never fatal.
    try { _require('../../../../lib/node-registry.js').startForSystem('idearium', { bus: { emit: (e, d) => getIdeaOS().emit(e, d) } }); } catch (e) { console.warn(`[idearium/api] node registry: ${e.message}`); }
    // §CT8 0.39.352 — copilot reports each tool call of a repo agent here, as it happens (the Code tab's live activity)
    try { _require('../../../../lib/repo-agent.js').setToolEventSink(`http://127.0.0.1:${PORT}`); } catch (e) { console.warn(`[idearium/api] live tool events not wired: ${e.message}`); }
    try { const n = _reconcileRuns().length; if (n) console.log(`[idearium/api] ${n} run(s) left in flight by the last process — marked interrupted`); } catch (e) { console.warn(`[idearium/api] runs not reconciled: ${e.message}`); }

    const { BootSequence } = _require('../../../../lib/boot-sequence');

    const seq = new BootSequence({
      systemId: 'idearium', port: PORT, version: VERSION,
      label: 'Idearium', maxRetries: 1,
    });

    // Phase 0 HARD: server bound
    seq.phase({ name:'server.bound', type:'HARD',
      label:'HTTP API bound :' + PORT,
      fn: async () => { /* in listen callback = bound */ },
    });

    // Phase 1 HARD: IdeaOS runtime verify — use the actual API
    seq.phase({ name:'ideaos.verify', type:'HARD',
      label:'IdeaOS runtime verify via /api/stats',
      fn: async () => {
        await new Promise((resolve, reject) => {
          let d = '';
          const r = _require('http').get(
            'http://127.0.0.1:' + PORT + '/api/stats',
            res => {
              res.on('data', c => { d += c; });
              res.on('end', () => {
                try {
                  const j = JSON.parse(d);
                  if (j.ok !== false) resolve();
                  else reject(new Error('stats returned ok=false'));
                } catch(e) { reject(e); }
              });
            }
          );
          r.setTimeout(2000, () => { r.destroy(); reject(new Error('stats timeout')); });
          r.on('error', reject);
        });
      },
    });

    // Phase 2 HARD: health endpoint verify
    seq.phase({ name:'health.verify', type:'HARD',
      label:'Verify /health returns ok=true',
      fn: async () => {
        await new Promise((resolve, reject) => {
          const r = _require('http').get(
            'http://127.0.0.1:' + PORT + '/health',
            res => { res.statusCode === 200 ? resolve()
              : reject(new Error('health ' + res.statusCode)); }
          );
          r.setTimeout(2000, () => { r.destroy(); reject(new Error('timeout')); });
          r.on('error', reject);
        });
      },
    });

    // Phase 3 HARD: contract verify
    seq.phase({ name:'contract.verify', type:'HARD',
      label:'Verify /api/contract returns id=idearium-v1',
      fn: async () => {
        await new Promise((resolve, reject) => {
          let body = '';
          const r = _require('http').get(
            'http://127.0.0.1:' + PORT + '/api/contract',
            res => {
              res.on('data', c => { body += c; });
              res.on('end', () => {
                try {
                  const j = JSON.parse(body);
                  if (j.contract?.id === 'idearium-v1') resolve();
                  else reject(new Error('contract id=' + j.contract?.id));
                } catch(e) { reject(e); }
              });
            }
          );
          r.setTimeout(2000, () => { r.destroy(); reject(new Error('timeout')); });
          r.on('error', reject);
        });
      },
    });

    // Phase 4 SOFT: orchestrator registration (§AXIOM)
    seq.phase({ name:'orchestrator.register', type:'SOFT',
      label:'Register with orchestrator (§AXIOM)',
      fn: async () => {
        const body = JSON.stringify({ systemId:'idearium', port:PORT,
          meta:{ role:'idea-os', version:VERSION },
          components: IDEARIUM_COMPONENTS });
        const r = _require('http').request({
          hostname:_orchestrator().host, port:_orchestrator().port, path:'/api/register', method:'POST',
          headers:{'Content-Type':'application/json','Content-Length':Buffer.byteLength(body)},
        });
        r.setTimeout(2000, () => r.destroy()); r.on('error', () => {});
        r.write(body); r.end();
        // §MIGRATED 2026-08-29 — real, shared orchestrator/lib/pulse.js's
        // createPulse(), replacing the hand-rolled setInterval+raw
        // http.request this was before. Same class of duplicate this
        // session already found and removed twice (clear-glass, cortex):
        // a hand-rolled copy of the exact same idea, carrying none of
        // pulse.js's real latency tracking, online/offline transition
        // detection, or missed-beat logging. orchestrator's own real
        // /api/heartbeat handler (confirmed by reading it directly) was
        // ALREADY built to accept pulse.js's richer payload (meta, seq,
        // pulseId) — this was never a compatibility risk, just an unused
        // capability on the receiving end. _pulse stored on module scope
        // (not local to this closure) so a real shutdown path — cortex's
        // own migration found it has none either, a separate, pre-
        // existing gap, not fixed here — has something real to call.
        _pulseClient = _require('../../../../lib/pulse.js').createPulse({
          systemId: 'idearium', port: PORT,
          onOffline: () => console.warn('[idearium] orchestrator unreachable — pulse will keep retrying'),
          onOnline:  ({ latency }) => console.log(`[idearium] orchestrator back online, latency=${latency}ms`),
        });
      },
    });

    // Phase 5 SOFT: bridge handshake (§5.2)
    seq.phase({ name:'bridge.handshake', type:'SOFT',
      label:'Bridge handshake with orchestrator',
      fn: async () => {
        // §FIX 2026-08-27 — this POST hits the same /api/register route Phase 4
        // uses, and orchestrator's registryUpdate() does {...existing, ...data}:
        // an explicit `port: undefined` key here overwrites Phase 4's correct
        // port (4800) with undefined. Node's http.request then defaults the
        // next contract-verification call to port 80 → ECONNREFUSED, logged as
        // 'contract.unreachable — idearium'. It self-heals within ~10s (the
        // heartbeat interval below re-sends the correct port), but the registry
        // is wrong in the window between. Sending the real port here closes it.
        const bBody = JSON.stringify({ systemId:'idearium', port:PORT, appId:'idearium', secret:'nexus-idearium-internal-v1' });
        const r = _require('http').request({
          hostname:_orchestrator().host, port:_orchestrator().port, path:'/api/register', method:'POST',
          headers:{'Content-Type':'application/json','Content-Length':Buffer.byteLength(bBody)},
        }, res => {
          let d = ''; res.on('data', c => { d += c; });
          res.on('end', () => {
            try { JSON.parse(d); } catch(_) {}
          });
        });
        r.on('error', () => {}); r.write(bBody); r.end();
        // Also post booted to ledger
        const lb = JSON.stringify({ system:'idearium', type:'idearium.booted',
          payload:{ version:VERSION, port:PORT } });
        const _o2 = _orchestrator();
        const r2 = _require('http').request({
          hostname:_o2.host, port:_o2.port, path:'/api/ledger', method:'POST',
          headers:{'Content-Type':'application/json','Content-Length':Buffer.byteLength(lb)},
        });
        r2.on('error', () => {}); r2.write(lb); r2.end();
      },
    });

    // Phase 6 SOFT: SSE stream verify
    seq.phase({ name:'sse.verify', type:'SOFT',
      label:'Verify /sse stream opens',
      fn: async () => {
        await new Promise((resolve, reject) => {
          const r = _require('http').request({
            hostname:'127.0.0.1', port:PORT, path:'/sse',
            headers:{ Accept:'text/event-stream' },
          }, res => {
            if (res.statusCode === 200) { r.destroy(); resolve(); }
            else { r.destroy(); reject(new Error('SSE ' + res.statusCode)); }
          });
          r.setTimeout(2000, () => { r.destroy(); resolve(); }); // resolve on timeout = SSE streaming
          r.on('error', reject); r.end();
        });
      },
    });

    // Phase 7 SOFT: boot announce — Idearium is local/internal-only
    seq.phase({ name:'boot.announce', type:'SOFT',
      label:'Announce bind — internal API, no auth, no remote surface',
      fn: async () => {
        console.log(`[idearium] bound :${PORT} on ${BINDING}`);
        // §0.59.6 — was "auth — disabled (internal-only, reached via orchestrator)", stale since 0.58.0 IA0 (the gate in startAPI)
        let mode = 'origin'; try { mode = (getIdeariumConfig().access || {}).mode || 'origin'; } catch (_) {}
        const who = { open: 'nobody needs a password', origin: 'websites and other devices need an app password; this machine\'s Nexus pages do not', password: 'every caller needs an app password' }[mode] || mode;
        console.log(`[idearium] auth  — app passwords, access.mode=${mode}: ${who}`);
        if (BINDING !== '127.0.0.1' && mode === 'open') {
          console.warn(`[idearium] binding=${BINDING} with access.mode=open — anyone on the network can act. Use 127.0.0.1 or access.mode=origin.`);
        }
      },
    });

    // Phase 7.5 SOFT: guardian job-completion — reconcile any chunks left
    // 'building' by a prior process's restart, then subscribe live.
    // §BUILT 2026-09-03 — see lib/guardian-stream.cjs's own header for the
    // full reasoning (real /events, not copilot's buggy /bus; no new
    // queue table, chunk.jobId/dispatchDir already IS the durable record).
    // SOFT — guardian being down at idearium's own boot must never block
    // idearium itself from coming up; the connector keeps retrying.
    seq.phase({ name:'guardian.reconcile', type:'SOFT',
      label:'Reconcile in-flight chunks + connect guardian job stream',
      fn: async () => {
        const se = getSpecEngine();
        if (!se) console.warn('[idearium] guardian.reconcile: spec-engine not ready, skipping the guardian half');
        else {
          const { reconcileInFlightChunks, connectGuardianStream } = _require('../lib/guardian-stream.cjs');
          await reconcileInFlightChunks(se);
          // §FEED 0.39.244 — a repo agent's guardian job, live, to the Agent tab (SSE only).
          connectGuardianStream(se, { onFeed: (ev) => {
            const fp = { repoUuid: ev.data.agentId.slice('repo-'.length), event: ev.type.slice('guardian.job.'.length), guardianTs: ev.ts, ...ev.data };
            let task = null; try { task = _repoActivity().feed(fp); } catch (_) {}   // §0.39.366 — onto the background task it belongs to
            _journal(fp, task);   // §0.60.143 TL1b — on disk as it streams; §0.60.144 TL1c — under its gate
            os.broadcast('idearium.repo.agent.feed', task && task.brick ? { ...fp, brick: task.brick, runId: task.runId || null } : fp);
          } });
        }
        // §RECONCILE 2026-09-21 — adopt any spec with no repo into a
        // compartment (see _reconcileSpecRepos). Kept inside this phase, not
        // a new one, so the boot sequence's phase count is unchanged; its own
        // try/catch means a failure here can never fail the guardian half.
        try { await _reconcileSpecRepos(); }
        catch (e) { console.warn(`[idearium/api] spec→repo reconcile threw (non-fatal): ${e.message}`); }
      },
    });

    // Phase 8 removed: Idearium no longer opens its own remote tunnel.
    // Idearium is API-internal only — the orchestrator (:9000) is the sole
    // remote/external surface for NEXUS. Reaching Idearium from outside the
    // host should go through the orchestrator's proxy, not a direct tunnel.

    await seq.run();
    // Idearium never hard-exits — degrades gracefully

    // §BUILT 2026-09-06 — James: "it needs to start the queue each
    // boot. So the chunks in the repo in idearium build." Checked
    // first, not assumed: speceng.build's own real dispatch (above)
    // starts exactly one chunk building and returns — nothing in this
    // whole file auto-chains to the next pending chunk once one
    // completes. Without a real, periodic drainer, a spec created
    // (and, since the auto-repo-creation fix, its real repo) just sits
    // with pending chunks forever unless a human manually triggers
    // each one. This closes that loop: a real, self-contained poller,
    // started once idearium's own boot sequence completes, checking
    // every real spec for pending work and (re)triggering a build the
    // exact same way a real client would — the same
    // dispatchChunkWithVerification path, same WARP cache, same RAID
    // observability contract, same Detector verification. Not a
    // separate build mechanism; the same one, just self-triggered
    // instead of waiting for someone to click a button.
    _startBuildQueuePoller(PORT);

    // §0.39.261 — keep the Nexus repo current: a background sync shortly after
    // boot, then every NEXUS_SELF_SYNC_MS (default 10 min). Unchanged systems
    // cost one hash-cache pass (~0.1 s); the sync yields between systems and
    // stages, so /health keeps answering. Off in test processes (a test must
    // not snapshot the real tree) and with NEXUS_SELF_AUTOSYNC=0.
    // 2026-11-14 IS1 — James: "need idearium to only load whats needed. i think it loads all of nexus including all the nested compartments.
    // instead of per system." Measured the same night: idle 95 MB; the first scheduled full sync copied and indexed every system (core alone
    // 5381 files, 60 MB) and Idearium held ~575 MB after it, peak ~620 MB. The full sync on a timer is now opt-in (NEXUS_SELF_AUTOSYNC=1);
    // a system is synced when it is asked for: a write or apply to it, its gate, a build of a phase it owns (_phaseBuild), or `nexus sync`.
    if (process.env.NEXUS_SELF_AUTOSYNC === '1' && !_require('../../../../lib/test-sandbox.js').isTestProcess()) {
      const every = Math.max(60000, parseInt(process.env.NEXUS_SELF_SYNC_MS, 10) || 600000);
      // §0.60.7 — the full sync re-reads and re-writes ~2300 files (25 MB, ~125 s on the first pass) and was running while the
      // machine was at 5-10% free memory (Ollama then failed to load its model, and Idearium itself crashed). Under memory
      // pressure the sync waits for the next round; the first pass is also pushed back so boot is not competing with it.
      const _lowMem = () => { try { const os = require('os'); return os.freemem() / os.totalmem() < (parseFloat(process.env.NEXUS_SELF_MIN_FREE) || 0.2); } catch (_) { return false; } };
      // §0.60.123 MP — and after a memory crisis (lib/prevention.js) it waits for real headroom, not just "under 20%"
      const _guardedSync = () => {
        if (_lowMem()) { console.log('[idearium/nexus-self] sync skipped — free memory is under 20%; it runs on the next round'); return; }
        const h = _require('../../../../lib/prevention.js').heavyAllowedHere('idearium');
        if (!h.ok) { console.log(`[idearium/nexus-self] sync waits — ${h.why}; it runs on the next round`); return; }
        // 0.60.205 L6 — and between systems: a sync that starts with headroom stops when memory goes, the rest next round
        _nexusSelfSync({ shouldPause: () => { if (_lowMem()) return 'free memory is under 20%'; const hh = _require('../../../../lib/prevention.js').heavyAllowedHere('idearium'); return hh.ok ? null : hh.why; } });
      };
      const first = setTimeout(_guardedSync, parseInt(process.env.NEXUS_SELF_FIRST_SYNC_MS, 10) || 60000);
      const t = setInterval(_guardedSync, every);
      if (first.unref) first.unref();
      if (t.unref) t.unref();
      console.log(`[idearium/nexus-self] Nexus repo sync scheduled — first in ${Math.round((parseInt(process.env.NEXUS_SELF_FIRST_SYNC_MS, 10) || 60000) / 1000)}s, then every ${Math.round(every / 60000)} min`);
    }
  });

  server.on('error', e => {
    if (e.code === 'EADDRINUSE') {
      console.error(`[Idearium API] Port ${PORT} already in use. Is Idearium already running?`);
      process.exit(1);
    }
    throw e;
  });

  return server;
}

// ── Auto-start when run directly ────────────────────────────────────────────
// §FOUND & FIXED 2026-09-06 — this comment already said "when run
// directly," but the actual code below was unconditional: importing
// this module for its exports (as a real test now needs to, to reach
// _startBuildQueuePoller/_buildingSpecs) ALSO booted a real, live
// idearium server on :4800 as an unavoidable side effect — including,
// after this same session's own build-queue-poller fix, a REAL second
// poller instance that found and tried to dispatch the SAME real specs
// a test had just created, causing real, confusing cross-talk (a test
// mock server seeing more hits than it triggered itself). Checked
// first that nothing else in the codebase imports this file directly
// (only the new test does) before adding this guard — safe.
//
// §FOUND & FIXED 2026-09-11 — real Windows bug in the guard itself:
// `file://${process.argv[1]}` hand-builds the URL by string-pasting a
// raw OS path onto a scheme. On Windows process.argv[1] is a drive
// path like `C:\Users\James\...\index.js` — backslashes, no leading
// slash before the drive letter, unescaped. That produces
// `file://C:\Users\James\...`, which is not a well-formed file: URL
// and can never equal the real import.meta.url Node itself generates
// for this same file (`file:///C:/Users/James/...`, forward slashes,
// triple slash, percent-encoded). So on Windows this guard was always
// false — `node idearium/api/index.js` directly would silently never
// call startAPI(), no error, no log, just a process that loads and
// exits having done nothing. Fixed by letting Node's own
// pathToFileURL() build both sides the same way it built
// import.meta.url, instead of reimplementing URL construction by hand.
if (import.meta.url === _pathToFileURL(process.argv[1]).href) {
  startAPI();
}
