// Prime — name it → lever → shrink → stage → two-minute start. Plus spark mode + fuel jar.
const { $, esc, js, icon } = TB;

const LEVERS = [
  { id: 'interest',  t: 'Interest',    d: "Find the angle you're genuinely curious about. Learn one weird thing about it first." },
  { id: 'novelty',   t: 'Novelty',     d: 'Change something: new place, new tool, new order, new music.' },
  { id: 'challenge', t: 'Challenge',   d: 'Make it a game: beat a time, a word count, a self-set rule.' },
  { id: 'urgency',   t: 'Urgency',     d: 'Borrow a deadline: a timer, the kettle, a friend expecting a photo.' },
  { id: 'passion',   t: 'Passion',     d: 'Connect it to someone or something you care about. Who benefits?' },
  { id: 'people',    t: 'Body double', d: 'Someone present (call, café, stream). Accountability is social. See Devices → Video.' },
];
const ENV_PRIMES = ['Water nearby', 'Phone in another room', 'One tab only', 'Focus sound on (Devices)', 'Body double on call', 'Move to a new spot', 'Timer visible', 'Snack ready'];
let P = { step: 0, task: '', lever: null, why: '', first: '', env: [] };

function render() {
  $('lever-ref').innerHTML = LEVERS.map(l => `<div class="lever"><b>${l.t}</b><span>${l.d}</span></div>`).join('');
  document.querySelectorAll('#bait-seg button').forEach(b => b.classList.toggle('on', b.dataset.m === TB.S.settings.baitMode));
  $('fuel-list').innerHTML = TB.S.fuel.length ? TB.S.fuel.map((f, i) => `<div class="card y"><div class="row"><span class="grow" style="font-family:var(--serif);font-style:italic">${esc(f)}</span><button class="btn ghost sm" title="delete" onclick="delFuel(${i})">${icon('trash')}</button></div></div>`).join('')
    : `<div class="empty">Jar's empty — add a win or a reason</div>`;
}

const bar = n => `<div class="prime-steps">${[0, 1, 2, 3, 4].map(i => `<div class="${i <= n ? 'on' : ''}"></div>`).join('')}</div>`;
function drawPrime() {
  const box = $('prime-box');
  const back = P.step > 0 ? `<button class="btn ghost" onclick="P.step--;drawPrime()">Back</button>` : '';
  const next = `<button class="btn y" onclick="primeNext()">Next ${icon('arrowRight')}</button>`;
  if (P.step === 0) {
    const tasks = TB.S.dump.filter(d => !d.done && d.bucket === 'task').slice(0, 6);
    box.innerHTML = bar(0) + `
      <div class="mono muted" style="margin-bottom:.4rem">1 · Name the thing</div>
      <input type="text" class="big-input" id="pr-task" value="${esc(P.task)}" placeholder="the thing I keep not starting…" onkeydown="if(event.key==='Enter')primeNext()">
      ${tasks.length ? `<div class="row" style="margin-top:.5rem">${tasks.map(t => `<button class="btn sm ghost" onclick="P.task=${js(t.text)};drawPrime()">${esc(t.text.slice(0, 40))}</button>`).join('')}</div>` : ''}
      <div class="row" style="margin-top:.8rem">${next}</div>`;
    setTimeout(() => $('pr-task') && $('pr-task').focus(), 30);
  } else if (P.step === 1) {
    box.innerHTML = bar(1) + `
      <div class="mono muted" style="margin-bottom:.4rem">2 · Pick a lever for “${esc(P.task)}”</div>
      <div class="lever-grid">${LEVERS.map(l => `<button class="lever ${P.lever === l.id ? 'sel' : ''}" onclick="P.lever='${l.id}';P.why=$('pr-why').value;drawPrime()"><b>${l.t}</b><span>${l.d}</span></button>`).join('')}</div>
      <input type="text" id="pr-why" value="${esc(P.why)}" placeholder="how that lever applies here, in your words">
      <div class="row" style="margin-top:.8rem">${back}${next}</div>`;
  } else if (P.step === 2) {
    box.innerHTML = bar(2) + `
      <div class="mono muted" style="margin-bottom:.4rem">3 · Shrink the first step until it's almost silly</div>
      <input type="text" class="big-input" id="pr-first" value="${esc(P.first)}" placeholder="e.g. open the doc and type the title" onkeydown="if(event.key==='Enter')primeNext()">
      <p class="small muted" style="margin-top:.5rem">Test: could you do it in under two minutes, tired, with no decisions? If not, shrink again.</p>
      <div class="row" style="margin-top:.8rem">${back}${next}</div>`;
  } else if (P.step === 3) {
    box.innerHTML = bar(3) + `
      <div class="mono muted" style="margin-bottom:.4rem">4 · Set the stage (pick any)</div>
      <div class="row">${ENV_PRIMES.map(e => `<button class="btn sm ${P.env.includes(e) ? 'y' : 'ghost'}" onclick="toggleEnv(${js(e)})">${esc(e)}</button>`).join('')}</div>
      <div class="row" style="margin-top:.8rem">${back}${next}</div>`;
  } else {
    const lever = LEVERS.find(l => l.id === P.lever);
    box.innerHTML = bar(4) + `
      <div class="primed">
        <div class="k">The thing</div><div class="v">${esc(P.task)}</div>
        ${lever ? `<div class="k">Lever · ${lever.t}</div><div class="v">${esc(P.why || lever.d)}</div>` : ''}
        <div class="k">First silly step</div><div class="v">${esc(P.first || 'open it')}</div>
        ${P.env.length ? `<div class="k">Stage</div><div class="v">${P.env.map(esc).join(' · ')}</div>` : ''}
      </div>
      <div class="row" style="margin-top:1rem">
        ${back}
        <button class="btn solid" onclick="startTwo()">${icon('play')} Two-minute start</button>
        <button class="btn" onclick="resetPrime()">New prime</button>
      </div>`;
  }
}
function primeNext() {
  if (P.step === 0) { P.task = ($('pr-task').value || '').trim(); if (!P.task) return TB.toast('Name it first — even badly'); }
  if (P.step === 1) P.why = $('pr-why').value.trim();
  if (P.step === 2) P.first = $('pr-first').value.trim();
  P.step++;
  if (P.step === 4) {
    const entry = { ts: TB.now(), task: P.task, lever: P.lever, first: P.first };
    TB.update(s => { TB.bump(s, 'primed'); s.primeLog.unshift(entry); s.primeLog = s.primeLog.slice(0, 50); }, 'prime.completed', entry);
  }
  drawPrime();
}
function toggleEnv(e) { P.env = P.env.includes(e) ? P.env.filter(x => x !== e) : [...P.env, e]; drawPrime(); }
function resetPrime() { P = { step: 0, task: '', lever: null, why: '', first: '', env: [] }; drawPrime(); }

