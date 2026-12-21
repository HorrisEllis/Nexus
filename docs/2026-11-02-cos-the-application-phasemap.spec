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

# ── ADDENDUM 2026-12-16 — the service runs COS's core, not a box that starts node (his) ──────────────────────────────────────────────────
# James Brooks, 2026-12-16, verbatim, in order (said while placing em, the engine: Nexus docs/2026-11-25-cos-pages-the-models-phasemap.spec PG14 D):
#   "dont we have a emerge.exe running?" · "like the service is meant to be emerge.exer" · "a box? needs to run cos' core"
# Found 2026-12-16: the Windows service COS (AUTO_START; STOPPED when read) runs emerge/data/services/COS.exe (the Emerge service manager, CA9 b)
#   on the box file cos/app/service-host/cos.service.eg (CA9 c), whose run box starts node lib/nexus/autopilot.js. cos/cos.eg is the older core
#   file ("field cos : compartment", made by raid/core/make_cores.eg), not Emerge's default core shape (core.begin; emerge/spec/core.spec.eg).
# CA12 (mapped, not built) COS's core: COS made in Emerge's default shape (core.exe new: cos.eg with core.begin, its database, crf-cie-eg/; a core is
#   a bundle of its components, each a bundle of its primitives, each a bundle of its functions, his 2026-12-16), and the service runs that core
#   (from its .eg, compiled once into a hashed cache copy, rebuilt when a file changes) in place of the run box's node. COS's core supervises the
#   systems' cores (inference.eg, em, RAID's ...) as CLAUDE.md's "cos is the superviser, each system hooks into the service as a subsystem" says;
#   node is kept only "until emerge.exe is doned" (MG15, his 2026-11-18), each duty handed over one at a time as CA9 b's supervisor-in-Emerge says.
#   OPEN, his: the order against the inference core build under way in another session; whether cos/cos.eg (RAID's make_cores) is replaced or kept
#   beside the new core file. depends_on: [CA9_cos_own_service_host].
# His, 2026-12-16, the chain: "cos.exe - service -> cos superviser - cos.eg -> raid.eg - hub -> every systems core.eg?"
#   Read against what is decided: cos.exe = the service program (emerge/data/services/COS.exe, the one program; everything under it .eg, his
#   "not .exe" for inference); the service is the supervisor ("Decided (his): the supervisor is the service manager (CA9 b)", above); cos.eg =
#   COS's core (CA12); raid.eg = the hub ("raid is the reasoning, routing, decision making system ... the orchastrator, cos the superviser",
#   2026-12-09); then each system's core.eg (inference.eg → em, its engine, → em's brain; RAID's pipeline; ...). The open point, his: does every
#   system's core start under raid.eg (one line: COS runs RAID, RAID runs the rest), or does COS start every core (lifecycle) while RAID carries
#   only the asks between them (two lines)?
# His, 2026-12-16, answering the open point above: "then cos.eg -> compartment.eg for each system". Read: two lines. COS's core supervises each
#   system through that system's compartment.eg (the compartment declares the system's core and how it runs; COS starts, hears, restarts, stops
#   it); raid.eg is the hub for the asks between them. The chain: COS.exe (service, supervisor) → cos.eg → <system>/compartment.eg → <system>'s
#   core.eg; asks between systems through raid.eg.
#   Measured the same day, 9 compartment.eg in Nexus: only inference's names a core (core = "inference/drawbridge/drawbridge.eg", the other
#   session's CF0 move); the other eight (architect, clear-glass, cortex, diagnostic, guardian, intelligence, loom, raid) name none, and their runtime
#   entry is a node .js (server.js, service.js, index.js); inference's entry is still inference/_archive/door.eg with port 3749. No compartment.eg
#   for cos, em, or the rest of Nexus's systems. So CA12's slices: (a) COS's core, in the default shape; (b) the compartment says its system's
#   core.eg and how the service runs it (no port, no node), inference first, as its core is being built now; (c) the service runs cos.eg in place of
#   the node run box; (d) each other system's compartment moved off node one at a time, as its core is built.
# His, 2026-12-16 (asked "Should COS start every system's core itself"): "yes cos is incharge of that". Confirmed: COS starts, restarts and stops
#   every system's core; RAID carries only the asks.
# His, 2026-12-16, on the eight compartments whose entry is a node .js: "those node.js need to go anyways." CA12 (d) is the removal of each, not
#   only a move: each system's node entry retired (archived, never deleted) as its core.eg is built and its compartment names it.
# His, 2026-12-16 (to "make COS's core"): "each system has a core already". Corrected: CA12 (a) makes no new core. Found: raid/core/systems.eg
#   names seven systems (raid, cos, cortex, clear-glass, diagnostic, emerge, versionium; his 2026-12-09: architect and loom retired; guardian,
#   intelligence, idearium, the pipeline modules of raid), and raid/core/make_cores.eg (2026-12-09) made each its core file: cos/cos.eg,
#   raid/raid.eg, cortex/cortex.eg, clear-glass/clear-glass.eg, diagnostic/diagnostic.eg, versionium/versionium.eg, emerge/emerge/emerge.eg; also
#   pillar/pillar.eg, inference's (being rebuilt by the other session) and em/em.eg (2026-12-16). Their shape is 2026-12-09's: "field <name> :
#   compartment" with its drawbridge (way-in hooks), units, uses and calls; not 2026-12-16's default shape (core.begin, its database, crf-cie-eg/,
#   bundled by core.exe), which core.exe needs to find and bundle a core. Also found: four compartment.eg still stand for what he retired or made
#   modules (architect, loom, guardian, intelligence), each with a node entry. OPEN, his: the existing cores brought into the default shape in
#   place (every field kept, core.begin added, bundled), or the service reads them as they are.
# His, 2026-12-16 (to "brought into the default shape in place, or read as they are"): "the new one is better though but you can copy most of its
#   pieces". CA12 (a) as built: (1) the 2026-12-09 cos/cos.eg (the box "field cos : compartment" id core.cos: name, dir, data, config, ui, uses,
#   units, calls and its way in with 50 hooks) is copied whole, its bytes unchanged, to cos/compartment.eg: it is COS's declaration, the
#   compartment his chain names ("cos.eg -> compartment.eg"); COS had none (make_cores.eg: "A system with no compartment.eg (COS)"). A copy also
#   kept at cos/_archive/superseded-2026-12-16/cos.eg. (2) cos/cos.eg made new in the default shape by core.exe new (kind kernel: the coder's
#   reading of "kernel, engine, runtime or module" for the supervisor, his to rename), with crf-cie-eg/. Not bundled: core bundle on cos/ would
#   write into its many folders (ui, manager, data ...), limitation (c) above; components join as each node duty is rebuilt in Emerge. (3) RAID's
#   field (raid/core/field.eg _core_files) reads <folder>/compartment.eg when <folder>/<folder>.eg is not the old box and the compartment's first
#   box is core.<folder>; raid/core/tests/cores.eg names cos/compartment.eg. Found first (RAID reads core files as boxes: COS's 50 hooks, its
#   data, config and ui, reach RAID only from that box), so replacing cos.eg alone would have dropped COS from RAID's field.
#   Baseline before (live compiler): raid/core/tests/field.eg 6 of 6; raid/core/tests/cores.eg 3 of 5, failing at cores.eg:36 and :53 before
#   any change. Proof: the same counts after, COS still with 50 hooks, and make_cores leaving the new cos/cos.eg ("a file this did not make").
#   CA12 (a) BUILT 2026-12-16: cos/compartment.eg (byte copy of the old cos/cos.eg, cmp equal), cos/_archive/superseded-2026-12-16/cos.eg, cos/cos.eg
#   new (core.exe new, kind kernel, uuid a9f70279-06b3-4e3c-81f7-1515d592c9d2; the declaration keeps f13a5a0d-...), cos/crf-cie-eg/. RAID's field
#   _core_files reads compartment.eg after the core file. Proof (live compiler): raid/core/tests/field.eg 6 of 6 and cores.eg 3 of 5 with the same two
#   failures as before (:36 raid's 8 hooks, :53), the line 34 check (COS's 50 hooks) passing; R.discover over Nexus finds the same 7 systems,
#   cos from ./cos/compartment.eg with 50 hooks. make_cores.eg leaving the new cos.eg is read from its code (line 262, "kept ... a file this did
#   not make is there"), not run: a run remakes the other systems' core files. Still says the old path: the copied declaration's own header line
#   ("cos/cos.eg the core file of cos"), in CRF-CIE-EG, left byte for byte; cos/cos.units.eg (made by make_cores). Not run: COS's JavaScript tests
#   (no node as a tool). Next: CA12 (b) the compartment names its core and how the service runs it.
# His, 2026-12-16: "okay we are replacing all node.js. not just those." CA12 (d) widened: every node .js in Nexus is replaced by Emerge, not only
#   the eight compartments' entries (COS's manager and supervisor, autopilot, lib/, Copilot, Idearium's server, the UIs' servers ...), each as its
#   system's core takes the duty; JS archived, never deleted. Measured: not yet counted (the count is the first step of the plan, before any move).
# His, 2026-12-16 (asked whether all node or the slotted core comes first): "this before anything" · "no each system has a core and you have the
#   pieces. slotted is for when your sone". Order: every node .js replaced first, each into its system's existing core with the pieces already there
#   (as COS's were copied into its compartment); the core with slots for a spec's idea (the gaps.eg body gaps as files in core.exe new's output)
#   comes after, when that is done. Slots MAPPED only.
# CA12 (d) counted 2026-12-16 (.js .cjs .mjs; node_modules, _archive, archive, data, .git and .claude's agent worktrees left out): 3,522 files,
#   699,249 lines. By folder: lib 759 / 140,902 · tests (root) 981 / 134,520 · raid 308 / 115,384 · cos 511 / 81,213 · clear-glass 342 / 70,333 ·
#   emerge 183 / 38,337 · guardian 68 / 30,688 · intelligence 77 / 18,604 · inference 71 / 16,489 · loom 69 / 11,424 · reitired.orchestrator 27 /
#   10,355 · _emerge 12 / 9,227 · cortex 33 / 8,598 · diagnostic 18 / 4,203 · versionium 25 / 3,214 · scripts 23 / 2,625 · architect 6 / 1,824 ·
#   components 3 / 471 · docs 2 / 317 · erosmancer 1 / 269 · products 3 / 252. Of these, retired by him already (2026-12-09: "Architect and loom,
#   needs to be retired"; the orchestrator's folder named retired): architect, loom, reitired.orchestrator, 23,603 lines: archived, not ported.
# His, 2026-12-16, on the slots (after the order above): "this is a greate idea right? especially becuase he has a meaning making web. so hell want
#   to fill in gaps, be curiosu, think in systems, think like me honestly. with my framework, and all thee gaps. hell be a machine". Read with
#   inference/spec/adaptive-brain-mental-model.spec: the slotted core's gap files are what Em's brain already reaches for (Wonder.next: "the one thing
#   most worth looking into: an open gap"; AB18, AB25), each fill a lesson with its find and fix (ENG7) and its compile output (LAB5). Still after
#   node is replaced (his order). MAPPED only.
# CA12 (d) first step, 2026-12-16 (his "sorry keep going" to "start by archiving the retired systems' JavaScript"). Measured first, what live
#   code (.js .cjs .mjs .eg; data, node_modules, archives and .claude left out) loads each: reitired.orchestrator 0 files; architect 1
#   (lib/hooks/architect.hooks.js, which names architect's paths in strings only, no require: hook-registry reads it as records); loom 68 (cortex,
#   diagnostic, inference/copilot, lib/agent-tools and a dozen lib files, raid/pipeline, cos/census/graph.eg, 29 tests). So: architect/ (12 MB)
#   and reitired.orchestrator/ (304 MB) moved whole, data with them, to _archive/retired-2026-12-16/; loom stays until the 68 stop loading it
#   (each as its caller's duty moves into its system's core). Archived, never deleted; moved back by one move each.
# CA12 (d) Loom MAPPED 2026-12-16 (his "keep going"): what live code reaches in loom/ (references counted, loom's own files left out):
#   scanners/phasemap-map 53 (lib 8, raid/pipeline 5, scripts 2, tests 12) · data/registry.json 33 (cos 3, intelligence, lib 7, raid/pipeline 2) ·
#   server 30 (HTTP :3752, from diagnostic, inference, intelligence, lib 7) · scanners/capability-map 18 (cortex, inference 3, lib 8) ·
#   scanners/source-map 14 · templates/cos-compartment 12 · schema/registry 12 · schema/index 11 · bootstrap 10; the rest under 10 each.
#   Where each goes, read from his words, not chosen: data/registry.json and schema/* → each system's own drawbridge (AXIOMS §5.16, his: "The
#   drawbridge is the the component registry" · "Loom is NOT it"); server (the :3752 port) → none, retired (2026-12-09: "stop using a server and
#   start calling through each systems core"); templates/cos-compartment and system-scaffold → genesis's compartment block and core.exe new
#   (genesis.template.eg; COS supervises the compartment); scanners/phasemap-map → RAID's pipeline (the phasemaps are its specs: RAID4,
#   "idearium a module of the pipeline"). OPEN, his (no words of his place them): scanners/capability-map, source-map, stub-finder,
#   mock-data-finder, closed-door, event-taxonomy-map and loom/maps: each reads every system's files; RAID (the hub that already reads every core,
#   raid/core/field.eg) or each system scanning its own (sovereign, §5.9).
# His, 2026-12-16, on Loom's scanners: "it rarely ever runs anyways" · then, shown what archiving breaks: "Archive Loom". Done: loom/ (163 MB, data
#   with it) moved whole to _archive/retired-2026-12-16/loom; the 12 tests that load Loom on start (Loom's own tests) moved beside it, under
#   _archive/retired-2026-12-16/loom-tests/ with their paths kept. Breaks accepted by him, until their systems' cores replace them: on start,
#   diagnostic/nexus-diagnostic.js, lib/sigma-gate.js, cortex/tools/materialize-cli.js, scripts/generate-atlases.js; when reached, the other
#   callers' lazy loads (the counts above). The Loom map above stands as the record of where each duty goes when it is rebuilt in Emerge.
# His, 2026-12-16: "Start with COS" (asked which system moves off node first). CA13, COS off node. Measured: cos/ holds 511 .js (81,213 lines);
#   the largest folders services/anonymous 83, ui/canvas 46, archetype/eravos-canvas 31, remote-desktop/bridge-os-core 29, nodes 26, manager 24
#   (4,948 lines: server.js 971, supervisor.js 740, autopilot-door.js 553 ...). Already in Emerge, tested, and the pieces to copy (his "you can
#   copy most of its pieces"): cos/session-hook (decide.eg, the supervisor's restart policy: 1 s, 3 s, 8 s, at most 10 an hour, then gave-up;
#   hook.eg, the loop that starts, watches and stops each process with Emerge's proc_start, proc_wait_ms, proc_signal and takes COS's asks as
#   <name>.ask files); cos/declaration (read, write); cos/manager allocate.eg, announce.eg, code-moved.eg, moved.eg. Emerge's runtime has the
#   process builtins (rt_win.eg, 2026-12-02).
#   CA13 (a) the supervisor, COS's core's first component (its duty, from his chain: "cos is incharge of that", COS starts every system's core):
#   cos/supervisor/supervisor.eg, a component bundling primitives copied from cos/session-hook, one function a file: decide/ (settings, fresh,
#   with_state, step), asks/ (ask_of, keep), watch/ (tick: one pass over the systems, start, watch, stop). The component's in run({ declaration,
#   ticks }). The session hook stays where it is (it is what runs in his session today) until the service runs COS's core (CA12 c). Not done
#   here: cos/cos.eg's in-it naming the component (core bundle on cos/ writes into every folder, limitation (c) above). Names the coder's
#   (copied), his to rename. Proof: session-hook/test/decide.test.eg's tests, copied and pointed at the component's primitive, pass the same; a
#   tick test starting a real process, seeing it end and restarting it after its backoff.
#   CA13 (a) BUILT 2026-12-16: cos/supervisor/ (supervisor.eg, decide/ settings fresh with_state step, asks/ ask_of keep, watch/ tick; bundles
#   written by core.exe bundle cos/supervisor). Proof (live compiler): cos/supervisor/test/supervisor.test.eg 5 of 5: the session hook's four
#   decision tests, copied, pass the same as at home (cos/session-hook/test/decide.test.eg 4 of 4, rerun); and a real process (cmd.exe /c exit 3)
#   started on a "start" ask, seen ending with code 3, waiting 1 s, started again, its state file written by cos/supervisor. Not yet: cos/cos.eg's
#   in-it naming it; the service running it (CA12 c); what each system runs is still its node entry until its core runs (CA12 b).
# His, 2026-12-16, asked "Should I point the COS Windows service at COS's core now?": "yes". CA12 (c), read first: the service (Windows service COS,
#   STOPPED when read) runs emerge/data/services/COS.exe on cos/app/service-host/cos.service.eg; its run box starts node lib/nexus/autopilot.js,
#   which starts node cos/manager/server.js: the JavaScript supervisor and COS's API (127.0.0.1:7799: the 50 hooks, COS's UI, proposals, walls,
#   pipelines, /api/cos/shutdown, which the stop box asks). Each system's run is its compartment.eg runtime.process, read in Emerge by
#   cos/declaration (clear-glass: electron, windowed, the session hook's; cortex, diagnostic, raid's idearium: node, started at boot; guardian,
#   intelligence: node, onDemand). The pulse layer only records silence; the stop box with no ask_port ends the process tree (unwind_sequence.eg).
#   CA12 (c) as built: the run box starts cos/app/service-host/bin/cos-core.exe (built from cos-core.eg: COS's supervisor component, run over
#   every compartment.eg under the root, each runtime.process that is neither windowed nor onDemand); the stop box no longer asks 7799. A new
#   primitive cos/supervisor/systems/ (from_compartments, settings: which command runs "node" and "electron") turns declarations into what
#   watch.tick starts. What this costs until COS's API is rebuilt in Emerge: the service no longer starts COS's JavaScript manager, so its API on
#   7799 (the UI, proposals, walls, pipelines) does not run under the service. Also: diagnostic/nexus-diagnostic.js now fails on start (Loom
#   archived), so the supervisor will restart it with its backoff, then give up and say so. The old run box is kept in the file's history:
#   cos/_archive/superseded-2026-12-16/cos.service.eg.
#   CA12 (c) BUILT 2026-12-16, not yet live: cos/supervisor/systems/ (settings, from_compartments: a command that is not a program file is left
#   out and named, since Emerge fails the whole program on a command it cannot start: inference's compartment names "emerge" and an archived
#   door.eg, and Nexus/emerge is a folder); cos/app/service-host/cos-core.eg, built to bin/cos-core.exe, does the component's run through its
#   primitives (limit found: Emerge's native compiler does not reach a component in another module, "sup.Supervisor: no such name in that module
#   is not in the native subset yet"; Emerge's to fix, not patched here); cos.service.eg's run box starts cos-core.exe ["."], the stop box asks
#   nothing. Read without starting anything: it would start cortex, diagnostic, idearium (node entries); left out clear-glass (windowed),
#   guardian and intelligence (on demand), inference (no program). Supervisor tests 5 of 5 after. Found when going to start it: the service COS is
#   RUNNING (it was STOPPED when read earlier), the old run box loaded (the service manager reads the file at its start), COS.exe in session 0 at
#   1.74 GB, its ledger saying idearium missed its beats repeatedly. Live only after the service restarts, which stops what it runs now: his.
# His, 2026-12-16, to "Restart it" then, seeing COS's UI (manager · 15 systems; SYSTEMS 0/8: clear-glass twice, cortex, diagnostic, emerge,
#   guardian, inference, intelligence, raid): "yeah thats not right. stop using exes. its cos.eg" · "not 15 systems. same with  guadian" · "emerge
#   needs to list: em / pillar SDK / emerge SDK / emergence SDK / emergentgraphics SDK" · "it would be nice if the ui was more in my control."
#   The restart was not done: Windows refused the stop (OpenService FAILED 5, access denied); the service runs as before. Corrections: (1) the
#   service runs cos/cos.eg, the core file, not a built .exe: cos-core.exe and cos-core.eg are withdrawn (archived); (2) the systems COS shows are
#   raid/core/systems.eg's (7), not every compartment found (guardian and intelligence are modules of raid, 2026-12-09); (3) emerge's modules
#   are em, the Pillar SDK, the Emerge SDK, the Emergence SDK and the EmergentGraphics SDK; (4) COS's UI in his control: MAPPED, his to shape.
#   Then, 2026-12-16: "cos.exe is the only exe in emerge that needs to run" · "restarted it" (he restarted the service; my stop had been refused).
#   Live, read after: the service COS runs cos-core.exe (session 0, 21 MB); under it idearium runs, cortex and diagnostic end with code 1 and are
#   restarted with their backoff (diagnostic: Loom archived; cortex: likely its port held by the node COS manager still running in his session,
#   pid 1932, which is what COS's UI shows as "manager · 15 systems"). Done now: raid/core/systems.eg emerge lists his five (lists; modules em,
#   pillar); cos/supervisor/systems/from_compartments reads the systems he named (7) from raid/core/systems.eg, not every compartment: it would run
#   raid (idearium), cortex, diagnostic; leaves cos (itself), clear-glass (windowed), emerge (no run), versionium (no compartment). Read for
#   "cos.eg, not an exe": COS.exe is Emerge's service manager; it already builds every kind's code once into its cache and runs it (kinds/
#   program.eg, kinds/core/handler.eg compiled/key_of), so a .eg it runs is never an exe anyone keeps. A default-shape core holding a component
#   compiles natively (em/em.eg → 1.3 MB with the read_bytes compiler). The path, Emerge first (his ripple order): (1) Emerge's process kind runs
#   a .eg named as its exe through COS.exe's cache, rebuilt when any module its lineage lists has changed (key_of hashes only the main file);
#   (2) cos/cos.eg's in-it names the supervisor and declaration (core bundle limited to those, limitation (c)); (3) cos.service.eg's run box names
#   cos/cos.eg; cos-core.eg and bin/ archived. UI in his control: MAPPED, not built.
# His, 2026-12-16, to "cos.eg lists the supervisor ... the supervisor would run raid, cortex and diagnostic": "No it doesn't. Each system connects
#   to raids, raid.eg". Read with his 2026-12-09 (raid/core/systems.eg): "i want raid to be able to call whats needed from any system through the
#   core so we don't need to have them running online burning through ram." So the chain is COS.exe (the one exe) → cos.eg → raid.eg (the hub);
#   each system connects to raid.eg as a module of its field (raid/core/field.eg hook_in, discover: the 7 already join, RAID's tests), asked
#   through its hook, never a process COS keeps running. Withdrawn: cos/supervisor/systems (from_compartments) starting each system's node entry,
#   and cos-core.exe doing it under the service (live now, restart-looping cortex and diagnostic). What COS's supervisor keeps: raid.eg running
#   (the one thing cos.eg starts), restarted with its backoff. OPEN, his: whether cos.eg runs raid.eg in its own program (raid.eg in cos.eg's
#   in-it) or keeps it a program of its own that the supervisor watches.
# His, 2026-12-16, asked whether RAID nests in COS and every system in RAID: "yeah, and then each system branches out right completely down to its
#   functions. Then it would only run what it needs, right?" Decided: nested. COS.exe → cos.eg → raid.eg (in cos.eg's program) → each system a
#   module of RAID's field, opened for the one hook asked → its component → primitive → function (the core shape, his 2026-12-16 "a core is a
#   bundle of its components, each component a bundle of its primitives, pritimves a bundle of its funcations").
# His, 2026-12-16: "Yeah, and then so when you have it shut down, it would just all close down into one fucking EG file." Exists in Emerge:
#   lang/cie/core/world/contract.eg (his same day: "so it all contractgs into one world file when its not running"): a core and every core in its
#   folder become <name>.world.eg; core.eg's ready folds it after a run and opens it at the next. Gap found: the fold follows the folder tree, and
#   raid/ and each system are folders beside cos/, not in it; the nesting is in RAID's field (modules by file). OPEN, his: the folders nest as the
#   cores do (raid under cos, systems under raid), or the fold follows the field's modules.
# His, 2026-12-16, to "Should the fold follow RAID's field, keeping the folders where they are?": "Yes. So yes, every system's core connects to
#   RAID's core, and every module of every system's connects to its system's core. I want to say like all the way up to like, I want there to be like
#   a world.eg file for all of it." Decided: the fold follows the connections, not the folders: a module's core connects to its system's core, a
#   system's core to RAID's, RAID's to COS's; shut down, it all folds up the connections into one world file for all of it; started, it opens the
#   same way. Emerge's change (world/contract.eg folds the cores in a folder today), Emerge spec first.
# His, 2026-12-16 (evening), on the file structure: "i want the core managing and mapping the files. folders keep them easy to work woth for the 3bs.
#   and gets them a work area. and it all organized." · "core is a root." · "/every layer gets nested" · "//even more." · "no fucking bundler. the
#   database is the map." · "inference as one whole system, copilot becomes a core?" · "cos ui needs to float on top of the cos.eg" · "each core
#   manaing its system, file structure. map. it all uses crf-cie-eg" · "each systems layers to be nested in a new folder, isolated in folders like
#   each bundle in its own folder, with its ui files." · "the core is what connects all the components so they can be dumb. the database is all of it."
# CA14 MAPPED, not built. This replaces "keeping the folders where they are" above: the folders nest as the cores do.
#   (1) one shape at every level: <name>/<name>.eg (the core, the root) with a folder for each part, each part the same shape again, down to one
#       function a file; a part's ui files sit in that part's folder.
#   (2) COS.exe → cos.eg → raid.eg → each system's core → its components → primitives → functions. inference is one system; copilot a core in it.
#   (3) the core's database holds the map (what there is, where its file is, what connects to what). The core reads it and connects the parts; a
#       part knows only its own job and names no other. No build step writes the parts into one file (the core maker's in-it today goes).
#   (4) COS's ui is a face on cos.eg, reading what cos.eg holds. Why, measured 2026-12-16 20:35: COS's window was blank because its page is a
#       separate node program on :7797 that was not running, while the manager on :7799 answered; the window waits for both ports to be free
#       before it shows anything else (cos/app/desktop/main.js retarget). Started by hand (cos/ui/serve.js), the page answered in 73 ms.
#   Order: one system moved first and measured (its tests before and after), then the next. OPEN: what starts the page until (4) is built.
# His, 2026-12-16 (later): "i want each core from each system to hook into raids core. each recursive layer of bundles, nested one deeper in a isolated
#   folder, each bundle its own folder, all mapped and managed by the cope automatically" · "tell me all the .exes that run. i want those gone. we can
#   make a repo for that or something" · "make it emerge/core/default/core.eg". The template is built in Emerge (core.spec.eg SL1), and cores nested
#   under a trial raid were asked through raid's program alone. CA15 MAPPED: Nexus's systems moved one at a time into that shape under raid.
# CA15 (a) what ran, measured 2026-12-16 21:00: COS.exe the window (Electron, 4 processes) · COS.exe the service · cos-core.exe (grew 654 MB in 25 min)
#   · node.exe: autopilot, cos manager, cortex, copilot, idearium, cos's page · cloudflared.exe (the tunnel). Kept in git and called when needed:
#   the 18 built programs of cos, emerge, inference, raid, versionium, clear-glass.
# His, 2026-12-16 (night): "no front door.exe everything connects through the core. only exe should be the cos.exe."  and his list of cores: "raid <-
#   system core / clearglass -< system core / clearglass lite <- module, cli only? / inference <- system core? / guardian <- module core /
#   intelligence <- module core, raid / idearium <-- module core, raid / pipeline <- module core, raid / automation engine <- module engine, raid /
#   emerge <- system core / emrgentgraphics/egx <- system core / emergence <- system core / pillar <- system core".
# CA16 (a) the list is written where Nexus keeps it, raid/core/systems.eg: idearium a module of raid (it was the pipeline's, his 2026-12-09), the
#       automation engine a module of raid, inference a system with copilot in it, clear glass lite a module of clear glass, guardian a module again
#       (which system's he has not said). cos, cortex, diagnostic and versionium are not on this list: left as they are, his to say.
#      (b) door.exe is gone from inference's declaration (inference/drawbridge/drawbridge.eg): COS no longer builds it, starts it or waits for it.
#          Measured before: the inference-door process crash-looped until its circuit opened, on every start of COS.
#      (c) one program. A core inside another builds none of its own (Emerge core.spec.eg DP1): cos.eg holds raid, raid holds each system, and only
#          COS.exe is built. Until each system is moved in, the programs in CA15 (a) still run; each goes when its system is a core in raid.
#      (d) a part needs no id, uuid, namespace, version or use line (DP1a, DP1b), and any folder on any layer folds into one file and opens (DP1c).
#   CA16 BUILT 2026-12-16 (a) and (b): raid/core/systems.eg holds his list, 9 systems in Nexus (raid, cos, cortex, clear-glass, diagnostic, emerge,
#       versionium, inference, pillar); the core files were made again from it (raid/core/make_cores.eg), raid/core/tests/cores.eg 5/5 (two of its
#       numbers were behind before this: versionium has hooks now, raid's count). inference declares five models and copilot, and no door; asked
#       through its drawbridge with RAID's approval. OPEN: copilot's four commands (opp.*) were counted in raid's core file and are in no core file
#       until inference's own core gives its hooks; they still work where they are. What each system still has to be moved into: (c), one at a time,
#       docs/2026-12-16-raid-one-core.spec.eg.

