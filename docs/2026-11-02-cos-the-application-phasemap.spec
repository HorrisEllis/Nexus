# docs/2026-11-02-cos-the-application-phasemap.spec — COS as the application: the cockpit is the window; it starts with Windows; Clear Glass
# to the tray; remote reach. The asks are James's; the readings, the cuts and the order are the coder's, decided by his axioms (cited).

origin: >-
  James, 2026-11-02, after COS 0.2.0 shipped with its old window (project cards, versions): "no i mean cos ui as the app. like a full
  orchastration application. since it's like vmware. not the old one. but maybe add the old one as an manual update feature. clearglass needs a
  setting for automatically minimizing to tray after a period of time. cos starts up with windows, minimizes to tray unless disabled. admin
  access and a service if applicable. also what about remote connections via ssh or ddns with a upnp, or can we invent our own upnp."

readings_to_confirm:
  - "\"cos ui as the app\": the exe's window IS COS's cockpit (cos/ui, the orchestration UI — systems, ledger, proposals, resources, the
     console as it grows, OC_D4), not the old project-cards page. The old page becomes one panel of it: Versions & manual update."
  - "\"a service if applicable\": read with the axioms below — what can be a Windows service is what has no window."

decisions:
  CA_D0_the_cockpit_is_the_window:
    status: "DECIDED 2026-11-02 (his)"
    chosen: >-
      The exe opens on COS's cockpit (cos/ui, served by COS's manager on :7797). While Nexus is starting, a small starting page says what it
      is waiting for; when the cockpit answers, the window is the cockpit. The old window (cos/app/desktop/ui) stays (§0.3) as the panel
      "Versions & manual update": link a folder, import a release zip, switch, roll back. The tray and Quit are unchanged.
    by_the_axioms: "§5.12 (the UI is a projection: the cockpit is the one UI of COS's state), §10.3 (one UI, not two competing ones), §0.3 (the old kept, as a panel)"
  CA_D1_with_windows_elevated_no_service:
    status: "DECIDED 2026-11-02 by his axioms (his ask; the mechanism the axioms')"
    chosen: >-
      COS starts with Windows by a scheduled task at logon (Task Scheduler, run with highest privileges): one admin approval when it is set up,
      no prompt at each start, admin rights for what needs them (the network switch and throttle, CP6e; process priority above normal). It
      starts minimized to the tray unless he unticks it. NOT a Windows service: a service runs in session 0 with no desktop, and Nexus's
      systems include windows (Clear Glass, COS's own) that cannot run there; a service is applicable only to a part with no window, and none
      needs it now (COS's manager is started by the app). Set and removed from COS's settings; the Run-key login item is the fallback when
      he declines admin (no elevation, said).
    by_the_axioms: "§0.0 (a service cannot show a window: said, not attempted), §4.3 (least privilege: elevated once, by him), §0.5 (no service until something needs one), USER_AUTONOMY (each one a setting he can turn off)"
  CA_D2_remote_reach:
    status: "DECIDED 2026-11-02 (his): both, gated behind settings"
    his_choice: >-
      James, 2026-11-02, asked outbound-only (recommended) or inbound (UPnP/PCP + DDNS + SSH): "both but extensive settings for all of this. Get
      this done as soon as possible to push." · "Gate behind settings to open. Make a full detailed settings for network." Both are built; every
      engine is OFF until he opens it in Network settings; nothing reaches outside without his switch (§4.3 still: keys only for SSH, TLS and
      the app password for anything inbound).
    was: "PROPOSED 2026-11-02 — his to choose: it opens his machine to the internet (a cost to know before it is paid)"
    found: >-
      COS already has it, unwired: cos/services/anonymous (its own kernel, nexus.js) with engines upnp (UPnP IGD port mapping), tunnel (direct
      → UPnP → PCP/NAT-PMP → Cloudflare Tunnel → ngrok, first that works), ddns (Cloudflare, DuckDNS), autodns, ssh (the OS's own OpenSSH,
      wrapped, never reimplemented) and sshkeys, with pages. Not supervised by COS's manager and not on its menu.
    options: >-
      (a) Outbound only (recommended by the coder): nothing on his router is opened. His devices reach Nexus through an outbound tunnel —
      WireGuard between his own devices, or Cloudflare Tunnel — authenticated end to end. "Our own UPnP" in the sense that works: COS's
      rendezvous — each of his devices keeps an outbound connection, and a tiny rendezvous (on a free host, or his phone) introduces them for a
      direct, hole-punched, encrypted link. No inbound port, no router support needed.
      (b) Inbound with UPnP/PCP + DDNS: the router forwards a port to the machine, a DDNS name points at it, SSH (keys only) and Nexus behind
      TLS and its app passwords. Simplest, but every open port is internet-facing attack surface.
      UPnP itself cannot be reinvented: it is the router's protocol, and the router decides; only the outbound designs need no router at all.
    by_the_axioms: "§4.3 (military-grade security: no open inbound port by default), §5.11 (every boundary a handshake: identity first), §8.6 (the anonymous service's engines reused, not rebuilt), §0.5"
  # moved here 2026-11-06 from where it was written (outside decisions:, so the DAG could not resolve it); content unchanged
  CA_D1b_the_supervisor_as_a_service:
    status: "DECIDED 2026-11-04 (his: \"run in service with admin privilages for more control and power\"); the split the axioms' (§0.0)"
    chosen: >-
      Nexus's headless part runs as the Windows service NexusCOS through NSSM (his named tool; a Node process cannot answer the service control
      manager by itself): LocalSystem, automatic at boot, restarted by NSSM if it dies, logs rotated. In it, COS's manager starts every system
      except the ones with a window (an Electron process, Clear Glass): those are said as "starts in your session" and the COS window starts them
      at logon. A tray switch turns the service off (removed, the app starts Nexus again as before). Needs nssm.exe (cos/bin/nssm.exe, NSSM_EXE, or
      PATH): without it, said with where to put it; nothing installed silently. CA_D1 is kept (§0.3): its logon task is still how the windows start.
    by_the_axioms: "USER_AUTONOMY (his call), §0.0 (session 0 has no desktop: said, designed around), §4.3 (admin by one approval, his), §5.9 (one system down — the service — breaks no window), §8.6 (NSSM and COS's supervisor reused)"

phases:
  CA1_clear_glass_to_the_tray:
    status: "DONE 0.60.366 — test-cg-idle-tray 3/3; the tray icon and the idle time on Windows unverified until his run"
    depends_on: []
    spec: clear-glass/spec/tray.spec
    blocks: [MOD-CGT-IDLE-TRAY]
    files: [clear-glass/src/main/idle-tray.js, clear-glass/src/main/index.js, clear-glass/src/options/store.js, clear-glass/renderer/settings/sections/general.js, clear-glass/assets/tray.png, tests/modules/test-cg-idle-tray.test.js]
    does: "a Clear Glass setting: minimize to the tray after N minutes with no input (off by default; 5, 15, 30, 60), restored from the tray; a page playing media or a macro running keeps it up"
    proof: "with a short period, the window goes to the tray after no input and comes back from the tray; a running macro keeps it up"
  CA3_network_settings:
    status: "DONE 0.60.379 — test-cos-network 5/5 (the page through the real cockpit in Clear Glass). The engines themselves (tunnel, rendezvous, mapping, DDNS, SSH) start behind the gate; wiring each to its settings is CA2"
    depends_on: [CA_D2_remote_reach]
    spec: cos/spec/network.spec
    blocks: [MOD-NET-SETTINGS, MOD-NET-ROUTES, MOD-NET-PAGE, MOD-NET-GATE]
    files: [cos/manager/network-settings.js, cos/manager/server.js, cos/manager/contract.json, cos/ui/network/index.html, cos/ui/network/page.js, cos/ui/network/page.css, cos/services/anonymous/nexus.js, idearium/cli/route-commands.js, tests/modules/test-cos-network.test.js]
    requires: [node 20+, COS's manager running for the page and rows]
    prerequisites: [CA_D2_remote_reach decided (his: both, gated)]
    does: >-
      James, 2026-11-02: "Gate behind settings to open. Make a full detailed settings for network." One NetworkSettings store owned by COS
      (every engine off by default): outbound — tunnel (provider, token, which systems), rendezvous (devices, keys); inbound — UPnP/PCP/NAT-PMP
      (ports, lease, which systems), DDNS (provider, domain, token, interval), SSH (port, keys only, allowed keys), TLS; and the per-compartment
      switch and throttle (CP6e). GET/PATCH /api/cos/network, rows `cos network`, the cockpit's Network page; each engine refuses to start
      unless its switch is on, said; every change in Versionium (secrets redacted).
    proof: "with every switch off nothing listens or connects outside; turning one on starts only that engine; the page shows and edits all of it"
  CA2_remote_reach:
    status: "OPEN — waits on his choice in CA_D2"
    depends_on: [CA_D2_remote_reach]
    spec: "to be written once he chooses (CA_D2)"
    blocks: []
    files: [cos/services/anonymous, cos/manager, cos/ui]
    does: "the chosen reach, supervised by COS's manager as a compartment, on the cockpit's menu: on/off, who can connect, every connection on the ledger"
    proof: "from another network, his device reaches Nexus only after the handshake; with reach off nothing answers from outside"

# ── ADDENDUM 2026-11-04 — his decision: a Windows service, with admin rights; supersedes CA_D1's "no service" for the part that has no window ──
# James, 2026-11-04, uploading NSSM.zip (his NSM v2 and the NSSM install notes, written for the old bridge on :3747): "build that for clearglass
# then make sure cos.exe is completely borderless. also run on startup with an option to disable. run in service with admin privilages for more
# control and power.  maybe move the system to the cos folder."
# Grounded (the coder, 2026-11-04, against main 0.60.388):
#   - Already in COS 0.4.0 (cos-v0.4.0, CE7, MG37): borderless by default (Windows' own min/max/close over the top right; "With Windows' frame"
#     the way back), start with Windows (default on, a tray switch), admin rights at startup (one approval, a tray switch).
#   - His NSM v2 is COS's supervisor already, rule for rule (backoff 1 s→30 s, a circuit after 6 crashes in 5 min, phases gated on health, a
#     ledger): reused, not rebuilt. What it has that COS has not: running as a real Windows service (before logon, through logoff, LocalSystem),
#     and restarting a process that is up but unhealthy. Its bridge/:3747 targets are gone. Kept in _archive/2026-11-04-nsm-upload (§0.3).
#   - A Windows service runs in session 0 with no desktop (§0.0): Clear Glass and the COS window cannot run there. So the service is the part with
#     no window (Nexus started headless: autopilot → COS's manager → the headless systems), and the windows stay with the logon task in his session.
decisions_addendum_2026_11_04:
phases_addendum_2026_11_04:
  CA4_the_supervisor_as_a_windows_service:
    status: "BUILT 0.60.389 (COS 0.5.0) — test-cos-service 7/7; the service on Windows unverified until his run (no Windows here)"
    depends_on: [CA_D1b_the_supervisor_as_a_service, MG37_starts_with_windows]
    files: [cos/app/service.js, cos/app/desktop-systems.js, cos/app/controller.js, cos/app/settings.js, cos/app/desktop/main.js, cos/app/version.js, cos/manager/supervisor.js, scripts/build-cos-app.js, tests/modules/test-cos-service.test.js]
    does: >-
      cos/app/service.js: find nssm.exe; the commands that install NexusCOS (node + the linked folder's lib/nexus/autopilot.js, COS_SERVICE=1, its
      folder, logs rotated at 10 MB, restart after 2 s, SERVICE_AUTO_START, LocalSystem) and remove it; run them with one admin approval; read its
      status. Setting runAsService (a tray switch). COS's supervisor under COS_SERVICE=1 leaves a windowed process unstarted and says why. The COS
      window, when the service holds Nexus, starts the windowed systems itself in his session.
    proof: "test-cos-service: the install and remove commands exactly; nssm found or said missing; status read; the supervisor leaves Clear Glass to
      the session under COS_SERVICE=1 and starts it otherwise. On Windows: unverified until his run (said)."
    expanded_2026_11_30_the_session_hook_in_emerge: >-
      James, 2026-11-30: "yes clearglass struggles to restart or start sometimes. maybe it can be the first consumer of emerge.exe for replacing
      node" · asked whether he meant Clear Glass's starter or all of Clear Glass: "no i mean the way it hooks into the superviser". Found, read in
      the source: the service (session 0) leaves Clear Glass in state "desktop" (supervisor.js isWindowed: no pid of COS's, never restarted), and
      the one thing that starts it is cos/app/desktop-systems.js inside the COS window (Electron), once, at its startAll. So Clear Glass starts only
      while the COS window runs, and nothing in his session restarts it when it dies or hangs (seen 2026-11-30: state desktop, inYourSession false).
      To build: the session hook as an Emerge program, emerge.exe's first consumer in place of Node: native --target windows (KERNEL32 only:
      CreateProcessW, WaitForSingleObject, GetExitCodeProcess, TerminateProcess), started by the logon task in his session. It reads the windowed
      systems' declarations (the compartment.json runtime.process that desktop-systems.js reads), starts each, holds its process handle, restarts
      it on exit with the supervisor's backoff (1/3/8 s, at most 10 an hour, then says it gave up), and takes COS's asks as node files
      (persistence law 2026-11-14): the service writes <name>.ask (start | stop | restart) in the hook's folder, the hook acts and writes
      <name>.state (pid, since, restarts, last exit), which the supervisor reads for the "desktop" row in place of guessing. No socket, no Node,
      no Electron in the hook; the COS window stops being needed for Clear Glass to run.
    expanded_2026_11_30_status: "MAPPED 2026-11-30. Not built."

# ── ADDENDUM 2026-11-04 (b) — his: COS installs Nexus from GitHub itself ─────────────────────────────────────────────────────────────
# James, 2026-11-04, with COS 0.5.0 open on "no Nexus folder is linked yet": "okay. what is this ? where is the cos ui ? also, have it pull from the
# git. it should be installing the cos ui. this is redundant garbage." · "i know i downloaded it. this is what i get."
phases_addendum_2026_11_04_b:
  CA5_cos_installs_nexus_from_github:
    status: "BUILT 0.60.390 (COS 0.6.0) — test-cos-install 6/6; on Windows unverified until his run"
    depends_on: [MG35_the_exe_starts_nexus, MG36_the_cockpit_is_the_window]
    files: [cos/app/install.js, cos/app/controller.js, cos/app/window.js, cos/app/settings.js, cos/app/desktop/main.js, cos/app/desktop/starting.html, cos/app/desktop/starting-preload.js, cos/app/version.js, scripts/build-cos-app.js, tests/modules/test-cos-install.test.js]
    does: >-
      Nothing linked on first launch: COS installs Nexus into <COS root>/nexus — git clone (partial) when git is on the machine, else the latest
      release's nexus-<version>.zip — then npm install, links it, sets it to start with COS and starts it, so the window becomes the cockpit.
      Each step on the starting page; a failure stops with its reason and an Install Nexus button; nothing half-done is linked. autoInstall
      (default on) is his switch; linking his own folder still works (Versions & manual update).
    proof: "test-cos-install: the clone and npm commands exactly, a clone pulled, the release-zip path, a failure stopping with its reason, the
      controller linking and starting, the starting page's states"
  CA6_install_asks_where_and_npm_in_program_files:
    status: "BUILT 0.60.391 (COS 0.7.0) — test-cos-install IN-07..IN-09; on Windows unverified until his run"
    origin: >-
      James, 2026-11-05, with COS 0.6.0 open on "installing Nexus's dependencies (npm install …) failed (exit 1): 'C:\\Program' is not
      recognized as an internal or external command, operable program or batch file.": "needs to ask for install location also. i was also
      thinking each compartment can have a different location inside of cos."
    depends_on: [CA5_cos_installs_nexus_from_github]
    files: [cos/app/install.js, cos/app/controller.js, cos/app/settings.js, cos/app/desktop/main.js, cos/app/version.js, tests/modules/test-cos-install.test.js]
    does: >-
      (1) The root cause of his screen: npm on Windows is npm.cmd under C:\\Program Files\\nodejs; a .cmd needs cmd.exe, and spawn with
      shell:true joined the path unquoted, so cmd split it at the space. Now a .cmd runs as cmd.exe /d /s /c ""<path>" args" with verbatim
      arguments (install.js spawnSpec), every part with a space quoted. (2) Every install asks where (a folder dialog, the last place chosen or
      <COS root> preselected); Nexus goes into <chosen>/nexus unless the chosen folder is already named nexus or is empty. Cancelling installs
      nothing and says so. The place is kept in the setting installDir.
    proof: "IN-07 a .cmd under Program Files is quoted for cmd.exe; IN-08 the folder rule (nexus/empty/else <chosen>/nexus); IN-09 installDir
      kept, cancel installs nothing"
  CA7_each_compartment_its_own_location:
    status: OPEN   # reading settled 2026-11-13 (his): (c)
    status_previous: "OPEN — his reading to settle first (do not guess)"
    decided: '2026-11-13, his: asked "what does each system get a location for", with "Whole system: default + movable" as the second option: "second one, can be moved anbd changed in each systems individual settings." Reading (c): each system, code and data, lives in a folder inside COS by default; it can be moved and changed from that system own settings.' 
    origin: "James, 2026-11-05: \"i was also thinking each compartment can have a different location inside of cos.\""
    depends_on: [CA6_install_asks_where_and_npm_in_program_files]
    files: []
    readings_to_confirm:
      - "(a) each compartment (system) can live in a folder of his choosing, anywhere on disk (another drive too); COS keeps where each one is and starts it from there"
      - "(b) each compartment has its own folder inside COS's root (<COS root>/<system>), and COS lets him move it"
      - "(c) both: a default folder inside COS, movable per compartment"

    expanded_2026_11_13: >-
      Read from the code: every system today lives inside the Nexus folder, which lives inside COS (COS root/projects/nexus/versions/<v>, its
      data in projects/nexus/data, COSA1): the default is already inside COS. What stops a system from being MOVED is measured, not guessed:
      its code reaches into other systems by relative path (lib/system-boundary.js counts 396 crossings, 2026-11-13) and shared code in lib/
      (SW7), and its data is found through the root data/ in 50 files (SW4). A system moved before those are gone stops working. So: each
      system's settings show its location and its size now; Move is offered for a system whose crossings in and out are zero and whose data
      resolves through its own folder, and for every other one it says what still holds it there (the counts, by name). As SW4, SW6 and SW7
      land, more systems can move, with no change here.
    slices:
      a: "each system's location, size and whether it can move (and why not): GET /api/cos/systems/:name/location; `location <system>` in COS's console; its own settings page shows it"
      b: "the move: copied, checked, the supervisor's declaration pointed at the new folder, started from there; the old folder kept as a note of where it went (§0.3); refused while it cannot move, with why"
      c: "the wizard's storage step (CA8) shows the same for every system"
    depends_on_for_b: [SW4_own_data_by_default, SW6_the_drawbridge_the_only_way_in, SW7_lib_goes_home]
  CA8_first_time_setup:
    status: OPEN
    depends_on: [CA5_cos_installs_nexus_from_github, CA6_install_asks_where_and_npm_in_program_files, CA7_each_compartment_its_own_location]
    james: '"can you finish cos ui? should be a first time setup wizard, storage location of each system/nexus, etc" (2026-11-13)'
    files: [cos/app/desktop/main.js, cos/app/desktop/ui/app.js, cos/app/desktop/ui/index.html, cos/app/desktop/ui/style.css, cos/app/settings.js, cos/manager/server.js, cos/manager/cli.js, cos/manager/contract.json, cos/ui/settings]
    does: >-
      The first time COS opens, a setup in steps, in COS's own window (it must run before Nexus exists, so it is the exe's, not the cockpit's),
      each step skippable and every answer changeable later in Settings: (1) Nexus: install from GitHub, link a folder he has, or import a
      zip, and where (CA5, CA6: today a bare folder dialog); (2) where things live: COS's root, Nexus's data folder, and each system's
      location (CA7 slice a), with sizes and free space; (3) start: with Windows, in the tray, as a Windows service (SC7, CA4); (4) agents:
      Ollama found or not, its models, which one builds first (EMB2), Clear Glass's sign-ins named as his to do; (5) resources: the heavy-work
      line and the memory floors (CP6a); (6) review, then apply, each act said. Kept: what was chosen and when (cos/app/settings.js); a
      setup already done is not shown again unless asked (Settings › Run setup again).
    order: "backend (the answers kept, each step's apply) → route → command → UI, step by step; step 2 waits on CA7 slice a"
    proof: "on a fresh COS root: the setup shows; each step's answer applied and read back; skipped steps keep the defaults; a second start does not show it; Settings re-opens it; in the COS window"
# ── ADDENDUM 2026-11-13 (0.60.525) — CA7 slice a built; the move and CA8 pinned (his) ──
# James, 2026-11-13: "okay, just make it so nexus can be anywhere." then "put a pin in the can be moved anywhere. need the pipeline building all of
# my requests." Built: cos/sovereign/location.eg, GET /api/cos/locations, GET /api/cos/systems/:name/location, `location [system]`. Pinned: CA7 b
# (the move; his last reading: Nexus as a whole anywhere, not each system) and CA8 (the first-time setup), until he picks them up.
# ── ADDENDUM 2026-11-13 (0.60.528, COS 0.9.0; numbered 0.60.516 on its branch, and its phase CA8, renamed CA9 at the merge 2026-11-14: main had a different CA8, the first-time setup) — his: the service host built from scratch, no nssm.exe ─────────────────────────────────────
# James, 2026-11-13, told the service switch needs nssm.exe, which is not on his machine and not in his NSSM.zip (that is his NSM v2): "need to build it from scratch."
# Earlier the same day, pointing at NSSM.zip: "might need to add or integrate into the superviser. also look at emerge the latest commit, can be used for cos more"
# Found on his machine: COS 0.8.0's switch answers "nssm.exe was not found"; no nssm.exe in NSSM_EXE, beside COS or on PATH. Emerge's native
# binary (0.60.512, process control) is a Linux ELF: it cannot answer Windows' service control manager today, so the host cannot be Emerge yet.
decisions_addendum_2026_11_13:
  CA_D9_the_host_is_csharp_built_by_windows_own_compiler:
    chosen: >-
      Decided by his axioms (the coder applies them): the host is one C# file built by csc.exe, the compiler every Windows 10/11 carries with
      .NET Framework 4.x. Options weighed: (a) nssm.exe downloaded or bundled (not "from scratch", a third party's binary); (b) Emerge (no
      Windows target: a whole compiler back end first); (c) a boot task as SYSTEM in Task Scheduler (no new program, but not a service: not in
      services.msc, no stop/start contract); (d) C# with the in-box compiler (a real service, nothing to download, builds on his machine and on
      the CI's Windows runner, runs with nothing installed). (d).
    by_the_axioms: "§17.13 (non-Emerge code named by the project: his 'build it from scratch'), §17.4 (reproducible from an empty machine: the compiler is Windows' own), §0.5 (one file, 19 KB), §5.14 (service.js keeps the NSSM way behind the same contract: either satisfies it), §0.3 (NSSM's path kept)"
    to_move_later: "when Emerge has a Windows target, the host's loop (start, wait, restart, health) is Emerge's proc_* primitives; the SCM handshake stays native"
phases_addendum_2026_11_13:
  CA9_cos_own_service_host:
    status: "BUILT 0.60.528 (COS 0.9.0; 0.60.516 on its branch) — test-cos-service 11/11 on his machine (SV-08..SV-11; SV-11 runs the built exe). The service itself installed on Windows: unverified until his switch (it needs his admin approval)"
    origin: "James, 2026-11-13, told the service switch needs nssm.exe, which is not on his machine and not in his NSSM.zip (that is his NSM v2): \"need to build it from scratch.\""
    depends_on: [CA4_the_supervisor_as_a_windows_service]
    spec: cos/spec/cos-console.spec
    files: [cos/app/service-host/cos-svc.cs, cos/app/service-host/build.cmd, cos/app/bin/cos-svc.exe, cos/app/bin/cos-svc.exe.sha256, cos/app/service.js, cos/app/window.js, cos/app/desktop/main.js, cos/app/version.js, scripts/build-cos-app.js, tests/modules/test-cos-service.test.js]
    requires: ["Windows 10/11 with .NET Framework 4.x (in-box)", "one admin approval to install or remove the service"]
    expanded_2026_11_14: >-
      James, 2026-11-14, after his COS app (older than 0.9.0) said "nssm.exe was not found": "need to create nssm.exe" · sharing his NSM v2
      (NSSM.7z): "use this and create a exe and build it into cos" · asked A/B/C: "a. im not attached to it. do what ever. write it in emerge if
      possible." Decided by the axioms (§8.6 reuse before build, §17.13 Emerge first, §1.2 said): no second exe. cos-svc.exe already is the nssm.exe
      replacement and answers Windows' Service Control Manager, which Node (and so an nsm.exe from NSM v2) cannot; Emerge cannot build a Windows exe
      yet (native_windows, E2). His NSM v2 is kept whole in _archive/2026-11-14-nsm-v2-upload/. Its remaining inventions go to COS's supervisor, in
      Emerge, as their own slice once E2 lands: start order by dependency (after:), a JSONL metrics stream per service, profiles, secrets masked
      in logs, drain in reverse dependency order. What he needs now: COS 0.9.0 (release cos-v0.9.0), whose switch uses cos-svc.exe.
    does: >-
      cos-svc.exe (cos/app/service-host/cos-svc.cs): install <config> creates NexusCOS (auto start, LocalSystem) running itself with that config;
      start, stop, remove, status (in NSSM's words, so service.js reads either); run is what Windows starts; console runs the same loop in a
      terminal. The loop: node + autopilot with COS_SERVICE=1, output to service.log and service-error.log rotated at 10 MB, started again when
      it exits (2 s, doubling to 30 s, back to 2 s after a minute up) and, his NSM v2's rule, when it is up but its health URL has not answered
      three checks in a row (after a two-minute grace). Stop ends the whole process tree. service.js: findHost, hostConfig (the one JSON file,
      written to <folder>/data/cos-service/service.json), hostInstallCommands, hostRemoveCommands; apply uses the host first and nssm.exe only
      when the host is missing. The exe ships inside COS (scripts/build-cos-app.js FILES). The switch's words no longer ask for nssm.exe.
    proof: "SV-08 the config and the commands exactly; SV-09 apply prefers the host, writes its config, removes through it, falls back to nssm, says when neither; SV-10 the exe matches its SHA256 and is in the exe's file list; SV-11 (Windows) the built exe starts a process with its env and arguments, logs it, restarts it at 200, 400, 800 ms, ends it on stop, and says a missing service"
    not_built: "the first-run wizard and where Nexus installs (his, the same day): its own phase, to write"
    expanded_2026_12_03: >-
      His words, 2026-12-03: "the service should be called cos not nexus cos. its own cos, and what connects through cos." The Windows service
      is named COS (display name COS), not NexusCOS: COS is its own system, and Nexus is one of what connects through it. cos-svc.exe install
      creates COS; an existing NexusCOS is moved over (stopped, its config carried, removed) by his yes, since a restart stops what COS
      supervises. Every place that names NexusCOS (cos-svc.cs, controller.js, desktop/main.js, service.js and the rest the census finds) reads
      the name from one setting, not a literal.
    files_expanded: [cos/app/service-host/cos-svc.cs, cos/app/controller.js, cos/app/desktop/main.js, cos/app/service.js]

  CA10_cos_updates_itself:
    status: OPEN
    origin: "James, 2026-11-14, told the COS app only says a newer COS is out and he installs it by hand (cos/app/app-update.js: \"it downloads nothing and replaces nothing\"): \"so this cant use the update tool?\" · offered COS updating itself from Settings › Update: \"yes.\""
    depends_on: [CA9_cos_own_service_host]
    spec: cos/spec/cos-console.spec
    files: [cos/app/app-update.js, cos/app/controller.js, cos/app/desktop/main.js, cos/app/desktop/starting-preload.js, cos/app/version.js, cos/ui/updates/index.html, cos/ui/updates/page.js, tests/modules/test-cos-app-self-update.test.js]
    requires: ["Windows (the installer is a Windows NSIS setup)", "the release reachable: public, or his GitHub sign-in kept by git's credential helper"]
    does: >-
      COS updates itself from Settings › Update, beside Nexus. The window's door gains appCheck and appInstall (the cockpit page reaches only those).
      appInstall: the newest cos-v release's COS-<v>-setup.exe and SHA256SUMS are downloaded into COS's own folder (cos-updates/<v>/); the setup's
      SHA-256 must equal its line in SHA256SUMS, else nothing runs and the files are removed; the setup runs silently (/S), COS closes, the new
      one starts on the same Nexus folder; the last installer is kept for a roll back. A private repo: the download uses the GitHub sign-in git
      already keeps (git credential fill, no prompt), so one sign-in serves both updates; none found is said with the fix.
    by_the_axioms: "§8.6 (checkApp's release list reused; git's own credential store reused, no second login), §1.2 (a mismatch, no sign-in, not Windows: each said), REVERSIBILITY (the previous installer kept), §5.15 (the app updates itself; the cockpit page asks through the window's door only)"
    proof: "a stub release: the checksum matches → the setup is run with /S and COS asks to close; a mismatch → nothing runs, the files are gone, said; not Windows → refused, said; a private release → the token from git credential fill is sent"

  CA11_the_supervisor_in_emerge:
    status: OPEN
    origin: "James Brooks, 2026-12-04: \"can we rebuilt it in eg? so its adaptive/\" · \"Inside pulse\" · \"i want you to get the superviser rebuilt. give this to the pipeline\""
    depends_on: [CA9_cos_own_service_host, MG15_the_supervisor_in_cos]
    spec: cos/spec/cos-console.spec
    files: [cos/manager/supervisor.js, emerge/kinds/pulse.eg, emerge/kinds/process.eg, emerge/kinds/service.eg, emerge/kinds/tests/pulse.eg, emerge/kinds/tests/service.eg, cos/manager/server.js]
    does: >-
      What COS's supervisor (cos/manager/supervisor.js, 663 lines of JavaScript, MG15) does for every system, rebuilt in Emerge, one piece per
      file (§3.5, his names, §16.8): start a system as its declaration says; know it is up by its pulse or, with none, by its answer, learned
      from its own starts (pulse's reflex, built 2026-12-04, PU-01..05); restart it when it ends, the wait doubling (process kind); open the
      circuit after repeated crashes; adopt a pid already answering on its port; stop it when idle; every act a ledger entry. Read as files, so a
      changed rule changes data (AD9, AD11). supervisor.js answers to the same tests, then hands each duty over one at a time.
    proof: "test-cos-supervisor 12/12 against the Emerge supervisor; emerge/kinds/tests/pulse.eg and service.eg pass; a 3b that takes ~35 s comes up without degraded"

# ── ADDENDUM 2026-11-13 (map only, merged 2026-11-14) — CA8 expanded: his second ask for the wizard, from his own PC, with what was found there ──
# James, 2026-11-13 (a local session on his PC, after the ask CA8 quotes): "and can we that feature to the install for cos, like when downloading
# it, asks where nexus should install to. my c drive is almost full.  cos have a full first time run wizard."
# Found on his PC the same day: C: 0.6 GB free of 222 GB, D: 3,001 GB free; COS's installDir is D:\Backups\Downloads\nexus-0.60.356 (chosen in
# CA6's dialog); a second Nexus checkout sat under C:\Users\...\AppData\Local\COS\nexus (0.4 GB) that COS did not run. Expands CA8's steps 1 and 2:
#   - the place step shows each drive with its free space, warns on a nearly full one, and never preselects C: when another drive has more room;
#   - it says which folder COS actually runs, and names any other Nexus checkout it finds, so two are not mistaken for one (what happened that day:
#     the checkout on C: was updated while the one COS ran, on D:, stayed on 0.60.391).
# Reading his (CA8_R1): "when downloading it" — (a) the COS setup exe asks where Nexus goes, before COS opens; (b) COS's first launch asks, in
# the wizard (what CA8 describes); (c) both. CA8 stays pinned until he picks it up (0.60.525's addendum).

# ── ADDENDUM 2026-11-19 — a Quit for COS, backed by a command; COS's UI floats over its CLI, as Idearium's spec workshop (his; mapped, preview first) ──
# James, 2026-11-19: "trey icon isn't working. also give the cos ui a quit button, like down under the settings nothing in any ui should have
# capability the backend doesn't. cos ui needs to float on top of the cli look at idearium spec workshop."
# Found that morning: Clear Glass's tray icon did not quit it; its process (pid 14724, started 05:27) outlived "restart", so 0.60.593 was not
# loaded; taskkill without /F was refused for its child (pid 14240).
# Decided (his): every UI act has a backend command first (the order: command, route, UI). So:
#  - COS: `quit [cos|desktop|all]` in COS's console and its route, then a Quit button under Settings in COS's sidebar. Coder's reading of what
#    each quits, for him to choose: the COS window only (the service and the systems keep running) · the desktop systems too (Clear Glass) ·
#    everything (the service's own stop, his act, admin).
#  - Clear Glass: `quit` as its own CLI command (the tray's Quit made a command), so COS can quit or restart it in his session by name.
#  - COS's UI floats over its CLI: the console is the ground layer, every page a panel above it, as Idearium's spec workshop lays its UI over
#    its command surface (idearium/ui/workshop.html). A preview first, against the workshop, before any build (his "Never build without a preview").
# ── ADDENDUM 2026-12-04 — CA9 expanded: the service manager and COS's service, rebuilt in Emerge, adaptive, in layers (his) ───────────────
# James, 2026-12-04: "what about rebuilding it in emerge. It all starts upstream." · "No it's shouldn't run as a limited account. This is an
# autonomous system." · "We need to rebuild nssm in emerge and from the bottom up. I want to design this. This is the kind of thing I want to be
# able to open in architect and look at the layers. And edit the pieces using emerge." · "Yes, and then I could hook into the exe, right?" ·
# "We should build that into cie-eg including the field. Crf-cie-eg" · "can we do that? then the service manager, then the service."
# Supersedes CA_D9's "the host is C#" once slice c runs on his machine (CA_D9 kept, §0.3): its reason, no Windows target, is gone.
expanded_2026_12_04_CA9:
  decisions:
    CA_D10_localsystem_stays: '"No it''s shouldn''t run as a limited account. This is an autonomous system." (his, 2026-12-04). Every hook into it is a CIE-EG road the gate checks (crf-cie-eg.spec s6), since a caller reaches LocalSystem.'
    CA_D11_one_file_of_boxes: >-
      The service is one .eg file of boxes (emerge.adaptive A_D5), each a layer with its kind, id and uuid: identity (settings), handshake
      (scm), run (process), health (probe), logs (log), children (job), stop (sequence). Each box is a CIE-EG component with in and out hooks;
      hooking in is a road (his "hook into the exe"); health is a field reading (AD11), not a count of timeouts. Architect shows the boxes as
      layers by reading them as node (A_D7). His "Yes" (2026-12-04) to these layers and to the stop box only asking COS (the supervisor
      supervises, not controls).
  slices:
    a_emerge_first: "AD10, AD2, AD9, AD11, AD12 of emerge/emerge/spec/emerge.adaptive.spec (his order: Emerge, then the service manager, then the service)"
    b_the_service_manager:
      depends_on: [AD12_windows_service_handshake, AD11_adapts_by_the_field, AD10_kinds_are_bundles]
      files: [emerge/kinds/service.kind.eg, emerge/kinds/process.kind.eg, emerge/kinds/probe.kind.eg, emerge/kinds/log.kind.eg, emerge/kinds/job.kind.eg, emerge/kinds/sequence.kind.eg, emerge/kinds/kinds.eg]
      does: >-
        His NSSM rebuilt in Emerge, for anything, not only COS: the service kind and its layer kinds as bundles. Install, start, stop, remove and
        status as the service kind's hooks; the run loop, the restart spacing, the log held open and rotated, the port-alive rule and the
        ask-then-wait stop carried over from cos-svc.cs 0.60.685 (tested there), each behind its own gate; restarts spaced by the field's
        velocity reading; everything it starts in one Windows job object. His NSM v2's ideas named in CA9's 2026-11-14 expansion (start order
        by after:, a metrics stream, drain in reverse order) are the sequence kind's.
      proof: "a stand-in program run under the Emerge service manager: restarted when it dies, left alone when slow, stopped by asking, its children ended with the job; every act a ledger entry; the field reading turbulent under a restart storm"
    c_cos_service_on_it:
      depends_on: [b_the_service_manager]
      files: [cos/app/service-host/cos.service.eg, cos/app/service.js, tests/modules/test-cos-service.test.js]
      does: >-
        COS's service as one box file run by the service manager, named COS (CA9 expanded 2026-12-03). It replaces cos-svc.exe on his yes; the
        switch is his, in the Services app. cos-svc.cs stays as the fallback until it has run a week.
      proof: "COS runs under the Emerge service; a stop asks COS; Architect opens cos.service.eg and shows its seven layers"

# ── ADDENDUM 2026-12-04 (later) — his order: COS stable and optimised first; then the pipeline with Emerge; then the spec compiler ──
# James, 2026-12-04: "lets get back to that emerge and the service manager and stuff. thats what it all depends on is cos being stable and
# optimized, then the pipeline working with emerge. then we need to upgrade the spec compiler to use the new primitives, to spec emerge code
# instead. that way we can map first then each primitive be chunked like emerge does automatically." · "like i dont want things to get burried."
# It reverses 2026-11-10 ("pipeline working … then cos optimized"). Carried in CLAUDE.md, "The order, 2026-12-04". CA9 (a Emerge, b the service
# manager, c COS's service) is first; COS's optimisation phases (PR6 heartbeat not polling, PR4 deltas, CP6 load balancing) follow it.

# ── ADDENDUM 2026-12-04 (0.60.695) — CA9 b slice a BUILT: the service manager in Emerge (his "continue to ca9 b") ──────────────────────────
# The files are plain <kind>.eg since 0.60.690 (AD14: a kind's name is its file's name; no central kinds.eg). The proof ran with a stand-in in a
# console (test-emerge-service 12/12); the real Windows install is his, as administrator (data/emerge/ca9b/Prove CA9 b - double-click me.cmd).
expanded_2026_12_04_CA9_b_built_0_60_695:
  files_now: [emerge/kinds/service.eg, emerge/kinds/process.eg, emerge/kinds/probe.eg, emerge/kinds/log.eg, emerge/kinds/job.eg, emerge/kinds/sequence.eg, emerge/kinds/core/handler.eg, emerge/kinds/core/open.eg, emerge/emerge/lang/native/rt_win.eg, emerge/emerge/lang/native/codegen.eg, tests/modules/test-emerge-service.test.js]
  built: >-
    The service kind (its handler is the service: under Windows its exe is the one Windows starts) and its five layer kinds. cos-svc.cs
    0.60.685's rules carried over: restarts 2 s doubling to 30 s, reset after 60 s up; health after a grace, fails in a row, slow is not dead;
    stop asks, waits, then ends the tree; logs held and rotated; every act a JSON line. Verbs run, serve, install, remove, status. Emerge
    expanded: proc_start_io, proc_pid, remove_path and move_path on Windows.
  proven: "restarted when it dies (200, 400, 800, 800 ms), left alone when slow, stopped by asking ({\"by\":\"service\"}), its tree and its own child ended, two refusals in a row restart it: test-emerge-service 12/12"
  not_yet: >-
    The field reading under a restart storm (AD11 not built; each start carries starts_last_minute for it). A Windows job object (taskkill /T
    today). The acts file stands in for A_D11's ledger. A real install and stop by Windows: his double-click.

# ── ADDENDUM 2026-12-04 (after 0.60.695) — his correction to CA9 b: heartbeat and pulse, not a probe; a ledger, not logs; his names, not the coder's ──
# James, 2026-12-04, verbatim: "heartbeat and pulse dude... each system uses that to anounce itself. logs: ledger.eg  why logs over ledgers? also
# i hate when you name the primitives this is supposed to maintain architectural consistency from my mind."
# What the coder did wrong, said: 0.60.695 carried cos-svc.cs's health check over as a "probe" that asks the port, when his architecture since
# 2026-10-05 is that systems announce themselves ("remove the polling then. need the systems to anounce themselves", docs/2026-10-05-announce-
# pulse-repair-phasemap.spec; PR6 "cos needs to replace polling completely with the heartbeat from each system", built 0.60.504: up at the first
# beat, a missed beat is the only down, PR3's negative space). It wrote what happens to JSON lines in "logs" when CIE-EG already fixes the ledger
# (emerge/emerge/spec/crf-cie-eg.spec: "recorded on the ledger"; P2 "every refusal, mismatch, or failure becomes a typed gap entry in the ledger"), and
# the ledger kind exists (emerge/kinds/ledger.eg). There was no reason for logs over a ledger: the coder copied cos-svc.cs's file names. And it
# named the layer kinds itself (probe, log, job, sequence), which CA_D11 had written as the coder's words; his "Yes" was to the layers, not to
# names he did not give.
# CA9 b is EXPANDED, not rebuilt (built 0.60.695 stands until replaced):
#   - health: the program's heartbeat and pulse, heard, never asked for (PR6's rule: up at the first beat; a missed beat is down, by negative
#     space). The probe kind is retired when this lands. Where the beat goes is his to say (asked 2026-12-04).
#   - the record: CIE-EG's ledger (its fixed format), the ledger kind expanded to hold it (one kind, AD14: a kind's name is its file's name). The
#     log kind is retired when this lands. The program's own output: kept, as what it said; its place under the ledger is to confirm.
#   - names: every kind and primitive is named from his words in his maps; a part he has not named is asked, never named by the coder.
#     process is his ("the server.js is the process for each system. It's what cos manages", 2026-11-03). job and sequence are the coder's: asked.

# ── ADDENDUM 2026-12-04 (later) — his answer: the beat goes to the supervisor; one packet, or the CLI; systems deleted or moved without code ──
# James, 2026-12-04, verbatim: "yes the superviser. that will eventually be the orchastator. like its what manages each system. new systems
# added to cos like vmware. maybe uses a single packet of data like a stun and turn server in a way. like creates a beat and sends it to the
# superviser. that way we don't need a watcher. or it could also send it through digitally through the cli interface. like the pulse. i am
# trying to figure out what it would be maybe we have different methods. trying to keep it as optimized as possible. like i want to make
# systems can be deleted or moved without needing to be coded to account for it"
# Where it lives: the supervisor is cos/manager/supervisor.js (PR6 slice a: beats to COS, up at the first beat); the Orchestrator moving into
# it is SW_D1 (his 2026-11-13 "orchastrator needs to migrate to the superviser"). Adding systems without code is PR's origin (2026-10-05 "need
# the systems to anounce themselves. that way i can add new systems automatically").
# The coder's readings, his to confirm, not built:
#   - a beat is one datagram (UDP, one packet, no connection, nothing held open) a program sends the supervisor; it carries who it is (kind,
#     id, uuid) and where it is, so the supervisor learns a system from its first beat. Moved: its next beat says where. Deleted: its beats
#     stop, and the supervisor's negative space (PR3) says gone; no code names it either way.
#   - methods, chosen per system as a setting (his "maybe we have different methods"; his 2026-11-20 method per step or gate): the packet,
#     or the CLI interface (the pulse as today, lib/pulse.js). The packet first: it is the cheapest.
#   - native Emerge has no datagram yet (net_* are TCP only): a gap, built into Emerge (§17.13) before the beat.
#   - the Emerge service manager (CA9 b) is the supervisor's first piece in Emerge: it hears COS's beat the same way COS hears the systems'.

# ── ADDENDUM 2026-12-04 (later still) — his: the supervisor is the service manager; an operating system later; no more JS; nothing clumped ──
# James, 2026-12-04, verbatim: "also emerge.adaptive.test.js ? your not adding more js right? why? nothing is getting clumped together right?
# yes like the superviser would be the service manager right? like i want this to turn into an operating system at some point. what is it for
# right now? what is a service in relation to the manager and emerge.exe. like is the relationship?"
# Decided (his): the supervisor is the service manager (CA9 b); PR4's hearing lands there. Direction (his): an operating system at some point.
# Found against his rules, said: (1) 0.60.695 added JavaScript, tests/modules/test-emerge-service.test.js (161 lines), as did the adaptive test
# (180 lines). The reason given was that Node runs the test suite and starts the processes; it no longer holds: native Emerge starts and
# waits on processes on Windows, and the test kind (emerge/kinds/test.eg) runs a box as a test. (2) The service kind's behaviour is clumped:
# its layers are separate boxes but carry only fields; all of it (the run loop, the stop, the health, the record, install) is one 316-line
# handler. By his "the gate is the file" (2026-12-04) each layer kind is to carry its own code, the service composing them.
# Open, to fix on his word: the tests as Emerge test boxes, the JavaScript ones retired; each layer kind its own code.

# ── ADDENDUM 2026-12-04 (latest) — his names for the stop; Emerge as simple as hand-writing; CA9 b reworked by the day's laws ──────────────
# James, 2026-12-04, verbatim, on the two layers the coder had named job and sequence: "task? or ask? but sequence could be boot also so maybe
# shutdown_sequence? or unwind_sequence?" · then, to A (layer 6 folded into 7 as unwind_sequence; boot_sequence later): "yes if they are good
# ideas. i want coding in emerge to be as simple as possible. something i could do by hand if needed. continue"
# Decided: the stop is one layer, unwind_sequence (ask, wait, then end everything the process started, in reverse); boot_sequence is its
# counterpart when start order (his NSM v2 after:) is built. "task" is not used: it already means the gap files per contract.
# The rework (AXIOMS §3.5 smallest unit first, §5.17 announce never poll, §7.8 ledgers, §16.8 his names; his "as simple as possible ... by hand"):
#   - each layer kind carries its own code, used by the service through its file (use "./process.eg"): process (run, restart spacing),
#     ledger (the record), unwind_sequence (the stop); the service keeps identity and the handshake;
#   - the record is CIE-EG's ledger on disk, MOD-LEDGER-FILE (emerge/emerge/spec/crf-cie-eg.spec: u32 length || canonical entry, hash-chained),
#     built now as emerge/emerge/lang/cie/ledger_file.eg;
#   - health by polling is removed (no probe); health returns as the beat (PR4);
#   - kinds probe, log, job and sequence are archived (emerge/kinds/_archive/), not deleted (§0.3);
#   - the test is an Emerge test box; the JavaScript test is retired.

# ── ADDENDUM 2026-12-04 (0.60.700) — CA9 c built: COS's service as one box file; NexusCOS removed and replaced by his double-click ──────────
# James, 2026-12-04, asked the pulse layer or the service first: "yes the service. thats what runs the system." · "no  it needs to be COS not nexus
# cos." · "i told you rebuild. like it needs to be removed and replaced". Supersedes slice c's "cos-svc.cs stays as the fallback until it has run a
# week" (kept, §0.3): NexusCOS is removed and COS installed in its place; cos-svc.exe stays on disk only as the way back.
# Built: cos/app/service-host/cos.service.eg (service COS: process node + autopilot with env, ledger cos/data/service, unwind_sequence asking
# /api/cos/shutdown, 60 s); "Switch to COS - double-click me.cmd" and "Switch back to NexusCOS - double-click me.cmd" (his, administrator);
# env_set natively (Windows) and the process kind's env. Proof: service test 10/10 (SV-10 env reaches the program); the box file opens.
# Not built (JavaScript, his word first): cos/app/service.js and its test, the COS app's switch, still name cos-svc. Not proven: COS run by the
# new service, until his switch. Architect showing its layers (the slice's proof) is not checked.

# ── ADDENDUM 2026-12-04 (after 0.60.700) — CA9 c proven on his machine: NexusCOS removed, COS run by the Emerge service manager ────────────
# His run of "Switch to COS - double-click me.cmd", 2026-12-04 10:07: NexusCOS STOP_PENDING → STOPPED (code 0) → DeleteService SUCCESS; COS
# CreateService SUCCESS, RUNNING (pid 14952), still RUNNING after 20 s; its ledger chained from seq 0 (installed, up as a Windows service, started
# pid 20820); COS's manager up on 127.0.0.1:7799, 18 systems declared, autopilot booted cortex. Said in the same output, not caused by the switch
# as far as read: COS's post-boot vitals check (tests/verify-ncp-agents.js) reported 2 of 9 regressed (Guardian-first dispatch; the provider
# toggle), with no output captured. The .cmd's tail of COS.out showed UTF-8 as mojibake (Windows PowerShell's default encoding): display only.
# James, the same message: "im just mean that we have more access and control over it. you know boxes are meant to hook into compartments right?"
# (CA_D11: each box a CIE-EG component with in and out hooks, hooking in a road; the compartment's drawbridge is its component registry, §5.16.)

# ── ADDENDUM 2026-12-04 (later) — his ideas for the service: sigma deviation, load balancer, resource manager, the diagnostic hooked in; no
# coupling; not staying Windows (recorded, his "just ideas"; nothing built) ──────────────────────────────────────────────────────────────
# James, 2026-12-04, verbatim: "from top down? what about the sigma deviation system inside the service, same with the load balancer and resource
# manager. like i want the system to be able to get itself online, like the diagnostic system needs to be hooked in i feel like right? just
# ideas. i don;t want coupling. espcially since this isn;t going to stay windows"
# Where each already lives (found):
#   - sigma deviation: wave.eg (mid, swing, sigma, delta), mapped into PR4 slice b's pulse layer (his name) in the service.
#   - load balancer: CP6 (load balancing), in his COS order after PR6 and PR4.
#   - resource manager: the watchdog's resource sampling (CPU, memory; PR6: "it reads the OS, not a system").
#   - get itself online, the diagnostic hooked in: PR5 (repair for real: a missed beat's gap repaired, proven only by the next beat), and
#     boot_sequence (start order).
# The coder's reading, his to confirm: each is its own primitive in the service's field (one file each, §3.5), none calling another; they meet
# only in the service's ledger (each reading and act an entry) and by announcing (§5.17), so any one deleted breaks none.
# Found against "this isn't going to stay windows", said: two kinds call Windows programs directly — unwind_sequence (taskkill.exe) and service
# (sc.exe). Windows belongs only in the runtime (rt_win.eg; rt.eg for Linux); those two move behind builtins so every kind is the same on any OS.
# ── ADDENDUM 2026-12-04 — CA9 b expanded: COS's supervisor itself rebuilt in Emerge, adaptive (his) ───────────────────────────────────────
# James, 2026-12-04, after the coder fixed the spawn's health watch in cos/manager/supervisor.js (a 3b loading in ~35 s stayed degraded past
# the fixed 30 s gate): "can we rebuilt it in eg? so its adaptive/". Found: the service manager's kinds are already Emerge (emerge/kinds:
# process 114, pulse 151, service 156, unwind_sequence 61 lines; CA9 b), but they host COS itself; what manages every system (start, its
# health or its pulse, restart spacing, the circuit, adopting a running pid, idle stop, the walls) is still cos/manager/supervisor.js, 663 lines
# of JavaScript (MG15). CA9 b grows: each of those rules becomes Emerge, one piece per file (§3.5), his names only (§16.8), read as files so a
# changed rule changes data, not the program (AD9, AD11); adaptive by his pulse kind's baselines (field/wave.eg: mid, swing, sigma, delta):
# how long each system takes to answer is learned from its own starts (§11.5), so a 3b that always takes ~35 s is not degraded at 35 s, and one
# that takes 3 minutes when it took 35 s is said. Not built; the first piece and its name are his.
# CA9 b, first piece BUILT 2026-12-04, on his "Inside pulse": emerge/kinds/pulse.eg gains answered(st, name, took_ms, now) and late(st, name,
# waited_ms): how long a system without a beat of its own (a model's engine) takes to answer after it starts is its metric answer_ms, kept in
# its ring and measured against its own band (field/wave.eg); late only past its own crest + at_swings × swing; before `learn` starts, the gate
# (expect_ms × misses) as before; "slow to answer" and "answered" are ledger entries. system_of() made one place for a system's entry (heard()
# uses it). Gap found in Emerge and closed: a test box could not use a kind's code (its uses were read from the cache); emerge/kinds/test.eg
# now wires it as kinds do (core/handler.eg with_kind_code). Proof: emerge.exe emerge/kinds/tests/pulse.eg 5/5 (PU-01..05: gate before
# learning; ~35 s not late for a system that takes ~35 s; 3 min late; a far start a gap; each system its own); service.eg 14/14 unchanged.
# Not yet live: COS's supervisor is JavaScript and cannot call a kind; it keeps 2026-12-04's 5 s watch until it runs in Emerge (CA9 b, next).
# The rings live in memory, as the pulse's metrics already did; kept across restarts only as mid and swing in the tiny ledger: a gap, said.

# ── ADDENDUM 2026-12-05 — CA7 expanded: every system moved, tracked, imported, verified, snapshotted by the supervisor, through its emerge.exe ──
# James, 2026-12-05: "also need to be able to move nexus. any decoupled systems i want to be able to move it anywhere and have the system track it
# though the emerge.exe. like i want each system to be managed, tracked, imported, moved, verified, snapshotted etc through the superviser."
# What stands: import from anywhere and release (0.60.717, SC4); Move Nexus held in Settings › Storage (SC19 held_a: the exe has no door yet);
# CA7 slice a/b mapped (location per system, the move copied, checked, repointed). Each system's emerge.exe is AD11 (emerge.adaptive.spec).
# Expanded: the move (slice b) and the tracking are the supervisor's, and a moved system is found by its own emerge.exe announcing itself (§5.17)
# from wherever it is; verify and snapshot are the cockpit's existing Snapshot and Settings › Integrity, per system. Not started in this release.

# ADDENDUM 2026-12-07 — CA9 c expanded: the installer owns the service, so uninstalling takes it all (his)
# James, 2026-12-07, after uninstalling COS left the Windows service "COS" installed, running and set to Automatic, still pointing at the old
# Nexus folder: "that needs to be fixed. like when uninstalled takes it all. does that mean the cos.exe installer is missing the service?"
# Found (read, not assumed): yes. The service COS was put in place by cos/app/service-host/"Switch to COS - double-click me.cmd" (CA9 c,
# 2026-12-04), outside the installer; the last installer (COS-0.11.0-setup.exe) predates it and neither installs nor removes it. Its uninstaller
# removes the app's files only; the service, its COS.exe under emerge/data/services, and %LOCALAPPDATA%\COS stay.
# To build under CA9 c: the installer installs the service (one admin prompt) pointing at the chosen Nexus root (now D:/Emergence/Nexus), and
# its uninstaller stops and deletes it (and the old NexusCOS if present) before removing files, then asks whether to keep COS's settings and
# data. Checked by a test that reads the uninstall step for the service's stop and delete.

# ── ADDENDUM 2026-12-09 — CA9: no cos.exe; emerge.exe runs the service, .eg for the rest (his) ──
# James, 2026-12-09, verbatim: "is the service and cos.exe updated? like what if we don't even use .exe for cos. we use emerge.ege for the
# service and then use .eg for the rest."
# Found the same day: the COS Windows service (AUTO_START, running) is emerge/data/services/COS.exe (the Emerge service manager, written
# by emerge/kinds/service.eg, built 2026-12-07 15:14) running cos/app/service-host/cos.service.eg. Two things are not his yet: (1) COS.exe is
# a copy made by service.eg (it copies the exe to <name>.exe because Windows holds a running service's exe), built before the core changed
# today (WARP 2 in the core, 0.60.819; the encoder fix); (2) cos.service.eg's run box starts node.exe lib/nexus/autopilot.js: under the
# Emerge service, COS itself is still Node. cos/app/bin/cos-svc.exe (C#, 2026-12-04) is no longer what Windows runs.
# His reading, mapped: one emerge.exe, the service is a .eg file, everything else .eg. Windows needs one executable named in the service's
# registration; it can be emerge.exe with the .eg as its argument, so no cos.exe exists. The copy exists so emerge.exe can be rebuilt
# while the service runs (the coder's reading of service.eg line 103, to confirm when built). Then the run box starts COS's own .eg (its
# supervisor and manager in Emerge: CA9 b's "COS's supervisor itself rebuilt in Emerge"), and Node leaves the service.
# Order: after DB27 (RAID the bus); the service registration change is his click (Windows asks an administrator).
# His, the same day: "yeah but it needs to update." Mapped: the service updates itself. On start (and when COS hears that Emerge or the service's
# .eg changed, as it already restarts for changed files), a service whose emerge.exe or .eg is newer than what runs is rebuilt and restarted;
# the change is a ledger entry. Until built, the update is "Reinstall COS - double-click me.cmd" (cos/app/service-host/), his click.

# ADDENDUM 2026-12-09 — CA11: the service has an API over the core; a preview for each compartment (his)
# James, 2026-12-09, verbatim: "What about the supervisor or service having an api. / The well have architectural consistency from the bottom up. / Then we can have a preview for each compartment in the overview."
# Read (the coder's): one shape from the bottom up. The core (RAID's field, raid/core/field.eg) holds the systems as compartments; the service
# (cos/app/service-host/cos.service.eg, a box of layers, each its own kind) gains one more layer, an api (emerge/kinds/api.eg), that answers
# from the core in .eg boxes (no JSON, his); the UI (COS's app today, EGX's COS scene next) reads only that API. Nothing between systems: the
# API is the supervisor's own, reading the core.
#   CA11a_the_service_api_over_the_core:
#     depends_on: [CA9_cos_own_service_host]
#     files: [raid/core/api.eg, emerge/kinds/api.eg, emerge/kinds/service.eg, cos/app/service-host/cos.service.eg]
#     does: GET /systems, GET /announced, POST /seen/<name>, POST /discover, GET /compartment/<name>, GET /compartment/<name>/preview, each
#       answered as .eg boxes from the core, opened for the ask and not kept; the api layer stepped in the service's loop beside pulse.
#   CA11b_a_preview_for_each_compartment:
#     depends_on: [CA11a_the_service_api_over_the_core]
#     files: [raid/core/api.eg]
#     does: a compartment's preview is an EGX scene box made from its word (its name, hooks, units, what it calls, new or seen), drawn by EGX's
#       player in the overview; --shot gives its image.

# ADDENDUM 2026-12-09 (0.60.836) — CA11a built; CA11b's preview built, the overview not yet
# raid/core/api.eg and emerge/kinds/api.eg; COS's service holds the answer layer on :7800. Tests: api 5/5, kinds api 5/5, service 14/14.
# A preview is an EGX scene; EGX's player drew RAID's. Next: EGX's COS scene (scenes/cos.eg) lays the previews out as its overview.

# ADDENDUM 2026-12-09 (0.60.837) — COS 0.12.0. James, verbatim: "okay that needs to be a new release of cos." cos/app/version.js bumped; it carries
# CA9 c, PR4 b, c and CA11a, which had changed cos/app since cos-v0.11.0 with no bump (cos-app.yml refused each push).

# ── ADDENDUM 2026-12-09 — "node needs to go": where it maps, what Node runs today, the order proposed (map only) ──
# James, 2026-12-09, verbatim: "why can't we just use the emerge file as an executable using the service?  that way it would be one egx and one
# emerge.exe or is that what we did" · "node needs to go." (Earlier: 2026-10-28 "i want node out of here", crf-cie-eg.spec; "i want node gone", AD7b.)
# Maps to: CA11_the_supervisor_in_emerge (OPEN): supervisor.js rebuilt in Emerge. (The API layer of 0.60.836 was written up as "CA11a"; it is
# that phase's way in, not a phase of its own.)
# Found 2026-12-09 on his PC: COS's service is emerge/data/services/COS.exe running cos.service.eg (Emerge); its process layer starts
# node lib/nexus/autopilot.js, which starts node cos/manager/server.js (the supervisor, :7799), which starts each system's server.js.
# 7 node processes, ~530 MB: :3748 Architect 283 MB (retired by him, still started), :7799 COS's manager 59 MB, :7797, :3750, three without a port.
# Tracked JavaScript outside _archive: 3,399 files (lib 759, cos 527, raid 338, clear-glass 302, emerge 110, intelligence 77, loom 69,
# guardian 68, cortex 33, versionium 25, inference 25, scripts 23, diagnostic 18, architect 6).
# Order proposed (the coder's; his to set):
#   N1 the retired systems are no longer started (Architect, Loom, Guardian, Ollama): their boot entries out, folders kept until the refactor tool
#   N2 CA11: the supervisor in Emerge, in the service: the service starts each system from its core file; autopilot.js and cos/manager/server.js
#      are no longer started; COS's routes the UI needs come from the API layer
#   N3 each system off Node, smallest first, each to its own core and .exe: diagnostic, versionium, inference (its door is already Emerge), cortex,
#      clear-glass, raid, cos's own
#   N4 COS's window: Electron replaced by EGX's COS scene (the EGX addendum)
#   N5 lib/ (759): each shared piece to Emerge or Pillar as its last user moves; then package.json, node_modules and eg.js gone

# ── ADDENDUM 2026-12-09 (0.60.839) — his order for "node needs to go": every system's core replaces Node ──
# James, 2026-12-09, verbatim: "now i want to replace node completely one my pc. i don't want it running as processes. the core for each system
# needs to replace node completely" · the same day: "we are building our own operating system at some point. cos is baby steps while i work on
# nexus. so crf-cie-eg should be capturing all of it." · "just ledger.eg" · "use the uuid if you have to. or the cores name, as the name. like
# coresname.ledge.eg"
# This sets the order the addendum above left to him: N1–N5 stand, and the end state is no node.exe process on his PC; each system runs as its
# own core (.exe built by emerge.exe), supervised by COS's service, its ledgers <core>.ledger.eg (CRF-CIE-EG).
# Found under it the same day (the coder's): every Emerge program RAID runs (run.eg, build-step.eg, code-piece.eg, coding.eg) still runs under
# `node emerge/emerge/lang/eg.js`, because the native compiler has no proc_run on Windows (proc_start and proc_wait are native; coding.test is
# refused for it). So the brick under N2 and N3:
#   N0 proc_run native on Windows (start, wait, its output and code read back): then RAID's .eg programs build to .exe and stop needing Node.
#      depends_on: []   files: emerge/emerge/lang/native/codegen.eg, rt_win_text.eg, test/
# Running on his PC at 18:51: node on :7799 (COS's manager), :7797, :3748 (Architect, retired by him), :3754 (2.3 GB), three without a port.
# His, the same day, on what a system's core is: "thats the point. systems stop using ports. like each system has a core now. the core is the
# kernal, the engine, or the runtime. or a mix. can adapt to whats needed. like i feel like the kernal would be the constraints that define the
# shape?" (said when the coder reported Idearium silent on :4800; his ideas are now logged through Idearium's core, ideas.eg, built native).
# The coder's reading of where each already lives, his to correct (nothing built on it yet):
#   kernel  = the constraints that define the shape: a box's own fields and constraints (a variant the box's constraint refuses is not taken,
#             AD16), the field's constraints (RF1, field/field.eg), each gate's contract; what cannot change without it becoming another thing
#   engine  = what moves inside the shape: WARP 2 (field/causal.eg, wave.eg, narrow.eg), the kinds (emerge/kinds/*)
#   runtime = what carries it on the machine: rt.eg in each .exe, the service (kinds/service.eg), the drawbridge in place of a port
#   "or a mix. can adapt to whats needed": the adapt kind already lays a variant over a box within its constraint (kinds/core/adapt.eg); a
#   core taking more or less of each part is that, one layer up.
# N0 built the same day (0.60.839): proc_run native on Windows (lang/native/rt_win.eg rt_w_proc_run: CreatePipe, the child's output read back
# until it closes, its errors to ours, its exit code; codegen.eg routes proc_run there). emerge.exe at its fixed point (46980148…). Proven:
# exit codes, empty output, 219 lines read back; the core loop's suite builds and passes natively (coding 6/6, refused before); RAID's
# code-piece.eg builds to a native .exe (869 KB) and the build's rung runs it in place of node eg.js (raid/data/build/code-piece.exe, rebuilt
# when its source or the compiler is newer; Node only when it cannot be built, said in the try). Next under his order: N1, N2.
# N3 begun, 0.60.840 (his: "Let's replace it then"): Versionium first, being the largest Node process (2.3 GB). Its core program
# versionium/way-in.eg → versionium/versionium.exe answers commit and history through its drawbridge; record() commits through it. Next for
# Versionium: the old store's commits carried into versionium.ledger.eg; history, restore, state and calendar as hooks; its callers moved; its
# Node process no longer started. Correction: the addendum above said :3748 was Architect; it is cortex (RAID). The retired systems were not running.

# ── ADDENDUM 2026-12-09 — COS's systems from the core; tabs from each core; fields, not boxes (his; map only) ──
# James, 2026-12-09, verbatim: "i want systems in cos to be added from the core." · "no it is <system-name.eg> is the core for each system.
# compartment.eg" (correcting the coder's "add a line to systems.eg and make the core") · "also each tab populated by its dynamic per system."
# · "event ledger from crf-cie-eg hooked into it. then we can make each system in cos ui more fluid. using fields, not rigid boxes or overly
# structured, or static." · "no js, json , or anything thats not emerge."
# Found the same day: COS's supervisor reads each system's declaration from JSON (<system>/compartment.json, cos/data/manager/systems.json),
# so its list shows 12, among them Architect, Loom, Guardian, Idearium and Copilot, which raid/core/systems.eg says are retired, modules or a
# hat. The core files exist (raid.eg, cos.eg, cortex.eg, clear-glass.eg, diagnostic.eg, versionium.eg, inference.eg) and the service's API
# answers GET /systems and /compartment/<name> from the core (CA11a). The Add-a-system dialog (cos/ui/shell/index.html) still asks for a
# command (node), what it runs (server.js), a port and a health path.
# Mapped, in his order (after the chat and Copilot): each system is its core file, <system>/<system>.eg, which is its compartment (his; the
# session ledger's 0.60.841 "The core is the new compartment. No json"); COS's list is read from the cores through the service's API, the JSON
# declarations removed system by system as each leaves Node (N3; Versionium first, its compartment.json next); adding a system makes its core
# file, no command, no port ("systems stop using ports"); each tab of a system shows what its core holds (its hooks, units, ledger, data), a tab
# with nothing from the core not shown; each system's <core>.ledger.eg (CRF-CIE-EG) is its Ledger and Events tabs; the window, fields laid out
# by what each core holds (EGX's COS scene, N4), not fixed cards. Owner phases: CA11 (the supervisor in Emerge), CA11b (a preview per
# compartment), N3, N4. Not built.

## ADDENDUM 2026-12-13 (0.60.914) — CA4: the systems with a window start under the service named COS
# James Brooks, 2026-12-13: "that needs to start with copilot? since it is one of its tools?" · "compartment.eg is the cos settings. the compartment uses the core as the runtime. right? like it was the server.js, the core was to replace it"
# The window checks the services COS and NexusCOS themselves, not only its own setting, and reads each compartment.eg. clear-glass-lite is
# not on demand; an on-demand one waits for COS's ask. files: cos/app/desktop-systems.js, cos/app/desktop/main.js, cos/manager/supervisor.js,
# cos/manager/server.js (a system's own bin/cli.exe first), inference/inference.eg (ask), inference/cli.eg, clear-glass/compartment.eg.
