'use strict';
/**
 * clear-glass/src/autofill/store.js — Autofill Profile Store
 * UUID: cg-autofill-store-v1-0000-2026-0919-jamesbrooks-001
 *
 * §BUILT 2026-09-19 — James: "autofill." Deliberately NOT named
 * 'profile' alone — clear-glass/src/fingerprint/*.js already owns that
 * word for browser-fingerprint spoofing profiles (checked directly:
 * bookmarks/browser.js's real "Firefox profile import" flow calls
 * context.fp.switch({mode:'firefox', profilePath}) — a completely
 * different real feature, spoofing Firefox's font/canvas signature,
 * not importing bookmarks/history/passwords). Naming this
 * AutofillProfile throughout, never bare "profile," to avoid repeating
 * the exact pat/bep_pattern, injection/inject_rule collision class
 * from earlier this session.
 *
 * Real, persistent, per-identity autofill data for form-filling
 * (job applications, contact forms, checkout — general forms, not
 * login credentials, which stay in passwords/vault.js untouched).
 * Distinct real entity from options/store.js's Account (a NEXUS
 * identity linking agent types + real provider logins) — an
 * AutofillProfile is what goes INTO a form, an Account is who's
 * operating the browser. A person may reasonably want several
 * AutofillProfiles under one Account (e.g. two different resumes/
 * cover-letter framings for different job types), so this is its own
 * store, not a field bolted onto Account.
 */

const path = require('path');
const fs   = require('fs');
const { JaaRows } = require('../storage/jaa');
const { randomUUID } = require('crypto');

const AUTOFILL_PATH = path.join(
  process.env.APPDATA || process.env.HOME || '.', '.clear-glass', 'autofill-profiles.json'
);

// §REAL STANDARD, NOT INVENTED — the WHATWG HTML Living Standard's own
// autocomplete attribute tokens (https://html.spec.whatwg.org/#autofill),
// restricted to the subset relevant to a real person filling a form
// (job application, contact form, checkout) — excludes payment-card
// and mobile-network tokens as out of scope for this pass, named
// honestly below rather than silently omitted.
const FIELD_TYPES = Object.freeze({
  // Identity
  NAME:              'name',
  HONORIFIC_PREFIX:  'honorific-prefix',
  GIVEN_NAME:        'given-name',
  ADDITIONAL_NAME:   'additional-name',
  FAMILY_NAME:       'family-name',
  HONORIFIC_SUFFIX:  'honorific-suffix',
  NICKNAME:          'nickname',
  // Contact
  EMAIL:             'email',
  TEL:               'tel',
  TEL_COUNTRY_CODE:  'tel-country-code',
  TEL_NATIONAL:      'tel-national',
  URL:               'url', // portfolio/LinkedIn/personal site — real, standard token, real use here
  // Address
  STREET_ADDRESS:    'street-address',
  ADDRESS_LINE1:     'address-line1',
  ADDRESS_LINE2:     'address-line2',
  ADDRESS_LEVEL2:    'address-level2', // city
  ADDRESS_LEVEL1:    'address-level1', // state/province
  POSTAL_CODE:       'postal-code',
  COUNTRY:           'country',
  COUNTRY_NAME:      'country-name',
  // Professional — real WHATWG tokens, the two most load-bearing ones
  // for a job application specifically
  ORGANIZATION:       'organization',       // current/most recent employer
  ORGANIZATION_TITLE: 'organization-title', // current/most recent job title
});

// §NOT A WHATWG TOKEN — job-application-specific document fields.
// There is no real autocomplete standard for "attach your resume,"
// so these are named as this store's own real fields, documented as
// such rather than dressed up as a standard they aren't.
const DOCUMENT_FIELDS = Object.freeze({
  RESUME:            'resume',            // { path, filename } — a real file on disk; SEE HONEST LIMIT below
  COVER_LETTER:      'coverLetter',        // free text — a real template, filled per-application by the caller, not auto-generated here
  LINKEDIN_URL:      'linkedinUrl',
  PORTFOLIO_URL:     'portfolioUrl',
  // §0.39.265 — a freelance proposal / gig-offer template (Upwork, Fiverr),
  // same {{placeholder}} rules as coverLetter (src/autofill/proposal.js)
  PROPOSAL:          'proposal',
});

