'use strict';
/**
 * renderer/library/sections/bookmarks.js — Library → Bookmarks  (styles: bookmarks.css)
 * Ported 0.39.241 from ui/library/library-app.js (TABS.bookmarks, 2026-09-19/21):
 * same data (GET/DELETE /cli/bookmarks), now on the Settings runtime. Opening a
 * bookmark navigates the agent window it was saved from (cg.navigate), instead of
 * the old page's target=_blank — which in an Electron window meant a bare,
 * chromeless popup with none of Clear Glass around it.
 */
(function () {
  const { cg, h, busy, pane, row, btn, empty, fail, toast, select, section } = window.CGS;
  const { api, host, matches } = window.CGL;

  // §0.39.265 — a bookmark with an account opens in that account's window
  // (acct-<accountId>); one with saved page state is restored by rewind.
  // 2026-12-05 — James: "can you wire these into the actual source of truth for accounts not only providers." The source of truth is
  // the profiles (AC10, his "the profiles are the source of truth"): each holds one account per login per site (AC11), read with
  // profiles:logins. Those are listed first, for the bookmark's own site, then every other site's; provider accounts stay below.
  let _siteAccts = new Map();   // site account id -> { profile, isDefault, name, sites, label }
  async function loadSiteAccounts() {
    const out = new Map();
    const l = await cg.profiles.list().catch(() => null);
    if (!l || !l.ok) return out;
    for (const p of l.profiles || []) {
      const r = await cg.profiles.logins(p.id).catch(() => null);
      for (const a of (r && r.ok && r.accounts) || []) {
        const who = (a.passwords || []).map(w => w.username).filter(Boolean)[0];
        out.set(a.id, { profile: p.id, profileName: p.name, isDefault: p.id === l.defaultId, name: a.name, sites: a.sites || [], signedIn: !!a.signedIn,
          label: `${a.name}${who ? ` · ${who}` : ''}${a.signedIn ? '' : ' (signed out)'} · ${p.name}` });
      }
    }
    return out;
  }
  const _onSite = (a, url) => { const hn = host(url) || ''; return a.sites.some(s => hn === s || hn.endsWith(`.${s}`)); };

  async function openIn(b) {
    try {
      const sa = b.accountId && _siteAccts.get(b.accountId);
      if (sa) {
        // the default profile is the default window's jar; a window inside another profile's jar is AC10 slice c's, not built for windows
        if (!sa.isDefault) toast(`${sa.profileName} is not the default profile: opening inside it is not built yet, so this opens in the default window`);
        await cg.navigate('default', b.url);
        toast(`Opened with ${sa.name} (${sa.profileName})`);
        return runBound(b);
      }
      if (b.accountId) {
        const target = `acct-${b.accountId}`;
        await cg.window.open({ agentId: target, url: b.url });
        if (b.snapshotId && b.agentId === target) await cg.bookmarks.openWithState({ id: b.id, agentId: target });
        return toast('Opened in the account\u2019s window');
      }
      if (b.snapshotId) {
        const r = await cg.bookmarks.openWithState({ id: b.id, agentId: b.agentId || 'default' });
        if (r && r.restored) return toast(`Restored in ${b.agentId || 'default'}`);
      }
      await cg.navigate(b.agentId || 'default', b.url);
      toast(`Opened in ${b.agentId || 'default'}`);
      await runBound(b);
    } catch (e) { fail(e); }
  }
  // BM1 (0.60.403) — James: "bookmarks with ability to bind macros." A bound bookmark runs its macro in its window once it opens (macros:run,
  // his act, with its toast); a macro that is gone or fails is said.
  async function runBound(b) {
    if (!b.macro) return;
    const r = await cg.macros.run(b.macro, { agentId: b.agentId || 'default', onOpen: true }).catch(e => ({ error: e.message }));
    if (r && r.waits) { toast(r.waits); return; }   // 0.60.862 AC18 a2 — a macro that needs his words waits for them
    if (!r || r.error || r.ok === false) toast(`Macro ${b.macro} did not run: ${(r && (r.error || r.reason)) || 'no answer'}`);
    else toast(`Ran ${b.macro}`);
  }

  section({
    id: 'bookmarks', group: 'Library', icon: '☆', label: 'Bookmarks',
    blurb: 'Pages saved with the ☆ in the address bar, from every agent window. Tag your job boards "jobs" and Copilot searches them.',
    async render({ rerender, query }) {
      const [r, accounts, ml, sites] = await Promise.all([api('/cli/bookmarks'), cg.accounts.list().catch(() => []), cg.macros.list().catch(() => ({ macros: [] })), loadSiteAccounts().catch(() => new Map())]);
      _siteAccts = sites;
      const macroOpts = [{ value: '', label: 'No macro on open' }, ...(((ml && ml.macros) || []).map(m => ({ value: m.name, label: `⚡ ${m.name}` })))];
      const macroSelect = (b) => {   // BM1 — "Macro on open"
        const sel = select(macroOpts, b.macro || '', { 'aria-label': 'Macro on open', class: 'bm-macro' });
        sel.addEventListener('change', () => busy(null, async () => { const x = await cg.bookmarks.bindMacro({ id: b.id, macro: sel.value || null }); if (x && x.error) { sel.value = b.macro || ''; return toast(x.error); } b.macro = sel.value || null; toast(sel.value ? `Opening it runs ${sel.value}` : 'No macro on open'); }));
        return sel;
      };
      const all = r.bookmarks || [];
      const providerOpts = (accounts || []).map(a => ({ value: a.id, label: `Provider: ${a.label}` }));
      const acctOptsFor = (b) => {
        const all = [...sites.entries()].map(([id, a]) => ({ id, a }));
        const here = all.filter(x => _onSite(x.a, b.url)), rest = all.filter(x => !_onSite(x.a, b.url));
        return [{ value: '', label: 'No account' },
          ...here.map(x => ({ value: x.id, label: x.a.label })),
          ...rest.map(x => ({ value: x.id, label: `${x.a.label} (another site)` })),
          ...providerOpts];
      };
      const acctSelect = (b) => {
        const sel = select(acctOptsFor(b), b.accountId || '', { 'aria-label': 'Account', class: 'bm-acct' });
        sel.addEventListener('change', () => busy(null, async () => { await cg.bookmarks.linkState({ id: b.id, accountId: sel.value || null }); b.accountId = sel.value || null; toast(sel.value ? 'Account attached' : 'Account removed'); }));
        return sel;
      };
      // JA9 (0.60.857) — James, 2026-12-07: "like bookmarks. urls in clearglass. wyas to make it easy." Tags, comma between; saved when the
      // box loses focus or on Enter (the change event). Tag a job board "jobs" and Copilot's job finder searches it (Settings › Applications).
      const tagsBox = (b) => {
        const i = h('input', { type: 'text', class: 'bm-tags', placeholder: 'Tags, e.g. jobs', 'aria-label': 'Tags', value: (b.tags || []).join(', ') });
        i.addEventListener('keydown', (e) => { if (e.key === 'Enter') i.blur(); });
        i.addEventListener('change', () => busy(null, async () => {
          const x = await cg.bookmarks.setTags({ id: b.id, tags: i.value.split(',') });
          if (!x || x.error) { i.value = (b.tags || []).join(', '); return toast((x && x.error) || 'Tags not saved'); }
          b.tags = x.tags; i.value = x.tags.join(', ');
          toast(x.tags.length ? `Tagged ${x.tags.join(', ')}` : 'Tags cleared');
        }));
        return i;
      };
      const list = all.filter(b => matches(query, b.title, b.url, b.agentId, ...(b.tags || [])));
      if (!all.length) return pane({ flush: true, body: empty('No bookmarks yet — click the ☆ in the address bar to add one.') });
      return pane({
        title: query ? `${list.length} of ${all.length}` : `${all.length} bookmark${all.length === 1 ? '' : 's'}`, flush: true,
        body: list.length ? list.map(b => {
          const rw = row(b.title || b.url, [host(b.url), (b.tags || []).join(', '), b.agentId, b.snapshotId ? 'page state saved' : null].filter(Boolean).join(' · '),
            tagsBox(b),
            acctSelect(b),
            macroSelect(b),
            btn('Open', () => openIn(b), 'sm'),
            btn('Delete', (e) => busy(e.currentTarget, async () => { await api(`/cli/bookmarks/${encodeURIComponent(b.id)}`, { method: 'DELETE' }); rerender(); }), 'sm danger'));
          rw.classList.add('bm-row'); rw.title = b.url;
          rw.prepend(h('span', { class: 'bm-star', 'aria-hidden': 'true', text: '★' }));
          return rw;
        }) : empty(`Nothing matches “${query}”.`),
      });
    },
  });
})();
