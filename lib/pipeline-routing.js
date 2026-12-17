'use strict';
/**
 * lib/pipeline-routing.js — the build pipeline's routing and fallback policy.
 * comp_id: nexus.lib.pipeline-routing
 * UUID: nexus-lib-pipeline-routing-v1-0000-2026-1001-jamesbrooks-001
 * Map: docs/2026-10-01-routing-registry-genesis-phasemap.spec (RG1)
 *
 * James: "can we have full options for fallback logic, routing. what could improve stability with the pipeline?"
 *
 * Before: ONE hard-coded hop (chatgpt → gemini, idearium/api speceng.build), tried once, no memory of a provider
 * that is down. This module is the policy; chunk-dispatch walks the route it returns.
 *
 *   policyFrom(config, overrides)   the routing.* config (idearium/lib/config-core.cjs) → a policy object
 *   plan({ preferAgent, block, policy, records, now })
 *                                   → { route: [{ provider, why }], skipped: [{ provider, why }], mode }
 *       modes  fixed       the chosen agent only
 *              chain       the chosen agent, then the fallback chain (block's own `fallback:` first, then global)
 *              local-first ollama first, then the chosen agent and the chain
 *              economy     the candidates ordered by lib/economy/router.choose (what has worked, cost, latency)
 *   classify(result)                a failed attempt → empty · truncated · refused · timeout · provider-down ·
 *                                   rate-limit · login · unknown (guardian/lib/job-retry.js classify, the seam
 *                                   detector's summary, the error text)
 *   shouldFallback(cls, policy)     does this class move to the next provider? (login never: it needs a person)
 *   breaker                         per provider: `threshold` failures in a row open it for `cooldownMs`; an open
 *                                   provider is skipped (recorded, never silent); a success closes it.
 *
 * Reuse (§8.6): inference/agent-system/agent-providers.js (the one list), lib/economy/router.js (the learned order), the breaker shape of
 * guardian/lib/dispatch-ladder.js, the classes of guardian/lib/job-retry.js. Pure apart from the breaker's in-process
 * state; nothing written to disk.
 */
const MODULE_ID = 'nexus.lib.pipeline-routing';
const VERSION = '1.0.0';

const MODES = Object.freeze(['learned', 'fixed', 'chain', 'local-first', 'economy']);
const CLASSES = Object.freeze(['empty', 'truncated', 'refused', 'timeout', 'provider-down', 'rate-limit', 'login', 'tool-errors', 'lost', 'unknown']);   // §CT6 tool-errors · §0.60.50 CE10 lost
// §CT2 0.39.348 — James: "if its not equipped for the task". A crash is not the only sign: the verdicts that come later —
// its file failed its test, its draft was dismissed, its output broke a constraint — say a model was not up to the job.
// They teach the learned order (a failed record for that kind of job); they never open a breaker (the provider is up).
const VERDICTS = Object.freeze(['test-failed', 'dismissed', 'constraint']);
const DEFAULTS = Object.freeze({
  mode: 'learned',
  chain: ['ollama', 'gemini', 'chatgpt', 'claude', 'deepseek'],   // provider-list: chosen — a build chain; perplexity (search) is left out on purpose
  ollamaModels: [],        // §0.39.287 — each listed model is its own candidate (ollama:<model>), learned separately
  learnMinRecords: 4,      // below this many outcomes for a chunk type, learned mode keeps the chain order
  fallbackOn: ['empty', 'truncated', 'refused', 'timeout', 'provider-down', 'rate-limit', 'lost', 'unknown'],
  maxHops: 3,
  attemptsPerHop: 6,
  breakerThreshold: 3,
  breakerCooldownMs: 10 * 60 * 1000,
  skipOpen: true,
  // §CT6 0.39.352 — James: "if the 3b fails, switch to the 7b, then the 16b deepseek, then the agents. have all of this
  // configurable." The escalation ladder for a phase build (ladder() below): written, or derived.
  escalate: true,
  escalation: [],          // empty = derived: the Ollama models smallest first, then the chain's agents
  escalateOn: ['failed', 'blocked', 'incomplete', 'tool-errors'],
  retriesPerRung: 1,
  maxToolErrors: 3,
  minBuildB: 3,            // §0.39.355 PB1 — a derived ladder leaves off Ollama models smaller than this (0 = keep all)
  chunkPhases: 'auto',     // §0.39.361 SB51 — build a phase one file at a time: auto (when the ladder starts on Ollama) · always · never
  ladderLearn: true,       // §0.39.361 AR1 — order the ladder by what past builds say of each agent (inference/agent-system/agent-record.js)
  // §0.60.0 PC1 — James: "an intent for the reasoning, to map and plan, then ollama codes in chunks". A phase build plans
  // first with a reasoning agent (lib/phase-plan.js), then each planned file goes to the coder ladder, Ollama first.
  planCode: 'auto',        // auto (an Ollama model on the ladder and a reasoning agent to plan) · always · never
  planner: '',             // who plans: empty = the first agent on the ladder that is not Ollama
  planAttempts: 2,         // a refused plan goes back with its problems this many times in all
  // 0.60.18 EX0 — James: "wire Idearium's phase build through the contract scheduler". A held plan runs as a .contract:
  // a brick per file, independent ones at once, each pass a checkpoint, the phase passing only on its proof (integration)
  contractBuild: true,     // false = the planned files one after another, as before 0.60.18
  // §0.60.171 CB2 — James, 2026-10-19: "prioritize gemini". The first browser coder; the learned order may not move it down.
  // preferOver: 'browser' keeps the local models first (his 2026-10-19 spine: "ollama first") · 'all' puts it before them too
  preferCoder: 'gemini', preferOver: 'browser',
  // 2026-11-17 — James: "needs to not be using claude unless absolutely necassary, then fallback to alternative accounts." · "pipeline working.
  // nothing less. ollama building it." Agents named here go last on every ladder, after the learned order and the preferred coder, so they
  // are asked only when every other rung has failed. Their accounts then fall back in Guardian (account-routing chain, 0.60.25).
  lastResort: ['claude'],
  // 2026-11-18 OL5a — James: "no 30b for all of its steps per pipeline or request. then unload." on: a planned build's files go rung by rung
  // (one pass per model, that model loaded once and unloaded after); off: each file climbs the whole ladder before the next.
  batchByModel: true,
  testFirst: 'require',    // §0.60.141 TF2 — James: "needs to build a test first": require (no usable test → not built) | prefer (built anyway, said) | off
  emergeLadder: [],   // EMB2 0.60.615 — the Emerge rung's Ollama models, smallest first; empty: the rung's one model
  emergeFirst: 'prefer',   // EMB1 0.60.421 — James: "emerge, we need to get it coding": a new planned JS file is tried in Emerge first (compiler-checked, retried, its expectation test), else the ladder: prefer | off
  contractDepth: 3,        // §BR2 0.60.40 — how many levels a brick may split (its actions, then the steps inside one)
  contractConcurrency: 2,  // bricks at once (1–8)
});
const ESCALATE_ON = Object.freeze(['failed', 'blocked', 'incomplete', 'tool-errors']);

