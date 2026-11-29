// Piggyback — "When <cue> → I <action>" links, optionally social (SMS / link).
const { $, esc, js, icon, pick } = TB;

const PIGGY_IDEAS = [
  ['hungry', 'check in with a friend while the food cooks', 'eating already breaks the work trance'],
  ['thirsty', 'take meds / vitamins with the water', 'the glass is already in your hand'],
  ['phone', 'reply to one waiting message before scrolling', 'you were going to touch the phone anyway'],
  ['home', 'keys + wallet straight into the bowl', 'the door is the trigger'],
  ['bored', 'send a voice note to someone you miss', 'boredom is under-stimulation — people are stimulating'],
  ['restless', 'walk the next phone call', 'move the restlessness instead of fighting it'],
  ['kettle', 'tidy one surface until it boils', 'a built-in two-minute timer'],
  ['tired', 'step outside for 3 minutes of daylight', 'light and air before more caffeine'],
  ['finished', "write one line on what's next before stopping", 'leave yourself a breadcrumb'],
  ['stuck', 'explain the problem to a friend in one text', 'saying it to a person unsticks it'],
];

function customCues() {
  const ids = new Set(TB.CUES.map(c => c.id));
  return [...new Set(TB.S.piggy.map(p => p.cue).filter(c => !ids.has(c)))];
}
function fillCueSelect() {
  const sel = $('pg-cue'), cur = sel.value;
  sel.innerHTML = TB.CUES.map(c => `<option value="${c.id}">${esc(c.t)}</option>`).join('') +
    customCues().map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('') +
    `<option value="__custom">+ custom cue…</option>`;
  if (cur) sel.value = cur;
}

function suggestPiggy() {
  const used = new Set(TB.S.piggy.map(p => p.cue + '|' + p.action));
  const pool = PIGGY_IDEAS.filter(([c, a]) => !used.has(c + '|' + a));
  const [c, a, w] = pick(pool.length ? pool : PIGGY_IDEAS);
  $('pg-cue').value = c; $('pg-action').value = a; $('pg-why').value = w;
  $('pg-cue-custom').style.display = 'none';
}

function addPiggy() {
  let cue = $('pg-cue').value;
  if (cue === '__custom') cue = $('pg-cue-custom').value.trim();
  const action = $('pg-action').value.trim();
  if (!cue || !action) return TB.toast('Need a cue and an action');
  const link = { id: TB.uid(), cue, action, who: $('pg-who').value.trim(), phone: $('pg-phone').value.trim(), sms: $('pg-sms').value.trim(),
    link: $('pg-link').value.trim(), why: $('pg-why').value.trim(), fired: 0 };
  TB.update(s => { s.piggy.push(link); }, 'piggy.added', { cue, action });
  ['pg-action', 'pg-who', 'pg-phone', 'pg-sms', 'pg-link', 'pg-why', 'pg-cue-custom'].forEach(i => $(i).value = '');
  $('pg-cue-custom').style.display = 'none';
  TB.toast('Linked');
}
function delPiggy(id) { TB.update(s => { s.piggy = s.piggy.filter(p => p.id !== id); }, 'piggy.deleted', { id }); }

function render() {
  fillCueSelect();
  const by = {};
  TB.S.piggy.forEach(p => (by[p.cue] = by[p.cue] || []).push(p));
  const keys = Object.keys(by);
  $('pg-list').innerHTML = keys.length ? keys.map(k => {
    const c = TB.cueById(k);
    return `<div class="card p" style="margin-bottom:1rem">
      <div class="mono" style="color:var(--neon2);margin-bottom:.3rem">${icon(c.icon)} When ${esc(c.t.toLowerCase())}…</div>
      ${by[k].map(p => `<div class="fire-item">
        <div class="what">→ ${esc(p.action)}
          ${p.who ? ` <span class="tag p">${icon('users')} ${esc(p.who)}</span>` : ''}
          ${p.phone ? ` <span class="tag o">${icon('message')} sms</span>` : ''}
          ${p.link ? ` <span class="tag">${icon('external')} link</span>` : ''}
          ${p.why ? `<div class="small muted" style="font-family:var(--sans)">${esc(p.why)}</div>` : ''}</div>
        <span class="mono muted">${p.fired ? '×' + p.fired : ''}</span>
        <button class="btn ghost sm" title="delete" onclick="delPiggy(${js(p.id)})">${icon('trash')}</button>
      </div>`).join('')}
    </div>`;
  }).join('') : `<div class="empty">No links yet — try “Suggest one”</div>`;
}

TB.mount('piggy', { render, watch: ['piggy.*', 'cue.taken', 'state.*'] });

// Arriving from Now with ?cue=… preselects it.
const q = new URLSearchParams(location.search).get('cue');
if (q) { $('pg-cue').value = q; if ($('pg-cue').value !== q) { $('pg-cue').value = '__custom'; $('pg-cue-custom').style.display = 'block'; $('pg-cue-custom').value = q; } $('pg-action').focus(); }
