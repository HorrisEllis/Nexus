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
 *   run(deps, job) → { ok, url, agentId, filled, failed, gaps, missing, held } (0.60.858): the plan, the page opened in the agent's window, the
 *       human-check gate, the page's fields asked of the DOM, cleardriver.eg's place, each value set; then it stops. Never a click, never a
 *       submit. deps: { bookmarks, siteSettings, options, driver, dom, gate(agentId), postEvent }. A job may carry text ("name = value"
 *       lines, values_of) in place of values. by: 'person' when he runs it on screen, else 'agent' (the site's "agents may drive" holds).
 *       0.60.859 (his "Nope ... They open the account they linked to" · "add options for all of that ... global or per site ... I'm not a baby
 *       sitter"): the page opens where its bookmark opens (its account's own window, deps.open); every stop is a setting, global or per
 *       site (deps.policy → site-settings readers cleardriverPolicy): allowed, submit hold|auto, humanCheck stop|wait|ignore, waitMs, gaps
 *       report|pick. deps also: open({ agentId, url }), policy(url), waitStepMs (tests).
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

// 0.60.859 — the site's ClearDriver settings, resolved: the site's value, else the global option, else the default (site-settings readers
// cleardriverPolicy, through deps.policy). With no resolver (a test, or Clear Glass still starting) the site's own store is read, as before.
const POLICY_DEFAULTS = { allowed: false, submit: 'hold', humanCheck: 'stop', waitMs: 120000, gaps: 'report' };
function policyFor({ policy, siteSettings }, url) {
  let p = null; try { p = typeof policy === 'function' ? policy(url) : null; } catch (_) {}
  if (p) return { ...POLICY_DEFAULTS, ...p };
  const raw = (() => { try { return siteSettings.getAllForOrigin(url) || {}; } catch (_) { return {}; } })();
  const pick = (k) => (raw[`cleardriver.${k}`] !== undefined ? raw[`cleardriver.${k}`] : POLICY_DEFAULTS[k]);
  return { allowed: pick('allowed') === true, submit: pick('submit'), humanCheck: pick('humanCheck'), waitMs: pick('waitMs'), gaps: pick('gaps'), from: 'site store only' };
}

function plan(deps, job = {}) {
  const { bookmarks, siteSettings, options } = deps;
  try {
    const D = rules();
    const all = bookmarks.list({}) || [];
    const b = plain(D.bookmark_for(all, job || {}));
    if (!b.ok) return b;
    const pol = policyFor(deps, b.bookmark.url);
    const settings = { ...(siteSettings.getAllForOrigin(b.bookmark.url) || {}), [ALLOWED]: pol.allowed === true };
    const ps = options.listProfiles();
    const def = ps && ps.ok ? (ps.profiles || []).find(p => p.id === ps.defaultId) || null : null;
    const acct = b.bookmark.accountId || null;
    const r = acct ? options.resolveProfile(acct, job.profile || null) : null;
    const out = plain(D.plan(job, b.bookmark, settings, { resolved: r && r.ok ? r.profile : null, default: def }));
    return out.ok ? { ...out, via: b.via, policy: pol } : out;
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


// ── the run (0.60.858, BM2 next) ──────────────────────────────────────────────────────────────────────────────────────────────────
async function run(deps = {}, job = {}) {
  const { driver, dom, gate, postEvent } = deps;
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
    // 0.60.859 — his: "Nope. So bookmarks are hooked into the cookies. They open the account they linked to." The page opens where its bookmark
    // opens (cleardriver.eg opens_in): its account's own window, with its session and sign-in, when it has one. 0.60.858 refused it here.
    if (!driver || !dom) return { ok: false, why: 'ClearDriver needs the driver and the DOM bridge (Clear Glass is still starting?)' };
    const pol = p.policy || POLICY_DEFAULTS;
    const agentId = p.window || job.agentId || 'default';
    const by = job.by === 'person' ? 'person' : 'agent';
    if (/^acct-/.test(agentId) && typeof deps.open === 'function') {
      try { await deps.open({ agentId, url: p.url }); } catch (e) { return { ok: false, why: `could not open the account's window ${agentId}: ${e.message}`, url: p.url, agentId }; }
    }
    try { await driver.exec({ action: 'navigate', agentId, by, url: p.url }); }
    catch (e) { return { ok: false, why: `could not open ${p.url}: ${e.message}`, url: p.url, agentId }; }
    let humanCheck = null;
    if (typeof gate === 'function' && pol.humanCheck !== 'ignore') {
      let hc = await gate(agentId);
      if (hc && hc.pass === false && pol.humanCheck === 'wait') {
        const until = Date.now() + (Number(pol.waitMs) || 120000), step = deps.waitStepMs || 2000;
        while (hc && hc.pass === false && Date.now() < until) { await new Promise(r => setTimeout(r, step)); hc = await gate(agentId); }
        humanCheck = hc && hc.pass === false ? 'waited, still there' : 'waited, cleared';
      }
      if (hc && hc.pass === false) return { ok: false, why: hc.why || 'a human check is on the page', humanCheck: humanCheck || 'stopped', url: p.url, agentId, setting: `humanCheck = ${pol.humanCheck}` };
    } else if (pol.humanCheck === 'ignore') humanCheck = 'not checked (humanCheck = ignore)';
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
    let gaps = p.gaps;
    if (pol.gaps === 'pick' && gaps.length) {   // the element picker for each gap, during the run; each one learned is filled at once
      const left = [];
      for (const name of gaps) {
        const k = await pick(deps, { name, agentId });
        if (!k.ok || !k.cgId) { left.push(name); continue; }
        try {
          const r = await dom.handleMutate({ agentId, cgId: k.cgId, mutation: { value: String((job.values || {})[name] ?? '') } });
          if (r && r.error) failed.push({ key: name, element: k.fieldKey, error: r.error }); else filled.push({ key: name, element: k.fieldKey, picked: true });
        } catch (e) { failed.push({ key: name, element: k.fieldKey, error: e.message }); }
      }
      gaps = left;
    }
    const out = { ok: true, url: p.url, agentId, opens: p.opens, bookmark: p.bookmark, via: p.via, filled, failed, gaps, missing: placed.missing,
      ...(humanCheck ? { humanCheck } : {}), settings: { submit: pol.submit, humanCheck: pol.humanCheck, gaps: pol.gaps, from: pol.from || null } };
    const may = plain(D.may_submit(pol, out));
    if (may.ok) {
      const first = placed.fills.find(f => filled.some(x => x.key === f.key));
      const sub = await submitForm(dom, agentId, first && first.cgId);
      out.submitted = sub.ok === true;
      out.held = sub.ok ? 'submitted by itself (submit = auto)' : `held: the submit did not go (${sub.why})`;
    } else out.held = may.why;
    try { postEvent && postEvent(out.submitted ? 'cleardriver.submitted' : 'cleardriver.held', { url: p.url, agentId, filled: filled.length, failed: failed.length, gaps, missing: placed.missing.map(m => m.key), held: out.held, ts: Date.now() }); } catch (_) {}
    return out;
  } catch (e) { return { ok: false, why: `ClearDriver: ${e.message}` }; }
}

// 0.60.859 — submit = auto: the form that holds the first filled field is submitted the way a person's Enter or button does (requestSubmit:
// the page's own checks run). No form, or the page refuses, is said, and the run counts as held.
async function submitForm(dom, agentId, cgId) {
  if (!cgId) return { ok: false, why: 'no filled field to find the form by' };
  let wc = null; try { wc = dom._getWebContents(agentId); } catch (_) {}
  if (!wc || typeof wc.executeJavaScript !== 'function') return { ok: false, why: 'no page to submit' };
  const code = `(function(id){ var el = Array.prototype.find.call(document.querySelectorAll('input,textarea,select'), function(e){ return e.__cgId === id; });
    if (!el) return { ok: false, why: 'the filled field is gone from the page' }; var f = el.form || (el.closest && el.closest('form'));
    if (!f) return { ok: false, why: 'the field is in no form' }; try { f.requestSubmit ? f.requestSubmit() : f.submit(); return { ok: true }; }
    catch (e) { return { ok: false, why: String(e && e.message || e) }; } })(${JSON.stringify(cgId)})`;
  try { const r = await wc.executeJavaScript(code, true); return r || { ok: false, why: 'no answer from the page' }; }
  catch (e) { return { ok: false, why: e.message }; }
}

/** sites({ bookmarks, siteSettings }) → every bookmark with whether its site is switched on for ClearDriver (the screen's list) */
function sites(deps = {}) {
  const { bookmarks } = deps;
  try {
    const all = (bookmarks && bookmarks.list({})) || [];
    return { ok: true, bookmarks: all.map(b => { const pol = policyFor(deps, b.url);
      return { id: b.id, url: b.url, title: b.title || '', accountId: b.accountId || null, tags: b.tags || [], allowed: pol.allowed === true,
        allowedFrom: (pol.from && pol.from.allowed) || null, submit: pol.submit }; }) };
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

module.exports = { plan, allow, run, pick, sites, policyFor, ALLOWED, POLICY_DEFAULTS };