function _providers() { try { return require('../inference/agent-system/agent-providers.js'); } catch (_) { return null; } }
// §0.39.287 — a candidate is a provider, or provider:model (an Ollama model, learned on its own)
function _norm(n) {
  const P = _providers(); const s = String(n || '').trim().toLowerCase(); if (!s) return null;
  const i = s.indexOf(':'); const base = i > 0 ? s.slice(0, i) : s, model = i > 0 ? s.slice(i + 1) : '';
  const b = P ? P.normalize(base) : base;
  return model ? `${b}:${model}` : b;
}
function baseOf(id) { const s = String(id || ''); const i = s.indexOf(':'); return i > 0 ? s.slice(0, i) : s; }
function modelOf(id) { const s = String(id || ''); const i = s.indexOf(':'); return i > 0 ? s.slice(i + 1) : null; }
function _known(n) { const P = _providers(); return P ? P.isKnown(baseOf(n)) : true; }

/** jobTypeOf(block | chunk) — what kind of chunk this is, the key outcomes are learned under:
 *  a spec block → build:<block id>; a file chunk → build:file.<ext> (build:file.js, build:file.md …) */
function jobTypeOf(x = {}) {
  const file = x.realPath || (x.file && x.file.path) || null;
  if (file) { const m = String(file).toLowerCase().match(/\.([a-z0-9]+)$/); return `build:file.${m ? m[1] : 'none'}`; }
  return `build:${x.sectionId || x.id || 'chunk'}`;
}

function _list(v) {
  if (Array.isArray(v)) return v.map(String);
  if (typeof v === 'string') return v.split(/[\s,>]+/).filter(Boolean);
  return [];
}

