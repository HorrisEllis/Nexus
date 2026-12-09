'use strict';
/**
 * idearium/lib/data-dir.cjs — the one answer to "where does idearium write?"
 *
 * §BUILT 2026-09-25 — seven files each computed this themselves
 * (IDEARIUM_DATA_DIR || <file>/../data), and two (repo/repo-node.js,
 * lib/chunk-nodes.js) ignored IDEARIUM_DATA_DIR altogether, so even a test
 * that did isolate itself still wrote repository and chunk nodes into the
 * real idearium/data/nodes/. Every one of them now asks here.
 *
 * In a test process lib/test-sandbox.js has already pointed
 * IDEARIUM_DATA_DIR at a temp root by the time this returns; in production
 * nothing is set and the answer is idearium/data, exactly as before.
 */
const path = require('path');
const sandbox = require('../../../../lib/test-sandbox.js');

const REAL_DEFAULT = path.resolve(__dirname, '..', 'data');

function ideariumDataDir() {
  sandbox.ensure();
  return process.env.IDEARIUM_DATA_DIR || REAL_DEFAULT;
}

/**
 * idearium's event ledger lives in idearium's own data folder (DL3, 2026-12-01; James, 2026-10-21: "no data folder in the root").
 * Was the shared root (data/idearium/), superseded and kept here (§0.3): `path.join(NEXUS_DATA_ROOT || <repo>/data, 'idearium')`.
 * The files already there come home at Idearium's next boot (lib/data-home.js bringHome, rule "idearium/*" in docs/data-layout.spec).
 */
function ideariumLedgerDir() {
  return ideariumDataDir();
}

/** A config path like 'data/nodes/chunk' is relative to idearium/ — resolve its data/ part here. */
function resolveIdeariumPath(rel) {
  if (path.isAbsolute(rel)) return rel;
  const norm = rel.split('\\').join('/');
  if (norm === 'data' || norm.startsWith('data/')) return path.join(ideariumDataDir(), norm.slice(5));
  return path.resolve(__dirname, '..', rel);
}

module.exports = { ideariumDataDir, ideariumLedgerDir, resolveIdeariumPath, REAL_DEFAULT };
