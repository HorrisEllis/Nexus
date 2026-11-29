// Devices — Bluetooth audio out / mic, BLE heart rate, SMS hand-off, body-double video.
const { $, esc, icon } = TB;

const BT_HINT = /bluetooth|airpods|buds|headset|hands-?free|bose|sony|jabra|beats|jbl|sennheiser|shokz|wh-|wf-/i;

function render() {
  const S = TB.S.settings;
  const sup = [
    ['Bluetooth LE', 'bluetooth' in navigator],
    ['Output switching', TB.audio.supportsSink],
    ['Mic / camera', !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)],
    ['Secure context', window.isSecureContext],
  ];
  $('support').innerHTML = sup.map(([t, ok]) => `<span class="tag ${ok ? 'c' : ''}">${icon(ok ? 'check' : 'x')} ${t}</span>`).join('') +
    (window.isSecureContext ? '' : `<span class="mono muted">Open via <code>http://127.0.0.1:7820/app/</code> (or https) to unlock Bluetooth + media.</span>`);
  $('dv-speak').checked = S.speakAlerts;
  $('hr-nudge').checked = S.hrNudge; $('hr-base').value = S.hrBaseline; $('hr-delta').value = S.hrDelta;
  $('room-url').value = S.roomUrl; $('room-name').value = S.roomName;
}

// ── device lists ──
async function listDevices(ask) {
  if (!navigator.mediaDevices) return;
  if (ask) {
    // Labels are hidden until the page has had mic permission once.
    try { const s = await navigator.mediaDevices.getUserMedia({ audio: true }); s.getTracks().forEach(t => t.stop()); } catch (e) { TB.toast('Mic permission needed to see device names'); }
  }
  const devs = await navigator.mediaDevices.enumerateDevices();
  const opt = (d, sel) => `<option value="${esc(d.deviceId)}" ${d.deviceId === sel ? 'selected' : ''}>${esc(d.label || d.kind + ' ' + d.deviceId.slice(0, 6))}${BT_HINT.test(d.label) ? '  · Bluetooth' : ''}</option>`;
  const S = TB.S.settings;
  const outs = devs.filter(d => d.kind === 'audiooutput');
  $('dv-sink').innerHTML = TB.audio.supportsSink
    ? `<option value="">System default</option>` + outs.filter(d => d.deviceId !== 'default').map(d => opt(d, S.sinkId)).join('')
    : `<option value="">System default (this browser can't switch outputs — set it in the OS)</option>`;
  $('dv-mic').innerHTML = `<option value="">System default</option>` + devs.filter(d => d.kind === 'audioinput' && d.deviceId !== 'default').map(d => opt(d, S.micId)).join('');
  $('dv-cam').innerHTML = `<option value="">Default camera</option>` + devs.filter(d => d.kind === 'videoinput').map(d => opt(d, S.camId)).join('');
  if (ask) TB.toast(`${outs.length} outputs found`);
}
navigator.mediaDevices && navigator.mediaDevices.addEventListener('devicechange', () => { listDevices(); TB.emit('devices.changed', { reason: 'hardware' }); });

$('dv-sink').onchange = async e => {
  const id = e.target.value;
  TB.update(s => { s.settings.sinkId = id; }, 'devices.output', { sinkId: id, label: e.target.selectedOptions[0].textContent.trim() });
  await TB.audio.ensure(); await TB.audio.setSink(id);
};
$('dv-mic').onchange = e => { TB.update(s => { s.settings.micId = e.target.value; }, 'devices.mic', { micId: e.target.value }); if (MIC) { toggleMic(); toggleMic(); } };
$('dv-cam').onchange = e => { TB.update(s => { s.settings.camId = e.target.value; }, 'devices.cam', { camId: e.target.value }); if (CAM) { toggleCam(); toggleCam(); } };

async function testOut() { await TB.audio.ensure(); TB.audio.chime(660); TB.audio.chime(880, 0.35); }

// ── focus sound ──
document.querySelectorAll('#noise-seg button').forEach(b => b.onclick = async () => {
  document.querySelectorAll('#noise-seg button').forEach(x => x.classList.toggle('on', x === b));
  if (b.dataset.n === 'off') TB.audio.stopNoise(); else await TB.audio.noise(b.dataset.n, +$('noise-vol').value);
  TB.emit('devices.sound', { kind: b.dataset.n });
});

// ── mic test ──
let MIC = null;
async function toggleMic() {
  if (MIC) { MIC.stream.getTracks().forEach(t => t.stop()); cancelAnimationFrame(MIC.raf); MIC = null; $('mic-meter').style.width = '0'; $('mic-btn').lastChild.textContent = ' Test mic'; return; }
  try {
    const id = TB.S.settings.micId;
    const stream = await navigator.mediaDevices.getUserMedia({ audio: id ? { deviceId: { exact: id } } : true });
    const ctx = await TB.audio.ensure();
    const an = ctx.createAnalyser(); an.fftSize = 512; ctx.createMediaStreamSource(stream).connect(an);
    const buf = new Uint8Array(an.fftSize);
    MIC = { stream };
    const loop = () => { an.getByteTimeDomainData(buf); let p = 0; for (const v of buf) p = Math.max(p, Math.abs(v - 128)); $('mic-meter').style.width = Math.min(100, p / 1.28 * 1.6) + '%'; MIC.raf = requestAnimationFrame(loop); };
    loop();
    $('mic-btn').lastChild.textContent = ' Stop';
  } catch (e) { TB.toast('Mic: ' + e.message); }
}