/** policyFrom(cfg, overrides) — config values (routing.*) → a policy; anything missing takes the default */
function policyFrom(cfg = {}, overrides = {}) {
  const g = (k, alt) => (cfg[k] !== undefined && cfg[k] !== null && cfg[k] !== '' ? cfg[k] : alt);
  const p = {
    mode: g('mode', DEFAULTS.mode),
    chain: _list(g('chain', DEFAULTS.chain)),
    fallbackOn: _list(g('fallback_on', g('fallbackOn', DEFAULTS.fallbackOn))),
    maxHops: Number(g('max_hops', g('maxHops', DEFAULTS.maxHops))),
    attemptsPerHop: Number(g('attempts_per_hop', g('attemptsPerHop', DEFAULTS.attemptsPerHop))),
    breakerThreshold: Number(g('breaker_threshold', g('breakerThreshold', DEFAULTS.breakerThreshold))),
    breakerCooldownMs: Number(g('breaker_cooldown_ms', g('breakerCooldownMs', DEFAULTS.breakerCooldownMs))),
    skipOpen: g('skip_open', g('skipOpen', DEFAULTS.skipOpen)) !== false,
    ollamaModels: _list(g('ollama_models', g('ollamaModels', DEFAULTS.ollamaModels))),
    learnMinRecords: Number(g('learn_min_records', g('learnMinRecords', DEFAULTS.learnMinRecords))),
    escalate: g('escalate', DEFAULTS.escalate) !== false,
    escalation: _list(g('escalation', DEFAULTS.escalation)),
    escalateOn: _list(g('escalate_on', g('escalateOn', DEFAULTS.escalateOn))),
    retriesPerRung: Number(g('retries_per_rung', g('retriesPerRung', DEFAULTS.retriesPerRung))),
    maxToolErrors: Number(g('max_tool_errors', g('maxToolErrors', DEFAULTS.maxToolErrors))),
    minBuildB: Number(g('min_build_b', g('minBuildB', DEFAULTS.minBuildB))),
    chunkPhases: ['auto', 'always', 'never'].includes(String(g('chunk_phases', g('chunkPhases', DEFAULTS.chunkPhases)))) ? String(g('chunk_phases', g('chunkPhases', DEFAULTS.chunkPhases))) : DEFAULTS.chunkPhases,
    ladderLearn: g('ladder_learn', g('ladderLearn', DEFAULTS.ladderLearn)) !== false,
    planCode: ['auto', 'always', 'never'].includes(String(g('plan_code', g('planCode', DEFAULTS.planCode)))) ? String(g('plan_code', g('planCode', DEFAULTS.planCode))) : DEFAULTS.planCode,
    planner: String(g('planner', DEFAULTS.planner) || '').trim().toLowerCase(),
    planAttempts: Number(g('plan_attempts', g('planAttempts', DEFAULTS.planAttempts))),
    contractBuild: !['false', 'off', '0'].includes(String(g('contract_build', g('contractBuild', DEFAULTS.contractBuild)))),
    preferCoder: String(g('prefer_coder', g('preferCoder', DEFAULTS.preferCoder)) || '').toLowerCase() || null,
    preferOver: String(g('prefer_over', g('preferOver', DEFAULTS.preferOver))).toLowerCase() === 'all' ? 'all' : 'browser',
    batchByModel: !['off', 'false', '0', 'no'].includes(String(g('batch_by_model', g('batchByModel', DEFAULTS.batchByModel))).toLowerCase()),
    lastResort: _list(g('last_resort', g('lastResort', DEFAULTS.lastResort))).map(x => String(x).toLowerCase()),
    emergeFirst: ['off', 'false', '0'].includes(String(g('emerge_first', g('emergeFirst', DEFAULTS.emergeFirst))).toLowerCase()) ? 'off' : 'prefer',   // EMB1
    buildSnapshot: ['required', 'optional', 'off'].includes(String(g('build_snapshot', 'required'))) ? String(g('build_snapshot', 'required')) : 'required',   // 0.60.628 (his): the snapshot before a build
    // EMB2 0.60.615: the rung's model ladder, smallest first (a list, or a comma-separated string as the settings screen keeps it)
    emergeLadder: (Array.isArray(g('emerge_ladder', null)) ? g('emerge_ladder', []) : String(g('emerge_ladder', '') || '').split(',')).map(s => String(s).trim()).filter(Boolean),
    testFirst: (() => { const v = String(g('test_first', g('testFirst', DEFAULTS.testFirst))).toLowerCase(); return ['off', 'false', '0'].includes(v) ? 'off' : v === 'prefer' ? 'prefer' : 'require'; })(),
    contractDepth: Math.max(1, Math.min(8, Number(g('contract_depth', g('contractDepth', DEFAULTS.contractDepth))) || DEFAULTS.contractDepth)),
    contractConcurrency: Number(g('contract_concurrency', g('contractConcurrency', DEFAULTS.contractConcurrency))),
    // 0.60.12 — intent routing for reasoning (lib/reasoning-route.js), a setting: on/off and who reasons
    reason_route: ['on', 'off'].includes(String(g('reason_route', g('reasonRoute', 'on')))) ? String(g('reason_route', g('reasonRoute', 'on'))) : 'on',
    reasoner: String(g('reasoner', '') || '').trim().toLowerCase(),
    reason_kinds: String(g('reason_kinds', g('reasonKinds', '')) || '').trim(),   // 0.60.14 his intent map additions (lib/reasoning-route.js)
    // §HP4 0.52.0 — how much each failure class counts against a provider (lib/economy/router.js scores)
    signalWeights: (() => { try { return require('./economy/router.js').signalWeightsFrom(g('signal_weights', g('signalWeights', ''))); } catch (_) { return {}; } })(),
    ...overrides,
  };
  if (!MODES.includes(p.mode)) p.mode = DEFAULTS.mode;
  if (!(p.maxHops >= 1)) p.maxHops = DEFAULTS.maxHops;
  if (!(p.attemptsPerHop >= 1)) p.attemptsPerHop = DEFAULTS.attemptsPerHop;
  p.fallbackOn = p.fallbackOn.filter(c => CLASSES.includes(c));
  p.escalateOn = (p.escalateOn || []).filter(c => ESCALATE_ON.includes(c));
  if (!(p.retriesPerRung >= 1)) p.retriesPerRung = DEFAULTS.retriesPerRung;
  if (!(p.maxToolErrors >= 0)) p.maxToolErrors = DEFAULTS.maxToolErrors;
  if (!(p.planAttempts >= 1 && p.planAttempts <= 5)) p.planAttempts = DEFAULTS.planAttempts;
  if (!(p.contractConcurrency >= 1 && p.contractConcurrency <= 8)) p.contractConcurrency = DEFAULTS.contractConcurrency;
  return p;
}

// ── breaker: per provider, in process ─────────────────────────────────────────
const _breakers = new Map();   // provider → { fails, openUntil, lastClass, lastAt }
const breaker = {
  state(provider, now = Date.now()) {
    const b = _breakers.get(provider);
    if (!b) return { provider, open: false, fails: 0 };
    return { provider, open: now < b.openUntil, fails: b.fails, openUntil: b.openUntil || null, lastClass: b.lastClass || null, lastAt: b.lastAt || null };
  },
  failure(provider, cls, policy = DEFAULTS, now = Date.now()) {
    const b = _breakers.get(provider) || { fails: 0, openUntil: 0 };
    // a request problem that is not the provider's fault does not count against it
    if (cls === 'truncated' || cls === 'refused' || cls === 'tool-errors' || VERDICTS.includes(cls)) { b.lastClass = cls; b.lastAt = now; _breakers.set(provider, b); return this.state(provider, now); }
    b.fails += 1; b.lastClass = cls; b.lastAt = now;
    if (b.fails >= (policy.breakerThreshold || DEFAULTS.breakerThreshold)) { b.openUntil = now + (policy.breakerCooldownMs || DEFAULTS.breakerCooldownMs); b.fails = 0; }
    _breakers.set(provider, b);
    return this.state(provider, now);
  },
  success(provider) { _breakers.delete(provider); },
  all(now = Date.now()) { return [..._breakers.keys()].map(p => this.state(p, now)); },
  reset(provider) { if (provider) _breakers.delete(provider); else _breakers.clear(); },
};

