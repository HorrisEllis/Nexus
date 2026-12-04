'use strict';
/**
 * cos/ui/serve.js — COS's cockpit server (MG_D10). MG18, 0.60.337.
 * Spec: cos/spec/cos-manager.spec MOD-MG-UI-SERVE · Map: docs/2026-10-24-cos-manager-phasemap.spec MG18_the_supervisor_screen, MG_D16
 *
 * James, 2026-10-31: "okay. lets build cos ui. floating, above the event bus. all of the phases, build it. do not make this ugly, cluttered,
 * cheap, or lazy".
 *
 * Serves cos/ui's pages on 127.0.0.1 (COS_UI_PORT, default 7797) and forwards to the one endpoint, COS's manager (COS_MANAGER_URL, default
 * http://127.0.0.1:7799), so every page is same-origin and the manager needs no CORS. It forwards only what the manager's contract lists:
 * /api/cos/<route> as itself, autopilot's door routes under /ap/<route>. A POST or PATCH is forwarded only when its Origin is this server's own
 * and its Host is loopback, so no other website a person visits can restart a system through it (§4.3). It writes nothing; stopping it
 * changes nothing that runs (§5.12).
 *   node cos/ui/serve.js [--port 7797] [--manager http://127.0.0.1:7799]      → open http://127.0.0.1:7797/
 */
const http = require('http');
const fs = require('fs');
const path = require('path');

const crypto = require('crypto');
const https = require('https');

const UI = __dirname;
const CONTRACT = path.join(UI, '..', 'manager', 'contract.json');
const NETWORK = path.join(UI, '..', 'data', 'manager', 'network.json');

