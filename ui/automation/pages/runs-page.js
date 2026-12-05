'use strict';
// cos/ui/automation/pages/runs-page.js — cut from cos/ui/automation/index.html at its seam, 2026-12-04 (PC42). James: "can you decompose the ui into pages?"
function timelineView(w) {
  const p = pipe(), r = p && fullRun(runs(p.id).find((x) => x.id === S.timelineOf)); if (!r) { S.timelineOf = null; return work(); }
  const first = (t) => (t.events && t.events[0] && t.events[0].at) || t.startedAt || t.at || 0;
  const ns = Object.entries(r.tasks || {}).map(([id, t]) => ({ id, ...t, t0: first(t) })).sort((a, b) => (a.t0 || Infinity) - (b.t0 || Infinity));
  const t0 = r.at || (ns[0] && ns[0].t0) || 0, live = /running|paused/.test(r.status || '');
  const out = (v) => { const s = typeof v === 'string' ? v : v == null ? '' : JSON.stringify(v); return s.length > 400 ? s.slice(0, 400) + '…' : s; };
  w.innerHTML = `<div class="page"><h2><a href="#" data-back style="color:var(--sky);text-decoration:none;font-size:12px">◂ runs of ${esc(p.name || '')}</a> · Timeline</h2>`
    + `<div class="m" style="font-size:11px;color:var(--text3);margin:-6px 0 12px">${esc(r.id)} · ${esc(r.status)} · started ${r.at ? new Date(r.at).toLocaleString() : '—'}${r.by ? ' · asked by ' + esc(r.by) : ''} · ${ns.length} nodes</div>`
    + `<div style="position:relative;padding-left:22px;border-left:2px solid var(--edge);margin-left:8px">`
    + `<div style="position:relative;margin-bottom:14px"><span style="position:absolute;left:-30px;top:2px;width:14px;height:14px;border-radius:50%;background:var(--violet,#a78bfa)"></span><b style="color:var(--bright)">The request</b> <span class="m" style="color:var(--text2);font-size:11px">${r.vars ? esc(Object.entries(r.vars).filter(([, v]) => v !== '' && v != null).map(([k, v]) => k + ' ' + v).join(' · ')) : ''}</span></div>`
    + ns.map((n, i) => `<div style="position:relative;margin-bottom:14px;padding:10px 12px;border:1px solid var(--edge);border-radius:9px;background:var(--bg2)">`
      + `<span style="position:absolute;left:-31px;top:12px;width:12px;height:12px;transform:rotate(45deg);border-radius:2px;background:${col(n.status)}"></span>`
      + `<div style="display:flex;gap:10px;align-items:baseline"><b style="color:var(--bright);font-size:13px">${i + 1}. ${esc(n.label || n.id)}</b><span style="color:${col(n.status)};font-size:12px">${esc(n.status || 'waiting')}</span><span style="flex:1"></span>`
      + `<span class="m" style="font-size:11px;color:var(--text2)">${n.t0 ? '+' + dur(n.t0 - t0) : ''}${n.ms != null ? ' · took ' + dur(n.ms) : ''}${n.attempts > 1 ? ' · ' + n.attempts + ' tries' : ''}</span>`
      + `<button class="lib-b" data-replay="${esc(n.id)}" ${live ? 'disabled title="Wait until the run ends (or stop it)."' : ''}>Replay from here</button></div>`
      + `<div class="m" style="font-size:10.5px;color:var(--text3);margin-top:2px">${esc(n.id)}${n.grownFrom ? ' · grew from ' + esc(n.grownFrom) : ''}${n.dependsOn && n.dependsOn.length ? ' · after ' + esc(n.dependsOn.join(', ')) : ''}</div>`
      + (n.why ? `<div style="font-size:12px;color:var(--text2);margin-top:4px">why: ${esc(n.why)}</div>` : '')
      + (n.error ? `<div class="pre bad" style="margin-top:6px">${esc(out(n.error))}</div>` : n.output != null && n.output !== '' ? `<div class="pre" style="margin-top:6px">${esc(out(n.output))}</div>` : '')
      + `</div>`).join('')
    + `<div style="position:relative"><span style="position:absolute;left:-30px;top:2px;width:14px;height:14px;border-radius:50%;background:${/done|complete|passed|recovered/.test(r.status || '') ? 'var(--ok)' : 'var(--edge)'}"></span><b style="color:var(--bright)">The end state</b> <span style="color:var(--text2);font-size:12px">${/done|complete|passed|recovered/.test(r.status || '') ? 'met' : live ? 'not met yet' : 'not met: ' + esc(r.status || '')}</span></div></div></div>`;
  w.querySelector('[data-back]').onclick = (e) => { e.preventDefault(); S.timelineOf = null; draw(); };
  w.querySelectorAll('[data-replay]').forEach((b) => b.onclick = () => { const at = ns.findIndex((n) => n.id === b.dataset.replay), redo = ns.slice(at).map((n) => n.id);
    if (!confirm('Replay from "' + (ns[at].label || ns[at].id) + '"? A new run keeps the ' + at + ' node(s) before it and does it and the ' + (redo.length - 1) + ' after it again. This run stays as it is.')) return;
    cos('POST', 'automation/pipeline-runs/' + r.id + '/resume', { by: 'person', redo }, 'Replaying from ' + (ns[at].label || ns[at].id)); });
}
// 2026-11-26 — James: "Okay like a timeline underneath the pipeline. Like a seeking bar with a play and fast forward and rewind. With color coding,
// heat maps, etc. Skip back one, forward one. Like a video. But in real time?" The last run of the open pipeline as a video: a track from its
// start to now (or its end), one lane per node coloured by its state over time, a heat strip of how much happened when, a playhead. Seeking draws
// the canvas as it was at that moment (each node's state from its own events); LIVE follows now in real time. Nothing is changed by seeking.
const PLAY = { speeds: [1, 10, 60, 600], i: 1, timer: null };
const FULL = {};   // run id → { at, run }: the full run (each node's events), read every few seconds while shown
function fullRun(r) { if (!r) return r; const c = FULL[r.id]; if (!c || (Date.now() - c.at > 4000 && !c.loading)) { FULL[r.id] = { ...(c || {}), at: Date.now(), loading: true }; fetch('/api/cos/automation/pipeline-runs/' + encodeURIComponent(r.id), { cache: 'no-store' }).then((x) => x.json()).then((j) => { FULL[r.id] = { at: Date.now(), run: j.run || (j.ok !== false ? j : null) }; S.sig = ''; work(); }).catch(() => { FULL[r.id].loading = false; }); }
  const fr = c && c.run; return fr && fr.tasks ? { ...r, tasks: Object.fromEntries(Object.entries(r.tasks || {}).concat(Object.entries(fr.tasks).filter(([k]) => !(r.tasks || {})[k])).map(([k, v]) => [k, { ...v, ...((fr.tasks || {})[k] || {}), status: v.status || ((fr.tasks || {})[k] || {}).status }])) } : r; }
