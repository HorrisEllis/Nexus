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

module.exports = { plan, allow, ALLOWED };
