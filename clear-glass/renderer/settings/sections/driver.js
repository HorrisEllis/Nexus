'use strict';
/**
 * renderer/settings/sections/driver.js — ClearDriver  (styles: driver.css)
 *
 * §0.60.218 SP4 — James, 2026-10-23: "Cleardriver, agentmesh and guardian setting." ClearDriver had no settings: its navigate and wait
 * timeouts were constants (30 s, 10 s) and every site could be driven. These are the global values (options driver.*); a site's own value
 * in Site settings wins over them, and each one is read where the driver decides (src/driver/index.js, through the site resolver). The
 * bounds come from the same key table that validates a site's value (src/site-settings/keys.js), so the two never disagree.
 */
(function () {
  const { cg, h, call, toast, field, pane, row, toggle, section, goto, btn, select } = window.CGS;
  const setOpt = (patch, msg) => call(() => cg.options.set(patch), 'save').then(() => msg && toast(msg));

  function msInput(cur, k, save) {
    const i = h('input', { type: 'number', value: String(cur), min: String(k.min), max: String(k.max), step: '500' });
    i.addEventListener('change', () => {
      const n = Number(i.value);
      if (!Number.isInteger(n) || n < k.min || n > k.max) { toast(`${k.does}: between ${k.min} and ${k.max} ms (got ${i.value})`, 'bad'); i.value = String(cur); return; }
      cur = n; save(n).catch(e => toast(e.message, 'bad'));
    });
    return i;
  }

  // 2026-10-30 UG5 — James: "it needs to be universal for all dom elements ... a way to create them per page using the element picker, per site
  // settings, macros and automation features." · "gates are for the pipelines for macro atuomation": his gates, made with the picker, used as blocks.
  const lineOf = (g) => { const w = Object.entries(g).filter(([k]) => !['id', 'label', 'page', 'selector', 'xpath'].includes(k)).map(([k, v]) => v === '{{value}}' ? 'holds what was typed' : `${k} ${JSON.stringify(v)}`); return w.join(', '); };
  async function gatesPane() {
    const sg = await cg.shortcuts.gateList().then(r => (r && r.siteGates) || {}).catch(() => ({}));
    const rows = [];
    for (const [origin, list] of Object.entries(sg)) for (const g of list) {
      rows.push(row(`${g.label || g.id} · ${lineOf(g)}`, `${origin}${g.page ? ` · only ${g.page}` : ''} · ${g.selector || g.xpath || ''}`,
        btn('Remove', async () => { const r = await call(() => cg.shortcuts.gateRemove(origin, g.id), 'remove gate'); if (r && !r.error) { toast(`gate ${g.id} removed`); goto('driver'); } }, 'sm ghost')));
    }
    const check = btn('Check gates on this page', async () => { const r = await call(() => cg.shortcuts.gateCheck({}), 'check gates'); if (r) toast(r.error ? r.error : `${r.open ? 'open' : 'closed'} · ${r.checks} gate(s) · ${r.saw}`, r.open ? undefined : 'bad'); }, 'sm');
    return pane({ title: 'Gates on sites', sub: 'A gate is a block your pipelines, workflows and macros wait on: a condition on an element of a page. Make one: pick an element on a page and press “Gate this element”. Use it by its id in a pipeline task’s gate, a workflow’s “Wait at a gate”, or a macro step’s gate (use). Each site’s gate timing is in Site settings › Gates.', flush: true,
      body: [...(rows.length ? rows : [row('No gates of yours yet', 'Pick an element on a page, then Gate this element.', null)]), row('Check', 'Run every gate of yours on the page open now', check)] });
  }

  // 0.60.858 BM2's run — James, 2026-12-10: "Clear driver." · 2026-12-06: "like we only load a bookmark by url and the system knows what to do
  // with the request." · "yes. simple. elegant. per account." A job to one of his bookmarks: written as name = value lines, run here as his
  // own act; the page opens, each name goes to the element picked for it, and it stops before submit. Each gap has its Pick. A site runs
  // only once he switches it on here, after reading its terms.
  // ClearDriver answers { ok:false, why } and the why is the point, so its calls are not unwrapped by call() (which keeps only "failed")
  const ask = (fn) => Promise.resolve().then(fn).catch(e => ({ ok: false, why: e.message }));
  async function jobsPane() {
    const r = await ask(() => cg.cleardriver.sites());
    const bms = (r && r.ok && r.bookmarks) || [];
    const siteRows = bms.map(b => row(b.title || b.url, `${b.url}${b.accountId ? ' · opens in its account\u2019s window' : ''}${b.allowedFrom === 'global' ? ' · on from every site' : ''}`,
      toggle(!!b.allowed, async (on) => { const x = await ask(() => cg.cleardriver.allow({ url: b.url, on })); if (x && x.ok) toast(on ? `ClearDriver may fill ${b.title || b.url}` : `ClearDriver is off for ${b.title || b.url}`); else if (x) toast(x.why || x.error, 'bad'); }, 'On for ClearDriver')));
    const pickBm = select([{ value: '', label: 'Choose a bookmark' }, ...bms.map(b => ({ value: b.id, label: `${b.allowed ? '' : '(off) '}${b.title || b.url}` }))], '', { 'aria-label': 'Bookmark', class: 'cd-bookmark' });
    const text = h('textarea', { rows: '5', class: 'cd-values', placeholder: 'One per line, name = value\ntitle = WordPress sites for wineries\nprice = 150', 'aria-label': 'The job: name = value lines' });
    const out = h('div', { class: 'cd-result', 'aria-live': 'polite' });
    const say = (x) => {
      out.replaceChildren();
      if (!x) return;
      if (x.ok === false) { out.append(h('div', { class: 'cd-bad', text: x.why || x.error || 'it did not run' })); return; }
      out.append(h('div', { class: 'cd-ok', text: `Filled ${(x.filled || []).map(f => f.key).join(', ') || 'nothing'} on ${x.url}. ${x.held}.` }));
      for (const f of x.failed || []) out.append(h('div', { class: 'cd-bad', text: `${f.key}: ${f.error}` }));
      for (const m of x.missing || []) out.append(h('div', { class: 'cd-note', text: `${m.key}: picked on this site, but not on this page` }));
      for (const g of x.gaps || []) out.append(row(`${g}: never picked on this site`, 'Pick the field on the page, and it is kept for every job after this one',
        btn('Pick', async () => { const p = await ask(() => cg.cleardriver.pick({ name: g, agentId: x.agentId })); if (p && p.ok) toast(`"${g}" is learned here: run the job again`); else if (p && !p.cancelled) toast(p.why || p.error, 'bad'); }, 'sm')));
    };
    const run = btn('Run', async () => {
      if (!pickBm.value) return toast('Choose a bookmark first', 'bad');
      say(await ask(() => cg.cleardriver.run({ bookmark: pickBm.value, text: text.value })));
    }, 'primary');
    return pane({ title: 'Jobs to bookmarks', sub: 'A job opens its bookmark (in its account\u2019s window when it has one), fills each name into the field picked for it, then holds or submits as set above. The switch here is this site\u2019s own.',
      body: [
        ...(r && r.ok === false ? [row('ClearDriver did not answer', r.why || '', null)]
          : siteRows.length ? siteRows : [row('No bookmarks yet', 'Bookmark a page with the ☆ in the address bar first.', null)]),
        h('div', { class: 'grid' }, field('Bookmark', pickBm), field('The job', text, 'name = value, one per line'), field('', run)),
        out,
      ] });
  }

  // 0.60.859 — James, 2026-12-10: "Can you add options for all of that. Like turning it global or per site. This is an autonous system. I'm not a
  // baby sitter". The values for every site (options cleardriver.*); a site's own value, set in Settings › Sites › ClearDriver jobs, wins.
  function everySitePane(o, k) {
    const c = { allowed: false, submit: 'hold', humanCheck: 'stop', waitMs: 120000, gaps: 'report', ...(o.cleardriver || {}) };
    const save = (patch, msg) => setOpt({ cleardriver: patch }, msg);
    const choose = (name, opts, labels) => {
      const sel = select(opts.map(v => ({ value: v, label: labels[v] || v })), c[name], { 'aria-label': name, 'data-opt': `cleardriver.${name}` });
      sel.addEventListener('change', () => save({ [name]: sel.value }, `${labels[sel.value] || sel.value}, on every site without its own choice`).catch(e => toast(e.message, 'bad')));
      return sel;
    };
    const on = toggle(c.allowed === true, (v) => save({ allowed: v }, v ? 'ClearDriver fills jobs on every site (a site can still say no)' : 'ClearDriver fills jobs only on sites switched on'), 'Every site');
    on.dataset.opt = 'cleardriver.allowed';
    const wk = (k.keys || []).find(x => x.key === 'cleardriver.waitMs') || { min: 5000, max: 600000, does: 'wait' };
    const wait = msInput(c.waitMs, wk, (n) => save({ waitMs: n }, `Waits up to ${n / 1000} s for a human check`));
    wait.dataset.opt = 'cleardriver.waitMs';
    return pane({ title: 'Jobs on every site', sub: 'What ClearDriver does on its own, everywhere. A site\u2019s own choice (Settings › Sites › ClearDriver jobs) wins.', flush: true,
      body: [
        row('Fill jobs on every site', 'Off: only on sites you switch on below or in Site settings.', on),
        row('After filling', 'Submit by itself only when every value went in, none failed, none missing, none left to pick.',
          choose('submit', ['hold', 'auto'], { hold: 'Hold for me', auto: 'Submit by itself' })),
        row('A captcha or human check', 'Wait gives it time to clear (you, or ErosmancerOS) before filling.',
          choose('humanCheck', ['stop', 'wait', 'ignore'], { stop: 'Stop', wait: 'Wait for it to clear', ignore: 'Fill anyway' })),
        row('Wait for it, up to (ms)', 'Only when the human check is set to wait.', wait),
        row('A name never picked on the site', 'Pick opens the element picker for it during the run; it is kept for every job after.',
          choose('gaps', ['report', 'pick'], { report: 'Report it', pick: 'Open the picker' })),
      ] });
  }

  section({
    id: 'driver', group: 'Agents', icon: '⦿', label: 'ClearDriver',
    related: ['sites'], keywords: 'cleardriver driver automation agents drive navigate wait timeout sites allowed',
    blurb: 'How agents drive pages through ClearDriver. A site’s own choice in Site settings wins over these.',
    async render() {
      const [o, k] = await Promise.all([call(() => cg.options.get(), 'options'), call(() => cg.siteProfile.keys(), 'keys')]);
      const d = { navTimeoutMs: 30000, waitTimeoutMs: 10000, agentsMayDrive: true, ...(o.driver || {}) };
      const key = (name) => (k.keys || []).find(x => x.key === `driver.${name}`) || { min: 500, max: 300000, does: name };
      const nav = msInput(d.navTimeoutMs, key('navTimeoutMs'), (n) => setOpt({ driver: { navTimeoutMs: n } }, `Navigate timeout: ${n / 1000} s`));
      const wait = msInput(d.waitTimeoutMs, key('waitTimeoutMs'), (n) => setOpt({ driver: { waitTimeoutMs: n } }, `Wait timeout: ${n / 1000} s`));
      nav.dataset.opt = 'driver.navTimeoutMs'; wait.dataset.opt = 'driver.waitTimeoutMs';
      const drive = toggle(d.agentsMayDrive !== false, (on) => setOpt({ driver: { agentsMayDrive: on } }, on ? 'Agents may drive sites' : 'Agents may drive no site unless it allows them'), 'Agents may drive sites');
      drive.dataset.opt = 'driver.agentsMayDrive';
      return [
        pane({ title: 'Agents', flush: true, body: [
          row('Agents may drive sites', 'Off: an agent is refused every site, except one you allow in Site settings. Your own macros, scripts and rewind are never refused.', drive),
        ] }),
        pane({ title: 'Timeouts', sub: 'Defaults were 30 s and 10 s.', body: h('div', { class: 'grid' },
          field('Navigate (ms)', nav, 'How long a page may take to load'),
          field('Wait for an element (ms)', wait, 'How long a wait for a selector may take')) }),
        everySitePane(o, k),
        await jobsPane(),
        await gatesPane(),
      ];
    },
  });
})();