function evOf(r) { const out = []; for (const [id, t] of Object.entries((r && r.tasks) || {})) for (const e of (t.events || [])) if (e && e.at) out.push({ id, at: e.at, status: e.status, label: t.label || id }); return out.sort((a, b) => a.at - b.at); }
function seekStatus(t, at) { const es = (t && t.events) || []; let s = null; for (const e of es) { if (e.at <= at) s = e.status; else break; } return s; }
function playerHtml() { return '<div id="player" style="position:absolute;left:120px;right:12px;bottom:8px;background:color-mix(in srgb,var(--bg1) 92%,transparent);border:1px solid var(--edge);border-radius:10px;padding:6px 10px;font:11px var(--mono);color:var(--text2)"></div>'; }
function drawPlayer() { const el = $('player'), p = pipe(); if (!el || !p) return; const r = fullRun(last(p.id));
  if (!r || !r.at) { el.innerHTML = 'no run yet: press Run, and this plays it'; return; }
  const live = /running|paused/.test(r.status || ''), a = r.at, b = Math.max(r.end || Date.now(), a + 1000), now = S.seek == null ? (live ? Date.now() : b) : S.seek, x = (t) => Math.max(0, Math.min(100, (t - a) / (b - a) * 100));
  const tasks = Object.entries(r.tasks || {}).map(([id, t]) => ({ id, t, s: (t.events || [])[0] && t.events[0].at })).filter((n) => n.s).sort((m, n) => m.s - n.s);
  const lane = (n) => { const es = n.t.events || []; let h = ''; for (let i = 0; i < es.length; i++) { const s = es[i].at, e = i + 1 < es.length ? es[i + 1].at : (/running|pending|waiting/.test(es[i].status || '') ? (r.end || Date.now()) : s + (b - a) * .004);
      h += `<i title="${esc(n.t.label || n.id)}: ${esc(es[i].status || '')} at ${new Date(s).toLocaleTimeString()}" style="position:absolute;left:${x(s)}%;width:${Math.max(.3, x(e) - x(s))}%;top:0;bottom:0;background:${col(es[i].status)};opacity:.9"></i>`; } return h; };
  const ev = evOf(r), B = 80, heat = new Array(B).fill(0), bad = new Array(B).fill(0); for (const e of ev) { const k = Math.min(B - 1, Math.floor(x(e.at) / 100 * B)); heat[k]++; if (/fail|held|error|interrupt/.test(e.status || '')) bad[k]++; } const hm = Math.max(1, ...heat);
  const btn = (k, label, tip, on) => `<button data-pl="${k}" title="${tip}" style="background:${on ? 'var(--sky)' : 'var(--bg2)'};color:${on ? 'var(--bg1)' : 'var(--text)'};border:1px solid var(--edge);border-radius:6px;padding:2px 7px;cursor:pointer;font:12px var(--mono)">${label}</button>`;
  el.innerHTML = `<div style="display:flex;align-items:center;gap:5px;margin-bottom:5px">${btn('start', '⏮', 'To the start')}${btn('prev', '◂|', 'Back one node event')}${btn('play', PLAY.timer ? '⏸' : '▶', PLAY.timer ? 'Pause' : 'Play')}${btn('next', '|▸', 'Forward one node event')}${btn('speed', PLAY.speeds[PLAY.i] + '×', 'Playback speed')}${btn('live', '● LIVE', 'Follow now, in real time', S.seek == null)}`
    + `<span style="flex:1"></span><span>${new Date(now).toLocaleTimeString()} · +${dur(now - a)} of ${dur(b - a)} · ${esc(r.status)} · ${tasks.length} nodes · ${ev.length} events</span></div>`
    + `<div data-track style="position:relative;cursor:pointer">`
    + `<div style="position:relative;height:${Math.min(48, Math.max(8, tasks.length * 5))}px;display:flex;flex-direction:column;gap:1px">${tasks.map((n) => `<div style="position:relative;flex:1;background:var(--edge);border-radius:1px">${lane(n)}</div>`).join('')}</div>`
    + `<div style="display:flex;height:6px;margin-top:2px;gap:1px">${heat.map((v, k) => `<i title="${bad[k] ? bad[k] + ' trouble · ' : ''}${v} events · click to go there" style="flex:1;background:${bad[k] ? 'var(--coral)' : `color-mix(in srgb,var(--sky) ${Math.round(v / hm * 100)}%,var(--bg2))`}"></i>`).join('')}</div>`
    + `<i style="position:absolute;top:-3px;bottom:-3px;left:${x(now)}%;width:2px;background:var(--bright);box-shadow:0 0 6px var(--bright)"></i></div>`;
  const seekTo = (t) => { S.seek = Math.max(a, Math.min(b, t)); if (S.seek >= b - 500 && live) S.seek = null; S.sig = ''; work(); };
  el.querySelector('[data-track]').onclick = (e) => { const rc = e.currentTarget.getBoundingClientRect(); seekTo(a + (e.clientX - rc.left) / rc.width * (b - a)); };
  el.querySelectorAll('[data-pl]').forEach((k) => k.onclick = () => { const cur = S.seek == null ? now : S.seek;
    if (k.dataset.pl === 'start') return seekTo(a);
    if (k.dataset.pl === 'prev') { const e = [...ev].reverse().find((v) => v.at < cur - 1); return seekTo(e ? e.at : a); }
    if (k.dataset.pl === 'next') { const e = ev.find((v) => v.at > cur + 1); return e ? seekTo(e.at) : (S.seek = null, S.sig = '', work()); }
    if (k.dataset.pl === 'live') { S.seek = null; clearInterval(PLAY.timer); PLAY.timer = null; S.sig = ''; return work(); }
    if (k.dataset.pl === 'speed') { PLAY.i = (PLAY.i + 1) % PLAY.speeds.length; return drawPlayer(); }
    if (k.dataset.pl === 'play') { if (PLAY.timer) { clearInterval(PLAY.timer); PLAY.timer = null; return drawPlayer(); }
      if (S.seek == null || S.seek >= b - 500) S.seek = a;
      PLAY.timer = setInterval(() => { const rr = last(pipe() && pipe().id), end = rr ? Math.max(rr.end || Date.now(), rr.at + 1000) : 0; S.seek = (S.seek || a) + 200 * PLAY.speeds[PLAY.i];
        if (S.seek >= end) { clearInterval(PLAY.timer); PLAY.timer = null; S.seek = rr && /running|paused/.test(rr.status || '') ? null : end; } S.sig = ''; work(); }, 200); return drawPlayer(); } });
}
// the Phases and Components side tabs: everything Nexus holds, searchable, each one a box with + Add (drawn once; the search filters in place)
