// Now — cue buttons, spark, quick dump, upcoming, counts.
const { $, esc, js, icon, pick } = TB;
let selectedCue = null;

function customCues() {
  const ids = new Set(TB.CUES.map(c => c.id));
  return [...new Set(TB.S.piggy.map(p => p.cue).filter(c => !ids.has(c)))];
}

function render() {
  const S = TB.S;
  const counts = {};
  S.piggy.forEach(p => counts[p.cue] = (counts[p.cue] || 0) + 1);
  const cue = (id, ic, t) => `
    <button class="cue ${selectedCue === id ? 'sel' : ''}" onclick="fireCue(${js(id)})">
      <span class="e">${icon(ic)}</span><span class="t">${esc(t)}</span>
      <div class="k">${counts[id] ? counts[id] + ' linked' : 'nothing linked'}</div>
    </button>`;
  $('now-cues').innerHTML = TB.CUES.map(c => cue(c.id, c.icon, c.t)).join('') + customCues().map(c => cue(c, 'diamond', c)).join('');
  renderFirePanel();
  if (!$('now-spark').dataset.set) renderSpark();
  renderUpcoming();
  const s = S.stats;
  $('now-kpi').innerHTML = [
    [s.cuesFired, 'piggybacks taken'], [s.ritualSteps, 'ritual steps done'], [s.starts, 'two-minute starts'],
    [s.dumped, 'thoughts dumped'], [s.replied, 'threads answered'],
  ].map(([n, l]) => `<div><strong>${n}</strong><span>${l}</span></div>`).join('');
}

function fireCue(id) {
  selectedCue = selectedCue === id ? null : id;
  if (selectedCue) TB.emit('cue.selected', { cue: id });
  render();
}

function renderFirePanel() {
  const el = $('fire-panel');
  if (!selectedCue) { el.innerHTML = ''; return; }
  const c = TB.cueById(selectedCue);
  const links = TB.S.piggy.filter(p => p.cue === selectedCue);
  const ritual = selectedCue === 'stuck' ? TB.S.rituals.find(r => /stuck/i.test(r.anchor + r.name)) : null;
  el.innerHTML = `<div class="fire-panel">
    <div class="mono" style="color:var(--neon2);margin-bottom:.4rem">${icon(c.icon)} ${esc(c.t)} → riding along:</div>
    ${links.length ? links.map(p => `
      <div class="fire-item">
        <div class="what">${esc(p.action)}${p.who ? ` <span class="tag p">${icon('users')} ${esc(p.who)}</span>` : ''}
          ${p.why ? `<div class="small muted" style="font-family:var(--sans)">${esc(p.why)}</div>` : ''}</div>
        <div class="row">
          ${p.phone ? `<a class="btn o" href="${esc(TB.smsLink(p.phone, p.sms))}" onclick="tookPiggy(${js(p.id)})">${icon('message')} Text</a>` : ''}
          ${p.link ? `<a class="btn p" href="${esc(TB.safeLink(p.link))}" target="_blank" rel="noopener" onclick="tookPiggy(${js(p.id)})">${icon('external')} Open</a>` : ''}
          <button class="btn c" onclick="tookPiggy(${js(p.id)})">${icon('check')} Yes</button>
          <button class="btn ghost" onclick="selectedCue=null;render()">Not now</button>
        </div>
      </div>`).join('') : `<div class="small muted" style="padding:.4rem 0">Nothing linked to this cue yet. <a href="piggyback.html?cue=${encodeURIComponent(selectedCue)}" style="color:var(--neon2)">Link something →</a></div>`}
    ${ritual ? `<div class="fire-item"><div class="what">Run “${esc(ritual.name)}”</div><a class="btn v" href="rituals.html?run=${ritual.id}">${icon('play')} Run</a></div>` : ''}
  </div>`;
}

function tookPiggy(id) {
  TB.update(s => { const p = s.piggy.find(x => x.id === id); if (p) p.fired = (p.fired || 0) + 1; TB.bump(s, 'cuesFired'); }, 'cue.taken', { id, cue: selectedCue });
  TB.toast('Piggybacked');
  selectedCue = null; render();
}

