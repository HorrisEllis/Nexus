'use strict';
/**
 * lib/versionium-record.js — every change and every version, recorded in Versionium in full (§17.12, VE1, 0.60.278)
 * component_id: nexus.lib.versionium-record
 *
 * James, 2026-10-29: "can you add that to claude. full changes, and versions have to be pushed to versionium? enforce it everywhere that
 * you'd find it. maybe the axioms"
 * Map: docs/2026-10-29-versionium-everywhere-phasemap.spec (VE1).
 *
 * The one way a place that makes a change or a version records it. It reaches Versionium only through its contract,
 * POST /api/versionium/commit (§5.15). The transport is lib/nexus-client.js postDurable: when Versionium is down the record waits in
 * nexus-client's disk buffer and drainBuffer() delivers it later. It is never dropped and never blocks the change (§5.15 rule 3, §0.3).
 *
 *   record({ kind, system, message, change, causedBy, by, version }) → Promise<{ ok, buffered, commitId?, error? }>
 *       kind      'nexus-self.apply' | 'nexus-self.rollback' | 'nexus-self.apply.failed' | 'nexus.update' | …
 *       branch    nexus.<kind's first word> (nexus.nexus-self, nexus.update)  · system  'nexus' or 'nexus.<system>'
 *       state     { kind, by, at, version, change }   — the whole change (fullChange below)
 *   fullChange(items, { readBlob, cap }) → [{ path, op, before, after, beforeText?, afterText?, note? }]
 *       each path before → after; the text of both when both are UTF-8 text within cap (256 KB); else the sha256s and where the bytes
 *       are, said in note (VE_D2)
 *   objectChange(before, after) → [{ key, before, after, note? }]   which keys changed; any secret (password, token, key, cookie …) redacted
 *   settingsRecorder({ kind, system, label }) → (before, after) => void   one record per burst of saves (Clear Glass settings, 0.60.279)
 *   pending() → nexus-client's pending({ systemId: 'versionium' })
 */
const CAP = 256 * 1024;

function _isTest() { try { return require('./test-sandbox.js').isTestProcess(); } catch (_) { return !!(process.env.NEXUS_TEST_SANDBOX || process.env.NEXUS_TEST_RUN_DEPTH); } }
function _version() { try { delete require.cache[require.resolve('./version.js')]; return require('./version.js').system || null; } catch (_) { return null; } }

function _text(buf, cap) {
  if (buf == null) return { text: null };
  const b = Buffer.isBuffer(buf) ? buf : Buffer.from(String(buf));
  if (b.length > cap) return { why: `${b.length} bytes, over the ${cap}-byte cap` };
  if (b.includes(0)) return { why: 'binary' };
  const t = b.toString('utf8');
  if (Buffer.from(t, 'utf8').length !== b.length) return { why: 'not UTF-8 text' };
  return { text: t };
}

function fullChange(items = [], { readBlob = null, cap = CAP, where = 'the nexus-self blob store' } = {}) {
  return items.map((it) => {
    const out = { path: it.path, op: it.op || (it.after ? (it.before ? 'modify' : 'add') : 'delete'), before: it.before || null, after: it.after || null };
    if (!readBlob) return { ...out, note: `content by sha256 in ${where}` };
    let b = null, a = null;
    try { b = it.before ? _text(readBlob(it.before), cap) : { text: null }; } catch (e) { b = { why: `before unreadable (${e.message})` }; }
    try { a = it.after ? _text(readBlob(it.after), cap) : { text: null }; } catch (e) { a = { why: `after unreadable (${e.message})` }; }
    if (b.why || a.why) return { ...out, note: `content by sha256 in ${where}: ${[b.why && `before ${b.why}`, a.why && `after ${a.why}`].filter(Boolean).join('; ')}` };
    return { ...out, beforeText: b.text, afterText: a.text };
  });
}