/** plan(...) — the ordered route for one chunk, each step with its reason; skipped providers say why */
function plan({ preferAgent = null, block = null, chunk = null, jobType = null, policy = DEFAULTS, records = null, now = Date.now(), economyPolicy = null } = {}) {
  const p = policy.mode ? policy : policyFrom(policy);
  const route = [], skipped = [];
  const seen = new Set();
  const add = (name, why) => {
    const n = _norm(name);
    if (!n || seen.has(n)) return;
    seen.add(n);
    if (!_known(n)) { skipped.push({ provider: n, why: 'not a known provider (lib/agent-providers)' }); return; }
    const st = breaker.state(n, now);
    if (st.open && p.skipOpen) { skipped.push({ provider: n, why: `breaker open until ${new Date(st.openUntil).toISOString()} (last: ${st.lastClass})` }); return; }
    route.push({ provider: n, why });
  };
  const blockChain = block && Array.isArray(block.fallback) ? block.fallback : _list(block && block.fallback);
  const chosen = preferAgent || (block && block.agent) || null;

  const jt = jobType || jobTypeOf(chunk || block || {});
  // ollama → each configured model (learned mode); a name already naming a model stays as it is
  const expand = (list) => list.flatMap(c => (_norm(c) === 'ollama' && p.ollamaModels.length) ? p.ollamaModels.map(m => `ollama:${m}`) : [c]);

  if (p.mode === 'learned') {
    // §0.39.287 — James: "smart fallback for ollama and guardian, learn which models are best for what chunks".
    // Candidates: the chosen agent, the block's fallback, the chain (Ollama as its models). With enough recorded outcomes
    // for this chunk type, the economy's learning router orders them (Thompson sampling over ok/failed per
    // jobType × provider:model — exploration built in); until then, the chain order, said so.
    const cands = [...new Set(expand([chosen, ...blockChain, ...p.chain].filter(Boolean)).map(_norm).filter(Boolean))];
    let order = cands, why = 'chain order';
    try {
      const recs = (records || (() => { try { return require('./economy/ledger.js').records(); } catch (_) { return []; } })())
        .filter(r => r.jobType === jt);
      const n = recs.filter(r => cands.includes(r.provider)).length;
      if (n >= p.learnMinRecords) {
        // deterministic, not sampled: a build order must be repeatable. Each candidate's success rate is its Beta
        // posterior mean (1+ok)/(2+ok+failed) from lib/economy/router.js scores(); an untried candidate sits at 0.5, so it
        // is tried before anything that keeps failing and after anything that works (exploration without dice).
        const t = require('./economy/router.js').scores(recs, { ...(economyPolicy || {}), signalWeights: p.signalWeights });
        const sc = (c) => { const x = t[`${jt}::${c}`]; return x ? x.success : 0.5; };
        order = cands.map((c, i) => ({ c, i, s: sc(c) })).sort((a, b) => b.s - a.s || a.i - b.i).map(x => x.c);
        why = (c) => { const x = t[`${jt}::${c}`]; return x ? `learned for ${jt}: ${x.ok} ok / ${x.bad} failed (${Math.round(x.success * 100)}%)` : `learned for ${jt}: not tried yet (0.5 prior)`; };
      } else why = `learning ${jt} — ${n}/${p.learnMinRecords} outcomes, chain order until then`;
    } catch (_) { /* chain order stands */ }
    for (const c of order) add(c, typeof why === 'function' ? why(c) : why);
  } else if (p.mode === 'fixed') {
    add(chosen || p.chain[0], chosen ? 'chosen' : 'first of the chain (nothing chosen)');
  } else if (p.mode === 'local-first') {
    add('ollama', 'local first');
    if (chosen) add(chosen, 'chosen');
    for (const c of blockChain) add(c, `block ${block.id} fallback`);
    for (const c of p.chain) add(c, 'fallback chain');
  } else if (p.mode === 'economy') {
    const cands = [...new Set([chosen, ...blockChain, ...p.chain].map(_norm).filter(Boolean))];
    let order = cands, why = 'economy unavailable — chain order';
    try {
      const R = require('./economy/router.js');
      const recs = records || (() => { try { return require('./economy/ledger.js').records(); } catch (_) { return []; } })();
      const r = R.choose(`build:${(block && block.id) || 'chunk'}`, cands, { policy: { ...(economyPolicy || {}), signalWeights: p.signalWeights }, records: recs });
      if (r.order && r.order.length) { order = [...r.order, ...cands.filter(c => !r.order.includes(c))]; why = 'economy: learned order'; }
    } catch (_) { /* the chain order stands */ }
    for (const c of order) add(c, why);
  } else {   // chain
    if (chosen) add(chosen, 'chosen');
    for (const c of blockChain) add(c, `block ${block.id} fallback`);
    for (const c of p.chain) add(c, 'fallback chain');
  }
  // a route is never empty when something was chosen: an open breaker on every hop still tries the chosen agent once
  if (!route.length && chosen && _known(_norm(chosen))) route.push({ provider: _norm(chosen), why: 'every hop skipped — the chosen agent, once' });
  return { mode: p.mode, jobType: jt, route: route.slice(0, p.maxHops), skipped, beyond: route.slice(p.maxHops).map(r => r.provider), maxHops: p.maxHops };
}