document.querySelectorAll('#bait-seg button').forEach(b => b.onclick = () =>
  TB.update(s => { s.settings.baitMode = b.dataset.m; }, 'spark.mode', { mode: b.dataset.m }));

// ── two-minute start ──
let TWO = null;
function startTwo() {
  TB.update(s => TB.bump(s, 'starts'), 'prime.started', { task: P.task });
  TB.audio.ensure();
  if (TWO) clearInterval(TWO.t);
  TWO = { left: 120 };
  TWO.t = setInterval(() => { TWO.left--; if (TWO.left === 0) TB.audio.chime(); drawTwo(); }, 1000);
  $('ov-timer').classList.add('show'); drawTwo();
}
function drawTwo() {
  const done = TWO.left <= 0;
  $('ov-timer-box').innerHTML = `
    <div class="ov-kicker">${icon('flame')} two-minute start</div>
    <div class="ov-step">${esc(P.first || P.task)}</div>
    <div class="ov-timer" style="color:var(--neon)">${done ? '+' + TB.fmtSec(-TWO.left) : TB.fmtSec(TWO.left)}</div>
    <div class="ov-next">${done ? 'Two minutes done. That counts, whatever happens next.' : 'just this. nothing else.'}</div>
    <div class="ov-actions">
      ${done ? `<button class="btn solid" onclick="closeTwo(true)">Keep going</button><button class="btn" onclick="closeTwo()">That's enough for now</button>`
             : `<button class="btn ghost" onclick="closeTwo()">Stop</button>`}
    </div>`;
}
function closeTwo(keep) {
  if (TWO) clearInterval(TWO.t); TWO = null; $('ov-timer').classList.remove('show');
  TB.toast(keep ? 'Rolling' : 'Started counts');
}

function addFuel() { const v = $('fuel-in').value.trim(); if (!v) return; TB.update(s => { s.fuel.unshift(v); }, 'fuel.added'); $('fuel-in').value = ''; }
function delFuel(i) { TB.update(s => { s.fuel.splice(i, 1); }, 'fuel.deleted'); }

TB.mount('prime', { render, watch: ['spark.mode', 'fuel.*', 'state.*'] });
// Arriving from Brain dump with ?task=… skips straight to the lever step.
const qt = new URLSearchParams(location.search).get('task');
if (qt) { P.task = qt; P.step = 1; }
drawPrime();