// §0.39.265 — James: "expand the job application autofill … maybe add fiverr
// and upwork support?" Questions job applications and freelance platforms ask
// that have no WHATWG autocomplete token. Clear Glass's own field names —
// stored in profile.fields like FIELD_TYPES, matched by label/name/placeholder
// (src/autofill/matcher.js), never by autocomplete (there is no standard one).
const EXTRA_FIELDS = Object.freeze({
  // Job applications
  GITHUB_URL:        'github',
  YEARS_EXPERIENCE:  'years-experience',
  DESIRED_SALARY:    'desired-salary',
  NOTICE_PERIOD:     'notice-period',
  AVAILABLE_FROM:    'available-from',
  WORK_AUTHORIZATION:'work-authorization',
  SPONSORSHIP:       'sponsorship',
  RELOCATE:          'relocate',
  REMOTE:            'remote-preference',
  PRONOUNS:          'pronouns',
  // Freelance profiles (Upwork, Fiverr) — and useful on job forms too
  HEADLINE:          'headline',
  SUMMARY:           'summary',
  SKILLS:            'skills',
  HOURLY_RATE:       'hourly-rate',
  HOURS_PER_WEEK:    'hours-per-week',
  LANGUAGES:         'languages',
  UPWORK_URL:        'upwork-url',
  FIVERR_URL:        'fiverr-url',
  // 2026-12-05 — James: "can you make a database of info about me from the competency docs and framework docs for the autofill … job history"
  WORK_HISTORY:      'work-history',
  PROJECTS:          'projects',
  ACCOMPLISHMENTS:   'accomplishments',
});

class AutofillStore {
  constructor() { this.data = { profiles: {} }; }

  // §JAA 2026-09-26 — James: "with clearglass, make it jaa. no json." Rows live in
  // the Clear Glass JAA store (src/storage/jaa.js); the old autofill-profiles.json is imported
  // once on first load and left on disk.
  _rows() {
    return this._jaa || (this._jaa = new JaaRows('cg_autofill_profiles', {
      legacyFile: AUTOFILL_PATH, fromLegacy: (raw) => Object.values((raw && raw.profiles) || {}),
    }));
  }

  load() {
    const profiles = {};
    for (const p of this._rows().load()) profiles[p.id] = p;
    this.data = { profiles };
    return { ...this.data };
  }

