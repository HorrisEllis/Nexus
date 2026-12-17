'use strict';
/**
 * cortex/core/raid/front-door.js — RAID's front door: every request understood before anything routes it (W4 and W5 of
 * docs/2026-11-29-warp-2-constraint-relational-field-phasemap.spec; MOD-CRF-TRANSLATE, MOD-CRF-CHANNEL in warp/spec/warp-2.spec).
 * James Brooks, 2026-12-02: "why not raid? raid is the hub for inbound and outbound data." · "i want copilot to be able to recognize the
 * structure or identify the intent thats the point of the field and signal to noise" · on the coder's "it's the step they share ... building
 * it once serves both": "if you still agree, do it first" · "yes do it".
 *
 * The decision is WARP 2's (emerge/emerge/field/translate.eg: intent, signal, noise, gaps), loaded as WARP's package (its built module,
 * emerge/emerge/field/eg-build/translate.js) — WARP is to be packaged and shipped on its own (W_D3), so its user loads it; until it is a
 * package the load is by path, a named crossing. What this file adds is only I/O: what Nexus already knows, gathered as items.
 *   understand(text, { items, inputsDir }) → { intent, keywords, signal, noise, noise_count, gaps, inside, known }
 *     items: what the caller holds that RAID does not (the chat's own turns, given through the route: the chat's data stays the chat's)
 *     else RAID's own inputs from a person are the turns
 */
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');   // 2026-12-04: moved from cortex/core/raid to raid/reasoning
let WARP = null, KNOWN = { at: 0, items: [] };

function warp() {
  if (WARP) return WARP;
  const RT = require(path.join(ROOT, 'emerge', 'emerge', 'lang', 'runtime.js'));
  WARP = require(path.join(ROOT, 'emerge', 'emerge', 'field', 'eg-build', 'translate.js'))(RT.createRuntime({ file: path.join(ROOT, 'emerge', 'emerge', 'field', 'translate.eg') }));
  return WARP;
}
const plain = (v) => JSON.parse(JSON.stringify(v, (k, x) => (x instanceof Map ? Object.fromEntries(x) : x)));
const head = (f, n) => { try { const fd = fs.openSync(f, 'r'), b = Buffer.alloc(n); const k = fs.readSync(fd, b, 0, n, 0); fs.closeSync(fd); return b.slice(0, k).toString('utf8'); } catch (_) { return ''; } };
const rel = (f) => path.relative(ROOT, f).replace(/\\/g, '/');