# CA17  RAID's own core (2026-12-16). His: "okay i want each core from each system to hook into raids core." · "okay keep working on the rest of the core. are you
#   using the slotted?" Found: raid/raid.eg was the written field form (make_cores.eg), not a core that runs; canvas and tasks had cores and nothing above them.
#   (a) raid/raid.eg is RAID's core, from Emerge's slotted default (core.exe adopt; Emerge core.spec.eg DP4). Nothing that runs today is changed: what is in
#       raid/ and is not a part of it yet (automation, core, experiments, pipeline, reasoning, sites, compartment.eg) is in its list apart, and a name leaves the list when it has
#       become components. The table apart is what is left to do.
#   (b) raid/pipeline/canvas moves to raid/canvas, so the workflow's cores stand in RAID's folder: raid > canvas > automation > pipeline > idearium; raid > tasks.
#   (c) the field form and the units map go to raid/core/raid.field.eg and raid/core/raid.units.eg; make_cores.eg writes them there for a system whose <name>.eg is a core.
#   (d) a run is kept in raid/tasks/runs whether tasks runs alone or in RAID (core.home()).
#   Proof: raid/core/tests/raid.test.eg on a copy of the folder; raid/core/tests/cores.eg as before; tasks.test.eg as before.
#   CA17 BUILT 2026-12-16: raid/raid.eg from the slotted default, with tasks, canvas, automation, pipeline and idearium in it and 8 names apart;
#       raid.test.eg 6/6, cores.eg 5/5, tasks.test.eg 12/12. raid/ keeps no program (his: "what is the program for?" · "does it need that?"): the test
#       builds one in build/ and takes it away. Nothing that runs asks this core yet: cos.eg above it is the next join.
# FOUND LIVE 2026-12-19 (after his restart of the service; his: "the service is meant to connect to the superviser cos core, then raids core which connects to
#   the rest. cos ui floats on top. just get idearium working, please."). CA12 (c)'s cost, as said: no :7799. The old JavaScript manager had stayed alive from
#   before the switch and served :7799 until the restart ended it. Then: cos-core started idearium and cortex ten times each, every start exiting 1 (the
#   orphans the old manager had started held :4800 and :3748: Idearium's "Port 4800 already in use"), and gave up. FIXED for idearium: the orphan asked to
#   stop itself (POST :4800/stop), "start" written in cos/data/supervisor/idearium.ask; cos-core started it in 5 s (pid 15536, its parent cos-core). Cortex
#   left as it is (its orphan still serves :3748). The three COS.exe under his account are the COS app (Electron), not supervisors.
#   GAP, not built: models. inference's drawbridge declares each model's engine as an on-demand process (llama-server, its port, its /health);
#   from_compartments reads one process per system and leaves on-demand ones out, so nothing starts a model, and raid/pipeline/wake.eg engine() still
#   asks :7799 to wake it. Build's first 3b step stops there (read from the code; no build was run to show it). The step machine already has "idle:
#   started only when COS asks". Smallest: from_compartments keeps each declared on-demand process as an idle system; wake.eg, when :7799 does not
#   answer, writes "start" in cos/data/supervisor/<model>.ask and waits for the declared /health. cos-core.exe rebuilt; the service restarted to load it (his).
#   THE GAP, SPEC 2026-12-19 (James: "stuck on cos?" · "why is it stuck? what is stuck?"). SEEN, not only read: Cake orders, made on Idearium's page, stopped after 112 s at step 0, "the local model did not start:
#   fetch failed". End: Build is pressed and the 3b wakes. Have: the step machine's idle, the .ask files, each engine declared in inference/inference.cos (runtime.processes, onDemand). Cause: the supervisor never reads
#   that file. Smallest, as written above:
#   (a) cos/supervisor/systems/engines.eg  engines(dir, name): the on-demand processes <dir>/<name>.cos declares, each { name, cmd, args, idle: true }, {{threads}} decided by cos/manager/allocate.eg. from_compartments
#       adds them; cos-core asks every system to start at its own start except the idle ones.
#   (b) who wakes a model asks the supervisor: "start" in cos/data/supervisor/<name>.ask, then its declared /health. raid/pipeline/wake.eg touch and Idearium's modelUp. :7799 is asked first while anything serves it.
#       An ask nobody picks up is said as that, at once and in plain words, not after 112 s.
#   proof: the engine started by the supervisor's own tick from an .ask, answering on its port; Cake orders built from the page. The service restarted to load it is James's.
# THE CHAIN, MAPPED 2026-12-19, not built (his: "neither? only one superviser." · "fix that. make it em." · "or plan to. but should be inference.core.eg. hooks
#   into raid using the automatic pulse system to integrate. and raid to cos superviser, then the service. might need to rebuild the service," · on
#   COPILOT_URL = http://inference: "seriously? nexus://inference. also does not just a redirect but the actual domain in clearglass.").
#   End state: the service runs cos-core; cos-core supervises RAID's core and nothing else; inference's core (holding em, copilot and the Clear Glass logins)
#     and every other system's core join RAID through the pulse; the COS app floats on top and starts nothing; nexus://inference is a real address,
#     opened in Clear Glass as itself.
#   Have: the service runs cos-core (CA12 c); RAID's core (CA17, raid/raid.eg); raid, inference and cos all declare the same pulse (meet .pulse, up 16, a beat
#     a second, gone after 3 misses); the link through the pulse joins two running cores naming nothing (IC, Emerge core.spec.eg, built and measured
#     2026-12-19); inference holds em (OA1, 2026-12-18); em's parts (weights, tokens.encode/decode, forward.next, sample.pick); the nexus:// resolver
#     (raid/reasoning/resolve.eg) and Clear Glass's nexus:// handler (clear-glass/src/main/nexus-system-uri.js).
#   Found: (1) two supervisors: the COS app (cos/app/runtime.js start) asks only :7799 whether Nexus runs; cos-core has no :7799, so at each logon the app
#     starts autopilot.js beside it (07:20 today), against his 2026-11-17 words written there: "not make another copy period ... a projection ontop of
#     the service". (2) cos-core starts nine systems itself (raid/core/systems.eg), not RAID's core; RAID's core runs as no program (CA17: "raid/ keeps no
#     program"; his newer word: "raid to cos superviser"). (3) inference, em and the brain still hold the core they were built with, before IC (IC's own
#     NOT YET); inference.exe 7376 is held and hung (IC2: a hung program is waited for until a person ends it). (4) em is declared as llama-server.exe on
#     em's weights (drawbridge declare gives every model the one engine); nothing in inference asks em's own parts for a reply. (5) Idearium reaches
#     inference by loading inference's JavaScript into its own process under the name http://inference: not an address. (6) Clear Glass opens nexus://<x>
#     by asking RAID for a loopback http address and going there: a redirect.
#   Pieces, deepest first, each proven before the next:
#     C1 one supervisor: the app attaches when cos-core is beating (its cos/data/supervisor/*.state written in the last few seconds: a file, no port) and
#        never starts autopilot; autopilot stopped once (his "only one superviser"); the systems it started stopped by their own doors and started by cos-core
#        (.ask). Cost, as CA12 (c) said: the app's windows read :7799 and go empty until they read cos-core's files (C1b).
#     C2 inference rebuilt on the core with IC, after the held copy is ended (a person's); em's asks answered inside it by em's own parts (a job naming em:
#        encode, next until the end token or max, pick, decode), and em left out of the llama-server processes. The 3bs stay on llama-server until em's
#        engine can read their weights (said, not done).
#     C3 RAID's core runs as a program; cos-core supervises it alone; inference and the rest join it through the pulse (IC), each its own program.
#     C4 nexus://inference: the address of inference's core, resolved by RAID; Idearium asks it there (no inference code inside Idearium); Clear Glass serves
#        nexus:// as its own scheme, the address bar keeping nexus://inference.
#     C5 the service rebuilt only if C3 changes what it starts (measured first: today it starts cos-core, which may be all it needs).
#   Open, his: "inference.core.eg" read as inference's core (today inference/inference.eg); whether the file is renamed to inference.core.eg is asked.
#   C3 SHAPE and C3 SHAPE CORRECTED (his, 2026-12-19) moved 2026-12-20 to Emerge's core spec, emerge/emerge/spec/core.spec.eg ADDENDUM 2026-12-20 (RF8 to
#     RF10), with his words: the handshake between cores is every core's, not COS's.
#   C1 SPEC 2026-12-19, before code. His: "after that consolidate the supervisers." · "autopilot was meant to be merged into the superviser, and recycled." ·
#     "core is build alread". Read: cos-core is that supervisor, built (CA13, N2). The COS app starts autopilot.js at logon because its own settings say
#     runAsService false and its service name is NexusCOS, while the service that runs is COS (the rename at CA9 c line 256 never reached cos/app). autopilot
#     starts cos/manager/server.js, whose supervisor (supervisor.js) starts and adopts systems beside cos-core: two supervisors, each giving up on what the
#     other holds. The manager also carries what nothing else does yet: the tunnel (cloudflared, its child), the COS window's data (:7799), proposals.
#   End state: one supervisor: every system cos-core holds is started, restarted and adopted by cos-core alone; the manager keeps only its door (tunnel,
#     window data, proposals) until N2 moves them; nothing of his goes down.
#   Smallest, deepest: the old supervisor yields. In supervisor.js, spawnNow, _adopt and the stray sweep leave alone every system cos-core holds while
#     cos-core beats (its cos/data/supervisor/*.state written in the last 10 s; held = cos-core's systems.json names it, or names the script its command
#     runs). Nothing named by hand. wake.eg asks cos-core's file first for a system cos-core holds, COS's door only for one it does not. The handover:
#     the manager restarted once to load it (its door back in seconds; the tunnel with it); each system it started stopped by its own door and started by
#     cos-core's .ask (Idearium only when the session "GPU support for performance" says its build is done); the held inference.exe ended (a person's, IC2:
#     his "consolidate the supervisers").
#   Attack: a system cos-core does not hold (Lite, copilot-chat, guardian, clear-glass) stays the manager's, as today; if cos-core stops beating the manager
#     supervises again (no system left with no one).
#   Proof: each system's one parent is cos-core; the manager's ledger says "held by cos-core" for each; the tunnel and the COS window answer.
#   FOUND LIVE 09:23-09:30 (C1): the PC rebooted 09:23; the service (5232) started cos-core 1600 (Idearium 1180, cortex 2800, inference 7700); at 09:26 the
#     service process itself started again (5504) and its cos-core (14532, then 17772 at 09:29) runs beside 1600, whose parent is gone: two cos-cores over one
#     cos/data/supervisor; each write the other holds ends the service's ("keep.eg:4: cannot write ./cos/data/supervisor/raid.state") and the service starts
#     it again. The old manager's C1 guard read nothing: cos-core's systems.json opens with Emerge's own header bytes, so JSON.parse failed and the guard was
#     off (fixed: read from the first brace). Why the service restarted at 09:26 is not known: its ledger (cos/data/service/COS.ledger) stops 12-06.
#   C1b, his, 2026-12-19: "what is versionium or rfr2 for then?" · "state files should be broken up, like the cores are". Each system's record (state, pid,
#     restarts, why) kept in that system's own core database, not one folder all supervisors write; the supervisor only asks. A database has one appender
#     (OA1) and an owner mark (OA2): a second supervisor cannot write over a record, it waits while the mark is held or takes over when it is not, and a
#     supervisor that starts again reads each core's record and adopts its program by pid instead of leaving it with no one. Versionium versions the
#     records as it versions a core (a handover, a restart, a stop: each a version with its cause), so who started what and why is read there, not guessed.
#     C3's handshake: CFR (his: "constraint field runtime") runs both contracts' constraints; RFR2 ("relational field reader") reads what crossed, its
#     sigma and delta and its cause; both moving down into Emerge's primitives (wave.eg, lang/cie/observe.eg).
# C1 BUILT 2026-12-19 09:49 (his "after that consolidate the supervisers" · "autopilot was meant to be merged into the superviser, and recycled" ·
#   "stopped them"): one supervisor. He ended the orphan cos-core 1600 (left from the 09:23 boot, running as SYSTEM, which the coder could not end);
#   the service's cos-core (1960 under the service 5504) runs raid, inference and diagnostic. Idearium's orphan copy was stopped by its own door
#   (POST :4800/stop); the supervised one took :4800 in 6 s (6104, parent 1960). The old manager (autopilot's heir, :7799) no longer starts, adopts or
#   ends what cos-core holds: its ledger shows "refused ... cos-core supervises it" each minute and no "adopted" since 09:36 (guard in
#   cos/manager/supervisor.js; it reads cos-core's systems.json between Emerge's frame bytes, the cause of the first two misses).
#   Still open: cortex's orphan copy (2800, SYSTEM, no stop door) holds :3748 and answers; the supervised cortex fails on the port until it is ended.
#   The old manager still asks every minute (noise, refused); it should stop asking for what cos-core holds. cos-core holds no owner mark and does
#   not adopt by pid (a second cos-core can still run beside it); the service host does not end its cos-core when it stops; the COS app's settings
#   (runAsService false, service name NexusCOS) still start autopilot at logon. C1b (each system's record in its own core) next by his word.
#   diagnostic exits on start: it loads Loom's schema (archived 12-16, a break he accepted); PG16a (models map) lets it start without Loom.
# ── THE CORES' PERFORMANCE 2026-12-20 (his: "yes but they only should have what they need right? i worried about performance optimization. look at
#   fieldpackat" · "what about field packet. check the perfomarmance of the cores" · "they need a router. they need to use the sigma and deltas to only
#   scan whats new, and as a regression gate.") ──
# MEASURED LIVE 10:31-10:36, the programs cos-core runs, 10 s samples (CIM counters; paths hidden, they run as the service; named by their ports):
#   cos-core   0.0% of one processor, 9 writes/s; memory private 2,968 -> 3,000 -> 3,016 MB at 20 s apart: +1.2 MB a second, about 4 GB an hour, from boot.
#   inference  11.6% of one processor doing nothing; 116 reads/s (348 KB/s). Each beat (1 s) it looks at 396 files (em's folder 181, agent-tools 115,
#              the brain 48); every 5 ms (look_ms) it lists its packet folder for packets nobody sent.
#   diagnostic 10.8% of one processor; 3,352 reads/s, 26 MB/s read, without end (JS; not a core). cortex 0.0%, Idearium 0.9%.
#   inference.database is 23 GB: models' weights 21 GB and engines 2.1 GB, kept there; the beat passes over *.database, so it costs no time.
# FieldPacket (Projects/1-Active/FieldPacket, 12-19, his "this all has to be optional. like a binary or library or module"): one program, each command
#   its own file using only what it uses, 330 KB; and the core's own packet (lang/cie/core/pulse/packet.eg) is the same shape: one micro .eg field,
#   appears whole, read once, gone. What a packet is costs nothing; looking for one every 5 ms does.
# PF1 the cause of cos-core's growth: cos/app/service-host/cos-core.eg's loop (hand-written, CA12 (c)) never gives back a tick's memory. The core's own
#   loop does (core.eg _stay: region_begin once, region_end each beat, "so a core that runs for months holds what it held at first"; native rt.eg
#   "Regions per gate", his 2026-12-02). Smallest piece: the same two words in cos-core's loop, w handed on. Proof: the program as it is and as
#   changed, each on a scratch root with one system (ping), private memory at 10 s and 60 s: as it is grows, as changed stays; the supervisor test as before.
#   Then it goes in place of the running one at COS's next start (the file renamed beside it, the service is not stopped by the coder).
# PF2 to PF4 (router, only what is new, the gate) moved 2026-12-20 to Emerge's core spec, ADDENDUM 2026-12-20 (PF2 to PF4): every core's beat, not COS's.
# PF1 BUILT 2026-12-20 10:47: cos/app/service-host/cos-core.eg, region_begin once and w = region_end(mark, watch.tick(...)) each tick. Measured on
#   scratch roots of nine systems (ping), the two programs side by side, private memory at 15/45/75/105/120 s: as it was 290/162/210/258/290 MB
#   (+1.7 MB a second after the start); as changed 290/98/98/98/98 MB. One system for 25 s showed neither growing: the runtime asks Windows for
#   16 MB at a time, and the live one stepped +16 MB every 10 to 20 s. supervisor.test 6/6 (run from Nexus's folder; from another it cannot
#   read raid/core/systems.eg). The new program is bin/cos-core.exe (built in place, the same bytes as the one measured); the one running is
#   renamed bin/cos-core.exe.before-pf1 and goes on running until COS next starts. Not done: the running cos-core (6328) is the old one, at
#   3.5 GB and +4 GB an hour; the machine's commit limit is 49.1 GB with 17.6 GB committed, so about seven hours. A restart of the computer
#   loads the new one cleanly; a restart of the service alone does not end the old cos-core's systems (C1 open: the service host ends its child),
#   and the new one would start second copies that fail on their ports, as on 2026-12-19 09:37.
# ── THE CORES' DATA 2026-12-20 (his: "the point of the cores is to be portable and self contained. is the data writting to the database") ──
# The rule (a core's data are its own tables; nothing writes into another core's folder) moved 2026-12-20 to Emerge's core spec, ADDENDUM 2026-12-20 (RF8 to RF10).
# MEASURED 10:55-11:02, each system's <name>.database last written, and where it writes instead:
#   inference   inference.database 10:22 today: its ledger (transition, ran, changed, gap, 2 unrouted), its jobs (50) and em's hat are inside. Nearest.
#               brain, em, guardian: written 09:44 (opened by inference's program at boot).
#   cos         cos.database 12-17 03:59. cos-core writes cos/data/supervisor (19 files: systems.json, <system>.state, <system>.ask) instead.
#   cortex      cortex.database 12-16 22:53 (the day it was laid), never since. Writes data/cortex/memory: 1.3 GB, 2,311 files, one per table per process
#               that ever wrote (826 process ids: triggers 368 files, scheduled_tasks 366, event_log 224); read back by joining them all.
#   diagnostic  diagnostic.database 12-16 22:53, never since. Writes data/ledger/diagnostic (72 MB) and data/nexus-client-buffer.
#   raid, versionium, clear-glass: 12-16 22:53, never since. Idearium (a module of raid, no core) writes raid/pipeline/idearium/data (26 entries).
#   The coder's own: tool_record (PG16b, 12-19) writes inference's tool record into cortex's shared store (data/cortex/memory/tool_record.<pid>.jsonl);
#               the hats (kept/home.eg) are kept at "inference/inference.database/hats", a path from Nexus's folder: the hats core moved elsewhere
#               would still write into inference.
# Each system's own piece is in its own spec slot: PD1 inference/hats/spec/hats.spec.eg · PD3 inference/spec/tool-record.spec.eg · PD4 cortex/spec/memory.spec.eg.
# PD2 C1b (his 12-19 "state files should be broken up, like the cores are"): each system's record in cos's database (cos-core's states and asks).
# C3 RF (2026-12-20) moved the same day to Emerge's core spec, ADDENDUM 2026-12-20 (RF8 to RF10): RF1 to RF7 there were his already, built 2026-12-19.
# PF1 LIVE 2026-12-20 11:27: the COS service restarted (from the COS app, 11:26:57; the computer was not restarted). The old cos-core (6328, 5.4 GB) and
#   its systems ended with it; the new one (17380, the PF1 program) started cortex, diagnostic, Idearium (raid) and inference once each, 0 restarts.
#   Its private memory 97.9 MB at 11:29:38 and every 10 s to 11:30:39, unchanged. bin/cos-core.exe.before-pf1 removed (a copy kept in the coder's scratchpad).
# ── HP: THE SUPERVISOR HEARS THE PULSE (2026-12-20). SPEC, then built the same day ──
# James Brooks, 2026-12-20: "so cos ui needs to be fixed. it needs to be empty. then each system is detected from the core eg file. from the pulse.
#   then it integrates using the fingerprint." · "its hardcoded in one of the folders that declares the systems." · "just need the supervisor to hear
#   the pulse. i have been working on making them portable so they don't need to be refactored. or break anything when moved around."
# READ: cos-core (cos/app/service-host/cos-core.eg) knows a system only from raid/core/systems.eg and each folder's compartment.eg (its port written
#   in); it knows one runs only if it started it itself (watch/tick.eg: its own process id). A core started elsewhere, or moved, is not seen, and
#   one already running is started a second time (it fails on its port, 2026-12-19 09:37). Every running core already beats in <root>/.pulse, in a
#   folder named by its fingerprint (Emerge lang/cie/core/pulse/meet.eg), and answers an "is" asked through pulse/reach.eg with its name.
# HP1 HEAR. One unit, cos/supervisor/heard/heard.eg: heard(place, pulse, known) → { cores: [{ fingerprint, name }], known }: the fingerprints that
#   beat, each asked "is" once (reach) and remembered by fingerprint, never asked again while its fingerprint stays (RF9: on need). An "is" writes
#   nothing in the core asked. Not a hello: a hello would put a peers note in its ledger every time.
# HP2 UP BY ITS BEAT. In each tick a system whose core is heard is running, whoever started it and wherever it is: it is not started again. What
#   was heard is kept beside systems.json (heard.json, cos-core's own data). A core heard that no compartment names is said there too, and left.
# Not in HP: the screen (it still lists the compartments; the empty screen filled from the pulse is next), the handshake (RF8), stopping a core
#   COS did not start (a "stop" by the pulse is there in core.eg, not used yet).
# PROOF ASKED: supervisor.test as before; a core running that COS did not start is heard by name and not started again; one that stops beating is
#   no longer heard; the core asked keeps the same ledger before and after; cos-core built again, the running one left as it is.
# HP BUILT 2026-12-20, NOT LIVE: cos/supervisor/heard/heard.eg (HP1), heard/pulse_of.eg (the pulse read from cos/cos.eg's core.begin, nothing kept in
#   the supervisor), watch/tick.eg tick_heard (HP2), decide/step.eg (a system already running is kept as running, so if it ends it is restarted like
#   any other; before, it stayed idle and was never restarted), cos-core.eg (hears each tick, writes cos/data/supervisor/heard.json when who beats
#   changes). Tests: heard.test 3/3 (inference heard by name in about a second, the second look asks nobody, inference's database not written),
#   supervisor.test 7/7 (a heard core not started; started by COS when it stops beating), session-hook decide.test 4/4. cos-core built from it and run
#   on a test root of two systems (cos/data/tests/hp-root-*), inference (beating) and other: inference heard and not started, other started. The
#   running COS service is the PF1 program: the new cos-core goes live when COS's service-host is built (build.cmd) and the service restarted, his to do.
# OPEN: a core COS did not start that stops beating is restarted by COS from its compartment, which is what a supervisor does, but if it was moved on
#   purpose and comes back elsewhere, two would beat under one fingerprint; the screen still lists the compartments (the empty screen from heard.json
#   is next); stopping a core COS did not start (the pulse's "stop").
# ── HR: COS RELEASED WITH THE NEW SERVICE; SETTINGS INSTALL AND REINSTALL (2026-12-20) ──
# James Brooks, 2026-12-20: "okay so release to the compartment os repo" · "like the installer for cos needs to install the new service. the settings in
#   the cos settings need to be able to install, reinstall."
# READ: the last release on Compartment-OS is cos-v0.11.0 (12-03); Nexus built 0.12.0 and 0.13.0 that never went there. Its service installer
#   (Install-COS-service.cmd, kept only in Compartment-OS, 12-07) checks for node and autopilot.js and asks :7799: the node service. The service
#   runs cos-core.exe since 2026-12-16 (cos.service.eg), and cos-core.exe is not rebuilt by any installer. Settings › Startup "Run Nexus as a
#   Windows service" (cos/app/service.js) installs NexusCOS through cos-svc.exe: turned on today it would put the old service beside COS.
# HR1 ONE INSTALLER, in Nexus: cos/app/service-host/Install COS service - double-click me.cmd. Finds the Nexus folder upward; stops and removes
#   NexusCOS and COS if there; builds cos-core.exe from cos-core.eg with the folder's emerge.exe (so what runs is what is in the folder: HP with it);
#   installs COS (emerge.exe cos.service.eg --do install), automatic at boot, started; says the service's status and what the supervisor heard.
#   "quiet" runs it with no pause (for Settings); "remove" takes COS away. Everything to cos\data\service\install-result.txt. No node needed.
# HR2 SETTINGS: "Run COS as a Windows service" runs HR1 (on) or HR1 remove (off) through the one admin approval; "Reinstall the COS service" runs
#   HR1 again. A linked folder without cos.service.eg keeps the old way.
# HR3 RELEASE: cos/app/version.js 0.14.0; Nexus's cos-app workflow builds it; Compartment-OS gets cos/ (subtree) and its release workflow publishes
#   cos-v0.14.0 with HR1 attached.
# HR4 THE INSTALLER IS AN EGX APP (2026-12-20). James Brooks: "we wasted that oppertunity. can you build the new installer with egx.exe. look at
#   emergence.exe" · "my pc has egx" · "egx is litterally built for this. to replace electron."
#   end state   egx.exe opens COS's setup: a window that says whether the service COS is in and running and which cores COS hears; Install, Reinstall
#               and Remove pressed there do it (one admin approval), and the window follows the work.
#   have        egx.exe plays a scene core (a folder: its core, ui/ its face, asked "state" every 2 s); HR1 does the work; Emergence Setup is the
#               look shown (EMG95), drawn by a program of its own.
#   gap         (capability) egx.exe asks a core only chat's send; nothing in a core's face can ask any other hook, and state never looks again.
#   slope       the core is cos/app/service-host/setup/ (laid by core.exe new), one component Service: install/remove start HR1 elevated and do not
#               wait; look reads what HR1 wrote, Windows' answer for COS and heard.json. The face asks look in place of state (EGX: a scene may name
#               its look; a button "ask <Component.hook>"). HR1 stays the one installer: the window runs it, never a second road.
#   attack      the window must never freeze on a 45 s install: the press only starts it; the elevated run's word comes through its result file.
# HR5 COS SETUP, AGAIN: A PRODUCT'S SETUP, BEAUTIFUL, COMPILED; THE SYSTEMS GROUPED (2026-12-20). James Brooks, on HR4's window:
#   "looks bad for what egx can do. for what all emerge can do. emerge is extremely deep like down to the encore. i dont like it. look bad, flat,
#   boring. dont need the hearts beating. make sure it compiles" · "i just want it to install it, and then ask for the data directory for cos',
#   nexus and its data, then optoinal installs. emerge which if checked under it would be emerge sdk, emergentgraphicssdk, pillar sdk, and
#   fieldpacket sdk(coming soon.) which would run the emerge installer, and automatically have the options selected. i think might be made but if
#   not we need to do that." · "i am trying to decouple all the systems so they can be installed one by one. group what ones are needed" · "like
#   i want to make anything that can be a product in nexus copied. like all of nexus is build around each system have many, many uses, and i mean
#   that per core and module. like it needs serious refactoring which is what i was trying to get the core to be able to do. managing the component
#   registry,"
#   MEASURED: HR4's Install never ran (no install-result.txt; COS the old service): the elevated start passed a command line with quotes inside
#     quotes through proc_start, which Windows did not read as meant. No Emerge installer with options exists (Emergence Setup, EMG95, is the
#     Emergence app's). Pillar is Nexus/pillar.
#   THE SYSTEMS, by the code each loads from another's folder (require/use paths, counted 2026-12-20, data and archives left out):
#     on their own now   emerge (lib 9, components 3, pillar 2) · pillar (lib 2, emerge 1) · components (none) · outside Nexus: EGX, FieldPacket
#     COS needs          lib 68, emerge 17, raid 7, inference 2, pillar 1
#     the knot           lib -> cortex 70, inference 58, raid 55, cos 34 · inference -> cos 48, cortex 37, raid 34, emerge 29 · raid -> emerge 103,
#                        inference 41, cos 30, cortex 18: lib, raid, inference and cortex need each other both ways and install only together
#     on top of it       versionium (lib, cortex) · diagnostic (lib, raid, cortex) · guardian (lib, inference, raid, clear-glass) · clear-glass
#                        (lib, inference, cos, emerge, diagnostic)
#     so the groups a setup offers today: Emerge with its SDKs (alone) · COS (with lib and the parts of raid and inference it loads) · Nexus (the
#     knot and what is on top). One by one needs lib to stop reaching up: the refactor he names, per core and module.
#   (a) ONE SETUP, A PRODUCT AS DATA: the setup core says nothing of COS; a product file says its name, its steps, the folders it asks for and its
#       options. COS Setup and Emerge Setup are the one setup with two product files: a product in Nexus copied is a new product file.
#   (b) STEPS: Install (the service COS, as HR1, done by the setup itself, elevated once: it starts itself with admin rights, no command line inside
#       another) · Folders: COS, Nexus, Nexus's data (each with Browse; written where COS reads them) · Optional: Emerge [x], under it Emerge SDK [x],
#       EmergentGraphics SDK [x], Pillar SDK [x], FieldPacket SDK (coming soon, cannot be checked); checked, Emerge Setup runs with those chosen.
#   (c) THE LOOK: EGX's layers under the steps (its nebula and particles, moving), the name large in its faces, the work drawn as it goes. No heard list.
#   (d) COMPILED: built by core.exe build with no error, and played by egx.exe built from the Emerge project's compiler; each build's result said.
#   OPEN (his): what "Nexus's data" folder COS must read (today every system's data/ is inside its own folder); the component registry the core
#       manages, for the refactor (its own spec, after this).
# HR6 (2026-12-20). James Brooks: "its laggy. really laggy. and emerge.exe needs to be built also. to install the basic core. also some things in
#   the emerge folder that should be in pillar."
#   LAG, MEASURED: each ask of the setup core took 1.3 to 2.7 s (its database 22 MB in under an hour: every 2 s look recorded) and egx.exe waited on
#     two every 2 s; with a moving layer it also laid the whole scene out each frame (55% of a core; 5% with no layer). FIXED at both layers: EGX
#     L29f asks a core with no one waiting, one ask (its look) and only while the core says looking (during an install); L29g keeps the laid-out
#     scene until its text, values or window change. Idle now: 15% of a core, the database still, no setup.exe running.
#   EMERGE BUILT: setup-work's install (and its word emerge, alone) builds Emerge from itself three times (carry, em1, em2, em3; the last two the
#     same or it stops), core.exe from make.eg, and the basic core (emerge/core/default). A file is put in only when it differs, the one before kept.
#     Run for real: 20 s; Emerge, carried.eg and core.exe the same as installed (left), the basic core built.
#   PILLAR, READ NOT MOVED: Pillar says it is "the one kernel of primitives" and his 2026-11-06 "it's supposed to be the component registry". In
#     emerge/emerge, things that are a registry, a store, a contract or a shared primitive rather than the language: ide-registry.js (the component
#     registry), jaa-store.js (the JAA tables), event-taxonomy.js, contracts/handshake.js, ide-contract.json, interaction-contract.json, lib/ (15:
#     atomic-write, boundary, bus, commands, ...); inside the core: lang/cie/core/relational/registries.eg, tree/components.eg, tree/primitives.eg.
#     OPEN, his: whether the core's own registry (inside every core) stays the core's and Pillar holds the one shared registry. Moving breaks paths:
#     with the decoupling, not before.
# HR7 (2026-12-20). James Brooks: "okay get the cos ui working so i can actually use nexys"
#   MEASURED: the COS screen (:7797, serve.exe over the manager :7799) said 0 up, 1 down, 8 resting while the COS service (cos-core.exe, since
#     14:08) ran raid (Idearium :4800), cortex (:3748) and diagnostic (:7825). C1 (2026-12-19) made the manager step aside for what cos-core holds
#     but left two holes: its view says "declared" for them, and Boot/Stop are refused ("not started here") instead of asked.
#   HAVE: the session hook's road in the same file (hookAsk writes <name>.ask, hookState reads <name>.state); cos-core reads a plain-text .ask
#     (supervisor/asks/ask_of.eg; proven: read_file of "start" gives "start").
#   SMALLEST (coder's, in the existing C1 code; no new file): coreHolds names the core's system; view() shows cos-core's <name>.state (running → up);
#     start/stop/restart of a system cos-core holds write its plain <name>.ask and say so. Proof: the screen's counts match the running ports, and
#     Boot on a resting system starts it through cos-core.