  _persist() {
    this._rows().replaceAll(Object.values(this.data.profiles || {}).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0)));
  }

  listProfiles() {
    return Object.values(this.data.profiles || {}).sort((a, b) => a.createdAt - b.createdAt);
  }

  // §GA1a 0.60.161 — James, 2026-10-19: "yes." The last gig written (Settings 'Write the gig', or the co-pilot tool) is kept
  // as one JAA row, so the Settings panel and the co-pilot fill the SAME gig. One writer; a read elsewhere is read-only.
  _gigRow() { return this._gigJaa || (this._gigJaa = new JaaRows('cg_autofill_last_gig', {})); }
  getLastGig() { try { const r = this._gigRow().load(); return (r && r[0] && r[0].gig) || null; } catch (_) { return null; } }
  setLastGig(gig) {
    try { this._gigRow().replaceAll(gig && gig.title ? [{ id: 'last', gig, at: Date.now() }] : []); return true; }
    catch (_) { return false; }
  }

  getProfile(id) {
    return this.data.profiles?.[id] || null;
  }

  /**
   * createProfile({label, fields, documents}) — fields is a real map of
   * FIELD_TYPES keys to string values (e.g. {'given-name': 'Ada'}) —
   * unknown keys are refused loudly (§1.2), not silently accepted and
   * later never matched against anything real.
   */
  createProfile({ label, fields = {}, documents = {} } = {}) {
    const fieldCheck = _validateFields(fields);
    if (fieldCheck.error) return fieldCheck;
    const docCheck = _validateDocuments(documents);
    if (docCheck.error) return docCheck;

    const id  = randomUUID();
    const now = Date.now();
    const profile = {
      id,
      label: label || `Profile ${Object.keys(this.data.profiles || {}).length + 1}`,
      fields: { ...fields },
      documents: { ...documents },
      createdAt: now,
      updatedAt: now,
    };
    this.data = { ...this.data, profiles: { ...this.data.profiles, [id]: profile } };
    this._persist();
    return { ...profile };
  }

  /** updateProfile(id, {label?, fields?, documents?}) — fields/documents are each a real, wholesale replace of that map, matching options/store.js's own established array-replace convention for the same reason: an additive PATCH here would hide which keys the caller actually meant to remove. */
  updateProfile(id, updates = {}) {
    const existing = this.data.profiles?.[id];
    if (!existing) return { error: `no autofill profile "${id}"` };
    if (updates.fields !== undefined) {
      const check = _validateFields(updates.fields);
      if (check.error) return check;
    }
    if (updates.documents !== undefined) {
      const check = _validateDocuments(updates.documents);
      if (check.error) return check;
    }
    const updated = {
      ...existing,
      ...(updates.label !== undefined ? { label: updates.label } : {}),
      ...(updates.fields !== undefined ? { fields: { ...updates.fields } } : {}),
      ...(updates.documents !== undefined ? { documents: { ...updates.documents } } : {}),
      updatedAt: Date.now(),
    };
    this.data = { ...this.data, profiles: { ...this.data.profiles, [id]: updated } };
    this._persist();
    return { ...updated };
  }

  // §AT1 0.60.256 — James, 2026-10-26: "i want to be able to import and export the data." An imported profile keeps its id (so a second
  // import of the same file replaces, not doubles), and its fields are checked as createProfile checks them (src/autofill/transfer.js).
  putProfile(p = {}) {
    const fields = p.fields || {}, documents = p.documents || {};
    const fieldCheck = _validateFields(fields); if (fieldCheck.error) return fieldCheck;
    const docCheck = _validateDocuments(documents); if (docCheck.error) return docCheck;
    const id = typeof p.id === 'string' && p.id.trim() ? p.id.trim() : randomUUID();
    const now = Date.now();
    const profile = { id, label: p.label || `Profile ${Object.keys(this.data.profiles || {}).length + 1}`, fields: { ...fields }, documents: { ...documents },
      createdAt: p.createdAt || now, updatedAt: p.updatedAt || now };
    this.data = { ...this.data, profiles: { ...this.data.profiles, [id]: profile } };
    this._persist();
    return { ...profile };
  }

  /** replaceProfiles(list) — the whole set at once: an import's undo puts back exactly what was there */
  replaceProfiles(list = []) {
    const profiles = {}; for (const p of list) if (p && p.id) profiles[p.id] = p;
    this.data = { ...this.data, profiles };
    this._persist();
    return { ok: true, profiles: Object.keys(profiles).length };
  }

  deleteProfile(id) {
    if (!this.data.profiles?.[id]) return { error: `no autofill profile "${id}"` };
    const { [id]: _removed, ...rest } = this.data.profiles;
    this.data = { ...this.data, profiles: rest };
    this._persist();
    return { ok: true, id };
  }

  // §AF1 2026-10-26 — James, running Nexus: copilot autofill failed "no autofill profile 'null'" because there is no active-
  // profile concept — a fill with no explicit profile passed null. activeProfile() resolves THE profile every fill (copilot,
  // the context menu, the inline chip) uses when none is named: the one set default, else the sole one, else the first; and it
  // NEVER returns null — no profile is a clean { ok:false, reason:'no-profile' } the UI can act on (offer "create a profile").
  _defaultRow() { return this._defJaa || (this._defJaa = new JaaRows('cg_autofill_default', {})); }
  activeProfile() {
    const list = this.listProfiles();
    if (!list.length) return { ok: false, reason: 'no-profile' };
    let defId = null; try { const r = this._defaultRow().load(); defId = r && r[0] && r[0].profileId; } catch (_) {}
    const chosen = (defId && this.getProfile(defId)) || list[0];   // default → sole/first (list is sorted by createdAt)
    return { ok: true, profile: chosen, profileId: chosen.id, isDefault: chosen.id === defId };
  }
  setDefault(id) {
    if (!this.getProfile(id)) return { ok: false, error: `no autofill profile "${id}"` };
    try { this._defaultRow().replaceAll([{ id: 'default', profileId: id, at: Date.now() }]); }
    catch (e) { return { ok: false, error: e.message }; }
    return { ok: true, id };
  }
}

function _validateFields(fields) {
  const known = new Set([...Object.values(FIELD_TYPES), ...Object.values(EXTRA_FIELDS)]);
  const bad = Object.keys(fields).filter(k => !known.has(k));
  if (bad.length) return { error: `unknown autofill field type(s): ${bad.join(', ')} — one of: ${[...known].join(', ')}` };
  return { ok: true };
}

function _validateDocuments(documents) {
  const known = new Set(Object.values(DOCUMENT_FIELDS));
  const bad = Object.keys(documents).filter(k => !known.has(k));
  if (bad.length) return { error: `unknown document field(s): ${bad.join(', ')} — one of: ${[...known].join(', ')}` };
  if (documents.resume && (!documents.resume.path || typeof documents.resume.path !== 'string')) {
    return { error: 'documents.resume needs a real {path, filename} — path is required' };
  }
  return { ok: true };
}

module.exports = { AutofillStore, FIELD_TYPES, DOCUMENT_FIELDS, EXTRA_FIELDS };
