'use strict';
/**
 * cortex/memory/bep-lookup.js — BEP pattern matching (read side)
 * UUID: nexus-cortex-bep-lookup-v1-0000-2026-0712-jamesbrooks-001
 * Version: 1.0.0
 *
 * §BUILT 2026-07-12 — push-recall.js's own header names the bep lane as
 * needing "the bep_patterns table... none of which exist as queryable
 * structures yet." The table now has a real writer (mastermind.js's
 * _crystallizeBEPPatterns, built earlier this session). This is the
 * reader half: matches a row's content against recorded pattern
 * sequences by token overlap — same method fix-map.js already uses for
 * failure signatures, reused via its exported helpers rather than a
 * second copy of the same two functions.
 *
 * §HONEST SCOPE — a bep_pattern's `sequence` field is a chain of event
 * TYPES ("ollama.offline → guardian.retry → gap.opened"), not prose.
 * Token overlap against arbitrary pushed content is a real but coarse
 * signal: a row that literally mentions "ollama offline" and "guardian
 * retry" scores well; a row describing the same situation in different
 * words scores 0, honestly, rather than a fabricated semantic match.
 * Real semantic matching here would need the same LLM-based approach
 * cos/kernel.js's axiom check now uses — not built here, since nothing
 * yet needs it enough to justify the latency on every recall() call.
 */

const { jaaDB } = require('./jaa-db.js');
const { _matcher } = require('./fix-map.js');

// occurrenceCount is unbounded in principle; compress it into a 0..1 confidence-like factor rather than letting a pattern seen 50 times
// dominate a fresh recall() call disproportionately.
const _strength = (row) => Math.min(1, (row.occurrenceCount || 1) / 10);
/** the patterns as they are now, ready to be asked of many texts: (content, limit) → as lookupBEPMatch (RC9: read and cut into words once) */
function bepMatcher() {
  const match = _matcher(jaaDB.query('bep_patterns', {}).filter(r => !r._evicted), (r) => r.sequence, _strength);
  return (content, limit = 1) => match(content, limit).map(({ row: r, matchScore }) => ({
    sequence: r.sequence, matchScore, strength: _strength(r),
    occurrenceCount: r.occurrenceCount, selfSimilarity: r.selfSimilarity,
  }));
}
function lookupBEPMatch(content, limit = 1) { return bepMatcher()(content, limit); }

module.exports = { lookupBEPMatch, bepMatcher };
