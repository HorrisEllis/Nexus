'use strict';
/**
 * cos/registry-components.js — COS's registry: its drawbridge (DB16 accepted; DO8; CS12)
 * comp_id: nexus.cos.registry
 * Same shape as diagnostic/registry-components.js: every route read from the contracts, never copied.
 *
 * James Brooks, 2026-11-29: "the drawbridge is the key to cutting down complexity for each component since the y can map to the component
 * registry, each drawbridge can be used to map and manage each systems components, making it significantly easier to understand, maybe
 * also queryable using the database for each server.js." · "remember that each ui for each system uses the interaction contract."
 *
 * COS's routes live in its contracts: cos/interaction-contract.json (vaultd, the secrets daemon) and each module's own contract named in
 * its `modules` (cos/manager/contract.json: the manager's /api/cos routes). A module keeps its own contract (recursive modules, CS12);
 * this registry is the whole door. Drafted by lib/registry-draft.js (cos/registry-components.draft.json, 136 routes on 2026-11-29).
 */
const V = '1.0.0'; const NS = 'cos';
function _c(id, method, path, desc, opts = {}) {
  return {
    id: `${NS}.${id}`, namespace: NS, name: id, version: V,
    route: { method, path }, description: desc,
    params: opts.params || [], tags: [NS, ...(opts.tags || [])],
    permissions: opts.permissions || ['system'],
  };
}
module.exports = [];

const _read = (f) => { try { return require(f); } catch (_) { return { routes: [] }; } };
const _contract = _read('./interaction-contract.json');
const _sources = [{ c: _contract, tag: 'vaultd' }, ...(_contract.modules || []).map(m => ({ c: _read('./' + m), tag: m.split('/')[0] }))];
const _have = new Set();
for (const { c, tag } of _sources) {
  for (const r of c.routes || []) {
    if (!r || !r.path || _have.has(`${r.method} ${r.path}`)) continue;
    _have.add(`${r.method} ${r.path}`);
    const id = r.path.replace(/^\//, '').replace(/[:/*]+/g, '.').replace(/\.+$/, '') || 'root';
    module.exports.push(_c(`${String(r.method).toLowerCase()}.${id}`, r.method, r.path, r.description || r.out || '', { tags: ['contract', tag] }));
  }
}
