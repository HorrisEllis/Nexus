'use strict';
// cos/ui/automation/pages/panel-fields.js — cut from cos/ui/automation/index.html at its seam, 2026-12-04 (PC42). James: "can you decompose the ui into pages?"
// ════ PANELS — Idearium's dock; each declared once, drawn by dock() ════
// 2026-11-30 — James: "stop with the lowercase" · "looks childish". Labels and status lines start with a capital; names, ids and paths stay exact
const cap = (s) => { s = String(s == null ? '' : s); return /^[a-z]/.test(s) && !/^[a-z0-9_.-]+[_.:/-]/.test(s) ? s[0].toUpperCase() + s.slice(1) : s; };
const kv = (a, b, attrs = '') => `<div class="kv ${attrs ? 'row' : ''}" ${attrs}><span>${esc(cap(a))}</span><span title="${esc(b)}">${esc(cap(b))}</span></div>`;
const sec = (t) => `<div class="dk-sec">${esc(t)}</div>`;
// ── forms, generated: a step's fields come from the engine's catalogue (type, options, default, help, when) ──
const GATES = [['', 'Always opens'], ['notEmpty', 'Output is not empty'], ['contains', 'Output contains…'], ['equals', 'Output equals…'], ['matches', 'Output matches a pattern…'], ['element', 'A page element… (Clear Glass)']];   // cos/automation/pipeline.js gateOpen
const ONFAIL = [['stop', 'Stop the run'], ['continue', 'Go on without it'], ['hold', 'Hold the run for me']];                                                                              // pipeline.js validate: stop · continue · hold
const gkind = (g) => !g ? '' : (GATES.find(([k]) => k && g[k] !== undefined) || [''])[0];
const optList = (list, cur) => list.map((o) => { const v = Array.isArray(o) ? o[0] : typeof o === 'object' ? o.value : o, l = Array.isArray(o) ? o[1] : typeof o === 'object' ? (o.label || o.value) : o; return `<option value="${esc(v)}" ${String(cur ?? '') === String(v) ? 'selected' : ''}>${esc(l)}</option>`; }).join('');
const shown = (f, cfg) => !f.when || Object.entries(f.when).every(([k, vs]) => [].concat(vs).map(String).includes(String(cfg[k] ?? '')));
function field(f, val, path, t) {
  const id = 'f_' + path.replace(/\W/g, '_'), v = val ?? f.default ?? '', ty = f.type || 'text'; let c;
  if (t && t.step && t.step.type === 'pipeline' && f.key === 'pipeline') c = `<select id="${id}" data-f="${path}">${optList([['', '— choose —'], ...allPipes().map((x) => [x.id, x.name + (x.id === S.pid ? ' (this one)' : '')])], v)}</select>`;
  else if (ty === 'select' || f.options) c = `<select id="${id}" data-f="${path}">${optList(f.options || [], v)}</select>`;
  else if (ty === 'system') c = `<select id="${id}" data-f="${path}">${optList(S.D.systems.map((s) => [s.name, s.name + (s.state === 'up' ? '' : ' (' + s.state + ')')]), v)}</select>`;
  else if (ty === 'branch') { const p = pipe(); c = `<select id="${id}" data-f="${path}">${optList([...(f.extra || []), ...p.tasks.filter((x) => x.id !== t.id).map((x) => [x.id, '→ ' + x.label])], v)}</select>`; }
  else if (ty === 'code' || ty === 'json' || ty === 'textarea' || ty === 'script') c = `<textarea id="${id}" data-f="${path}" rows="4" spellcheck="false" placeholder="${esc(f.placeholder || '')}">${esc(typeof v === 'string' ? v : JSON.stringify(v, null, 1))}</textarea>`;
  else if (ty === 'number' || ty === 'duration') c = `<div class="num"><input id="${id}" type="number" data-f="${path}" value="${esc(v)}"><span>${ty === 'duration' ? 'ms' : ''}</span></div>`;
  else if (ty === 'checkbox' || ty === 'boolean' || ty === 'bool') c = `<label class="chk"><input id="${id}" type="checkbox" data-f="${path}" ${v ? 'checked' : ''}> ${esc(f.label || f.key)}</label>`;
  else { let dl = ''; if (t && t.step && t.step.type === 'command' && f.key === 'endpoint') { const sys = (t.step.config || {}).system || 'guardian'; loadCmds(sys); dl = `<datalist id="dl_${id}">${(S.cmds[sys] || []).map((x) => `<option value="${esc(x)}">`).join('')}</datalist>`; }
    c = `<input id="${id}" type="text" data-f="${path}" value="${esc(typeof v === 'string' ? v : JSON.stringify(v))}" placeholder="${esc(f.placeholder || '')}" ${dl ? `list="dl_${id}"` : ''}>${dl}`; }
  return `<div class="fld">${ty === 'checkbox' || ty === 'boolean' || ty === 'bool' ? '' : `<label class="fl" for="${id}">${esc(f.label || f.key)}${f.required ? ' <i>*</i>' : ''}</label>`}${c}${f.help ? `<div class="fh">${esc(f.help)}</div>` : ''}</div>`;
}
const rows = (obj, which, hint) => `<div data-rows="${which}">${Object.entries(obj || {}).map(([k, v]) => `<div class="vrow"><input data-part="k" value="${esc(k)}" placeholder="name" spellcheck="false"><input data-part="v" value="${esc(typeof v === 'string' ? v : JSON.stringify(v))}" placeholder="value" spellcheck="false"><button class="dk-x" data-rowdel title="Remove">×</button></div>`).join('')}<button class="addrow" data-rowadd>+ ${esc(hint)}</button></div>`;
// the chat (cos/ui/chat-preview, its own server) as a side tab too: one frame made once and laid over its panel, so a dock redraw never reloads it
