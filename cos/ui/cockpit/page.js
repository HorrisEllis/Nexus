/**
 * cos/ui/cockpit/page.js — one system's cockpit (MOD-MG-UI-COCKPIT, MG29). MG release 0.60.337.
 * James, 2026-10-30: "full control panel/cockpit for each system." · 2026-10-31: "okay. lets build cos ui. floating, above the event bus."
 * The hero says the system's state and holds its acts (each confirmed, by = person); each tab is a section folder (section.html, .css, .js)
 * in its own shadow root (MG_D7/MG_D12), mounted the first time it is opened. Writes go only through COS's routes or the door.
 */
(async function () {
  'use strict';
  const { h, icon, esc } = COS; const $ = (id) => document.getElementById(id);
  const name = COS.param('system'); let tab = COS.param('tab') || 'overview';
  const TABS = [['overview', 'Overview', 'grid'], ['logs', 'Logs', 'terminal'], ['events', 'Events', 'pulse'], ['api', 'API', 'api'], ['data', 'Data', 'db'], ['files', 'Files', 'folder'], ['tests', 'Tests', 'flask'], ['resources', 'Resources', 'pulse'], ['config', 'Configuration', 'gear'], ['disk', 'Disk', 'db'], ['snapshot', 'Snapshot', 'camera']];   // Resources: CP6a, 0.60.356 · Configuration: SC5, 0.60.380 · Disk: DK3, 0.60.382
  const S = { sys: null, mounted: new Map(), subs: { state: new Set(), ledger: new Set() } };
  try { await COS.page('cockpit'); } catch (e) { return e.down ? COS.down($('sections'), e.message) : COS.say($('sections'), { glyph: 'x', title: 'This page could not start', text: esc(e.message) }); }

  // 2026-12-05 (his: "inference i cant even manage. i cant use copilot at all" · "fix inference first so i can manage it"): a system made of
  // several processes (inference: Co-pilot, the model bridge, each model's engine) has no process of its own name, so asking COS for it found
  // nothing and the page had no acts. Its cockpit is now its processes, each with its own Start / Stop / Restart and its own cockpit.
  async function load() {
    let all = []; try { all = (await COS.call('GET', '/api/cos/systems')).systems || []; } catch (_) { /* the one-system read below says why */ }
    const ms = all.filter(x => x.system === name && x.name !== name);
    if (ms.length && !all.some(x => x.name === name)) { S.group = ms; group(); return; }
    S.group = null; $('tabs').hidden = false;
    try { S.sys = (await COS.call('GET', `/api/cos/systems/${encodeURIComponent(name)}`)).system; hero(); } catch (e) { e.down ? COS.down($('sections'), e.message) : COS.say($('sections'), { glyph: 'layers', title: `No system "${esc(name)}"`, text: esc(e.message) }); } }
  const ACT = { start: ['Start', false], stop: ['Stop', true], restart: ['Restart', false], 'reset-circuit': ['Reset the circuit', false] };
  async function act(op) {
    const [t, danger] = ACT[op];
    if (!await COS.confirm({ title: `${t} ${name}?`, body: `Through COS's supervisor, now. Written to the ledger as your act.`, act: t, danger })) return;
    try { const r = await COS.call('POST', `/api/cos/systems/${encodeURIComponent(name)}/${op}`, { by: 'person' }); COS.notice('ok', `${t}: ${name} — ${r.system.said || COS.stateLabel(r.system.state)}`); load(); }
    catch (e) { if (!e.refused) COS.notice('err', `${t} was refused: ${e.message}`); }
  }
  async function release() {
    const s = S.sys;
    if (!await COS.confirm({ title: `Release ${s.system || name}?`, body: `COS stops holding it. Its folder, ${esc(s.importedFrom)}, and every file in it are left as they are; Add system brings it back.`, act: 'Release', danger: false })) return;
    try { await COS.call('POST', `/api/cos/systems/${encodeURIComponent(s.system || name)}/release`, { by: 'person' }); COS.notice('ok', `Released: ${s.system || name}`); COS.navigate('#/overview'); }
    catch (e) { if (!e.refused) COS.notice('err', `Release was refused: ${e.message}`); }
  }
  async function gact(op, who) {
    const t = ACT[op][0], names = who ? [who] : S.group.filter(x => (op === 'start') === !x.pid).map(x => x.name);
    if (!names.length) return COS.notice('ok', `Nothing to ${t.toLowerCase()}: ${op === 'start' ? 'every process is running' : 'none is running'}`);
    if (!await COS.confirm({ title: `${t} ${who || 'all of ' + name}?`, body: `${names.join(', ')} — through COS's supervisor, now. Written to the ledger as your act.`, act: t, danger: op === 'stop' })) return;
    for (const n of names) {
      try { const r = await COS.call('POST', `/api/cos/systems/${encodeURIComponent(n)}/${op}`, { by: 'person' }); COS.notice('ok', `${t}: ${n} — ${r.system.said || COS.stateLabel(r.system.state)}`); }
      catch (e) { if (!e.refused) COS.notice('err', `${t} ${n} was refused: ${e.message}`); }
    }
    load();
  }
  function group() {
    const ms = S.group, up = ms.filter(x => x.state === 'up').length; document.title = `${name} · COS`;
    $('hero').dataset.s = up === ms.length ? 'up' : up ? 'degraded' : 'stopped';
    $('hero').replaceChildren(
      h('div', {}, h('span', { class: 'eyebrow' }, 'system · its processes'),
        h('div', { class: 'name', style: 'margin-top:12px' }, h('span', { class: 'dot', 'data-s': $('hero').dataset.s }), h('h1', {}, name)),
        h('div', { class: 'sub' }, h('span', { html: `<b>${up}</b> of <b>${ms.length}</b> up` }))),
      h('div', { class: 'acts' },
        h('button', { class: 'btn primary', onclick: () => gact('start'), html: `${icon('play')}<span>Start all</span>` }),
        h('button', { class: 'btn danger', onclick: () => gact('stop'), html: `${icon('stop')}<span>Stop all</span>` })));
    $('tabs').replaceChildren(); $('tabs').hidden = true;
    const row = (x) => h('div', { class: 'grow', 'data-proc': x.name },
      h('div', { class: 'gname' }, h('span', { class: 'dot', 'data-s': x.state }), h('a', { href: `#/c/${encodeURIComponent(x.name)}` }, x.name),
        x.onDemand ? h('span', { class: 'tag' }, 'on demand') : null, x.critical ? h('span', { class: 'tag ac' }, 'critical') : null),
      h('div', { class: 'gsub' }, h('span', {}, COS.stateLabel(x.state)), x.port ? h('span', {}, `:${x.port}`) : null, x.pid ? h('span', {}, `pid ${x.pid}`) : null,
        x.pid && x.startedAt ? h('span', {}, `up ${COS.dur(Date.now() - x.startedAt)}`) : null, x.said ? h('span', { class: 'gsaid' }, x.said) : null),
      h('div', { class: 'gacts' },
        x.pid ? h('button', { class: 'btn sm danger', onclick: () => gact('stop', x.name), html: `${icon('stop')}<span>Stop</span>` })
          : x.circuit && x.circuit.open ? h('button', { class: 'btn sm', onclick: () => gact('reset-circuit', x.name), html: `${icon('reset')}<span>Reset circuit</span>` })
          : h('button', { class: 'btn sm primary', onclick: () => gact('start', x.name), html: `${icon('play')}<span>Start</span>` }),
        x.pid ? h('button', { class: 'btn sm', onclick: () => gact('restart', x.name), html: `${icon('restart')}<span>Restart</span>` }) : null,
        h('button', { class: 'btn sm quiet', onclick: () => COS.navigate(`#/c/${encodeURIComponent(x.name)}`), html: `<span>Open</span>${icon('arrow')}` })));
    $('sections').replaceChildren(h('div', { class: 'glist panel on' }, ...ms.map(row)), ...ownPages());
  }
  // 2026-12-05 (his: "okay and the model server setting in the cos ui settings need to migrage to inference", PC18d): a page the manager's
  // contract says a system owns ("system": <name>) is shown on that system's own page, each in its frame as Settings shows its tabs
  const framed = new Map();
  function ownPages() {
    return (COS.contract.pages || []).filter(p => p.built && p.system === name).map(p => {
      if (framed.has(p.id)) return framed.get(p.id);
      const f = h('iframe', { class: 'ownpage', src: `../${p.path}index.html`, title: p.tabTitle || p.title, 'data-page': p.id });
      f.addEventListener('load', () => {
        f.contentWindow.postMessage({ type: 'cos.theme', theme: document.documentElement.dataset.theme }, location.origin);
        try { const d = f.contentDocument, fit = () => { f.style.height = `${Math.max(520, d.documentElement.scrollHeight)}px`; }; new ResizeObserver(fit).observe(d.body); fit(); } catch (_) {}
      });
      // no heading of its own: the page is the system's, under the system's name (James, 2026-12-05: "'Model server' doesn't exist. its only inference")
      const box = h('div', { class: 'ownpages panel on' }, f);
      framed.set(p.id, box); return box;
    });
  }
  function hero() {
    const s = S.sys; if (!s) return; document.title = `${s.name} · COS`;
    $('hero').dataset.s = s.state;
    $('hero').replaceChildren(
      h('div', {}, h('span', { class: 'eyebrow' }, s.system && s.system !== s.name ? `system · ${s.system}` : 'system'),
        h('div', { class: 'name', style: 'margin-top:12px' }, h('span', { class: 'dot', 'data-s': s.state }), h('h1', {}, s.name)),
        h('div', { class: 'sub' }, h('span', { html: `state <b>${esc(COS.stateLabel(s.state))}</b>` }), s.port ? h('span', { html: `port <b>:${s.port}</b>` }) : null,
          s.pid ? h('span', { html: `pid <b>${s.pid}</b>` }) : null, s.pid && s.startedAt ? h('span', { html: `up <b>${COS.dur(Date.now() - s.startedAt)}</b>` }) : null,
          h('span', { html: `restarts <b>${s.restarts.count}</b>` }), s.critical ? h('span', { class: 'tag ac' }, 'critical') : null, s.onDemand ? h('span', { class: 'tag' }, 'on demand') : null)),
      h('div', { class: 'acts' },
        s.pid ? h('button', { class: 'btn danger', onclick: () => act('stop'), html: `${icon('stop')}<span>Stop</span>` })
          : s.circuit.open ? h('button', { class: 'btn', onclick: () => act('reset-circuit'), html: `${icon('reset')}<span>Reset circuit</span>` })
          : h('button', { class: 'btn primary', onclick: () => act('start'), html: `${icon('play')}<span>Start</span>` }),
        s.pid ? h('button', { class: 'btn', onclick: () => act('restart'), html: `${icon('restart')}<span>Restart</span>` }) : null,
        // 2026-12-04 (his: "importing projects. pull and pushing them into a compartment"): an imported project is released out of COS; its files stay
        s.importedFrom && !s.pid ? h('button', { class: 'btn', onclick: release, title: s.importedFrom, html: `${icon('x')}<span>Release</span>` }) : null));
    for (const fn of S.subs.state) fn(s);
  }
  function tabs() {
    $('tabs').replaceChildren(...TABS.map(([id, t, ic]) => h('button', { role: 'tab', 'aria-selected': String(id === tab), onclick: () => { COS.navigate(`#/c/${encodeURIComponent(name)}/${id}`); show(id); }, html: `${icon(ic)}<span>${t}</span>` })));
  }
  async function show(id) {
    tab = TABS.some(t => t[0] === id) ? id : 'overview'; tabs();
    for (const [k, m] of S.mounted) m.el.classList.toggle('on', k === tab);
    if (S.mounted.has(tab)) { const m = S.mounted.get(tab); m.api.refresh && m.api.refresh(); return; }
    const el = h('div', { class: 'on' }); $('sections').append(el); for (const [, m] of S.mounted) m.el.classList.remove('on');
    const entry = { el, api: {} }; S.mounted.set(tab, entry);
    // SC18 (0.60.545): Data is the same browser as Files, opened on the system's data folders (his "data per system needs to be the data folders")
    try { entry.api = await COS.mount(el, `sections/${tab === 'data' ? 'files' : tab}`, { name, ...(tab === 'data' ? { treeIn: 'data' } : {}), get sys() { return S.sys; }, onState: (fn) => S.subs.state.add(fn), onLedger: (fn) => S.subs.ledger.add(fn), reload: load }); }
    catch (e) { COS.say(el, { glyph: 'x', title: `The ${tab} tab could not load`, text: esc(e.message) }); }
  }
  COS.on('cos.system.state', (d) => { if (d.name === name || (S.group && S.group.some(x => x.name === d.name))) load(); });
  COS.on('cos.ledger', ({ entry }) => { if (entry.system === name) { for (const fn of S.subs.ledger) fn(entry); } });
  COS.on('cos.ui.tab', ({ tab: t }) => { if (t !== tab) show(t); });
  await load(); if (!S.group) show(tab);
})();
