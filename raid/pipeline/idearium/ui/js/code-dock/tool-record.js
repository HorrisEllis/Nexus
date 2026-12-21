// idearium/ui/js/code-dock/tool-record.js — one tool's record (kept where every call passes, inference/agent-tools/tool-record/), shown three ways: the
// mark on its button, the words on hover, a group's count. PG16b (a) 2026-12-19, his "make sure they are available and working for the agents"; its own
// file 2026-12-20, his "can you make sure its one file per unit" and "different representations of the same files".
//   ✓ worked the last time · ✗ failed the last time (the why on hover) · ! failed before the record began (the fault log keeps only failures, so whether
//   it works now is not known until it is called again) · nothing when not called since the record began.
function _dockToolMark(t) { const r = t.record; return !r ? '' : r.last === 'failed' ? '<span class="dk-bad">✗ </span>' : r.last === 'ok' ? '<span class="dk-good">✓ </span>' : '<span class="dk-dim">! </span>'; }
function _dockToolSays(t) {
  const r = t.record, s = t.summary || t.name;
  if (!r) return `${s}\n\nnot called since the record began`;
  const when = r.at ? new Date(r.at).toLocaleString() : 'unknown';
  if (!r.last) return `${s}\n\nfailed ${r.failed} time${r.failed === 1 ? '' : 's'} before the record began, last ${when}; not called since${r.why ? `\nwhy: ${r.why}` : ''}`;
  return `${s}\n\n${r.ok} worked · ${r.failed} failed · last ${r.last === 'failed' ? 'failed' : 'worked'} ${when}${r.why ? `\nwhy: ${r.why}` : ''}`;
}
function _dockToolsWork(ts) {
  const n = (k) => ts.filter(t => t.record && t.record.last === k).length, w = n('ok'), f = n('failed'), b = ts.filter(t => t.record && !t.record.last).length;
  return `${w ? ` · <span class="dk-good">${w} ✓</span>` : ''}${f ? ` · <span class="dk-bad">${f} ✗</span>` : ''}${b ? ` · <span class="dk-dim">${b} !</span>` : ''}`;
}
