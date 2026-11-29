// Brain dump — capture, auto-bucket, route elsewhere via the bus.
const { $, esc, js, icon } = TB;
const BUCKETS = TB.BUCKETS;

function dumpAll() {
  const v = $('dump-input').value; if (!v.trim()) return;
  const n = TB.addDump(v.split('\n')).length;
  $('dump-input').value = '';
  TB.toast(`${n} thought${n > 1 ? 's' : ''} out of your head`);
}
$('dump-input').addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) dumpAll(); });

function render() {
  const S = TB.S, f = S.settings.dumpFilter;
  const counts = { all: S.dump.filter(d => !d.done).length, done: S.dump.filter(d => d.done).length };
  Object.keys(BUCKETS).forEach(b => counts[b] = S.dump.filter(d => !d.done && d.bucket === b).length);
  $('dump-filter').innerHTML = ['all', ...Object.keys(BUCKETS), 'done'].map(b =>
    `<button class="btn sm ${f === b ? 'y' : 'ghost'}" onclick="setFilter('${b}')">${b === 'all' ? 'All' : b === 'done' ? 'Done' : BUCKETS[b].label} ${counts[b] || ''}</button>`).join('');
  const list = S.dump.filter(d => f === 'all' ? !d.done : f === 'done' ? d.done : (!d.done && d.bucket === f));
  $('dump-list').innerHTML = list.length ? list.map(d => {
    const b = BUCKETS[d.bucket] || BUCKETS.task;
    const id = js(d.id);
    return `<div class="dump-item ${d.done ? 'done' : ''}">
      <select class="tag ${b.cls}" style="width:auto;padding:.15rem .3rem;background:transparent" onchange="setBucket(${id},this.value)">
        ${Object.entries(BUCKETS).map(([k, v]) => `<option value="${k}" ${k === d.bucket ? 'selected' : ''}>${v.label}</option>`).join('')}
      </select>
      <div class="txt">${esc(d.text)}</div>
      <div class="acts">
        ${d.done ? `<button class="btn sm ghost" onclick="toggleDump(${id})">Reopen</button>` : `
        ${d.bucket === 'appt' ? `<a class="btn sm o" href="inbox.html?appt=${encodeURIComponent(d.text)}&from=${d.id}">${icon('calendar')} Appt</a>` : ''}
        ${d.bucket === 'message' ? `<button class="btn sm p" onclick="routeMsg(${id})">${icon('mail')} Inbox</button>` : ''}
        ${d.bucket === 'task' ? `<a class="btn sm y" href="prime.html?task=${encodeURIComponent(d.text)}">${icon('flame')} Prime</a>` : ''}
        <button class="btn sm ghost" onclick="routeGap(${id})">${icon('grid')} Gap set</button>
        <button class="btn sm c" onclick="toggleDump(${id})">${icon('check')} Done</button>`}
        <button class="btn sm ghost" title="delete" onclick="delDump(${id})">${icon('trash')}</button>
      </div>
    </div>`;
  }).join('') : `<div class="empty">${f === 'all' ? 'Head empty. Nice.' : 'Nothing in this bucket'}</div>`;
}

function setFilter(b) { TB.update(s => { s.settings.dumpFilter = b; }, 'dump.filter', { filter: b }); }
function setBucket(id, b) { TB.update(s => { const d = s.dump.find(x => x.id === id); if (d) d.bucket = b; }, 'dump.rebucketed', { id, bucket: b }); }
function toggleDump(id) { TB.update(s => { const d = s.dump.find(x => x.id === id); if (d) d.done = !d.done; }, 'dump.toggled', { id }); }
function delDump(id) { TB.update(s => { s.dump = s.dump.filter(x => x.id !== id); }, 'dump.deleted', { id }); }

function routeMsg(id) {
  TB.update(s => {
    const d = s.dump.find(x => x.id === id); if (!d) return;
    const who = (d.text.match(/\b(?:to|back to|reply to|text|call|message|email|ring|ping)\s+([A-Z][\w'-]+|mum|mom|dad)/i) || [])[1] || '';
    const plat = (d.text.match(/\b(discord|instagram|insta|whatsapp|email|sms|text|x|twitter)\b/i) || [])[1] || 'other';
    const platform = plat.toLowerCase().replace('insta', 'instagram').replace('twitter', 'x').replace(/^text$/, 'sms');
    s.msgs.unshift({ id: TB.uid(), from: who || '—', platform, text: d.text, ts: TB.now(), status: 'open', source: 'dump' });
    d.done = true;
  }, 'msg.added', { from: 'dump' });
  TB.toast('Moved to Inbox');
}

function routeGap(id) {
  const S = TB.S, d = S.dump.find(x => x.id === id); if (!d) return;
  const names = S.gaps.map((g, i) => `${i + 1}. ${g.label}`).join('\n');
  const ans = prompt(`Add “${d.text}” to which set?\n${names}\n\n(type a number, or a new set name)`);
  if (!ans) return;
  let label = '';
  TB.update(s => {
    const idx = parseInt(ans, 10);
    let g = !isNaN(idx) && s.gaps[idx - 1];
    if (!g) { g = { id: TB.uid(), label: ans.trim(), size: null, members: [] }; s.gaps.push(g); }
    g.members.push({ id: TB.uid(), text: d.text, done: false });
    const dd = s.dump.find(x => x.id === id); if (dd) dd.done = true;
    label = g.label;
  }, 'gaps.member.added', { from: 'dump' });
  TB.toast(`Added to “${label}”`);
}

TB.mount('dump', { render, watch: ['dump.*', 'msg.added', 'appt.added', 'gaps.member.added', 'state.*'] });
