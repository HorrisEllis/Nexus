'use strict';
/**
 * clear-glass/src/ai/door.js — the provider logins as models: Clear Glass's door (AC18, 0.60.843).
 * comp_id: clear-glass.ai.door
 *
 * James Brooks, 2026-12-10: "adding in the copiliot settings all the provider logins, each login add to the models to can switch to under the
 * chat bar" · "guardian needs to be retired" · "when signed in, they apprear on the model menu under the chat bar".
 *
 * A login is a Clear Glass account linked to a provider (NexusOptions, the account authority). It signs in once in its own window, acct-<id>,
 * whose page runs in the account's own jar (persist:agent-acct-<id>); it is signed in when that jar holds a sign-in cookie for the provider's
 * site (session-hub isAuthCookie, the one test). Asking it types the prompt into that page and reads the answer back (pages.js askScript).
 * The rules (which logins there are, which are models, a new login's name, what an answer is) are logins.eg's. No Guardian.
 *
 * deps: { options, providers: () => [{ id, name, url, hosts }], open({ agentId, url }) → opens/focuses the window, pageOf(agentId) → its
 *         page's webContents or null, cookiesOf(accountId) → the jar's cookies, clearJar(accountId), isAuthCookie(c), siteOf(host),
 *         postEvent?(type, data) }
 */
const { ASKABLE, askScript } = require('./pages');

let _rules = null;
function rules() {
  if (!_rules) {
    const load = require('./built/logins.js');
    const { createRuntime } = require('../profiles/built/_emerge/lang/runtime.js');   // the runtime profiles.eg already ships; no second copy
    _rules = load(createRuntime({ file: 'logins.eg' }));
  }
  return _rules;
}
const plain = (v) => JSON.parse(JSON.stringify(v));
const windowOf = (accountId) => `acct-${accountId}`;