/** classify(result) — why an attempt failed, as one class */
function classify(result = {}) {
  const text = [result.error, result.failureMode, result.detection && result.detection.summary, result.gate].filter(Boolean).join(' ');
  if (result.toolErrors || /tool calls failed in a row/i.test(text)) return 'tool-errors';   // §CT6 — up, but not equipped
  // §0.60.50 CE10 — James's log 2026-10-15 17:51: "the chatgpt tab was handed the job and did nothing with it for 90 s — the prompt was not typed".
  // The tab took the job and never acted; nothing was sent, so the next agent can take it with the run state. Read before the others.
  if (/did nothing with it for|prompt was not typed|nothing was typed/i.test(text)) return 'lost';
  // PC11 (0.60.520) — James, 2026-11-13: "yes. then the highest leverage. ollama can can now run the pipeline". An attempt that never reached
  // its agent read 'unknown' here, and the contract engine filed 'unknown' as capability: one night with the browser agents asleep left a
  // contract skipping gemini, chatgpt and claude for good (run phrun-mwbvr9la, 2026-11-11, "failed it before, skipped: …"). Nothing was
  // sent, so nothing is learned: these are the agent being away, said as that.
  if (/nothing was sent|\bno-answer\b|\bprovider-down\b|copilot :\d+ (unreachable|did not answer)/i.test(text)) return 'provider-down';
  // §HP22 0.55.2 — "no tab open / not connected" is the agent being absent, whatever advice follows it ("…signed in"):
  // read first, or a missing tab was taken for a login wall, which never falls back and opened the breaker
  if (/not connected|no [\w-]+ tab (open|connected|free)|no provider connected/i.test(text)) return 'provider-down';
  if (/log ?in|sign ?in|captcha|verify you are/i.test(text)) return 'login';
  if (/rate.?limit|usage (cap|limit)|too many requests|quota|economy/i.test(text)) return 'rate-limit';
  if (/ECONNREFUSED|ECONNRESET|ENOTFOUND|unreachable|not connected|no (tab|window|webview)|provider (is )?down|502|503|network error|failed to fetch/i.test(text)) return 'provider-down';
  if (/truncat|mid_sentence|cut off|incomplete/i.test(text)) return 'truncated';
  if (/empty|no text|0 ?ch\b|nothing (came back|answered)|no reply|NO_REPLY/i.test(text)) return 'empty';
  // §FR6 0.60.144 — his log 2026-10-17 (IM1, ten attempts): guardian ends a job that ran out of time with "cancelled — the caller
  // stopped waiting after 295 s" or "no completion within 900000ms". Neither matched, so the commonest failure in that run was
  // filed as 'unknown', and nothing that learns from fault modes could see it.
  if (/timed? ?out|timeout|wall-clock|ETIMEDOUT|aborted|stopped waiting|no completion within/i.test(text)) return 'timeout';
  if (/refus|not allowed|blocked by|can.?t help|cannot help/i.test(text)) return 'refused';
  if (/empty|no text|0 ?ch|nothing (came back|answered)|no reply|NO_REPLY/i.test(text) || (result.ok === false && !String(result.text || '').trim() && !text)) return 'empty';
  try {
    const jr = require('../guardian/lib/job-retry.js').classify(result.gate || '', text);
    if (jr.kind === 'needs-you') return 'login';
    if (jr.kind === 'no-reply') return 'empty';
    if (jr.kind === 'provider-error' || jr.kind === 'input' || jr.kind === 'submit' || jr.kind === 'tab-busy') return 'provider-down';
  } catch (_) { /* guardian not present */ }
  return 'unknown';
}

// §CT6 0.39.352 — a model's size from its name (qwen2.5-coder:7b → 7, deepseek-coder-v2:16b → 16, llama3.2:3b → 3);
// the tag after ':' is read first, so a version (qwen2.5) is never taken for a size. null = no size in the name.
function sizeOf(model) {
  const s = String(model || '').toLowerCase(); const tag = s.includes(':') ? s.slice(s.lastIndexOf(':') + 1) : s;
  const m = tag.match(/(\d+(?:\.\d+)?)\s*b(?![a-z])/) || s.match(/[-_:](\d+(?:\.\d+)?)b(?![a-z])/);
  return m ? Number(m[1]) : null;
}
/** ladder(policy, { installed }) — the escalation ladder, lowest rung first: routing.escalation exactly as written, or
 *  derived — the Ollama models (routing.ollama_models, else the installed ones) smallest first by the size in their
 *  name (unsized after, in their order), then the chain's providers that are not Ollama. Each rung { provider, model }. */
function ladder(policy = DEFAULTS, { installed = [] } = {}) {
  const rung = (p) => { const n = _norm(p); if (!n) return null; const i = n.indexOf(':'); return i > 0 ? { provider: n, base: n.slice(0, i), model: n.slice(i + 1) } : { provider: n, base: n, model: null }; };
  const written = (policy.escalation || []).map(rung).filter(Boolean);
  if (written.length) return { rungs: written, from: 'routing.escalation' };
  const models = (policy.ollamaModels && policy.ollamaModels.length ? policy.ollamaModels : installed || []).map(String).filter(Boolean);
  const floor = Number.isFinite(policy.minBuildB) ? policy.minBuildB : DEFAULTS.minBuildB;
  // §0.39.355 PB1 — a model too small to build a phase is not a rung (unsized models stay: their size is unknown)
  const all = models.map((m, i) => ({ m, i, z: sizeOf(m) }));
  const sized = all.filter(x => !(floor > 0 && x.z != null && x.z < floor));
  const below = all.filter(x => !sized.includes(x)).map(x => x.m);
  sized.sort((a, b) => (a.z == null) - (b.z == null) || (a.z || 0) - (b.z || 0) || a.i - b.i);
  const rungs = sized.map(x => rung(`ollama:${x.m}`)).filter(Boolean);
  for (const p of policy.chain || DEFAULTS.chain) { const r = rung(p); if (r && r.base !== 'ollama' && !rungs.some(x => x.provider === r.provider)) rungs.push(r); }
  const left = below.length ? ` (left off, smaller than ${floor}b: ${below.join(', ')})` : '';
  return { rungs, below, from: (models.length ? 'derived: the Ollama models smallest first, then the chain\'s agents' : 'derived: no Ollama models listed or installed — the chain\'s agents') + left };
}
/** pinnedLadder(policy, { model, memoryLevel }) — SD20 0.60.203, James: "yes" to "When the route is pinned to Ollama but free
 *  memory is critical or the model can't load on the GPU, the build should go to the browser agents (Gemini or ChatGPT) and say
 *  why." A build with no ladder whose repo Settings pins Ollama used to send everything to that one model (his SP5 run: a 7b that
 *  did not fit his GPU, at 1-9 % free memory). Now the pin is the first rung and the chain's agents follow it, so present/byFit
 *  leave the model off when it is not installed or will not fit, and the climb has somewhere to go. The pin is his choice, so it
 *  is never dropped for being small (no minBuildB floor here). Critical memory moves it after the agents (moved, not dropped:
 *  memory settles, lib/run-ready.js). → { rungs, moved:[{ provider, why }], from } */