// ── sparks ──
const CURIOSITY = [
  t => `What's the weirdest possible first move on <span class="hl">${t}</span>?`,
  t => `What would <span class="hl">${t}</span> look like if it only took 10 minutes?`,
  t => `Which part of <span class="hl">${t}</span> is secretly the interesting part?`,
  t => `Who would find <span class="hl">${t}</span> fascinating — and what would they notice first?`,
];
// §6b: doubt the WORLD or the OUTCOME, never the person.
const PROVOCATION = [
  t => `Bet the first step of <span class="hl">${t}</span> takes less than two minutes.`,
  t => `Doubt <span class="hl">${t}</span> is half as big as it looks from here.`,
  t => `The kettle'll probably boil before <span class="hl">${t}</span> even gets opened.`,
  t => `Pretty sure <span class="hl">${t}</span> has a boring bit that's hiding a fun bit.`,
];
const BANNED = [/\byou (never|always|can't|won't)\b/i, /\byou'?re\s+(lazy|bad|failing|useless)\b/i];
const safeSpark = s => !BANNED.some(re => re.test(s.replace(/<[^>]+>/g, '')));

function sparkTopic() {
  const open = TB.S.dump.filter(d => !d.done && d.bucket !== 'worry');
  return open.length ? esc(pick(open).text.slice(0, 70)) : 'the next thing';
}
function patternSpark() {
  const sets = TB.S.gaps.filter(g => g.size && g.members.filter(m => m.done).length < g.size);
  if (!sets.length) return null;
  const g = pick(sets);
  const done = g.members.filter(m => m.done).length;
  const open = g.members.find(m => !m.done);
  return `<span class="hl">${esc(g.label)}</span>: ${done} of ${g.size}.` + (open ? ` The open one is “${esc(open.text)}”.` : ` ${g.size - g.members.length} still unnamed.`);
}
function renderSpark(skip) {
  let mode = TB.S.settings.baitMode;
  if (mode === 'mix') mode = pick(['curiosity', 'provocation', 'pattern', 'fuel']);
  let html = null;
  if (mode === 'pattern') html = patternSpark();
  if (mode === 'fuel' && TB.S.fuel.length) html = esc(pick(TB.S.fuel));
  if (mode === 'provocation') { html = pick(PROVOCATION)(sparkTopic()); if (!safeSpark(html)) html = null; }
  if (!html) html = pick(CURIOSITY)(sparkTopic());
  $('now-spark').innerHTML = html;
  $('now-spark').dataset.set = '1';
  if (skip) TB.toast('Back in the pool');
}
TB.on('spark.mode', () => { delete $('now-spark').dataset.set; });

function renderUpcoming() {
  const t = TB.now();
  const ap = TB.S.appts.filter(a => a.when > t - 3600e3).sort((a, b) => a.when - b.when).slice(0, 3);
  const msgs = TB.S.msgs.filter(m => m.status === 'open').length;
  $('now-upcoming').innerHTML = (ap.length ? ap.map(a => `
    <div class="card o"><div class="row"><span class="when">${icon('calendar')} ${TB.fmtWhen(a.when)}</span><span class="title grow">${esc(a.title)}</span>${a.loc ? `<span class="tag">${icon('pin')} ${esc(a.loc)}</span>` : ''}</div></div>`).join('')
    : `<div class="empty">No appointments on the board</div>`) +
    (msgs ? `<div class="card p" style="margin-top:1px"><div class="row"><span class="grow small">${icon('message')} ${msgs} message thread${msgs > 1 ? 's' : ''} open</span><a class="btn p sm" href="inbox.html">Look</a></div></div>` : '');
}

function quickDump() {
  const v = $('now-dump').value.trim(); if (!v) return;
  TB.addDump([v]); $('now-dump').value = ''; TB.toast('Dropped into the dump');
}

// A heart-rate nudge from the Devices page (any tab) pre-selects the matching cue here.
TB.on('body.nudge', p => { if (p && p.cue) { selectedCue = p.cue; render(); } });

TB.mount('now', { render, watch: ['dump.*', 'cue.*', 'appt.*', 'msg.*', 'kernel.pulled', 'piggy.*', 'gaps.*', 'ritual.*', 'prime.*', 'state.*'] });
