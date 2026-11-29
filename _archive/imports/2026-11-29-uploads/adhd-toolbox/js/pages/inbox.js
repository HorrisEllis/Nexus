// Inbox — appointments (real alerts) + message threads from the listener.
const { $, esc, js, icon } = TB;

// ── appointments ──
const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
function parseWhen(str) {
  const t = str.toLowerCase();
  const d = new Date(); d.setSeconds(0, 0);
  let dayFound = false;
  if (/\btomorrow\b/.test(t)) { d.setDate(d.getDate() + 1); dayFound = true; }
  else if (/\b(today|tonight)\b/.test(t)) dayFound = true;
  else {
    const m = t.match(/\b(sun|mon|tue|wed|thu|fri|sat)[a-z]*\b/);
    if (m) { let diff = (DAYS.indexOf(m[1]) - d.getDay() + 7) % 7; if (diff === 0) diff = 7; d.setDate(d.getDate() + diff); dayFound = true; }
    const dm = t.match(/\b(\d{1,2})[\/.](\d{1,2})\b/);
    if (dm) { d.setMonth(+dm[2] - 1, +dm[1]); if (d < new Date()) d.setFullYear(d.getFullYear() + 1); dayFound = true; }
  }
  const tm = t.match(/\b(\d{1,2})(?::(\d{2}))?\s?(am|pm)\b/) || t.match(/\b(\d{1,2}):(\d{2})\b/);
  if (tm) {
    let h = +tm[1]; const mi = +(tm[2] || 0);
    if (tm[3] === 'pm' && h < 12) h += 12; if (tm[3] === 'am' && h === 12) h = 0;
    d.setHours(h, mi);
    if (!dayFound && d < new Date()) d.setDate(d.getDate() + 1);
  } else if (/\btonight\b/.test(t)) d.setHours(19, 0);
  else if (dayFound) d.setHours(9, 0);
  else return null;
  return d;
}
const toLocalInput = d => { const p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; };

