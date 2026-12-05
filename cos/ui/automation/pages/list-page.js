'use strict';
// cos/ui/automation/pages/list-page.js — cut from cos/ui/automation/index.html at its seam, 2026-12-04 (PC42). James: "can you decompose the ui into pages?"
function listView(w) {
  const ph = S.view === 'phases', data = ph ? S.phases : S.comps;
  if (!data) { w.innerHTML = '<div class="empty" style="margin:auto">Reading…</div>'; (ph ? loadPhases : loadComps)(); return; }
  const stc = (s) => /PARTLY|IN PROGRESS/i.test(s) ? 'var(--amber)' : /DONE|BUILT|CLOSED|DECIDED/i.test(s) ? 'var(--ok)' : /OPEN/i.test(s) ? 'var(--sky)' : 'var(--text2)';
  const body = ph ? data.map((x, i) => `<tr><td><b class="nm">${esc(x.id)}</b><div class="sub">${esc(x.does)}</div></td><td class="m">${esc(x.map.replace(/^docs\//, '').replace(/-phasemap\.spec$/, ''))}</td><td><span class="pill" style="color:${stc(x.status)}"><span class="sd" style="background:${stc(x.status)}"></span>${esc(x.status || '—')}</span></td><td><button class="addbtn" data-addi="${i}">+ Add</button></td></tr>`).join('')
    : data.map((x, i) => `<tr><td><b class="nm">${esc(x.name)}</b><div class="sub">${esc(x.about)}</div></td><td class="m">${esc(x.system)}</td><td class="m">${esc(((x.method || '') + ' ' + (x.path || '')).trim() || '—')}</td><td><button class="addbtn" data-addi="${i}">+ Add</button></td></tr>`).join('');
  w.innerHTML = `<div class="page"><div class="lh"><h2>${ph ? 'Phases' : 'Components'} <span class="ct">${data.length}</span></h2><input class="lq" placeholder="${ph ? 'Find a phase: its name, map, status or what it does' : 'Find a component: its name, system or route'}" spellcheck="false"></div>
    <div class="lead">${ph ? 'Every phase in the maps. <b>+ Add</b> puts it on the canvas as a box that builds it.' : 'Every component in each system’s own registry. <b>+ Add</b> puts it on the canvas as a box that calls it.'}</div>
    <table class="t"><thead><tr>${ph ? '<th>Phase</th><th>Map</th><th>Status</th><th></th>' : '<th>Component</th><th>System</th><th>Route</th><th></th>'}</tr></thead><tbody>${body}</tbody></table></div>`;
  const q = w.querySelector('.lq'); q.oninput = () => { const s = q.value.toLowerCase(); w.querySelectorAll('tbody tr').forEach((tr) => tr.style.display = tr.textContent.toLowerCase().includes(s) ? '' : 'none'); };
  w.querySelectorAll('[data-addi]').forEach((b) => b.onclick = () => { const x = data[+b.dataset.addi]; if (!pipe()) return toast('Choose a pipeline first', 'warn'); setView('canvas'); ph ? addPhase(x) : addComp(x); });
}
function bindSplit() { const sp = $('split'); if (!sp) return; sp.ondblclick = () => ACTIONS['view.max'].run(); sp.onmousedown = (e) => { e.preventDefault(); const r = $('work').getBoundingClientRect();
  const mv = (ev) => { S.split = Math.min(.85, Math.max(.2, (ev.clientY - r.top) / r.height)); document.querySelector('.canvas-wrap').style.flexBasis = S.split * 100 + '%'; const c = $('console'); if (c) c.style.flexBasis = (1 - S.split) * 100 + '%'; };
  const up = () => { removeEventListener('mousemove', mv); removeEventListener('mouseup', up); store.set('split', S.split); fit(); }; addEventListener('mousemove', mv); addEventListener('mouseup', up); }; }

