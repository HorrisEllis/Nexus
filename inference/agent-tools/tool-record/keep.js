'use strict';
// inference/agent-tools/tool-record/keep.js — keep(name, outcome, why): one tool's record, one row in jaa table tool_record (name, ok, failed, last, at,
// why), kept by the one door every tool call passes (../index.js executeTool). PG16b (a) 2026-12-19, his "make sure they are available and working for
// the agents"; its own file 2026-12-20, his "can you make sure its one file per unit". JavaScript until PG17 carries the agent tools into Emerge.
function keep(name, outcome, why) {
  const jaa = require('../../../cortex/memory/jaa-db.js').jaaDB;
  try { jaa.reloadTable('tool_record'); } catch (_) {}   // three tool threads write it: read theirs first, so no count is lost
  const was = jaa.get('tool_record', { name }) || { ok: 0, failed: 0 }, worked = outcome === 'executed';
  jaa.upsert('tool_record', { name, ok: was.ok + (worked ? 1 : 0), failed: was.failed + (worked ? 0 : 1), last: worked ? 'ok' : 'failed', at: Date.now(),
    why: worked ? null : String(why || '').slice(0, 300) }, 'name');
}
module.exports = { keep };
