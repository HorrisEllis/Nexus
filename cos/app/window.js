'use strict';
/**
 * cos/app/window.js — what COS's window shows (MG36, COS 0.3.0). Spec: cos/spec/cos-manager.spec MOD-COSA-COCKPIT-WINDOW ·
 * Map: docs/2026-10-24-cos-manager-phasemap.spec MG36_the_cockpit_is_the_window, docs/2026-11-02-cos-the-application-phasemap.spec CA_D0.
 *
 * James, 2026-11-02: "no i mean cos ui as the app. like a full orchastration application. since it's like vmware. not the old one. but maybe
 * add the old one as an manual update feature."
 *
 * The window is COS's cockpit (cos/ui, served by COS's manager on :7797) whenever it answers; until then a starting page that says what it
 * waits for. The old page (cos/app/desktop/ui) is kept as Versions & manual update. Pure: main.js wires it to Electron.
 *
 *   windowTarget({ cockpitUp, linked, started, error }) → { kind: 'cockpit' | 'starting', url?, why }
 *   cockpitUp({ port, get }) → Promise<boolean>     GET / on 127.0.0.1:<port>
 *   allowedUrl(url, port) → boolean                  the window may only show the cockpit (loopback) or its own files
 */
const http = require('http');

const COCKPIT_PORT = Number(process.env.COS_UI_PORT) || 7797;
const cockpitUrl = (port = COCKPIT_PORT) => `http://127.0.0.1:${port}/`;

function windowTarget({ cockpitUp = false, linked = null, started = null, error = null, port = COCKPIT_PORT, installing = null, installError = null } = {}) {
  if (cockpitUp) return { kind: 'cockpit', url: cockpitUrl(port), why: 'the cockpit answers' };
  // CA5 (0.6.0) — nothing linked: COS installs Nexus from GitHub itself; the step running, or why it stopped (Install Nexus tries again)
  if (!linked && installing) return { kind: 'starting', why: `installing Nexus: ${installing}`, installing: true };
  if (!linked && installError) return { kind: 'starting', why: `Nexus is not installed: ${String(installError).split('\n')[0]} — press Install Nexus to try again`, canInstall: true };
  if (!linked) return { kind: 'starting', why: 'Nexus is not installed yet: press Install Nexus (from GitHub), or link your own folder in Versions & manual update', canInstall: true };
  if (error && /not answering/.test(String(error))) return { kind: 'starting', why: `Nexus ${String(error).split('\n')[0].replace(/^nexus /, '')}`, canRestart: true };   // MG35b
  // 2026-11-27 (decoupled, his "decouple the ui from the backend so it stops doing this"): ports held by Nexus itself are not "did not start":
  // COS is running and busy; the window keeps connecting, with no button to start a second copy
  if (error && /already in use/.test(String(error))) return { kind: 'starting', why: 'COS is running but busy right now: reconnecting… (nothing to start; it opens by itself when COS answers)' };
  if (error) return { kind: 'starting', why: `Nexus did not start: ${String(error).split('\n')[0]}` };
  if (started === false) return { kind: 'starting', why: `${linked.version || 'Nexus'} is linked but not started: press Start` };
  return { kind: 'starting', why: `starting Nexus ${linked.version || ''} from ${linked.dir} — the cockpit opens here when COS's manager answers on :${port}`.replace(/\s+/g, ' ') };
}

function cockpitUp({ port = COCKPIT_PORT, timeoutMs = 1500 } = {}) {
  return new Promise((resolve) => {
    const q = http.get({ host: '127.0.0.1', port, path: '/', timeout: timeoutMs }, (r) => { r.resume(); resolve(r.statusCode >= 200 && r.statusCode < 500); });
    q.on('timeout', () => { q.destroy(); resolve(false); }); q.on('error', () => resolve(false));
  });
}

function allowedUrl(url, port = COCKPIT_PORT) {
  try { const u = new URL(url); if (u.protocol === 'file:') return true; return u.protocol === 'http:' && u.hostname === '127.0.0.1' && Number(u.port) === port; } catch (_) { return false; }
}

// CE7 (docs/2026-11-02-cos-enterprise-phasemap.spec) — James, 2026-11-02: "Also make it borderless." No Windows frame or title bar; Windows still
// draws its own minimize, maximize and close over the top right (titleBarOverlay), so snap layouts and double-click to maximize keep working.
// The page drags by its top bar (cos/ui/shell/page.css, html[data-cos-frame="none"]). frame: 'windows' is the way back (settings.frame).
const OVERLAY_HEIGHT = 40;
function frameOptions(frame = 'none') {
  if (frame === 'windows') return {};
  return { titleBarStyle: 'hidden', titleBarOverlay: { color: '#00000000', symbolColor: '#e6e8ef', height: OVERLAY_HEIGHT } };
}

// SC7 (expanded 2026-11-08) — Settings › Startup and services: COS's own startup options, named by their owner (the exe, §5.15), with the tray
// menu's words (desktop/main.js buildTray). applies: what the exe re-applies after a change (the logon task, the service), or null. The page
// draws what it is given: a switch (bool) or a choice (choices), and names none of them.
const STARTUP = Object.freeze([
  { key: 'startWithWindows', label: 'Start COS with Windows', about: 'a logon task with admin rights; or the login item, if the approval is declined', kind: 'bool', applies: 'logon' },
  { key: 'startElevated', label: 'Start with admin rights', about: 'the logon task runs with the highest privileges (one approval)', kind: 'bool', applies: 'logon' },
  { key: 'startHidden', label: 'Start in the tray', about: 'started at logon, COS goes to the tray instead of opening its window', kind: 'bool', applies: null },
  { key: 'runAsService', label: 'Run COS as a Windows service', about: 'the service COS runs COS\'s core, its supervisor, at boot (one admin approval): systems stay up with no one signed in; windowed systems start when you sign in', kind: 'bool', applies: 'service' },
  // HR2 (2026-12-20, his: "the settings in the cos settings need to be able to install, reinstall"): an act, not a setting, so nothing is kept
  { key: 'reinstallService', label: 'Reinstall the COS service', about: 'builds COS\'s core from your Nexus folder and installs the service again (one admin approval); after an update', kind: 'action', act: 'Reinstall', applies: 'service-reinstall' },
  { key: 'onClose', label: 'Closing the window', about: 'the tray keeps every system running; quitting stops what COS started', kind: 'choice', choices: [{ value: 'tray', label: 'hides it to the tray' }, { value: 'quit', label: 'quits COS' }], applies: null },
  { key: 'onMinimize', label: 'Minimizing the window', about: 'where the window goes', kind: 'choice', choices: [{ value: 'taskbar', label: 'the taskbar' }, { value: 'tray', label: 'the tray' }], applies: null },
]);
function startupOptions(settings = {}) {
  return { owner: 'cos.app', options: STARTUP.map(o => ({ ...o, value: settings[o.key] === undefined ? null : settings[o.key] })), applied: { logon: settings.logonApplied || null, service: settings.serviceApplied || null } };
}

module.exports = { startupOptions, STARTUP, windowTarget, cockpitUp, allowedUrl, cockpitUrl, frameOptions, OVERLAY_HEIGHT, COCKPIT_PORT, MODULE_ID: 'cos.app.window', VERSION: '1.0.0' };