// what Nexus already knows: its phase maps, its systems' atlases, its specs (read, not copied; kept ten minutes)
function known() {
  if (Date.now() - KNOWN.at < 600000 && KNOWN.items.length) return KNOWN.items;
  const items = [];
  try { for (const q of require('../../lib/phasemap-parse.js').phasemapPaths(ROOT).filter((x) => x.endsWith('-phasemap.spec'))) { const f = path.basename(q), p = path.join(ROOT, q), t = head(p, 1600);   // 2026-12-16: docs/ and each <system>/spec/
    const title = ((/^#\s*[^\s]+\s+[—-]+\s*(.+)$/m.exec(t) || [])[1] || f.replace(/^\d{4}-\d{2}-\d{2}-|-phasemap\.spec$/g, '').replace(/-/g, ' ')).trim();
    items.push({ id: rel(p), kind: 'map', title, text: t.replace(/\s+/g, ' ').slice(0, 900) }); } } catch (_) {}
  try { for (const f of fs.readdirSync(path.join(ROOT, 'docs', 'atlases')).filter((x) => x.endsWith('-atlas.md'))) { const p = path.join(ROOT, 'docs', 'atlases', f);
    items.push({ id: rel(p), kind: 'system', title: f.replace(/-atlas\.md$/, ''), text: head(p, 900).replace(/\s+/g, ' ') }); } } catch (_) {}
  const specs = [];
  const walk = (d, depth) => { if (depth > 3) return; let es = []; try { es = fs.readdirSync(d, { withFileTypes: true }); } catch (_) { return; }
    for (const e of es) { if (e.isDirectory()) { if (!/^(node_modules|data|phases|_archive|\.git|eg-build|test|tests)$/.test(e.name)) walk(path.join(d, e.name), depth + 1); }
      else if (e.name.endsWith('.spec') && !e.name.endsWith('-phasemap.spec')) specs.push(path.join(d, e.name)); } };
  walk(ROOT, 0);
  for (const p of specs.slice(0, 800)) { const t = head(p, 2500); const name = (/^\s*name:\s*([^\s#]+)/m.exec(t) || [])[1] || path.basename(p, '.spec');
    const purpose = ((/^\s*(?:purpose|description):\s*>?-?\s*\n?\s*(.{0,400})/m.exec(t) || [])[1] || '').replace(/\s+/g, ' ');
    items.push({ id: rel(p), kind: 'spec', title: name, text: purpose || t.replace(/\s+/g, ' ').slice(0, 400) }); }
  KNOWN = { at: Date.now(), items }; return items;
}

// RAID's own inputs from a person, as his turns (when the caller gives none)
function inputTurns(inputsDir) {
  try { const RI = require('./input.js');
    return RI.list({ dir: inputsDir, limit: 400 }).filter((x) => x && x.by === 'person' && x.text).map((x) => ({ id: x.id, kind: 'turn', title: '', text: String(x.text), at: x.at })); }
  catch (_) { return []; }
}

function understand(text, { items = null, inputsDir = null, exclude = null } = {}) {
  const given = Array.isArray(items) ? items.filter((x) => x && typeof x === 'object') : null;
  const turns = given && given.some((x) => x.kind === 'turn') ? [] : (inputsDir ? inputTurns(inputsDir) : []);
  const all = [...(given || []), ...turns.filter((t) => t.id !== exclude), ...known()];
  const n = native(String(text || ''), all);
  if (n.ok) return { ...n.reading, known: all.length, ran: 'native' };
  const r = plain(warp().translate(String(text || ''), all, {}));
  return { ...r, known: all.length, ran: 'javascript', why: n.why };
}

// 2026-12-06 — James: "i need copilot working for the chat tunnel end point and the models working". Every chat message waited on the reading
// above: over 90 s in WARP's JavaScript build, holding RAID's process (Cortex) the whole time; the same Emerge run native reads 2200 items in
// 66 ms. front-door.eg is built by emerge.exe into raid/data/bin/front-door.exe when its sources change (their hash beside it), the way
// inference builds its door; the JavaScript build stays the fallback, said in the reading (ran, why), never silent (§1.2).
const cp = require('child_process'), crypto = require('crypto');
const FD_SRC = [path.join(__dirname, 'front-door.eg'), path.join(ROOT, 'emerge', 'emerge', 'field', 'translate.eg')];
const FD_EXE = path.join(ROOT, 'raid', 'data', 'bin', 'front-door.exe'), EMERGE_EXE = path.join(ROOT, 'emerge', 'emerge', 'lang', 'native', 'bin', 'emerge.exe');
function built() {
  let h = ''; try { h = crypto.createHash('sha256').update(FD_SRC.map((f) => fs.readFileSync(f, 'utf8')).join('')).digest('hex'); } catch (e) { return { ok: false, why: 'its sources: ' + e.message }; }
  const mark = FD_EXE + '.sha256'; let was = ''; try { was = fs.readFileSync(mark, 'utf8').trim(); } catch (_) {}
  if (was === h && fs.existsSync(FD_EXE)) return { ok: true };
  if (!fs.existsSync(EMERGE_EXE)) return { ok: false, why: 'no emerge.exe at ' + EMERGE_EXE };
  fs.mkdirSync(path.dirname(FD_EXE), { recursive: true });
  const b = cp.spawnSync(EMERGE_EXE, [path.join(__dirname, 'front-door.eg'), '-o', FD_EXE, '--target', 'windows'], { cwd: ROOT, encoding: 'utf8', timeout: 120000 });
  if (b.status !== 0 || !fs.existsSync(FD_EXE)) return { ok: false, why: 'emerge.exe did not build it: ' + String(b.stderr || b.error || '').slice(0, 300) };
  fs.writeFileSync(mark, h); return { ok: true };
}
let _n = 0;
function native(text, items) {
  const b = built(); if (!b.ok) return b;
  const req = path.join(path.dirname(FD_EXE), `front-door-${process.pid}-${++_n}.in`);
  try {
    fs.writeFileSync(req, JSON.stringify({ text, items: items.map((x) => ({ id: x.id, kind: x.kind, title: x.title, text: x.text, at: x.at })) }));
    const r = cp.spawnSync(FD_EXE, [req], { cwd: ROOT, encoding: 'utf8', timeout: 20000, maxBuffer: 64 * 1024 * 1024 });
    if (r.status !== 0) return { ok: false, why: 'front-door.exe exit ' + r.status + ': ' + String(r.stderr || r.error || '').slice(0, 300) };
    return { ok: true, reading: JSON.parse(String(r.stdout).trim().split('\n').pop()) };
  } catch (e) { return { ok: false, why: 'front-door.exe: ' + e.message }; }
  finally { try { fs.unlinkSync(req); } catch (_) {} }
}

// what an input keeps of it: small, by reference (the items stay where they live)
function summary(u) {
  if (!u || u.error) return u || null;
  return { intent: u.intent, keywords: u.keywords, inside: u.inside, gaps: u.gaps,
    signal: (u.signal || []).map((x) => ({ id: x.id, kind: x.kind, title: x.title, score: x.score })), noise_count: u.noise_count, known: u.known };
}

module.exports = { understand, summary, known, MODULE_ID: 'cortex.raid.front-door' };