function pinnedLadder(policy = DEFAULTS, { model = null, memoryLevel = null } = {}) {
  const m = model ? String(model).trim() : '';
  const local = { provider: m ? `ollama:${m}` : 'ollama', base: 'ollama', model: m || null };
  const agents = [];
  for (const p of policy.chain || DEFAULTS.chain) {
    const n = _norm(p); if (!n) continue;
    const i = n.indexOf(':'); const base = i > 0 ? n.slice(0, i) : n;
    if (base === 'ollama' || agents.some(x => x.provider === n)) continue;
    agents.push({ provider: n, base, model: i > 0 ? n.slice(i + 1) : null });
  }
  const from = `Settings pins ${local.provider} — the chain's agents follow it when it cannot run`;
  if (memoryLevel === 'critical' && agents.length) {
    return { rungs: [...agents, local], moved: [{ provider: local.provider, why: 'free memory is critical — a local model would load slowly or be cut off' }], from };
  }
  return { rungs: [local, ...agents], moved: [], from };
}
/** present(rungs, { reachable, installed, error }) — §HP3 0.52.0, James: "Do the hardening pass". The rungs that can run
 *  now: an Ollama rung whose model is not installed is left off, and every Ollama rung when Ollama cannot be reached;
 *  each skip says why. A skip is not an attempt — nothing is recorded against that model, it never climbs past it as
 *  a failure. 'name' and 'name:latest' are the same model. → { rungs, skipped:[{ provider, why }] } */
function present(rungs = [], { reachable = true, installed = [], error = null, tabs = null } = {}) {
  const have = new Set();
  for (const m of installed || []) { const s = String(m); have.add(s); if (!s.includes(':')) have.add(`${s}:latest`); else if (s.endsWith(':latest')) have.add(s.slice(0, -7)); }
  const out = [], skipped = [], swapped = [];
  // 0.60.535 PC18 slice a — James, 2026-11-13: "Have it use any that's on my pc. Fallback to any other?" A rung whose model is not installed
  // runs on an installed one not already on the ladder (a coder model first, then Ollama's order), said as swapped; skipped only when none is left.
  const names = (installed || []).map(String).filter(Boolean);
  const onLadder = new Set(rungs.filter(r => r && r.base === 'ollama' && r.model && have.has(r.model)).map(r => r.model));
  for (const r of rungs) {
    if (!r || r.base !== 'ollama') { if (r) out.push(r); continue; }
    if (!reachable) { skipped.push({ provider: r.provider, why: `Ollama could not be reached${error ? ` — ${error}` : ''}` }); continue; }
    if (r.model && !have.has(r.model)) {
      const free = names.filter(n => !onLadder.has(n));
      const m = free.find(n => /coder/i.test(n)) || free[0];
      if (!m) { skipped.push({ provider: r.provider, why: `${r.model} is not installed in Ollama${names.length ? ', and every installed model is already on the ladder' : ''}` }); continue; }
      onLadder.add(m);
      swapped.push({ provider: r.provider, to: `ollama:${m}`, why: `${r.model} is not installed in Ollama — ${m} runs in its place` });
      out.push({ ...r, model: m, provider: `ollama:${m}`, swappedFrom: r.model });
      continue;
    }
    out.push(r);
  }
  const t = byTabs(out, tabs, (r) => r.base);
  return { rungs: t.order, skipped, moved: t.moved, swapped };
}
/** byTabs(items, tabs, agentOf) → { order, moved } — §HP18 0.55.2: a browser agent with no tab connected to guardian
 *  (tabs: guardian's GET /providers) goes behind the ones that have one, said; moved, never dropped (Clear Glass can
 *  open a tab on demand, and it may be the last rung). tabs null (guardian not answering): the order as it was. */
const NOT_A_TAB = new Set(['ollama', 'copilot', 'auto', 'claude-code', 'mistral']);   // guardian's /providers lists ollama too
function byTabs(items = [], tabs = null, agentOf = (x) => x.agent) {
  if (!tabs || typeof tabs !== 'object') return { order: items, moved: [] };
  const now = [], later = [], moved = [];
  for (const it of items) {
    const a = agentOf(it);
    if (a && !NOT_A_TAB.has(a) && Object.prototype.hasOwnProperty.call(tabs, a) && tabs[a] !== 'connected') { later.push(it); moved.push({ provider: it.provider || a, why: `no ${a} tab open in guardian — tried after the agents that have one` }); }
    else now.push(it);
  }
  return { order: later.length && now.length ? [...now, ...later] : items, moved: later.length && now.length ? moved : [] };
}
/** byFit(rungs, { fits }) — §MF1 2026-10-19 (docs/2026-10-19-solid-build-foundation-phasemap.spec). James: "ollama first …
 *  as long as local and free can handle it" + his box (16GB RAM, GTX 1650). A local (Ollama) rung whose model cannot fit
 *  free memory NOW is left off the ladder UP FRONT, with why — a skip, not an attempt (nothing recorded against it, the
 *  climb never counts it as a failure), mirroring present(). `fits(model) -> { fits, why }` is injected (the caller binds
 *  lib/resource-monitor.js fitsModel with the current Ollama sizes/loaded), so this stays pure and testable. A non-Ollama
 *  (guardian) rung always passes — the reasoning tier is not memory-gated here. The per-rung dispatch check stays as a
 *  safety net (RAM moves between readiness and dispatch). → { rungs, skipped:[{ provider, why }] } */
function byFit(rungs = [], { fits = null } = {}) {
  if (typeof fits !== 'function') return { rungs, skipped: [] };
  const out = [], skipped = [];
  for (const r of rungs) {
    if (!r || r.base !== 'ollama' || !r.model) { if (r) out.push(r); continue; }
    let v; try { v = fits(r.model); } catch (_) { v = { fits: true }; }   // the check could not run → tried, as before
    if (v && v.fits === false) { skipped.push({ provider: r.provider, why: v.why || `${r.model} does not fit free memory now` }); continue; }
    out.push(r);
  }
  return { rungs: out, skipped };
}
/** fittingModels(models, { fits }) — §MF1: the shared "what fits now" oracle. Which local models fit free memory now,
 *  input order preserved (the ladder already orders smallest-capable first). DC1 sizes a chunk to a fitting model's budget;
 *  AB1 waits until at least one fits before resuming. `fits(model) -> { fits }` injected (as byFit). → [model]. */
