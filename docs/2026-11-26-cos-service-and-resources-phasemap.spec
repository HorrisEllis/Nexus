# docs/2026-11-26-cos-service-and-resources-phasemap.spec — the supervisor inside COS's service; the model server's engines beneath it, under the
# resource manager and the load balancer; RAM, SSD, HDD, GPU and CPU given out as needed, measured by sigma and delta; COS never freezes, its
# window floats on top and never throws him off; the model server pulls the smallest capable model.
# author: james-brooks (the ideas and the direction are his; the coder wrote this origin from his words, 2026-11-26)
meta:
  status: "MAPPED 2026-11-26. Nothing built but the two fixes named in found."
  james: >-
    "cos uses a service. why not hook the superviser into it? so then the engines in the model server are beneath it, hooked into the resource
    manager and load balancer. then dynamic allocation for the ram, ssd, hdd, gpu and cpu. sigmas and deltas to measure performance??" · "also cos
    ui needs to float on top, it keeps kicking me off of it. like it needs to stop kicking me off, also refreshing the main page over and over."
    · "make sure nexus is doing this, not you if possible" · on Qwen3-4B and Qwen3-8B: "yes, but i want it to be capable with as little as
    possible"
  found: >-
    The coder's census, 2026-11-26. Kicked off: COS's manager blocked its event loop 119 times in 3 hours (5 to 96.7 s, its own ledger, rule
    supervisor), and the app asked its health with 2 s (cos/app/runtime.js whoRuns), so a busy manager read as "ports in use"; fixed in the app
    (asked again up to 2 minutes while COS's port is held). The stall's cause is not named yet: netstat (0.08 s) and the usage reader (async)
    were ruled out; ledger() reads the whole 4 MB ledger. Stale pid: after his reboot COS adopted csrss (pid 1292) as Idearium (_alive takes
    EPERM for life); fixed: a saved pid is adopted only while it holds the system's port. Both filed with Cortex as failure modes (stale-pid,
    event-loop-stall), with orphan-job (a dead run's model job holding the bridge). Existing: CP6 load balancing, PR4 deltas, PR6 heartbeat
    (docs/2026-11-08-pipeline-canvas-phasemap.spec), cos/manager/resources.js (per-compartment caps, RAID-approved acts), inference/ (the model
    server: llama-server per model, reading Ollama's store).

phases:
  SR1_the_supervisor_is_the_service:
    status: OPEN
    expanded_2026_12_11_clean_stop_an_eg_hook_the_service_asks: >-
      James, 2026-12-11, after the inference door and the Copilot chat server each ignored COS's stop and left COS parked in "restarting" (an OS
      force-kill did not take them down either), asked where the door should live — "bake the door into cos ui or the service?" — and, told the
      door stays inference's by sovereignty and the real bug is that it never stops cleanly: "if you do, make it an eg file hooked into the
      service." The root cause, read in the tree 2026-12-11: an Emerge system only ever SENDS signals (inference/server/server.eg proc_signal(pid,15)
      then (pid,9)); nothing lets it RECEIVE a stop and close its own port. COS's stop is an OS signal the Emerge-built exe does not catch, so it
      hangs; COS waits; the window shows "restarting" forever.
      The clean stop, his way (an .eg hooked into the service): COS's service does not fire an OS kill at a process that ignores it. It asks the
      system through its own drawbridge — a `stop` hook, an .eg file the system serves beside its other routes (the door already serves /health,
      /api/web/*). The hook stops the system taking new work, lets what is in flight finish within a budget, closes its port, and exits; its
      heartbeat stops, so COS's supervisor sees it down with no kill (§5.17 systems announce themselves — a stop is announced too). Only if the
      hook does not answer or the port does not close within the window does the service fall back to the OS signal it sends today. Sovereign
      (the system stops ITSELF; the service only asks — §5.9, one system's stop never reaches into another), Emerge (§17.13), its own file
      (§3.5), reusable by every Emerge system after the door and Copilot.
      The coder's readings, to confirm: (a) the stop hook is a drawbridge route each Emerge system serves (inference/_archive/stop.eg for the door; the
      same shape lifted per system, not one shared process — §5.15); (b) COS's service (cos/manager/supervisor.js stop path) calls it first,
      waits for the port to close or the heartbeat to stop, and keeps the OS proc_signal only as the timed fallback; (c) the window's Stop and
      Restart buttons drive the same service stop, so a door or Copilot update becomes one click (stop clean → rebuild on changed sources,
      inference.eg build_door() → start), no manual exe swap and no stuck "restarting".
      His follow-up, 2026-12-11, after the orphan: "thats why it should hook into the service. then service can kill it. like a sub system or
      using the service as a field or isolated ssubsystem." The guarantee behind the hook, and the root fix: the service is the ONE long-lived
      owner of every system — each hooks into the service as a subsystem (a field, isolated), spawned BY the service and parented to it, never by
      an ephemeral window instance. So the graceful /stop is the first path, and the service's ownership is why a kill always works when the hook
      does not. 2026-12-11's orphan proved the gap: Copilot (pid 11492) was spawned by a COS window instance (pid 16376) that had since died, so
      the running service never owned it and could not stop it (Access denied, even elevated); it had to be killed by hand. The fix is that no
      system is ever spawned by the window: the service (SR1) spawns and owns them all, matching his architecture (docs/architecture-spec,
      "cos.exe supervises the service and systems in nexus"; "each system hooks into the service as a subsystem"). Reading to confirm: the window
      (the app) only ever asks the service to start/stop/restart; it never spawns a system itself, so a closed or crashed window orphans nothing.
    axioms: ["§5.9 sovereignty: a system stops itself; the service asks, never reaches in", "§5.17 systems announce themselves (a stop too)",
             "§5.18 the gate is the file", "§3.5 smallest unit first, its own file", "§17.13 Emerge only"]
    depends_on: []
    files: [cos/manager/service.js, cos/manager/supervisor.js, inference/_archive/stop.eg, inference/_archive/door.eg]
    does: >-
      COS's Windows service is the supervisor's own process: it starts with Windows, owns every system's process and port, and outlives the
      window. The window (the app) is only a view on it: it never starts a second copy and never stops the service by closing. A system is
      stopped by its own `stop` drawbridge hook (an .eg file) that the service asks — it closes its port and exits cleanly; the OS signal is only
      the timed fallback when the hook does not answer (expanded 2026-12-11, "make it an eg file hooked into the service").
    proof: "after a reboot the systems are up before the window opens; closing and reopening the window changes nothing; COS's Stop closes the door through its stop hook and the port is free in under the window, with no OS kill; a door whose hook never answers is killed on the fallback, said"
  SR2_engines_beneath_the_supervisor:
    status: OPEN
    depends_on: [SR1_the_supervisor_is_the_service]
    files: [inference/server/server.eg, cos/manager/resources.js]
    does: >-
      Each model engine (a llama-server per model) is a child of the supervisor, declared like any system, under the resource manager (caps,
      RAID-approved acts) and the load balancer (CP6): a job goes to an engine that has the room; a big model loads only when the room is there
      and leaves when its job ends.
    proof: "two builds and Copilot share the engines without a second model loading past the memory floor; each load and unload is a ledger row"
  SR3_dynamic_allocation:
    status: OPEN
    depends_on: [SR2_engines_beneath_the_supervisor]
    files: [cos/manager/allocate.eg, cos/manager/test/allocate.test.eg]
    does: >-
      RAM, SSD, HDD, GPU (VRAM, layers offloaded) and CPU (threads) given to each engine and system as the work needs them, from the measured
      free amounts: a decision, pure, from { need, free, floor } to { grant, wait, refuse } with the reason.
    examples:
      - 'grant({ ram: 3000 }, { ram: 8000 }, { ram: 2000 }) == { act: "grant", ram: 3000 }'
      - 'grant({ ram: 7000 }, { ram: 8000 }, { ram: 2000 }) == { act: "wait", why: "ram" }'
    proof: "a model that does not fit waits with its reason instead of pushing his PC into paging"
  SR4_sigma_and_delta_per_engine:
    status: OPEN
    depends_on: [SR2_engines_beneath_the_supervisor, ML1_metric_point]
    files: [intelligence/engine-performance.eg, intelligence/test/engine-performance.test.eg]
    does: >-
      Each engine's performance as his measures: sigma, how far this run's tokens per second, time to first token and memory sit from the
      engine's own baseline; delta, the gap between what was asked (the cap, the deadline) and what it gave. They feed the load balancer (SR2)
      and the ladder (which model next).
    proof: "a slowed engine is named by its sigma before a build waits on it"
  SR5_cos_never_freezes:
    status: OPEN
    depends_on: []
    files: [cos/manager/supervisor.js, cos/manager/server.js]
    does: >-
      Name and remove what blocks COS's event loop (119 stalls of 5-97 s in 3 hours): each stall row carries what ran in it (the last route,
      timer and file read), so the cause is the record's, not a guess; then nothing synchronous runs on the loop (the whole-ledger read becomes a
      tail read).
    proof: "a day with no stall over 1 s in COS's ledger"
    expanded_2026_12_04_what_freezes_cos: >-
      His words, 2026-12-04: "We just need to figure out why cos is crashing." · "I got kind of a hunch that the service is fucked up" · "the
      pipeline is everything right now. And getting COS to stop crashing. So let's get it." · "Each system remains in its respective
      compartment. All the data gets tunneled through the executable, through the drawbridge." Measured from COS's own stall and slow-sync rows
      (11-30 to 12-03): 745 min frozen, blocking calls 2% of it, free memory under 20% before every long freeze. Measured by test: on Windows a
      Node process whose stdout pipe is not read blocks whole (2,953 ms for a 3 s pause). COS's manager inherits cos-svc.exe's pipe and copied
      every system's log lines into it; cos-svc.cs writes each line by opening and closing its log file.
    files_expanded: [cos/manager/supervisor.js, cos/app/service-host/cos-svc.cs, cos/app/bin/cos-svc.exe]
    slices:
      a_system_lines_stay_in_their_files: >-
        BUILT 0.60.684: a system with its own log file (MG15) keeps its lines there; COS's manager no longer copies them into its output (the
        service's pipe). The screen still gets them (bus 'line', GET /api/cos/systems/:name/logs); walls still reach the ledger.
      b_the_host_keeps_its_log_open: >-
        cos-svc.cs writes through one open stream, flushed, not an open-write-close per line; rebuilt with build.cmd; the installed copy
        (D:\COS\resources\app\cos\app\bin) replaced while the service is stopped.
      c_restart_only_when_dead: >-
        the host restarts COS when its process is gone or its port is closed, not when it is slow (a kill frees no memory: the systems outlive it).
      d_the_shutdown_sequence: >-
        his, 2026-12-04: "Probably need like a shutdown sequence ... they all wrap up their work ... this is what the fucking rewind engine is
        for ... The supervisor is supposed to supervise, not control." A stop asks COS (more time asked of Windows), each system wraps up and
        saves, the rewind engine saves the state (CP5), systems stop in reverse start order, a job object ends only what is left. A restart or a
        crash hands over (MG15).
  SR6_the_window_floats_and_stays:
    status: OPEN
    depends_on: [SR1_the_supervisor_is_the_service]
    files: [cos/app/main.js, cos/app/runtime.js]
    does: >-
      COS's window can float on top (his setting, on by default), never falls back to the start screen while the service holds its port (built
      2026-11-26: asked again up to 2 minutes), and never reloads the page on its own: a change of code reloads only the screen that changed,
      when he is not on it.
    proof: "a day of builds and restarts with him never thrown off his screen"
  SR7_the_model_server_pulls_a_model:
    status: OPEN
    depends_on: []
    files: [inference/pull.eg, inference/models/models.eg]
    does: >-
      The model server fetches a model itself (a GGUF from its source, its hash checked, stored where models.eg reads), so no other app is
      needed; smallest capable first (his: "capable with as little as possible"): Qwen3-4B (about 2.5 GB) for building and for Copilot, the
      8B only if the 4B fails at understanding people. Each new model is tried on real phases through the pipeline against the current ladder.
    proof: "Qwen3-4B pulled by the model server, served, and its first build's rows set beside the 3b's on the same phase"
order: "SR5 and SR6 first (he is thrown off now); SR7 (the models he said yes to); SR1 → SR2 → SR3, SR4."

# ── ADDENDUM 2026-12-04 — SR5 expanded: nothing runs inside COS without its event in the ledger (his) ──
# James, 2026-12-04, after two freezes at 20:54 and 20:55 UTC (44.3 s and 14.1 s, 7–8 minutes after boot) that the coder could not trace:
# "everything like earlier needs to have an event for the ledger. no mistery scripts or anything running with no anouncement". His laws already
# say it (§5.17 systems announce themselves, §7.8 ledgers not logs, §1.2 nothing fails silently); this is where COS breaks them.
# Found (the coder's census of cos/manager/duties.js and server.js, 2026-12-04): what runs inside COS on its own, and what it leaves.
#   at boot: vitals (a child process), automatic updates, the pipeline sync (+1.5 s), the interrupted runs resumed (+8 s), the loom refresh (+60 s,
#     again every 5 min while it waits), the address push (+5 s);
#   on a timer: the instance snapshot (with a per-pid memory read), the notice check (10 min), the CPU watch (30 s), the address push (5 min),
#     the lattice sweep (10 min, Intelligence's, wired in by duties), the code-moved check (60 s), the system reloads, the console's stream watch.
#   What they leave: lines through log() / console, which COS's service does not keep (no file was written by COS since its boot but
#   memory-baseline.json and the service's own COS.ledger / COS.pulse). So none of them is in cos/data/manager/ledger.jsonl, and a freeze
#   while one runs cannot be traced to it. That is why 20:54 has no cause.
# SR5 grows: every duty, timer, script and child process COS runs is its own entry in COS's ledger: one event when it starts (what, why, by which
# timer or rule) and one when it ends (took how long, how much CPU, what it read or changed, ok or the error), §7.8 one entry at a time. A thing
# with no start event does not run. The stall row then names what was running in it (SR5's first line), from the ledger, not a guess.
# Order, by his order of 2026-12-04 (COS stable first): this before any other COS work. Files: cos/manager/duties.js, cos/manager/server.js (the
# timers), and the announce rule written in Emerge (one part, cos/manager/announce.eg: what an entry must hold; a duty without one refused).
# Proof: a boot and an hour, every timer's start and end in the ledger; a deliberate slow duty shows up by name inside the stall it caused.

# ── ADDENDUM 2026-12-04 — SR5 slice a BUILT (his "Yes, build SR5"); not yet released (0.60.703 waits for his word) ──
# Built:
#   cos/manager/announce.eg (new, Emerge, 3/3 tests; built to cos/manager/eg-build/announce.js): what a duty must say (what, why, by; else
#     refused), its start and end entries (took_ms, COS's CPU while it ran, ok or the error), which duties overlap a stall, and the stall's words.
#   cos/manager/server.js: sup.duty(what, why, by, fn) and sup.dutiesIn(from, to). Each duty's start and end are lines in COS's duties ledger,
#     cos/data/manager/duties/<day>.jsonl, one line each (§7.8; its own ledger, so ledger.jsonl, read whole by supervisor.ledger(), stays small:
#     the coder's choice by §7.8 and his "the smaller we use the less ram"). A duty that fails says so in its end line and goes no further (COS has
#     no unhandled-rejection handler, so a thrown duty in a timer would end COS). The stall row now ends with "ran in it: <duty> (<by>, <s>)…" or
#     "nothing announced ran in it".
#   Announced, each start and end: the update notice check (boot+2 s, 10 min), the CPU watch (30 s), resuming interrupted runs (boot+8 s), the
#     address push to RAID (boot+5 s, 5 min), the pipeline sync (boot+1.5 s, and on a system's spawn or pulse), the code-moved checks for COS and
#     for each system (60 s), the fan-in wiring (boot), the ledger follow, the instance snapshot, the vitals check (its verdict is now the duty's
#     end, a failure its error; before, only a console line), automatic updates armed and each automatic update check (lib/nexus-update.js
#     startAuto deps.around), the loom refresh (its end is the process's exit, about 4 min), and each 10 min lattice sweep
#     (intelligence/lattice/fanin-listener.js startSweep opts.around).
#   Announced once, not per tick: the screen streams (the 1 s state watch, 15 s keep-alive, 200 ms console batches; only while a screen is open,
#     in memory: per tick would be 86,400 lines a day) and the stall detector itself (1 s).
# Tests: announce.eg 3/3; node --check on the four files. Suites run, each failure checked against the committed code: test-autopilot-handover
#   5/7 (AH-01b, AH-04 fail the same on HEAD's duties.js), test-cos-boot-and-deps 3/4 (BD-04, the Automation page's markup, a file not touched),
#   test-nexus-update 8/14 (the same 6 fail on HEAD's nexus-update.js: git archive | tar under sh on Windows), associative-lattice 6/7 (L-006, an
#   ENOENT in its sandbox; it passed 7/7 earlier today; it reads none of the changed files; cause not found, said), system-lattice 7/7,
#   alk-lattice-live 10/10, test-cos-heartbeat 7/7, test-cos-pause 4/4.
# Not yet covered, said: timers inside the systems COS starts (their own processes, their own ledgers), and lib/autopilot-intelligence's wiring
#   (its own report says it no longer starts timers in COS's process; to verify on the live ledger). Live proof: after COS loads this code, a boot
#   and an hour with every duty's start and end in cos/data/manager/duties/, and any stall naming what ran in it.

# ── ADDENDUM 2026-12-04 23:10 UTC — SR5's first finding: the pipeline sync; his "sync using the pulse" ──
# Evidence (SR5 slice a, live since COS restarted itself at 22:04 UTC): in the 4 stalls that were COS's own work (9–10 s of COS's CPU each),
# the duties ledger names one duty every time: "pipeline sync" (PC12, cos/pipeline/index.js sync(), 0.60.517/0.60.522), which ran 47–321 s and
# used 9.5–18.2 s of COS's CPU each run. It runs at boot and on every spawn, resume, pulse or pulse-recovered of Idearium, Clear Glass or Cortex,
# and each time it reads every source whole: 1,326 RAID contracts fetched one by one from Cortex and each converted to a pipeline by COS's Emerge
# (contract-pipeline) before its hash is compared. They collapse by name (sync matches on the pipeline's name): 787 are "Build one phase (you pick
# it): request", 258 "Nexus builds itself (bottom up): request"; COS's engine lists 1 RAID contract pipeline. Of 31 pipeline runs on record, none
# is of a converted contract. Also on record now: the vitals check fails at each boot, "2 of 9 fixes have REGRESSED" (before SR5, a console line).
# James, 2026-12-04, told the above: "sync using the pulse. why is it converting the contracts. has it done any?"
# Readings, to confirm with him (the coder's):
#   "sync using the pulse": each system's beat (emerge/kinds/pulse.eg, PR4) carries a digest of its own pipelines (one short hash); COS syncs a
#   system only when that digest changes, and only that system. No sync on a pulse-recovered or a spawn by itself; nothing polled (§5.17).
#   Why the contracts are converted: PC12, his 2026-11-13 "clearglass pipelines, raid pipelines, idearium, all of them in cos." The coder's
#   reading then was "every RAID contract, converted ahead"; none has been run. The alternative, his to choose: RAID's contracts listed in COS
#   from RAID's own route, and one converted only when he opens or runs it.