// ── the ask box (the drawbridge's form, emerge/kinds/drawbridge.eg): fields are text, numbers, true/false and lists of those; a map is a box
// inside; a list of maps becomes a box of numbered boxes (i1, i2, …), as the box format holds no map in a list
const _ROOT = require('path').resolve(__dirname, '..');
function _q(s) { return '"' + String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\r/g, '').replace(/\n/g, '\\n') + '"'; }
function _key(k) { const t = String(k).replace(/[^A-Za-z0-9_]/g, '_'); return /^[A-Za-z_]/.test(t) ? t : 'k' + t; }
function _uuidOf(t) { const h = require('crypto').createHash('sha256').update(String(t)).digest('hex'); return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20, 32)}`; }
function _scalar(v) { return typeof v === 'number' && Number.isFinite(v) ? String(v) : typeof v === 'boolean' ? String(v) : _q(v); }
function _boxText(name, kind, id, obj, pad = '') {
  const lines = [`${pad}field ${_key(name)} : ${kind} id ${_q(id)} uuid ${_q(_uuidOf(id))} {`], inner = [];
  for (const [k0, v] of Object.entries(obj || {})) {
    const k = _key(k0);
    if (v == null) continue;
    if (Array.isArray(v) && v.some(x => x && typeof x === 'object')) inner.push(_boxText(k, 'list', id + '.' + k, Object.fromEntries(v.map((x, i) => ['i' + (i + 1), x && typeof x === 'object' ? x : { value: x }])), pad + '  '));
    else if (Array.isArray(v)) lines.push(`${pad}  ${k} = [${v.filter(x => x != null).map(_scalar).join(', ')}]`);
    else if (typeof v === 'object') inner.push(_boxText(k, 'map', id + '.' + k, v, pad + '  '));
    else lines.push(`${pad}  ${k} = ${_scalar(v)}`);
  }
  return [...lines, ...inner, pad + '}'].join('\n');
}
/** the commit through Versionium's core: { ok, seq, hash } from its answer box; said when the core is not built. One at a time, in the order asked (the
 *  ledger is a chain), and the program that asked runs on while it is written (MG33b, 2026-12-16: execFileSync held COS still up to 30 s a record) */
let _last = Promise.resolve();
function _viaCore(body) { const mine = _last.then(() => _commit(body)); _last = mine.catch(() => {}); return mine; }
function _exec(exe, args, opts) {
  return new Promise((done, fail) => require('child_process').execFile(exe, args, opts, (e, out, err) => { if (e) { e.stderr = err; fail(e); } else done(out); }));
}
async function _commit(body) {
  const fs = require('fs'), path = require('path');
  const exe = path.join(_ROOT, 'versionium', process.platform === 'win32' ? 'versionium.exe' : 'versionium');
  if (!fs.existsSync(exe)) return { ok: false, buffered: false, via: 'core', error: "Versionium's core is not built: emerge.exe versionium/way-in.eg -o " + path.relative(_ROOT, exe) };
  const s = body.state || {};
  const ask = { message: body.message, branch: body.branch, system: body.system, caused_by: body.causedBy, kind: s.kind, by: s.by, version: s.version, at: s.at, change: s.change };
  const dir = path.join(_ROOT, 'versionium', 'data', 'asks');
  try {
    fs.mkdirSync(dir, { recursive: true });
    const f = path.join(dir, 'ask-' + process.pid + '-' + Date.now() + '-' + Math.random().toString(16).slice(2, 8) + '.eg');
    fs.writeFileSync(f, _boxText('ask', 'ask', 'versionium.ask.' + path.basename(f, '.eg'), ask) + '\n');
    let out = '';
    try { out = await _exec(exe, ['ask', 'commit', f], { cwd: _ROOT, timeout: 30000, windowsHide: true, encoding: 'utf8' }); }
    finally { try { fs.unlinkSync(f); } catch (_) {} }
    const ok = /^\s*ok = true$/m.test(out), seq = /^\s*seq = (\d+)$/m.exec(out), hash = /^\s*hash = "([0-9a-f]+)"$/m.exec(out), why = /^\s*why = "(.*)"$/m.exec(out);
    return ok ? { ok: true, buffered: false, via: 'core', seq: seq ? Number(seq[1]) : null, commitId: hash ? hash[1] : null } : { ok: false, buffered: false, via: 'core', error: why ? why[1] : out.trim().slice(0, 200) };
  } catch (e) { return { ok: false, buffered: false, via: 'core', error: 'versionium.exe: ' + String(e.stderr || e.message).trim().split('\n').pop() }; }
}

async function record({ kind, system = null, message, change = null, causedBy = null, by = null, version = undefined } = {}) {
  if (!kind || !message) return { ok: false, error: 'record needs kind and message' };
  // 0.60.279 — a test process never writes into a real Versionium (the sandbox remaps data folders, not ports): skipped and said, unless the
  // test points at its own Versionium and opts in (NEXUS_VERSIONIUM_RECORD_IN_TESTS=1). Found the release after VE1 shipped without it.
  if (_isTest() && process.env.NEXUS_VERSIONIUM_RECORD_IN_TESTS !== '1') return { ok: true, skipped: 'a test process: not sent to a real Versionium' };
  const body = {
    message: String(message).slice(0, 500),
    branch: `nexus.${String(kind).split('.')[0]}`,
    system: system ? `nexus.${system}` : 'nexus',
    causedBy: causedBy || kind,
    state: { kind, by, at: Date.now(), version: version === undefined ? _version() : version, change },
  };
  // 2026-12-09 (his: "the core for each system needs to replace node completely" · "Let's replace it then" · "systems stop using ports"): the
  // commit goes to Versionium's own core, versionium/versionium.exe, the ask crossing CRF-CIE-EG first (his: "The crf-cie-eg is the new drawbridge."; judged against the hooks
  // the core declares, versionium/versionium.eg, the verdict in its ledger before it runs), appended to
  // versionium/data/versionium.ledger.eg. Its Node server on :3754 only when the core is not built yet, and said.
  // 2026-12-10 (his: "node need to go so does json"): only the core; its Node server, and the JSON it was sent, are gone from this path
  return _viaCore(body);
}

// 0.60.279 VE6 — settings changes: which keys changed, before → after, any secret redacted (a password never goes into a version history)
const SECRET = /(pass(word)?|secret|token|api[_-]?key|apikey|cookie|credential|private[_-]?key|auth|session[_-]?id|bearer)/i;
function _redact(v, key = '') {
  if (SECRET.test(key)) return v == null ? v : '[redacted]';
  if (Array.isArray(v)) return v.map(x => _redact(x));
  if (v && typeof v === 'object') { const o = {}; for (const [k, x] of Object.entries(v)) o[k] = _redact(x, k); return o; }
  return v;
}
/** objectChange(before, after) → [{ key, before, after }] for each top-level key whose value changed; secrets redacted, said */
function objectChange(before = {}, after = {}) {
  const keys = new Set([...Object.keys(before || {}), ...Object.keys(after || {})]);
  const out = [];
  for (const k of keys) {
    const b = before ? before[k] : undefined, a = after ? after[k] : undefined;
    if (JSON.stringify(b) === JSON.stringify(a)) continue;
    const secret = SECRET.test(k) || JSON.stringify(_redact(b, '')) !== JSON.stringify(b) || JSON.stringify(_redact(a, '')) !== JSON.stringify(a);
    out.push({ key: k, before: b === undefined ? null : _redact(b, k), after: a === undefined ? null : _redact(a, k), ...(secret ? { note: 'secrets redacted' } : {}) });
  }
  return out;
}

/** settingsRecorder({ kind, system, label, wait }) → (before, after) => void — one record per burst of saves (wait ms, default 2 s) */
function settingsRecorder({ kind, system, label, wait = 2000 } = {}) {
  let first = null, last = null, timer = null;
  return (before, after) => {
    if (first === null) first = JSON.parse(JSON.stringify(before || {}));
    last = JSON.parse(JSON.stringify(after || {}));
    clearTimeout(timer);
    timer = setTimeout(() => {
      const change = objectChange(first, last); first = null;
      if (!change.length) return;
      record({ kind, system, message: `${label}: ${change.map(c => c.key).slice(0, 8).join(', ')}${change.length > 8 ? ` (+${change.length - 8})` : ''} changed`, change: { keys: change } }).catch(() => {});
    }, wait);
    if (timer.unref) timer.unref();
  };
}

function pending() { return require('./nexus-client.js').pending({ systemId: 'versionium' }); }

module.exports = { record, fullChange, objectChange, settingsRecorder, pending, CAP, MODULE_ID: 'nexus.lib.versionium-record' };
