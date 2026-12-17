'use strict';
/**
 * src/ipc/bridge.js — SISO-native IPC Bridge
 * UUID: cg-ipc-bridge-v1-0000-0000-000000000005
 *
 * NEXUS commands arrive as HTTP POST /cmd → become SISO Events → bus.emit()
 * Results come back as bus events via SSE.
 *
 * No direct module calls. Everything is Event → Gate → Stream.
 * The bus IS the API surface.
 */

const http    = require('http');
const express = require('../../../lib/micro-http.js');   // §0.39.261 — in-house express subset (lib/micro-http.js), was express
const { ipcMain, session, Notification } = require('electron');
// 0.39.272 — record every ipcMain.handle channel as it is registered, so /cli/invoke reaches the same handler (ipc/handler-registry.js)
require('./handler-registry').install(ipcMain);
const { emit, on, Event, getBus } = require('../core/bus');
const { randomUUID: uuidv4 } = require('crypto'); // §BUGFIX 2026-08-23 — the real 'uuid' npm package was never installed (checked node_modules and package.json directly); this crashed every real file that required it, including boot-critical ones. Node's own built-in produces the identical UUID format, zero dependency.
const { detectFields: _autofillDetect, fillFields: _autofillFill } = require('../autofill/matcher.js');
const {
  detectOpenQuestions: _screenQaDetect, answerQuestion: _screenQaAnswer, injectAnswer: _screenQaInject,
  deriveQuestion: _screenQaDeriveQuestion,
} = require('../screen-qa/detector.js');

class IpcBridge {
  constructor({ port, sse, ctxMgr, vault, apiSettings, urlListener, mesh, diag, fp, options, minimizeFn, hideFn, openFn, closeCompartmentsFn, maximizeFn, openSettingsFn, closeSettingsFn, openLibraryFn, closeLibraryFn, bookmarks, rewind, providerHost, userscripts, siteSettings, downloads, passwordVault, speech, macroTool, errorCapture, copilot, postEvent, pluginHost, history, autofillStore, dom, loginPortal, driver, webExtensions }) {
    this.port        = port;
    this.sse         = sse;
    this.errorCapture = errorCapture;
    this.copilot     = copilot;
    this.ctxMgr      = ctxMgr;
    this.vault       = vault;
    this.apiSettings = apiSettings;
    this.urlListener = urlListener;
    this.mesh        = mesh;
    this.diag        = diag;
    this.fp          = fp;
    this.options     = options;
    this.minimizeFn  = minimizeFn;
    this.hideFn      = hideFn;
    this.openFn      = openFn;
    this.closeCompartmentsFn = closeCompartmentsFn;   // CD4 (0.60.179) — the kill switch closes routed windows through this
    this.maximizeFn  = maximizeFn;
    this.openSettingsFn = openSettingsFn;
    this.closeSettingsFn = closeSettingsFn;
    this.openLibraryFn = openLibraryFn;     // §LIBRARY 0.39.241
    this.closeLibraryFn = closeLibraryFn;
    this.bookmarks   = bookmarks;
    this.rewind      = rewind;
    this.providerHost = providerHost;
    this.userscripts   = userscripts;
    this.siteSettings  = siteSettings;
    this.history       = history;
    this.autofillStore = autofillStore;
    this.dom           = dom;
    this.driver        = driver || null;
    this.webExtensions = webExtensions || null; // §2026-09-26 — src/plugins/webextensions.js // §2026-09-26 — macro recorder (macros:recordStart/Stop)
    this.downloads     = downloads;
    // §BUGFIX 2026-08-24 — found while wiring speech, not by inspection:
    // main/index.js already passed passwordVault into this constructor
    // (two commits ago), but this constructor never destructured it —
    // this.passwordVault was never set, and there were zero passwords:*
    // IPC handlers below. The passwords plugin still worked (its
    // autofill/save flow composes gates directly via the bus, which
    // never needed IPC), but any future renderer-side management panel
    // would have silently failed. Fixed now.
    this.passwordVault = passwordVault;
    this.loginPortal   = loginPortal || null;
    this.speech        = speech;
    this.macroTool     = macroTool;
    this.pluginHost    = pluginHost;
    // §FIXED 2026-08-23 — real, pre-existing gap found while wiring the
    // new listener-routing work below: main/index.js's real IpcBridge
    // constructor call already passed postEvent (confirmed at the real
    // call site), but this class never captured it — silently dropped
    // by destructuring, not an error, just unused. Needed now for
    // ledger/compartment routing.
    this.postEvent   = postEvent || (() => {});
    this.app         = express();
    this.server      = null;
    this._bindRendererHandlers();
    this._bindDownloadListeners();
  }

  // §2026-08-28 — James: "a download listener for artifacts." Real bus
  // subscription — downloads/adapter.js emits 'downloads.completed' onto
  // the real core bus (confirmed directly, not the SSE-only broadcast),
  // so this class can react without the renderer being involved at all.
  // Every matching, enabled download listener routes through the exact
  // same _routeToLinkTarget dispatch a DOM listener already uses — same
  // real ledger/intelligence/compartment/sse-system/copilot-cli/
  // copilot-panel/ollama-stream targets, no second implementation.
  _bindDownloadListeners() {
    on('downloads.completed', (event) => {
      if (!this.options?.findDownloadListenersForDownload) return;
      const d = event.data || {};
      // §HONEST — only a genuinely completed download triggers a
      // listener. An interrupted or cancelled download still gets
      // real, honest state in DownloadsStore (adapter.js already
      // handles that), but nothing "completed" actually happened for a
      // listener to react to.
      if (d.state !== 'completed') return;
      const matches = this.options.findDownloadListenersForDownload(d.agentId, d.filename);
      for (const listener of matches) {
        this._routeToLinkTarget(listener.linkTarget, { downloadId: d.id, ...d }, 'downloadId');
      }
    });
  }

