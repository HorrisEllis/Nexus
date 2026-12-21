'use strict';
// inference/agent-tools/tool-record/read.js — read(tools): each tool given its record (the row keep.js keeps); a tool with no row yet takes its failures
// from fault_log, said as before the record began (the fault log keeps only failures, so whether it works now is not known). PG16b (a) 2026-12-19; its
// own file 2026-12-20, his "can you make sure its one file per unit". JavaScript until PG17 carries the agent tools into Emerge.
function read(tools) {
  const jaa = require('../../../cortex/memory/jaa-db.js').jaaDB;
  // three tool threads, each its own copy of the store: read what the others wrote before reading the records
  try { jaa.reloadTable('tool_record'); jaa.reloadTable('fault_log'); } catch (_) {}
  const rec = new Map(jaa.query('tool_record').map(r => [r.name, r])), before = new Map();
  for (const f of jaa.query('fault_log', r => r.system === 'agent-tools')) {
    const s = before.get(f.component) || { ok: 0, failed: 0, last: null, before: true, at: 0, why: null };
    s.failed++;
    if ((f.ts || 0) >= s.at) { s.at = f.ts || 0; const e = f.error || (f.meta && f.meta.error); s.why = e ? String(e).slice(0, 300) : null; }
    before.set(f.component, s);
  }
  for (const t of tools) {
    const r = rec.get(t.name) || before.get(t.name);
    t.record = r ? { ok: r.ok || 0, failed: r.failed || 0, last: r.last || null, before: !!r.before, at: r.at || null, why: r.why || null } : null;
  }
  return tools;
}
module.exports = { read };
