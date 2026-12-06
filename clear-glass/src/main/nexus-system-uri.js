'use strict';
/**
 * clear-glass/src/main/nexus-system-uri.js — nexus://<system>[.<surface>][/path]: open any system through RAID
 * comp_id: clear-glass.main.nexus-system-uri
 *
 * James, 2026-11-22: "add support for nexus:// which i guess routes to raid, to open each system."
 *
 * RAID already is the resolver (raid/reasoning/resolve.eg, served by Cortex today; GET /api/raid/resolve?name=): COS hands it each system's own declared
 * addresses and it answers { ok, system, surface, url, why }. lib/nexus-uri.js is the CLOSED allowlist for the fixed routes (repo,
 * compartment, remote-desktop) and is left exactly as it is. This module is the other half: a name that is not one of those routes is
 * a system name, asked of RAID, and the address RAID returns is what Clear Glass opens. No port is ever written in a link.
 *
 *   nexus://idearium                → idearium's main address
 *   nexus://clear-glass.cmd         → that system's declared "cmd" surface
 *   nexus://idearium/some/page      → main address + /some/page
 *
 * §THREAT MODEL (same as lib/nexus-uri.js: any web page can construct and open a nexus:// link, so every link is untrusted input):
 *   - the name is checked against a strict shape BEFORE it is sent anywhere; a bad name is a rejection, never a best-effort pass-through;
 *   - no query string and no fragment is ever carried (stripped, as lib/nexus-uri.js does);
 *   - a path may not climb (..), may not be encoded, and may not start at /api — a link opens a system's pages, it does not fire its
 *     API endpoints (a GET there can have side effects);
 *   - the address RAID returns must be http(s) on loopback: a link can never make Clear Glass open a remote host.
 */

const NAME_RE = /^[a-z0-9][a-z0-9_-]{0,63}$/i;     // one system name, or one surface name
const SEG_RE  = /^[A-Za-z0-9._~-]{1,200}$/;        // one path segment, decoded
const MAX_SEGMENTS = 16;
const LOOPBACK = new Set(['127.0.0.1', 'localhost', '[::1]', '::1']);

/** parseName(uri) → { ok, system, surface, path, name } | { ok:false, error } — `name` is the exact, re-built string sent to RAID */
function parseName(uri) {
  if (typeof uri !== 'string') return { ok: false, error: 'uri must be a string' };
  const m = /^nexus:\/\/(.+)$/i.exec(uri.trim());
  if (!m) return { ok: false, error: 'not a nexus:// uri' };
  const rest = m[1].split(/[?#]/)[0].replace(/^\/+/, '');
  if (!rest) return { ok: false, error: 'no system named' };

  const slash = rest.indexOf('/');
  const head = slash === -1 ? rest : rest.slice(0, slash);
  const tail = slash === -1 ? '' : rest.slice(slash);

  const parts = head.split('.');
  if (parts.length > 2) return { ok: false, error: `'${head}': a name is <system> or <system>.<surface>` };
  const [system, surface = null] = parts;
  if (!NAME_RE.test(system)) return { ok: false, error: `'${system}' is not a valid system name` };
  if (surface !== null && !NAME_RE.test(surface)) return { ok: false, error: `'${surface}' is not a valid surface name` };

  const segs = tail.split('/').filter(Boolean);
  if (segs.length > MAX_SEGMENTS) return { ok: false, error: 'path too deep' };
  const clean = [];
  for (const raw of segs) {
    let seg;
    try { seg = decodeURIComponent(raw); } catch (_) { return { ok: false, error: 'path is not valid' }; }
    if (seg !== raw) return { ok: false, error: 'an encoded path is not accepted' };   // %2e%2e, %2f … never pass through
    if (seg === '.' || seg === '..' || !SEG_RE.test(seg)) return { ok: false, error: `path segment '${raw}' is not accepted` };
    clean.push(seg);
  }
  if (clean.length && clean[0].toLowerCase() === 'api') return { ok: false, error: 'a nexus:// link opens a system\'s pages, not its /api' };

  const path = clean.length ? '/' + clean.join('/') + (tail.endsWith('/') ? '/' : '') : '';
  return { ok: true, system, surface, path, name: system + (surface ? '.' + surface : '') + path };
}

/** isSafeTarget(url) — http(s) on loopback only */
function isSafeTarget(url) {
  try { const u = new URL(url); return (u.protocol === 'http:' || u.protocol === 'https:') && LOOPBACK.has(u.hostname); }
  catch (_) { return false; }
}

/**
 * resolveSystem(uri, { req }) → Promise<{ ok, url, system, surface, why } | { ok:false, error }>
 *   req(method, path) → Promise<{ ok, data }>   (clear-glass's _ncReq, bound to Cortex's port; injected so this is testable)
 * Never throws.
 */
async function resolveSystem(uri, { req } = {}) {
  const p = parseName(uri);
  if (!p.ok) return p;
  if (typeof req !== 'function') return { ok: false, error: 'no way to reach RAID' };
  let r;
  try { r = await req('GET', `/api/raid/resolve?name=${encodeURIComponent(p.name)}`); }
  catch (e) { return { ok: false, error: `RAID unreachable: ${e.message}` }; }
  const d = r && r.data;
  if (!d || typeof d !== 'object') return { ok: false, error: 'RAID did not answer (is Cortex up?)' };
  if (!d.ok) return { ok: false, error: `RAID: ${d.why || 'could not resolve ' + p.name}` };
  if (typeof d.url !== 'string' || !isSafeTarget(d.url)) return { ok: false, error: `RAID resolved '${p.name}' to an address that is not http(s) on loopback — not opened` };
  return { ok: true, url: d.url, system: d.system || p.system, surface: d.surface || p.surface, why: d.why || null };
}

module.exports = { parseName, isSafeTarget, resolveSystem };
