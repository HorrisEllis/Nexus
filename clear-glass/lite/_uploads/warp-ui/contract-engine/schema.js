'use strict';
/**
 * contract-engine/schema.js
 *
 * The Drawbridge-level Contract shape, as locked in warp.spec discussion:
 *   goal       — intent, one sentence, why this transform exists
 *   expects    — condition the incoming Effect must satisfy to be valid input
 *   end_state  — what must be true of the output for this Drawbridge to be
 *                considered satisfied (the "terminal condition" / QC leaf)
 *   schema     — structural shape: { requiredKeys: [...], types: {...} }
 *                kept SEPARATE from end_state (cheap structural check first,
 *                expensive semantic check second — same tiering cascade.js
 *                already uses: cheapest gate first)
 *   version    — bumping this invalidates any cached QC result for this
 *                Drawbridge, same pattern Axiom.version already uses
 *
 * A chain-level Contract is just a composition of Drawbridge contracts —
 * no separate authoring format, it's a rollup function over what's declared
 * here, SEAM-shaped: [PASS/FAIL] per leaf -> one VERDICT.
 */

function emptyContract() {
  return {
    goal: '',
    expects: '',
    end_state: '',
    schema: { requiredKeys: [], types: {} },
    version: '1.0.0',
  };
}

function validateContract(c) {
  const errors = [];
  if (!c || typeof c !== 'object') return { ok: false, errors: ['contract must be an object'] };
  if (!c.goal || typeof c.goal !== 'string') errors.push('goal must be a non-empty string');
  if (!c.expects || typeof c.expects !== 'string') errors.push('expects must be a non-empty string');
  if (!c.end_state || typeof c.end_state !== 'string') errors.push('end_state must be a non-empty string');
  if (!c.schema || typeof c.schema !== 'object') errors.push('schema must be an object');
  else {
    if (!Array.isArray(c.schema.requiredKeys)) errors.push('schema.requiredKeys must be an array');
    if (typeof c.schema.types !== 'object') errors.push('schema.types must be an object');
  }
  if (!c.version || typeof c.version !== 'string') errors.push('version must be a non-empty string');
  return { ok: errors.length === 0, errors };
}

/** Roll up N leaf contracts (already individually checked pass/fail) into one chain VERDICT. */
function rollup(leafResults) {
  const total = leafResults.length;
  const passed = leafResults.filter((r) => r.pass).length;
  return {
    verdict: passed === total ? 'PASS' : 'FAIL',
    passed,
    total,
    leaves: leafResults,
  };
}

module.exports = { emptyContract, validateContract, rollup };
