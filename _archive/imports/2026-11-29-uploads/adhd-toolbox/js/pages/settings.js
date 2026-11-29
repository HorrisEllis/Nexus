// Settings — kernel/listener, alerts, live bus monitor, data import/export.
const { $, esc } = TB;

function render() {
  const S = TB.S.settings;
  $('st-url').value = S.url; $('st-token').value = S.token;
  $('st-sync').checked = S.sync; $('st-push').checked = S.push; $('st-forward').checked = S.forward;
  $('st-notify').textContent = 'Notification' in window ? 'status: ' + Notification.permission : 'not supported in this browser';
  renderBus();
}
function renderBus() {
  const log = TB.busLog();
  $('buslog').innerHTML = log.length ? log.map(e =>
    `<div><span class="s">${new Date(e.ts).toLocaleTimeString()}</span> <span class="t">${esc(e.topic)}</span> <span class="s">@${esc(e.page)}</span> ${esc(e.p || '')}</div>`).join('')
    : '<span class="s">quiet so far</span>';
}

function saveSettings() {
  TB.update(s => {
    s.settings.url = $('st-url').value.trim() || 'http://127.0.0.1:7820';
    s.settings.token = $('st-token').value.trim();
    s.settings.sync = $('st-sync').checked; s.settings.push = $('st-push').checked; s.settings.forward = $('st-forward').checked;
  }, 'settings.saved');
  TB.toast('Saved');
  if (TB.S.settings.sync) TB.kernel.pull(true);
}
async function testKernel() {
  $('st-test').textContent = 'checking…';
  try { const h = await TB.kernel.req('GET', '/health'); $('st-test').textContent = `✓ ${h.name || 'kernel'} ${h.version || ''}`; TB.setKernel(true); }
  catch (e) { $('st-test').textContent = '✕ ' + e.message; TB.setKernel(false); }
}
function askNotify() {
  if (!('Notification' in window)) return TB.toast('Not supported here');
  Notification.requestPermission().then(render);
}
function exportData() {
  const blob = new Blob([JSON.stringify(TB.S, null, 2)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
  a.download = `adhd-toolbox-${new Date().toISOString().slice(0, 10)}.json`; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function importData(file) {
  if (!file) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      const d = JSON.parse(r.result);
      if (!d || typeof d !== 'object' || !Array.isArray(d.dump)) throw 0;
      TB.update(s => { Object.keys(s).forEach(k => delete s[k]); Object.assign(s, d); }, 'state.imported');
      TB.load(); TB.save();
      TB.toast('Imported');
    } catch (e) { TB.toast("That file doesn't look like a toolbox export"); }
  };
  r.readAsText(file);
}
function reseed() {
  const b = TB.seed();
  TB.update(s => {
    const have = new Set(s.piggy.map(p => p.cue + '|' + p.action));
    b.piggy.forEach(p => { if (!have.has(p.cue + '|' + p.action)) s.piggy.push(p); });
    const rn = new Set(s.rituals.map(r => r.name));
    b.rituals.forEach(r => { if (!rn.has(r.name)) s.rituals.push(r); });
  }, 'state.reseeded');
  TB.toast('Starter examples added back');
}

TB.mount('settings', { render: renderBus, watch: ['*'] });
render();