function fittingModels(models = [], { fits = null } = {}) {
  if (typeof fits !== 'function') return models.slice();
  return models.filter(m => { let v; try { v = fits(m); } catch (_) { return true; } return !v || v.fits !== false; });
}
/** climb({ rungs, policy, attempt, onOutcome }) — walk the ladder. attempt(rung, index, tryNo) → { state, trigger?, … }
 *  (trigger overrides state for the decision: 'tool-errors'). onOutcome(out, { rung, index, tryNo, next, exhausted }) is
 *  awaited after every attempt — the caller records it, and the climb when next is set ({ index, tryNo, how:
 *  'retrying' | 'escalating', rung }). Returns the last attempt's out with { index, tryNo, exhausted }. No rungs: one
 *  attempt with rung null. */
async function climb({ rungs = [], policy = DEFAULTS, attempt, onOutcome = async () => {} } = {}) {
  if (!rungs.length) { const out = await attempt(null, -1, 1); await onOutcome(out, { rung: null, index: -1, tryNo: 1, next: null, exhausted: false }); return { ...out, index: -1, tryNo: 1, exhausted: false }; }
  const per = policy.retriesPerRung >= 1 ? policy.retriesPerRung : DEFAULTS.retriesPerRung;
  let i = 0, t = 1;
  for (;;) {
    const out = await attempt(rungs[i], i, t);
    // §0.39.364 — a rung skipped for memory ('no-memory') is never retried: the next rung, or the end of the ladder
    const skip = out.trigger === 'no-memory';
    const up = skip || shouldEscalate(out.trigger || out.state, policy);
    const next = !up ? null : (t < per && !skip) ? { index: i, tryNo: t + 1, how: 'retrying', rung: rungs[i] } : i + 1 < rungs.length ? { index: i + 1, tryNo: 1, how: 'escalating', rung: rungs[i + 1] } : null;
    const exhausted = up && !next;
    await onOutcome(out, { rung: rungs[i], index: i, tryNo: t, next, exhausted });
    if (!next) return { ...out, index: i, tryNo: t, exhausted };
    i = next.index; t = next.tryNo;
  }
}
/** changedAnything(r) — §0.39.355 PB2: did a phase attempt change a file — its reply's code was written, staged or
 *  proposed, or a code_edit / code_write / code_batch call succeeded. A reply that changed nothing did not build. */
const _WRITE_TOOLS = /(^|\.)(code_edit|code_write|code_batch)(\.tool)?$/;
function changedAnything(r) {
  if (!r) return false;
  if (r.injects && Array.isArray(r.injects.injects) && r.injects.injects.length) return true;
  return Array.isArray(r.toolCalls) && r.toolCalls.some(t => t && t.ok !== false && !t.error && _WRITE_TOOLS.test(String(t.name || '')));
}
/** §0.39.361 SB51 — James: "phases need chunked i feel like. at least for small ollama models." shouldChunk(policy,
 *  { rungs, files, backend }) -> { chunk, why }: one request per file when routing.chunk_phases is always, or auto and
 *  the build starts on a local model (the ladder's first rung, or the call's own backend) — llama3.2:3b sat seven rounds
 *  on a 16613-char whole-phase prompt and wrote nothing. A phase that names no file is never chunked. */
function shouldChunk(policy = DEFAULTS, { rungs = [], files = [], backend = null } = {}) {
  const mode = policy.chunkPhases || DEFAULTS.chunkPhases;
  if (!files.length) return { chunk: false, why: 'the phase names no files' };
  if (mode === 'never') return { chunk: false, why: 'routing.chunk_phases: never' };
  if (mode === 'always') return { chunk: true, why: `routing.chunk_phases: always — ${files.length} file${files.length === 1 ? '' : 's'}, one request each` };
  const local = rungs.length ? rungs[0].base === 'ollama' : backend === 'ollama';
  return local ? { chunk: true, why: `starts on a local model (${rungs.length ? rungs[0].provider : 'ollama'}) — ${files.length} file${files.length === 1 ? '' : 's'}, one request each` }
    : { chunk: false, why: 'starts on a large agent — the whole phase in one request' };
}
/**
 * §0.60.0 PC1 — planMode(policy, { rungs, files, backend }) -> { plan, planner, why }
 * Plan, then code: a reasoning agent plans the phase and Ollama writes it file by file. auto plans when the ladder has an
 * Ollama rung and an agent that is not Ollama (routing.planner, or the first such rung); always plans whenever there is a
 * planner; never keeps the old path. A phase that names no file is still planned — the plan names its files.
 */
function planMode(policy = DEFAULTS, { rungs = [], backend = null } = {}) {
  const mode = policy.planCode || DEFAULTS.planCode;
  if (mode === 'never') return { plan: false, planner: null, why: 'routing.plan_code: never' };
  const named = policy.planner ? _norm(policy.planner) : null;
  const firstBig = (rungs.find(r => r.base !== 'ollama') || {}).provider || null;
  // 2026-11-18 — James: "30b for mapping and complex reasoning" · "guardian only when ollama cant". A named Ollama model (ollama:<model>)
  // plans; a bare "ollama" names no model and still cannot.
  const planner = named && (baseOf(named) !== 'ollama' || /^ollama:.+/.test(named)) ? named : firstBig;
  if (!planner) return { plan: false, planner: null, why: named ? `routing.planner "${policy.planner}" cannot plan (Ollama codes; a reasoning agent plans)` : 'no reasoning agent on the ladder to plan — the phase is built as before' };
  // 0.60.616: the Emerge rung's ladder (routing.emerge_ladder) is Ollama coding too: with it set, a phase is planned so its files name their
  // exports and signatures, the skeleton the rung's gaps are filled in (EMB2; run phrun-mwoybi65-ospo was built unplanned without this)
  const local = rungs.some(r => r.base === 'ollama') || backend === 'ollama' || (policy.emergeLadder || []).length > 0;
  if (mode === 'auto' && !local) return { plan: false, planner, why: 'no Ollama model on the ladder to code the plan — the phase is built as before' };
  return { plan: true, planner, why: `${planner} plans (maps the phase to the spec and the registry), ${local ? 'Ollama' : 'the ladder'} codes it one file at a time${mode === 'always' ? ' — routing.plan_code: always' : ''}` };
}
/** §0.60.0 PC1 — coderRungs(rungs) -> the ladder with its Ollama rungs first (smallest first, as ladder() orders them),
 *  then the rest in their order: the plan is written for a small model; a big agent is the fallback, not the first try */