// 2026-12-03 — James: "first the remote accesd" (cos.anonymousservers.info, Cloudflare Access put in front of it by him the same day). A write
// through the tunnel is let in only when Cloudflare Access signed the person in: the request carries Cf-Access-Jwt-Assertion, an RS256 token
// that is checked here against the team's published keys, its audience (the Access application's AUD tag), its issuer and its expiry, and the
// write's Origin is the same public hostname it arrived on. Settings: network.json outbound.tunnel.access { team, aud: [..], hostnames: [..] }
// (Network settings, CA3). Nothing set = loopback only, as before. Node's own crypto; JavaScript because this door is JavaScript (§17.13: Emerge
// has no RSA verify yet, a gap said here).
function accessSettings(file = NETWORK) {
  try { const a = ((JSON.parse(fs.readFileSync(file, 'utf8')).outbound || {}).tunnel || {}).access || null;
    if (!a || !a.team || !Array.isArray(a.aud) || !a.aud.length || !Array.isArray(a.hostnames) || !a.hostnames.length) return null;
    return { team: String(a.team).replace(/^https?:\/\//, '').replace(/\/+$/, ''), aud: a.aud.map(String), hostnames: a.hostnames.map((h) => String(h).toLowerCase()) };
  } catch (_) { return null; }
}
const _certs = new Map();   // team → { at, keys }
function teamKeys(team, fetchJson) {
  const c = _certs.get(team); if (c && Date.now() - c.at < 3600e3) return Promise.resolve(c.keys);
  return fetchJson(`https://${team}/cdn-cgi/access/certs`).then((j) => { const keys = (j && j.keys) || []; _certs.set(team, { at: Date.now(), keys }); return keys; });
}
const getJson = (url) => new Promise((resolve, reject) => { https.get(url, { timeout: 8000 }, (r) => { let s = ''; r.on('data', (d) => (s += d)); r.on('end', () => { try { resolve(JSON.parse(s)); } catch (e) { reject(e); } }); }).on('error', reject).on('timeout', function () { this.destroy(new Error('timeout')); }); });
const b64u = (s) => Buffer.from(String(s).replace(/-/g, '+').replace(/_/g, '/'), 'base64');
/** verifyAccess(token, settings) → { ok, email?, why? }: signature by the team's key named by kid, aud, iss, exp, nbf */
async function verifyAccess(token, a, { fetchJson = getJson, now = Date.now() } = {}) {
  const parts = String(token || '').split('.'); if (parts.length !== 3) return { ok: false, why: 'no Access token' };
  let head, body; try { head = JSON.parse(b64u(parts[0])); body = JSON.parse(b64u(parts[1])); } catch (_) { return { ok: false, why: 'the Access token is unreadable' }; }
  if (head.alg !== 'RS256') return { ok: false, why: `the Access token is ${head.alg}, not RS256` };
  let keys; try { keys = await teamKeys(a.team, fetchJson); } catch (e) { return { ok: false, why: `the team's keys could not be read: ${e.message}` }; }
  const jwk = keys.find((k) => k.kid === head.kid); if (!jwk) return { ok: false, why: 'the Access token names a key the team does not publish' };
  let good = false; try { good = crypto.verify('RSA-SHA256', Buffer.from(parts[0] + '.' + parts[1]), crypto.createPublicKey({ key: jwk, format: 'jwk' }), b64u(parts[2])); } catch (_) { good = false; }
  if (!good) return { ok: false, why: 'the Access token signature does not verify' };
  const aud = Array.isArray(body.aud) ? body.aud : [body.aud];
  if (!aud.some((x) => a.aud.includes(String(x)))) return { ok: false, why: 'the Access token is for another application' };
  if (body.iss !== `https://${a.team}`) return { ok: false, why: 'the Access token is from another team' };
  const t = Math.floor(now / 1000); if (!(body.exp > t)) return { ok: false, why: 'the Access sign-in has expired' }; if (body.nbf && body.nbf > t + 60) return { ok: false, why: 'the Access token is not valid yet' };
  return { ok: true, email: body.email || null };
}
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.png': 'image/png', '.ico': 'image/x-icon' };

/** the contract's routes as matchers: { method, re } — :param one segment, * the rest */
function allowlist(contract) {
  const toRe = (p) => new RegExp('^' + p.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\/\*$/, '(?:/.+)?').replace(/:[a-zA-Z]+/g, '[^/]+') + '$');
  return {
    api: (contract.routes || []).map(r => ({ methods: String(r.method).split('|'), re: toRe(r.path) })),   // PC1 0.60.454: "GET|POST" lists several (AE6's automation route)
    door: ((contract.door && contract.door.routes) || []).map(r => ({ methods: String(r.method).split('|'), re: toRe(r.path) })),
  };
}

function createServer({ port = 7797, manager = 'http://127.0.0.1:7799', contractFile = CONTRACT, networkFile = NETWORK, fetchJson = getJson } = {}) {
  const target = new URL(manager);
  const loadAllow = () => allowlist(JSON.parse(fs.readFileSync(contractFile, 'utf8')));
  const send = (res, code, body) => { res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(body)); };
  const loopback = (h) => /^(127\.0\.0\.1|localhost|\[::1\])(:\d+)?$/.test(String(h || ''));

  function forward(req, res, upstreamPath) {
    const up = http.request({ hostname: target.hostname, port: target.port, path: upstreamPath, method: req.method,
      headers: { 'content-type': req.headers['content-type'] || 'application/json', accept: req.headers.accept || '*/*', 'x-cos-cockpit': '1' } }, (r) => {
      const h = { 'Content-Type': r.headers['content-type'] || 'application/json', 'Cache-Control': 'no-store' };
      if (r.headers['x-nexus-legacy']) h['X-Nexus-Legacy'] = r.headers['x-nexus-legacy'];
      res.writeHead(r.statusCode || 502, h);
      r.pipe(res);   // the manager's answer unchanged, a stream (the event stream included)
      req.on('close', () => { try { r.destroy(); } catch (_) {} });
    });
    up.on('error', (e) => { if (!res.headersSent) send(res, 502, { ok: false, error: `COS's manager at ${manager} did not answer: ${e.message}`, manager, down: true }); });
    if (/^(POST|PATCH|PUT)$/.test(req.method)) req.pipe(up); else up.end();
  }

  function serveStatic(req, res, p) {
    let rel = decodeURIComponent(p.replace(/^\/ui\//, '/').replace(/^\/+/, '')) || 'shell/index.html';
    if (rel === '' || rel === 'index.html') rel = 'shell/index.html';
    if (rel.endsWith('/')) rel += 'index.html';
    const file = path.resolve(UI, rel);
    if (!file.startsWith(UI + path.sep) || /(^|[\\/])\.\.([\\/]|$)/.test(rel) || path.basename(file) === 'serve.js') return send(res, 403, { ok: false, error: `outside cos/ui: ${rel}` });
    fs.readFile(file, (err, buf) => {
      if (err) return send(res, 404, { ok: false, error: `no such file: ${rel}` });
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' });
      res.end(buf);
    });
  }

  const srv = http.createServer(async (req, res) => {
    const u = new URL(req.url, 'http://x'); const p = u.pathname; const m = req.method;
    if (m !== 'GET' && m !== 'HEAD') {   // GATE-MGSV-002: a write only from this page, on this machine — or through the tunnel, signed in by Access
      const origin = req.headers.origin;
      const host = String(req.headers.host || '').toLowerCase();
      const a = req.headers['cf-access-jwt-assertion'] ? accessSettings(networkFile) : null;
      if (a && a.hostnames.includes(host)) {
        let oh = null; try { oh = origin ? new URL(origin) : null; } catch (_) {}
        if (!oh || oh.protocol !== 'https:' || oh.host.toLowerCase() !== host) return send(res, 403, { ok: false, error: `a write from ${origin || 'no origin'} is refused: only the cockpit's own pages at https://${host} may act` });
        const v = await verifyAccess(req.headers['cf-access-jwt-assertion'], a, { fetchJson });
        if (!v.ok) return send(res, 403, { ok: false, error: `a write through the tunnel is refused: ${v.why}` });
      } else {
        if (!loopback(req.headers.host)) return send(res, 403, { ok: false, error: `host ${req.headers.host} is not loopback` });
        if (!origin || !loopback(new URL(origin).host) || new URL(origin).port !== String((srv.address() && srv.address().port) || port)) /* SC5 0.60.380: the port it listens on (port 0 picks one) */ return send(res, 403, { ok: false, error: `a write from ${origin || 'no origin'} is refused: only the cockpit's own pages may act` });
      }
    }
    let allow; try { allow = loadAllow(); } catch (e) { return send(res, 500, { ok: false, error: `the manager's contract is unreadable: ${e.message}` }); }
    if (p.startsWith('/api/cos/')) {
      if (!allow.api.some(r => r.methods.includes(m) && r.re.test(p))) return send(res, 404, { ok: false, error: `${m} ${p} is not in the manager's contract` });
      return forward(req, res, p + u.search);
    }
    if (p.startsWith('/ap/')) {
      const dp = p.slice(3);
      if (!allow.door.some(r => r.methods.includes(m) && r.re.test(dp))) return send(res, 404, { ok: false, error: `${m} ${dp} is not a door route in the contract` });
      return forward(req, res, dp + u.search);
    }
    if (m !== 'GET' && m !== 'HEAD') return send(res, 405, { ok: false, error: `${m} ${p}` });
    if (p === '/' || p === '/ui' || p === '/ui/') { res.writeHead(302, { Location: '/shell/' }); return res.end(); }   // so the shell's relative links resolve
    if (p === '/favicon.ico') return serveStatic(req, res, '/core/mark.svg');
    // 2026-11-01 TV3 — the emergence page is one page with the TV's channel: its script and style are served from the kernel's folder,
    // read-only, that folder only, .js and .css only (no copy kept here)
    // 2026-11-01 UP9 — and the update popup's one script, the same way (lib/ui/update-popup/update-popup.js only)
    if (p === '/kernel/update-popup/update-popup.js') {
      return fs.readFile(path.join(UI, '..', '..', 'lib', 'ui', 'update-popup', 'update-popup.js'), (err, buf) => { if (err) return send(res, 404, { ok: false, error: 'no update popup' });
        res.writeHead(200, { 'Content-Type': TYPES['.js'], 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' }); res.end(buf); });
    }
    if (p.startsWith('/kernel/emergence/')) {
      const name = path.basename(p); const dir = path.join(UI, '..', '..', 'lib', 'ui', 'tv-shell', 'channels', 'emergence');
      if (!/^emergence\.(js|css)$/.test(name)) return send(res, 404, { ok: false, error: `not served: ${name}` });
      return fs.readFile(path.join(dir, name), (err, buf) => { if (err) return send(res, 404, { ok: false, error: `no such file: ${name}` });
        res.writeHead(200, { 'Content-Type': TYPES[path.extname(name)], 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' }); res.end(buf); });
    }
    return serveStatic(req, res, p);
  });
  return srv;
}

if (require.main === module) {
  const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
  const port = Number(arg('port', process.env.COS_UI_PORT || 7797));
  const manager = arg('manager', process.env.COS_MANAGER_URL || 'http://127.0.0.1:7799');
  createServer({ port, manager }).listen(port, '127.0.0.1', () => console.log(`[cos-ui] the cockpit on http://127.0.0.1:${port}/ → COS's manager ${manager}`));
}

module.exports = { createServer, allowlist, verifyAccess, accessSettings };