function quickAppt() {
  const s = $('ap-quick').value.trim(); if (!s) return;
  const when = parseWhen(s);
  const loc = (s.match(/@\s*(.+)$/) || s.match(/\bat ([A-Z][\w\s']+)$/) || [])[1] || '';
  const title = s.replace(/@.*$/, '')
    .replace(/\b(today|tonight|tomorrow|(sun|mon|tue|tues|wed|thu|thur|thurs|fri|sat)(day)?|\d{1,2}(:\d{2})?\s?(am|pm)|\d{1,2}:\d{2}|\d{1,2}[\/.]\d{1,2}|at|on)\b/gi, '')
    .replace(/\s{2,}/g, ' ').trim();
  $('ap-title').value = title || s;
  $('ap-loc').value = loc.trim();
  if (when) $('ap-when').value = toLocalInput(when);
  else TB.toast("Couldn't read a time — set it below");
}

let fromDump = null;
function addAppt() {
  const title = $('ap-title').value.trim(), w = $('ap-when').value;
  if (!title || !w) return TB.toast('Needs a what and a when');
  const a = { id: TB.uid(), title, when: new Date(w).getTime(), loc: $('ap-loc').value.trim(), lead: +$('ap-lead').value, alerted: false, source: 'manual' };
  const dumpId = fromDump; fromDump = null;
  TB.update(s => {
    s.appts.push(a);
    if (dumpId) { const d = s.dump.find(x => x.id === dumpId); if (d) d.done = true; }
  }, 'appt.added', { title: a.title, when: a.when });
  ['ap-quick', 'ap-title', 'ap-when', 'ap-loc'].forEach(i => $(i).value = '');
  TB.toast('Appointment set');
  if (TB.kernel.online) TB.kernel.req('POST', '/commitments', { title: a.title, when: a.when, location: a.loc || null, reminder_lead_minutes: a.lead })
    .then(c => { if (c && c.id) TB.update(s => { const x = s.appts.find(y => y.id === a.id); if (x) x.kernelId = c.id; }); }).catch(() => {});
}
function delAppt(id) { TB.update(s => { s.appts = s.appts.filter(a => a.id !== id); }, 'appt.deleted', { id }); }

function apptCard(a, past) {
  return `<div class="card o" style="${past ? 'opacity:.55' : ''}">
    <div class="row"><span class="when">${icon('calendar')} ${TB.fmtWhen(a.when)}</span><span class="title grow">${esc(a.title)}</span>
      ${a.loc ? `<span class="tag">${icon('pin')} ${esc(a.loc)}</span>` : ''}${a.source && a.source !== 'manual' ? `<span class="tag c">${icon('radio')} ${esc(a.source)}</span>` : ''}
      <span class="mono muted">${TB.relTime(a.when)} · alert ${a.lead >= 60 ? a.lead / 60 + 'h' : a.lead + 'm'} before</span>
      <button class="btn ghost sm" title="delete" onclick="delAppt(${js(a.id)})">${icon('trash')}</button></div></div>`;
}

// ── messages ──
const PLAT_ICON = { sms: 'message', email: 'mail', discord: 'message', instagram: 'message', x: 'message', whatsapp: 'message' };
function render() {
  const S = TB.S, t = TB.now();
  const up = S.appts.filter(a => a.when >= t - 3600e3).sort((a, b) => a.when - b.when);
  const past = S.appts.filter(a => a.when < t - 3600e3).sort((a, b) => b.when - a.when).slice(0, 5);
  $('ap-list').innerHTML = (up.length ? up.map(a => apptCard(a)).join('') : `<div class="empty">Nothing scheduled</div>`) +
    (past.length ? `<details style="margin-top:.5rem"><summary>Past</summary><div class="inner">${past.map(a => apptCard(a, true)).join('')}</div></details>` : '');

  const f = S.settings.msgFilter;
  document.querySelectorAll('#msg-seg button').forEach(b => b.classList.toggle('on', b.dataset.f === f));
  const list = S.msgs.filter(m => f === 'all' || m.status === f).sort((a, b) => b.ts - a.ts);
  $('ms-list').innerHTML = list.length ? list.map(m => {
    const id = js(m.id);
    const reply = m.platform === 'sms' && m.number
      ? `<a class="btn o sm" href="${esc(TB.smsLink(m.number, m.draft))}">${icon('send')} Reply by SMS</a>`
      : m.url ? `<a class="btn p sm" href="${esc(TB.safeLink(m.url))}" target="_blank" rel="noopener">${icon('external')} Open thread</a>` : '';
    return `
    <div class="card ${m.status === 'replied' ? 'c' : 'p'}">
      <div class="row"><span class="msg-from grow">${icon(PLAT_ICON[m.platform] || 'message')} ${esc(m.from || '—')}</span><span class="tag">${esc(m.platform || 'other')}</span><span class="mono muted">${TB.relTime(m.ts)}</span></div>
      <div class="msg-text">${esc(m.text)}</div>
      ${m.status !== 'replied' ? `<div class="row">
        ${reply}
        <button class="btn c sm" onclick="msgStatus(${id},'replied')">${icon('check')} Replied</button>
        ${m.status === 'open' ? `<button class="btn ghost sm" onclick="msgStatus(${id},'later')">Not now</button>` : `<button class="btn ghost sm" onclick="msgStatus(${id},'open')">Back to open</button>`}
        <button class="btn ghost sm" onclick="toggleDraft(${id})">${icon('edit')} ${m.draft ? 'Draft' : 'Draft reply'}</button>
        <button class="btn ghost sm" title="delete" onclick="delMsg(${id})">${icon('trash')}</button>
      </div>
      <div class="draft" id="dr-${m.id}" style="display:${openDrafts.has(m.id) ? 'block' : 'none'}"><textarea placeholder="rough reply — copy it over when ready" oninput="setDraft(${id},this.value)">${esc(m.draft || '')}</textarea>
        <button class="btn sm" style="margin-top:.3rem" onclick="copyDraft(${id})">${icon('copy')} Copy</button></div>` : ''}
    </div>`;
  }).join('') : `<div class="empty">${f === 'open' ? 'No threads waiting' : 'Nothing here'}</div>`;
}
document.querySelectorAll('#msg-seg button').forEach(b => b.onclick = () => TB.update(s => { s.settings.msgFilter = b.dataset.f; }, 'msg.filter', { filter: b.dataset.f }));

function addMsg() {
  const text = $('ms-text').value.trim(); if (!text) return;
  const m = { id: TB.uid(), from: $('ms-from').value.trim(), platform: $('ms-plat').value, number: $('ms-num').value.trim(), text, ts: TB.now(), status: 'open', source: 'manual' };
  TB.update(s => { s.msgs.unshift(m); }, 'msg.added', { platform: m.platform });
  ['ms-text', 'ms-from', 'ms-num'].forEach(i => $(i).value = '');
}
function msgStatus(id, st) {
  let kernelId = null;
  TB.update(s => { const m = s.msgs.find(x => x.id === id); if (!m) return; m.status = st; kernelId = m.kernelId; if (st === 'replied') TB.bump(s, 'replied'); }, 'msg.' + st, { id });
  if (st === 'replied' && kernelId && TB.kernel.online) TB.kernel.req('POST', `/loops/${kernelId}/discharge`, { mode: 'desk', note: 'replied via toolbox' }).catch(() => {});
}
function delMsg(id) { TB.update(s => { s.msgs = s.msgs.filter(m => m.id !== id); }, 'msg.deleted', { id }); }

const openDrafts = new Set();
function toggleDraft(id) { const el = $('dr-' + id); const show = el.style.display === 'none'; el.style.display = show ? 'block' : 'none'; show ? openDrafts.add(id) : openDrafts.delete(id); }
// Drafts save without emitting — re-rendering mid-keystroke would steal focus.
function setDraft(id, v) { TB.update(s => { const m = s.msgs.find(x => x.id === id); if (m) m.draft = v; }); }
function copyDraft(id) { const m = TB.S.msgs.find(x => x.id === id); navigator.clipboard && navigator.clipboard.writeText((m && m.draft) || '').then(() => TB.toast('Copied')); }

TB.mount('inbox', { render, watch: ['appt.added', 'appt.deleted', 'appt.snoozed', 'msg.*', 'kernel.pulled', 'state.*'] });
setInterval(render, 60e3); // keep "in 9 min" fresh

// Arriving from Brain dump with ?appt=<text>&from=<dumpId>
const q = new URLSearchParams(location.search);
if (q.get('appt')) { $('ap-quick').value = q.get('appt'); fromDump = q.get('from'); quickAppt(); $('ap-title').focus(); }
