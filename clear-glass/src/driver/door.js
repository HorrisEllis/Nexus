'use strict';
/**
 * clear-glass/src/driver/door.js — ClearDriver's door (BM2): the stores read, the decision asked of cleardriver.eg. No rule lives here.
 * comp_id: nexus.clear-glass.src.driver.door · Spec: clear-glass/spec/cleardriver.spec MOD-CLEARDRIVER-DOOR
 * James Brooks, 2026-12-06: "Yes." (to writing the door) · "Make sure it's updated to use the newest source of truth for the cookies."
 *
 *   plan({ bookmarks, siteSettings, options }, job) → cleardriver.eg's plan, from the live stores:
 *       the bookmark (bookmark_for over every bookmark), its site's settings (getAllForOrigin), the profile its account is in
 *       (options.resolveProfile: profiles.eg, the one source of truth for cookies) and the default profile.
 *   allow({ siteSettings }, { url, on, person }) → { ok, origin, allowed } — his switch for a site, only with person:true.
 *   run(deps, job) → { ok, url, agentId, filled, failed, gaps, missing, held } (0.60.840): the plan, the page opened in the agent's window, the
 *       human-check gate, the page's fields asked of the DOM, cleardriver.eg's place, each value set; then it stops. Never a click, never a
 *       submit. deps: { bookmarks, siteSettings, options, driver, dom, gate(agentId), postEvent }. A job may carry text ("name = value"
 *       lines, values_of) in place of values. by: 'person' when he runs it on screen, else 'agent' (the site's "agents may drive" holds).
 *   pick(deps, { name, agentId }) → the element picker on the page open now, learning one name for ClearDriver (pickable checks it).
 * James Brooks, 2026-12-10: "Clear driver."
 * Never throws; a refusal comes back with its why.
 */
const ALLOWED = 'cleardriver.allowed';
let _rules = null;
function rules() {
  if (!_rules) {
    const load = require('./built/cleardriver.js');
    const { createRuntime } = require('../profiles/built/_emerge/lang/runtime.js');   // the runtime profiles.eg already ships; no second copy
    _rules = load(createRuntime({ file: 'cleardriver.eg' }));
  }
  return _rules;
}
const plain = (v) => JSON.parse(JSON.stringify(v));

function plan({ bookmarks, siteSettings, options }, job = {}) {
  try {
    const D = rules();
    const all = bookmarks.list({}) || [];
    const b = plain(D.bookmark_for(all, job || {}));
    if (!b.ok) return b;
    const settings = siteSettings.getAllForOrigin(b.bookmark.url) || {};
    const ps = options.listProfiles();
    const def = ps && ps.ok ? (ps.profiles || []).find(p => p.id === ps.defaultId) || null : null;
    const acct = b.bookmark.accountId || null;
    const r = acct ? options.resolveProfile(acct, job.profile || null) : null;
    const out = plain(D.plan(job, b.bookmark, settings, { resolved: r && r.ok ? r.profile : null, default: def }));
    return out.ok ? { ...out, via: b.via } : out;
  } catch (e) { return { ok: false, why: `ClearDriver: ${e.message}` }; }
}

function allow({ siteSettings }, { url, on, person } = {}) {
  if (person !== true) return { ok: false, why: 'a site is switched on for ClearDriver by him only (person:true), after reading its terms' };
  if (!url) return { ok: false, why: 'which site (url)' };
  try {
    siteSettings.set(url, ALLOWED, on === true);
    return { ok: true, url, allowed: siteSettings.get(url, ALLOWED) === true };
  } catch (e) { return { ok: false, why: e.message }; }
}


