# Clear Glass: per-site settings for every feature, ClearDriver / Agent Mesh / Guardian settings, a Processes screen (2026-10-23)

origin: >-
  James, 2026-10-23: "I need site specific settings for the autofill, macros, workflows, passwords/accounts, snowflake, resume state.
  Cleardriver, agentmesh and guardian setting. Also need a processes screen for background tabs and activity." · "Then I want to start working
  on a plugin for something huge." The features are his; the census, the one-store design and the phase cut are the coder's.

status: BUILT 2026-10-23 — SP1–SP6 in 0.60.215–0.60.220 (each phase's status below). Mapped the same day; spec clear-glass/spec/site-profile.spec.

## Ground truth (census 2026-10-23, in the spec's `census:`)
- One per-origin store exists (src/site-settings/store.js); per site today: zoom, content filtering, permissions, the password never-list,
  netPolicy routes, Guardian listeners. Autofill, rewind, ClearDriver and the mesh have none; macros and workflows match URL globs.
- No Processes screen; the data is at GET /api/metrics and bgtab:list only.

## Readings (the coder's; to confirm where marked)
- "resume state" — a revisit restores where he was on that site (scroll, and forms if he says), from rewind's snapshot. To confirm: whether he
  also means restoring all tabs at start-up (no session restore exists today; SP2 could add it).
- "Cleardriver, agentmesh and guardian setting" — global settings sections for each (none exist for the driver and Guardian), and the
  per-site keys default to them.
- "snowflake" per site — the site's network route (direct / through Snowflake / blocked), which netPolicy already decides per origin.

decisions:
  SP_D1_one_store_one_resolver:
    chosen: "every per-site value is a key of the site-settings store, read through siteProfile(url); the network route stays a netPolicy origin rule"
    by_the_axioms: "§10.3 one truth layer; §8.6 reuse (the store and the policy exist and are per origin)"
  SP_D2_defaults_are_todays_behaviour:
    chosen: "every new key's default is today's behaviour (the driver's 30 s / 10 s, workflows on, offer ask …)"
    by_the_axioms: "REVERSIBILITY; USER_AUTONOMY (nothing changes until he changes it)"
  SP_D3_person_ends_processes:
    chosen: "ending a process or closing a background tab from the Processes screen is a person's action; agents list only"
    by_the_axioms: "USER_AUTONOMY; REVERSIBILITY (an ended renderer loses its page state)"

phases:

  SP1_one_resolver_for_every_feature:
    layer: foundation
    status: BUILT 0.60.215 — keys.js, profile.js, bridge site-profile:* and /cli/site-profile, cg.siteProfile; test-site-profile 3/3
    depends_on: [SP_D1_one_store_one_resolver, SP_D2_defaults_are_todays_behaviour]
    files: [clear-glass/src/site-settings/keys.js, clear-glass/src/site-settings/profile.js, clear-glass/src/site-settings/store.js, clear-glass/src/net/policy.js, clear-glass/src/ipc/bridge.js, clear-glass/src/preload/index.js]
    spec: clear-glass/spec/site-profile.spec
    blocks: [MOD-SP-KEYS, MOD-SP-RESOLVER]
    does: >-
      The key table and the resolver: siteProfile(url), setSite, clearSite, the network route as a netPolicy origin rule; IPC site-profile:*,
      /cli/site-profile, the preload names.
    proof: set / resolve / clear round trip; a network route written as one origin rule and decided by the policy

  SP2_each_feature_reads_its_site_value:
    layer: integration
    status: BUILT 0.60.216 — readers.js and the eight decision points, resume.js; test-site-readers 7/7 (drift in the spec's addendum)
    depends_on: [SP1_one_resolver_for_every_feature]
    # files as built (0.60.216): the decision points were found in matcher.js (not autofill/store.js), copilot/bridge.js (not agent-mesh.js),
    # main's page.visited (not automation-engine.js) and bridge.runMacroAsPerson (not lib/…/macro.js, which would cross into lib/); Guardian's
    # listeners and capture in options/store.js and downloads/chat-ledger.js. The first list is kept here: autofill/store.js, macro.js,
    # automation-engine.js, agent-mesh.js.
    files: [clear-glass/src/site-settings/readers.js, clear-glass/src/autofill/matcher.js, clear-glass/src/passwords/service.js, clear-glass/src/main/passwords-wiring.js, clear-glass/src/rewind/engine.js, clear-glass/src/rewind/resume.js, clear-glass/src/driver/index.js, clear-glass/src/ipc/agent-routes.js, clear-glass/src/ipc/bridge.js, clear-glass/src/copilot/bridge.js, clear-glass/src/options/store.js, clear-glass/src/downloads/chat-ledger.js, clear-glass/src/main/index.js]
    spec: clear-glass/spec/site-profile.spec
    blocks: [MOD-SP-READERS]
    does: >-
      Autofill, macros on load, workflows, password offer and account, resume on revisit, ClearDriver's permission and timeouts, the site's
      Co-pilot agent and Guardian's listening each read their site value at their decision point; unset sites behave as before.
    proof: each feature's acceptance line; the existing suites for those features unchanged

  SP3_the_site_settings_screen:
    layer: ui
    status: BUILT 0.60.217 — site-profile-groups.js/.css, the toolbar popup, Settings › Sites' Features; test-site-settings-ui 3/3 in Clear Glass
    depends_on: [SP2_each_feature_reads_its_site_value]
    files: [clear-glass/renderer/site-profile-groups.js, clear-glass/renderer/site-profile-groups.css, clear-glass/renderer/settings/sections/sites.js, clear-glass/renderer/settings.html, clear-glass/renderer/browser.js, clear-glass/renderer/browser.html]
    spec: clear-glass/spec/site-profile.spec
    blocks: [MOD-SP-UI]
    does: >-
      Settings › Sites and the toolbar's Site Settings popup show a site's profile by feature, controls from the key table, each value "this
      site" or "default" with a reset.
    proof: in Clear Glass, a site's value set and reset

  SP4_cleardriver_mesh_guardian_settings:
    layer: backend
    status: BUILT 0.60.218 — options driver/mesh/guardian, the mesh's drain reads them, Settings › ClearDriver, Guardian, the mesh's "When a task fails"; test-global-settings 5/5
    depends_on: [SP1_one_resolver_for_every_feature]
    # files as built: driver/index.js needed no change (it reads the globals through the site resolver since 0.60.216); mesh.js gained the pane
    files: [clear-glass/src/options/store.js, clear-glass/src/mesh/agent-mesh.js, clear-glass/renderer/settings/sections/guardian.js, clear-glass/renderer/settings/sections/guardian.css, clear-glass/renderer/settings/sections/driver.js, clear-glass/renderer/settings/sections/driver.css, clear-glass/renderer/settings/sections/mesh.js, clear-glass/renderer/settings.html]
    spec: clear-glass/spec/site-profile.spec
    blocks: [MOD-SP-GLOBAL]
    does: >-
      Options driver.*, mesh.*, guardian.* with today's constants as defaults, read by their modules; Settings sections for ClearDriver and
      Guardian, the mesh part's new controls.
    proof: a changed timeout is used; with defaults, the driver and mesh suites unchanged

  SP5_processes_and_activity:
    layer: backend
    status: BUILT 0.60.219 — src/processes (list, end, the activity ring fed from the bus), IPC, /cli/processes and /cli/activity, commands site / processes / activity; test-processes 4/4
    depends_on: [SP_D3_person_ends_processes]
    # files as built: process-metrics.js is read, not changed (the same getAppMetrics); handler-registry.js and route-commands.js added
    files: [clear-glass/src/processes/index.js, clear-glass/src/main/index.js, clear-glass/src/ipc/bridge.js, clear-glass/src/ipc/handler-registry.js, clear-glass/src/preload/index.js, clear-glass/src/site-settings/profile.js, idearium/cli/route-commands.js]
    spec: clear-glass/spec/site-profile.spec
    blocks: [MOD-SP-PROCESSES]
    does: >-
      list() joins app.getAppMetrics to every webContents and background tab; an activity ring fed by navigation, background tabs, the driver,
      macros, workflows, downloads and errors; end() for a person; IPC processes:list/end, activity:recent; /cli/processes.
    proof: a background tab listed with its memory; an agent's end refused; a person's close logged

  SP6_the_processes_screen:
    layer: ui
    status: BUILT 0.60.220 — renderer/processes.html/.js/.css, Shift+Esc, ☰ and Tools rows; test-processes-ui 4/4 in Clear Glass
    depends_on: [SP5_processes_and_activity]
    files: [clear-glass/renderer/processes.html, clear-glass/renderer/processes.js, clear-glass/renderer/processes.css, clear-glass/renderer/shell/menus.js, clear-glass/renderer/shell/icons.js, clear-glass/renderer/browser.js, clear-glass/src/main/index.js, clear-glass/src/shortcuts/registry.js, clear-glass/src/ipc/bridge.js, clear-glass/src/preload/index.js]
    spec: clear-glass/spec/site-profile.spec
    blocks: [MOD-SP-PROCESSES-UI]
    does: >-
      The Processes window (☰ and Shift+Esc): processes and their tabs with memory and CPU every 2 s, Close / End confirmed, the activity feed.
    proof: in Clear Glass, rows render, a background tab closes from its row, the feed shows it

  SP7_download_rules_per_type_and_per_site:
    layer: integration
    status: OPEN
    depends_on: [SP2_each_feature_reads_its_site_value]
    files: [clear-glass/src/site-settings/keys.js, clear-glass/src/site-settings/readers.js, clear-glass/src/options/store.js, clear-glass/src/downloads/adapter.js, clear-glass/src/downloads/store.js, clear-glass/src/main/index.js]
    spec: clear-glass/spec/site-profile.spec
    origin: >-
      James, 2026-11-30, on agent replies missing from Clear Glass's Library and downloads since 2026-11-01: "it needs to download through the
      download listener also, dude. The download manager is a store as well" · "Unless you have the downloads location set to Guardian, that's
      fine, because then that's not creating a dependency." · "Like when you download a file and choose where. And make the file type that
      directory, not all downloads. Per site downloads, or per file extension." Earlier the same day: "each system holds its own data".
    does: >-
      Where a download is saved is chosen per file type and per site, like a browser's "choose where to save": the file type's folder is a download
      listener (options' downloadListeners of 2026-08-28, which nothing applied until now) with a folder target ({ filenamePattern: "*.response",
      linkTarget: { type: "folder", path } }: a setting, not a dependency between the systems), and downloadsAsk says whether to ask; each site's profile holds its own folder and ask (site keys downloads.folder, downloads.ask, read by
      readers.downloadPolicy). The download listener (adapter.js will-download) takes, in order: the first matching download listener's folder, the site's folder,
      downloadDirectory, Electron's default; ask shows the save dialog. The downloads list keeps one entry per job (a reply sent again is
      updated, not added again: the repeats he saw).
    proof: "a .response download lands in its type's folder, a download from a site with a folder lands there, ask shows the dialog, an entry posted twice with one jobId is one row; site settings show the two keys"
