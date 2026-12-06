'use strict';
// cos/ui/automation/pages/dock.js — cut from cos/ui/automation/index.html at its seam, 2026-12-04 (PC42). James: "can you decompose the ui into pages?"
function dock() {
  const col2 = $('dock-col'), keep = {}; col2.querySelectorAll('.dk-panel').forEach((x) => keep[x.dataset.p] = x.querySelector('.dk-body').scrollTop);
  // 2026-11-30 — a hidden panel stays off the rail but opens when asked for (lineage from a node's right-click); before, it never drew
  const open = PANELS.filter((x) => S.open.has(x.id)); col2.className = open.length ? 'open' : '';
  col2.innerHTML = open.map((x) => `<section class="dk-panel ${S.folded.has(x.id) ? 'folded' : ''}" data-p="${x.id}"><div class="dk-head"><button class="dk-fold">${S.folded.has(x.id) ? '▸' : '▾'}</button><b>${x.label}</b><span class="dk-grow"></span><span class="dk-n">${x.count ? x.count() : ''}</span><button class="dk-x" title="Close">×</button></div><div class="dk-body">${S.D ? x.render() : '<div class="dk-empty">Reading…</div>'}</div></section>`).join('');
  col2.querySelectorAll('.dk-panel').forEach((el) => { const id = el.dataset.p; el.querySelector('.dk-body').scrollTop = keep[id] || 0;
    const fold = () => { S.folded.has(id) ? S.folded.delete(id) : S.folded.add(id); save(); dock(); };
    el.querySelector('.dk-fold').onclick = fold; el.querySelector('.dk-head').ondblclick = fold; el.querySelector('.dk-x').onclick = () => { S.open.delete(id); save(); dock(); rail(); };
    el.querySelector('.dk-head').oncontextmenu = (e) => { e.preventDefault(); menu([{ label: S.folded.has(id) ? 'Expand' : 'Collapse', icon: 'panel', run: fold }, { label: 'Close', icon: 'stop', run: () => { S.open.delete(id); save(); dock(); rail(); } }, '-', ...fromActions(['dock.all', 'dock.none'])], { x: e.clientX, y: e.clientY }); }; });
  col2.querySelectorAll('[data-call]').forEach((x) => x.onclick = () => { S.job = x.dataset.call; S.pinned = true; if (S.view !== 'canvas' && S.view !== 'console') S.view = 'console'; draw(); });
  col2.onscroll = placeChat; requestAnimationFrame(placeChat);
  col2.querySelectorAll('[data-goto]').forEach((x) => x.onclick = () => choose(x.dataset.goto));
  wireForms(col2, dock);
  col2.querySelectorAll('[data-add]').forEach((b) => b.onclick = () => addStep(b.dataset.add, 'after'));
  const lq = col2.querySelector('.libq'); if (lq) lq.oninput = () => { const q = lq.value.toLowerCase(); col2.querySelectorAll('.libi').forEach((b) => b.style.display = b.textContent.toLowerCase().includes(q) ? '' : 'none'); };
  const tm = $('term'); if (tm) tm.scrollTop = tm.scrollHeight;
  const f = $('cliForm'), inp = $('cliLine');
  if (f) { inp.oninput = () => { S.draft = inp.value; };
    inp.onkeydown = (e) => { if (e.key === 'ArrowUp' && S.hi > 0) { S.hi--; inp.value = S.draft = S.hist[S.hi] || ''; e.preventDefault(); } else if (e.key === 'ArrowDown' && S.hi < S.hist.length) { S.hi++; inp.value = S.draft = S.hist[S.hi] || ''; e.preventDefault(); } };
    f.onsubmit = (e) => { e.preventDefault(); const l = inp.value.trim(); if (!l) return; S.hist.push(l); S.hi = S.hist.length; S.draft = ''; runCli(l); }; }
}
function rail() {
  // 2026-11-30 — James: "remove worthless side tabs that do nothing. theyre not for meta data. they need to have practical valie" · "remove steps side tab"
  // · "all of them are garbage." No side tabs on the rail; the panels still open from the node (click: Inspector; right-click: Open lineage)
  $('dock-rail').innerHTML = PANELS.filter((x) => false && !x.hidden).map((x) => { const n = x.count ? x.count() : ''; return `<button class="dk-tab ${S.open.has(x.id) ? 'on' : ''}" data-r="${x.id}">${x.live && x.live() ? '<span class="dk-dot"></span>' : ''}<span class="dk-l">${x.label}</span>${n !== '' ? `<span class="dk-n ${x.warn ? 'warn' : ''}">${n}</span>` : ''}</button>`; }).join('');
  $('dock-rail').querySelectorAll('[data-r]').forEach((b) => { b.onclick = () => { const k = b.dataset.r; S.open.has(k) ? S.open.delete(k) : (S.open.add(k), S.folded.delete(k)); save(); dock(); rail(); };
    b.oncontextmenu = (e) => { e.preventDefault(); menu(fromActions(['dock.all', 'dock.none']), { x: e.clientX, y: e.clientY }); }; });
  $('dock-col').style.right = $('dock-rail').offsetWidth + 'px';   /* the panels slide out beside the tabs, over the canvas */
}