/** preferFirst(rungs, policy) — §0.60.171 CB2: the preferred coder (routing.prefer_coder, default gemini) first among the browser
 *  rungs, or first of all when routing.prefer_over is 'all'; a provider not on the ladder changes nothing. Applied after the
 *  learned order, so a run of pipeline-caused failures (SP5's plan/test conflict) cannot push it down. */
function preferFirst(rungs = [], policy = DEFAULTS) {
  const want = String((policy && policy.preferCoder) || '').toLowerCase();
  if (!want) return rungs;
  const hit = rungs.filter(r => r.base === want);
  if (!hit.length) return rungs;
  const rest = rungs.filter(r => r.base !== want);
  if ((policy.preferOver || 'browser') === 'all') return [...hit, ...rest];
  const local = rest.filter(r => r.base === 'ollama');
  return [...local, ...hit, ...rest.filter(r => r.base !== 'ollama')];
}
/** lastResort(rungs, policy) -> { rungs, moved } — 2026-11-17, his: "not be using claude unless absolutely necassary". The agents in
 *  routing.last_resort (default claude) go to the end, in their order; applied after the learned order and preferFirst, so neither can
 *  move them up. An agent alone on the ladder stays: last is still a rung. */
function lastResort(rungs = [], policy = DEFAULTS) {
  const last = ((policy && policy.lastResort) || []).map(x => String(x).toLowerCase());
  if (!last.length) return { rungs, moved: [] };
  const hit = rungs.filter(r => last.includes(r.base)), rest = rungs.filter(r => !last.includes(r.base));
  const out = [...rest, ...hit];
  const moved = out.some((r, i) => r !== rungs[i]) ? hit.map(r => r.provider) : [];
  return { rungs: out, moved };
}
function coderRungs(rungs = []) { return [...rungs.filter(r => r.base === 'ollama'), ...rungs.filter(r => r.base !== 'ollama')]; }
/** shouldEscalate(state, policy) — does this outcome of a phase build climb the ladder */
function shouldEscalate(state, policy = DEFAULTS) { return policy.escalate !== false && (policy.escalateOn || DEFAULTS.escalateOn).includes(state); }

function shouldFallback(cls, policy = DEFAULTS) {
  const on = (policy.fallbackOn || DEFAULTS.fallbackOn);
  return cls !== 'login' && (cls === 'lost' || on.includes(cls));   // §0.60.50 CE10 — a lost job always moves on: a stored policy written before it existed must not strand it
}

/** recordHop({ jobType, provider, outcome, class, ms, error }) — one hop's outcome into the economy ledger, so the
 *  learned mode (and the provider economy) learn from every build. ok → ok; truncated/timeout/login keep their name;
 *  anything else is failed. A refusal is recorded as refused (the router ignores it: the provider was not at fault). */
function recordHop(h = {}) {
  try {
    const outcome = h.outcome === 'ok' ? 'ok' : (['truncated', 'timeout', 'login', 'refused'].includes(h.class) ? h.class : 'failed');
    return require('./economy/ledger.js').record({ provider: h.provider, model: modelOf(h.provider), jobType: h.jobType || 'build:chunk',
      outcome, ms: h.ms, reason: h.error || h.class || null, class: h.class || null, kind: 'route' });
  } catch (e) { return { ok: false, error: e.message }; }
}

/** learned({ jobType }) — what has been learned: per chunk type, each candidate's ok/failed, success rate, median ms */
function learned({ jobType = null, records = null, policy = null } = {}) {
  let recs = records; if (!recs) { try { recs = require('./economy/ledger.js').records(); } catch (_) { recs = []; } }
  recs = recs.filter(r => String(r.jobType || '').startsWith('build:') && (!jobType || r.jobType === jobType));
  const t = require('./economy/router.js').scores(recs, { signalWeights: (policy || {}).signalWeights || {} });
  const out = {};
  for (const s of Object.values(t)) (out[s.jobType] = out[s.jobType] || []).push({ provider: s.provider, ok: s.ok, failed: s.failed, weighed: s.bad, success: s.success, medianMs: s.medianMs, records: s.records });
  for (const k of Object.keys(out)) out[k].sort((a, b) => b.success - a.success || b.records - a.records);
  return out;
}

/** passes(rungs) -> [{ rung, unload }] — OL5a, 2026-11-18 (his: "like chunks for a torrent file"). One pass per rung, in ladder order; an
 *  Ollama rung is unloaded after its pass unless the next pass uses the same model. */
function passes(rungs = []) {
  return rungs.map((rung, i) => {
    const next = rungs[i + 1];
    const model = rung && rung.base === 'ollama' ? (rung.model || modelOf(rung.provider)) : null;
    const nextModel = next && next.base === 'ollama' ? (next.model || modelOf(next.provider)) : null;
    return { rung, unload: model && model !== nextModel ? model : null };
  });
}

module.exports = { passes, MODULE_ID, VERSION, MODES, CLASSES, VERDICTS, ESCALATE_ON, DEFAULTS, sizeOf, ladder, pinnedLadder, present, byTabs, byFit, fittingModels, shouldChunk, planMode, coderRungs, preferFirst, lastResort, changedAnything, shouldEscalate, climb, policyFrom, plan, classify, shouldFallback, breaker, jobTypeOf, baseOf, modelOf, recordHop, learned };