// ── the run (0.60.840, BM2 next) ──────────────────────────────────────────────────────────────────────────────────────────────────
async function run(deps = {}, job = {}) {
  const { options, driver, dom, gate, postEvent } = deps;
  try {
    const D = rules();
    job = { ...(job || {}) };
    if (job.text != null && !job.values) {
      const v = plain(D.values_of(String(job.text)));
      if (!v.ok) return { ok: false, why: v.why, bad: v.bad };
      job.values = v.values;
    }
    const p = plan(deps, job);
    if (!p.ok) return p;
    // a window inside another profile's jar is AC10 slice c, not built: filling in the default window would use the wrong cookies
    const ps = options.listProfiles();
    const defId = ps && ps.ok ? ps.defaultId : null;
    if (p.profile && defId && p.profile !== defId) return { ok: false, why: `the bookmark's account is in profile ${p.profile}: opening a window inside another profile is not built yet (AC10 slice c), so ClearDriver does not fill it in the default one` };
    if (!driver || !dom) return { ok: false, why: 'ClearDriver needs the driver and the DOM bridge (Clear Glass is still starting?)' };
    const agentId = job.agentId || 'default';
    const by = job.by === 'person' ? 'person' : 'agent';
    try { await driver.exec({ action: 'navigate', agentId, by, url: p.url }); }
    catch (e) { return { ok: false, why: `could not open ${p.url}: ${e.message}`, url: p.url, agentId }; }
    if (typeof gate === 'function') {
      const hc = await gate(agentId);
      if (hc && hc.pass === false) return { ok: false, why: hc.why || 'a human check is on the page: it is his to pass', humanCheck: true, url: p.url, agentId };
    }
    const fields = await dom.handleQuery({ agentId, selector: 'input, select, textarea' });
    if (!Array.isArray(fields)) return { ok: false, why: `the page's fields could not be read: ${(fields && fields.error) || 'no answer'}`, url: p.url, agentId };
    const { fieldKeysOf } = require('../autofill/matcher.js');
    const keyed = fields.map(f => ({ cgId: f.id, keys: fieldKeysOf(f) }));
    const placed = plain(D.place(p.steps, keyed));
    const filled = [], failed = [];
    for (const f of placed.fills) {
      try {
        const r = await dom.handleMutate({ agentId, cgId: f.cgId, mutation: { value: String(f.value) } });
        if (r && r.error) failed.push({ key: f.key, element: f.element, error: r.error }); else filled.push({ key: f.key, element: f.element });
      } catch (e) { failed.push({ key: f.key, element: f.element, error: e.message }); }
    }
    const out = { ok: true, url: p.url, agentId, bookmark: p.bookmark, via: p.via, filled, failed, gaps: p.gaps, missing: placed.missing,
      held: 'filled and stopped: the submit is his' };
    try { postEvent && postEvent('cleardriver.held', { url: p.url, agentId, filled: filled.length, failed: failed.length, gaps: p.gaps, missing: placed.missing.map(m => m.key), ts: Date.now() }); } catch (_) {}
    return out;
  } catch (e) { return { ok: false, why: `ClearDriver: ${e.message}` }; }
}

/** sites({ bookmarks, siteSettings }) → every bookmark with whether its site is switched on for ClearDriver (the screen's list) */
function sites({ bookmarks, siteSettings } = {}) {
  try {
    const all = (bookmarks && bookmarks.list({})) || [];
    return { ok: true, bookmarks: all.map(b => ({ id: b.id, url: b.url, title: b.title || '', accountId: b.accountId || null, tags: b.tags || [],
      allowed: (() => { try { return siteSettings.get(b.url, ALLOWED) === true; } catch (_) { return false; } })() })) };
  } catch (e) { return { ok: false, why: e.message }; }
}

async function pick(deps = {}, { name, agentId = 'default' } = {}) {
  const { dom, siteSettings } = deps;
  try {
    const n = plain(rules().pickable(String(name == null ? '' : name)));
    if (!n.ok) return n;
    let wc = null; try { wc = dom && dom._getWebContents(agentId); } catch (_) {}
    const r = await require('../autofill/learn-pick.js').pickAndLearn({ wc, dom, siteSettings, fieldType: n.name, agentId, label: `the field for "${n.name}"`, anyName: true });
    return r.ok ? { ...r, name: n.name } : { ...r, why: r.error };
  } catch (e) { return { ok: false, why: `ClearDriver: ${e.message}` }; }
}

module.exports = { plan, allow, run, pick, sites, ALLOWED };