function draw() { topbar(); side(); work(); dock(); rail(); }
// 2026-12-06 — the step's forms, wired wherever they are drawn: the panel beside the canvas and the step's full screen (right-click › Open).
// James: "i still cant open each step, like i should be able to, so i can also edit the entire step." Before, only the panel's copy wrote to the draft.
function wireForms(col2, again) {
  // the forms: every box writes into the draft as it changes; a choice that changes which fields show redraws
  const val = (el) => el.type === 'checkbox' ? el.checked : el.type === 'number' ? (el.value === '' ? null : Number(el.value)) : el.value;
  col2.querySelectorAll('[data-f]').forEach((el) => { const id = S.sel && S.sel.id, pth = el.dataset.f, redraw = el.tagName === 'SELECT' || el.type === 'checkbox';
    el.addEventListener(redraw ? 'change' : 'input', () => { const v = val(el);
      edit((p) => { const t = p.tasks.find((x) => x.id === id); if (!t) return;
        if (pth === 'label') t.label = v; else if (pth === 'onFail') t.onFail = v; else if (pth === 'retries') t.retries = v || 0;
        else if (pth === 'after') t.depends_on = v ? [v, ...(t.depends_on || []).slice(1).filter((d) => d !== v)] : (t.depends_on || []).slice(1);
        else if (pth === 'cfgjson') { try { t.step.config = JSON.parse(v); } catch (_) {} }
        else if (pth.startsWith('cfg.')) { t.step = t.step || { type: 'log', config: {} }; t.step.config = { ...(t.step.config || {}), [pth.slice(4)]: v }; } });
      if (redraw) again(); }); });
  const ty = col2.querySelector('[data-type]'); if (ty) ty.onchange = () => { const id = S.sel.id, s = stepOf(ty.value); edit((p) => { const t = p.tasks.find((x) => x.id === id); const was = catOf(t.step && t.step.type); if (!was || t.label === was.label) t.label = s.label; t.step = s.step; }); again(); };
  col2.querySelectorAll('[data-g]').forEach((el) => el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', () => { const id = S.sel.id;
    edit((p) => { const t = p.tasks.find((x) => x.id === id); if (!t) return; const k = el.dataset.g === 'kind' ? el.value : gkind(t.gate);
      if (!k) t.gate = null; else { let v = el.dataset.g === 'value' ? el.value : (k === 'notEmpty' ? true : (t.gate && t.gate[gkind(t.gate)] !== true ? t.gate[gkind(t.gate)] : '') || ''); if (k === 'element' && typeof v === 'string') { try { v = JSON.parse(v); } catch (_) {} } t.gate = { [k]: v }; } });
    if (el.tagName === 'SELECT') again(); }));
  const og = col2.querySelector('[data-opengate]'); if (og) og.onclick = () => ACTIONS['gate.editIt'].run();
  col2.querySelectorAll('[data-pf]').forEach((el) => el.oninput = () => edit((p) => { p[el.dataset.pf] = el.value; }));
  col2.querySelectorAll('[data-rows]').forEach((box) => { const which = box.dataset.rows;
    const read = () => { const o = {}; box.querySelectorAll('.vrow').forEach((r) => { const k = r.querySelector('[data-part=k]').value.trim(), raw = r.querySelector('[data-part=v]').value; if (!k) return; let v = raw; if (/^\s*([\[{]|true$|false$|null$|-?\d+(\.\d+)?$)/.test(raw)) { try { v = JSON.parse(raw); } catch (_) {} } o[k] = v; }); return o; };
    box.querySelectorAll('input').forEach((i) => i.oninput = () => edit((p) => { p[which] = read(); }));
    box.querySelectorAll('[data-rowdel]').forEach((b) => b.onclick = () => { b.closest('.vrow').remove(); edit((p) => { p[which] = read(); }); again(); });
    box.querySelector('[data-rowadd]').onclick = () => { const o = read(); let n = 1; while (o['name' + n] !== undefined) n++; edit((p) => { p[which] = { ...o, ['name' + n]: '' }; }); again(); const ins = col2.querySelectorAll(`[data-rows=${which}] [data-part=k]`); if (ins.length) { ins[ins.length - 1].focus(); ins[ins.length - 1].select(); } }; });
}
