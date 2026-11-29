// Rituals — pre-decided sequences, run full-screen with soft per-step timers.
const { $, esc, js, icon } = TB;

function render() {
  $('rt-list').innerHTML = TB.S.rituals.length ? TB.S.rituals.map(r => {
    const mins = r.steps.reduce((a, s) => a + (+s.mins || 0), 0);
    return `<div class="card v">
      <div class="row">
        <div class="grow"><div class="title">${esc(r.name)}</div>
          <div class="mono muted" style="margin-top:.2rem">${r.anchor ? 'anchor: ' + esc(r.anchor) + ' · ' : ''}${r.steps.length} steps · ~${mins} min${r.runs ? ' · run ×' + r.runs : ''}</div></div>
        <button class="btn v" onclick="runRitual(${js(r.id)})">${icon('play')} Run</button>
        <button class="btn ghost sm" title="edit" onclick="editRitual(${js(r.id)})">${icon('edit')}</button>
        <button class="btn ghost sm" title="delete" onclick="delRitual(${js(r.id)})">${icon('trash')}</button>
      </div>
      <ol class="small muted" style="margin:.6rem 0 0 1.2rem">${r.steps.map(s => `<li>${esc(s.text)} <span class="mono">${s.mins}m</span></li>`).join('')}</ol>
    </div>`;
  }).join('') : `<div class="empty">No rituals yet</div>`;
}

function addStepRow(text = '', mins = 2) {
  const d = document.createElement('div'); d.className = 'step-row';
  d.innerHTML = `<input type="text" placeholder="step" value="${esc(text)}"><input type="number" min="0" max="120" value="${mins}" title="minutes"><button class="btn ghost sm" title="remove step" onclick="this.parentElement.remove()">${icon('x')}</button>`;
  $('rt-steps').appendChild(d);
}
function resetRitualForm() {
  $('rt-id').value = ''; $('rt-name').value = ''; $('rt-anchor').value = ''; $('rt-steps').innerHTML = '';
  addStepRow(); addStepRow(); addStepRow();
  $('rt-form-label').textContent = 'Build a ritual';
}
function editRitual(id) {
  const r = TB.S.rituals.find(x => x.id === id); if (!r) return;
  $('rt-id').value = r.id; $('rt-name').value = r.name; $('rt-anchor').value = r.anchor || '';
  $('rt-steps').innerHTML = ''; r.steps.forEach(s => addStepRow(s.text, s.mins));
  $('rt-form-label').textContent = 'Editing: ' + r.name;
  $('rt-name').scrollIntoView({ behavior: 'smooth', block: 'center' });
}
function saveRitual() {
  const name = $('rt-name').value.trim();
  const steps = [...$('rt-steps').querySelectorAll('.step-row')].map(r => ({ text: r.children[0].value.trim(), mins: +r.children[1].value || 0 })).filter(s => s.text);
  if (!name || !steps.length) return TB.toast('Needs a name and at least one step');
  const id = $('rt-id').value, anchor = $('rt-anchor').value.trim();
  TB.update(s => {
    const ex = id && s.rituals.find(r => r.id === id);
    if (ex) Object.assign(ex, { name, anchor, steps });
    else s.rituals.push({ id: TB.uid(), name, anchor, steps, runs: 0 });
  }, 'ritual.saved', { name });
  resetRitualForm(); TB.toast('Ritual saved');
}
function delRitual(id) { if (!confirm('Delete this ritual?')) return; TB.update(s => { s.rituals = s.rituals.filter(r => r.id !== id); }, 'ritual.deleted', { id }); }

// ── runner ──
let RUN = null;
function runRitual(id) {
  const r = TB.S.rituals.find(x => x.id === id); if (!r) return;
  if (RUN) clearInterval(RUN.t);
  RUN = { r, i: 0, left: r.steps[0].mins * 60, paused: false };
  RUN.t = setInterval(() => { if (!RUN || RUN.paused) return; RUN.left--; if (RUN.left === 0) TB.audio.chime(); drawRun(); }, 1000);
  TB.audio.ensure();
  $('ov-ritual').classList.add('show'); drawRun();
  TB.emit('ritual.started', { id: r.id, name: r.name });
}
function drawRun() {
  if (!RUN) return;
  const { r, i, left } = RUN, s = r.steps[i], next = r.steps[i + 1], over = left < 0;
  $('ov-ritual-box').innerHTML = `
    <div class="ov-kicker">${icon('repeat')} ${esc(r.name)} · step ${i + 1} of ${r.steps.length}</div>
    <div class="ov-progress"><div style="width:${(i / r.steps.length) * 100}%"></div></div>
    <div class="ov-step">${esc(s.text)}</div>
    <div class="ov-timer" style="${over ? 'color:var(--muted)' : ''}">${s.mins ? (over ? '+' : '') + TB.fmtSec(Math.abs(left)) : '—'}</div>
    <div class="ov-next">${next ? 'next: ' + esc(next.text) : 'last step'}${over ? ' · no rush, the timer is just a guide' : ''}</div>
    <div class="ov-actions">
      <button class="btn solid" onclick="stepDone()">${icon(next ? 'arrowRight' : 'check')} ${next ? 'Done, next' : 'Done'}</button>
      <button class="btn" onclick="RUN.paused=!RUN.paused;drawRun()">${icon(RUN.paused ? 'play' : 'pause')} ${RUN.paused ? 'Resume' : 'Pause'}</button>
      ${next ? `<button class="btn ghost" onclick="advance()">Skip step</button>` : ''}
      <button class="btn ghost" onclick="endRun()">Stop here</button>
    </div>`;
}
function stepDone() {
  TB.update(s => TB.bump(s, 'ritualSteps'), 'ritual.step', { id: RUN.r.id, step: RUN.i });
  advance();
}
function advance() {
  RUN.i++;
  if (RUN.i >= RUN.r.steps.length) {
    const id = RUN.r.id;
    TB.update(s => { const r = s.rituals.find(x => x.id === id); if (r) r.runs = (r.runs || 0) + 1; TB.bump(s, 'ritualsRun'); }, 'ritual.completed', { id, name: RUN.r.name });
    endRun(true); return;
  }
  RUN.left = RUN.r.steps[RUN.i].mins * 60; drawRun();
}
function endRun(complete) {
  if (RUN) { clearInterval(RUN.t); if (!complete) TB.emit('ritual.stopped', { id: RUN.r.id, at: RUN.i }); }
  RUN = null; $('ov-ritual').classList.remove('show');
  if (complete) TB.toast('Ritual complete');
}

TB.mount('rituals', { render, watch: ['ritual.saved', 'ritual.deleted', 'ritual.completed', 'state.*'] });
resetRitualForm();

// Arriving with ?run=<id> (from a cue on Now) starts it straight away.
const runId = new URLSearchParams(location.search).get('run');
if (runId) runRitual(runId);
