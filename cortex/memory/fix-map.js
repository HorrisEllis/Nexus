'use strict';
/**
 * cortex/memory/fix-map.js — Failure → Fix mapping
 * UUID: nexus-cortex-fix-map-v1-0000-2026-0712-jamesbrooks-001
 * Version: 1.0.0
 *
 * §BUILT 2026-07-12 — cortex/push-recall.js's own header has said since
 * before this session: "causal/failure/bep lanes need the kernel causal
 * graph, fix_map, and bep_patterns table respectively, none of which
 * exist as queryable structures yet." bep_patterns got built earlier this
 * session (mastermind.js). This is fix_map — the specific, named,
 * already-blocking-something gap, not a guess at unscoped future work.
 *
 * §HONEST SCOPE — what this is and isn't. It is a real store with a real
 * lookup: signatures are recorded, matched by token overlap (same
 * approach push-recall.js already uses for its lexical lane, reused here
 * rather than inventing a second scoring method), confidence tracked by
 * successCount/failureCount. It is NOT an automatic failure→fix learner —
 * it does not infer from event_log that a retry succeeded and therefore
 * some prior action was "the fix." That inference is a real, separate,
 * much larger piece of work (would need to correlate a failure event with
 * a later success event for the same causal chain — exactly the kind of
 * thing meta/cfr/graph.js's causal graph could eventually drive, but
 * doesn't yet). Recording a fix here is an explicit write, same as
 * crystallization already is elsewhere in this codebase — not fabricated
 * as more automatic than it is.
 */

const { jaaDB } = require('./jaa-db.js');

const MODULE_ID = 'cortex.memory.fix-map';

function _tokenize(text) {
  return String(text || '').toLowerCase().match(/[a-z0-9]+/g) || [];
}

function _tokenOverlap(a, b) {
  const setA = new Set(a), setB = new Set(b);
  if (!setA.size || !setB.size) return 0;
  let shared = 0;
  for (const t of setA) if (setB.has(t)) shared++;
  return shared / Math.max(setA.size, setB.size); // Jaccard-ish, bounded 0..1
}

/**
 * _matcher(rows, textOf, weightOf) → (content, limit) => [{ row, matchScore, rankScore }], best first (RC9, 2026-12-16). What every row says is cut
 * into words once, here; rows of the same words are one group; a content is weighed only against the groups it shares a word with. The same numbers
 * and order as weighing every row with _tokenOverlap. Make one for a question, and ask it for each thing the question looks at.
 */
function _matcher(rows, textOf, weightOf) {
  const groups = new Map(), byToken = new Map();
  rows.forEach((row, at) => {
    const tokens = [...new Set(_tokenize(textOf(row)))]; if (!tokens.length) return;
    const key = tokens.slice().sort().join(' ');
    let g = groups.get(key);
    if (!g) { g = { size: tokens.length, members: [] }; groups.set(key, g); for (const t of tokens) { if (!byToken.has(t)) byToken.set(t, []); byToken.get(t).push(g); } }
    g.members.push({ row, at, weight: weightOf(row) });
  });
  for (const g of groups.values()) g.members.sort((a, b) => b.weight - a.weight || a.at - b.at);
  return (content, limit) => {
    const said = new Set(_tokenize(content)), shared = new Map();
    for (const t of said) for (const g of byToken.get(t) || []) shared.set(g, (shared.get(g) || 0) + 1);
    const best = [];
    for (const [g, n] of shared) {
      const matchScore = n / Math.max(said.size, g.size);
      for (const m of g.members.slice(0, limit)) best.push({ row: m.row, at: m.at, matchScore, rankScore: matchScore * (0.5 + 0.5 * m.weight) });
    }
    return best.sort((a, b) => b.rankScore - a.rankScore || a.at - b.at).slice(0, limit);
  };
}

/**
 * recordFix(signature, fix, opts) — explicit write. A signature that
 * already exists gets its successCount incremented (or failureCount, if
 * opts.outcome === 'failed' — the same fix tried again and not working
 * this time is real information, not something to hide by only ever
 * incrementing successes).
 */
function recordFix(signature, fix, opts = {}) {
  if (!signature || !fix) throw new Error('[fix-map] recordFix requires both signature and fix');
  const existing = jaaDB.get('fix_map', { signature });
  const now = Date.now();

  if (existing) {
    const successCount = existing.successCount + (opts.outcome === 'failed' ? 0 : 1);
    const failureCount = existing.failureCount + (opts.outcome === 'failed' ? 1 : 0);
    return jaaDB.update('fix_map', { signature }, {
      fix, successCount, failureCount, lastAppliedAt: now,
    });
  }

  return jaaDB.insert('fix_map', {
    signature, fix, ts: now, lastAppliedAt: now,
    successCount: opts.outcome === 'failed' ? 0 : 1,
    failureCount: opts.outcome === 'failed' ? 1 : 0,
  });
}

/**
 * lookupFix(errorText, limit) — real token-overlap ranking against every
 * recorded signature, weighted by recorded confidence (successCount vs
 * failureCount). Honest empty: no recorded fixes yet returns [], not a
 * fabricated suggestion.
 */
const _confidence = (row) => { const total = row.successCount + row.failureCount; return total > 0 ? row.successCount / total : 0.5; };   // unproven fix: neutral prior
/** the recorded fixes as they are now, ready to be asked of many texts: (errorText, limit) → as lookupFix */
function fixMatcher() {
  const match = _matcher(jaaDB.query('fix_map', {}).filter(r => !r._evicted), (r) => r.signature, _confidence);
  return (errorText, limit = 5) => match(errorText, limit).map(({ row: r, matchScore }) => ({
    signature: r.signature, fix: r.fix, matchScore,
    confidence: _confidence(r), successCount: r.successCount, failureCount: r.failureCount,
  }));
}
function lookupFix(errorText, limit = 5) { return fixMatcher()(errorText, limit); }

module.exports = { recordFix, lookupFix, fixMatcher, _matcher, _tokenize, _tokenOverlap, MODULE_ID };