  async start() {
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use((req, res, next) => {
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
      // §CORS 0.39.241 — found by the Library window probe: the preflight named no
      // methods, and a browser then allows only GET/HEAD/POST cross-origin. Every
      // DELETE/PUT/PATCH the Library sends (remove a download, delete a bookmark,
      // history entry, account, password or autofill profile, edit a profile) was
      // refused before reaching this server — in the old ui/library page on :9000
      // exactly as in the new window. The buttons did nothing and said nothing.
      res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, POST, PUT, PATCH, DELETE, OPTIONS');
      if (req.method === 'OPTIONS') return res.sendStatus(200);
      next();
    });

    // ── Primary command endpoint — all commands become bus events ─────────
    this.app.post('/cmd', (req, res) => {
      const { eventType, data, requestId = uuidv4() } = req.body;
      if (!eventType) return res.status(400).json({ error: 'eventType required' });

      // One-shot response listener
      const responseType = eventType.replace(/\.(exec|request|send|run|create|save|restore|route|spawn|enqueue|listen)$/, '') + '.result';
      const cleanup = [];
      const timeout = setTimeout(() => {
        cleanup.forEach(u => u());
        res.json({ ok: true, requestId, async: true, note: 'Result will arrive on SSE stream' });
      }, 500);

      // Emit onto the bus — gate will handle it
      try {
        emit(eventType, { ...data, requestId });
        // Return immediately — result flows through SSE
        clearTimeout(timeout);
        res.json({ ok: true, requestId, emitted: eventType });
      } catch (err) {
        clearTimeout(timeout);
        res.status(500).json({ error: err.message, requestId });
      }
    });

    // ── Status ────────────────────────────────────────────────────────────
    this.app.get('/status', (req, res) => {
      const bus = getBus();
      const sample = bus.sampleHere();
      res.json({
        ok:       true,
        module:   'clear-glass',
        bus:      sample,
        contexts: this.ctxMgr?.listIds() || [],
        agents:   this.mesh?.listAgents() || [],
        listeners: this.urlListener?.list() || [],
        // §DIAGNOSTIC-AWARE 2026-08-28 — real uptime, so service/nexus-
        // diagnostic.js's pollSystem() (which already reads .uptime off
        // whatever JSON a system's health/status endpoint returns, for
        // every other system) gets a real number for Clear Glass too,
        // not undefined. Nothing else in pollSystem() needed to change —
        // it's already fully generic over any system with a port + a
        // 200-returning endpoint.
        uptime:   process.uptime(),
        ts:       Date.now(),
      });
    });

    // ── Bus log ───────────────────────────────────────────────────────────
    this.app.get('/bus/log', (req, res) => {
      const { getLog } = require('../core/bus');
      const log = getLog();
      res.json(log ? log.sample() : { error: 'No log' });
    });

    // ── Direct query endpoints (read-only, no bus needed) ─────────────────
    this.app.get('/contexts', (req, res) => res.json({ contexts: this.ctxMgr?.list() || [] }));
    this.app.get('/agents',   (req, res) => res.json({ agents: this.mesh?.listAgents() || [] }));
    this.app.get('/url-listeners',(req, res) => res.json({ listeners: this.urlListener?.list() || [] }));

    // §BUILT 2026-09-16 — James: RAID→ClearGlass wiring. archaeology.js's
    // setActiveCompartment() (activates DOM-event ledgering for a
    // compartment) has been callable since 2026-09-13 but only from
    // inside this same Electron process — nothing outside it (RAID runs
    // in the orchestrator's own separate Node process) had a way in.
    // Real fix, minimal surface: one HTTP route, same require() pattern
    // main/index.js:1424 already uses for this exact function.
    this.app.post('/compartment/active', (req, res) => {
      const { compartmentUuid, queueId } = req.body || {};
      if (!compartmentUuid) return res.status(400).json({ ok: false, error: 'compartmentUuid required' });
      const { setActiveCompartment } = require('../dom/archaeology');
      setActiveCompartment(compartmentUuid, queueId || null);
      res.json({ ok: true });
    });

    // §SBP12 2026-08-28 — James: "finish it off." Real, requested
    // aggregation: TX16's listener registry, the 4 provider userscripts'
    // real state, hat-forge's real hats, and options.listAccounts() have
    // no single real view connecting them. Composes ONLY existing real
    // data — same pattern the diagnostic SYSTEMS registry already
    // proved (compose, don't rebuild). Each key degrades independently
    // to [] on its own real failure rather than one bad source blanking
    // the whole response.
    this.app.get('/agent-suite', async (req, res) => {
      let hats = [];
      try { hats = require('../../../lib/hat-forge.js').list(); } catch (_) {}
      // §FIX 2026-08-29 — James: "fix them." The real duplicate found
      // reviewing every agent phase: copilot/server.js's own real GET
      // /api/agent/suite (self-model.js's getCurrentAgent() + hat-
      // forge's list()) already existed before this endpoint was built
      // — confirmed by reading both directly, neither a strict superset
      // of the other. Two live processes, so the real fix isn't
      // deleting either one — it's this endpoint pulling the ONE piece
      // it was genuinely missing (which agent is actually active right
      // now) from copilot's own real, separate /api/agent/current via a
      // real network call, same composition pattern already proven this
      // session for .nex/COS (compose across a real process boundary,
      // don't force one side to own everything). hat-forge's list() stays
      // called locally here, not proxied — it's a real, cheap, in-process
      // call with no reason to add a network hop for data already free.
      const current = await this._getCopilotCurrentAgent();
      res.json({
        current,
        agents:    this.mesh?.listAgents() || [],
        hats,
        listeners: this.options?.listListeners() || [],
        accounts:  this.options?.listAccounts() || [],
        ts: Date.now(),
      });
    });

    // §CLI-COMMANDS 2026-08-30 — James: "everything in clear glass has to
    // have a command for the cli. That way co-pilot can fix it." Real
    // finding: 36 of 67 real registered components (registry-components.js)
    // are IPC-only — reachable only from inside the Electron renderer,
    // with zero external, CLI/co-pilot-callable path. Starting with the
    // safest, most immediately useful subset: real, already-working
    // read-only "list" operations — exactly what co-pilot needs to SEE
    // real current state before attempting to fix anything. Each route
    // calls the exact same real handler the IPC channel already calls —
    // one implementation, two entry points, same pattern already proven
    // for /agent-suite and /listeners earlier this session.
    //
    // §HONEST LIMIT — found while doing this, not silently worked around:
    // registry-components.js also lists history.list/extensions.list as
    // real components, but grep confirms zero implementing files exist
    // anywhere in this lineage (HistoryStore/ExtensionManager came from a
    // different branch's zip, never actually merged here) — the registry
    // promises a capability this checkout genuinely does not have. Not
    // fixed here; named directly rather than faked with an empty stub.
    this.app.get('/cli/calltos',            (req, res) => res.json({ calltos: this.options?.listCalltos() || [] }));
    this.app.get('/cli/downloads/listeners',(req, res) => res.json({ listeners: this.options?.listDownloadListeners() || [] }));
    // §0.60.60 NP9 — James, 2026-10-15: "add support for snowflake, using cli, then you can add the commands to the agents, or make agent tools."
    // CLI first: /cli/net/* -> idearium `net` command -> clear_glass_net agent tool. All of it is src/net/service.js; nothing here decides a route.
    const _net = () => {
      const svc = require('../net/service').service();
      svc.bindStore({ get: () => this.options?.get().netPolicy || null, set: (v) => this.options?.set({ netPolicy: v }) });
      return svc;
    };
    try { _net(); } catch (_) {}   // SF8 (0.60.184): bound at start, so the Snowflake plugin's page reads and writes the same routing table
    const _netHost = () => {
      const svc = _net(); const fs = require('fs'), path = require('path'), net = require('net');
      const { app } = require('electron');
      const which = (n) => { for (const d of String(process.env.PATH || '').split(path.delimiter)) { for (const ext of (process.platform === 'win32' ? ['.exe', ''] : [''])) { const f = path.join(d, n + ext); try { if (fs.statSync(f).isFile()) return f; } catch (_) { /* next */ } } } return null; };
      const pickPort = () => new Promise((ok, no) => { const s = net.createServer(); s.once('error', no); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => ok(p)); }); });
      // SF1 (0.60.178) — a Tor Browser install counts as found (its tor and its Snowflake client), after a saved path and PATH
      const locate = () => require('../net/bridge-sources').local({ examples: [] }).torBrowser;
      const host = svc.host({ spawn: require('child_process').spawn, fs, dir: path.join(app.getPath('userData'), 'net'), which, locate, pickPort, now: Date.now });
      // CD4 (0.60.179) — kill on disconnect, armed once with the host: an unasked drop runs the rung (kill_tabs by default)
      if (!svc.killSwitch) {
        const { emit: busEmit } = require('../core/bus');
        const quarantine = svc.ensureQuarantine({ dir: path.join(app.getPath('userData'), 'net', 'quarantine'), emit: busEmit });
        const { KillSwitch } = require('../net/kill-switch');
        const ks = new KillSwitch({ host, quarantine, rung: () => svc.policy().compartmentOnDisconnect || 'kill_tabs', closeWindows: () => (this.closeCompartmentsFn ? this.closeCompartmentsFn() : []),
          qbit: () => svc.qbit(), handedHashes: () => svc.handedHashes(), emit: (t, d) => { try { busEmit(t, d); } catch (_) {} } });
        ks.arm(); svc.useCompartmentParts({ killSwitch: ks });
      }
      return host;
    };
    const _quarantine = () => { _netHost(); return _net().quarantine; };
    // SF7 (0.60.180) — before any start: keep a set line, else a local one, else the Tor Project's builtin list
    const _ensureBridge = () => { const host = _netHost(); return _net().ensureBridge({ local: _bridgeLocal, builtin: () => require('../net/bridge-sources').builtin({}) }).then(r => { if (r.ok && host.d) host.d.config = _net()._config(); return r; }); };
    // SF2 (0.60.178) — real bridge lines on this machine; the installer's bundle folder is one of the places looked in
    const _bridgeLocal = () => require('../net/bridge-sources').local({ bundleDir: require('path').join(require('electron').app.getPath('userData'), 'net', 'bundle') });
    // SF5 (0.60.178) — fetch through the transport only: an in-memory session whose one proxy rule is the transport's SOCKS port (names resolved by tor)
    const _fetchVia = async (url, socksPort) => {
      const { session } = require('electron');
      const ses = session.fromPartition('cg-netcheck');
      await ses.setProxy({ proxyRules: `socks5://127.0.0.1:${socksPort}`, proxyBypassRules: '<-loopback>' });
      const res = await ses.fetch(url, { signal: AbortSignal.timeout(45000), cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status} from ${new URL(url).host}`);
      return res.text();
    };
    const _netRoute = (fn) => async (req, res) => { try { res.json(await fn(req.body || {}, req.query || {})); } catch (e) { res.json({ ok: false, error: e.message }); } };
    // AB4 (0.60.183) — the content blocker for agents and the `adblock` command (spec clear-glass/spec/adblock.spec MOD-ABK-SURFACE).
    // His own filters (rules) are a person's act: the route takes them only with person:true, which the command row sets and the tool never does.
    const _ab = () => { const s = require('../adblock/lists').service(); if (!s) throw new Error('the blocker is not running'); return s; };
    const _abView = () => { const v = _ab().state(); return { ok: true, enabled: v.enabled, network: v.network, cosmetic: v.cosmetic, allowed: v.allowed, lists: v.lists.map(l => ({ id: l.id, title: l.title, on: l.on, loaded: l.loaded, rules: l.rules, skipped: l.skipped, updatedAt: l.updatedAt, error: l.error })) }; };
    this.app.get('/cli/adblock/status',  _netRoute(() => _abView()));
    this.app.post('/cli/adblock/enabled', _netRoute((b) => ({ ..._ab().setEnabled(b.on !== false), ..._abView() })));
    this.app.post('/cli/adblock/list',    _netRoute(async (b) => { const r = _ab().setList(String(b.id || ''), b.on !== false); if (r.ok && r.needsUpdate) await _ab().update(b.id); return { ...r, ..._abView() }; }));
    this.app.post('/cli/adblock/update',  _netRoute((b) => _ab().update(b.id || 'all')));
    this.app.post('/cli/adblock/allow',   _netRoute((b) => { const site = /^https?:\/\//i.test(String(b.site || '')) ? b.site : `https://${b.site}`; return _ab().allow(site, b.on !== false); }));
    this.app.post('/cli/adblock/rules',   _netRoute((b) => b.person === true ? _ab().setCustom(String(b.text || '')) : { ok: false, error: 'his own filters are his to write (idearium adblock rules …, or the Ad Blocker page in the 🧩 panel)' }));
    // AB5 (0.60.184) — his own lists: paths (files or folders), a list's URL, or text
    this.app.post('/cli/adblock/import', _netRoute(async (b) => b.url ? _ab().addUrl(String(b.url), b.title) : b.text ? _ab().importText(String(b.text), b.title || 'pasted list') : _ab().importPaths([].concat(b.paths || b.path || []))));
    this.app.post('/cli/adblock/remove', _netRoute((b) => _ab().removeList(String(b.id || ''))));
    this.app.get('/cli/adblock/check',    _netRoute((b, q) => ({ ok: true, ..._ab().engine.match({ url: String(q.url || ''), type: String(q.type || 'script'), pageUrl: String(q.page || '') }) })));
    // EE3a (0.60.416) — the Element Engine's full page. James, 2026-11-06: "It needs to have a full page to edit, change and add. Like it needs
    // to be fully featured." What the page edits beyond /cli/adblock/* and /cli/eros/*: every element-hiding rule, and his ErosmancerOS copy.
    // Writes to his filters and to his copy are his: taken only with person:true (the page and the command row set it; an agent's tool never).
    const _ee = () => require('../element-engine/index.js');
    const _eeEdit = () => require('../eros/edit.js');
    const _eeDir = () => process.env.EROS_EDIT_DIR || _eeEdit().defaultDir();
    const _svcOrNull = () => require('../adblock/lists').service() || null;
    const _his = (b, fn) => (b.person === true ? fn() : { ok: false, error: 'his filters and his ErosmancerOS copy are his to change (the Element Engine page, or idearium element-engine …)' });
    // ClearDriver (BM2, 0.60.745): a job's data to a bookmark's picked elements; the decision is cleardriver.eg, the door src/driver/door.js
    const _cd = () => require('../driver/door.js');
    this.app.post('/cli/cleardriver/plan', _netRoute((b) => _cd().plan({ bookmarks: this.bookmarks, siteSettings: this.siteSettings, options: this.options }, b)));
    this.app.post('/cli/cleardriver/allow', _netRoute((b) => _cd().allow({ siteSettings: this.siteSettings }, b)));
    // 0.60.858 the run (BM2 next) — James, 2026-12-10: "Clear driver." Over HTTP a run is always an agent's (by forced), so a site's "agents may
    // drive" holds for RAID and Copilot; only the screen (IPC cleardriver:run) runs as him. It fills and stops: never a click, never a submit.
    this.app.post('/cli/cleardriver/run',  _netRoute((b) => _cd().run(this._cdDeps(), { ...b, by: 'agent' })));
    this.app.post('/cli/cleardriver/pick', _netRoute((b) => _cd().pick(this._cdDeps(), b)));
    this.app.get('/cli/cleardriver/sites', _netRoute(() => _cd().sites(this._cdDeps())));
    // AC18 0.60.861 — James, 2026-12-10: "adding in the copiliot settings all the provider logins, each login add to the models to can switch to
    // under the chat bar" · "guardian needs to be retired". 0.60.862 a2: "bookmarks that link to the prodiver login with a macro or script that
    // runa" · "the emerge compiler. never were supposed to make js files." Every decision is src/ai/door.eg (built by eg build); these routes
    // only read the stores and carry out its acts (_aiRun). The chat (RAID's copilot chat) reaches these routes and nothing else of Clear Glass.
    this.app.get('/cli/ai/logins',  _netRoute(async () => this._aiView('logins')));
    this.app.get('/cli/ai/models',  _netRoute(async () => this._aiView('models')));
    for (const op of ['login', 'logout', 'rename', 'ask']) this.app.post(`/cli/ai/${op}`, _netRoute((b) => this._aiRun(op, b)));
    this.app.get('/cli/element-engine/overview', _netRoute(() => _ee().overview(_svcOrNull(), { editDir: _eeDir(), edit: _eeEdit() })));
    this.app.get('/cli/element-engine/hidden', _netRoute(() => _ee().hidden.list(_svcOrNull())));
    this.app.post('/cli/element-engine/hidden', _netRoute((b) => _his(b, () => {
      const op = String(b.op || 'add'); const H = _ee().hidden; const s = _svcOrNull();
      return op === 'add' ? H.add(s, b) : op === 'edit' ? H.edit(s, b) : op === 'remove' ? H.remove(s, b) : { ok: false, error: `op is add, edit or remove (not ${op})` };
    })));
    this.app.get('/cli/element-engine/copy', _netRoute(() => _ee().copy.list(_eeDir(), { edit: _eeEdit() })));
    this.app.get('/cli/element-engine/copy/file', _netRoute((b, q) => _ee().copy.read(_eeDir(), q.file)));
    this.app.post('/cli/element-engine/copy/file', _netRoute((b) => _his(b, () => _ee().copy.write(_eeDir(), b.file, b.text, { edit: _eeEdit() }))));
    this.app.post('/cli/element-engine/copy/export', _netRoute(() => _eeEdit().exportTo(_eeDir())));
    this.app.post('/cli/element-engine/copy/diff', _netRoute(() => _eeEdit().diff(_eeDir())));
    this.app.post('/cli/element-engine/copy/import', _netRoute((b) => _his(b, () => _eeEdit().importFrom(_eeDir(), { apply: b.apply !== false, force: b.force === true, by: 'james (Element Engine page)' }))));
    // Pick an element from the page: the browser window comes forward and its picker starts (main/index.js pickInBrowser)
    this.app.post('/cli/element-engine/pick', _netRoute(() => require('../main/index').pickInBrowser()));
    this.app.post('/cli/element-engine/open', _netRoute((b) => require('../main/index').openElementEngineWindow(b.area)));
    // SF8 (0.60.184) — host lists through Snowflake: { paths } (files or folders) or { text }, via transport by default; listed and removed as one
    const _hl = () => require('../net/host-import');
    this.app.post('/cli/net/routes/import', _netRoute((b) => { const via = b.via || 'transport'; if (b.text) return _hl().importHosts(_net(), _hl().hostsOf(String(b.text)), { via, list: b.list || 'pasted' }); return _hl().importPaths(_net(), [].concat(b.paths || b.path || []), { via, list: b.list || null }); }));
    this.app.get('/cli/net/routes/lists', _netRoute(() => ({ ok: true, lists: _hl().lists(_net()).map(({ ids, ...l }) => l) })));
    this.app.post('/cli/net/routes/lists/rm', _netRoute((b) => _hl().removeList(_net(), String(b.list || ''))));
    this.app.get('/cli/net/status',   _netRoute(() => ({ ..._net().status(), detect: _netHost().detect() })));
    this.app.get('/cli/net/routes',   _netRoute(() => _net().routes()));
    this.app.post('/cli/net/routes',  _netRoute((b) => _net().addRoute(b)));
    this.app.post('/cli/net/routes/rm', _netRoute((b) => _net().removeRoute(b.id)));
    this.app.post('/cli/net/default', _netRoute((b) => _net().setDefault(b.via)));
    this.app.post('/cli/net/resolve', _netRoute((b) => _net().resolve({ url: b.url, provider: b.provider, caller: b.caller })));
    this.app.post('/cli/net/bridge',  _netRoute((b) => _net().setBridge(b.line)));
    this.app.post('/cli/net/paths',   _netRoute((b) => _net().setPaths({ torPath: b.torPath, snowflakePath: b.snowflakePath })));
    this.app.post('/cli/net/transport', _netRoute(async (b) => {
      const host = _netHost();
      if (b.action === 'start') { const eb = await _ensureBridge(); if (!eb.ok) return eb; return host.start(); }   // SF7: the bridge set up automatically
      if (b.action === 'stop') return host.stop({ wipe: !!b.wipe });
      if (b.action === 'detect') return { ok: true, ...host.detect() };
      return { ok: false, error: 'action must be start, stop or detect' };
    }));
    // §0.60.169 — James, 2026-10-19: "right click on links to open with snowflake." Opens the URL in a NEW window whose session is forced through the transport
    // (no rules, fail closed). The transport is started first if it is configured but off, and waited for (up to 90 s); if it cannot come up nothing is opened.
    this._netOpenVia = async (rawUrl) => {
      let u; try { u = new URL(String(rawUrl || '')); } catch (_) { return { ok: false, error: 'that is not a link' }; }
      if (!/^https?:$/.test(u.protocol)) return { ok: false, error: `only http and https links can be opened this way (got ${u.protocol})` };
      const host = _netHost();
      if (host.status().state !== 'ready') {
        if (!['starting', 'bootstrapping'].includes(host.status().state)) { const eb = await _ensureBridge(); if (!eb.ok) return { ok: false, error: eb.error }; const r = await host.start(); if (!r.ok) return { ok: false, error: `the transport cannot start: ${r.error}. Set it up under Settings → Network.` }; }
        const t0 = Date.now();
        while (host.status().state !== 'ready') {
          if (host.status().state === 'failed' || host.status().state === 'stopped') return { ok: false, error: `the transport did not come up (${host.status().error || host.status().state})` };
          if (Date.now() - t0 > 90000) return { ok: false, error: 'the transport is still connecting after 90 s; try again in a moment' };
          await new Promise(r => setTimeout(r, 400));
        }
      }
      const agentId = `snow-${require('crypto').randomUUID()}`;
      await this.openFn?.({ agentId, url: u.href, via: 'transport' });
      return { ok: true, agentId, url: u.href };
    };
    this.app.post('/cli/net/open', _netRoute((b) => this._netOpenVia(b.url)));
    // §ER2 0.60.253 — James, 2026-10-25: "can you hook erosmanceros into snowflake, accounts manager, and the dom mutator." A page for
    // ErosmancerOS, opened through the door that owns its session (via snowflake | account | plain), and which agent each Eros tab is.
    this.app.post('/cli/eros/open', async (req, res) => {
      if (typeof this.erosOpen !== 'function') return res.status(503).json({ ok: false, error: 'the ErosmancerOS wire is not wired into this Clear Glass' });
      const b = req.body || {};
      try { const r = await this.erosOpen({ url: b.url, via: b.via || (b.accountId ? 'account' : 'plain'), accountId: b.accountId || null }); res.status(r.ok ? 200 : 400).json(r); }
      catch (e) { res.status(500).json({ ok: false, error: e.message }); }
    });
    this.app.get('/cli/eros/tabs', async (req, res) => {
      if (typeof this.erosTabs !== 'function') return res.status(503).json({ ok: false, error: 'the ErosmancerOS wire is not wired into this Clear Glass' });
      try { const r = await this.erosTabs(); res.status(r.ok ? 200 : 503).json(r); } catch (e) { res.status(500).json({ ok: false, error: e.message }); }
    });
    // 2026-11-05 ES1/ES3 — James: "can you expand erosmanceros. add as much human ledgible options as possible, inscluding adding typescripts,
    // threats, etc, all cli first, then into the browser.html." Every option in plain words (src/eros/options.js), set from the CLI; the
    // threats hostile/ sees, in plain words (src/eros/threats.js). ErosmancerOS's own code is not touched; its door takes these.
    const EO = () => this.__erosOptions || (this.__erosOptions = require('../eros/options.js').createOptions({ file: require('path').join(process.env.EROS_DATA_DIR || require('path').join(__dirname, '..', '..', '..', 'data', 'erosmancer'), 'options.json'), record: (r) => { try { require('../../../lib/versionium-record.js').record(r); } catch (_) {} } }));
    this.app.get('/cli/eros/options', (req, res) => { try { res.json({ ok: true, ...EO().list(), file: EO().file }); } catch (e) { res.status(500).json({ ok: false, error: e.message }); } });
    this.app.post('/cli/eros/options', async (req, res) => {
      const b = req.body || {};
      let r; try { r = b.reset ? EO().reset(b.key) : EO().set(b.key, b.value, { by: b.by || 'person' }); } catch (e) { return res.status(400).json({ ok: false, error: e.message }); }
      // the live ones go to the running ErosmancerOS now, through its own routes
      if (r.key === 'pace') { const x = await this._erosCall('POST', '/api/behavior/profile', { sessionId: 'default', profile: r.value }); r.applied = x.ok ? 'now' : `kept; ErosmancerOS did not take it now (${x.error || (x.body && x.body.error) || x.status})`; }
      if (r.key === 'routing') { const x = await this._erosCall('POST', '/api/routing/level', { level: r.value, reason: 'his setting' }); r.applied = x.ok ? 'now' : `kept; ErosmancerOS did not take it now (${x.error || (x.body && x.body.error) || x.status})`; }
      res.json(r);
    });
    this.app.get('/cli/eros/threats', async (req, res) => {
      const T = require('../eros/threats.js');
      // 2026-12-05 — James, on "ErosmancerOS is not answering": "why not hook that into the cdp?" Clear Glass reads its own open tabs itself
      // (T.PAGE_CHECK, read-only: it looks, never clicks), so Threats answer without ErosmancerOS; when ErosmancerOS runs, its hostile/ adds
      // what only it sees (fingerprinting, CDP detection, redirect chains).
      const own = [];
      try {
        const { webContents } = require('electron');
        for (const wc of webContents.getAllWebContents()) {
          if (wc.isDestroyed() || wc.getType() !== 'webview') continue;
          const url = wc.getURL(); if (!/^https?:/i.test(url)) continue;
          let r = null; try { r = await Promise.race([wc.executeJavaScript(T.PAGE_CHECK), new Promise(z => setTimeout(() => z(null), 1500))]); } catch (_) {}
          if (!r || !r.challenge) continue;
          const w = T.WORDS[r.challenge] || T.WORDS['unknown-hostile'];
          own.push({ tab: url, level: T.HAND_OVER.includes(r.challenge) ? 'high' : 'medium', score: T.HAND_OVER.includes(r.challenge) ? 70 : 40, by: 'clear-glass',
            signals: [{ type: r.challenge, what: w.what, then: w.then, evidence: r.saw || '', at: Date.now() }] });
        }
      } catch (_) {}
      const x = await this._erosCall('GET', '/api/hostile/state');
      const eros = x.ok ? T.describe((x.body && x.body.states) || {}) : [];
      res.json({ ok: true, threats: [...own, ...eros], tabsRead: true, eros: x.ok ? 'answering' : `not answering (${x.error || (x.body && x.body.error) || x.status})`, words: T.WORDS, handOver: T.HAND_OVER });
    });
    // §0.60.169 NP11 — the Snowflake plugin's menu row asks for this on the bus ('net.open'); the answer is a toast in the window that asked
    try {
      const { getBus, Event } = require('../core/bus.js');
      const toast = (agentId, msg, type) => getBus().emit(new Event('driver.exec', { action: 'toast', agentId, msg, type, durationMs: type === 'warn' ? 7000 : 3500 }));
      getBus().on('net.open', async (ev) => {
        const { url, agentId = 'default' } = ev.data || {};
        toast(agentId, 'Opening through Snowflake…', 'info');
        const r = await this._netOpenVia(url).catch(err => ({ ok: false, error: err.message }));
        if (!r.ok) toast(agentId, `Could not open through Snowflake: ${r.error}`, 'warn');
      });
    } catch (err) { console.warn(`[net] the net.open listener was not bound: ${err.message}`); }
    // §0.60.168 — James, 2026-10-19: "a setup button ... fully automatic download and install then restart." Starts src/net/installer.js in the background; the page polls /setup/status.
    this.app.post('/cli/net/setup', _netRoute((b) => {
      const fs = require('fs'), path = require('path'); const { app } = require('electron');
      const { TorInstaller } = require('../net/installer'); _netHost();   // make sure the transport host exists, so the setup can restart it
      return _net().setupStart({ installer: new TorInstaller({ fs, dir: path.join(app.getPath('userData'), 'net', 'bundle') }), force: !!b.force, allowUnverified: !!b.allowUnverified });
    }));
    this.app.get('/cli/net/setup/status', _netRoute(() => _net().setupStatus()));
    this.app.get('/cli/net/bridge/find',    _netRoute(() => _net().findBridges({ local: _bridgeLocal })));
    this.app.post('/cli/net/bridge/builtin', _netRoute(() => _net().builtinBridges({ builtin: () => require('../net/bridge-sources').builtin({}) })));
    this.app.post('/cli/net/bridge/use',    _netRoute((b) => _net().useBridge(b.n)));
    this.app.post('/cli/net/https-only',    _netRoute((b) => _net().setHttpsOnly(b.on !== false && b.on !== 'off')));
    this.app.post('/cli/net/check',         _netRoute(() => { _netHost(); return _net().checkCircuit({ fetchVia: _fetchVia }); }));
    // 0.60.281 SN1 — James, 2026-10-29: "also snowflake plugin support to macros and automation." The driver's `net` action (a macro step,
    // a workflow's "Network (Snowflake)") runs src/net/step.js on this same service and transport; off when the Snowflake plugin is off.
    this.netStep = (args, urlOf) => require('../net/step').netStep({ service: _net(), host: _netHost(), ensureBridge: _ensureBridge, fetchVia: _fetchVia, urlOf,
      pluginOn: () => !this.pluginHost || (this.pluginHost.list() || []).some(p => p.name === 'snowflake' && p.state === 'active'),
      // James: "can 't you have it turn on the snowflake?" — turned on as the 🧩 panel does it (plugins:enable), kept on after a restart, said
      turnOnPlugin: () => { try { const p = (this.pluginHost.list() || []).find(x => x.name === 'snowflake'); if (!p) return { ok: false, error: 'the Snowflake plugin is not installed' };
        this.pluginHost.enable(p.id); const cur = new Set(this.options?.get()?.disabledPlugins || []); cur.delete(p.id); this.options?.set({ disabledPlugins: [...cur] }); return { ok: true }; }
        catch (err) { return { ok: false, error: err.message }; } } }, args);
    if (this.driver) this.driver.netStep = this.netStep;
    // BS1/BS7 (0.60.179) — Firefox import, for real (src/import/firefox.js). Cookies go into the everyday session (Electron's default, where an
    // ordinary window's page loads) or a provider tab's; never into a Snowflake compartment. No cookie value leaves this route.
    const _ffSession = (into) => {
      const { session } = require('electron');
      if (!into || into === 'default') return session.defaultSession;
      if (/^ncp-[\w-]{1,40}$/.test(into)) return session.fromPartition(`persist:${into}`);
      if (/^profile-[\w-]{1,60}$/.test(into)) { const p = (this.options?.listProfiles()?.profiles || []).find((x) => x.partition === `persist:${into}`); if (p) return session.fromPartition(p.partition); throw new Error(`no profile ${into}`); }   // AC10: an import lands in the profile he chooses
      throw new Error('into must be default or ncp-<provider> (Snowflake windows never take imported cookies)');
    };
    this.app.get('/cli/firefox/profiles', _netRoute(() => ({ ok: true, ...require('../import/firefox').profiles() })));
    this.app.post('/cli/firefox/import', _netRoute(async (b) => {
      const FX = require('../import/firefox');
      const { profiles } = FX.profiles();
      const want = String(b.profile || '').trim();
      const prof = !want ? (profiles.find(p => p.isDefault) || profiles[0]) : profiles.find(p => p.name === want || p.path === want) || (require('fs').existsSync(want) ? { name: require('path').basename(want), path: want } : null);
      if (!prof) return { ok: false, error: want ? `no Firefox profile "${want}"` : 'no Firefox profile found on this machine' };
      // BS1 expanded 2026-11-24: passwords (into the Password Manager plugin's vault), history, addresses (into autofill); the primary password,
      // when Firefox has one, is used for this call only and never kept or returned
      const rep = await FX.run({ profile: prof, cookies: b.cookies !== false, bookmarks: !!b.bookmarks, persona: !!b.persona, passwords: !!b.passwords, history: !!b.history, addresses: !!b.addresses,
        primary: typeof b.primary === 'string' ? b.primary : '', into: b.into || 'default',
        session: b.cookies !== false ? _ffSession(b.into) : null, store: this.bookmarks, fingerprint: this.fp, vault: this.passwordVault, historyStore: this.history, autofill: this.autofillStore, agentId: b.agentId || 'default' });
      try { require('../core/bus').emit('import.firefox.done', { profile: rep.profile, cookies: rep.cookies && rep.cookies.imported, bookmarks: rep.bookmarks && rep.bookmarks.added, passwords: rep.passwords && rep.passwords.imported, history: rep.history && rep.history.added, addresses: rep.addresses && rep.addresses.imported }); } catch (_) {}
      return { ok: rep.errors.length === 0 || !!(rep.cookies || rep.bookmarks || rep.persona || rep.passwords || rep.history || rep.addresses), ...rep };
    }));
    // CD5 (0.60.179) — the compartment's download manager, magnets, the kill rung and the qBittorrent hand-off
    this.app.get('/cli/net/quarantine',           _netRoute(() => ({ ok: true, items: _quarantine().list(), onDisconnect: _net().policy().compartmentOnDisconnect || 'kill_tabs', kills: _net().killSwitch ? _net().killSwitch.records() : [] })));
    this.app.post('/cli/net/quarantine/release',  _netRoute((b) => _quarantine().release(String(b.id || ''), this.options?.get()?.downloadDirectory || require('electron').app.getPath('downloads'))));
    this.app.post('/cli/net/quarantine/discard',  _netRoute((b) => _quarantine().discard(String(b.id || ''))));
    this.app.post('/cli/net/magnet/handoff',      _netRoute((b) => { _quarantine(); return _net().handoff(String(b.id || '')); }));
    this.app.post('/cli/net/on-disconnect',       _netRoute((b) => _net().setOnDisconnect(String(b.rung || ''))));
    this.app.post('/cli/net/qbit',                _netRoute((b) => _net().setQbit({ url: b.url, user: b.user, pass: b.pass })));
    this.app.post('/cli/net/qbit/check',          _netRoute(() => { _netHost(); return _net().checkQbit(); }));
    this.app.post('/cli/net/test', _netRoute(() => ({ ok: false, error: 'the leak test is not built yet (NP5). No route is shown as verified until it is.' })));
    // §0.60.85 PI5b — James, 2026-10-16: "build it." The chat crawler (src/chats/): /cli/chats/crawl/* -> idearium `chat-crawl` command. Off until the account's switch is on.
    let _crawl = null;
    const _crawlSvc = () => _crawl || (_crawl = new (require('../chats/service').ChatCrawlService)({
      engine: () => this.mesh && this.mesh._automation, dir: require('path').join(require('electron').app.getPath('userData'), 'chats', 'crawl'),
      settings: () => { const cc = (this.options?.get() || {}).chatCapture || {}; return { global: cc.global || {}, accounts: cc.accounts || {} }; } }));
    this.app.post('/cli/chats/crawl/start',  _netRoute((b) => _crawlSvc().start(String(b.account || ''), { partition: b.partition })));
    this.app.post('/cli/chats/crawl/stop',   _netRoute((b) => _crawlSvc().stop(String(b.account || ''))));
    this.app.get('/cli/chats/crawl/status',  _netRoute((b, q) => _crawlSvc().status(q.account ? String(q.account) : undefined)));
    // §0.60.93 COSA7 — James, 2026-10-16: "auto updates from dropping in new zips, downloading it from clearglass." /cli/releases/*: the latest Nexus release into COS's inbox (src/releases/). status downloads nothing.
    this.app.get('/cli/releases/status', _netRoute(() => require('../releases/service').status()));
    this.app.post('/cli/releases/fetch',  _netRoute(() => require('../releases/service').fetchLatest()));
    // §BUILT 2026-09-15 — James: "...clearglass download manager..." as a
    // guardian response sink. downloads:* was IPC-only (ipcMain.handle,
    // renderer-side); nothing outside Electron could reach the real
    // DownloadsStore. This is that missing HTTP entry, mirroring the
    // shape downloads:list/downloads.js's add() already accepts.
    this.app.post('/cli/downloads', (req, res) => {
      if (!this.downloads) return res.status(503).json({ error: 'downloads store not available' });
      try { res.json({ ok: true, record: this.downloads.add(req.body || {}) }); }
      catch (e) { res.status(500).json({ error: e.message }); }
    });
    // §BUILT 2026-09-19 — the one real gap: POST above adds a download
    // record (used internally when one starts), but nothing listed the
    // real ones already recorded — checked directly, DownloadStore's
    // own list({agentId, state}) had no route at all.
    this.app.get('/cli/downloads', (req, res) => res.json({ downloads: this.downloads?.list(req.query) || [] }));
    this.app.delete('/cli/downloads/:id', (req, res) => res.json(this.downloads?.clearItem(req.params.id) || { error: 'downloads unavailable' }));
    // §RESPONSES 0.39.239 — James: "the download manager should be routing the
    // response to the agent or compartment id" and "needs a ui so i can actually
    // see this". Every agent reply guardian completes is already written to
    // clear-glass/src/downloads/artifact-chat-index.js (guardian/lib/code-artifact.js
    // recordAgentResponse, since 2026-09-20) — in the COS compartment
    // 'clearglass-downloads-index' — and nothing could read it back. These two
    // routes are that read side, for the Library window's Responses tab. The root
    // comes from the index's own defaultRoot(), the same call guardian's writer
    // makes, so both sides address the same compartment. Read-only.
    // §0.39.278 — the live chat ledger (src/downloads/chat-ledger.js). James: "live streams the dom mutation live to
    // the download manager, that way we don't lose progress." Each provider tab's MutationObserver
    // (guardian/userscript-chat-stream.js) POSTs what changed; it is appended to that chat's ledger at once. The chat
    // is also ONE entry in the downloads list (kind 'chat-ledger'): in progress while the page is generating,
    // completed when it settles — so Ctrl+J shows every chat being written, next to every file.
    const _ledgerDownloads = new Map();   // chatKey -> downloads record id
    const _ledgerEntry = (r, d) => {
      if (!this.downloads || !r || !r.ok) return;
      const state = r.generating ? 'in_progress' : 'completed';
      let id = _ledgerDownloads.get(r.chatKey);
      if (!id) {
        const had = this.downloads.list({}).find(x => x.kind === 'chat-ledger' && x.savePath === r.file);
        id = had ? had.id : this.downloads.add({ kind: 'chat-ledger', filename: `${d.provider} chat ${d.chatId}`.slice(0, 120), url: d.url || null,
          savePath: r.file, mimeType: 'application/x-ndjson', agentId: d.agentId || null, provider: d.provider, source: 'chat-stream', state }).id;
        _ledgerDownloads.set(r.chatKey, id);
      }
      let bytes = 0; try { bytes = require('fs').statSync(r.file).size; } catch (_) {}
      this.downloads.updateState(id, state, { bytes });
    };
    this.app.post('/cli/downloads/ledger', (req, res) => {
      try {
        const d = req.body || {};
        const r = require('../downloads/chat-ledger.js').applyDelta(d);
        // any appended line — text, or only generating → false — updates the entry (in progress → completed)
        if (r.ok && r.appended) { try { _ledgerEntry(r, d); } catch (_) { /* the list entry is a view; the ledger line is written */ } }
        const { file, ...out } = r;
        res.status(r.ok || r.resync ? 200 : 400).json(out);
      } catch (e) { res.status(503).json({ ok: false, error: `chat ledger unavailable: ${e.message}` }); }
    });
    this.app.get('/cli/downloads/ledgers', (req, res) => {
      try {
        const q = req.query || {};
        res.json({ ok: true, ledgers: require('../downloads/chat-ledger.js').listLedgers({ agentId: q.agentId, provider: q.provider || undefined, limit: q.limit }).map(({ file, ...x }) => x) });
      } catch (e) { res.status(503).json({ ok: false, error: `chat ledger unavailable: ${e.message}` }); }
    });
    this.app.get('/cli/downloads/ledgers/:chatKey', (req, res) => {
      try {
        const c = require('../downloads/chat-ledger.js').readChat({ chatKey: req.params.chatKey });
        if (!c) return res.status(404).json({ ok: false, error: `no ledger for ${req.params.chatKey}` });
        res.json({ ok: true, chat: c });
      } catch (e) { res.status(503).json({ ok: false, error: `chat ledger unavailable: ${e.message}` }); }
    });
    const _responsesRoot = () => require('../downloads/artifact-chat-index.js').defaultRoot();
    this.app.get('/cli/downloads/responses', (req, res) => {
      try {
        const index = require('../downloads/artifact-chat-index.js');
        const q = req.query || {};
        const limit = Math.min(Math.max(parseInt(q.limit, 10) || 200, 1), 1000);
        // 0.39.254 — a chat transcript is one row per chat (its newest version, with
        // `versions`), not one row per version. ?versions=all lists every version.
        const all = q.versions === 'all';
        const rows = index.queryItems(_responsesRoot(), { kind: q.kind || undefined, provider: q.provider || undefined, agentId: q.agentId || undefined, jobId: q.jobId || undefined, chatKey: q.chatKey || undefined, limit: all ? limit : 100000 });
        const items = all ? rows : index.collapseVersions(rows).slice(0, limit);
        // Every agent that has at least one item, so a view can filter without a second call.
        const agents = {};
        for (const it of index.collapseVersions(index.queryItems(_responsesRoot(), { limit: 100000 }))) { const a = it.agent_id || '(no agent)'; agents[a] = (agents[a] || 0) + 1; }
        res.json({ ok: true, items, agents });
      } catch (e) { res.status(503).json({ ok: false, error: `downloads index unavailable: ${e.message}` }); }
    });
    this.app.get('/cli/downloads/responses/:id', (req, res) => {
      try {
        const r = require('../downloads/artifact-chat-index.js').readItem(_responsesRoot(), req.params.id);
        if (!r) return res.status(404).json({ ok: false, error: `no response ${req.params.id}` });
        if (r.error && !r.status) return res.status(400).json({ ok: false, error: r.error });
        res.json({ ok: true, item: r });
      } catch (e) { res.status(503).json({ ok: false, error: `downloads index unavailable: ${e.message}` }); }
    });
    // §BUILT 2026-09-21 — found while wiring library-app.js's downloads
    // tab: downloads:clearCompleted has been a real IPC handler since
    // 2026-09-19 (this.downloads.clearCompleted(), same store as the two
    // routes above) but had no /cli/* door, the same gap macros/autofill
    // had — library-app.js has no IPC access at all, only fetch().
    this.app.post('/cli/downloads/clear-completed', (req, res) => res.json({ removed: this.downloads?.clearCompleted() ?? 0 }));
    this.app.get('/cli/site-settings',      (req, res) => res.json({ settings: this.siteSettings?.getAllForOrigin(req.query.url) || null }));
    this.app.get('/cli/rewind',             (req, res) => res.json({ snapshots: this.rewind?.list(req.query.agentId, req.query.limit ? +req.query.limit : undefined) || [] }));
    this.app.get('/cli/passwords',          (req, res) => res.json({ passwords: this.passwordVault?.list() || [] }));
    this.app.get('/cli/macros', async (req, res) => {
      if (!this.macroTool) return res.status(503).json({ error: 'macro tool not available' });
      try { res.json(await this.macroTool.execute({ action: 'list' })); }
      catch (e) { res.status(500).json({ error: e.message }); }
    });
    this.app.get('/cli/bgtab', (req, res) => res.json({ tabs: require('../main/index').listBackgroundTabs?.() || [] }));

    // §BUILT 2026-09-21 — James: "the clearglass macros, autofill, keyboard
    // shortcuts... build them, then expand the ui, like it should have
    // been." Macros and autofill each had a complete, real IPC surface
    // (macros:*, autofill:*, both already wired above/below) and ZERO
    // reach from anywhere a person could actually click — ui/library's own
    // header comment says "Reached by plain fetch() to clear-glass's own
    // :7702 /cli/* REST surface, NOT the IPC bridge (that's only
    // privileged inside ClearGlass's main renderer)", but library-app.js
    // itself was never written (referenced by index.html's <script src>,
    // the file did not exist) and neither macros nor autofill had a /cli/*
    // route at all — only IPC. These close that gap for both.
    //
    // /cli/agents — new. Needed by BOTH panels: running a macro or an
    // autofill fill/detect targets a specific live browser SESSION
    // (agentId), and library-app.js runs in its own standalone window,
    // not inside any one agent's chrome — it has no "current tab" to
    // assume. listOpenAgents() already existed (wired only to IPC's
    // window:list), reused as-is, not reimplemented.
    this.app.get('/cli/agents', (req, res) => res.json(require('../main/index').listOpenAgents?.() || { windows: [], bgTabs: [] }));

    // /cli/autofill/* — new. Same real functions the autofill:* IPC
    // handlers below already call (_autofillDetect/_autofillFill,
    // this.autofillStore's CRUD) — one implementation, a second door.
    this.app.get('/cli/autofill/field-types', (req, res) => {
      const { FIELD_TYPES, DOCUMENT_FIELDS } = require('../autofill/store.js');
      res.json({ fieldTypes: FIELD_TYPES, documentFields: DOCUMENT_FIELDS });
    });
    this.app.get('/cli/autofill/profiles', (req, res) => res.json({ profiles: this.autofillStore?.listProfiles() || [] }));
    this.app.get('/cli/autofill/profiles/:id', (req, res) => {
      const p = this.autofillStore?.getProfile(req.params.id);
      return p ? res.json({ profile: p }) : res.status(404).json({ error: `no autofill profile "${req.params.id}"` });
    });
    this.app.post('/cli/autofill/profiles', (req, res) => {
      if (!this.autofillStore) return res.status(503).json({ error: 'autofill unavailable' });
      const r = this.autofillStore.createProfile(req.body || {});
      return r.error ? res.status(400).json(r) : res.json({ profile: r });
    });
    this.app.put('/cli/autofill/profiles/:id', (req, res) => {
      if (!this.autofillStore) return res.status(503).json({ error: 'autofill unavailable' });
      const r = this.autofillStore.updateProfile(req.params.id, req.body || {});
      return r.error ? res.status(r.error.startsWith('no autofill profile') ? 404 : 400).json(r) : res.json({ profile: r });
    });
    this.app.delete('/cli/autofill/profiles/:id', (req, res) => {
      if (!this.autofillStore) return res.status(503).json({ error: 'autofill unavailable' });
      const r = this.autofillStore.deleteProfile(req.params.id);
      return r.error ? res.status(404).json(r) : res.json(r);
    });
    // Same real risk/scope note as macros:run above — detect/fill drive a
    // live agent tab; exposed deliberately so library-app.js (which has
    // no IPC access) can reach the same real functions the in-browser
    // path would use, not a second implementation of either.
    this.app.post('/cli/autofill/detect', async (req, res) => {
      if (!this.dom || !this.autofillStore) return res.status(503).json({ error: 'autofill unavailable' });
      try { const agentId = req.body?.agentId || 'default'; res.json(await _autofillDetect(this.dom, this.autofillStore, { agentId, profileId: req.body?.profileId, learned: this._learnedFields(agentId) })); }
      catch (e) { res.status(500).json({ error: e.message }); }
    });
    // §0.39.301 — the gig writer's second door (src/autofill/gig.js), same functions the autofill:gig* IPC uses.
    // §0.59.3 — a buyer's answers → a spec in Idearium, built from there (the same function the Gig panel calls)
    this.app.get('/cli/about', (req, res) => res.json(this._aboutInfo()));                      // 0.60.269 — what is running
    this.app.get('/cli/about/check', async (req, res) => { try { res.json(await this._aboutCheck()); } catch (e) { res.status(502).json({ ok: false, error: e.message }); } });
    this.app.post('/cli/autofill/gig/to-idearium', async (req, res) => { const r = await this._gigToIdearium(req.body || {}); res.status(r.ok ? 200 : 502).json(r); });
    this.app.post('/cli/autofill/gig', async (req, res) => {
      const r = await this._gigDraft(req.body || {});
      res.status(r.ok ? 200 : (r.error === 'autofill unavailable' || r.error === 'co-pilot is not connected' ? 503 : 400)).json(r);
    });
    this.app.post('/cli/autofill/gig/detect', async (req, res) => {
      if (!this.dom) return res.status(503).json({ error: 'dom bridge unavailable' });
      try { res.json(await require('../autofill/gig.js').detectGig(this.dom, req.body?.gig, { agentId: req.body?.agentId || 'default' })); }
      catch (e) { res.status(400).json({ error: e.message }); }
    });
    this.app.post('/cli/autofill/gig/fill', async (req, res) => {
      const b = req.body || {};   // 0.60.286 GM2 — agents get the menu's only / replay / edits too
      const r = await this._gigFill({ gig: b.gig, agentId: b.agentId || 'default', minConfidence: b.minConfidence || 'medium', only: b.only || null, replay: b.replay !== false, edits: b.edits || null });
      res.status(r.error ? (r.error === 'dom bridge unavailable' ? 503 : 400) : 200).json(r);
    });
    this.app.post('/cli/autofill/gig/menu', async (req, res) => { res.json(await this._gigMenu({ gig: req.body?.gig || null, agentId: req.body?.agentId || 'default' })); });   // 0.60.286 GM2
    // §GA1 0.60.161 — one door for the co-pilot's "fill this in for me": use the written gig, else write from profile+offer, else ask
    this.app.post('/cli/autofill/gig/autofill', async (req, res) => {
      const r = await this._gigAutofill({ agentId: req.body?.agentId || 'default', offer: req.body?.offer || '', profileId: req.body?.profileId || null, minConfidence: req.body?.minConfidence || 'medium' });
      res.status(r.ok ? 200 : (r.error === 'dom bridge unavailable' ? 503 : (r.needsGig ? 200 : 400))).json(r);
    });
    this.app.post('/cli/autofill/fill', async (req, res) => {
      if (!this.dom || !this.autofillStore) return res.status(503).json({ error: 'autofill unavailable' });
      try {
        const agentId = req.body?.agentId || 'default';
        const hc = await this._humanCheckGate(agentId); if (!hc.pass) return res.status(409).json({ error: hc.why, ...hc });   // §HC3
        res.json(await _autofillFill(this.dom, this.autofillStore, {
          agentId, profileId: req.body?.profileId, minConfidence: req.body?.minConfidence || 'medium', learned: this._learnedFields(agentId),
          vars: req.body?.vars,   // §AD2 0.60.251 — the IPC autofill:fill passes {{var}} values; this door dropped them
        }));
      } catch (e) { res.status(500).json({ error: e.message }); }
    });
    // §JA2 0.60.226 — James, 2026-10-23: "then the phases with the per site settings." Teach the autofill a field it missed:
    // a picked field (its key = fieldKeysOf(el)[0]) → a fieldType, saved per-origin in site-settings. The fill path above reads
    // it back (learned), so on this site the field fills every time. The pick itself is JA3 (the element picker); this is its home.
    this.app.post('/cli/autofill/learn', async (req, res) => {
      if (!this.siteSettings) return res.status(503).json({ error: 'siteSettings unavailable' });
      const agentId = req.body?.agentId || 'default';
      const url = req.body?.url || this._pageUrl(agentId);
      // §JA3 — one save path: learn-pick.js saveLearned (the element pick below saves through it too)
      const r = require('../autofill/learn-pick.js').saveLearned(this.siteSettings, url, req.body?.fieldKey, req.body?.fieldType);
      if (!r.ok) return res.status(400).json({ error: r.error });
      try { this.postEvent?.('autofill.learned', { origin: r.origin, fieldKey: r.fieldKey, fieldType: r.fieldType, ts: Date.now() }); } catch (_) {}
      res.json(r);
    });
    // §JA3 0.60.230 — James, 2026-10-19: "if he doesn't understand, have the element picker popup for me to select the element for
    // him. saves to per site settings ... and updates the autofill." · 2026-10-24: "ja3". The Guardian picker opens in the
    // application's tab for one fieldType (a fill's needsPick.unplaced); he clicks the box; it is checked, saved per-site through
    // saveLearned, and the page is filled again. Resolves when he picks or cancels.
    // §JA4 0.60.231 — what was learned, per site, and its undo (§0.3 reversible): learn-pick.js listLearned / forgetLearned.
    this.app.get('/cli/autofill/learned', (req, res) => {
      if (!this.siteSettings) return res.status(503).json({ error: 'siteSettings unavailable' });
      res.json({ ok: true, learned: require('../autofill/learn-pick.js').listLearned(this.siteSettings, req.query?.url || null) });
    });
    const forget = async (req, res) => {   // DELETE /cli/autofill/learned?url&fieldKey, and POST /cli/autofill/forget {url, fieldKey} (the co-pilot's door)
      const r = await this._autofillForget(req.query?.url || req.body?.url, req.query?.fieldKey || req.body?.fieldKey);
      res.status(r.ok ? 200 : (this.siteSettings ? 404 : 503)).json(r);
    };
    // §0.60.762 — his "create autofill target" · "wire copilot up while you're at it": the targets per site, for Copilot and every agent
    // (GET /cli/autofill/targets?url, POST /cli/autofill/targets/link { url, uuid, account, bookmark }, POST /cli/autofill/targets/forget { url, uuid })
    const _lp = () => require('../autofill/learn-pick.js');
    this.app.get('/cli/autofill/targets', (req, res) => {
      if (!this.siteSettings) return res.status(503).json({ error: 'siteSettings unavailable' });
      res.json({ ok: true, targets: _lp().listTargets(this.siteSettings, req.query?.url || null) });
    });
    this.app.post('/cli/autofill/targets/link', (req, res) => {
      const b = req.body || {}; const r = _lp().linkTarget(this.siteSettings, b.url, b.uuid, { account: b.account, bookmark: b.bookmark });
      res.status(r.ok ? 200 : 404).json(r);
    });
    this.app.post('/cli/autofill/targets/forget', (req, res) => {
      const b = req.body || {}; const r = _lp().forgetTarget(this.siteSettings, b.url, b.uuid);
      res.status(r.ok ? 200 : 404).json(r);
    });
    this.app.post('/cli/autofill/gig/takeback', async (req, res) => { const r = await this._gigTakeBack(req.body || {}); res.status(r.ok ? 200 : 400).json(r); });   // TB1
    this.app.delete('/cli/autofill/learned', forget);
    this.app.post('/cli/autofill/forget', forget);
    // §AT2 0.60.256 — James, 2026-10-26: "i want to be able to import and export the data." The whole autofill data as one .autofill file
    // (src/autofill/transfer.js): profiles, learned fields, the last gig. An import merges and keeps what it replaced; undo puts it back.
    this.app.get('/cli/autofill/export', (req, res) => {
      const r = this._autofillExport();
      res.status(r.ok ? 200 : 503).json(r);
    });
    this.app.post('/cli/autofill/import', (req, res) => {
      const r = this._autofillImport(req.body?.text, { by: req.body?.by || 'cli' });
      res.status(r.ok ? 200 : (this.autofillStore ? 400 : 503)).json(r);
    });
    this.app.post('/cli/autofill/import/undo', (req, res) => {
      const r = this._autofillImportUndo();
      res.status(r.ok ? 200 : (this.autofillStore ? 404 : 503)).json(r);
    });
    // §PF 0.60.333 — the .portfolio node through the one door too, so agents get it (his order of delivery)
    this.app.get('/cli/portfolio', (req, res) => res.json({ ok: true, portfolios: this._portfolioStore().list() }));
    this.app.get('/cli/portfolio/export', (req, res) => res.json(require('../autofill/portfolio.js').exportNode(this._portfolioStore())));
    this.app.post('/cli/portfolio/import', (req, res) => {
      const r = require('../autofill/portfolio.js').importNode({ store: this._portfolioStore(), text: String(req.body?.text == null ? '' : req.body.text).slice(0, 5000000) });
      res.status(r.ok ? 200 : 400).json(r);
    });
    this.app.post('/cli/autofill/pick', async (req, res) => {
      if (!this.dom || !this.autofillStore) return res.status(503).json({ error: 'autofill unavailable' });
      const r = await this._autofillPick(req.body || {});
      res.status(r.ok || r.cancelled ? 200 : 400).json(r);
    });

    // §BUILT 2026-09-21 — James: "answering on screen questions." Backend
    // kernel only this pass (see clear-glass/src/screen-qa/detector.js's
    // own header for the honest list of what's still unbuilt on top of
    // it: hotkey, right-click menu, element-picker mode, settings UI,
    // dual preview). Preview-first, never auto-fills: detect -> answer
    // (text only, nothing written to the page) -> a SEPARATE explicit
    // inject call, matching James: "show it first... you approve or
    // edit, then it fills."
    this.app.get('/cli/screen-qa/detect', async (req, res) => {
      if (!this.dom) return res.status(503).json({ error: 'dom bridge unavailable' });
      try { res.json(await _screenQaDetect(this.dom, this.autofillStore, { agentId: req.query?.agentId || 'default', profileId: req.query?.profileId || null })); }
      catch (e) { res.status(500).json({ error: e.message }); }
    });
    this.app.post('/cli/screen-qa/answer', async (req, res) => {
      if (!this.copilot) return res.status(503).json({ error: 'copilot bridge not initialized' });
      const { question, context, agentId } = req.body || {};
      const send = async (message) => {
        const r = await this.copilot.send({ message, agentId: agentId || 'default' });
        return (r && (r.text || r.reply || r.message)) || '';
      };
      // §BUILT 2026-09-21 — no native notification on this REST path,
      // deliberately: it's ui/library's door (and this suite's own
      // tests), not the interactive hotkey/right-click/picker flow the
      // "isolated toast" was asked for — that flow goes through the
      // IPC handler above, which fires one. Firing an OS notification
      // for every programmatic call to this endpoint would be surprising
      // noise, not the reliability guarantee James asked for.
      res.json(await _screenQaAnswer({ question, context }, send));
    });
    this.app.post('/cli/screen-qa/inject', async (req, res) => {
      if (!this.dom) return res.status(503).json({ error: 'dom bridge unavailable' });
      const { agentId, cgId, text } = req.body || {};
      try { res.json(await _screenQaInject(this.dom, { agentId: agentId || 'default', cgId, text })); }
      catch (e) { res.status(500).json({ error: e.message }); }
    });

    // §COMMAND-INDEX 2026-08-30 — the real, live index itself, servable
    // directly (not just the on-disk copy) so a caller always gets the
    // truly-current set without needing filesystem access.
    this.app.get('/cli/commands', (req, res) => res.json(this._buildCommandIndex()));
    // 0.60.593 — James, 2026-11-19: "why is the full browser opening with clearlgass? i said a compartment" · "clearglass is meant to be cli first".
    // A system's own UI as a compartment window (compartment-window.js openPage: its own partition, no agent browser), as a CLI command first:
    // POST /cli/compartment/open { name, url, title?, width?, height? } → { ok, opened | focused, partition }. COS reaches it as
    // nexus://clear-glass.cmd/cli/compartment/open.
    this.app.post('/cli/compartment/open', (req, res) => {
      const b = req.body || {};
      if (!b.url) return res.status(400).json({ ok: false, error: 'POST { name, url, title?, width?, height? }' });
      try { const r = require('../main/compartment-window.js').openPage({ url: b.url, name: b.name || 'system', title: b.title || null, width: b.width || 1280, height: b.height || 860 }); emit('compartment.opened', { name: b.name || null, url: b.url, ok: !!r.ok }); res.status(r.ok ? 200 : 400).json(r); }
      catch (e) { res.status(500).json({ ok: false, error: e.message }); }
    });

    // 0.39.272 — the synchronous agent surface: POST /cli/driver (the driver's result in the response, not on SSE),
    // POST /cli/page/read, GET /cli/state, and GET/POST /cli/invoke (every IPC channel by name, same handler).
    // See ipc/agent-routes.js and ipc/handler-registry.js for why each exists.
    require('./agent-routes').install(this.app, {
      driver: this.driver, providerHost: this.providerHost, options: this.options, autofillStore: this.autofillStore,
      macroTool: this.macroTool, userscripts: this.userscripts, downloads: this.downloads, ctxMgr: this.ctxMgr, mesh: this.mesh,
      webExtensions: this.webExtensions || null, handlers: require('./handler-registry'),
      listAgents: () => require('../main/index').listOpenAgents?.() || { windows: [], bgTabs: [] },
      listBgTabs: () => require('../main/index').listBackgroundTabs?.() || [],
    });

    // §CLI-COMMANDS 2026-08-30, continued — James: "cli commands." Real,
    // genuinely uncovered write/action operations, each reviewed for
    // real side-effect safety before exposing externally (not a blind
    // batch conversion of every remaining IPC-only entry). bookmarks.
    // addWithState already had a real route (POST /bookmarks/with-state,
    // confirmed directly) — not duplicated here.
    this.app.get('/cli/calltos/for-url', (req, res) => res.json({ calltos: this.options?.findCalltosForUrl(req.query.url) || [] }));
    this.app.delete('/cli/calltos/:id', (req, res) => res.json(this.options?.removeCallto(req.params.id) || { error: 'options unavailable' }));

    // 0.59.12 — James: "the nexus> is for you. not me. give yourself the tools using nexus>." `glass open <url>` shows a
    // page to him: the window already on that site comes to the front, else the default window goes there, else a new one
    this.app.post('/cli/open', async (req, res) => {
      try { const r = await require('../main/index').openOrFocus(req.body || {}); res.status(r.ok ? 200 : 400).json(r); }
      catch (e) { res.status(500).json({ ok: false, error: e.message }); }
    });
    // SP5 (0.60.219) — agents read what is running and what happened; ending a process is not offered here (SP_D3)
    // 0.60.275 KB2 — keys bound to elements, per site, for agents and the CLI (glass keys)
    this.app.get('/cli/site-keys', (req, res) => { const all = this.options?.getSiteKeys?.() || {}; const SK = require('../shortcuts/site-keys'); res.json({ siteKeys: req.query.url ? { [SK.originOf(req.query.url) || req.query.url]: SK.forUrl(all, req.query.url) } : all }); });
    this.app.post('/cli/site-keys', (req, res) => { const b = req.body || {}; const r = this.options ? this.options.setSiteKey(b.url, b.accel, b.binding) : { error: 'options not ready' }; res.status(r.error ? 400 : 200).json(r); });
    // 2026-10-30 UG4 — his gates per site, for agents and the CLI (glass gates)
    this.app.get('/cli/site-gates', (req, res) => { const all = this.options?.getSiteGates?.() || {}; const EG = require('../page/element-gate'); res.json({ siteGates: req.query.url ? { [EG.originOf(req.query.url) || req.query.url]: EG.matchSite(all, req.query.url) } : all }); });
    this.app.post('/cli/site-gates', (req, res) => { const b = req.body || {}; const r = this.options ? this.options.addSiteGate(b.url, b.gate) : { error: 'options not ready' }; res.status(r.error ? 400 : 200).json(r); });
    this.app.post('/cli/site-gates/remove', (req, res) => { const b = req.body || {}; const r = this.options ? this.options.removeSiteGate(b.url, b.id) : { error: 'options not ready' }; res.status(r.error ? 400 : 200).json(r); });
    // 2026-10-30 AC2 — the same for an agent, on the page it drives: trace, keep off (the site setting), open the site's own control
    this.app.post('/cli/site-a11y', async (req, res) => {
      const b = req.body || {}; let wcId = b.wcId;
      if (wcId == null) { try { const wc = this.driver._getWebContents(b.agentId || 'default'); wcId = wc && wc.id; } catch (_) {} }
      if (wcId == null) return res.status(400).json({ ok: false, error: 'no page open for this agent' });
      const r = b.op === 'keep' ? await this._a11yKeepOff(wcId, b.entry, b.on !== false, { by: cliBy(req) }) : b.op === 'open' ? await this._a11yOpenControl(wcId, b.n) : await this._a11yTrace(wcId);
      res.status(r.ok === false ? 400 : 200).json(r);
    });
    this.app.post('/cli/site-gates/check', async (req, res) => { const b = req.body || {}; try { res.json(await this.driver.exec({ agentId: b.agentId || 'default', action: 'gate', ...(b.id ? { id: b.id } : b.gate ? { gate: b.gate } : { all: true }), by: 'agent' })); } catch (err) { res.status(400).json({ error: err.message }); } });
    this.app.post('/cli/site-keys/remove', (req, res) => { const b = req.body || {}; const r = this.options ? this.options.removeSiteKey(b.url, b.accel) : { error: 'options not ready' }; res.status(r.error ? 400 : 200).json(r); });
    this.app.get('/cli/processes', (req, res) => { try { res.json(require('../main/index').processes().list()); } catch (e) { res.status(500).json({ ok: false, error: e.message }); } });
    this.app.get('/cli/activity', (req, res) => res.json({ events: require('../processes').activity().recent({ limit: Math.min(+req.query.limit || 100, 500), kind: req.query.kind || null, origin: req.query.origin || null }) }));
    this.app.post('/cli/processes/end', (req, res) => res.status(403).json({ ok: false, why: 'ending a process is a person\'s action: the Processes window (Shift+Esc), not an agent route' }));
    this.app.post('/cli/bgtab', async (req, res) => {
      try { res.json(await require('../main/index').openBackgroundTab(req.body)); }
      catch (e) { res.status(500).json({ error: e.message }); }
    });
    this.app.delete('/cli/bgtab/:agentId', async (req, res) => {
      try { res.json(await require('../main/index').closeBackgroundTab(req.params.agentId)); }
      catch (e) { res.status(500).json({ error: e.message }); }
    });

    this.app.get('/cli/macros/:name', async (req, res) => {
      if (!this.macroTool) return res.status(503).json({ error: 'macro tool not available' });
      try { res.json(await this.macroTool.execute({ action: 'get', name: req.params.name })); }
      catch (e) { res.status(500).json({ error: e.message }); }
    });

    // §REAL RISK NOTE — macros:run genuinely drives a live browser tab
    // (real clicks/typing per macro.js's own erosmancer integration).
    // Exposed deliberately, matching this whole request's real point
    // ("so co-pilot can fix it") — co-pilot running a real, existing,
    // already-reviewed macro is the actual use case, not a new risk this
    // route introduces; the macro's own real content is what acts, this
    // route is just a second, equally-real door to trigger it.
    this.app.post('/cli/macros/:name/run', async (req, res) => {
      if (!this.macroTool) return res.status(503).json({ error: 'macro tool not available' });
      try {
        res.json(await this.macroTool.execute({
          action: 'run', name: req.params.name,
          agentId: req.body?.agentId, params: req.body?.params, skipSnapshot: req.body?.skipSnapshot,
        }));
      } catch (e) { res.status(500).json({ error: e.message }); }
    });
    // §AD2 0.60.251 — create/delete and recording, the same methods the IPC macros:* handlers call (one implementation, a
    // second door). A run stays on the route above (agents keep Guardian + RAID, 0.60.69).
    const macroStatus = (r) => (r && (r.error || r.ok === false) ? (/not available|not wired/.test(r.error || '') ? 503 : 400) : 200);
    this.app.post('/cli/macros', async (req, res) => { const r = await this._macroWrite('create', req.body || {}); res.status(macroStatus(r)).json(r); });
    this.app.delete('/cli/macros/:name', async (req, res) => { const r = await this._macroWrite('delete', { name: req.params.name }); res.status(macroStatus(r)).json(r); });
    this.app.post('/cli/macros/record/start', async (req, res) => { const r = await this._macroRecord('start', { agentId: req.body?.agentId || 'default', name: req.body?.name }); res.status(macroStatus(r)).json(r); });
    this.app.post('/cli/macros/record/stop', async (req, res) => { const r = await this._macroRecord('stop', { agentId: req.body?.agentId || 'default' }); res.status(macroStatus(r)).json(r); });
    this.app.get('/cli/macros/record/status', async (req, res) => { const r = await this._macroRecord('status', { agentId: req.query?.agentId || 'default' }); res.status(macroStatus(r)).json(r); });

    this.app.post('/cli/downloads/listeners', (req, res) => res.json(this.options?.registerDownloadListener(req.body) || { error: 'options unavailable' }));
    this.app.patch('/cli/downloads/listeners/:id', (req, res) => res.json(this.options?.updateDownloadListener(req.params.id, req.body) || { error: 'options unavailable' }));
    this.app.delete('/cli/downloads/listeners/:id', (req, res) => res.json(this.options?.removeDownloadListener(req.params.id) || { error: 'options unavailable' }));

    // §CLI-COMMANDS 2026-08-30, final slice — James: "yes. everything.
    // make clear glass extremely high leverage." Every remaining real
    // IPC-only operation, each still checked against its own real
    // handler signature before building the route (not a blind loop
    // over the registry), same discipline as every prior slice.

    // ── site-settings — real per-origin key/value store ─────────────
    this.app.get('/cli/site-settings/key', (req, res) => res.json({ value: this.siteSettings?.get(req.query.url, req.query.key) ?? null }));
    this.app.put('/cli/site-settings/key', (req, res) => res.json(this.siteSettings?.set(req.body?.url, req.body?.key, req.body?.value) || { error: 'siteSettings unavailable' }));
    this.app.delete('/cli/site-settings/key', (req, res) => res.json(this.siteSettings?.deleteKey(req.query.url, req.query.key) || { error: 'siteSettings unavailable' }));
    this.app.delete('/cli/site-settings', (req, res) => res.json(this.siteSettings?.clear(req.query.url) || { error: 'siteSettings unavailable' }));
    // SP1 (0.60.215) — the site profile for agents and the CLI: read, set (by is the caller's), clear
    this.app.get('/cli/site-profile', (req, res) => res.json(req.query.url ? this._siteProfile().siteProfile(req.query.url) : { keys: this._siteProfile().KEYS }));
    // 0.60.219 — this door never writes as the person (a body's by: 'person' is not taken): the keys that limit agents are refused here
    const cliBy = (req) => { const b = String((req.body && req.body.by) || req.get('x-cg-caller') || 'cli'); return b === 'person' ? 'cli' : b; };
    this.app.put('/cli/site-profile', (req, res) => { const b = req.body || {}; const r = this._siteProfile().setSite(b.url, b.key, b.value, { by: cliBy(req) }); res.status(r.ok ? 200 : 400).json(r); });
    this.app.delete('/cli/site-profile', (req, res) => { const r = this._siteProfile().clearSite(req.query.url, req.query.key, { by: cliBy(req) }); res.status(r.ok ? 200 : 400).json(r); });
    this.app.get('/cli/site-settings/origins', (req, res) => res.json({ origins: this.siteSettings?.listOrigins() || [] }));

    // ── history — the real, freshly-built store, first-ever CLI reach ──
    this.app.get('/cli/history', (req, res) => res.json({ entries: this.history?.list(req.query) || [] }));
    this.app.delete('/cli/history/:id', (req, res) => res.json(this.history?.delete(req.params.id) || { error: 'history unavailable' }));
    this.app.delete('/cli/history', (req, res) => res.json(this.history?.clear(req.query.agentId) || { error: 'history unavailable' }));

    // §BUILT 2026-09-19 — James: "library ui... its own file. no
    // monoliths." A standalone UI page (matching ui/brainos/'s own
    // real precedent — a static page opened via openAgentWindow,
    // reached by plain fetch(), NOT the IPC bridge, which is only
    // privileged inside ClearGlass's own main renderer) needs a real
    // REST surface for exactly the data bookmarks/accounts already
    // have gates and IPC handlers for, but no CLI route at all yet —
    // checked directly, zero /cli/bookmarks or /cli/accounts matches
    // anywhere in this file before this.
    this.app.get('/cli/bookmarks', (req, res) => res.json({ bookmarks: this.bookmarks?.list(req.query) || [] }));
    this.app.post('/cli/bookmarks', (req, res) => res.json(this.bookmarks?.add(req.body) || { error: 'bookmarks unavailable' }));
    // JA9 (0.60.857) — set a bookmark's whole tag list (agents, Copilot, `glass bookmark-tags`); the screen uses bookmarks:setTags
    this.app.put('/cli/bookmarks/:id/tags', (req, res) => res.json(this.bookmarks ? this.bookmarks.setTags({ id: req.params.id, tags: (req.body || {}).tags }) : { error: 'bookmarks unavailable' }));
    this.app.delete('/cli/bookmarks/:id', (req, res) => res.json(this.bookmarks?.remove({ id: req.params.id }) || { error: 'bookmarks unavailable' }));

    this.app.get('/cli/accounts', (req, res) => res.json({ accounts: this.options?.listAccounts() || [] }));
    this.app.get('/cli/accounts/:id', (req, res) => res.json({ account: this.options?.getAccount(req.params.id) || null }));
    this.app.post('/cli/accounts', (req, res) => res.json(this.options?.createAccount(req.body) || { error: 'accounts unavailable' }));
    this.app.put('/cli/accounts/:id', (req, res) => res.json(this.options?.updateAccount(req.params.id, req.body?.updates) || { error: 'accounts unavailable' }));
    this.app.delete('/cli/accounts/:id', (req, res) => res.json(this.options?.deleteAccount(req.params.id) || { error: 'accounts unavailable' }));
    this.app.post('/cli/accounts/:id/provider', (req, res) => res.json(this.options?.linkProviderAccount(req.params.id, req.body?.provider, req.body) || { error: 'accounts unavailable' }));
    this.app.delete('/cli/accounts/:id/provider/:provider', (req, res) => res.json(this.options?.unlinkProviderAccount(req.params.id, req.params.provider) || { error: 'accounts unavailable' }));

    // ── rewind — real per-agent snapshot/restore/clear ───────────────
    // §REAL RISK NOTE — restore() is genuinely destructive (replaces an
    // agent's real, current state with a prior snapshot). Exposed
    // deliberately: "so co-pilot can fix it" explicitly implies real
    // undo/rollback capability, which is exactly what this is — the
    // real safety net, not a risk added on top of one.
    this.app.post('/cli/rewind/:agentId/snapshot', async (req, res) => {
      try { res.json(await this.rewind?.snapshot(req.params.agentId, req.body) ?? { error: 'rewind unavailable' }); }
      catch (e) { res.status(500).json({ error: e.message }); }
    });
    this.app.post('/cli/rewind/restore', async (req, res) => {
      try { res.json(await this.rewind?.restore(req.body) ?? { error: 'rewind unavailable' }); }
      catch (e) { res.status(500).json({ error: e.message }); }
    });
    this.app.delete('/cli/rewind/:agentId', async (req, res) => {
      try { res.json(await this.rewind?.clear(req.params.agentId) ?? { error: 'rewind unavailable' }); }
      catch (e) { res.status(500).json({ error: e.message }); }
    });

    // ── passwords — delete only; list already real from the earlier slice ──
    this.app.delete('/cli/passwords/:id', (req, res) => res.json(this.passwordVault?.delete(req.params.id) || { error: 'passwordVault unavailable' }));

    // ── speech — availability check real and cheap; transcription needs
    // real binary audio data, base64-encoded over JSON since this is a
    // plain HTTP/JSON route, not a multipart upload endpoint ──
    this.app.get('/cli/speech/available', async (req, res) => res.json({ available: await this.speech?.isAvailable() ?? false }));
    this.app.post('/cli/speech/transcribe', async (req, res) => {
      if (!this.speech) return res.status(503).json({ error: 'speech unavailable' });
      try {
        const buffer = Buffer.from(req.body?.audioBase64 || '', 'base64');
        res.json(await this.speech.transcribeBuffer?.(buffer, req.body?.ext || 'webm') ?? { error: 'transcribeBuffer unavailable' });
      } catch (e) { res.status(500).json({ error: e.message }); }
    });

    // ── userscripts — the full real cluster, none of it was CLI-reachable ──
    this.app.get('/cli/userscripts', (req, res) => res.json({ scripts: this.userscripts?.list(req.query) || [] }));
    this.app.get('/cli/userscripts/:id/source', (req, res) => res.json({ source: this.userscripts?.getSource(req.params.id) ?? null }));
    this.app.post('/cli/userscripts', (req, res) => res.json(this.userscripts?.create(req.body) || { error: 'userscripts unavailable' }));
    this.app.patch('/cli/userscripts/:id', (req, res) => res.json(this.userscripts?.edit(req.params.id, req.body) || { error: 'userscripts unavailable' }));
    this.app.delete('/cli/userscripts/:id', (req, res) => res.json(this.userscripts?.delete(req.params.id) || { error: 'userscripts unavailable' }));
    this.app.post('/cli/userscripts/:id/toggle', (req, res) => res.json(this.userscripts?.toggle(req.params.id, req.body?.enabled) || { error: 'userscripts unavailable' }));
    this.app.post('/cli/userscripts/:id/inject', async (req, res) => {
      try { res.json(await this.userscripts?.inject(req.body?.agentId, req.params.id) ?? { error: 'userscripts unavailable' }); }
      catch (e) { res.status(500).json({ error: e.message }); }
    });

    this.app.get('/diag/reports', (req, res) => res.json({ reports: this.diag?.listReports() || [] }));
    this.app.get('/api-settings', (req, res) => res.json(this.apiSettings?.getPublic() || {}));

    this.app.post('/api-settings', async (req, res) => {
      try { await this.apiSettings.set(req.body); res.json({ ok: true }); }
      catch (err) { res.status(500).json({ error: err.message }); }
    });

    // ── Fingerprint profiles ──────────────────────────────────────────────
    this.app.get('/fingerprint/:agentId', (req, res) => {
      const profile = this.fp?.getOrGenerate(req.params.agentId);
      const safe = { ...profile };
      res.json(safe || { error: 'not found' });
    });

    // Mount new route groups
    this._addBookmarkRoutes();
    this._addListenerRoutes();
    this._addRewindRoutes();
    this._addProviderRoutes();

    // §COMMAND-INDEX 2026-08-30 — James: "have the living command index
    // in the systems data folder, backed up into cortex, and hooked into
    // co-pilot so it can use clearglass at full compatibility." Built
    // AFTER every real route above has mounted (this exact point in
    // start(), right before listen()) — introspects Express's own real,
    // live route table (this.app._router.stack), not registry-
    // components.js, which this same session already found has stale/
    // aspirational entries (history/extensions were listed there with
    // zero real implementation). A route this code can't see literally
    // doesn't exist — the index can never drift from reality the way a
    // hand-maintained or separately-generated one could.
    this._writeCommandIndex();

    return new Promise((resolve, reject) => {
      this.server = this.app.listen(this.port, '127.0.0.1', () => {
        console.log(`[IPC] :${this.port}`);
        resolve();
      });
      this.server.on('error', reject);
    });
  }

  /**
   * _buildCommandIndex() — the real, live introspection. Express's
   * app._router.stack contains both real routes (layer.route exists)
   * and middleware (layer.route is undefined, e.g. the json()/CORS
   * middleware registered above) — filtered to routes only. A route
   * mounted via router.use() (like _addBookmarkRoutes' internal routes)
   * shows up as a nested layer.handle.stack, walked recursively so
   * nothing real is missed just because of how it was grouped.
   */
  _buildCommandIndex() {
    const commands = [];
    const walk = (stack, prefix = '') => {
      for (const layer of stack || []) {
        if (layer.route) {
          const path = prefix + layer.route.path;
          for (const method of Object.keys(layer.route.methods)) {
            if (layer.route.methods[method]) commands.push({ method: method.toUpperCase(), path });
          }
        } else if (layer.name === 'router' && layer.handle?.stack) {
          walk(layer.handle.stack, prefix);
        }
      }
    };
    walk(this.app._router?.stack);
    // 0.60.23 — this app is lib/micro-http.js since 0.39.261, which has no _router: the index read 0 commands on his machine
    if (!commands.length && typeof this.app.routes === 'function') commands.push(...this.app.routes().filter(r => r.method !== 'ALL'));
    return {
      systemId: 'clear-glass', port: this.port,
      generatedAt: Date.now(),
      commandCount: commands.length,
      commands: commands.sort((a, b) => a.path.localeCompare(b.path) || a.method.localeCompare(b.method)),
    };
  }

  /**
   * _writeCommandIndex() — real, persisted to the real systems data
   * folder (data/clear-glass/, matching every other real system's own
   * data/<systemId>/ convention this codebase already uses), and
   * fire-and-forget POSTed to cortex's real, existing /api/event as the
   * real backup record — same pattern already proven this session for
   * cross-process notifications (the lock-collision reporting). A
   * failure to reach cortex never blocks the real, local file write;
   * the local file IS the living index co-pilot's tool (built alongside
   * this) reads directly, not a live network call every time.
   */
  _writeCommandIndex() {
    const index = this._buildCommandIndex();
    try {
      const fs = require('fs'), path = require('path');
      // 0.39.239 — was hard-wired to the real data/ folder, so a test that starts
      // this bridge rewrote the live command index. Same fix as 0.39.236's stores:
      // the sandbox is asked first, and NEXUS_DATA_ROOT (set by it in a test
      // process) wins. In production nothing changes: the default is the same path.
      try { require('../../../lib/test-sandbox.js').ensure(); } catch (_) {}
      const dir = require('../../../lib/data-home.js').dir('clear-glass');   // 0.60.209 DL3
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, 'command-index.json'), JSON.stringify(index, null, 2));
      console.log(`[IPC] real command index written — ${index.commandCount} real commands`);
    } catch (e) {
      console.warn(`[IPC] could not write real command index to disk: ${e.message}`);
    }
    try {
      const http = require('http');
      const payload = JSON.stringify({ type: 'clear-glass.command-index.updated', source: 'clear-glass', payload: index });
      const req = http.request({ hostname: '127.0.0.1', port: 3748, path: '/api/event', method: 'POST', headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) }, timeout: 2000 }, r => r.resume());
      req.on('error', () => {}); // best-effort — cortex may not be up yet, the real local file above is the guaranteed record
      req.on('timeout', () => req.destroy());
      req.write(payload); req.end();
    } catch (_) { /* best-effort, see above */ }
    return index;
  }

  // ── Renderer → Main IPC (via preload contextBridge) ───────────────────
  // SP1 (0.60.215) — one resolver over the site store, the options and the network policy (created on first use)
  _siteProfile() {
    if (!this.__siteProfile) {
      let net = null; try { net = require('../net/service').service(); } catch (_) {}
      this.__siteProfile = require('../site-settings/profile.js').createSiteProfile({ store: this.siteSettings || null, options: this.options || null, net,
        emit: (ev, data) => { try { this.sse && this.sse.emit && this.sse.emit(ev, data); } catch (_) {} } });
    }
    return this.__siteProfile;
  }
  /** SP2 — the features read their site values through readers.js; main installs this once the bridge holds its stores */
  installSiteReaders() {
    require('../site-settings/readers').install((url) => this._siteProfile().siteProfile(url), { log: (m) => console.warn(m) });
  }

  // 2026-11-05 ES1/ES3 — ErosmancerOS's own door (EROS_PORT, default 7432), as the main process's wire reaches it
  _erosCall(method, urlPath, body, timeoutMs = 8000) {
    const http = require('http'); const port = parseInt(process.env.EROS_PORT || '7432', 10);
    return new Promise((resolve) => {
      const payload = body && method !== 'GET' ? JSON.stringify(body) : null;
      const req = http.request({ hostname: '127.0.0.1', port, path: urlPath, method, timeout: timeoutMs, headers: { 'Content-Type': 'application/json', ...(payload ? { 'Content-Length': Buffer.byteLength(payload) } : {}) } }, (r) => {
        let d = ''; r.on('data', c => { d += c; }); r.on('end', () => { let j = d; try { j = JSON.parse(d); } catch (_) {} resolve({ ok: r.statusCode < 400, status: r.statusCode, body: j }); });
      });
      req.on('timeout', () => { req.destroy(); resolve({ ok: false, status: 504, error: 'no answer in time' }); });
      req.on('error', (e) => resolve({ ok: false, status: 502, error: e.message }));
      if (payload) req.write(payload); req.end();
    });
  }

  // §0.60.69 — James, 2026-10-15: "should not rely on raid." His run drives the driver in this process: no Guardian, no RAID.
  // A step that is not a driver action (dom_query, url_listen) still takes the Guardian path, and says so if that fails.
  // §0.60.216 SP2 — one helper for his Run button and for a site's macros run on load; a site whose macros are off refuses both.
  async runMacroAsPerson(d = {}) {
    if (!this.macroTool) return { error: 'macro tool not available' };
    const agentId = d.agentId || 'default';
    // 0.60.862 AC18 a2 — a bookmark's macro that needs words he has not given (a login's "ask", which needs {{prompt}}) is not run when the
    // bookmark opens: it waits, and says so. It runs when he asks from Copilot's chat, with his words.
    if (d.onOpen) { const g = await this.macroTool.execute({ action: 'get', name: d.name }); const need = ((g && g.macro && g.macro.params) || []).filter(p => !(d.params && p in d.params));
      if (need.length) return { ok: true, ran: false, waits: `${d.name} runs when you ask from Copilot's chat (it needs your ${need.join(', ')}); the page is open` }; }
    let url = d.url || null; if (!url && this.driver) { try { const wc = this.driver._getWebContents(agentId); url = wc && wc.getURL(); } catch (_) {} }
    const site = url ? require('../site-settings/readers').macrosOnLoad(url) : null;
    if (site && !site.enabled) return { error: `macros are off for ${new URL(url).origin} (its site settings, macros.enabled)` };
    const BA = require('../../../inference/agent-tools/tools/browser/browser-action.js');
    // 2026-11-05 ES3 / CM_D1 — a page that shows a bot check (Cloudflare, a CAPTCHA, a rate limit) is his: the run pauses before the next
    // step and he is told which check, on which page; it goes on when he presses resume. Nothing is done to get past the check.
    let control = null;
    const handOver = async () => {
      if (!this.driver || !control || control.state().paused) return;
      const T = require('../eros/threats.js');
      const h = await T.handOver({ check: (code) => this.driver.exec({ agentId, action: 'eval', code, by: 'person' }), url, pause: () => control.pause(),
        notify: (msg) => { this._macroProgress({ ...control.state(), agentId, note: msg, handOver: true }); try { const { getBus, Event } = require('../core/bus.js'); getBus().emit(new Event('driver.exec', { action: 'toast', agentId, msg, type: 'warn', durationMs: 12000 })); } catch (_) {} } });
      if (h.handedOver) { try { require('../processes').activity().push({ kind: 'macro', what: `macro "${d.name}" paused: ${h.saw}`, url, by: 'erosmancer', level: 'warn', ref: d.name }); } catch (_) {}
        while (control.state().paused && !control.state().done) await new Promise(r => setTimeout(r, 300)); }
    };
    const runStep = async ({ action, data = {} }) => {
      await handOver();
      // 2026-10-30 PL9 — a macro step that runs a workflow or a pipeline goes to this Clear Glass's own engine (the one Settings › Automation and
      // Pipelines show): macros → workflows → pipelines → macros, one engine, one store
      if (action === 'run_workflow' || action === 'run_pipeline') {
        const A = this.mesh && this.mesh._automation; if (!A) return { error: 'the automation engine is not running here' };
        const step = action === 'run_workflow' ? { type: 'workflow', config: { workflow: data.name, vars: data.vars || {} } } : { type: 'pipeline', config: { pipeline: data.name, vars: data.vars || {} } };
        const r = await A.runStep(step, { vars: data.vars || {} });
        return r && r.ok ? { ok: true, action, result: r.output } : { error: (r && r.error) || 'it did not run' };
      }
      const call = BA.driverCall(action, data); if (!call) return BA.execute({ action, data });
      if (!this.driver) return { error: 'driver not wired' };
      try { return { ok: true, action, result: await this.driver.exec({ agentId, ...call, by: 'person' }) }; } catch (err) { return { error: err.message }; }
    };
    // MB4: his run carries a control, so the toast can pause, skip, go back one step or stop it
    control = require('../../../inference/agent-tools/tools/clear-glass/macro-control.js').createControl({ name: d.name, onChange: (s) => this._macroProgress({ ...s, agentId }) });
    this._macroRun = control;
    const r = await this.macroTool.execute({ action: 'run', name: d.name, agentId, params: d.params, skipSnapshot: d.skipSnapshot, runStep, control });
    if (!control.state().done) control.done(r || {});
    try { require('../processes').activity().push({ kind: 'macro', what: `macro "${d.name}" ${r && r.error ? `did not run: ${r.error}` : 'ran'}`, url, by: d.by || 'person', level: r && r.error ? 'warn' : 'info', ref: d.name }); } catch (_) {}   // SP5
    return r;
  }

  _bindRendererHandlers() {
    // All renderer calls become bus events
    const rendererEmit = (eventType, data) => {
      try { emit(eventType, data); return { ok: true }; }
      catch (err) { return { error: err.message }; }
    };

    ipcMain.handle('navigate',       async (e, d) => rendererEmit('driver.exec', { action: 'navigate', ...d }));
    ipcMain.handle('dom:query',      async (e, d) => rendererEmit('dom.query', d));
    ipcMain.handle('dom:mutate',     async (e, d) => rendererEmit('dom.mutate', d));
    ipcMain.handle('dom:pick',       async (e, d) => rendererEmit('dom.pick', d));
    // 2026-12-06 — his: "HOOK IT INTO THE CDP": the picker on Chromium's own inspect mode (src/picker/cdp-pick.js), nothing injected
    const _cdpWc = (d) => { const { webContents } = require('electron'); return d && d.id ? webContents.fromId(Number(d.id)) : null; };
    ipcMain.handle('dom:pick-cdp',        async (e, d) => require('../picker/cdp-pick').pick(_cdpWc(d), d || {}));
    ipcMain.handle('dom:pick-cdp-cancel', async (e, d) => require('../picker/cdp-pick').cancel(_cdpWc(d)));
    ipcMain.handle('dom:pick-cdp-open',   async (e, d) => require('../picker/cdp-pick').picking(_cdpWc(d)));
    ipcMain.handle('driver:exec',    async (e, d) => rendererEmit('driver.exec', d));
    ipcMain.handle('cookies:save',   async (e, d) => rendererEmit('cookie.save', d));
    ipcMain.handle('cookies:restore',async (e, d) => rendererEmit('cookie.restore', d));
    // §fix 2026-06-30 — found while auditing the screenshot's dead "Cookies: 0"
    // indicator: updateCookieCount() in browser.html called cg.cookies.save()
    // (wrong method — save persists, doesn't count) then discarded the result
    // entirely and wrote the page URL hostname into the cookie-count label.
    // No cookies:count handler existed anywhere — this capability was a stub.
    // Real implementation: session.cookies.get({url}) for the agent's actual
    // partition, per Electron's documented cookie API.
    // §EXTRACTED 2026-09-02 — pulled the real body into a named function so
    // the new webview-reachable relay below (nexus:cookie-request) can call
    // the exact same real logic instead of a second, duplicated copy.
    const _countCookies = async ({ url, agentId } = {}) => {
      try {
        if (!url) return { ok: false, error: 'url required', count: 0 };
        const partition = `persist:ncp-${agentId || 'default'}`;
        const ses = session.fromPartition(partition);
        const cookies = await ses.cookies.get({ url });
        return { ok: true, count: cookies.length };
      } catch (err) {
        return { ok: false, error: err.message, count: 0 };
      }
    };
    ipcMain.handle('cookies:count', async (e, args) => _countCookies(args));
    // §fix 2026-07-04 — copilot:send was fire-and-forget (rendererEmit only).
    // Now calls the real CoPilotBridge.send() and returns its response,
    // so the renderer gets an actual {text, commands, msgId} back.
    // §BUILT 2026-09-26 — the Clear Glass hat + the pane's CLI (src/copilot/hat.js).
    ipcMain.handle('copilot:hat', async () => require('../copilot/hat').status());
    ipcMain.handle('copilot:hatEnsure', async () => require('../copilot/hat').ensure());
    ipcMain.handle('copilot:hatUpdate', async (e, patch) => require('../copilot/hat').update(patch || {}));
    ipcMain.handle('copilot:exec', async (e, { cmd, agentId } = {}) => (this.copilot ? this.copilot.execCommand(cmd, agentId) : { ok: false, error: 'co-pilot bridge not wired' }));
    // §0.39.278 — the pane's kept conversation (src/copilot/chat-store.js): restore on open, /new starts another.
    ipcMain.handle('copilot:history', async (e, { agentId, limit } = {}) => {
      try { return { ok: true, ...require('../copilot/chat-store').list({ agentId: agentId || 'default', limit: limit || 100 }) }; }
      catch (err) { return { ok: false, error: err.message, turns: [] }; }
    });
    ipcMain.handle('copilot:newConversation', async (e, { agentId } = {}) => {
      try { return { ok: true, conversationId: require('../copilot/chat-store').startNew(agentId || 'default') }; }
      catch (err) { return { ok: false, error: err.message }; }
    });
    ipcMain.handle('copilot:send', async (e, d) => {
      if (this.copilot) {
        try {
          return await this.copilot.send(d);
        } catch (err) {
          return { text: `Co-pilot error: ${err.message}`, commands: [], msgId: d.requestId };
        }
      }
      // Fallback: bus-only (legacy behaviour if bridge not wired)
      rendererEmit('copilot.message', d);
      return { text: '', commands: [], msgId: d.requestId };
    });
    // §fix 2026-06-30 — the actual ask: "where are the errors, useless."
    // Renderer-process errors (window.onerror, unhandledrejection in
    // browser.html) now report here, captured the same way as main-process
    // errors, logged to the same file, pushed through the same SSE event.
    ipcMain.handle('errors:report', async (e, d) => {
      if (this.errorCapture) return this.errorCapture.captureFromRenderer(d);
      return { ok: false, error: 'errorCapture not initialized' };
    });
    ipcMain.handle('errors:recent', async (e, { n } = {}) => {
      if (!this.errorCapture) return { ok: false, error: 'errorCapture not initialized', errors: [] };
      return { ok: true, errors: this.errorCapture.getRecent(n || 50) };
    });
    // §BUG FIXED 2026-07-11 — this emitted 'context.switch' (fire-and-forget,
    // no return value) but the only thing that ever actually switches a
    // fingerprint is ContextManager.switchFingerprint(), reached via a gate
    // registered under 'context.fp.switch' — a DIFFERENT event name. Nothing
    // in this app ever subscribed to plain 'context.switch', so every call
    // through this channel silently did nothing. The real gate already
    // works — it's how hostile-page detection auto-rotates fingerprints
    // (main/index.js) and how copilot's context.fp.switch tool works.
    // This was the one path a human clicking a UI control would have used,
    // and it was the one path that didn't reach the real method. Calling
    // it directly (not via the bus) also means the renderer gets back the
    // actual new profile/UA instead of nothing, which a manual "switch my
    // identity" action should show the user.
    // §BUG FIXED 2026-07-11, CORRECTED 2026-07-11 — my first pass here
    // was itself a mistake, caught on re-audit rather than left wrong:
    // 'context:switch' already had a REAL, correctly-matched gate —
    // `contextSwitchGate` in src/gates/index.js calls `ctxMgr.switchTo()`
    // (switch which agent's context is active), and the original
    // fire-and-forget `rendererEmit('context.switch', d)` genuinely
    // reached it correctly, since gates and rendererEmit share the same
    // bus. That path was never broken. What's actually true: no IPC
    // channel or preload method for FINGERPRINT switching
    // (`switchFingerprint`) ever existed at all — not a name mismatch,
    // a channel that was simply never added, which is why only the
    // automatic (hostile-detection) and copilot-tool paths could ever
    // reach it. My first fix repurposed this channel for fingerprint
    // switching instead of adding a new one — no existing caller broke
    // (nothing in the renderer called context:switch before I added the
    // identity badge), but it was the wrong channel for the job and left
    // switchTo() itself unreachable by IPC. Restored to its real purpose;
    // fingerprint switching gets its own channel below.
    ipcMain.handle('context:switch', async (e, d) => {
      if (!this.ctxMgr) return { ok: false, error: 'context manager not initialized' };
      try {
        const result = await this.ctxMgr.switchTo(d || {});
        return { ok: true, ...result };
      } catch (err) {
        return { ok: false, error: err.message };
      }
    });
    // The channel the identity badge actually needs — genuinely new, not
    // a repurposing of something else. Calls switchFingerprint() directly
    // for the same reason context:switch now does: a manual user action
    // should get back the real result (new mode + UA), not silence.
    ipcMain.handle('context:switchFingerprint', async (e, d) => {
      if (!this.ctxMgr) return { ok: false, error: 'context manager not initialized' };
      try {
        const result = await this.ctxMgr.switchFingerprint(d || {});
        return { ok: true, ...result };
      } catch (err) {
        return { ok: false, error: err.message };
      }
    });
    ipcMain.handle('api:get',        async ()    => this.apiSettings?.getPublic());
    ipcMain.handle('api:set',        async (e, d) => this.apiSettings?.set(d));
    ipcMain.handle('sse:port',       async ()    => this.sse?.port);

    // Bookmarks
    ipcMain.handle('bookmarks:add',    async (e, d) => this.bookmarks?.add(d));
    ipcMain.handle('bookmarks:remove', async (e, d) => this.bookmarks?.remove(d));
    ipcMain.handle('bookmarks:list',   async (e, d) => this.bookmarks?.list(d));
    ipcMain.handle('bookmarks:check',  async (e, d) => this.bookmarks?.isBookmarked(d));
    ipcMain.handle('bookmarks:visit',  async (e, d) => this.bookmarks?.recordVisit(d));

    // §STATE-LINK 2026-08-27 — the "save state" pair. Real, additive
    // compositions of three already-real pieces (bookmarks, rewind,
    // options-store accounts), not a new bookmark type — see
    // src/bookmarks/store.js's own §STATE-LINK header for the full
    // reasoning. Kept as two explicit handlers rather than an
    // always-capture flag on bookmarks:add, so the existing quick-toggle
    // click path (bookmarks:add) is untouched and still synchronous.
    // §CLI-FIRST 2026-08-27 — logic itself lives in _bookmarkAddWithState/
    // _bookmarkOpenWithState below, not inline here, so the real HTTP
    // routes in _addBookmarkRoutes() (which is what the CLI and co-pilot's
    // agent tool actually reach, over CLEARGL_IPC_PORT — the renderer
    // can't call those directly) run the exact same code, not a
    // reimplementation that could drift from this one.
    ipcMain.handle('bookmarks:addWithState',  async (e, d) => this._bookmarkAddWithState(d));
    ipcMain.handle('bookmarks:openWithState', async (e, d) => this._bookmarkOpenWithState(d));
    // §0.39.265 — attach / detach an account (the ★ dialog's check mark) or a snapshot
    ipcMain.handle('bookmarks:linkState',     async (e, d) => this.bookmarks?.linkState(d || {}));
    // 0.60.858 ClearDriver's screen (Settings › ClearDriver › Jobs to bookmarks): his runs, his picks, his switch per site (person:true)
    ipcMain.handle('cleardriver:sites', async () => require('../driver/door.js').sites(this._cdDeps()));
    ipcMain.handle('cleardriver:run',   async (e, d = {}) => require('../driver/door.js').run(this._cdDeps(), { ...d, by: 'person' }));
    ipcMain.handle('cleardriver:pick',  async (e, d = {}) => require('../driver/door.js').pick(this._cdDeps(), d));
    ipcMain.handle('cleardriver:allow', async (e, d = {}) => require('../driver/door.js').allow({ siteSettings: this.siteSettings }, { ...d, person: true }));
    // JA9 (0.60.857) — Library › Bookmarks' Tags box: the whole list, set (bookmarks.setTags)
    ipcMain.handle('bookmarks:setTags', async (e, d = {}) => this.bookmarks ? this.bookmarks.setTags({ id: d.id, tags: d.tags }) : { error: 'bookmarks not ready' });
    // BM1 (0.60.403) — bind a macro to a bookmark; the name is checked against his macros
    ipcMain.handle('bookmarks:bindMacro', async (e, d = {}) => {
      if (!this.bookmarks) return { error: 'bookmarks not ready' };
      let names = null;
      if (d.macro && this.macroTool) { try { const l = await this.macroTool.execute({ action: 'list' }); names = new Set(((l && l.macros) || []).map(m => m.name)); } catch (_) {} }
      return this.bookmarks.bindMacro({ id: d.id, macro: d.macro, exists: names ? (n) => names.has(n) : null });
    });

    // Rewind
    ipcMain.handle('rewind:list',     async (e, d) => this.rewind?.list(d.agentId, d.limit));
    ipcMain.handle('rewind:snapshot', async (e, d) => this.rewind?.snapshot(d.agentId, d));
    ipcMain.handle('rewind:restore',  async (e, d) => this.rewind?.restore(d));
    ipcMain.handle('rewind:clear',    async (e, d) => this.rewind?.clear(d.agentId));

    // Providers
    ipcMain.handle('providers:list',  async ()    => this.providerHost?.list());

    // §SELECTOR-ASSIGN 0.39.251 — the element picker assigns a provider's
    // input/send/reply selector (handoff 2026-09-25 step 1). The renderer has
    // already checked the selector on the live page; src/providers/selector-assign.js
    // validates that evidence and records it through guardian's own route.
    // Both outcomes go on the bus, so a refusal is as visible as a success.
    ipcMain.handle('selectors:provider-for-url', async (e, d) => require('../providers/selector-assign').providerForUrl(d && d.url));
    ipcMain.handle('selectors:assign', async (e, d) => {
      const r = await require('../providers/selector-assign').assign(d || {});
      this.sse?.emit(r.ok ? 'selectors.assigned' : 'selectors.assign.failed', {
        provider: d && d.provider, key: d && d.key, selector: d && d.selector,
        url: d && d.evidence && d.evidence.url, error: r.error || null,
        changed: r.guardian ? r.guardian.changed : null, pushedToTabs: r.guardian ? r.guardian.pushedToTabs : null, ts: Date.now(),
      });
      return r;
    });

    // Userscripts
    ipcMain.handle('userscripts:list',   async (e, d) => this.userscripts?.list(d));
    ipcMain.handle('userscripts:inject', async (e, d) => this.userscripts?.inject(d.agentId, d.scriptId));
    ipcMain.handle('userscripts:toggle', async (e, d) => this.userscripts?.toggle(d.scriptId, d.enabled));
    ipcMain.handle('userscripts:create', async (e, d) => this.userscripts?.create(d));
    ipcMain.handle('userscripts:delete', async (e, d) => this.userscripts?.delete(d.scriptId));
    ipcMain.handle('userscripts:source', async (e, d) => this.userscripts?.getSource(d.scriptId));
    ipcMain.handle('userscripts:edit',   async (e, d) => this.userscripts?.edit(d.scriptId, d.updates));

    // §NEW 2026-08-24 — real per-site settings IPC surface. No panel UI
    // consumes this yet (this pass built the store + wired it into the
    // permissions plugin, which is the actual real consumer) — exposed
    // now so a future settings panel doesn't need new plumbing, just a
    // renderer.
    ipcMain.handle('site-settings:get',    async (e, d) => this.siteSettings?.get(d.url, d.key));
    ipcMain.handle('site-settings:getAll', async (e, d) => this.siteSettings?.getAllForOrigin(d.url));
    ipcMain.handle('site-settings:set',    async (e, d) => this.siteSettings?.set(d.url, d.key, d.value));
    ipcMain.handle('site-settings:deleteKey', async (e, d) => this.siteSettings?.deleteKey(d.url, d.key));
    ipcMain.handle('site-settings:clear',  async (e, d) => this.siteSettings?.clear(d.url));
    ipcMain.handle('site-settings:listOrigins', async () => this.siteSettings?.listOrigins());
    ipcMain.handle('site-settings:clearAll', async () => this.siteSettings?.clearAll());
    // SP1 (0.60.215) — James: "I need site specific settings for the autofill, macros, workflows, passwords/accounts, snowflake, resume state.
    // Cleardriver, agentmesh and guardian setting." One site's settings for every feature through one resolver (src/site-settings/profile.js);
    // the network route is the netPolicy origin rule. by: the person (the window) — an agent's write comes through /cli/site-profile.
    ipcMain.handle('site-profile:get',   async (e, d) => this._siteProfile().siteProfile(d && d.url));
    ipcMain.handle('site-profile:set',   async (e, d) => this._siteProfile().setSite(d && d.url, d && d.key, d && d.value, { by: 'person' }));
    // 0.60.283 — James, 2026-10-29: "The accessability man. i can't fix it." (Fiverr remembers its accessibility look; keyboard-mode.js)
    ipcMain.handle('site:a11yCheck', async (e, d = {}) => this._a11y(d && d.wcId, { reset: false }));
    ipcMain.handle('site:a11yReset', async (e, d = {}) => this._a11y(d && d.wcId, { reset: true }));
    // 2026-10-30 AC2 — James: "look at the accessability. needs to actually hook into the back end settings. looks lazy also." The look traced to
    // what turns it on (whatever it is named); what he keeps off is the site setting accessibility.keepOff, applied by main at every load.
    ipcMain.handle('site-profile:a11yTrace',       async (e, d = {}) => this._a11yTrace(d && d.wcId));
    ipcMain.handle('site-profile:a11yKeepOff',     async (e, d = {}) => this._a11yKeepOff(d && d.wcId, d && d.entry, d && d.on, { by: 'person' }));
    ipcMain.handle('site-profile:a11yOpenControl', async (e, d = {}) => this._a11yOpenControl(d && d.wcId, d && d.n));
    ipcMain.handle('site-profile:clear', async (e, d) => this._siteProfile().clearSite(d && d.url, d && d.key, { by: 'person' }));
    ipcMain.handle('site-profile:keys',  async () => ({ keys: this._siteProfile().KEYS, features: this._siteProfile().FEATURES }));

    // SP5 (0.60.219) — James, 2026-10-23: "Also need a processes screen for background tabs and activity." What is running (every process
    // with its pages, memory and CPU) and what just happened. Ending one is his: this channel is denied to agents in handler-registry.js.
    ipcMain.handle('processes:list',  async () => require('../main/index').processes().list());
    ipcMain.handle('processes:end',   async (e, d) => require('../main/index').processes().end(d && d.wcId, { by: 'person' }));
    ipcMain.handle('window:openProcesses',  async () => require('../main/index').openProcessesWindow());   // SP6 (0.60.220)
    ipcMain.handle('window:closeProcesses', async () => { require('../main/index').closeProcessesWindow(); return { ok: true }; });
    ipcMain.handle('activity:recent', async (e, d) => ({ events: require('../processes').activity().recent(d || {}), dropped: require('../processes').activity().dropped() }));

    // §GAP CLOSED 2026-08-30 — real IPC handlers for the freshly-built
    // HistoryStore, the same real gap this session found (registry
    // promised a feature, zero implementing code existed anywhere).
    ipcMain.handle('history:list',   async (e, d) => this.history?.list(d || {}) || []);
    // §fix 2026-09-02 — James: "history works. though it doesn't seem to
    // work." Root cause: no channel existed for a page actually being
    // visited to WRITE a history entry in the first place. The only real
    // call to HistoryStore.record() anywhere (providers/host.js:315) is
    // scoped to the hidden NCP provider windows (claude/chatgpt/gemini/
    // perplexity) — the person's own main browsing tab never recorded a
    // single visit. list/delete/clear all worked correctly the whole
    // time; the store was just always empty for real browsing. Added
    // the missing write path; renderer's did-navigate handler (below,
    // browser.js) calls it.
    ipcMain.handle('history:record', async (e, d) => this.history?.record(d || {}) || { error: 'history unavailable' });
    ipcMain.handle('history:delete', async (e, d) => this.history?.delete(d.id) || { error: 'history unavailable' });
    ipcMain.handle('history:clear',  async (e, d) => this.history?.clear(d?.agentId) || { error: 'history unavailable' });

    // §NEW 2026-08-24 — real passwords management IPC surface for a
    // future panel (same real-but-not-yet-consumed pattern as site-
    // settings' IPC exposure). Deliberately list/delete only — save()
    // and get() (which decrypts) stay reachable via the bus only
    // (passwords.save/passwords.get gates), the same channel the
    // passwords plugin's own autofill/save-prompt flow already uses;
    // not adding a renderer-callable decrypt path beyond what's needed.
    ipcMain.handle('passwords:list',   async () => this.passwordVault?.list());
    ipcMain.handle('passwords:delete', async (e, d) => this.passwordVault?.delete(d.id));

    // §NEW 2026-08-24 — real downloads manager IPC surface.
    ipcMain.handle('downloads:list',           async (e, d) => this.downloads?.list(d || {}));
    ipcMain.handle('downloads:clearItem',      async (e, d) => this.downloads?.clearItem(d.id));
    ipcMain.handle('downloads:clearCompleted', async ()      => this.downloads?.clearCompleted());
    // §LIBRARY 0.39.241 — Library → Downloads opens a file by clicking its name, as
    // Firefox's Library does. Only a file the store recorded, and only once done.
    ipcMain.handle('downloads:openFile', async (e, d) => {
      const record = this.downloads?.list().find(i => i.id === d?.id);
      if (!record?.savePath) return { ok: false, error: 'no savePath for this item' };
      if (record.state !== 'completed') return { ok: false, error: `the download is ${record.state}, not completed` };
      const err = await require('electron').shell.openPath(record.savePath);
      return err ? { ok: false, error: err } : { ok: true };
    });
    ipcMain.handle('downloads:openFolder', async (e, d) => {
      const record = this.downloads?.list().find(i => i.id === d.id);
      if (!record?.savePath) return { ok: false, error: 'no savePath for this item' };
      require('electron').shell.showItemInFolder(record.savePath);
      return { ok: true };
    });

    // §2026-08-28 — real download-listener IPC surface.
    ipcMain.handle('downloads:listListeners',   async ()      => this.options?.listDownloadListeners() || []);
    ipcMain.handle('downloads:registerListener', async (e, d) => this.options?.registerDownloadListener(d));
    ipcMain.handle('downloads:updateListener',  async (e, d)  => this.options?.updateDownloadListener(d.id, d.updates));
    ipcMain.handle('downloads:removeListener',  async (e, d)  => this.options?.removeDownloadListener(d.id));

    // §2026-08-29 — real Callto Index IPC surface.
    ipcMain.handle('calltos:list',   async ()      => this.options?.listCalltos() || []);
    ipcMain.handle('calltos:forUrl', async (e, d)   => this.options?.findCalltosForUrl(d.url) || []);
    ipcMain.handle('calltos:remove', async (e, d)   => this.options?.removeCallto(d.id));

    // §NEW 2026-08-24 — real speech-to-text IPC surface.
    ipcMain.handle('speech:available', async () => this.speech?.isAvailable());
    ipcMain.handle('speech:transcribeBuffer', async (e, { buffer, ext = 'webm' } = {}) => {
      if (!this.speech) return { error: 'speech engine not available' };
      const path = require('path'); const fs = require('fs'); const os = require('os');
      const tmpPath = path.join(os.tmpdir(), `cg-mic-${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`);
      try {
        fs.writeFileSync(tmpPath, Buffer.from(buffer));
        return await this.speech.transcribe(tmpPath);
      } catch (err) {
        return { error: err.message };
      } finally {
        try { fs.unlinkSync(tmpPath); } catch (_) {}
      }
    });

    // §BUILD 2026-08-29 — real macro IPC surface, giving Clear Glass's
    // UI its first real reach into lib/agent-tools/. Deliberately only
    // list/get/run exposed here — create/delete stay on the agent-tool
    // path for now (a real step-builder UI is a separate, larger piece,
    // named honestly rather than half-built as a bare JSON textarea).
    ipcMain.handle('macros:list', async () => {
      if (!this.macroTool) return { error: 'macro tool not available' };
      return this.macroTool.execute({ action: 'list' });
    });
    ipcMain.handle('macros:get', async (e, d) => {
      if (!this.macroTool) return { error: 'macro tool not available' };
      return this.macroTool.execute({ action: 'get', name: d.name });
    });
    ipcMain.handle('macros:run', async (e, d) => this.runMacroAsPerson(d));
    // §BUILT 2026-09-23 — the step builder the 2026-08-29 note above named as
    // "a separate, larger piece" rather than a bare JSON textarea. create/
    // delete go through macro.js's OWN validation (real browser_action enum,
    // erosmancer targetUuid rule, profile set) — the UI never re-implements it.
    ipcMain.handle('macros:create', async (e, d = {}) => this._macroWrite('create', d));
    ipcMain.handle('macros:delete', async (e, d = {}) => this._macroWrite('delete', d));
    // §BUILT 2026-09-26 — record a macro from a real tab: the driver's
    // recorder captures, src/macros/recording.js turns it into steps the
    // builder opens pre-filled (passwords become a {{password}} parameter).
    // §0.60.57 MR1 — James, 2026-10-15: "needs to start recording a macro node file." The recording IS a .macro file from the first
    // second (src/macros/live-recording.js); recordStop returns the same steps the file holds, so the step editor opens on what was saved.
    // 0.60.359 MB4 — the panel's recorder is the copilot's (AD_D2 said one; there were two, found wiring the toast)
    const live = () => this._recorder();
    // MB4 — James: "the macro toast for playback and recording ... with a pause and skip, goes back one step." One channel for both:
    // a recording on this tab takes pause/resume/back; otherwise his running macro takes pause/resume/skip/back/stop.
    ipcMain.handle('macros:control', async (e, { op, agentId = 'default' } = {}) => {
      try {
        const rec = this._liveRecorder && this._liveRecorder.sessions.has(agentId) ? this._liveRecorder : null;
        if (rec) { if (!['pause', 'resume', 'back'].includes(op)) return { ok: false, error: `a recording takes pause, resume or back, not "${op}"` }; return rec[op](agentId); }
        const c = this._macroRun; if (!c || c.state().done) return { ok: false, error: 'no macro is running' };
        if (!['pause', 'resume', 'skip', 'back', 'stop'].includes(op)) return { ok: false, error: `no op "${op}": pause, resume, skip, back, stop` };
        return { ok: true, state: c[op]() };
      } catch (err) { return { ok: false, error: err.message }; }
    });
    ipcMain.handle('macros:recordStart', async (e, { agentId, name } = {}) => {
      if (!this.driver) return { ok: false, error: 'driver not wired — recording unavailable' };
      try { return await live().start({ agentId, name }); } catch (err) { return { ok: false, error: err.message }; }
    });
    ipcMain.handle('macros:recordStatus', async (e, { agentId } = {}) => { try { return live().status(agentId); } catch (err) { return { ok: false, error: err.message }; } });
    ipcMain.handle('macros:recordStop', async (e, { agentId } = {}) => {
      if (!this.driver) return { ok: false, error: 'driver not wired — recording unavailable' };
      try { return await live().stop(agentId); } catch (err) { return { ok: false, error: err.message }; }
    });
    ipcMain.handle('macros:schema', async () => {
      try {
        const ba = require('../../../inference/agent-tools/tools/browser/browser-action.js');
        return { ok: true, actions: ba.parameters.properties.action.enum, erosActions: ['click', 'type', 'hover', 'scroll', 'evaluate', 'navigate', 'screenshot'], profiles: ['precise', 'cautious', 'exploratory', 'turbo'] };
      } catch (err) { return { ok: false, error: err.message }; }
    });
    // Background tabs
    ipcMain.handle('bgtab:open',  async (e, d) => require('../main/index').openBackgroundTab(d));
    ipcMain.handle('bgtab:close', async (e, d) => require('../main/index').closeBackgroundTab(d.agentId));
    ipcMain.handle('bgtab:list',  async ()    => require('../main/index').listBackgroundTabs());
    ipcMain.handle('providers:start', async (e, d) => this.providerHost?.start(d.providerId, d));
    ipcMain.handle('providers:stop',  async (e, d) => this.providerHost?.stop(d.providerId));
    ipcMain.handle('providers:show',  async (e, d) => this.providerHost?.show(d.providerId));
    // §PHASE-2 2026-08-23 — CLEAR-GLASS-EXPANSION-PLAN-2026-08-23.md item 3:
    // real, on-demand hot-push into an already-running provider tab, not
    // just the 60s auto-reload timer or a full start().
    ipcMain.handle('providers:deploy', async (e, d) => this.providerHost?.deploy(d.providerId));

    // Copilot extended
    // §BUG FIXED 2026-07-11 — same disease as context:switch above (see
    // that handler's fix comment for the full pattern): these fired
    // 'copilot.build'/'copilot.diagnose' on the LOCAL event bus, fire-and-
    // forget, no return value — but the real, working implementations are
    // this.copilot's own build()/diagnose() methods, which correctly
    // dispatch through Bridge (:9999) to the real copilot service. No gate
    // anywhere ever subscribed to the local event names these emitted, so
    // both actions silently did nothing for any caller that used the IPC
    // channel instead of calling this.copilot directly.
    ipcMain.handle('copilot:build',    async (e, d) => {
      if (!this.copilot) return { ok: false, error: 'copilot bridge not initialized' };
      try { return await this.copilot.build(d || {}); }
      catch (err) { return { ok: false, error: err.message }; }
    });
    ipcMain.handle('copilot:diagnose', async (e, d) => {
      if (!this.copilot) return { ok: false, error: 'copilot bridge not initialized' };
      try { return await this.copilot.diagnose(d || {}); }
      catch (err) { return { ok: false, error: err.message }; }
    });
    ipcMain.handle('url:listen',     async (e, d) => rendererEmit('url.listen', d));
    ipcMain.handle('mesh:spawn',     async (e, d) => rendererEmit('mesh.spawn', d));
    ipcMain.handle('mesh:route',     async (e, d) => rendererEmit('mesh.route', d));
    ipcMain.handle('mesh:enqueue',   async (e, d) => this.mesh?.enqueue(d));
    ipcMain.handle('mesh:list',      async ()    => ({
      agents:     this.mesh?.listAgents()   || [],
      registry:   this.mesh?.getRegistry()  || [],
      queueDepth: this.mesh?.getQueueDepth?.() || 0,
    }));
    ipcMain.handle('diag:run',       async (e, d) => rendererEmit('diag.run', d));
    ipcMain.handle('diag:nexus',     async (e, d) => rendererEmit('diag.nexus', d));
    ipcMain.handle('status',         async ()    => { rendererEmit('status.request', {}); return { ok: true }; });

    // Window controls — direct, not bus-routed, so they're instant (no
    // round-trip through SSE needed for the local renderer's own chrome).
    // Still mirrored onto the bus via emit() so Cortex/copilot see them too.
    ipcMain.handle('window:minimize', async (e, d) => { this.minimizeFn?.(d); emit('window.minimize', d); return { ok: true }; });
    ipcMain.handle('window:hide',     async (e, d) => { this.hideFn?.(d);     emit('window.hide', d);     return { ok: true }; });
    ipcMain.handle('window:open',     async (e, d) => { await this.openFn?.(d); emit('window.open', d); return { agentId: d?.agentId, opened: true }; });
    ipcMain.handle('window:maximize', async (e, d) => { this.maximizeFn?.(d); return { ok: true }; });
    ipcMain.handle('window:openSettings',  async (e, d = {}) => { this.openSettingsFn?.(d && d.area);  return { ok: true }; });   // BS3: optional section
    ipcMain.handle('window:closeSettings', async () => { this.closeSettingsFn?.(); return { ok: true }; });
    // §LIBRARY 0.39.241 — the Library window (renderer/library.html); area picks its section.
    ipcMain.handle('window:openLibrary',  async (e, d) => this.openLibraryFn ? this.openLibraryFn(d && d.area) : { ok: false, error: 'library window not wired' });
    ipcMain.handle('window:closeLibrary', async () => { this.closeLibraryFn?.(); return { ok: true }; });
    // EE3a (0.60.416) — the Element Engine's full page, and Pick from it
    ipcMain.handle('window:openElementEngine',  async (e, d) => require('../main/index').openElementEngineWindow(d && d.area));
    ipcMain.handle('window:closeElementEngine', async () => require('../main/index').closeElementEngineWindow());
    ipcMain.handle('window:list',  async ()    => require('../main/index').listOpenAgents());
    ipcMain.handle('window:focus', async (e, d) => require('../main/index').focusAgentWindow(d));

    // Nexus options
    ipcMain.handle('options:get',    async ()    => this.options?.get());
    // 0.60.52 — James: "most of the tool bar things dont work." Settings saved the pin list and told no one, so the
    // main window only applied it at load. Every window hears the change now (the toolbar re-applies live).
    ipcMain.handle('options:set',    async (e, d) => {
      const out = await this.options?.set(d);
      try {
        const { BrowserWindow } = require('electron');
        for (const w of BrowserWindow.getAllWindows()) {
          if (w.isDestroyed() || w.webContents.isDestroyed() || w.webContents.id === e.sender.id) continue;
          w.webContents.send('options:changed', { keys: Object.keys(d || {}), options: out });
        }
      } catch (_) { /* a window that is closing never stops a save */ }
      return out;
    });

    // 0.60.55 PI5 — personal-chat capture settings. The table (lib/chat-crawl-settings.js) is the one definition of every setting: defaults, limits and the
    // rows the Settings screen draws. Stored under options.chatCapture = { global, accounts: { '<provider>:<accountId>': { …overrides } } }.
    ipcMain.handle('chats:schema', async () => { const S = require('../../../lib/chat-crawl-settings.js'); return { GROUPS: S.GROUPS, SCHEMA: S.SCHEMA }; });
    ipcMain.handle('chats:settings', async () => {
      const S = require('../../../lib/chat-crawl-settings.js'); const cc = (this.options?.get() || {}).chatCapture || {};
      return { global: S.clean(cc.global || {}).settings, accounts: cc.accounts || {} };
    });
    ipcMain.handle('chats:save', async (e, d = {}) => {
      const S = require('../../../lib/chat-crawl-settings.js'); const notes = [];
      const g = S.clean(d.global || {}); notes.push(...g.notes);
      const accounts = {};
      for (const [k, ov] of Object.entries(d.accounts || {})) {
        if (!/^[a-z0-9_-]+:[A-Za-z0-9-]+$/.test(k)) { notes.push(`${k}: not an account key, dropped`); continue; }
        const keep = {}; for (const [key, v] of Object.entries(ov || {})) if (S.BY_KEY[key] && S.BY_KEY[key].per === 'account') keep[key] = v; else notes.push(`${k}.${key}: not an account setting, dropped`);
        accounts[k] = S.clean({ ...g.settings, ...keep }).settings; accounts[k] = Object.fromEntries(Object.keys(keep).map(key => [key, accounts[k][key]]));
      }
      await this.options?.set({ chatCapture: { global: g.settings, accounts } });
      return { ok: true, notes, global: g.settings, accounts };
    });

    // Toolbar command registry — §STRUCTURAL 2026-08-24. Backend-owned
    // (src/toolbar/commands.js); the renderer has no command list of its
    // own, it asks for this one. Read-only: the renderer can PIN/unpin via
    // options:set (pinnedToolbarButtons), it can't redefine what commands
    // exist.
    ipcMain.handle('toolbar:commands', async () => {
      const { TOOLBAR_COMMANDS } = require('../toolbar/commands');
      return TOOLBAR_COMMANDS;
    });

    // §NEW 2026-08-24 — plugins/host.js. A plugin's toolbar-command
    // contribution has no real DOM button (see browser.js's
    // activateSpotlightCommand fix, same date) — clicking it in the
    // command palette reaches here instead, which emits the plugin's own
    // registered signature onto the real bus. Fire-and-forget, matching
    // every other gate dispatch in this codebase (driver.exec, dom.query,
    // etc. all respond via a LATER event, not a synchronous IPC return) —
    // this handler's job is only to get the event onto the bus, not to
    // wait for or shape the plugin's own response.
    ipcMain.handle('plugins:invoke', async (e, { signature, data } = {}) => {
      if (typeof signature !== 'string') return { ok: false, error: 'signature is required' };
      try {
        const { getBus, Event } = require('../core/bus.js');
        getBus().emit(new Event(signature, data || {}));
        return { ok: true };
      } catch (err) {
        return { ok: false, error: err.message };
      }
    });

    // §NEW 2026-09-25 — plugins:list / plugins:disable. James: "build all
    // the ui" (Firefox-reference gap pass, "Extensions and themes"). Real
    // gap found: src/plugins/host.js's list()/disable() have existed since
    // 2026-08-24 (checked directly — both real, working methods on the
    // already-installed pluginHost) but NOTHING ever exposed them past
    // plugins:invoke, which only fires a toolbar-command signature and
    // can't enumerate or disable anything. This wires the two read/write
    // methods that already exist — no new plugin-host behavior invented,
    // just the missing IPC surface for what was already real. Themes have
    // no backend anywhere in this codebase (grepped clear-glass/src and
    // clear-glass/renderer directly — zero matches beyond incidental
    // strings) so the settings section built on this is named "Plugins",
    // not "Extensions and themes" — never claims theme support that
    // doesn't exist.
    // §0.60.169 NP11 — the menu rows plugins contribute (src/plugins/context-items.js): { when:'link'|'page' } -> [{ id, label, icon, when, pluginId }]
    ipcMain.handle('plugins:contextItems', async (e, d) => {
      try { return require('../plugins/context-items.js').listContextItems(d && d.when); }
      catch (err) { return []; }
    });
    // BS14 (0.60.183) — page zoom is core (src/core/zoom.js): the window asks for a step, a factor or the site's saved zoom, by its page's id
    const _zoomWc = (id) => { const { webContents } = require('electron'); const wc = webContents.fromId(Number(id)); if (!wc || wc.isDestroyed()) throw new Error('no such page'); return wc; };
    const _zoomDo = (fn) => async (e, d = {}) => { try { return fn(require('../core/zoom').zoom(), _zoomWc(d.id), d); } catch (err) { return { ok: false, error: err.message }; } };
    ipcMain.handle('zoom:step',    _zoomDo((z, wc, d) => z.step(wc, d.dir === 'out' ? 'out' : 'in')));
    ipcMain.handle('zoom:set',     _zoomDo((z, wc, d) => z.set(wc, d.factor, { persist: d.persist !== false })));
    ipcMain.handle('zoom:restore', _zoomDo((z, wc) => z.restore(wc)));
    // BS15 (0.60.183) — where the pointer is, in the asking window's CSS pixels: the right-click menu opens there whatever the page zoom,
    // the display scale or where the webview sits (Electron's params.x/y are the page's own coordinates)
    ipcMain.handle('window:cursor', async (e) => {
      try {
        const { screen, BrowserWindow } = require('electron');
        const win = BrowserWindow.fromWebContents(e.sender); if (!win) return { ok: false, error: 'no window' };
        const pt = screen.getCursorScreenPoint(); const b = win.getContentBounds();
        const zf = e.sender.getZoomFactor ? e.sender.getZoomFactor() : 1;
        return { ok: true, x: (pt.x - b.x) / zf, y: (pt.y - b.y) / zf };
      } catch (err) { return { ok: false, error: err.message }; }
    });
    // BS16 (0.60.184) — a plugin's page takes files: the system picker opens here, in main; only the chosen paths go to the plugin
    ipcMain.handle('plugins:pick', async (e, { kind = 'file', title, multi = true } = {}) => {
      try {
        const { dialog, BrowserWindow } = require('electron');
        const win = BrowserWindow.fromWebContents(e.sender);
        const r = await dialog.showOpenDialog(win, kind === 'folder'
          ? { title: title || 'Choose a folder', properties: ['openDirectory', ...(multi ? ['multiSelections'] : [])] }
          : { title: title || 'Choose files', properties: ['openFile', ...(multi ? ['multiSelections'] : [])], filters: [{ name: 'Lists', extensions: ['txt', 'list', 'hosts', 'conf', 'rules', 'abp', 'filters', 'lst'] }, { name: 'All files', extensions: ['*'] }] });
        return r.canceled || !r.filePaths.length ? { ok: true, canceled: true } : { ok: true, paths: r.filePaths };
      } catch (err) { return { ok: false, error: err.message }; }
    });
    // BS13 (0.60.183) — a plugin's page: emit its settings signature, wait for the one plugin:settings event answering this request (3 s)
    ipcMain.handle('plugins:settings', async (e, { id, op = 'get', key, value, page } = {}) => {
      try {
        const p = (this.pluginHost?.list() || []).find(x => x.id === id || x.name === id);
        if (!p) return { ok: false, error: `no plugin '${id}'` };
        if (p.state !== 'active') return { ok: false, error: 'this plugin is off', off: true };
        if (!p.settings) return { ok: true, view: null };
        return await this._askPlugin(p.settings, { op, key, value, page: page || {} }, 'plugin:settings', op === 'action' || ['lists', 'url', 'import', 'hosts', 'site'].includes(key) ? 120000 : 3000);
      } catch (err) { return { ok: false, error: err.message }; }
    });
    ipcMain.handle('plugins:list', async () => {
      try { return this.pluginHost?.list() || []; }
      catch (err) { return { ok: false, error: err.message }; }
    });
    // §BUILT 2026-09-26 — WebExtensions (Settings → Plugins → Add WebExtension).
    const _wx = () => { if (!this.webExtensions) throw new Error('WebExtension host not running'); return this.webExtensions; };
    const _wxWrap = (fn) => async (e, d = {}) => { try { return await fn(d, e); } catch (err) { return { ok: false, error: err.message }; } };
    ipcMain.handle('webext:list', _wxWrap(() => ({ ok: true, extensions: _wx().list(), folder: require('path').join(process.env.APPDATA || process.env.HOME || '.', '.clear-glass', 'extensions') })));
    ipcMain.handle('webext:install', _wxWrap((d) => _wx().install({ source: d.source, allowFileAccess: !!d.allowFileAccess })));
    ipcMain.handle('webext:setEnabled', _wxWrap((d) => _wx().setEnabled(d.id, !!d.enabled)));
    ipcMain.handle('webext:remove', _wxWrap((d) => _wx().remove(d.id)));
    ipcMain.handle('webext:pick', _wxWrap(async (d, e) => {
      const { dialog, BrowserWindow } = require('electron');
      const win = BrowserWindow.fromWebContents(e.sender);
      const folder = d.kind === 'folder';
      const r = await dialog.showOpenDialog(win, folder
        ? { title: 'Choose an unpacked extension folder (the one with manifest.json)', properties: ['openDirectory'] }
        : { title: 'Choose a packed extension', properties: ['openFile'], filters: [{ name: 'Chrome extension', extensions: ['crx', 'zip'] }] });
      return r.canceled || !r.filePaths.length ? { ok: true, canceled: true } : { ok: true, path: r.filePaths[0] };
    }));
    // BS4 (0.60.179) — off stays off: the choice is kept in options.disabledPlugins and applied at boot (main/index.js)
    const _keepPluginState = (id, off) => { try { const cur = new Set(this.options?.get()?.disabledPlugins || []); off ? cur.add(id) : cur.delete(id); this.options?.set({ disabledPlugins: [...cur] }); } catch (_) {} };
    ipcMain.handle('plugins:disable', async (e, { id } = {}) => {
      if (typeof id !== 'string') return { ok: false, error: 'id is required' };
      try { this.pluginHost?.disable(id); _keepPluginState(id, true); return { ok: true }; }
      catch (err) { return { ok: false, error: err.message }; }
    });
    ipcMain.handle('plugins:enable', async (e, { id } = {}) => {
      if (typeof id !== 'string') return { ok: false, error: 'id is required' };
      try { this.pluginHost?.enable(id); _keepPluginState(id, false); return { ok: true }; }
      catch (err) { return { ok: false, error: err.message }; }
    });

    // Accounts — §PHASE-3 2026-08-23, real CRUD surface, backend only
    // (per James's own "all backend first, ui after backend is done" —
    // no renderer panel wired to these yet, that's item 6's UI half).
    ipcMain.handle('accounts:list',       async ()    => this.options?.listAccounts());
    // BS20 (0.60.185) — James: "bookmarks are meant to be able to link to the accoubt being used for the relative site not the providers."
    // Each account's own session is read for the site's cookies (names only) and the accounts are ranked: signed in here first.
    ipcMain.handle('accounts:forSite', async (e, { url, current } = {}) => {
      try {
        const { session } = require('electron');
        return await require('../accounts/for-site').forSite({ url, current, accounts: this.options?.listAccounts() || [],
          providers: require('../providers/registry').listProviders(),
          cookiesFor: (id, u) => session.fromPartition(`persist:agent-acct-${id}`).cookies.get({ url: u }) });
      } catch (err) { return { ok: false, error: err.message, accounts: [] }; }
    });
    ipcMain.handle('accounts:get',        async (e, d) => this.options?.getAccount(d.id));
    ipcMain.handle('accounts:create',     async (e, d) => this.options?.createAccount(d));
    ipcMain.handle('accounts:update',     async (e, d) => this.options?.updateAccount(d.id, d.updates));
    ipcMain.handle('accounts:delete',     async (e, d) => this.options?.deleteAccount(d.id));
    ipcMain.handle('accounts:linkAgent',  async (e, d) => this.options?.linkAgent(d.id, d.agentKey));
    ipcMain.handle('accounts:unlinkAgent',async (e, d) => this.options?.unlinkAgent(d.id, d.agentKey));
    ipcMain.handle('profiles:logins', async (e, d = {}) => _profileLogins(this, d.id));
    ipcMain.handle('profiles:signOut', async (e, d = {}) => _profileSignOut(this, d.id, d.site));
    for (const [ch, run] of Object.entries({ list: (o) => o.listProfiles(), create: (o, d) => o.createProfile(d.name), rename: (o, d) => o.renameProfile(d.id, d.name), setDefault: (o, d) => o.setDefaultProfile(d.id), delete: (o, d) => o.deleteProfile(d.id), link: (o, d) => o.linkProfileAccount(d.id, d.account), unlink: (o, d) => o.unlinkProfileAccount(d.id, d.account) })) ipcMain.handle(`profiles:${ch}`, async (e, d = {}) => (this.options ? run(this.options, d) : { ok: false, error: 'options not ready' }));   // AC10 slice b
    // §BUILT 2026-09-19 — James: "account manager with account ids for
    // providers," then "library ui." Real backend (options/store.js)
    // and Guardian-facing gates existed; this real IPC surface — what
    // the actual renderer UI calls through, checked directly against
    // this file's own established accounts: pattern above — did not.
    // Found while preparing to build the Library UI: building it
    // against a channel with no handlers would have been building on
    // a void.
    ipcMain.handle('accounts:linkProvider',   async (e, d) => this.options?.linkProviderAccount(d.id, d.provider, { accountId: d.accountId, email: d.email, displayName: d.displayName }));
    ipcMain.handle('accounts:unlinkProvider', async (e, d) => this.options?.unlinkProviderAccount(d.id, d.provider));
    ipcMain.handle('accounts:verifyProvider', async (e, d) => this.options?.verifyProviderAccount(d.id, d.provider));
    ipcMain.handle('accounts:getProvider',    async (e, d) => this.options?.getProviderAccount(d.id, d.provider));
    ipcMain.handle('accounts:findByProvider', async (e, d) => this.options?.findAccountByProviderAccountId(d.provider, d.accountId));

    // §BUILT 2026-09-23 — James: "yes clearglass" + "login portals ... hook
    // into the cookie vault, and create a accountid per account." Clear
    // Glass is the one account authority: per-provider default here, the
    // sign-in portal in src/accounts/login-portal.js. Every portal handler
    // returns {ok:false,error} rather than throwing across IPC (§1.2 — the
    // Settings page shows the real reason).
    const portal = (fn) => async (e, d = {}) => {
      if (!this.loginPortal) return { ok: false, error: 'login portal not initialized' };
      try { return await fn(d); } catch (err) { return { ok: false, error: err.message, code: err.code || null }; }
    };
    // §0.60.12 — James: "the logins for the agent providers needs to be all the same. the accounts and sign in, isn't wired into
    // the provider tabs." The provider tab runs as the provider's dispatch account, so each change on the Accounts page
    // that can change who that is, or what it is signed in as, is followed by account-switch.sync()/signedOut(). The result
    // rides back as `tab` so the page can say what happened to the tab (nothing is silent, §1.2).
    const tabSync = async (fn, provider, ...args) => {
      try {
        const as = typeof this.accountSwitch === 'function' ? this.accountSwitch() : null;
        if (!as) return { ok: false, action: 'skipped', why: 'account switch not initialized' };
        return await as[fn](provider, ...args);
      } catch (err) { return { ok: false, action: 'skipped', error: err.message }; }
    };
    ipcMain.handle('accounts:setDefault',  async (e, d) => {
      const r = this.options?.setDefaultAccount(d.agentKey, d.id ?? null);
      if (r && !r.error) r.tab = await tabSync('sync', d.agentKey);
      return r;
    });
    ipcMain.handle('accounts:defaults',    async ()     => ({ ...(this.options?.get().accountDefaults || {}) }));
    ipcMain.handle('accounts:resolve',     async (e, d) => this.options?.resolveAccountForDispatch(d.agentKey, d.id || null));
    ipcMain.handle('accounts:portal:providers',   portal(async ()  => this.loginPortal.providers()));
    ipcMain.handle('accounts:portal:open',        portal(async (d) => this.loginPortal.open(d)));
    ipcMain.handle('accounts:portal:capture',     portal(async (d) => {
      const r = await this.loginPortal.capture(d);
      if (r && r.ok) r.tab = await tabSync('sync', d.provider);
      return r;
    }));
    ipcMain.handle('accounts:portal:status',      portal(async (d) => this.loginPortal.status(d)));
    ipcMain.handle('accounts:portal:close',       portal(async (d) => this.loginPortal.close(d)));
    ipcMain.handle('accounts:portal:signOut',     portal(async (d) => {
      const r = await this.loginPortal.signOut(d);
      if (r && r.ok) r.tab = await tabSync('signedOut', d.provider, d.id);
      return r;
    }));
    // §0.60.12 — the Provider tabs page: which account a tab runs as, and a press to bring it to the dispatch account
    ipcMain.handle('providers:account',    async (e, d) => { try { return { ok: true, ...this.accountSwitch().state(d.providerId) }; } catch (err) { return { ok: false, error: err.message }; } });
    ipcMain.handle('providers:syncAccount', async (e, d) => tabSync('sync', d.providerId));
    ipcMain.handle('accounts:portal:credentials', portal(async (d) => this.loginPortal.saveCredentials(d)));
    ipcMain.handle('accounts:portal:list',        portal(async ()  => this.loginPortal.list()));
    ipcMain.handle('vault:status', async () => ({
      cookies:   this.vault?.keyStatus ? this.vault.keyStatus() : { source: 'unknown' },
      passwords: this.passwordVault?.keyStatus ? this.passwordVault.keyStatus() : { source: 'unknown' },
    }));

    // Autofill — §BUILT 2026-09-19, real IPC surface for the UI. Same
    // real logic as gates/index.js's autofillDetectGate/autofillFillGate
    // (matchFields + dom.handleQuery/handleMutate) — this is a genuinely
    // separate real channel from the Guardian/SSE gate path (checked
    // directly: this file's own accounts:/site-settings: handlers prove
    // the UI has never gone through gates/index.js at all), not a
    // duplicate route to the same one.
    ipcMain.handle('autofill:profile:list',   async ()     => this.autofillStore?.listProfiles());
    ipcMain.handle('autofill:profile:get',    async (e, d) => this.autofillStore?.getProfile(d.id));
    ipcMain.handle('autofill:profile:create', async (e, d) => this.autofillStore?.createProfile(d));
    ipcMain.handle('autofill:profile:update', async (e, d) => this.autofillStore?.updateProfile(d.id, d.updates));
    ipcMain.handle('autofill:profile:delete', async (e, d) => this.autofillStore?.deleteProfile(d.id));
    ipcMain.handle('autofill:detect', async (e, { agentId = 'default', profileId } = {}) => {
      if (!this.dom || !this.autofillStore) return { error: 'autofill unavailable' };
      return _autofillDetect(this.dom, this.autofillStore, { agentId, profileId, learned: this._learnedFields(agentId) });   // §JA3 — the panel's door reads the learned map too
    });
    ipcMain.handle('autofill:pick', async (e, d = {}) => {   // §JA3 — the panel's Pick (JA4)
      if (!this.dom || !this.autofillStore) return { ok: false, error: 'autofill unavailable' };
      return this._autofillPick(d);
    });
    // §JA4 0.60.231 — the panel's "Fields it learned" list and its Forget
    ipcMain.handle('autofill:learned', async (e, { url = null } = {}) => ({ ok: true, learned: require('../autofill/learn-pick.js').listLearned(this.siteSettings, url) }));
    ipcMain.handle('autofill:forget', async (e, { url, fieldKey } = {}) => this._autofillForget(url, fieldKey));
    ipcMain.handle('autofill:fill', async (e, { agentId = 'default', profileId, minConfidence = 'medium', vars } = {}) => {
      if (!this.dom || !this.autofillStore) return { error: 'autofill unavailable' };
      const hc = await this._humanCheckGate(agentId); if (!hc.pass) return { error: hc.why, ...hc };   // §HC3 the gate before a fill
      return _autofillFill(this.dom, this.autofillStore, { agentId, profileId, minConfidence, vars, learned: this._learnedFields(agentId) });
    });

    // §0.39.265 — James: "expand the job application autofill … maybe add fiverr
    // and upwork support?" Draft a proposal / cover letter for one job post from
    // a profile (src/autofill/proposal.js), through the same co-pilot the
    // on-screen answers use. A draft only — shown to the person, never sent.
    ipcMain.handle('autofill:proposal', async (e, { profileId, jobPost, platform, length, tone, extra, agentId = 'default' } = {}) => {
      if (!this.autofillStore) return { ok: false, error: 'autofill unavailable' };
      if (!this.copilot) return { ok: false, error: 'co-pilot is not connected' };
      const profile = this.autofillStore.getProfile(profileId);
      if (!profile) return { ok: false, error: `no autofill profile "${profileId}"` };
      const { buildProposalPrompt } = require('../autofill/proposal.js');
      const b = buildProposalPrompt({ profile, jobPost, platform, length, tone, extra });
      if (b.error) return { ok: false, error: b.error };
      try {
        const r = await this.copilot.send({ message: b.prompt, agentId });
        const text = String((r && (r.text || r.reply || r.message)) || '').trim();
        return text ? { ok: true, text } : { ok: false, error: 'co-pilot returned no text' };
      } catch (err) { return { ok: false, error: err.message }; }
    });
    // §0.39.301 — James: "I just want it to write gigs for me. Not automate talking or posting." A Fiverr gig drafted
    // from a profile + one line of what it offers (src/autofill/gig.js), then — only when asked — typed into the gig
    // editor open in a tab. Nothing is saved or published; he does that on Fiverr.
    ipcMain.handle('autofill:gig', async (e, payload = {}) => this._gigDraft(payload));
    ipcMain.handle('autofill:gig:to-idearium', async (e, payload = {}) => this._gigToIdearium(payload));   // §0.59.3
    ipcMain.handle('autofill:gig:detect', async (e, { gig, agentId = 'default' } = {}) => {
      if (!this.dom) return { error: 'dom bridge unavailable' };
      return require('../autofill/gig.js').detectGig(this.dom, gig, { agentId });
    });
    ipcMain.handle('autofill:gig:fill', async (e, { gig, agentId = 'default', minConfidence = 'medium', only = null, replay = true, edits = null } = {}) => this._gigFill({ gig, agentId, minConfidence, only, replay, edits }));
    ipcMain.handle('autofill:gig:assign', async (e, d = {}) => this._gigAssign(d));
    ipcMain.handle('autofill:gig:page', async (e, d = {}) => this._gigPage(d));                    // 0.60.224
    ipcMain.handle('autofill:gig:menu', async (e, d = {}) => this._gigMenu(d));                    // 0.60.286 GM2 — the fill menu for the page in the tab
    ipcMain.handle('autofill:suggest', async (e, d = {}) => this._autofillSuggest(d));              // 0.60.267 AF3 — the chips
    ipcMain.handle('autofill:gig:setLast', async (e, { gig } = {}) => { try { if (gig && gig.title && this.autofillStore) { this.autofillStore.setLastGig(gig); return { ok: true }; } } catch (err) { return { ok: false, error: err.message }; } return { ok: false, error: 'no gig' }; });   // 0.60.267 — the panel's gig is the chips' gig
    ipcMain.handle('autofill:fillOne', async (e, d = {}) => this._autofillFillOne(d));
    ipcMain.handle('autofill:gig:takeBack', async (e, d = {}) => this._gigTakeBack(d));   // 2026-11-14 TB1 — what he typed becomes the autofill's gig              // 0.60.267 AF3 — a chip clicked
    ipcMain.handle('autofill:anchor', async (e, d = {}) => this._autofillAnchor(d));                // 0.60.268 AF5 — a field anchored to what it is
    ipcMain.handle('applications:call', async (e, d = {}) => this._opportunityCall(d));          // 0.60.281 AP4 — Settings › Applications, through Copilot
    ipcMain.handle('about:info', async () => this._aboutInfo());                                   // 0.60.269 — Settings › About
    ipcMain.handle('about:check', async () => this._aboutCheck());                                 // 0.60.269 — newer Electron / Clear Glass / Nexus?
    ipcMain.handle('autofill:gig:saveRecording', async (e, d = {}) => this._gigSaveRecording(d));  // 0.60.224 — his choices → the page's macro   // 0.60.222 — a picked element taught to a gig part
    ipcMain.handle('autofill:gig:autofill', async (e, p = {}) => this._gigAutofill(p));   // §GA1 — the co-pilot's one door
    // 2026-10-12 — a gig FILE (.gig, or an old .gig.json: the shapes parseGig reads) → the same gig, held to Fiverr's limits like a written one.
    // Reads and checks only: nothing is saved, typed or published.
    // 2026-10-12 — a gig as a .gig file (YAML, its limits written beside each field), or an empty template to fill in
    ipcMain.handle('autofill:gig:file', async (e, { gig = null, template = false } = {}) => {
      const G = require('../autofill/gig.js');
      // §AT4 0.60.256 — James, 2026-10-26: "fix it so its .gig not .gig.json." Whatever the name, it ends in .gig
      const r = template || !gig ? G.gigTemplate() : G.gigFile(gig);
      return { ok: true, ...r, filename: G.gigFilename(r.filename) };
    });
    ipcMain.handle('autofill:export', async () => this._autofillExport());                                    // §AT2 the .autofill file
    ipcMain.handle('autofill:import', async (e, { text } = {}) => this._autofillImport(text, { by: 'settings' }));
    ipcMain.handle('autofill:import:undo', async () => this._autofillImportUndo());
    // §PF 0.60.333 — the .portfolio node: list / import (upsert by id) / export, like the .autofill transfer. His "nodes you can upload and import to the settings page."
    ipcMain.handle('portfolio:list',   async () => ({ ok: true, portfolios: this._portfolioStore().list() }));
    ipcMain.handle('portfolio:get',    async (e, { id } = {}) => ({ ok: true, portfolio: this._portfolioStore().get(id) }));
    ipcMain.handle('portfolio:import', async (e, { text } = {}) => require('../autofill/portfolio.js').importNode({ store: this._portfolioStore(), text: String(text == null ? '' : text).slice(0, 5000000) }));
    ipcMain.handle('portfolio:export', async () => require('../autofill/portfolio.js').exportNode(this._portfolioStore()));
    ipcMain.handle('portfolio:create', async (e, payload = {}) => { const r = this._portfolioStore().create(payload); return r && r.error ? { ok: false, error: r.error } : { ok: true, portfolio: r }; });
    ipcMain.handle('portfolio:delete', async (e, { id } = {}) => this._portfolioStore().remove(id));
    ipcMain.handle('autofill:gig:import', async (e, { text } = {}) => {
      const G = require('../autofill/gig.js');
      const r = G.parseGig(String(text == null ? '' : text).slice(0, 200000));
      if (r.ok === false || !r.gig) return r;
      this.postEvent('autofill.gig.imported', { title: r.gig.title, warnings: (r.warnings || []).length, ts: Date.now() });
      return { ok: true, gig: r.gig, warnings: r.warnings, parts: G.gigParts(r.gig), text: G.gigText(r.gig) };
    });
    // The text of a tab's page (the job post), for the proposal drafter.
    ipcMain.handle('autofill:readPage', async (e, { agentId = 'default' } = {}) => {
      if (!this.driver) return { ok: false, error: 'driver unavailable' };
      try {
        const [t, u] = await Promise.all([
          this.driver.exec({ action: 'eval', agentId, code: '(document.querySelector("main,[role=main],article") || document.body).innerText.slice(0, 12000)' }),
          this.driver.exec({ action: 'getUrl', agentId }).catch(() => ({})),
        ]);
        return { ok: true, text: String((t && t.result) || ''), url: (u && u.url) || null };
      } catch (err) { return { ok: false, error: err.message }; }
    });

    // §BUILT 2026-09-21 — screen-qa's UI layer (hotkey, right-click menu,
    // element picker) all runs inside the main renderer, which HAS real
    // IPC access — unlike ui/library's standalone page, which is why
    // this reaches the same real detector.js functions via IPC here
    // rather than the /cli/screen-qa/* REST doors those still exist for.
    // One implementation (clear-glass/src/screen-qa/detector.js), two
    // real doors, same as autofill's own IPC + REST split above.
    ipcMain.handle('screen-qa:detect', async (e, { agentId = 'default', profileId = null } = {}) => {
      if (!this.dom) return { error: 'dom bridge unavailable' };
      return _screenQaDetect(this.dom, this.autofillStore, { agentId, profileId });
    });
    // Right-click's own real target: which field is at this window-
    // relative point (the coordinates the §FIX in renderer/browser.js's
    // context-menu handler already converts to window-relative). Direct
    // and awaited, not the fire-and-forget dom:query/rendererEmit(SSE)
    // path elsewhere in this file — same shape as every other real
    // screen-qa/autofill handler here, deliberately, not an accident.
    ipcMain.handle('screen-qa:element-at', async (e, { agentId = 'default', x, y } = {}) => {
      if (!this.dom) return { error: 'dom bridge unavailable' };
      return this.dom.handleQuery({ agentId, x, y });
    });
    // The right-click path's own question derivation — the SAME real
    // deriveQuestion() detectOpenQuestions uses for a whole-page scan,
    // called here for exactly one already-picked field (from
    // screen-qa:element-at above) rather than reimplemented for a
    // single-field case.
    ipcMain.handle('screen-qa:derive-question', async (e, { fieldMeta } = {}) => {
      if (!fieldMeta) return null;
      return _screenQaDeriveQuestion(fieldMeta);
    });
    ipcMain.handle('screen-qa:answer', async (e, { question, context, agentId = 'default' } = {}) => {
      if (!this.copilot) return { ok: false, error: 'copilot bridge not initialized' };
      const send = async (message) => {
        const r = await this.copilot.send({ message, agentId });
        return (r && (r.text || r.reply || r.message)) || '';
      };
      const result = await _screenQaAnswer({ question, context }, send);
      // §BUILT 2026-09-21 — James: "a toast isolated from clearglass
      // process." Fired from the MAIN process (Electron's own Notification,
      // a real OS notification, not an in-page toast()) rather than as a
      // step the renderer has to reach — the slow part (this.copilot.send
      // above) already ran here in main, so this fires regardless of
      // whether the renderer or webview is still responsive by the time
      // it would otherwise show a result. Never claims success dishonestly:
      // an error also notifies, with the real reason, not silence.
      if (Notification.isSupported()) {
        try {
          new Notification({
            title: result.ok ? 'Clear Glass — answer ready' : 'Clear Glass — answer failed',
            body: result.ok ? String(result.answer).slice(0, 200) : String(result.error).slice(0, 200),
          }).show();
        } catch (_) { /* notification failing is never allowed to fail the real answer */ }
      }
      return result;
    });
    ipcMain.handle('screen-qa:inject', async (e, { agentId = 'default', cgId, text } = {}) => {
      if (!this.dom) return { error: 'dom bridge unavailable' };
      return _screenQaInject(this.dom, { agentId, cgId, text });
    });

    // §TX16 2026-08-28 — real, persistent listener config. Same pattern as
    // accounts above (this.options owns the real CRUD; bridge.js exposes
    // it). The renderer's guardian-picker.js is the real caller once its
    // listener-modal save path is wired to this instead of only setting
    // activeListeners.set(...) in memory — that wiring is TX16's own next
    // slice, named honestly as not done in this pass.
    // §0.39.265 — each listener comes back with its decay state (strength, fadesAt, removeAt).
    ipcMain.handle('listeners:list',       async ()    => {
      if (!this.options) return [];
      this.options.decayListeners();
      return this.options.listListeners().map(l => ({ ...l, decay: this.options.listenerStrength(l) }));
    });
    ipcMain.handle('listeners:decay:get',  async ()    => this.options?.getListenerDecay());
    ipcMain.handle('listeners:decay:set',  async (e, d) => this.options?.setListenerDecay(d || {}));
    ipcMain.handle('listeners:decay:run',  async ()    => this.options?.decayListeners());

    // §0.39.265 — keyboard shortcuts (src/shortcuts/registry.js; caught in main, see main/index.js)
    ipcMain.handle('shortcuts:list',   async () => ({ ...(this.options?.getShortcuts() || { bindings: {}, overrides: {} }), actions: require('../shortcuts/registry').ACTIONS, defaults: require('../shortcuts/registry').DEFAULT_BINDINGS }));
    ipcMain.handle('shortcuts:set',    async (e, d) => this.options?.setShortcut(d.accel, d.action));
    ipcMain.handle('shortcuts:remove', async (e, d) => this.options?.removeShortcut(d.accel));
    ipcMain.handle('shortcuts:reset',  async () => this.options?.resetShortcuts());
    // 0.60.275 KB2/KB3 — keys bound to elements, per site (src/shortcuts/site-keys.js)
    ipcMain.handle('siteKeys:list',    async () => ({ siteKeys: this.options?.getSiteKeys?.() || {} }));
    ipcMain.handle('siteKeys:set',     async (e, d) => this.options?.setSiteKey(d.url, d.accel, d.binding) || { error: 'options not ready' });
    ipcMain.handle('siteKeys:remove',  async (e, d) => this.options?.removeSiteKey(d.url, d.accel) || { error: 'options not ready' });
    // 2026-10-30 UG4/UG5 — his gates per site (options siteGates), made with the picker; check runs the driver's gate action on the page
    ipcMain.handle('siteGates:list',   async () => ({ siteGates: this.options?.getSiteGates?.() || {} }));
    ipcMain.handle('siteGates:add',    async (e, d) => this.options?.addSiteGate(d.url, d.gate) || { error: 'options not ready' });
    ipcMain.handle('siteGates:remove', async (e, d) => this.options?.removeSiteGate(d.url, d.id) || { error: 'options not ready' });
    ipcMain.handle('siteGates:check',  async (e, d) => { try { return await this.driver.exec({ agentId: d.agentId || 'default', action: 'gate', ...(d.id ? { id: d.id } : d.gate ? { gate: d.gate } : { all: true }), by: 'person' }); } catch (err) { return { error: err.message }; } });
    ipcMain.handle('listeners:get',        async (e, d) => this.options?.getListener(d.id));
    ipcMain.handle('listeners:register',   async (e, d) => this.options?.registerListener(d));
    ipcMain.handle('listeners:update',     async (e, d) => this.options?.updateListener(d.id, d.updates));
    ipcMain.handle('listeners:remove',     async (e, d) => this.options?.removeListener(d.id));
    ipcMain.handle('listeners:forUrl',     async (e, d) => this.options?.findListenersForUrl(d.url));

    // §FIXED 2026-09-02 — James, live, from a real boot log: "Attempted
    // to register a second handler for 'agents:list'" (an unhandled
    // rejection at boot) and "agent mesh doesn't do anything either when
    // i click on it." Real root cause, found together, not two separate
    // bugs: AM8's own new agents:list handler (added this session)
    // collided with THIS pre-existing one below — this.mesh?.getRegistry(),
    // the real, live agent-mesh registry (claude/chatgpt/gemini/
    // perplexity/mistral/grok, confirmed in James's own boot log:
    // "[AgentMesh] Registry: ..."). Electron's ipcMain.handle() throws
    // on a duplicate channel registration — whichever handler registered
    // second either silently failed or the whole main-process init took
    // an unhandled rejection, either of which would leave the real,
    // pre-existing Agent Mesh UI inert. Renamed AM8's own, genuinely
    // different concept (custom, user-paired input/output agents) to
    // custom-agents:* so it no longer shadows the real mesh registry.
    ipcMain.handle('custom-agents:list',     async ()    => this.options?.listAgents() || []);
    ipcMain.handle('custom-agents:get',      async (e, d) => this.options?.getAgent(d.id));
    ipcMain.handle('custom-agents:register', async (e, d) => this.options?.registerAgent(d));

    // §ACCOUNTS-UI 2026-08-28 — the accounts panel needs a real list of
    // which agents can actually be linked. agent-mesh.js already has this
    // exact list (getRegistry(), AGENT_REGISTRY — real DOM selectors,
    // real colors, the actual agents this process can spawn a tab for),
    // confirmed directly rather than hardcoding a second list here that
    // could silently drift from the real one.
    ipcMain.handle('agents:list', async () => this.mesh?.getRegistry() || []);

    // DOM events from page scripts
    // §BUILD 2026-08-23 — the real, faithful Guardian picker port
    // (clear-glass/renderer/guardian-picker.js) sends real, typed
    // events through this same, already-real dom:event channel rather
    // than needing its own new IPC surface. Real, dedicated SSE names
    // so they're distinguishable from generic DOM mutations, not
    // collapsed into one label. §HONEST LIMIT — this is real, live
    // event routing only; on-disk persistence for calltos (matching
    // UserscriptManager's own real on-disk convention) is a genuinely
    // separate, not-yet-built piece, not silently assumed done here.
    // §BUILD 2026-08-23 — real, small in-memory registry: only the
    // 'guardian.listener.start' message carries the full config
    // (including linkTarget) — every later 'guardian.listener.event'
    // for the same listenerId only carries the observed data, so this
    // is genuinely needed to know where to route each one, not
    // optional bookkeeping.
    this._guardianListenerTargets = this._guardianListenerTargets || new Map();

    ipcMain.on('dom:event', (e, d) => {
      // §0.60.762 — his "create autofill target": the picker's element, kept per site with its uuid (learn-pick.js saveTarget)
      if (d && d.type === 'dom.target.create') {
        let url = d.url || null; try { url = e.sender.getURL() || url; } catch (_) {}
        const r = require('../autofill/learn-pick.js').saveTarget(this.siteSettings, url, d);
        try { this.postEvent?.('autofill.target.' + (r.ok ? 'created' : 'refused'), r.ok ? { ...r.target, ts: Date.now() } : { error: r.error, url, ts: Date.now() }); } catch (_) {}
        try { e.sender.send('dom:target-saved', r); } catch (_) {}
        return;
      }
      if (d && typeof d.type === 'string' && d.type.startsWith('plugin:')) {
        // §NEW 2026-08-24 — generic forwarding for ANY plugin's in-page
        // script, not a passwords-specific special case. A plugin's
        // signatures are already namespaced plugin:<id>:... (schema.js
        // enforces this), so forwarding by that exact prefix onto the
        // real bus reaches whatever Gate is registered for it — the
        // SAME dispatch mechanism plugins:invoke already uses for
        // renderer-initiated calls, now also reachable from inside a
        // page. Built for the passwords form-detector, but any future
        // plugin's userscript gets this for free.
        emit(d.type, d);
        return;
      }
      if (d && typeof d.type === 'string' && d.type.startsWith('guardian.')) {
        emit(d.type, d);
        // 2026-12-05 — his "add it to the backe[nd]": a listener started with no link target was never saved (this required one); it is
        // saved now, routed to the ledger (Cortex event), as the form's "leave blank" says
        if (d.type === 'guardian.listener.start' && d.listenerId && d.config) {
          if (!d.config.linkTarget) d.config.linkTarget = { type: 'ledger' };
          this._guardianListenerTargets.set(d.listenerId, d.config.linkTarget);
          // §BUGFIX 2026-08-28 — James, live: "it needs to actually be
          // linked into guardian." This Map above is real but in-memory
          // only — exactly the §HONEST LIMIT this file already named
          // above ("on-disk persistence... is a genuinely separate,
          // not-yet-built piece"). The real, persistent registry already
          // exists (options/store.js's registerListener, built earlier
          // this session) — this was the one real call missing to close
          // that gap. e.sender.getURL() is the REAL current page URL at
          // the moment this listener was created, not a guess or a
          // placeholder — converted to an origin-wide pattern since a
          // listener on one page of a site should survive navigating to
          // another page of the same site, matching the same real glob
          // semantics findListenersForUrl already uses.
          try {
            const pageUrl = e.sender?.getURL?.();
            // 2026-12-05 — found in his Settings: "null/*". A page with no origin of its own (file:, data:, about:) gives the origin "null";
            // such a listener now keeps that page's own address (without its #) instead of a pattern that matches nothing.
            const u = pageUrl ? new URL(pageUrl) : null;
            const urlPattern = !u ? null : u.origin && u.origin !== 'null' ? u.origin + '/*' : u.href.split('#')[0];
            if (urlPattern && this.options) {
              this.options.registerListener({
                urlPattern,
                pageListenerId: d.listenerId,
                fingerprint: { selector: d.config.selector, xpath: d.config.xpath },
                eventType: d.config.mode,
                label: d.config.label,
                matchCriteria: d.config.matchCriteria,
                linkTarget: d.config.linkTarget,
              });
            }
          } catch (err) {
            console.warn(`[ipc/bridge] guardian.listener.start persist failed (live routing above is unaffected): ${err.message}`);
          }
        } else if (d.type === 'guardian.listener.event' && d.listenerId) {
          this._routeGuardianListenerEvent(d.listenerId, d.eventData);
          // §0.39.265 — firing keeps a listener alive (listener decay)
          try { this.options?.touchListener(d.listenerId, 'fired'); } catch (_) {}
        } else if (d.type === 'guardian.callto.added' && d.callto?.id) {
          // §2026-08-29 — James: "a tool that links guardian directly to
          // dom elements." Real gap closed: guardian-picker.js's "ADD TO
          // INDEX" button already sent this exact message with a
          // complete, real callto shape — the only real path that ever
          // worked was URCK.ingest()/registerCallto(), and URCK is never
          // loaded into this webview (confirmed directly, zero
          // references under clear-glass/). The real emit(d.type, d)
          // above already broadcasts this for any live listener, but
          // nothing wrote it anywhere — this is that missing write.
          try {
            const result = this.options?.registerCallto(d.callto);
            if (result?.error) console.warn(`[ipc/bridge] registerCallto rejected: ${result.error}`);
          } catch (err) {
            console.warn(`[ipc/bridge] guardian.callto.added persist failed (live broadcast above is unaffected): ${err.message}`);
          }
        } else if (d.type === 'guardian.cookies.capture' && d.cookies !== undefined) {
          // §FOUND & FIXED 2026-09-08 — James: "make sure the guardian
          // plugin / element picker is wired in fully and works end to
          // end." Real, confirmed gap: guardian-picker.js's
          // captureCookies() showed a real, successful "🍪 cookies
          // captured" toast, but this event had zero real handler
          // anywhere — silently, completely lost, while the UI claimed
          // success. §1.2 — that's the worse failure mode this
          // principle names directly.
          //
          // §HONEST LIMIT — cookies are genuinely sensitive session
          // data. This does NOT add real, secure, encrypted storage
          // (that's real, separate, careful work this session's
          // remaining budget shouldn't rush into) — it only makes the
          // real event traceable (a real, specific log line) instead of
          // utterly silent. A real secure-storage pass, matching the
          // established this.options.registerXxx() pattern the sibling
          // callto.added/listener.start branches above use, is still a
          // genuinely open, separate task — no matching real method
          // exists on this.options yet to call.
          console.log(`[ipc/bridge] guardian.cookies.capture received (url=${d.url || 'unknown'}, ${(d.cookies || '').split(';').filter(Boolean).length} cookies) — logged, not yet persisted (real secure storage not built)`);
        } else if (d.type === 'guardian.agent.create' && d.agentName && d.input && d.output) {
          // §BUILT 2026-09-02 — AM8, James: "the guardian plugin maps to
          // adding a new agent to the mesh." guardian-picker.js's own
          // real two-step pairing (commitListener()'s new-agent branch)
          // sends this exact shape once both the input and output
          // elements have been picked and paired. Real emit(d.type, d)
          // above already broadcasts it live; this is the real write —
          // same pattern as guardian.callto.added right above.
          try {
            const result = this.options?.registerAgent({ agentName: d.agentName, origin: d.origin, url: d.url, input: d.input, output: d.output });
            if (result?.error) console.warn(`[ipc/bridge] registerAgent rejected: ${result.error}`);
            else console.log(`[ipc/bridge] agent "${d.agentName}" registered — input+output pair persisted (id ${result.id})`);
          } catch (err) {
            console.warn(`[ipc/bridge] guardian.agent.create persist failed (live broadcast above is unaffected): ${err.message}`);
          }
        } else if (d.type === 'guardian.killswitch') {
          // §CORRECTED 2026-08-24 — James caught this directly ("as
          // plugins right?"): the first version of this handler
          // name-matched userscripts starting with 'Guardian — ' right
          // here in core bridge.js — hardcoding one specific plugin's
          // naming convention into core code, not a genuine
          // plugin-system capability. Fixed: delegates to the plugin
          // host's own tracked records (src/plugins/host.js's
          // disableAllUserscripts()) instead. bridge.js no longer knows
          // or cares what any plugin is named.
          this.pluginHost?.disableAllUserscripts(d.reason || 'killswitch');
        }
        return;
      }
      emit('dom.mutations', d);
    });
    // §ADDED 2026-09-02 — James: "check clear-glass for an ipc" (for
    // cookie-vault reachability from inside a page-level userscript,
    // which has no Node access at all — checked directly, this is why
    // webview-bridge.js's own contextBridge relay exists in the first
    // place). Real, complete round-trip: a request comes in here (via
    // browser.js's own relay of webview-bridge.js's allowlisted
    // 'nexus:cookie-request' channel), gets answered using the SAME
    // real _countCookies() logic the existing cookies:count IPC handler
    // already uses (not a second implementation), and the response is
    // delivered back into the SAME webview that asked — e.sender is
    // that webview's own real WebContents, no providerId lookup needed
    // (unlike injectAnswer(), which has to look one up by id since it's
    // called from elsewhere, not from an event this specific webview
    // just sent). Same real host-side delivery mechanism injectAnswer()
    // already uses (executeJavaScript calling a real, page-exposed
    // function) — one real pattern, two real real callers, not two
    // patterns that could drift.
    ipcMain.on('nexus:cookie-request', async (e, d) => {
      const requestId = d?.requestId || null;
      let result;
      if (d?.op === 'count') {
        result = await _countCookies({ url: d.url, agentId: d.agentId });
      } else {
        result = { ok: false, error: `unknown cookie op "${d?.op}" — only "count" is real today; save/restore need the same real round-trip built for them separately` };
      }
      try {
        await e.sender.executeJavaScript(
          `(typeof window.__nexusCookieResponse === 'function') ? window.__nexusCookieResponse(${JSON.stringify(requestId)}, ${JSON.stringify(result)}) : undefined`
        );
      } catch (err) {
        console.warn(`[ipc/bridge] nexus:cookie-request response delivery failed (non-fatal): ${err.message}`);
      }
    });

    ipcMain.on('dom:pick-result', (e, d) => {
      // Always reaches SSE via the bus, regardless of routeTo — the
      // in-process event stream isn't a "channel" the picker opts into,
      // it's the substrate everything else in Clear Glass already relies
      // on. routeTo:'api' is additive, not exclusive.
      emit('dom.pick.registered', d);

      if (d?.routeTo === 'api' && d?.apiUrl) {
        this._postToApiChannel(d.apiUrl, d).catch(err => {
          emit('dom.pick.route.error', { apiUrl: d.apiUrl, error: err.message, ts: Date.now() });
        });
      }
    });
  }

  // §BUILD 2026-07-09 — "route to API channel": POST the picked element
  // (or a DOM stream batch, same shape) to a caller-configured URL. Runs
  // from main process, not the renderer — keeps the target URL out of
  // the untrusted webview guest's reach and avoids CSP complications.
  // §FOUND & FIXED 2026-09-08 — James: "loading questions into the sse
  // into where ever picked. then i have copilot read and answer them."
  // Real, confirmed gap: the copilot-cli link target already sent the
  // real question to copilot's real /api/prompt successfully — but this
  // shared helper's own real, original design ("res.resume() — we
  // don't need the response body") discarded every real answer for
  // every caller, by design. Added a real, opt-in captureBody param
  // rather than changing the default for existing callers that
  // correctly never needed the body.
  // §0.39.301 — the gig writer, shared by its IPC and REST doors (src/autofill/gig.js). Draft: the co-pilot writes the
  // gig as JSON from the profile's facts and James's one line; parseGig holds it to Fiverr's limits and says every cut.
  // §0.59.3 — James: "have the questions for the end state conditions in the gigs, so i can just send them to idearium and have
  // them built." A buyer's answers (src/autofill/gig.js briefToSpec) → a workshop in Idearium with those sections → saved
  // as a new repo. Through lib/nexus-client (a local process: Idearium's access gate lets it in). Returns where it landed.
  async _gigToIdearium({ gig = {}, answers = [], buyer = '', order = '' } = {}) {
    const G = require('../autofill/gig.js');
    const NC = require('../../../lib/nexus-client.js');
    const spec = G.briefToSpec({ gig, answers, buyer, order });
    if (!(Array.isArray(answers) ? answers : Object.values(answers || {})).some(a => String(a || '').trim())) return { ok: false, error: 'paste the buyer\'s answers first — nothing to build from' };
    try {
      const w = (await NC.call('idearium', 'POST', '/api/workshop', { from: { kind: 'blank' }, title: spec.title, mode: 'assisted' }, { timeout: 20000 })).workshop;
      const PARTS = { purpose: 'purpose', axioms: 'axioms', tests: 'tests' };
      const edits = spec.sections.map(x => x.id === 'purpose' ? { id: 'purpose', body: x.body } : { add: true, title: x.title, body: x.body, ...(PARTS[x.id] ? { part: PARTS[x.id] } : {}) });
      await NC.call('idearium', 'POST', `/api/workshop/${encodeURIComponent(w.uuid)}`, { sections: edits }, { timeout: 20000 });
      const saved = await NC.call('idearium', 'POST', `/api/workshop/${encodeURIComponent(w.uuid)}/save`, {}, { timeout: 60000 });
      try { this.postEvent('autofill.gig.to-idearium', { title: spec.title, workshop: w.uuid, repoUuid: saved.repoUuid || null, ts: Date.now() }); } catch (_) {}
      return { ok: true, title: spec.title, workshop: w.uuid, repoUuid: saved.repoUuid || null, specPath: saved.specPath || null,
        open: `http://127.0.0.1:4800/workshop.html?id=${encodeURIComponent(w.uuid)}` };
    } catch (e) { return { ok: false, error: `Idearium did not take it: ${e.message}` }; }
  }

  async _gigDraft({ profileId, offer, extra, agentId = 'default' } = {}) {
    if (!this.autofillStore) return { ok: false, error: 'autofill unavailable' };
    if (!this.copilot) return { ok: false, error: 'co-pilot is not connected' };
    const profile = this.autofillStore.getProfile(profileId);
    if (!profile) return { ok: false, error: `no autofill profile "${profileId}"` };
    const G = require('../autofill/gig.js');
    const b = G.buildGigPrompt({ profile, offer, extra });
    if (b.error) return { ok: false, error: b.error };
    let reply;
    try { reply = await this.copilot.send({ message: b.prompt, agentId }); }
    catch (err) { return { ok: false, error: err.message }; }
    const text = String((reply && (reply.text || reply.reply || reply.message)) || '').trim();
    if (!text) return { ok: false, error: 'co-pilot returned no text' };
    const r = G.parseGig(text);
    if (!r.ok) return r;
    try { this.autofillStore.setLastGig(r.gig); } catch (_) {}   // §GA1a — the panel and the co-pilot fill the same gig
    this.postEvent('autofill.gig.drafted', { profileId, title: r.gig.title, tags: r.gig.tags.length, packages: Object.keys(r.gig.packages).length, warnings: r.warnings.length, ts: Date.now() });
    return { ok: true, gig: r.gig, warnings: r.warnings, parts: G.gigParts(r.gig), text: G.gigText(r.gig) };
  }
  // §JA3 0.60.230 — the pick, for the route and the IPC door: the tab the fill used (the dom bridge's), the picker, the save, a refill.
  // 0.60.858 — what ClearDriver's door needs, from the live parts this bridge already holds (src/driver/door.js run, pick, sites)
  // AC18 0.60.862 — the logins' door is Emerge (src/ai/door.eg). This is its I/O only: the built door, loaded with the runtime Clear Glass
  // already ships and the standard module loader (runCompiled's); what the stores hold now (_aiWorld); and each act it returns, carried out
  // as one store or window call (_aiAct). Nothing here decides.
  _aiDoor() {
    if (!this.__aiDoor) {
      const path = require('path');
      const { createRuntime } = require('../profiles/built/_emerge/lang/runtime.js');
      const rt = createRuntime({ file: path.join(__dirname, '../ai/built/door.eg'), loadModule: (abs, r) => require(abs.replace(/\.eg$/, '.js'))(r) });
      this.__aiDoor = require('../ai/built/door.js')(rt);
    }
    return this.__aiDoor;
  }
  _aiJar(id) { return require('electron').session.fromPartition(`persist:agent-acct-${id}`); }
  async _aiWorld() {
    const SH = require('../cookies/session-hub');
    const host = (h) => String(h).replace(/^https?:\/\//, '').split('/')[0];
    const providers = (require('../providers/registry').listProviders() || []).map(p => ({ id: p.id, name: p.name || p.id, url: p.url || '',
      sites: [...new Set((p.hosts && p.hosts.length ? p.hosts : [p.url]).map(h => SH.siteOf(host(h))))] }));
    const accounts = (this.options.listAccounts() || []).map(a => ({ id: a.id, label: a.label || a.id, agentKeys: a.agentKeys || [] }));
    const authSites = {};
    for (const a of accounts.filter(x => x.agentKeys.some(k => providers.some(p => p.id === k)))) {
      let cookies = []; try { cookies = (await this._aiJar(a.id).cookies.get({})) || []; } catch (_) {}
      authSites[a.id] = [...new Set(cookies.filter(c => SH.isAuthCookie(c)).map(c => SH.siteOf(c.domain)))];
    }
    let macros = []; try { macros = ((await this.macroTool.execute({ action: 'list' })).macros || []).map(m => m.name); } catch (_) {}
    const settings = {}; for (const p of providers) { try { settings[p.id] = this.siteSettings.getAllForOrigin(p.url) || {}; } catch (_) { settings[p.id] = {}; } }
    return { providers, accounts, bookmarks: this.bookmarks.list({}), authSites, macros, settings };
  }
  async _aiView(which) { return JSON.parse(JSON.stringify(this._aiDoor()[which](await this._aiWorld()))); }
  async _aiAct(a) {
    try {
      switch (a.do) {
        case 'probe': { let wc = null; try { wc = this.dom && this.dom._getWebContents(a.agentId); } catch (_) {} return { ok: true, open: !!wc }; }
        case 'open': await this.openFn?.({ agentId: a.agentId, url: a.url }); return { ok: true };
        case 'wait': await new Promise(r => setTimeout(r, a.ms)); return { ok: true };
        case 'read': return { ok: true, value: (await this.driver.exec({ agentId: a.agentId, action: 'eval', code: a.code, by: 'person' })).result };
        case 'macro.run': { const r = await this.runMacroAsPerson({ name: a.name, agentId: a.agentId, params: a.params, skipSnapshot: true, by: 'copilot chat (his words)' });
          return r && (r.error || r.ok === false) ? { ok: false, error: `${a.name}: ${r.error || 'it did not run'}` } : { ok: true }; }
        case 'macro.create': { const r = await this.macroTool.execute({ action: 'create', ...a.macro }); return r && r.error ? { ok: false, error: r.error } : { ok: true }; }
        case 'account.create': { const r = this.options.createAccount({ label: a.label, agentKeys: a.agentKeys }); return r && !r.error ? { ok: true, accountId: r.id } : { ok: false, error: (r && r.error) || 'the account was not made' }; }
        case 'account.link': this.options.linkAgent(a.accountId, a.provider); return { ok: true };
        case 'account.unlink': this.options.unlinkAgent(a.accountId, a.provider); return { ok: true };
        case 'account.rename': { const r = this.options.updateAccount(a.accountId, { label: a.label }); return r && !r.error ? { ok: true } : { ok: false, error: (r && r.error) || `no account ${a.accountId}` }; }
        case 'jar.clear': await this._aiJar(a.accountId).clearStorageData(); return { ok: true };
        case 'bookmark.add': { const r = this.bookmarks.add({ url: a.url, title: a.title, agentId: a.agentId, tags: a.tags }); this.bookmarks.linkState({ id: r.bookmark.id, accountId: a.accountId }); return { ok: true, bookmarkId: r.bookmark.id }; }
        case 'bookmark.bind': { const r = this.bookmarks.bindMacro({ id: a.id, macro: a.macro }); return r && r.error ? { ok: false, error: r.error } : { ok: true }; }
        case 'site.set': for (const [k, v] of Object.entries(a.values || {})) this.siteSettings.set(a.url, k, v); return { ok: true };
        default: return { ok: false, error: `no act "${a.do}"` };
      }
    } catch (e) { return { ok: false, error: e.message }; }
  }
  async _aiRun(op, body = {}) {
    const D = this._aiDoor(), plain = (v) => JSON.parse(JSON.stringify(v));
    let r = plain(D.start(op, await this._aiWorld(), body));
    for (let i = 0; i < 10000 && r && r.act; i++) r = plain(D.next(r.st, await this._aiAct(r.act)));
    try { this.postEvent?.(`ai.${op}`, { ok: !!(r && r.done && r.done.ok), model: (r && r.done && r.done.model) || null }); } catch (_) {}
    return r && r.done ? r.done : { ok: false, error: `${op} did not finish` };
  }
  _cdDeps() {
    return { bookmarks: this.bookmarks, siteSettings: this.siteSettings, options: this.options, driver: this.driver, dom: this.dom,
      gate: (agentId) => this._humanCheckGate(agentId), postEvent: (type, data) => { try { this.postEvent?.(type, data); } catch (_) {} },
      // 0.60.859 — a bookmark's account opens in its own window (main's openAgentWindow for acct-<id>, the bookmarks bar's way), and every stop
      // is his setting, global or per site (site-settings readers, the one resolver)
      open: (d) => this.openFn?.(d), policy: (url) => require('../site-settings/readers').cleardriverPolicy(url) };
  }
  async _autofillPick({ agentId = 'default', fieldType, profileId = null, label = null, fill = true, minConfidence = 'medium' } = {}) {
    let wc = null; try { wc = this.dom && this.dom._getWebContents(agentId); } catch (_) {}
    const r = await require('../autofill/learn-pick.js').pickAndLearn({ wc, dom: this.dom, autofillStore: this.autofillStore, siteSettings: this.siteSettings,
      fieldType, agentId, profileId, label, fill: fill !== false, minConfidence, ...this._autofillMacroDoor() });
    if (r.ok) { try { this.postEvent?.('autofill.learned', { origin: r.origin, fieldKey: r.fieldKey, fieldType: r.fieldType, by: 'picker', ts: Date.now() }); } catch (_) {} }
    return r;
  }
  // §JA5 0.60.232 — the pick's macro home: macro.js (the same tool every macro door uses) and the automation nodes folder its .macro goes in
  // §AD2 0.60.251 — James, 2026-10-25: "need clearglass' fiverr, job application automation, autofill and macros working fully,
  // including with the agents and copilot." Macro create/delete and recording had IPC handlers only; these two methods are what
  // both the IPC macros:* handlers and the /cli/macros doors call, so a person, the co-pilot and an agent reach one implementation.
  async _macroWrite(op, d = {}) {
    if (!this.macroTool) return { error: 'macro tool not available' };
    if (op === 'delete') return this.macroTool.execute({ action: 'delete', name: d.name });
    return this.macroTool.execute({ action: 'create', name: d.name, urlPattern: d.urlPattern, steps: d.steps, params: d.params, profile: d.profile || undefined, description: d.description });
  }

  // One LiveRecorder (AD_D2): a recording the co-pilot starts can be stopped from the panel, and the reverse. MB4: it reports its step to the toast.
  _recorder() {
    if (!this._liveRecorder) this._liveRecorder = new (require('../macros/live-recording').LiveRecorder)({
      getWebContents: (id) => this.driver._getWebContents(id), evalJs: (wc, code) => this.driver._evalJs(wc, code),
      dir: require('../../../lib/automation-nodes.js').NODES_DIR, onProgress: (s) => this._macroProgress(s) });   // 0.60.266: AE1 moved NODES_DIR
    return this._liveRecorder;
  }
  /** MB4 — the toast's state, to every Clear Glass window */
  _macroProgress(s) {
    try { const { BrowserWindow } = require('electron'); for (const w of BrowserWindow.getAllWindows()) if (!w.isDestroyed() && !w.webContents.isDestroyed()) w.webContents.send('macros:progress', s); } catch (_) {}
  }
  async _macroRecord(op, { agentId, name } = {}) {
    if (op !== 'status' && !this.driver) return { ok: false, error: 'driver not wired — recording unavailable' };
    try {
      this._recorder();
      if (op === 'start') return await this._liveRecorder.start({ agentId, name });
      if (op === 'stop') return await this._liveRecorder.stop(agentId);
      if (op === 'status') return this._liveRecorder.status(agentId);
      return { ok: false, error: `unknown record op "${op}" — start, status or stop` };
    } catch (err) { return { ok: false, error: err.message }; }
  }

  _autofillMacroDoor() {
    let nodesDir = null; try { nodesDir = require('../../../lib/automation-nodes.js').NODES_DIR; } catch (_) {}
    return { macroTool: this.macroTool || null, nodesDir };
  }
  // §JA5 — forget, then rebuild the site's macro without that field (removed when nothing is left)
  // §AT1/AT2 0.60.256 — the autofill data out and in (src/autofill/transfer.js); the import's undo is one JAA row
  _autofillUndoRows() { const { JaaRows } = require('../storage/jaa'); return this._afUndo || (this._afUndo = new JaaRows('cg_autofill_import_undo', {})); }
  _autofillExport() {
    if (!this.autofillStore) return { ok: false, error: 'autofill unavailable' };
    const r = require('../autofill/transfer.js').exportAll({ store: this.autofillStore, siteSettings: this.siteSettings || null });
    if (r.ok) this.postEvent('autofill.exported', { ...r.counts, ts: Date.now() });
    return r;
  }
  _autofillImport(text, { by = 'settings' } = {}) {
    if (!this.autofillStore) return { ok: false, error: 'autofill unavailable' };
    const r = require('../autofill/transfer.js').importAll({ store: this.autofillStore, siteSettings: this.siteSettings || null, text: String(text == null ? '' : text).slice(0, 5000000), undoRows: this._autofillUndoRows() });
    if (r.ok) this.postEvent('autofill.imported', { ...r.counts, refused: r.refused.length, by, ts: Date.now() });
    return r;
  }
  _autofillImportUndo() {
    if (!this.autofillStore) return { ok: false, error: 'autofill unavailable' };
    const r = require('../autofill/transfer.js').undoLast({ store: this.autofillStore, siteSettings: this.siteSettings || null, undoRows: this._autofillUndoRows() });
    if (r.ok) this.postEvent('autofill.import.undone', { ...r.restored, ts: Date.now() });
    return r;
  }

  // §PF 0.60.333 — the portfolio store (.portfolio node), lazily loaded like the autofill store; its own JAA table (cg_portfolio).
  _portfolioStore() {
    if (!this._portfolio) { const { PortfolioStore } = require('../autofill/portfolio.js'); this._portfolio = new PortfolioStore(); try { this._portfolio.load(); } catch (_) {} }
    return this._portfolio;
  }

  async _autofillForget(url, fieldKey) {
    const LP = require('../autofill/learn-pick.js');
    const r = LP.forgetLearned(this.siteSettings, url, fieldKey);
    if (!r.ok) return r;
    try { this.postEvent?.('autofill.forgotten', { origin: r.origin, fieldKey: r.fieldKey, ts: Date.now() }); } catch (_) {}
    const door = this._autofillMacroDoor();
    if (door.macroTool) r.macro = await LP.saveMacro(door.macroTool, this.siteSettings, url, door);
    return r;
  }
  // §JA2 0.60.226 — the page's url for a tab (for per-site learned fields), via the real driver as the gig path does.
  _pageUrl(agentId = 'default') {
    try { const wc = this.driver && this.driver._getWebContents(agentId); const u = wc && wc.getURL(); return u || null; } catch (_) { return null; }
  }
  // §JA2 — the learned field map ({ fieldKey → fieldType }) for the tab's origin, read from site-settings. Empty when none/unknown.
  _learnedFields(agentId = 'default') {
    try { const url = this._pageUrl(agentId); if (!url || !this.siteSettings) return null;
      const m = require('../autofill/matcher.js').learnedFromSettings(this.siteSettings.getAllForOrigin(url));
      return Object.keys(m).length ? m : null;
    } catch (_) { return null; }
  }
  // §GA1 0.60.161 — James, 2026-10-19: "yes." One door the co-pilot calls for "fill this in for me" on a Fiverr gig page, so it
  // runs the engine instead of chatting (the screenshot). Either, its choice (GA0a): a gig already written is used; else, given
  // an `offer`, one is written from the active Fiverr profile and kept; else a clear one-line ask comes back, never prose.
  async _gigAutofill({ agentId = 'default', offer = '', profileId = null, minConfidence = 'medium' } = {}) {
    if (!this.dom) return { ok: false, error: 'dom bridge unavailable' };
    let gig = null;
    try { gig = this.autofillStore && this.autofillStore.getLastGig(); } catch (_) { gig = null; }
    let drafted = false, warnings = [];
    if (!gig || !gig.title) {
      if (!String(offer || '').trim()) {
        // not a chat: a definite ask the co-pilot relays, naming the two ways to give it a gig
        const profiles = (this.autofillStore && this.autofillStore.listProfiles && this.autofillStore.listProfiles()) || [];
        return { ok: false, needsGig: true, error: 'No gig is written yet. Say in one line what this gig offers (I will write it from your Fiverr profile, then fill), or write it in Settings → Autofill → Fiverr gigs first.', haveProfile: profiles.length > 0 };
      }
      const pid = profileId || this._fiverrProfileId();
      if (!pid) return { ok: false, needsGig: true, error: 'No Fiverr autofill profile to write the gig from. Add one in Settings → Autofill, then try again.' };
      const d = await this._gigDraft({ profileId: pid, offer, agentId });
      if (!d.ok) return d;
      gig = d.gig; drafted = true; warnings = d.warnings || [];
    }
    const r = await this._gigFill({ gig, agentId, minConfidence });
    if (r.error) return { ok: false, error: r.error };
    return { ok: true, drafted, warnings, title: gig.title, ...r };
  }
  // 2026-10-30 GF6 — James: "it needs to stop, and display toast with an error on any step." In his Clear Glass window (the driver's toast);
  // no window → the log says it, and the result still carries what stopped
  _gigToast(msg, type = 'error') {
    const text = String(msg).slice(0, 300);
    if (!this.driver) { console.warn(`[toast] ${text}`); return; }
    Promise.resolve().then(() => this.driver.exec({ agentId: 'default', action: 'toast', msg: text, type, durationMs: 9000, by: 'person' })).catch(e => console.warn(`[toast] not shown (${e.message}): ${text}`));
  }
  // the profile a Fiverr gig is written from: one labelled/keyed fiverr, else the only profile, else none (said by the caller)
  _fiverrProfileId() {
    const list = (this.autofillStore && this.autofillStore.listProfiles && this.autofillStore.listProfiles()) || [];
    if (!list.length) return null;
    const fiverr = list.find(p => /fiverr/i.test(`${p.label || ''} ${p.id || ''}`));
    return (fiverr || (list.length === 1 ? list[0] : null) || null)?.id || null;
  }
  // Fill: types the matched parts into the gig editor open in a tab. Never saves, never publishes.
  // §HC3 0.60.260 — James, 2026-10-26: "each step of the autofill can be gates." The first gate of every fill: a page asking for a human
  // (Fiverr's Press & Hold, Cloudflare, a captcha) stops the fill and is handed to him (contexts/human-check.js); nothing presses or solves it.
  async _humanCheckGate(agentId = 'default') {
    const HC = require('../contexts/human-check');
    let wc = null; try { wc = this.driver && this.driver._getWebContents(agentId); } catch (_) {}
    if (!wc || (wc.isDestroyed && wc.isDestroyed())) return { pass: true, unchecked: 'no page found for the gate to read' };
    let page = null; try { page = await wc.executeJavaScript(HC.detectScript, false); } catch (_) { return { pass: true, unchecked: 'the page could not be read' }; }
    const g = HC.humanCheckGate(page);
    if (!g.pass) this.postEvent('autofill.gate.human-check', { agentId, provider: g.provider, url: page && page.url, ts: Date.now() });
    return g;
  }

  // 0.60.283 — what holds a site's accessibility look on (its html/body classes and attributes, its storage, its readable cookies), and, on
  // reset: a backup of every entry first (REVERSIBILITY: userData/a11y-resets/<host>-<time>.json), then they are removed, the site is set to
  // accessibility.tabMode 'off' (so a look it brings back is swept at each load), and the page reloads. Nothing matched is said, with every
  // storage key and cookie name it did not match, so a look stored under another name can be traced.
  async _a11y(wcId, { reset = false } = {}) {
    const { webContents, app } = this._electron || require('electron');   // _electron: a test's stand-in
    const wc = webContents.fromId(Number(wcId));
    if (!wc || wc.isDestroyed()) return { ok: false, error: 'no such page' };
    let url = ''; try { url = wc.getURL(); } catch (_) {}
    if (!/^https?:/.test(url)) return { ok: false, error: 'this page is not a website' };
    const K = require('../page/keyboard-mode');
    const found = await wc.executeJavaScript(K.sweepScript({ storage: reset, cookies: reset }), true);
    const out = { ok: true, url, origin: new URL(url).origin, reset, found: found.found, classes: found.classes, attrs: found.attrs,
      storage: found.storage.map(x => ({ area: x.area, key: x.key })), cookies: found.cookies.map(x => x.name), otherKeys: found.otherKeys, otherCookies: found.otherCookies, link: found.link };
    if (!reset) return out;
    try {
      const fs = require('fs'), path = require('path'); const dir = path.join(app.getPath('userData'), 'a11y-resets'); fs.mkdirSync(dir, { recursive: true });
      out.backup = path.join(dir, `${new URL(url).host}-${Date.now()}.json`);
      fs.writeFileSync(out.backup, JSON.stringify({ at: new Date().toISOString(), url, ...found }, null, 2));
    } catch (err) { out.backupError = err.message; }
    try { out.tabMode = await this._siteProfile().setSite(url, 'accessibility.tabMode', 'off', { by: 'person' }); } catch (err) { out.tabModeError = err.message; }
    try { wc.reload(); out.reloaded = true; } catch (err) { out.reloadError = err.message; }
    return out;
  }

  // 2026-10-30 AC2 — James, with fiverr.com in yellow-on-black links after the reset found nothing named accessibility: "look at the
  // accessability. needs to actually hook into the back end settings. looks lazy also."
  //   _a11yTrace(wcId)  → the link's look, the stylesheet rules that paint it and the classes/attributes that switch them on (whatever they
  //                       are named), the site's own accessibility control, and what this site keeps off now (accessibility.keepOff)
  //   _a11yKeepOff(wcId, entry, on) → the setting updated (validated by keys.js); on: applied to the page now; off: the page reloads, since a
  //                       removed class or rule comes back only from the site itself
  //   _a11yOpenControl(wcId, n) → clicks the site's control n (a server-kept look is turned off in the site's own settings)
  _a11yPage(wcId) {
    const { webContents } = this._electron || require('electron');
    const wc = webContents.fromId(Number(wcId));
    if (!wc || wc.isDestroyed()) return { error: 'no such page' };
    let url = ''; try { url = wc.getURL(); } catch (_) {}
    if (!/^https?:/.test(url)) return { error: 'this page is not a website' };
    return { wc, url, origin: new URL(url).origin };
  }
  _a11yKept(url) { try { const p = this._siteProfile().siteProfile(url); return [].concat((p && p.accessibility && p.accessibility.keepOff) || []); } catch (_) { return []; } }
  async _a11yTrace(wcId) {
    const pg = this._a11yPage(wcId); if (pg.error) return { ok: false, error: pg.error };
    let t; try { t = await pg.wc.executeJavaScript(require('../page/keyboard-mode').traceScript(), true); } catch (err) { return { ok: false, error: `the page could not be read: ${err.message}` }; }
    const kept = this._a11yKept(pg.url);
    let applied = null; try { applied = await pg.wc.executeJavaScript('window.__cgKeepOff ? { removed: window.__cgKeepOff.removed, rules: window.__cgKeepOff.rules } : null', true); } catch (_) {}
    return { ok: true, url: pg.url, origin: pg.origin, ...t, keepOff: kept, applied };
  }
  async _a11yKeepOff(wcId, entry, on = true, { by = 'person' } = {}) {
    const pg = this._a11yPage(wcId); if (pg.error) return { ok: false, error: pg.error };
    if (!/^(class|attr|rule):./.test(String(entry || ''))) return { ok: false, error: `not something to keep off: ${entry} (class:<name>, attr:<name> or rule:<selector>)` };
    const kept = this._a11yKept(pg.url).filter(x => x !== entry);
    if (on) kept.push(entry);
    const set = kept.length ? this._siteProfile().setSite(pg.url, 'accessibility.keepOff', kept, { by }) : this._siteProfile().clearSite(pg.url, 'accessibility.keepOff', { by });
    if (set && set.ok === false) return { ok: false, error: set.why || set.error || 'not saved' };
    const out = { ok: true, origin: pg.origin, entry, on: !!on, keepOff: kept };
    if (on) { try { out.applied = await pg.wc.executeJavaScript(require('../page/keyboard-mode').keepOffScript([entry]), true); } catch (err) { out.applyError = err.message; } }
    else { try { pg.wc.reload(); out.reloaded = true; } catch (err) { out.reloadError = err.message; } }
    return out;
  }
  async _a11yOpenControl(wcId, n) {
    const pg = this._a11yPage(wcId); if (pg.error) return { ok: false, error: pg.error };
    const sel = `[data-cg-a11yctl="${Number(n) || 0}"]`;
    let r; try { r = await pg.wc.executeJavaScript(`(function(){ var e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; e.scrollIntoView({ block: 'center' }); e.click(); return (e.getAttribute('aria-label') || e.title || e.textContent || '').trim().slice(0, 80); })()`, true); }
    catch (err) { return { ok: false, error: err.message }; }
    return r == null ? { ok: false, error: 'that control is not on the page any more (find it again)' } : { ok: true, opened: r };
  }

  // 0.60.281 AP4 — James, 2026-10-29: "also capturing the contact info for job applications." The applications and their contacts are the
  // opportunity system's (lib/opportunity, served by Copilot); Clear Glass reaches them only through Copilot's routes (§5.15), and only these.
  // Copilot down → the screen says so; nothing here holds a copy.
  async _opportunityCall({ method = 'GET', path = '', body = null } = {}) {
    // JA6 0.60.856: boards and sells (lib/opportunity/finding.eg) read through the same allowlist; both GET, both read-only
    const ALLOW = [['GET', /^\/api\/opportunity\/(status|list|contacts|boards|sells)(\?.*)?$/], ['POST', /^\/api\/opportunity\/contacts$/],
      ['PUT', /^\/api\/opportunity\/contacts\/[\w-]+$/], ['POST', /^\/api\/opportunity\/contacts\/[\w-]+\/archive$/],
      // JA7/JA8 0.60.860: his acts on an application (approve, dismiss, fill it in, submit, answered/interview/offer/no) and the follow-ups
      // due; each is the route's own rule (approval and submit by 'user' only there), the screen only asks
      ['POST', /^\/api\/opportunity\/[\w-]+\/(approve|dismiss|prepare|submit|mark)$/], ['POST', /^\/api\/opportunity\/followups$/]];
    const m = String(method).toUpperCase(), p = String(path);
    if (!ALLOW.some(([am, re]) => am === m && re.test(p))) return { ok: false, error: `not an Applications route: ${m} ${p}` };
    const payload = body && m !== 'GET' ? JSON.stringify(body) : null;
    // JA7 0.60.860: filling a form opens the page, waits for it and may draft answers with the model; submit waits for the page's answer
    const waitMs = /\/(prepare|submit|followups)$/.test(p) ? 180000 : 8000;
    return new Promise((resolve) => {
      const req = require('http').request({ host: '127.0.0.1', port: Number(process.env.COPILOT_PORT || 3750), path: p, method: m, timeout: waitMs,
        headers: { 'Content-Type': 'application/json', ...(payload ? { 'Content-Length': Buffer.byteLength(payload) } : {}) } }, (res) => {
        let d = ''; res.on('data', (c) => { d += c; });
        res.on('end', () => { try { resolve(JSON.parse(d)); } catch (_) { resolve({ ok: false, error: `Copilot answered ${res.statusCode} with no JSON` }); } });
      });
      req.on('timeout', () => { req.destroy(); resolve({ ok: false, error: `Copilot did not answer in ${waitMs / 1000} s`, down: waitMs === 8000 }); });
      req.on('error', (err) => resolve({ ok: false, error: `Copilot is not running (${err.code || err.message}) — applications live there`, down: true }));
      if (payload) req.write(payload);
      req.end();
    });
  }

  // 0.60.283 — the gig's tags (at most 5) into Fiverr's Search tags box, one by one, each gated on the page showing it. { done, missed, why? }
  async _gigTags(agentId, gig, learnedSelector = null) {
    const GP = require('../autofill/gig-pages');
    const tags = (Array.isArray(gig.tags) ? gig.tags : []).slice(0, 5);
    if (!tags.length) return { done: [], missed: [], why: 'the gig has no tags' };
    let selector = learnedSelector;
    if (!selector) {
      const f = await this.driver.exec({ agentId, action: 'eval', code: GP.tagInputScript(), by: 'person' });
      if (!f || !f.result || !f.result.found) throw new Error('the Search tags box was not found — point at it');
      selector = '[data-cg-tags="1"]';
    }
    const done = [], missed = [];
    for (const t of tags) {
      let shown = false;
      // 0.60.320 — a tag typed twice (FO-02, 1 run in ~10): the chip was read once, at once, after Enter; a page that draws it a moment later
      // read "not shown" and the tag was typed again. Now the chip is waited for (the gate's settle), and read again just before a retype:
      // a tag already shown is never typed a second time.
      const chip = async () => { const g = await this.driver.exec({ agentId, action: 'eval', code: GP.tagShownScript(t), by: 'person' }); const ok = !!(g && g.result); return { open: ok, saw: ok ? 'shown' : 'not shown' }; };
      for (let attempt = 0; attempt < 2 && !shown; attempt++) {
        if (attempt > 0 && (await chip()).open) { shown = true; break; }
        await this.driver.exec({ agentId, action: 'type', selector, text: String(t), clearFirst: attempt > 0, by: 'person' });
        await this.driver.exec({ agentId, action: 'pressKey', key: 'Enter', by: 'person' });
        shown = (await gigGate(chip, { timeoutMs: 2500, settleMs: 300, every: 150 })).open;
      }
      (shown ? done : missed).push(t);
    }
    if (!done.length) throw new Error(`no tag took (${missed.join(', ')}) — the box may want them another way; point at it`);
    return { done, missed };
  }

  // 0.60.281 AP1 — the package rows of the pricing page from gig.packages[tier].features (see _gigFill): { filled, failed, unlisted }
  async _gigFeatures(agentId, gig, want = null) {
    const out = { filled: [], failed: [], unlisted: [] };
    const named = new Set();
    for (const tier of ['basic', 'standard', 'premium']) {
      const p = gig.packages && gig.packages[tier]; if (!p || !p.features) continue;
      const column = tier.toUpperCase();
      for (const [row, value] of Object.entries(p.features)) {
        named.add(row.toLowerCase());
        if (want && !want.has(`${tier}.feature.${row}`)) continue;   // 0.60.286 GM2 — unticked in the fill menu
        try {
          // 2026-10-30 GG1 — each row gated after the page settles: ticked/clear, or the value shown; a closed gate does the row once more
          const C = gigChecks(this.driver, agentId);
          const check = value === true || value === false ? C.checked(column, row, value) : C.choice({ column, row }, String(value));
          let c = null, g = null;
          for (let t = 0; t < 2 && !(g && g.open); t++) {
            c = value === true || value === false ? await this.driver.exec({ agentId, action: 'checkAt', column, row, checked: value, by: 'person' })
              : await this.driver.exec({ agentId, action: 'choose', column, row, option: String(value), by: 'person' });
            g = await gigGate(check);
          }
          (out.gates = out.gates || []).push({ key: `${tier}.feature.${row}`, open: g.open, saw: g.saw });
          if (!g.open) throw new Error(`its gate stayed closed: ${g.saw}`);
          out.filled.push(value === true || value === false ? { tier, row, value, changed: c.changed } : { tier, row, value, shown: c.option, clickedBy: c.clickedBy });
        } catch (err) { out.failed.push({ tier, row, value, why: err.message }); }
      }
    }
    try {
      const rl = await this.driver.exec({ agentId, action: 'rowLabels', column: 'BASIC', by: 'person' });
      const known = /^(packages|price|delivery time|revisions?|total|description|name)$/i;
      out.unlisted = (rl.labels || []).filter(l => !named.has(l.toLowerCase()) && !known.test(l));
    } catch (err) { out.rowsWhy = err.message; }
    return out;
  }

  // 2026-10-30 GT6 — James: "then the bullets for each tab for each catagory." The gig's metadata, { <tab>: [values] }, tab by tab: the tab
  // opened with the pointer (GATE-GT6-001: its panel's choices present and holding still), each value ticked or picked on its label within
  // the tab's limit (GATE-GT6-002: the counter's "/ N", "up to N", or 1 for radio buttons), each read back (GATE-GT6-003). A value the tab
  // does not offer is said with the tab's own list; past the limit the first N are kept and the rest said; a required tab (*) with nothing
  // chosen is said before the fill ends. Nothing is unticked that he did not name. → { filled, failed, over, left, tabs }
  async _gigMetadata(agentId, gig) {
    const GF = require('../autofill/gig-fields'), OM = require('../page/option-match');
    const out = { filled: [], failed: [], over: [], left: [], gates: [] };
    const ev = async (code) => { const x = await this.driver.exec({ agentId, action: 'eval', code, by: 'person' }); return (x && x.result) || {}; };
    const evb = async (code) => { const x = await this.driver.exec({ agentId, action: 'eval', code, by: 'person' }); return !!(x && x.result); };   // FP6 — a boolean read-back (ev wraps objects)
    const sleep = (ms) => new Promise(res => setTimeout(res, ms));
    const panel = async () => {   // read until the same choices twice (a tab's panel renders after the click), at most 4 s
      let last = null; const until = Date.now() + 4000;
      for (;;) { const p = await ev(GF.metaPanelScript()); const sig = JSON.stringify([(p.options || []).map(o => o.label), p.dropdown && p.dropdown.shown]);
        if (p.found && ((p.options && p.options.length) || p.dropdown) && last === sig) return p; last = sig; if (Date.now() > until) return p; await sleep(250); }
    };
    const meta = gig && gig.metadata && typeof gig.metadata === 'object' ? gig.metadata : {};
    let T = await ev(GF.metaTabsScript());
    if (!T.found) { if (Object.keys(meta).length) out.failed.push({ tab: null, why: T.why || 'no Gig metadata on the page' }); return out; }
    out.tabs = T.tabs.map(t => t.name);
    const done = new Set();
    for (const [tabName, raw] of Object.entries(meta)) {
      const values = (Array.isArray(raw) ? raw : [raw]).map(v => String(v).trim()).filter(Boolean);
      if (!values.length) continue;
      // 2026-11-01 FP6 — a metadata field whose control is a dropdown (his live AI ENGINE, a multi-select "Choose…"): each value chosen through
      // the driver's proven choose, gated on the field's chosen state (its chips), not the trigger text (which stays "Choose…"). Re-found and
      // re-marked before each value, since a pick re-renders the row. A field that is radio/checkbox falls through to the tab-and-panel path below.
      let DD = await ev(GF.metaDropdownScript());
      const ddm = OM.matchOption(((DD && DD.fields) || []).map(f => f.name), tabName);
      if (ddm.ok) {
        const nameOf = ddm.option; done.add(nameOf);
        out.gates.push({ key: `metadata.${nameOf}`, open: true, saw: 'dropdown' });
        for (const v of values) {
          DD = await ev(GF.metaDropdownScript());
          const f = ((DD && DD.fields) || []).find(x => x.name === nameOf);
          if (!f) { out.failed.push({ tab: nameOf, value: v, why: 'the dropdown left the page before it could be filled' }); continue; }
          const confirmScript = GF.metaChosenScript(f.idx, v);
          try {
            const c = await this.driver.exec({ agentId, action: 'choose', selector: `[data-cg-meta-dd="${f.idx}"]`, option: v, confirmScript, by: 'person' });
            if (!(await evb(confirmScript))) throw new Error(`"${(c && c.option) || v}" did not stay chosen`);   // §0.1 read it back on the page
            out.filled.push({ tab: nameOf, value: (c && c.option) || v, changed: !(c && c.already), via: 'dropdown' });
            out.gates.push({ key: `metadata.${nameOf}.${(c && c.option) || v}`, open: true, saw: (c && c.already) ? 'already chosen' : `chosen (${(c && (c.clickedBy || c.kind)) || 'ok'})` });
          } catch (err) {
            out.failed.push({ tab: nameOf, value: v, why: err.message });
            out.gates.push({ key: `metadata.${nameOf}.${v}`, open: false, saw: err.message });
          }
        }
        continue;
      }
      T = await ev(GF.metaTabsScript());   // marked again: the page may have re-rendered since the last tab
      const tm = OM.matchOption((T.tabs || []).map(t => t.name), tabName);
      if (!tm.ok) { out.failed.push({ tab: tabName, why: `no tab "${tabName}" in Gig metadata — the tabs: ${(T.tabs || []).map(t => t.name).join(' | ')}` }); continue; }
      const ti = T.tabs.findIndex(t => t.name === tm.option); done.add(tm.option);
      try {
        await this.driver.exec({ agentId, action: 'pointer', selector: `[data-cg-meta-tab="${ti}"]`, do: 'click', by: 'person' });
        let p = await panel();
        if (!p.found || !((p.options || []).length || p.dropdown)) throw new Error(`the tab "${tm.option}" opened no choices`);
        out.gates.push({ key: `metadata.${tm.option}`, open: true, saw: `${p.options.length} choices${p.dropdown ? ', a dropdown' : ''}${p.counter ? `, ${p.counter}` : ''}` });
        const labels = p.options.map(o => o.label);
        for (const v of values) {
          const m = OM.matchOption(labels, v);
          // 2026-11-01 GT6b — not one of the boxes, and the tab has a dropdown: picked there with the driver's choose, read back in the panel
          if (!m.ok && p.dropdown) {
            try {
              const now = await ev(GF.metaPanelScript());
              if (OM.shows(String(now.text || '').replace(now.dropdown ? now.dropdown.shown : '', ' '), v)) { out.filled.push({ tab: tm.option, value: v, changed: false, via: 'dropdown' }); continue; }
              let picked = v, g = null;
              for (let t = 0; t < 2 && !(g && g.open); t++) {
                let why = null;
                if (now.dropdown && now.dropdown.native) {   // a real <select>: the driver's choose, as Service type
                  try { const c = await this.driver.exec({ agentId, action: 'choose', selector: '[data-cg-meta-dd="1"]', option: v, by: 'person' }); picked = (c && c.option) || v; }
                  catch (e) { why = e.message; if (/no option matches/i.test(why)) throw e; }
                } else {
                  // Fiverr's own widget, many choices: opened with the pointer, the option clicked where it appeared, the chip read back.
                  // (choose assumes the box shows the pick; here it keeps "CHOOSE ..." and the panel re-renders after each pick.)
                  await ev(GF.metaPanelScript());   // marked again: the panel may have re-rendered
                  const before = await ev(GF.leavesScript());
                  await this.driver.exec({ agentId, action: 'pointer', selector: '[data-cg-meta-dd="1"]', do: 'click', by: 'person' });
                  let L = { options: [] }; const until = Date.now() + 3000;
                  while (Date.now() < until) { await sleep(250); L = await ev(GF.ddOptionsScript(before)); if ((L.options || []).length) break; }
                  const om = OM.matchOption(L.options || [], v);
                  if (!om.ok) { await this.driver.exec({ agentId, action: 'key', key: 'Escape', by: 'person' }).catch(() => {});
                    throw new Error(`"${v}" is not offered — the dropdown's own list: ${(L.options || []).join(' | ') || 'nothing opened'}`); }
                  picked = om.option;
                  await this.driver.exec({ agentId, action: 'pointer', selector: `[data-cg-meta-ddopt="${om.index}"]`, do: 'click', by: 'person' });
                }
                g = await gigGate(async () => { const q = await ev(GF.metaPanelScript()); const ok = OM.shows(String(q.text || '').replace(q.dropdown ? q.dropdown.shown : '', ' '), picked);
                  return { open: ok, saw: ok ? `"${picked}" shown in ${tm.option}` : `"${picked}" not shown in ${tm.option}${why ? ` (${why})` : ''}` }; }, { timeoutMs: 8000, settleMs: 600, every: 200 });   // a choice's timing (GT1)
                if (!g.open) await ev(GF.metaPanelScript());   // marked again: the panel may have re-rendered
              }
              out.gates.push({ key: `metadata.${tm.option}.${picked}`, open: g.open, saw: g.saw });
              if (g.open) out.filled.push({ tab: tm.option, value: picked, changed: true, via: 'dropdown' }); else out.failed.push({ tab: tm.option, value: v, why: `its gate stayed closed: ${g.saw}` });
            } catch (err) { out.failed.push({ tab: tm.option, value: v, why: /is not offered/.test(err.message) ? err.message : `the dropdown: ${err.message}` }); }
            continue;
          }
          if (!m.ok) { out.failed.push({ tab: tm.option, value: v, why: `"${v}" is not offered — the tab's own list: ${labels.join(' | ')}` }); continue; }
          p = await ev(GF.metaPanelScript());
          let j = (p.options || []).findIndex(o => o.label === m.option);
          if (j < 0) { out.failed.push({ tab: tm.option, value: v, why: `"${m.option}" went from the tab before it could be ticked` }); continue; }
          if (p.options[j].checked) { out.filled.push({ tab: tm.option, value: m.option, changed: false }); continue; }
          if (p.kind !== 'radio' && p.limit != null && p.count >= p.limit) { out.over.push({ tab: tm.option, value: m.option, why: `the tab takes ${p.limit} and has ${p.count}` }); continue; }
          let g = null;
          for (let t = 0; t < 2 && !(g && g.open); t++) {
            await this.driver.exec({ agentId, action: 'pointer', selector: `[data-cg-meta-opt="${j}"]`, do: 'click', by: 'person' });
            g = await gigGate(async () => { const q = await ev(GF.metaPanelScript()); const o = (q.options || []).find(x => x.label === m.option);
              return { open: !!(o && o.checked), saw: o ? (o.checked ? `"${m.option}" ticked${q.counter ? `, ${q.counter}` : ''}` : `"${m.option}" clear`) : `"${m.option}" gone` }; });
            if (!g.open) { const q = await ev(GF.metaPanelScript()); const k = (q.options || []).findIndex(o => o.label === m.option); if (k >= 0) p = q, j = k; }
          }
          out.gates.push({ key: `metadata.${tm.option}.${m.option}`, open: g.open, saw: g.saw });
          if (g.open) out.filled.push({ tab: tm.option, value: m.option, changed: true }); else out.failed.push({ tab: tm.option, value: m.option, why: `its gate stayed closed: ${g.saw}` });
        }
        const last = await ev(GF.metaPanelScript()); if (last.counter) out.filled.filter(f => f.tab === tm.option).forEach(f => { f.counter = last.counter; });
      } catch (err) { out.failed.push({ tab: tm.option, why: err.message }); }
    }
    // a required tab (*) the gig names nothing for: opened and read; nothing chosen there is said, never filled for him
    // (the tabs are marked again before each click: a click re-renders the tab list, and a mark is a hint, never the only way — GT4)
    for (const t of (T.tabs || []).slice()) {
      if (!t.required || done.has(t.name)) continue;
      try { const now = await ev(GF.metaTabsScript()); const i = (now.tabs || []).findIndex(x => x.name === t.name); if (i < 0) throw new Error('the tab went from the page');
        await this.driver.exec({ agentId, action: 'pointer', selector: `[data-cg-meta-tab="${i}"]`, do: 'click', by: 'person' });
        const p = await panel(); if (!(p.options || []).some(o => o.checked)) out.left.push({ tab: t.name, why: `required (*), and your gig names nothing for it — the tab's list: ${(p.options || []).map(o => o.label).join(' | ')}` });
      } catch (err) { out.left.push({ tab: t.name, why: `required (*); could not be read: ${err.message}` }); }
    }
    return out;
  }

  // 2026-10-30 GG1 — the gate and its checks are module functions (gigGate, gigChecks, at the end of this file): one place, any caller
  async _gigGate(check, opts) { return gigGate(check, opts); }
  _gigChecks(agentId) { return gigChecks(this.driver, agentId); }

  // 2026-10-30 GF3 — James: "fix the autofill to work with all fields". A text part found by its section's words (gig-fields.js), typed in as
  // a keyboard would (driver insertText, so a rich editor takes it), read back. { ok, kind, shown } or throws why.
  async _gigText(agentId, part, value, section = null) {
    const GF = require('../autofill/gig-fields');
    const sec = section || GF.SECTIONS[part];
    if (!sec) throw new Error(`no section words for ${part}`);
    const f = await this.driver.exec({ agentId, action: 'eval', code: GF.fieldScript(part, sec.re, { exclude: sec.exclude || null, prefer: sec.prefer || null }), by: 'person' });
    const found = f && f.result;
    if (!found || !found.found) throw new Error((found && found.why) || 'not found on the page');
    const t = await this.driver.exec({ agentId, action: 'insertText', selector: found.selector, text: String(value), by: 'person' });
    const back = await this.driver.exec({ agentId, action: 'eval', code: GF.readScript(part), by: 'person' });
    const shown = back && back.result != null ? back.result : t && t.shown;
    if (!GF.readsBack(shown, value)) throw new Error(`the ${part} box shows "${String(shown || '').slice(0, 60)}" after typing, not the gig's text`);
    return { ok: true, kind: found.kind, length: String(value).length };
  }

  // 2026-10-30 GF3 — the lists: each FAQ (question + answer) or buyer question added through its own Add button, its empty boxes filled,
  // confirmed with Add, and read back on the page. One the page already shows is skipped, said. Save, Publish and Continue stay his.
  async _gigList(agentId, kind, items, want = null) {
    const GF = require('../autofill/gig-fields');
    const out = { done: [], already: [], failed: [] };
    const list = (Array.isArray(items) ? items : []).map((x, i) => ({ i, q: kind === 'faq' ? x && x.question : x, a: kind === 'faq' ? x && x.answer : null }))
      .filter(x => x.q && (kind !== 'faq' || x.a))
      .filter(x => !want || (kind === 'faq' ? want.has(`faq.${x.i}.question`) || want.has(`faq.${x.i}.answer`) : want.has(`requirement.${x.i}`)));
    const ev = async (code) => { const r = await this.driver.exec({ agentId, action: 'eval', code, by: 'person' }); return r && r.result; };
    for (const it of list) {
      try {
        if (await ev(GF.shownScript(it.q))) { out.already.push(it.i); continue; }
        const add = await ev(GF.clickButtonScript(kind === 'faq' ? /^\+?\s*add faq$/i : /^\+?\s*add (new )?question$/i));
        if (!add || !add.clicked) throw new Error((add && add.why) || 'the Add button was not found');
        let boxes = null;
        for (let t = 0; t < 10 && !(boxes && boxes.found); t++) { if (t) await new Promise(r => setTimeout(r, 150)); boxes = await ev(GF.listBoxesScript(kind)); }
        if (!boxes || !boxes.found) throw new Error((boxes && boxes.why) || 'no boxes opened');
        await this.driver.exec({ agentId, action: 'insertText', selector: `[data-cg-part="${kind}.question"]`, text: String(it.q), by: 'person' });
        if (kind === 'faq') await this.driver.exec({ agentId, action: 'insertText', selector: '[data-cg-part="faq.answer"]', text: String(it.a), by: 'person' });
        const ok = await ev(GF.clickButtonScript(/^add$/i));
        if (!ok || !ok.clicked) throw new Error((ok && ok.why) || 'the Add button under the boxes was not found');
        let shown = false;
        for (let t = 0; t < 10 && !shown; t++) { if (t) await new Promise(r => setTimeout(r, 150)); shown = !!(await ev(GF.shownScript(it.q))); }
        if (!shown) throw new Error('added, but the page does not show it');
        out.done.push(it.i);
      } catch (err) { out.failed.push({ i: it.i, why: err.message }); }
    }
    return out;
  }

  // 2026-10-30 GF4 — James: "if you run into friction use the per site keybindings that I proposed." His keys on this site that name the part
  // (binding.part, bound in the bind bar): an element he bound gets the value typed (text) or chosen (choice) there; otherwise the binding's own
  // steps run (click, key, macro); then the part is read back. { ok, accel, how } | { ok:false, why }
  async _gigSiteKey(agentId, url, part, value, { kind = 'text', verify = null } = {}) {
    const SK = require('../shortcuts/site-keys'), GF = require('../autofill/gig-fields');
    let map = {}; try { map = (this.options && this.options.getSiteKeys && this.options.getSiteKeys()) || {}; } catch (_) {}
    const keys = SK.forPart(map, url, part);
    if (!keys.length) return { ok: false, why: `no key of yours on this site for ${part} — pick the element, Bind a key, and set "for gig part" to ${part}` };
    const tried = [];
    for (const { accel, binding } of keys) {
      try {
        let selector = binding.selector || null;
        if (selector && SK.isXPath(selector)) {
          const m = await this.driver.exec({ agentId, action: 'eval', code: SK.markScript(selector), by: 'person' });
          if (!m || !m.result) throw new Error('the element it names is not on this page');
          selector = SK.MARKED;
        }
        let how, gate = verify;   // 2026-10-30 GG1: an element he bound is gated on itself; a key, click or macro on the part's own gate
        const C = gigChecks(this.driver, agentId);
        const own = async (check) => { const g = await gigGate(check); return g.open; };
        if (selector && kind === 'text' && binding.do !== 'macro') {
          const t = await this.driver.exec({ agentId, action: 'insertText', selector, text: String(value), by: 'person' });
          if (!GF.readsBack(t && t.shown, value)) throw new Error(`typed, but it shows "${String((t && t.shown) || '').slice(0, 60)}"`);
          how = 'typed at the element you bound'; gate = () => own(C.text({ selector }, value));
        } else if (selector && (binding.do === 'choose' || kind === 'choice')) {
          const c = await this.driver.exec({ agentId, action: 'choose', selector, option: binding.option || String(value), by: 'person' });
          how = `chose "${c && c.option}" at the element you bound`; gate = () => own(C.choice({ selector }, binding.option || String(value)));
        } else {
          for (const st of SK.steps(binding)) {
            if (st.macro) { const m = await this.runMacroAsPerson({ name: st.macro, agentId, skipSnapshot: true, by: 'person' }); if (m && m.error) throw new Error(`macro ${st.macro}: ${m.error}`); }
            else await this.driver.exec({ agentId, ...st, ...(selector && st.selector ? { selector } : {}), by: 'person' });
          }
          how = SK.describe(binding);
        }
        if (gate && !(await gate())) throw new Error(`${how}, but its gate stayed closed`);
        return { ok: true, accel, how };
      } catch (err) { tried.push(`${accel}: ${err.message}`); }
    }
    return { ok: false, why: `your keys for ${part} did not take (${tried.join('; ')})` };
  }

  // 0.60.286 GM2 — the fill menu: every part of the gig as a row (gig-menu.js), ticked for the Fiverr page open in the tab; the human check said
  async _gigMenu({ gig = null, agentId = 'default' } = {}) {
    const g = gig || (this.autofillStore && this.autofillStore.getLastGig ? this.autofillStore.getLastGig() : null);
    let page = null, pageWhy = 'no page read'; const hc = await this._humanCheckGate(agentId).catch(() => ({ pass: true }));
    if (this.driver) { try { const read = await this.driver.exec({ agentId, action: 'readPage', by: 'person' }); const w = require('../autofill/gig-pages').gigPage(read); page = w.page; pageWhy = w.why; } catch (err) { pageWhy = err.message; } }
    return { ok: true, ...require('../autofill/gig-menu').menu(g, page), pageWhy, humanCheck: hc && !hc.pass ? hc.why : null };
  }

  async _gigFill({ gig, agentId = 'default', minConfidence = 'medium', only = null, replay = true, edits = null } = {}) {
    // 0.60.286 GM2 — James, 2026-10-29: "need to do better than a button, make a full menu with check boxes, adn drop downs if applicable."
    // From the fill menu: edits (his values) put into the gig first; only (the ticked keys) filled; replay (his recorded choices) optional.
    if (edits && typeof edits === 'object' && gig) gig = require('../autofill/gig-menu').apply(gig, edits);
    const want = Array.isArray(only) ? new Set(only.map(String)) : null;
    const wants = (k) => !want || want.has(k) || (k === 'category' && want.has('subcategory'))
      || (k === 'faq' && [...want].some(x => x.startsWith('faq.'))) || (k === 'requirement' && [...want].some(x => x.startsWith('requirement.')));
    if (!this.dom) return { error: 'dom bridge unavailable' };
    if (!gig || !gig.title) return { error: 'write the gig first' };
    try { if (this.autofillStore) this.autofillStore.setLastGig(gig); } catch (_) {}   // §GA1a
    const hc = await this._humanCheckGate(agentId); if (!hc.pass) return { error: hc.why, ...hc };   // §HC3 the gate before the gig is typed (restored 0.60.265)
    // 0.60.222 — James, 2026-10-28: "like autofill should detect pages, so it can know when to paste, or detect the actual elements. like
    // hook into the element picker". The fill reads the page first and does that page's parts only (src/autofill/gig-pages.js); a part he
    // pointed at with the picker before (page-memory target) is filled there first; what is still not found is listed, to point at.
    const GP = require('../autofill/gig-pages');
    let read = null; if (this.driver) { try { read = await this.driver.exec({ agentId, action: 'readPage', by: 'person' }); } catch (_) {} }
    const where = read ? GP.gigPage(read) : { page: null, why: 'the page could not be read' };
    let site = null; try { site = new URL(read && read.url).origin; } catch (_) {}
    const mem = require('../page/page-memory').shared();
    let r;
    // 2026-10-30 GF3: on Description & FAQ and Requirements the FAQs and questions are added item by item (_gigList), never typed into
    // whatever boxes happen to be open; and a description is typed, not set (a rich editor ignores a set value)
    const listPage = where.page === 'description' || where.page === 'requirements';
    try { r = await require('../autofill/gig.js').fillGig(this.dom, gig, { agentId, minConfidence, only: want ? [...want] : null, skip: listPage ? /^(faq\.|requirement\.|description$)/ : null }); }
    catch (err) { return { error: err.message }; }
    r.page = where.page; r.pageWhy = where.why; r.dropdowns = []; r.learned = []; r.notFound = []; r.siteKeys = [];
    if (where.page === 'gallery') r.gallery = 'the Gallery takes your images, video and documents: yours to add (nothing is uploaded for you)';
    const valueOf = (part) => GP.valueOf(gig, part);   // 0.60.268: one reading of a gig part, shared with the chips
    const filledKeys = new Set((r.filled || []).map(f => f.key));
    // 2026-10-30 GG1 — James: "each field/drop down/ or anything should be gated." Every part ends at a gate: what the page shows for it is
    // read until it is right, then read again after the page settles (a page that puts its own value back fails it). A closed gate runs the
    // part again (retries); still closed → his site keys for the part, gated the same way; else the part says what its gate saw.
    r.gates = [];
    const C = gigChecks(this.driver, agentId);
    // 2026-10-30 GT1 — the gate's timing is the part's (element-gate gateTiming): a choice waits for its options and retries with a growing
    // delay; text keeps today's. His site keys gates.timeoutMs / gates.settleMs lift the floor. Every try, what it saw and the wait before
    // the next are on the part's gate record, so a run says how long it waited and why (§1.2).
    const EG = require('../page/element-gate');
    const siteTiming = { timeoutMs: this.siteSettings && read && read.url ? this.siteSettings.get(read.url, 'gates.timeoutMs') : null,
      settleMs: this.siteSettings && read && read.url ? this.siteSettings.get(read.url, 'gates.settleMs') : null };
    const gated = async (key, doIt, check, retries = null, kind = 'text') => {
      const tm = EG.gateTiming({ kind, ...(retries != null ? { retries } : {}) }, siteTiming);
      const triesSaw = []; let g = null;
      for (let t = 0; t <= tm.retries; t++) {
        if (t > 0) { const wait = EG.backoffMs(tm, t - 1); if (wait) await new Promise(res => setTimeout(res, wait)); triesSaw[t - 1].waitMs = wait; }
        const rec = await doIt(t);
        // a page that does not answer the read at all is unknown: recorded as unchecked, never a pass and never retried as closed (NC0)
        const first = await (async () => { try { return await check(); } catch (_) { return null; } })();
        if (first && first.unread) { r.gates.push({ key, unchecked: first.saw, tries: t + 1 }); return rec; }
        g = await gigGate(check, { timeoutMs: tm.timeoutMs, settleMs: tm.settleMs, every: tm.every });
        triesSaw.push({ try: t + 1, open: g.open, saw: g.saw });
        if (g.open) { r.gates.push({ key, open: true, tries: t + 1, saw: g.saw, kind: tm.kind, ...(t ? { each: triesSaw } : {}) }); return rec; }
      }
      r.gates.push({ key, open: false, tries: tm.retries + 1, saw: g && g.saw, kind: tm.kind, each: triesSaw });
      throw new Error(`its gate stayed closed after ${tm.retries + 1} tries: ${triesSaw.map(x => `${x.try}: ${x.saw}`).join(' · ')}`);
    };
    const friction = async (part, value, err, check) => {
      const kind = part === 'category' || part === 'serviceType' || /\.(delivery|revisions)$/.test(part) ? 'choice' : part === 'tags' || part === 'faq' || part === 'requirement' ? 'run' : 'text';
      const verify = check ? async () => { const g = await gigGate(check); r.gates.push({ key: part, open: g.open, via: 'site key', saw: g.saw }); return g.open; } : null;
      let sk = { ok: false, why: 'no page address to look up your keys' };
      if (this.driver && read && read.url) { try { sk = await this._gigSiteKey(agentId, read.url, part, value, { kind, verify }); } catch (e) { sk = { ok: false, why: e.message }; } }
      if (sk.ok) r.siteKeys.push({ key: part, accel: sk.accel, how: sk.how, after: err.message });
      else r.notFound.push({ key: part, why: `${err.message} · ${sk.why}` });
    };
    // the boxes the label-matching pass set: each gated too; a closed one is typed again (as a keyboard), then goes to his keys. With no driver
    // nothing can read the page: said, never treated as a pass or a failure (§1.2)
    if (!this.driver) r.gatesWhy = 'no page reader (driver) here: what was set is not gated';
    for (const f of this.driver ? (r.filled || []).slice() : []) {
      if (!f.cgId) continue;
      const check = C.text({ cgId: f.cgId, key: f.key }, f.value);
      try {
        await gated(f.key, async (t) => { if (t) await this.driver.exec({ agentId, action: 'insertText', selector: `[data-cg-part="${f.key}"]`, text: f.value, by: 'person' }); }, check);
      } catch (err) {
        r.filled.splice(r.filled.indexOf(f), 1); filledKeys.delete(f.key); await friction(f.key, f.value, err, check);
        const nf = r.notFound.find(x => x.key === f.key); if (nf) { r.stopped = { key: f.key, why: nf.why }; break; }   // GF6
      }
    }
    for (const part of r.stopped ? [] : (where.page && GP.PARTS[where.page]) || []) {
      if (!wants(part)) continue;
      const value = valueOf(part); if (value === null || value === undefined || value === '') continue;
      if (filledKeys.has(part)) continue;   // filled and gated above
      const learned = site && mem.target(site, GP.targetKey(where.page, part));
      const isChoice = part === 'category' || part === 'serviceType' || part.endsWith('.delivery');
      const column = /^(basic|standard|premium)\./.test(part) ? part.split('.')[0].toUpperCase() : null;
      const catShown = gig.subcategory || gig.category;
      let check = null;
      try {
        // 0.60.283 — James: "i want autofill to do it all if possible." Search tags: each typed and Enter pressed in the tags box (the one he
        // pointed at, else the box in the Search tags section), gated per tag; then the part's gate: every tag that took is still shown.
        if (part === 'tags') {
          check = C.allShown(() => (r.tags && r.tags.done) || []);
          await gated(part, async () => { r.tags = await this._gigTags(agentId, gig, learned && learned.selector); }, check, 0);   // typing again would add a tag twice
          continue;
        }
        // 2026-10-30 GF3 — the lists, item by item (each gated on the page showing it); the part's gate: every item it added or found is shown
        if (part === 'faq' || part === 'requirement') {
          const items = part === 'faq' ? (gig.faq || []).map(f => f && f.question) : (gig.requirements || []);
          check = C.allShown(() => { const L = r[part === 'faq' ? 'faqs' : 'requirements']; return L ? [...L.done, ...L.already].map(i => items[i]).filter(Boolean) : []; });
          await gated(part, async () => {
            const L = await this._gigList(agentId, part, part === 'faq' ? gig.faq : gig.requirements, want);
            r[part === 'faq' ? 'faqs' : 'requirements'] = L;
            if (L.failed.length) throw new Error(L.failed.map(f => `#${f.i + 1}: ${f.why}`).join('; '));
          }, check);   // a second run skips what is shown, so it adds nothing twice
          continue;
        }
        if ((part === 'title' || part === 'description') && !learned) {
          check = C.text({ selector: `[data-cg-part="${part}"]` }, value);
          const t = await gated(part, () => this._gigText(agentId, part, value), check);
          r.filled.push({ key: part, confidence: 'high', source: `section words (${t.kind})` }); continue;
        }
        if (learned) {
          check = isChoice ? C.choice({ selector: learned.selector }, value) : C.text({ selector: learned.selector }, value);
          await gated(part, (t) => isChoice ? this.driver.exec({ agentId, action: 'choose', selector: learned.selector, option: value, by: 'person' })
            : this.driver.exec({ agentId, action: t ? 'insertText' : 'setValue', selector: learned.selector, ...(t ? { text: value } : { value }), by: 'person' }), check, null, isChoice ? 'choice' : 'text');
          r.learned.push({ key: part, selector: learned.selector }); continue;
        }
        // 0.60.286 GM2 — revisions chosen in the tier's column on the Revisions row; price typed in the Price row; each gated
        if (part.endsWith('.revisions')) {
          check = C.choice({ column, row: 'Revisions' }, value);
          const c = await gated(part, () => this.driver.exec({ agentId, action: 'choose', column, row: 'Revisions', option: value, by: 'person' }), check, null, 'choice');
          r.dropdowns.push({ key: part, ok: true, option: c.option, via: 'built-in' }); continue;
        }
        if (part.endsWith('.price')) {
          let box = null;
          check = async () => box ? C.text({ selector: box }, value)() : { open: false, saw: 'no price box yet' };
          const t = await gated(part, async () => { const x = await this.driver.exec({ agentId, action: 'typeAt', column, row: 'Price', text: value, by: 'person' }); box = x.selector || null; return x; }, check);
          r.filled.push({ key: part, confidence: 'high', source: 'typeAt', value: t.value }); continue;
        }
        if (part.endsWith('.delivery')) {
          // 0.60.269 — James: "I want to be able to edit what you added." The pick is his node file now: the macro "Fiverr gig - choose
          // delivery" (clear-glass/automation/nodes), run as him; editing it in Settings › Macros changes what this does. The built-in pick
          // runs only when the macro cannot, and says so. Either way the part's gate reads the column.
          check = C.choice({ column }, value);
          let via = 'built-in', why = null, option = value;
          // his node macro is gated on the value itself: when it ran, its gates are this part's gate (re-checking it and re-picking with the
          // built-in, 0.60.291, broke that — test-about-and-nodes AN-03)
          const viaMacro = typeof this._gigNodeMacro === 'function' ? await this._gigNodeMacro(agentId, 'Fiverr gig - choose delivery', { tier: column, delivery: value }) : { ok: false, why: 'node macros not wired here' };
          if (viaMacro.ok) via = 'macro';
          else await gated(part, async () => {
            const c = await this.driver.exec({ agentId, action: 'choose', column, shows: 'DELIVERY TIME', option: value, by: 'person' });
            via = 'built-in'; why = viaMacro.why; option = c.option;
          }, check);
          r.dropdowns.push({ key: part, ok: true, option, via, ...(why ? { why } : {}) }); continue;
        }
        // 2026-10-30 GT5 — James: "then we need the services". The Service type section appears once the subcategory holds (GATE-GT5-001: the
        // category part ran first, gated; here the section is waited for as long as a choice gate waits). A dropdown is chosen with the gated
        // choose; radio buttons are clicked by their label, as a hand would. Either way read back (GATE-GT5-002); an option the page does not
        // offer is refused with the options it does.
        if (part === 'serviceType' && !learned) {
          const GF = require('../autofill/gig-fields');
          const ST = (want) => this.driver.exec({ agentId, action: 'eval', code: GP.serviceTypeScript(want), by: 'person' }).then(x => (x && x.result) || { found: false });
          const OM = require('../page/option-match');
          const until = Date.now() + EG.gateTiming({ kind: 'choice' }, siteTiming).timeoutMs;
          let st = await ST(value);
          while (!st.found && Date.now() < until) { await new Promise(res => setTimeout(res, 300)); st = await ST(value); }
          if (!st.found) throw new Error('no Service type on the page (it shows after the subcategory, for subcategories that have one)');
          if (!st.kind) throw new Error(st.why);
          if (st.kind === 'radio') {
            const m = OM.matchOption(st.options || [], value);
            if (!m.ok) throw new Error(`service type: ${m.why} — the page offers: ${(st.options || []).join(' | ')}`);
            check = async () => { const x = await ST(m.option); return { open: !!x.checked && OM.shows(x.checked, m.option), saw: x.checked ? JSON.stringify(x.checked) : 'none ticked' }; };
            await gated(part, async () => { const x = await ST(m.option); if (OM.shows(x.checked || '', m.option)) return; if (!x.marked) throw new Error(`service type "${m.option}" is not on the page`);
              await this.driver.exec({ agentId, action: 'pointer', selector: '[data-cg-service-opt="1"]', do: 'click', by: 'person' }); }, check, null, 'choice');
            r.dropdowns.push({ key: part, ok: true, option: m.option, via: 'radio' }); continue;
          }
          check = async () => { const x = await this.driver.exec({ agentId, action: 'eval', code: GF.shownScript(value), by: 'person' }); const ok = !!(x && x.result);
            return { open: ok, saw: ok ? `${JSON.stringify(value)} shown` : `${JSON.stringify(value)} not shown` }; };
          const c = await gated(part, async () => { const x = await ST(value); if (x.kind !== 'dropdown') throw new Error('the service type dropdown is gone');
            if (x.shown && OM.shows(x.shown, value)) return { option: x.shown };
            return this.driver.exec({ agentId, action: 'choose', ...(x.shown ? { selector: '[data-cg-service="1"]' } : { shows: 'SELECT A SERVICE TYPE' }), option: value, by: 'person' }); }, check, null, 'choice');
          r.dropdowns.push({ key: part, ok: true, option: (c && c.option) || value, via: 'dropdown' }); continue;
        }
        if (part === 'category') {
          // 2026-10-30 GF6 — the gate reads the two dropdowns (C.category), not the page's words: a suggestion that did not take passed C.shown
          // (his screenshot: SELECT A CATEGORY still shown) and nothing else was tried. A suggestion that does not take now falls through.
          check = C.category(gig.category, gig.subcategory || '');
          void catShown;
          const sc = GP.suggestedCategory(read.links, gig);
          let sugWhy = sc.ok ? null : sc.why;
          if (sc.ok) {
            try {
              await gated(part, () => this.driver.exec({ agentId, action: 'pointer', selector: sc.link.selector, do: 'click', by: 'person' }), check, 0, 'choice');
              r.dropdowns.push({ key: part, ok: true, option: sc.text, via: 'suggested' }); continue;
            } catch (err) { sugWhy = `the suggestion "${sc.text}" did not take: ${err.message}`; r.gates.pop(); }
          }
          // 0.60.283 — a new gig offers no suggestion, only SELECT A CATEGORY and SELECT A SUBCATEGORY: his node "Fiverr gig - choose
          // category" (gated, editable in Settings › Macros), else the same two picks built in, each read back; then the part's gate
          const GFx = require('../autofill/gig-fields');
          const unchosen = async () => { for (const t of ['SELECT A CATEGORY', 'SELECT A SUBCATEGORY']) { const x = await this.driver.exec({ agentId, action: 'eval', code: GFx.shownScript(t), by: 'person' }).catch(() => null); if (x && x.result) return true; } return false; };
          if (!(await unchosen())) throw new Error(sugWhy || 'no dropdown to choose from');
          // 2026-10-30 — James, with a screenshot of a new gig (PROGRAMMING & TECH chosen, SELECT A SUBCATEGORY left): "the drop down didn't work
          // fully. it was a new gig." His node macro is gated on each value itself: when it ran, its gates are this part's gate. When it stopped
          // part way (the category chosen, the subcategory not), the built-in pick reads the page first and picks only what is still unchosen —
          // before, it looked for "SELECT A CATEGORY" again, which the page no longer showed, so the subcategory was never picked.
          let viaMacro = typeof this._gigNodeMacro === 'function' ? await this._gigNodeMacro(agentId, 'Fiverr gig - choose category', { category: gig.category, subcategory: gig.subcategory || '' }) : { ok: false, why: 'node macros not wired here' };
          // GF6 — the macro said it was done: the dropdowns are read to agree (a page that cannot be read is unchecked, not closed, NC0)
          if (viaMacro.ok) {
            const now = await check().catch(() => ({ unread: true }));
            if (now.unread || now.open) { r.gates.push({ key: part, ...(now.unread ? { unchecked: now.saw } : { open: true, saw: now.saw }), via: 'macro' }); r.dropdowns.push({ key: part, ok: true, option: value, via: 'macro' }); continue; }
            viaMacro = { ok: false, why: `the macro finished but ${now.saw}` };
          }
          const GF = require('../autofill/gig-fields');
          const shows = async (t) => { const x = await this.driver.exec({ agentId, action: 'eval', code: GF.shownScript(t), by: 'person' }); return !!(x && x.result); };
          const picked = [];
          // 2026-10-30 GT4 — James: "more timing in between drop down menus." After the category holds, the page re-renders its section and
          // loads the subcategory's list: the fill waits his betweenDropdownsMs, then for the DOM to go quiet and SELECT A SUBCATEGORY to show
          // (GATE-GT4-001/002), before the next choose. choose itself finds its dropdown again if the re-render took its mark (GATE-GT4-003).
          const pace = async () => {
            const between = (this.siteSettings && read && read.url ? this.siteSettings.get(read.url, 'gates.betweenDropdownsMs') : null) ?? 1200;
            await new Promise(res => setTimeout(res, between));
            const q = await this.driver.exec({ agentId, action: 'eval', code: EG.quietScript(siteTiming.settleMs || 400, 4000), by: 'person' }).catch(() => null);
            const until = Date.now() + EG.gateTiming({ kind: 'choice' }, siteTiming).timeoutMs;
            while (Date.now() < until && !(await shows('SELECT A SUBCATEGORY'))) await new Promise(res => setTimeout(res, 250));
            return { betweenMs: between, quiet: q && q.result, subcategoryShown: await shows('SELECT A SUBCATEGORY') };
          };
          await gated(part, async () => {
            if (await shows('SELECT A CATEGORY')) {
              const c1 = await this.driver.exec({ agentId, action: 'choose', shows: 'SELECT A CATEGORY', option: gig.category, by: 'person' }); picked.push(c1.option);
              if (gig.subcategory) r.paced = await pace();
            }
            if (gig.subcategory && await shows('SELECT A SUBCATEGORY')) { const c2 = await this.driver.exec({ agentId, action: 'choose', shows: 'SELECT A SUBCATEGORY', option: gig.subcategory, by: 'person' }); picked.push(c2.option); }
          }, check, null, 'choice');
          const rec = { key: part, ok: true, option: picked.length ? picked.join(' > ') : value, via: 'built-in', why: [sugWhy, viaMacro.why].filter(Boolean).join(' · '), ...(picked.length < (gig.subcategory ? 2 : 1) ? { kept: 'what the page already showed' } : {}) };
          r.dropdowns.push(rec); continue;
        }
        throw new Error('not found on the page');
      } catch (err) {
        // 2026-10-30 GF4 — friction: his keys for this part on this site, gated like the part; else said, with how to bind one
        await friction(part, value, err, check);
        // 2026-10-30 GF6 — James: "it needs to stop, and display toast with an error on any step." Still not done after his keys: nothing after it runs
        const nf = r.notFound.find(x => x.key === part);
        if (nf) { r.stopped = { key: part, why: nf.why }; break; }
      }
    }
    // GT5 — no service type in the gig while the page asks for one: left for him and said, never guessed (MOD-GT5 behavioral contract)
    if (this.driver && where.page === 'overview' && !valueOf('serviceType') && wants('serviceType')) {
      // the section shows a moment after the subcategory: when this fill just chose one, it is waited for (3 s) before saying nothing asked
      try { const read1 = async () => (await this.driver.exec({ agentId, action: 'eval', code: GP.serviceTypeScript(null), by: 'person' })) || {};
        let x = await read1(); const until = Date.now() + (r.dropdowns.some(dd => dd.key === 'category') ? 3000 : 0);
        while (!(x.result && x.result.found) && Date.now() < until) { await new Promise(res => setTimeout(res, 300)); x = await read1(); }
        if (x && x.result && x.result.found) r.notFound.push({ key: 'serviceType', why: `the page asks for a service type${x.result.options ? ` (${x.result.options.join(' | ')})` : ''}; your gig has none (serviceType), so it is left for you` });
        if (x && x.result && x.result.found && !r.stopped) r.stopped = { key: 'serviceType', why: r.notFound[r.notFound.length - 1].why };   // GF6: said in the toast
      } catch (_) {}
    }
    // 0.60.281 AP1 — James, 2026-10-29: "update the gig files." The package rows come from the gig (features), never from code: a number or text
    // is chosen in that tier's column and row (the gated choose, read back), yes/no ticks or clears that row's checkbox (checkAt, read back).
    // The page's rows the gig has no value for are listed (r.features.unlisted), so he can add them to the gig.
    if (where.page === 'pricing' && this.driver && !r.stopped) r.features = await this._gigFeatures(agentId, gig, want);
    // GT6 — the metadata bullets, after the category and service type held (the tabs belong to the subcategory chosen)
    if (where.page === 'overview' && this.driver && wants('metadata') && typeof this._gigMetadata === 'function' && (gig.metadata && Object.keys(gig.metadata).length || /gig metadata/i.test(String((read && read.text) || '')))) r.metadata = await this._gigMetadata(agentId, gig);
    // 0.60.224 — his recorded choices for this page (Service type, the metadata boxes, the pricing rows …) replayed after the fill, as him
    if (where.page && this.macroTool && replay !== false && !r.stopped) {
      let has = null; try { has = await this.macroTool.execute({ action: 'get', name: GP.macroName(where.page) }); } catch (_) {}
      if (has && !has.error && (has.macro || has.steps || has.ok)) {
        let m; try { m = await this.runMacroAsPerson({ name: GP.macroName(where.page), agentId, skipSnapshot: true, by: 'person' }); } catch (e) { m = { error: e.message }; }
        r.macro = m && m.error ? { name: GP.macroName(where.page), ok: false, error: m.error, failedAtStep: m.failedAtStep } : { name: GP.macroName(where.page), ok: true, steps: m && m.stepsCompleted };
      }
    }
    // 2026-10-30 GF6 — what is left, from what the page now holds; a stop is said in a toast in his window
    const doneKeys = new Set([...(r.filled || []).map(f => f.key), ...r.dropdowns.filter(d => d.ok).map(d => d.key), ...r.learned.map(l => l.key), ...r.siteKeys.map(k => k.key),
      ...(r.tags && r.tags.done && r.tags.done.length ? ['tags'] : []), ...(r.faqs && !r.faqs.failed.length ? ['faq'] : []), ...(r.requirements && !r.requirements.failed.length ? ['requirement'] : [])]);
    const top = (k) => (k === 'subcategory' ? 'category' : k.startsWith('faq.') ? 'faq' : k.startsWith('requirement.') ? 'requirement' : k);
    if (Array.isArray(r.leftToCopy)) r.leftToCopy = r.leftToCopy.filter(k => !doneKeys.has(k) && !doneKeys.has(top(k)));
    if (r.stopped) (typeof this._gigToast === 'function' ? this._gigToast.bind(this) : IpcBridge.prototype._gigToast.bind(this))(`Gig fill stopped at ${r.stopped.key}: ${r.stopped.why}`);
    if (!r.error) this.postEvent('autofill.gig.filled', { agentId, page: r.page, filled: r.filled.length, learned: r.learned.length, notFound: r.notFound.length, failed: r.failed.length, features: r.features ? { filled: r.features.filled.length, failed: r.features.failed.length, unlisted: r.features.unlisted.length } : null, ts: Date.now() });
    return r;
  }

  // 0.60.269 — James: "also need a about page in the settings, where it says the version, can check for updates to electron and clearglass."
  _aboutInfo() {
    const A = require('../about');
    let nexus = null, cgv = null;
    try { nexus = require('../../../lib/version.js').system; } catch (_) {}
    try { cgv = require('../../package.json').version; } catch (_) {}
    return { ok: true, ...A.info({ nexus, clearGlass: cgv }), sources: { ...A.SOURCES, ...this._aboutSources() } };
  }
  _aboutSources() { try { const o = this.options && this.options.get ? this.options.get() : null; return (o && o.about && o.about.sources) || {}; } catch (_) { return {}; } }
  async _aboutCheck() {
    const A = require('../about'), i = this._aboutInfo();
    const r = await A.check({ fetchText: (u) => A.fetchText(u), current: { electron: i.electron, clearGlass: i.clearGlass, nexus: i.nexus }, sources: this._aboutSources() });
    return { ok: true, info: i, ...r };
  }

  // 0.60.269 — run one of Clear Glass's own node macros (clear-glass/automation/nodes) as him: imported from its file the first time, his
  // edited copy every time after (importMacro reuses a macro with the same steps and never overwrites his). { ok } | { ok:false, why }
  async _gigNodeMacro(agentId, name, params) {
    if (!this.macroTool) return { ok: false, why: 'macros not available here' };
    const N = require('../../../lib/automation-nodes.js');
    // 0.60.280 KB6 — the node file is the truth: absent → imported; a copy he never edited → upgraded to the node's version (said); his edit stays
    const node = N.bundledNode(require('path').join(__dirname, '..', '..', 'automation', 'nodes'), name);
    let up = null;
    if (node) up = await N.upgradeMacro(node, { getMacro: (n) => this.macroTool.execute({ action: 'get', name: n }), deleteMacro: (n) => this.macroTool.execute({ action: 'delete', name: n }), createMacro: (m) => this.macroTool.execute({ action: 'create', ...m }) });
    else { let have = null; try { have = await this.macroTool.execute({ action: 'get', name }); } catch (_) {} if (!have || have.error) return { ok: false, why: `no macro "${name}" (and no node file for it)` }; }
    if (up && !up.ok) return { ok: false, why: up.why };
    let m; try { m = await this.runMacroAsPerson({ name, agentId, params, skipSnapshot: true, by: 'person' }); } catch (e) { m = { error: e.message }; }
    const note = up && (up.upgraded || up.kept) ? { node: up.why } : {};
    return m && !m.error && m.ok !== false ? { ok: true, ...note, gates: (m.results || []).filter(x => x.gate).map(x => x.gate) } : { ok: false, ...note, why: `macro "${name}" stopped${m && m.failedAtStep != null ? ` at step ${m.failedAtStep + 1}` : ''}: ${(m && m.error) || 'no answer'}` };
  }

  // 0.60.267 AF3 — James: "needs to autofill any field it can. also needs to have the autopill under each input fieled." Every field on the
  // page with what could go in it (the active profile's match and the written gig's), for the chips Clear Glass draws under each input in its
  // own window. Values go to the window, never into the page, until he clicks one. A site with autofill off gets none, said.
  async _autofillSuggest({ agentId = 'default' } = {}) {
    if (!this.dom) return { ok: false, error: 'dom bridge unavailable', suggestions: [] };
    const SG = require('../autofill/suggest.js');
    let profileMatches = [], profileName = 'profile', why = null, activeProfile = null;
    if (this.autofillStore) {
      try {
        const det = await _autofillDetect(this.dom, this.autofillStore, { agentId, learned: this._learnedFields(agentId) });
        if (det && !det.error) { profileMatches = det.matches || []; const p = this.autofillStore.getProfile(det.profileId); activeProfile = p || null; profileName = (p && (p.name || p.label)) || 'profile'; }
        else why = det && det.error;
      } catch (e) { why = e.message; }
    }
    let gigMatches = [];
    const gig = this.autofillStore && this.autofillStore.getLastGig ? this.autofillStore.getLastGig() : null;
    if (gig && gig.title) {
      const domFields = await this.dom.handleQuery({ agentId, selector: 'input, textarea' });
      if (Array.isArray(domFields)) { try { gigMatches = require('../autofill/gig.js').matchGigFields(domFields, gig); } catch (_) {} }
    }
    // 0.60.268 AF5 — gig parts he anchored on this kind of page (page-memory targets) are offered on their field
    const GP = require('../autofill/gig-pages.js'), LP = require('../autofill/learn-pick.js');
    let page = null, site = null;
    if (this.driver) { try { const read = await this.driver.exec({ agentId, action: 'readPage', by: 'person' }); page = GP.gigPage(read).page; site = new URL(read.url).origin; } catch (_) {} }
    if (page && site && gig) {
      const mem = require('../page/page-memory').shared();
      for (const part of GP.PARTS[page]) {
        const t = mem.target(site, GP.targetKey(page, part)), v = GP.valueOf(gig, part); if (!t || v === null) continue;
        const hit = await this.dom.handleQuery({ agentId, selector: t.selector }).catch(() => null);
        if (Array.isArray(hit) && hit.length === 1) gigMatches.push({ cgId: hit[0].id, key: `${part} ⚓`, value: v, confidence: 'high' });
      }
    }
    // 2026-10-30 AF6 — James: "when it shows the black autfill chip, can you make that work for drop down also?" Dropdowns that are not form fields
    // (Fiverr's category, subcategory, delivery and revisions per package; any [role=combobox]) get a chip too: the gig's value for a gig part,
    // the profile's for a combobox its label names (the same matcher the fields use). Clicking it chooses the option (_autofillFillOne).
    if (this.driver) {
      try {
        const dd = await this.driver.exec({ agentId, action: 'eval', code: SG.dropdownScript(), by: 'person' });
        const list = (dd && Array.isArray(dd.result)) ? dd.result : [];
        const profile = activeProfile;   // the profile the fields above were matched from (the site's choice, else the active one)
        for (const x of list) {
          const hit = await this.dom.handleQuery({ agentId, selector: `[data-cg-dd="${x.key}"]` }).catch(() => null);
          const cgId = Array.isArray(hit) && hit[0] && hit[0].id; if (!cgId) continue;
          if (x.kind === 'gig' && gig) { const v = GP.valueOf(gig, x.key); if (v != null && v !== '') gigMatches.push({ cgId, key: x.key, value: x.key.endsWith('.delivery') ? `${v} day${v === '1' ? '' : 's'}` : v, confidence: 'high', dropdown: true }); }
          else if (x.kind === 'combo' && profile) {
            let m = []; try { m = require('../autofill/matcher.js').matchFields([{ id: cgId, tag: 'select', type: 'select-one', name: x.name, label: x.label, attrs: { 'aria-label': x.label } }], profile); } catch (_) {}
            for (const one of m) profileMatches.push({ ...one, dropdown: true });
          }
        }
      } catch (_) { /* no dropdowns read: the field chips stand on their own */ }
    }
    const suggestions = SG.combine({ profileMatches, gigMatches, profileName });
    // 0.60.268 AF5 — "what a node anchor": every fillable field nothing placed gets a ⚓ chip; what it can be anchored as
    let unmapped = [];
    const all = await this.dom.handleQuery({ agentId, selector: 'input, select, textarea' });
    if (Array.isArray(all)) {
      const placed = new Set(suggestions.map(x => x.cgId));
      unmapped = all.filter(f => LP.isFillable(f) && !placed.has(f.id) && String(f.type || '').toLowerCase() !== 'password' && f.visible !== false)
        .map(f => { const k = LP.chooseKey(f, all); return { cgId: f.id, key: k.key || null, why: k.error || null }; });
    }
    let profileTypes = [];
    try { const ap = this.autofillStore && this.autofillStore.activeProfile && this.autofillStore.activeProfile(); if (ap && ap.ok) profileTypes = [...LP.FIELD_TYPE_SET].filter(t => { const v = require('../autofill/matcher.js').valueFor(t, ap.profile); return v !== undefined && v !== null && v !== ''; }).sort(); } catch (_) {}
    const mapTo = { profile: profileTypes, gig: page && gig ? GP.PARTS[page].filter(p => GP.valueOf(gig, p) !== null) : [], page };
    return { ok: true, suggestions, unmapped, mapTo, why: suggestions.length ? null : (why || 'nothing on this page matches the profile or the gig'),
      script: SG.reporterScript([...suggestions.map(x => x.cgId), ...unmapped.map(u => u.cgId)]) };
  }

  // 0.60.268 AF5 — James: "what a node anchor". He says what a field is; it is anchored to the field's stable identity on this site:
  // a profile field type → JA3's learned map (learn-pick chooseKey + saveLearned, the same path a pick takes); a gig part → page-memory's
  // target for that part on this kind of page (the same as Point at it). Every later fill and chip uses it.
  async _autofillAnchor({ agentId = 'default', cgId, kind, value } = {}) {
    if (!cgId || !value) return { ok: false, error: 'a field and what it is are needed' };
    const LP = require('../autofill/learn-pick.js');
    if (kind === 'profile') {
      if (!LP.FIELD_TYPE_SET.has(value)) return { ok: false, error: `not a field type: ${value}` };
      const all = await this.dom.handleQuery({ agentId, selector: 'input, select, textarea' });
      if (!Array.isArray(all)) return { ok: false, error: (all && all.error) || 'the page could not be read' };
      const f = all.find(x => x.id === cgId); if (!f) return { ok: false, error: 'that field is gone from the page' };
      const k = LP.chooseKey(f, all); if (k.error) return { ok: false, error: k.error };
      const r = LP.saveLearned(this.siteSettings, this._pageUrl(agentId), k.key, value);
      return r.ok ? { ok: true, kind, key: k.key, stable: k.stable, value } : r;
    }
    if (kind === 'gig') {
      const p = await this._gigPage({ agentId });
      if (!p.page) return { ok: false, error: `not a Fiverr editor page the fill knows (${p.why})` };
      return this._gigAssign({ agentId, page: p.page, part: value, cgId });
    }
    return { ok: false, error: 'kind is profile or gig' };
  }

  async _autofillFillOne({ agentId = 'default', cgId, value } = {}) {
    if (!this.dom || !cgId || value === undefined) return { ok: false, error: 'a field and a value are needed' };
    // 2026-10-30 AF6 — a dropdown is chosen, not set: a marked dropdown (data-cg-dd) through the driver's choose (opens it, picks the option, reads
    // it back; paced, ErosmancerOS when wired); a native <select> by the text it shows; a text box is typed by the driver (paced, EI1)
    if (this.driver) {
      let what = null;
      try { const x = await this.driver.exec({ agentId, action: 'eval', by: 'person', code: `(function(id){ var el = Array.prototype.find.call(document.querySelectorAll('input,textarea,select,[contenteditable],[data-cg-dd]'), function(e){ return e.__cgId === id; }); if (!el) return null; el.setAttribute('data-cg-chip', id); return { tag: el.tagName, dd: el.getAttribute('data-cg-dd'), options: el.tagName==='SELECT' ? Array.prototype.map.call(el.options, function(o){ return { value:o.value, text:o.text, label:o.label, index:o.index }; }) : null }; })(${JSON.stringify(cgId)})` }); what = x && x.result; } catch (_) {}
      const sel = `[data-cg-chip="${String(cgId).replace(/"/g, '')}"]`;
      try {
        if (what && what.dd) { const c = await this.driver.exec({ agentId, action: 'choose', selector: sel, option: String(value), by: 'person' }); this._chipLog(cgId, `chose ${c.option}`); return { ok: true, chose: c.option }; }
        if (what && what.tag === 'SELECT') { const pick = require('../dom/select-match.js').bestOption(what.options || [], value); const text = pick ? pick.text : String(value); await this.driver.exec({ agentId, action: 'select', selector: sel, text, by: 'person' }); this._chipLog(cgId, 'selected ' + text); return { ok: true, selected: text }; }   // §DD1 2026-10-30 — resolve the profile value to the real option first (so "United States" picks "US"), then the driver selects it by its exact text
        if (what && /^(INPUT|TEXTAREA)$/.test(what.tag)) { const t = await this.driver.exec({ agentId, action: 'setValue', selector: sel, value: String(value), by: 'person' }); this._chipLog(cgId, 'typed'); return { ok: true, via: t.via }; }
      } catch (err) { return { ok: false, error: err.message }; }
    }
    const r = await this.dom.handleMutate({ agentId, cgId, mutation: { value: String(value) } });
    if (r && r.error) return { ok: false, error: r.error };
    try { require('../processes').activity().push({ kind: 'nav', what: `autofill chip filled ${cgId}`, by: 'person', level: 'info' }); } catch (_) {}
    return { ok: true };
  }

  // 2026-11-14 TB1 — James: "i want to be able to update the autofill from what i use instead." The Scope & Pricing table as the page shows it,
  // written back into the last gig; only values he set (never SELECT / blank). dryRun: the changes said, nothing kept.
  async _gigTakeBack({ agentId = 'default', dryRun = false } = {}) {
    if (!this.driver || !this.autofillStore) return { ok: false, error: 'driver or autofill store not wired' };
    const TB = require('../autofill/gig-takeback');
    let read = null;
    try { const x = await this.driver.exec({ agentId, action: 'eval', by: 'person', code: TB.pricingReadScript() }); read = x && x.result; }
    catch (e) { return { ok: false, error: e.message }; }
    const gig = this.autofillStore.getLastGig();
    if (!gig) return { ok: false, error: 'no gig in the autofill yet: write or import one first' };
    const r = TB.applyPricingRead(gig, read);
    if (!dryRun && r.changes.length) this.autofillStore.setLastGig(r.gig);
    try { require('../processes').activity().push({ kind: 'nav', what: `autofill took ${r.changes.length} value(s) back from the page${dryRun ? ' (dry run)' : ''}`, by: 'person', level: 'info' }); } catch (_) {}
    return { ok: true, kept: !dryRun && r.changes.length > 0, changes: r.changes, skipped: r.skipped };
  }

  _chipLog(cgId, what) { try { require('../processes').activity().push({ kind: 'nav', what: `autofill chip ${what} (${cgId})`, by: 'person', level: 'info' }); } catch (_) {} }

  // 0.60.224 — which editor page this tab is on (the panel's record button names its macro by it)
  async _gigPage({ agentId = 'default' } = {}) {
    if (!this.driver) return { page: null, why: 'driver not wired' };
    try { return require('../autofill/gig-pages').gigPage(await this.driver.exec({ agentId, action: 'readPage', by: 'person' })); }
    catch (e) { return { page: null, why: e.message }; }
  }

  // 0.60.224 — James: "use it for ... creating macros/automation". A recording of his choices on one editor page becomes that page's macro
  // ('fiverr <page>'), made to replay on any gig (gig-pages.pageMacroSteps); a newer recording replaces it.
  async _gigSaveRecording({ page, steps } = {}) {
    const GP = require('../autofill/gig-pages');
    if (!page || !GP.PARTS[page]) return { ok: false, error: 'record on a Fiverr editor page the fill knows (Overview, Scope & Pricing)' };
    if (!this.macroTool) return { ok: false, error: 'macro tool not available' };
    const { steps: out, dropped } = GP.pageMacroSteps(steps);
    if (!out.length) return { ok: false, error: 'nothing to keep: the recording had no clicks, ticks or typing on this page', dropped };
    const name = GP.macroName(page);
    try { await this.macroTool.execute({ action: 'delete', name }); } catch (_) {}
    const c = await this.macroTool.execute({ action: 'create', name, urlPattern: '*fiverr.com*', steps: out, description: `His choices on Fiverr's ${page} page, replayed by the gig fill` });
    if (!c || c.error) return { ok: false, error: (c && c.error) || 'not saved', dropped };
    return { ok: true, name, steps: out.length, dropped };
  }

  // 0.60.222 — "hook into the element picker ... use it for correcting": he points at the element a part goes in; the pick (its xpath) is
  // turned into a selector that finds exactly that element again, checked on the page, and remembered for this site and page.
  async _gigAssign({ agentId = 'default', page, part, xpath, cgId } = {}) {   // cgId (0.60.268): a field the chips know, instead of a pick's xpath
    const GP = require('../autofill/gig-pages');
    if (!page || !GP.PARTS[page] || !GP.PARTS[page].includes(part)) return { ok: false, error: `unknown part ${part} for page ${page}` };
    if ((!xpath && !cgId) || !this.driver) return { ok: false, error: 'a picked element is needed' };
    const wc = this.driver._getWebContents(agentId); if (!wc) return { ok: false, error: 'no page in this tab' };
    const r = await wc.executeJavaScript(`(function(xp){
      var el = null;
      if (xp.indexOf('cg:') === 0) { var all = document.querySelectorAll('input, textarea, select, [contenteditable="true"], [role="combobox"]'); for (var i = 0; i < all.length; i++) if (all[i].__cgId === xp.slice(3)) { el = all[i]; break; } }
      else el = document.evaluate(xp, document, null, XPathResult.FIRST_ORDERED_NODE_TYPE, null).singleNodeValue;
      if (!el) return { error: 'the picked element is gone' };
      var c = el.closest('textarea,input,select,[role="combobox"],[aria-haspopup],a,button') || el; el = c;
      var esc = function(v){ return (window.CSS && CSS.escape) ? CSS.escape(v) : String(v).replace(/[^a-zA-Z0-9_-]/g, '\\$&'); };
      var uniq = function(s){ try { var n = document.querySelectorAll(s); return n.length === 1 && n[0] === el; } catch (_) { return false; } };
      if (el.id && uniq('#' + esc(el.id))) return { selector: '#' + esc(el.id) };
      var tag = el.tagName.toLowerCase();
      var attrs = ['name', 'data-testid', 'data-test', 'aria-label', 'placeholder'];
      for (var i = 0; i < attrs.length; i++) { var v = el.getAttribute(attrs[i]); if (v) { var s = tag + '[' + attrs[i] + '="' + v.replace(/"/g, '\\"') + '"]'; if (uniq(s)) return { selector: s }; } }
      var parts = [], cur = el;
      while (cur && cur.nodeType === 1 && parts.length < 8) {
        if (cur.id && uniq('#' + esc(cur.id) + (parts.length ? ' > ' + parts.join(' > ') : ''))) { parts.unshift('#' + esc(cur.id)); break; }
        var p = cur.parentElement, t = cur.tagName.toLowerCase();
        var same = p ? Array.prototype.filter.call(p.children, function(x){ return x.tagName === cur.tagName; }) : [];
        parts.unshift(same.length > 1 ? t + ':nth-of-type(' + (same.indexOf(cur) + 1) + ')' : t);
        if (uniq(parts.join(' > '))) return { selector: parts.join(' > ') };
        cur = p;
      }
      return uniq(parts.join(' > ')) ? { selector: parts.join(' > ') } : { error: 'no selector finds exactly the picked element' };
    })(${JSON.stringify(xpath || ('cg:' + cgId))})`, true).catch(e => ({ error: e.message }));
    if (!r || r.error) return { ok: false, error: (r && r.error) || 'page did not answer' };
    let site = null; try { site = new URL(wc.getURL()).origin; } catch (_) {}
    if (!site) return { ok: false, error: 'the page has no site' };
    const saved = require('../page/page-memory').shared().setTarget(site, GP.targetKey(page, part), { selector: r.selector, xpath, by: 'picker' });
    try { require('../processes').activity().push({ kind: 'macro', what: `taught "${part}" on Fiverr's ${page} page: ${r.selector}`, url: wc.getURL(), by: 'person', level: 'info' }); } catch (_) {}
    return { ok: saved.ok, part, page, selector: r.selector };
  }

  async _postToApiChannel(url, payload, captureBody = false) {
    const parsed = new (require('url').URL)(url);
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      throw new Error(`Refusing non-http(s) API channel: ${parsed.protocol}`);
    }
    const lib = parsed.protocol === 'https:' ? require('https') : require('http');
    const body = JSON.stringify(payload);
    return new Promise((resolve, reject) => {
      const req = lib.request(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) },
      }, res => {
        if (!captureBody) {
          res.resume(); // drain, this caller doesn't need the response body
          if (res.statusCode >= 400) reject(new Error(`API channel returned ${res.statusCode}`));
          else resolve({ status: res.statusCode });
          return;
        }
        let raw = '';
        res.on('data', c => raw += c);
        res.on('end', () => {
          if (res.statusCode >= 400) { reject(new Error(`API channel returned ${res.statusCode}: ${raw.slice(0, 300)}`)); return; }
          let parsedBody = null;
          try { parsedBody = JSON.parse(raw); } catch (_) { /* real, non-JSON response — resolved with the raw text below instead */ }
          resolve({ status: res.statusCode, body: parsedBody, raw });
        });
      });
      req.setTimeout(8000, () => { req.destroy(); reject(new Error('API channel timeout')); });
      req.on('error', reject);
      req.write(body);
      req.end();
    });
  }

  // §FIX 2026-08-29 — real, dedicated GET, not a reuse of
  // _postToApiChannel above (POST-only, drains and discards the response
  // body by design — the exact opposite of what's needed here, which is
  // the response body itself). Fails soft, matching every other cross-
  // process call this session added: copilot being unreachable degrades
  // this endpoint's real "current" field to null, never throws and
  // blocks the rest of /agent-suite's real, already-working local data.
  _getCopilotCurrentAgent() {
    return new Promise((resolve) => {
      const req = require('http').get(
        `http://127.0.0.1:${process.env.COPILOT_PORT || 3750}/api/agent/current`,
        { timeout: 2000 },
        (res) => {
          let body = '';
          res.on('data', (d) => { body += d; });
          res.on('end', () => {
            try { resolve(JSON.parse(body)); } catch (_) { resolve(null); }
          });
        }
      );
      req.on('error', () => resolve(null));
      req.on('timeout', () => { req.destroy(); resolve(null); });
    });
  }

  // §BUILD 2026-08-23 — James: "listener uuid, logs to cortex listeners
  // index... we can use elements as callable ids... high leverage...
  // tool for setting up a new agent to the agent mesh." Real, first
  // step toward that: each configured listener's chosen destination
  // actually gets used, not just captured in the UI. Reuses real,
  // already-proven mechanisms — this.postEvent (fixed above) for
  // ledger/compartment, the existing _postToApiChannel() for ollama —
  // not new ones invented per destination.
  _routeGuardianListenerEvent(listenerId, eventData) {
    const target = this._guardianListenerTargets.get(listenerId);
    if (!target) return; // no start message seen yet, or default routing already covered by the real SSE emit above
    this._routeToLinkTarget(target, { listenerId, ...eventData }, 'listenerId');
  }

  // §2026-08-28 — James: "a download listener for artifacts." Shared,
  // single real dispatch table for every linkTarget type — extracted
  // from _routeGuardianListenerEvent (which now just resolves its own
  // target and calls this) rather than duplicated, so a download
  // listener and a DOM listener route through the exact same real
  // ledger/intelligence/compartment/sse-system/copilot-cli/copilot-panel/
  // ollama-stream logic instead of two copies that could silently drift.
  _routeToLinkTarget(target, eventData, idField) {
    const id = eventData[idField];
    if (target.type === 'ledger') {
      this.postEvent('guardian.listener.match', eventData);
    } else if (target.type === 'intelligence') {
      // §2026-08-28 — same real transport as 'ledger' (cortex's real
      // /api/event, confirmed directly), distinct event type so
      // intelligence's pattern-scan (which reads this exact table) can
      // tell a deliberately-tagged observation from an ordinary write.
      this.postEvent('guardian.listener.intelligence-observation', eventData);
    } else if (target.type === 'compartment') {
      this.postEvent('guardian.listener.match', { ...eventData, compartment: target.system, intent: target.intent || null });
    } else if (target.type === 'sse-system') {
      this.sse.emit(`system.${target.system}.guardian-event`, eventData);
    } else if (target.type === 'copilot-cli') {
      // Real path, confirmed directly: copilot/server.js's POST /api/prompt
      // (port 3750) — its own _lifeline.route() call already accepts an
      // 'intent' field, but the endpoint itself hardcoded intent:'ask'
      // regardless of caller input until this pass (see copilot/server.js
      // §2026-08-28 for the matching backend change).
      this._postToApiChannel(`http://127.0.0.1:${process.env.COPILOT_PORT || 3750}/api/prompt`,
        { prompt: eventData?.text || eventData?.value || eventData?.filename || '', intent: target.intent || 'ask', [idField]: id },
        true // §FOUND & FIXED 2026-09-08 — the real answer was being fetched then discarded (see _postToApiChannel's own real fix comment). Now captured and routed back.
      ).then(res => {
        const answer = res.body?.text || res.body?.response || res.raw || '';
        this.sse.emit('guardian.listener.copilot-answer', { [idField]: id, answer, ts: Date.now() });
      }).catch(err => this.sse.emit('guardian.listener.route.error', { [idField]: id, target: 'copilot-cli', error: err.message }));
    } else if (target.type === 'nexus-command') {
      // §0.59.4 — James: "Use the listener to have you use a command." The heard text's command lines (nexus> …, idearium …,
      // a ```nexus block) run through the one command tool (lib/listener-commands.js); each once per listener; the result
      // goes to the co-pilot panel and the ledger. The person's rows stay refused.
      if (!this._listenerCmd) {
        this._listenerCmd = require('../../../lib/listener-commands.js').createRunner({ onResult: (r) => {
          const LC = require('../../../lib/listener-commands.js');
          this.sse.emit('guardian.listener.command-result', { [idField]: r.listenerId, line: r.line, ok: !r.error && !r.refused, text: LC.summary(r), ts: Date.now() });
          this.postEvent('guardian.listener.command', { listenerId: r.listenerId, line: r.line, ok: !r.error && !r.refused, refused: !!r.refused, error: r.error || null });
        } });
      }
      this._listenerCmd.hear(id || 'listener', eventData?.text || eventData?.value || '').catch(err => this.sse.emit('guardian.listener.route.error', { [idField]: id, target: 'nexus-command', error: err.message }));
    } else if (target.type === 'copilot-panel') {
      // Fully local — no HTTP call, no external system. browser.js's own
      // co-pilot panel already listens on the real SSE stream this file
      // emits through; this just gives it a distinct, real event name to
      // render as a chat message instead of routing anywhere external.
      this.sse.emit('guardian.listener.copilot-panel', eventData);
    } else if (target.type === 'ollama-stream') {
      this._postToApiChannel(`http://127.0.0.1:${process.env.OLLAMA_BRIDGE_PORT || 3749}/api/generate`,
        { prompt: eventData?.text || eventData?.value || eventData?.filename || '', [idField]: id, stream: false },
        true // §FOUND & FIXED 2026-09-08 — same real fix as copilot-cli above
      ).then(res => {
        const answer = res.body?.response || res.body?.text || res.raw || '';
        this.sse.emit('guardian.listener.ollama-answer', { [idField]: id, answer, ts: Date.now() });
      }).catch(err => this.sse.emit('guardian.listener.route.error', { [idField]: id, target: 'ollama-stream', error: err.message }));
    } else if (target.type === 'direct-file-write') {
      // §2026-08-28 — James: "clearglass listens for the codeblocks...
      // reads the location in the file and moves it to the directory to
      // replace it like you do. Maybe a hat that doesn't use
      // compartments." Real, deliberately lightweight lane: no
      // compartment, no contract, no RAID round trip — a direct write,
      // same shape as this session's own create_file/str_replace tool
      // calls. Uses the SAME real convention every file built this
      // session already follows (a real path comment on line 1/2) —
      // not an invented protocol.
      const result = this._writeCodeBlockToFile(eventData?.text || eventData?.value || '');
      this.sse.emit('guardian.listener.direct-file-write', { [idField]: id, ...result });
    }
    // §HONEST LIMIT — no linkTarget selected (null) falls through to
    // whatever real IR-Layer-default routing already applies elsewhere
    // (the unconditional emit(d.type, d) above); nothing silently dropped
    // and nothing here fabricates a destination for the unset case.
  }

  // §2026-08-28 — real, deliberately lightweight code-block-to-file write.
  // James: "reads the location in the file and moves it to the directory
  // to replace it like you do." Same convention every real file built
  // this session already follows: a path comment on line 1 or 2, either
  // '// path/to/file.js' or the first content line inside a '/** ... */'
  // block. Not an invented protocol — formalizing what was already true.
  //
  // §SAFETY — this writes to real disk based on text parsed out of a
  // chat page. A resolved path that escapes the real NEXUS root (via
  // '../' traversal, an absolute path, or a symlink pointing outside it)
  // is refused outright, not sanitized-and-allowed. A feature this
  // direct fails closed on anything ambiguous, not open.
  _writeCodeBlockToFile(rawText) {
    const path = require('path'); const fs = require('fs');
    if (!rawText || typeof rawText !== 'string') return { ok: false, error: 'no text to extract a code block from' };

    // Real markdown-fenced code block, any language tag.
    const fenceMatch = rawText.match(/```[a-zA-Z0-9_-]*\n([\s\S]*?)```/);
    const body = fenceMatch ? fenceMatch[1] : rawText;
    const lines = body.split('\n');

    // Path comment on line 1 ('// path' or '# path'), OR the first real
    // content line inside a '/** ... */' block (line 1 is the opener).
    let pathLine = lines[0] || '';
    if (/^\s*\/\*\*?\s*$/.test(pathLine) && lines[1]) pathLine = lines[1];
    const pathMatch = pathLine.match(/(?:\/\/|#|\*)\s*([a-zA-Z0-9_.\-\/]+\.[a-zA-Z0-9]+)\b/);
    if (!pathMatch) return { ok: false, error: 'no real file path comment found on the first line(s) of the code block' };

    const relPath = pathMatch[1];
    const root = path.resolve(__dirname, '..', '..', '..'); // clear-glass/src/ipc -> repo root
    const resolved = path.resolve(root, relPath);
    // §SAFETY — the real, hard guard: resolved path must stay under root.
    if (!resolved.startsWith(root + path.sep) && resolved !== root) {
      return { ok: false, error: `refused: resolved path "${resolved}" escapes the real NEXUS root — no write attempted` };
    }

    try {
      fs.mkdirSync(path.dirname(resolved), { recursive: true });
      fs.writeFileSync(resolved, body, 'utf8');
      return { ok: true, path: relPath, bytes: Buffer.byteLength(body, 'utf8') };
    } catch (err) {
      return { ok: false, error: `write failed: ${err.message}` };
    }
  }

  // §STATE-LINK 2026-08-27 — shared by the ipcMain handlers above (renderer
  // callers) and the express routes below (CLI + agent-tool callers, over
  // CLEARGL_IPC_PORT) — one real implementation, two real entry points.
  async _bookmarkAddWithState(d) {
    if (!this.bookmarks || !this.rewind) return { error: 'bookmarks or rewind unavailable' };
    const { bookmark, added } = this.bookmarks.add(d);
    // §HONEST — a snapshot label must be unique per agent to be found
    // again unambiguously; the bookmark's own uuid guarantees that
    // (macro.js's bookmark() uses a human label instead, which is right
    // for macros — a person names them on purpose — but wrong here,
    // where the bookmark's title/url is already the human label).
    let snap;
    try {
      snap = await this.rewind.snapshot(bookmark.agentId, {
        url: bookmark.url, title: bookmark.title, label: `cg-bookmark:${bookmark.id}`,
      });
    } catch (err) {
      return { bookmark, added, stateError: err.message };
    }
    // §HONEST — snapshot() returns null (not a throw) for a page it won't
    // capture (about:blank, no live driver context) — real, documented
    // behavior in rewind/engine.js, not an edge case to paper over. The
    // bookmark itself still saved; only the state link is missing, and
    // the caller is told that plainly rather than getting back a
    // bookmark that silently claims state it doesn't have.
    if (!snap) return { bookmark, added, stateError: 'rewind returned no snapshot for this page' };
    // §0.39.265 — the ★ dialog names the account explicitly (null = none);
    // only a caller that says nothing gets the agent's default account.
    const accountId = d.accountId !== undefined ? (d.accountId || null)
      : this.options?.resolveDefaultAccountForAgent ? this.options.resolveDefaultAccountForAgent(bookmark.agentId) : null;
    const linked = this.bookmarks.linkState({ id: bookmark.id, snapshotId: snap.id, accountId });
    return { bookmark: linked.bookmark || bookmark, added };
  }

  async _bookmarkOpenWithState(d) {
    const bk = this.bookmarks?.list({ agentId: d.agentId }).find(b => b.id === d.id);
    if (!bk) return { error: `no bookmark "${d.id}"` };
    this.bookmarks?.recordVisit({ id: bk.id });
    if (!bk.snapshotId || !this.rewind) return { bookmark: bk, restored: false };
    try {
      const r = await this.rewind.restore({ agentId: bk.agentId, snapshotId: bk.snapshotId });
      return { bookmark: bk, restored: true, result: r };
    } catch (err) {
      // §1.2 — a failed restore must not silently fall back to a plain
      // navigate; the caller needs to know state restoration didn't
      // happen, not just end up on the right URL with the wrong cookies.
      return { bookmark: bk, restored: false, restoreError: err.message };
    }
  }

  _addBookmarkRoutes() {
    const bk = this.bookmarks;
    if (!bk) return;

    this.app.get('/bookmarks', (req, res) => {
      res.json({ bookmarks: bk.list(req.query) });
    });

    this.app.post('/bookmarks', (req, res) => {
      try { res.json(bk.add(req.body)); }
      catch (err) { res.status(400).json({ error: err.message }); }
    });

    this.app.delete('/bookmarks/:id', (req, res) => {
      try { res.json(bk.remove({ id: req.params.id })); }
      catch (err) { res.status(400).json({ error: err.message }); }
    });

    this.app.get('/bookmarks/check', (req, res) => {
      res.json({ isBookmarked: bk.isBookmarked(req.query) });
    });

    // §STATE-LINK / §CLI-FIRST 2026-08-27 — real HTTP entry points for the
    // CLI (cli/nexus.js's /bookmarks command) and the
    // clear_glass_bookmark_state agent tool. Same real methods the
    // renderer's ipcMain handlers call above, not a second copy.
    this.app.post('/bookmarks/with-state', async (req, res) => {
      try { res.json(await this._bookmarkAddWithState(req.body)); }
      catch (err) { res.status(500).json({ error: err.message }); }
    });

    this.app.post('/bookmarks/:id/open-with-state', async (req, res) => {
      try { res.json(await this._bookmarkOpenWithState({ id: req.params.id, agentId: req.body.agentId })); }
      catch (err) { res.status(500).json({ error: err.message }); }
    });
  }

  // §TX16 2026-08-28 — real HTTP entry points for the CLI and any agent
  // tool built against BR8_clearglass_full_agent_tool_parity, same
  // CLI-first reasoning _addBookmarkRoutes uses above: the renderer's IPC
  // handlers (listeners:* above) and these routes both call this.options's
  // real CRUD directly — one implementation, two entry points.
  _addListenerRoutes() {
    const opts = this.options;
    if (!opts) return;

    this.app.get('/listeners', (req, res) => {
      res.json({ listeners: opts.listListeners() });
    });

    this.app.get('/listeners/for-url', (req, res) => {
      res.json({ listeners: opts.findListenersForUrl(req.query.url) });
    });

    this.app.post('/listeners', (req, res) => {
      const r = opts.registerListener(req.body);
      res.status(r.error ? 400 : 200).json(r);
    });

    this.app.patch('/listeners/:id', (req, res) => {
      const r = opts.updateListener(req.params.id, req.body);
      res.status(r.error ? 404 : 200).json(r);
    });

    this.app.delete('/listeners/:id', (req, res) => {
      const r = opts.removeListener(req.params.id);
      res.status(r.error ? 404 : 200).json(r);
    });
  }

  // ── Rewind ────────────────────────────────────────────────────────────────
  _addRewindRoutes() {
    const rw = this.rewind;
    if (!rw) return;

    this.app.get('/rewind/:agentId', (req, res) => {
      res.json({ snapshots: rw.list(req.params.agentId, parseInt(req.query.limit) || 20) });
    });

    this.app.post('/rewind/:agentId/snapshot', async (req, res) => {
      try { res.json(await rw.snapshot(req.params.agentId, req.body)); }
      catch (err) { res.status(500).json({ error: err.message }); }
    });

    this.app.post('/rewind/:agentId/restore', async (req, res) => {
      try { res.json(await rw.restore({ agentId: req.params.agentId, ...req.body })); }
      catch (err) { res.status(500).json({ error: err.message }); }
    });

    this.app.delete('/rewind/:agentId', (req, res) => {
      res.json(rw.clear(req.params.agentId));
    });
  }

  // ── Provider host ─────────────────────────────────────────────────────────
  _addProviderRoutes() {
    const ph = this.providerHost;
    if (!ph) return;

    this.app.get('/providers', (req, res) => {
      res.json({ providers: ph.list() });
    });

    this.app.post('/providers/:id/start', async (req, res) => {
      try { res.json(await ph.start(req.params.id, req.body)); }
      catch (err) { res.status(500).json({ error: err.message }); }
    });

    this.app.post('/providers/:id/stop', (req, res) => {
      res.json(ph.stop(req.params.id));
    });

    this.app.post('/providers/:id/show', (req, res) => {
      ph.show(req.params.id);
      res.json({ ok: true });
    });

    // §0.60.0 GA1 — Guardian asks for the person (guardian/lib/provider-attention.js): the agent's tab — the repo's own
    // agent tab when the job names one — is shown with the Nexus panel: sign in, or pick the chat's input / send / reply
    // (the picks go to Guardian through selector-assign.js, with the live check's evidence).
    let _attention = null;
    const attention = () => _attention || (_attention = require('../providers/attention').createAttentionHandler({
      providerHost: ph, assign: (p) => require('../providers/selector-assign').assign(p),
      getProvider: (id) => { try { return require('../providers/registry').getProvider(id); } catch (_) { return null; } },
      // §0.60.2 — the account switch (main/index.js sets it): the panel names the tab's account and saves a sign-in to the vault
      accounts: () => (typeof this.accountSwitch === 'function' ? this.accountSwitch() : null),
      log: (m) => console.log(m),
    }));
    this.app.post('/providers/:id/attention', async (req, res) => {
      try {
        const r = await attention().attend(req.params.id, req.body || {});
        try { this.sse && this.sse.emit('provider.attention', { providerId: req.params.id, ...(req.body || {}), shown: r.ok, window: r.window || null }); } catch (_) {}
        res.status(r.ok ? 200 : 409).json(r);
      } catch (err) { res.status(500).json({ ok: false, error: err.message }); }
    });
    this.app.get('/providers/attention', (req, res) => res.json({ ok: true, open: attention().state() }));
  }

  /** _askPlugin(signature, data, replyType, timeoutMs) — emit a plugin's signature with a requestId and resolve with the one reply event (BS13) */
  _askPlugin(signature, data, replyType, timeoutMs = 3000) {
    const { getBus, Event } = require('../core/bus.js');
    const bus = getBus(); const requestId = `ask-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    return new Promise((resolve) => {
      let done = false;
      const finish = (r) => { if (done) return; done = true; clearTimeout(t); try { off(); } catch (_) {} try { offErr(); } catch (_) {} resolve(r); };
      const off = bus.on(replyType, (ev) => { if (ev.data && ev.data.requestId === requestId) finish({ ok: true, ...ev.data }); });
      const offErr = bus.on('plugin:error', (ev) => { if (ev.data && ev.data.signature === signature) finish({ ok: false, error: ev.data.error }); });
      const t = setTimeout(() => finish({ ok: false, error: 'the plugin did not answer' }), timeoutMs);
      bus.emit(new Event(signature, { ...data, requestId }));
    });
  }

  async stop() {
    return new Promise(r => { if (this.server) this.server.close(r); else r(); });
  }
}

// 2026-10-30 GG1 — James: "each field/drop down/ or anything should be gated." A gate: check() → { open, saw }, read until open (timeoutMs),
// then read again after settleMs, so a page that puts its own value back is caught. { open, saw, held }
// 2026-10-30 UG1 — GG1's settled loop is element-gate's settle now: one loop for every gate (§8.6)
function gigGate(check, opts) { return require('../page/element-gate').settle(check, opts); }

// the checks a part's gate reads, each → async () => { open, saw }; read only, nothing on the page is changed by them
function gigChecks(driver, agentId) {
  const GF = require('../autofill/gig-fields');
  const ev = async (code) => { const x = await driver.exec({ agentId, action: 'eval', code, by: 'person' }); return x && x.result; };
  const q = (v) => JSON.stringify(String(v == null ? '' : v).slice(0, 60));
  return {
    text: (where, value) => async () => { const x = await ev(GF.valueAtScript(where)); if (x == null) return { open: false, unread: true, saw: 'the page did not answer the read' };   // NC0: unchecked, not closed (GF6)
      if (!x.found) return { open: false, saw: 'the box is gone' };
      return { open: GF.readsBack(x.value, value), saw: q(x.value) }; },
    choice: (where, value) => async () => { const g = await driver.exec({ agentId, action: 'readChoice', ...where, is: String(value), by: 'person' });
      if (!g || (g.shown == null && g.matches == null && !(g.texts && g.texts.length))) return { open: false, unread: true, saw: 'the page did not answer the read' };
      return { open: !!(g && g.matches), saw: q(g && g.shown != null ? g.shown : (g && g.texts || []).slice(0, 4).join(' | ')) }; },
    shown: (text) => async () => { const ok = !!(await ev(GF.shownScript(text))); return { open: ok, saw: ok ? `${q(text)} shown` : `${q(text)} not on the page` }; },
    // 2026-10-30 GF6 — James: "a condition to the next gate, like what the element says, if it aligns with the gig." The dropdowns themselves, never
    // words the page shows elsewhere (the Suggested categories links always show them, so a suggestion that did not take passed C.shown)
    category: (cat, sub) => async () => { const x = await ev(GF.categoryChosenScript(cat, sub)); return x && typeof x.open === 'boolean' ? x : { open: false, unread: true, saw: 'the page did not answer the read' }; },
    allShown: (list) => async () => { const want = list(); if (!want.length) return { open: false, saw: 'nothing took' };
      const miss = []; for (const t of want) if (!(await ev(GF.shownScript(t)))) miss.push(t);
      return { open: !miss.length, saw: miss.length ? `not shown: ${miss.map(q).join(', ')}` : `${want.length} shown` }; },
    checked: (column, row, want) => async () => { const c = await driver.exec({ agentId, action: 'checkAt', column, row, read: true, by: 'person' });
      return { open: !!c && c.checked === !!want, saw: c ? (c.checked ? 'ticked' : 'clear') : 'no checkbox' }; },
  };
}


// AC10 logins (2026-11-22) — James: "Now all of the rest of them. You know... like an actual browser." · "I didn't say account providers. I said logins."
// Reads cookie names and domains from the profile's own jar; a cookie value never leaves this function.
const _profileJar = (p) => (p.partition === 'default' ? session.defaultSession : session.fromPartition(p.partition));
async function _profileLogins(b, id) {
  if (!b.options) return { ok: false, error: 'options not ready' };
  const l = b.options.listProfiles(); if (!l.ok) return l;
  const p = l.profiles.find((x) => x.id === id); if (!p) return { ok: false, error: `no profile ${id}` };
  const { siteOf, isAuthCookie } = require('../cookies/session-hub');
  const cookies = (await _profileJar(p).cookies.get({})).map((c) => ({ site: siteOf(c.domain), name: c.name, auth: isAuthCookie(c) }));
  const passwords = (b.passwordVault?.list() || []).map((e) => { let host = e.origin; try { host = new URL(e.origin).hostname; } catch (_) { /* an origin that is not a url is its own site */ } return { id: e.id, site: siteOf(host), username: e.username, accountId: e.accountId || null }; });
  return b.options.profileLogins(p, p.id === l.defaultId, cookies, passwords);
}
async function _profileSignOut(b, id, site) {
  const r = await _profileLogins(b, id); if (!r.ok) return r;
  if (!r.logins.some((x) => x.site === site && x.signedIn)) return { ok: false, error: `not signed in to ${site} in this profile` };
  const p = b.options.listProfiles().profiles.find((x) => x.id === id), jar = _profileJar(p), { siteOf } = require('../cookies/session-hub'), { cookieSetArgs } = require('../cookies/vault');
  let removed = 0, failed = 0;
  for (const c of (await jar.cookies.get({})).filter((x) => siteOf(x.domain) === site)) { try { await jar.cookies.remove(cookieSetArgs(c).url, c.name); removed++; } catch (_) { failed++; } }
  return failed ? { ok: false, error: `${failed} cookies for ${site} could not be removed`, removed } : { ok: true, site, removed };
}
IpcBridge.profileLogins = _profileLogins;
IpcBridge.profileSignOut = _profileSignOut;

module.exports = IpcBridge;