// ── BLE heart rate (standard GATT Heart Rate service 0x180D / 0x2A37) ──
let HR = { dev: null, high: 0, lastNudge: 0, lastEmit: 0 };
async function connectHR() {
  if (HR.dev) { HR.dev.gatt.disconnect(); return; }
  if (!('bluetooth' in navigator)) return TB.toast('Web Bluetooth needs Chrome/Edge on desktop or Android, over https or localhost');
  try {
    const dev = await navigator.bluetooth.requestDevice({ filters: [{ services: ['heart_rate'] }] });
    $('hr-status').textContent = 'connecting to ' + (dev.name || 'device') + '…';
    dev.addEventListener('gattserverdisconnected', () => {
      HR.dev = null; $('hr-status').textContent = 'disconnected'; $('hr-btn').lastChild.textContent = ' Connect';
      TB.emit('devices.hr.disconnected', {});
    });
    const server = await dev.gatt.connect();
    const ch = await (await server.getPrimaryService('heart_rate')).getCharacteristic('heart_rate_measurement');
    ch.addEventListener('characteristicvaluechanged', e => onBeat(e.target.value));
    await ch.startNotifications();
    HR.dev = dev;
    $('hr-status').textContent = 'connected · ' + (dev.name || 'heart-rate device');
    $('hr-btn').lastChild.textContent = ' Disconnect';
    TB.emit('devices.hr.connected', { name: dev.name || '' });
  } catch (e) { if (e.name !== 'NotFoundError') TB.toast('Bluetooth: ' + e.message); $('hr-status').textContent = 'not connected'; }
}
function onBeat(v) {
  const flags = v.getUint8(0);
  const bpm = flags & 1 ? v.getUint16(1, true) : v.getUint8(1);
  $('hr-bpm').innerHTML = `${bpm}<small>BPM</small>`;
  const t = TB.now(), S = TB.S.settings;
  if (t - HR.lastEmit > 5000) { HR.lastEmit = t; TB.emit('body.hr', { bpm }); }
  if (!S.hrNudge) return;
  if (bpm >= S.hrBaseline + S.hrDelta) { HR.high = HR.high || t; } else HR.high = 0;
  // Sustained for a minute, at most once per half hour. One quiet offer, never a streak or a log.
  if (HR.high && t - HR.high > 60e3 && t - HR.lastNudge > 30 * 60e3) {
    HR.lastNudge = t; HR.high = 0;
    TB.emit('body.nudge', { cue: 'restless', bpm });
  }
}
function saveHR() {
  TB.update(s => { s.settings.hrNudge = $('hr-nudge').checked; s.settings.hrBaseline = +$('hr-base').value || 70; s.settings.hrDelta = +$('hr-delta').value || 25; }, 'devices.hr.settings');
  TB.toast('Saved');
}

// ── SMS hand-off ──
function sendSMS() {
  const n = $('sms-num').value.trim(); if (!n) return TB.toast('Need a number');
  TB.emit('sms.compose', { to: n.replace(/\d(?=\d{3})/g, '•') });
  location.href = TB.smsLink(n, $('sms-body').value.trim());
}

// ── video body double ──
let CAM = null;
async function toggleCam() {
  if (CAM) { CAM.getTracks().forEach(t => t.stop()); CAM = null; $('cam-wrap').innerHTML = '<span class="mono muted">camera off</span>'; $('cam-btn').lastChild.textContent = ' Self-view'; TB.emit('devices.cam.off'); return; }
  try {
    const id = TB.S.settings.camId;
    CAM = await navigator.mediaDevices.getUserMedia({ video: id ? { deviceId: { exact: id } } : true, audio: false });
    $('cam-wrap').innerHTML = '<video autoplay playsinline muted></video>';
    $('cam-wrap').firstChild.srcObject = CAM;
    $('cam-btn').lastChild.textContent = ' Stop';
    TB.emit('devices.cam.on');
  } catch (e) { TB.toast('Camera: ' + e.message); }
}
function openRoom() {
  let base = $('room-url').value.trim() || 'https://meet.jit.si/';
  let name = $('room-name').value.trim();
  if (!name && /meet\.jit\.si\/?$/.test(base)) name = 'adhd-bodydouble-' + Math.random().toString(36).slice(2, 8);
  TB.update(s => { s.settings.roomUrl = base; s.settings.roomName = name; }, 'devices.room', { base });
  $('room-name').value = name;
  window.open(TB.safeLink(base + (name && !base.endsWith('/') ? '/' : '') + encodeURIComponent(name)), '_blank', 'noopener');
}

TB.mount('devices', { render, watch: ['devices.hr.settings', 'state.*'] });
listDevices(false);