/** which logins are signed in: { accountId: true } for each account whose jar holds a sign-in cookie on one of its providers' sites */
async function signedIn(deps, providers, accounts) {
  const out = {};
  for (const a of accounts) {
    const mine = providers.filter(p => (a.agentKeys || []).includes(p.id));
    if (!mine.length) continue;
    const sites = new Set(mine.flatMap(p => (p.hosts || [p.url]).map(h => deps.siteOf(String(h).replace(/^https?:\/\//, '').split('/')[0]))));
    let cookies = [];
    try { cookies = (await deps.cookiesOf(a.id)) || []; } catch (_) { cookies = []; }
    out[a.id] = cookies.some(c => deps.isAuthCookie(c) && sites.has(deps.siteOf(c.domain)));
  }
  return out;
}

async function _read(deps) {
  const providers = (deps.providers() || []).map(p => ({ id: p.id, name: p.name || p.id, url: p.url || '', hosts: p.hosts || [] }));
  const accounts = (deps.options.listAccounts() || []).map(a => ({ id: a.id, label: a.label || a.id, agentKeys: a.agentKeys || [] }));
  const signed = await signedIn(deps, providers, accounts);
  return { providers, accounts, signed };
}

/** logins(deps) → { ok, logins: [{ provider, name, url, askable, accounts: [{ id, label, signedIn }] }] } */
async function logins(deps) {
  const { providers, accounts, signed } = await _read(deps);
  return { ok: true, logins: plain(rules().logins(providers, accounts, signed, [...ASKABLE])) };
}

/** models(deps) → { ok, models: [{ id: 'web:<account>', label, provider, accountId }] } — the signed-in logins Clear Glass can ask */
async function models(deps) {
  const { providers, accounts, signed } = await _read(deps);
  return { ok: true, models: plain(rules().models(providers, accounts, signed, [...ASKABLE])) };
}

/** login(deps, { provider, accountId? }) — a new login for the provider (or that account again): its window opens on the provider for him to sign in */
async function login(deps, { provider, accountId = null } = {}) {
  const p = (deps.providers() || []).find(x => x.id === provider);
  if (!p) return { ok: false, error: `no provider "${provider}"` };
  let acc = accountId ? deps.options.getAccount(accountId) : null;
  if (accountId && !acc) return { ok: false, error: `no account ${accountId}` };
  if (!acc) {
    const have = (deps.options.listAccounts() || []).filter(a => (a.agentKeys || []).includes(provider)).map(a => ({ label: a.label || '' }));
    acc = deps.options.createAccount({ label: rules().new_label(p.name || p.id, have), agentKeys: [provider] });
    if (!acc || acc.error) return { ok: false, error: (acc && acc.error) || 'the account was not made' };
  } else if (!(acc.agentKeys || []).includes(provider)) deps.options.linkAgent(acc.id, provider);
  await deps.open({ agentId: windowOf(acc.id), url: p.url });
  try { deps.postEvent?.('ai.login.opened', { provider, accountId: acc.id }); } catch (_) {}
  return { ok: true, accountId: acc.id, label: acc.label, window: windowOf(acc.id), said: `sign in to ${p.name} in the window that opened; it shows as a model once signed in` };
}

/** logout(deps, { accountId, provider }) — the login's jar is cleared and it is unlinked from the provider; the account itself is kept (§0.3) */
async function logout(deps, { accountId, provider } = {}) {
  const acc = deps.options.getAccount(accountId);
  if (!acc) return { ok: false, error: `no account ${accountId}` };
  await deps.clearJar(accountId);
  if (provider) deps.options.unlinkAgent(accountId, provider);
  try { deps.postEvent?.('ai.login.signed-out', { provider: provider || null, accountId }); } catch (_) {}
  return { ok: true, accountId, unlinked: provider || null };
}

/** rename(deps, { accountId, label }) */
function rename(deps, { accountId, label } = {}) {
  const l = String(label || '').trim();
  if (!l) return { ok: false, error: 'a name is needed' };
  const r = deps.options.updateAccount(accountId, { label: l });
  return r && !r.error ? { ok: true, accountId, label: l } : { ok: false, error: (r && r.error) || `no account ${accountId}` };
}

/** ask(deps, { model | accountId, prompt }) → { ok, text, model, label } | { ok:false, why } — typed into that login's page, its answer read back */
async function ask(deps, { model = null, accountId = null, prompt = '', timeoutMs = 120000 } = {}) {
  if (!String(prompt).trim()) return { ok: false, why: 'nothing to ask' };
  const { providers, accounts, signed } = await _read(deps);
  const ms = rules().models(providers, accounts, signed, [...ASKABLE]);
  const m = rules().model_of(ms, model || `web:${accountId}`);
  if (!m) return { ok: false, why: `${model || accountId} is not a signed-in login Clear Glass can ask: sign in under Copilot's settings › Logins` };
  const p = providers.find(x => x.id === m.provider);
  const agentId = windowOf(m.accountId);
  let wc = deps.pageOf(agentId);
  if (!wc) { await deps.open({ agentId, url: p.url }); for (let i = 0; i < 40 && !(wc = deps.pageOf(agentId)); i++) await new Promise(r => setTimeout(r, deps.stepMs || 250)); }
  if (!wc) return { ok: false, why: `the window for ${m.label} did not open` };
  let raw;
  try { raw = await wc.executeJavaScript(askScript(m.provider, String(prompt), { answerMs: timeoutMs }), true); }
  catch (e) { raw = { ok: false, error: `the page refused the script: ${e.message}` }; }
  const a = plain(rules().answer(raw === undefined ? null : raw));
  try { deps.postEvent?.(a.ok ? 'ai.asked' : 'ai.ask-failed', { model: m.id, provider: m.provider, why: a.why || null }); } catch (_) {}
  return a.ok ? { ok: true, text: a.text, model: m.id, label: m.label } : { ok: false, why: `${m.label}: ${a.why}`, model: m.id };
}

module.exports = { logins, models, login, logout, rename, ask, signedIn, windowOf };
