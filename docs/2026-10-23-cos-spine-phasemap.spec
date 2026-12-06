# COS is the spine: every system a compartment, a version is the whole system state, the registry is the bridge, rebuild from the spec (2026-10-23)

origin: >-
  James, 2026-10-23: "Okay, so COS would be the spine, right? It would be the orchestrator, right? Each system, a compartment ... use the
  component registry as an event bus and bridge to the back end of the compartment, whether it's an operating system's SSH connection or the
  server.js of one of the systems ... each compartment as the rewind engine, right? The snapshot system ... a load balancer ... spawn and
  despawn systems ... individual performance throttling ... compartments can branch to benchmark versions of systems. They could run in
  parallel." · "Because the component registry is the spine for each system, then it would also be the bridge for each compartment." ·
  "Versioning could be actual system states. And then that means testing new versions each new version, right? This would make the testing
  environments fucking immensely easier ... we can use the spec, the .spec, as a template to rebuild a system. Since that's what it's for."
  The design is his; the census, the join over what exists, and the phase cut are the coder's.

status: MAPPED 2026-10-23 — spec cos/spec/cos-spine.spec (compiles at full depth). Nothing built.

## Ground truth (the spec's `census:`, read 2026-10-23)
- Ten systems already declare themselves as compartments (<system>/compartment.json, nexus.compartment/1: compartmentId, entry, port,
  healthUrl, data, spec, dependsOn).
- Files: idearium/repo/snapshot.js commits a repo's state to Versionium (full copy then verified deltas) with the registry's four parts.
- Machines: QEMU overlays (base image then changed blocks), qemu-img disk snapshots, live checkpoints (savevm) with rewind (vm-control.js).
- Running: process-runner, the watchdog (alerts, not caps), COS app runtime (COSA3 built); the Debian machine provisioned (testenv T1–T7).
- Contracts: the orchestrator's handshake verifies each system's /api/contract and keeps a trust map.
- Mapped elsewhere, built on here, not repeated: snapshot-compartments SN0–SN4 (one branch mechanism, open a snapshot as a compartment, run
  in parallel, RFR2 benchmarks); compartment-environment CE1–CE7 (the Debian machine, the handshake, the terminal); infrastructure-spine
  IN3/IN6 (the registry as the spine, the systems onto it).

## Readings, the coder's (to confirm where marked)
- "Versioning could be actual system states": a version is one record over the Versionium commit (files) and the QEMU snapshot (machine),
  with the registry and the spec it stands on. His answer to the coder's question, taken as confirmed.
- "hook into the actual threads ... a PID instance or into the actual IO": COS owns each compartment's process tree, to measure and cap it
  (Job Objects on his Windows PC, cgroups on Linux, QEMU -m/-smp for machines), not reaching inside a running program's threads. To confirm.
- "It would be the orchestrator": COS uses the orchestrator's contract handshake through its route (§8.6); whether the orchestrator system
  itself moves into COS is his call. To confirm.

decisions:
  CS_D1_registry_is_the_bridge:
    chosen: "one registry: read from inside a system as its spine, from outside as the bridge to its compartment; no second protocol"
    by: "his, 2026-10-23 (quoted in origin); recorded first in the infrastructure-spine map's addendum"
  CS_D2_a_version_is_the_whole_state:
    chosen: "a CompartmentVersion joins the existing Versionium commit and the existing QEMU snapshot under one id; neither copied into the other"
    by: "his, 2026-10-23: \"Versioning could be actual system states\"; the join is the coder's, by his axioms §8.6, §10.3"
  CS_D3_the_spec_rebuilds_the_system:
    chosen: "a rebuild compiles the system's spec and builds it into a new compartment, then compares registries; drift is listed"
    by: "his, 2026-10-20 (the spec is the rebuild contract) and 2026-10-23; REVERSIBILITY: never over the running system"
  CS_D6_every_project_a_compartment:
    chosen: "every imported project and every new specced-and-phased project is a new compartment that gets built; versions are snapshots of each project's or system's states; each hat binds its agent to the compartment"
    by: "his, 2026-10-23 (addendum below)"
  CS_D7_sovereign_first:
    chosen: "a system is opened and closed by COS only after it is sovereign (its own data, no other system loading its code: DB6), on its own registry with its event bus and interaction contract (DB16, DB4, DB5), in its own compartment (DB11); the lowest-friction systems first"
    by: "his, 2026-10-23: \"Dont they need to be sovereign first? Then hooked into their own component registry for the event bus, and interaction contract\" — the same precondition DB11 states"
  CS_D8_raid_home:
    superseded_2026_12_03: >-
      His, 2026-12-03, asked whether RAID should have been its own system or consolidated into COS with the orchestrator, supervisor, pipeline
      and automation engine: "i want all of raid in cos. i see no benifit of half of it in cortex." The split below (always-on half in COS,
      reasoning half opened from Cortex) is superseded: all of RAID leaves Cortex. Read with his 2026-11-14 "yes compartment" (CS11): RAID is
      one compartment in COS, its own drawbridge, registry, routes, data, supervised and started first by COS, every system's wires ending at
      it; nothing of RAID stays in cortex/core/raid (archived, §0.3). Cortex keeps the books by route (his 2026-11-09). The reading that "in cos"
      means a compartment COS runs, not code merged into the supervisor, is the coder's, to confirm.
    chosen: "RAID's always-on half (queue, contracts, gates, revert, routing) lives in the COS exe, moved last when its callers are on its route; its reasoning half (RQ27) is opened on demand; RAID's routing becomes the load balancer"
    by: "his, 2026-10-23 (\"Then what if we moved RAID to the primary application ... the actual exe ... a load balancer as well\"; \"Yes do it\" to the order). Answers request-spine decision_raid_home (2026-10-12, open) with a fifth choice"
  CS_D4_caps_by_the_os:
    chosen: "caps are applied by the OS or the hypervisor and read back; what cannot be enforced is said"
    by: "his axioms §1.2, §0.1; the 'hook in' reading above is to confirm"

  # ── 2026-10-24, his answers (see the ADDENDUM at the end for the context) ──
  CS_D9_cli_inside_nexus:
    chosen: "lib/cli → lib/nexus/cli"
    by: "his, 2026-10-24: \"yes to inside.\" (asked: lib/nexus/cli, or keep lib/cli)"
  CS_D10_cockpit_home:
    status: "OPEN, to confirm"
    asked_back: "his, 2026-10-24: \"cockpit becomes brainos?\" (asked: its name inside idearium, cockpit or forge-ide)"
    readings: >-
      The coder's two readings: (a) cockpit's back end (forge-ide per its own spec: cli, core, live, pipeline) becomes BrainOS's back end,
      under BrainOS's UI (lib/ui/brainos, "the ui floating on top"); (b) the folder is renamed brainos. He asked it as a question, so it waits
      on his answer.
  CS_D11_warp_is_a_system:
    chosen: "emerge integrates with warp, and the two are one system (the 16th): warp"
    by: "his, 2026-10-24: \"yes move emerge and integrate with warp and make it as system.\" Supersedes CN_D2 (\"1. moved to lib?\", warp as a lib primitive) by his later word; CN_D2 is kept (§0.3)."
    reading_to_confirm: >-
      The coder's reading, by his axioms (DB0a primitives are kernel; DB0b only routes between systems): a system is reached by route, but
      Event/Gate/Stream/StreamLog are used in-process by every system. So one copy of those primitives stays in core (lib/siso, from the four
      copies), and the warp system is warp's dispatch, crystallizer and benchmarks with emerge's runtime (core/, chunk/, codegen, kernel). Its
      name: "warp" (the coder's). To confirm.
  CS_D12_spec_compiler_and_ide_to_idearium:
    chosen: "emerge's spec compiler (lib/emerge/compiler, SPEC_COMPILER.spec) and its IDE (emerge-ide.js) move to idearium"
    by: "his, 2026-10-24: \"the nspeccompiler and ide can move to idearium\""
  CS_D13_changelogs_to_versionium:
    chosen: "the 442 CHANGELOG-*.md move to versionium"
    by: "his, 2026-10-24: \"versionium\" (asked: docs/changelogs, the coder's recommendation, or versionium). The coder's recommendation was docs; his call is versionium."
    design_by_the_axioms: >-
      Core must not reach into a system (the ratchet refuses it). So the release tooling that is version work moves with them: lib/release-notes.js,
      lib/nexus-releases.js, lib/release-version.js, lib/checks/ck-253-versions.js and scripts/release-zip.js. Core's censuses
      (lib/phase-census.js, lib/spec-census.js, lib/context-atlas.js, lib/readme-generate.js) read them through versionium's route.
  CS_D14_autopilot_to_orchestrator:
    chosen: "lib/nexus/autopilot.js → orchestrator/autopilot.js, still its own process"
    by: "his question, 2026-10-24: \"what about moving autopilot ot the porchastrator folder?\"; the coder recommended yes. Recorded as DB23 in the drawbridge map; phased here."
  CS_D15_cos_is_the_service_nexus_a_project_it_runs:
    chosen: >-
      COS is the Windows service (and, later, the operating system), not Nexus: the service is COS's own supervisor, its settings and logs in
      COS's folder; Nexus is one project COS runs, as any other. Every system is a compartment isolated from the rest, reached only through its
      drawbridge, wherever it runs; RAID and COS carry the traffic between them; COS is the orchestrator that starts, balances, moves and
      migrates them, so each application is portable and managed: automated, piped, sandboxed. Supersedes CA4's "Nexus's headless part runs as
      the Windows service NexusCOS" (docs/2026-11-02-cos-the-application-phasemap.spec) for what the service is.
    by: >-
      his, 2026-11-30. Found that day: the service NexusCOS ("Nexus (COS supervisor)") is COS's cos-svc.exe running Nexus's lib/nexus/autopilot.js,
      its service.json in Nexus's data folder. He: "also cos was supposed to be the service not nexus" · asked whether he meant the name or COS
      running Nexus as a project: "yeah. like cos is going to be beginning to the operating system. another consiqunce of the draw bridge is
      having the systems spread out communicating using raid and cos. like cos is the orchastrator. i feel like each system can be a compartment
      isolated from the rest. connected through the draw bridge. They can be anywhere. using cos to move and migrate. think how powerful that is.
      each application in a opperating system portable and managable. automation. pipeline, isolated sandboxed. you name it"
    road: >-
      Already phased here, in order: CS12 (every system on its drawbridge: 159 crossings measured 2026-11-29, to 0), CS4/CS9 (every system and
      project a compartment), CS11 (RAID in COS's exe, CS_D8), CS7 (spawn, despawn, balance); then the service switch (COS's supervisor out of
      the Nexus repo, the service renamed COS, its config in COS's folder) and migration (a compartment moved between machines through COS).
      The coder's reading of the order, for his yes: the switch cannot come before CS12, since today COS's manager lives in nexus/cos/ and 87
      crossings reach into it.
  CS_D16_cs12_doors_built_in_emerge:
    chosen: >-
      CS12's crossings are closed by building each system's door in Emerge (the pipeline's "Build one phase" builder writes Emerge), one system
      at a time, not by moving the existing JavaScript with the refactor tool: the same work then also moves that system off Node toward
      emerge.exe (his "replace node.exe"). The refactor tool (RF0–RF2) stays for what is only a move.
    by: >-
      his, 2026-11-30, asked "each door in Emerge" or "the refactor tool on the pipeline": "highest leverage." The coder's reading of the higher
      leverage: the Emerge door, for the two goals it serves at once (decoupled and off Node) and because the pipeline already builds Emerge.

phases:

  CS1_a_version_is_a_system_state:
    layer: foundation
    status: "SUPERSEDED 2026-11-01 by CP5_states_rewind_versions in docs/2026-11-01-the-compartment-phasemap.spec (his "just dont have redundancy. like each compartment should be all of it."); the text below is kept"
    status_before: OPEN
    depends_on: [CS_D2_a_version_is_the_whole_state]
    files: [cos/spine/version.js, idearium/repo/snapshot.js, cos/workspace/vm-control.js, cos/compartment/qemu-runtime.js, versionium/lib/files.js]
    spec: cos/spec/cos-spine.spec
    blocks: [MOD-CS-VERSION]
    does: >-
      (Graphed 2026-10-23: no new crossing. COS reaches the files part through Idearium's POST /api/repos/:uuid/snapshot, never by requiring
      idearium/repo/snapshot.js — designed out before code, per DG2.)
      take / list / get / restore a CompartmentVersion: files through the existing repo snapshot, the machine through the existing checkpoint
      or disk snapshot (or none, said), the registry and spec hashes; restore takes a version of now first. Route /api/cos/versions, command
      `cos version`.
    proof: a process compartment's version restored byte for byte; a machine compartment's files and machine back to the same tag (where QEMU runs)

  CS2_test_every_version:
    layer: integration
    status: "LATER — an idea, shelved 2026-11-07 (his: 'Those are all top of my head ideas'; the door is one idea, docs/FRAMEWORK-THREADS.md T8; picked up by the system that owns it: each system its own door, docs/2026-11-07-phases-are-ideas-phasemap.spec PIC0); was: OPEN"
    depends_on: [CS1_a_version_is_a_system_state, SN1_open_a_snapshot_as_a_compartment, CP5_states_rewind_versions]
    files: [cos/spine/test-version.js, cos/testenv/index.js, cos/workspace/index.js]
    spec: cos/spec/cos-spine.spec
    blocks: [MOD-CS-TEST]
    does: >-
      Each new version opened as its own compartment (SN1's lazy branch), its own tests run there, the result recorded on the version, the
      branch closed. Branches in parallel and their benchmarks are SN2–SN4's, run over these versions.
    proof: yesterday's version tested in its branch while today's keeps running; nothing left behind

  CS3_the_registry_is_the_bridge:
    layer: integration
    status: "OPEN — picked up 2026-11-07 for the wiring harness (idearium/spec-engine/templates/wiring-harness.spec; his 'The wiring harness' · 'spec it.'); LATER — an idea, shelved 2026-11-07 (his: 'Those are all top of my head ideas'; the door is one idea, docs/FRAMEWORK-THREADS.md T8; picked up by the system that owns it: each system its own door, docs/2026-11-07-phases-are-ideas-phasemap.spec PIC0); was: OPEN"
    depends_on: [CS_D1_registry_is_the_bridge, IN3_registry_is_the_spine, CE3_the_handshake, DB16_a_registry_for_each_system, CP1_the_machine_and_its_door]
    files: [cos/spine/bridge.js, orchestrator/lib/contract-handshake.js, idearium/repo/snapshot.js]
    # files grew 2026-11-07 (the harness, .eg per §17.13): cos/spine/bridge.eg (MOD-COS-BRIDGE)
    spec: cos/spec/cos-spine.spec
    blocks: [MOD-CS-BRIDGE]
    does: >-
      link(from, to) reads the target's registry contract and verifies it through the orchestrator's handshake; call() sends only what the
      contract declares; a server.js system and a Debian machine are bridged the same way.
    proof: a declared route passes, an undeclared one is refused before sending, naming the contract and its hash

  CS4_every_system_a_compartment:
    layer: backend
    status: "LATER — an idea, shelved 2026-11-07 (his: 'Those are all top of my head ideas'; the door is one idea, docs/FRAMEWORK-THREADS.md T8; picked up by the system that owns it: each system its own door, docs/2026-11-07-phases-are-ideas-phasemap.spec PIC0); was: OPEN"
    depends_on: [CS4a_cos_boots_alone, CS3_the_registry_is_the_bridge, CS_D7_sovereign_first, DB6_move_the_crossings, DB16_a_registry_for_each_system, DB4_one_bus_per_system, DB5_the_handshake_for_every_system, DB11_cos_compartment_per_system]
    files: [cos/spine/systems.js, cos/compartment/process-runner.js, cos/watchdog/monitor.js, cos/app/runtime.js]
    spec: cos/spec/cos-spine.spec
    blocks: [MOD-CS-SUPERVISE]
    does: >-
      COS starts alone (his decision, addendum below). Each system is opened when something needs it: read from its .spec (compartment.json is the
      derived cache), its dependsOn opened first, health from its healthUrl, watched; closed when idle by his rule. A system already running is
      adopted by its port. Route /api/cos/systems, command `cos systems`.
    proof: COS boots with no system running; asking Idearium for work opens Idearium and what it depends on, and nothing else
    picked_up_2026_12_04: >-
      Status read as OPEN from 2026-12-04 (his): "Guardian is only needed when providers are which needs clearglass. So neither are needed for the
      pipeline. Okay. Only the model running should be loaded. That's why the pipeline needs to understand what's needed from the systems. Or
      raid does. Like I said. A dag. Which is system wide. Idearium has all of this. I told you that. Economy. Tokenizer. What model at what gate.
      This is emergence. Understanding the conditions to create an outcome." · "Yes" (to starting with step 1). Found first (SR5 note): COS
      froze 745 min from 11-30 to 12-03, free memory under 20% before every long freeze, the hour after a start the worst (every system loaded).
    files_expanded: [guardian/compartment.json, clear-glass/compartment.json]
    slices:
      a_not_at_boot: >-
        BUILT 0.60.683: Guardian and Clear Glass onDemand (their compartment.json); COS's supervisor already skips onDemand systems at boot and
        opens one when touched or named by a pipeline step (the automation resolver). Copilot stays always on (his 2026-11-17).
      b_each_node_names_its_needs: >-
        Each DAG node says the systems and the model it needs and how much context, worked out by Idearium (the economy EC0-EC11, the tokenizer,
        the ladder PC22/PC17/EMB2), so nothing is loaded that no node needs.
      c_raid_opens_before_the_gate: >-
        RAID opens what a gate needs before it runs (CS7, CS11: RAID's routing is the load balancer) and refuses a model that does not fit,
        taking the next rung; idle stop closes it after.

  CS4a_cos_boots_alone:
    layer: foundation
    status: "LATER — an idea, shelved 2026-11-07 (his: 'Those are all top of my head ideas'; the door is one idea, docs/FRAMEWORK-THREADS.md T8; picked up by the system that owns it: each system its own door, docs/2026-11-07-phases-are-ideas-phasemap.spec PIC0); was: OPEN"
    depends_on: [CS_D7_sovereign_first, COSA3_run_and_supervise, MG17_autopilot_hands_over]
    files: [cos/spine/boot.js, cos/app/runtime.js, lib/nexus/autopilot.js, cos/compartment/process-runner.js]
    spec: cos/spec/cos-spine.spec
    blocks: [MOD-CS-BOOT]
    does: >-
      The first step of his order (lowest friction): COS starts alone; Cortex, with RAID inside it unchanged, is opened as the one
      always-open core compartment; every other system opens when asked for once it is sovereign, and until then with the core set (said).
      All-at-once spawning at boot stops. No code moves.
    proof: COS boots; Cortex opens; nothing else opens until asked; a request for Idearium opens it

  CS5_caps_per_compartment:
    layer: backend
    status: "LATER — an idea, shelved 2026-11-07 (his: 'Those are all top of my head ideas'; the door is one idea, docs/FRAMEWORK-THREADS.md T8; picked up by the system that owns it: each system its own door, docs/2026-11-07-phases-are-ideas-phasemap.spec PIC0); was: OPEN"
    depends_on: [CS4_every_system_a_compartment, CS_D4_caps_by_the_os]
    files: [cos/spine/caps.js, cos/compartment/qemu-runtime.js]
    spec: cos/spec/cos-spine.spec
    blocks: [MOD-CS-CAPS]
    does: >-
      CPU, cores and memory per compartment: a Job Object on Windows, a cgroup v2 slice (or prlimit) on Linux, -m/-smp for a machine; read back
      from the OS. Disk (a machine's image size) and network said as not enforced until a later phase.
    proof: a capped process compartment is held to its memory by the OS on the platform the test runs on; the read-back matches

  CS6_rebuild_from_the_spec:
    layer: integration
    status: "LATER — an idea, shelved 2026-11-07 (his: 'Those are all top of my head ideas'; the door is one idea, docs/FRAMEWORK-THREADS.md T8; picked up by the system that owns it: each system its own door, docs/2026-11-07-phases-are-ideas-phasemap.spec PIC0); was: OPEN"
    depends_on: [CS1_a_version_is_a_system_state, CS4_every_system_a_compartment, CS_D3_the_spec_rebuilds_the_system, CP5_states_rewind_versions]
    files: [cos/spine/rebuild.js, cos/spine/version.js, cos/workspace/index.js, lib/emerge/compiler/kg-builder.js, lib/emerge/compiler/phase-specs.js]
    spec: cos/spec/cos-spine.spec
    blocks: [MOD-CS-REBUILD]
    does: >-
      (Graphed 2026-10-23: COS asks Idearium to compile and build through its routes — the repo phase build and POST /api/repos/:uuid/chunk —
      and reads the rebuilt registry from the snapshot it takes; it does not require emerge. Designed out before code, per DG2.)
      A system's spec compiled (refused below depth 1.0, with its gaps) and built into a new compartment, indexed, its registry's four hashes
      compared with the version's; each differing part listed as the drift between the spec and the system.
    proof: a small system rebuilt from its spec matches its version's registry, or names each difference

  CS7_spawn_despawn_and_balance:
    layer: backend
    status: "LATER — an idea, shelved 2026-11-07 (his: 'Those are all top of my head ideas'; the door is one idea, docs/FRAMEWORK-THREADS.md T8; picked up by the system that owns it: each system its own door, docs/2026-11-07-phases-are-ideas-phasemap.spec PIC0); was: OPEN"
    depends_on: [CS5_caps_per_compartment, CS11_raid_in_the_exe]
    files: [cos/spine/scale.js, cos/spine/systems.js, cos/spine/bridge.js]
    spec: cos/spec/cos-spine.spec
    blocks: [MOD-CS-SCALE]
    does: >-
      Replicas of a system from the same version on their own ports, a request to its name sent to the least loaded healthy one, idle replicas
      despawned by his rule; a system whose data cannot be shared is refused replication, said.
    proof: two replicas of a stateless system share load; one stopped, traffic goes to the other
    expanded_2026_11_06: >-
      His "also the load balancing options, like should be immensely extensive settings for cos, since its all of nexus": every rule of the
      balancer is a setting with its layer (CP7): the strategy (least loaded, round robin, weighted, by priority), the replica bounds, when to
      spawn and despawn (load, memory, idle), what RAID may do by itself and what it proposes, and per-compartment overrides. Each shown on
      the Resources page's Balancing panel (0.60.411, a placeholder today).

  CS9_every_project_a_compartment:
    layer: integration
    status: "SUPERSEDED 2026-11-01 by CP9_cos_and_idearium_one_link in docs/2026-11-01-the-compartment-phasemap.spec (his: compartments in COS become nested repos in Idearium; one link both ways); the text below is kept"
    status_before: OPEN
    depends_on: [CS4_every_system_a_compartment, CS1_a_version_is_a_system_state, CS_D6_every_project_a_compartment, CP5_states_rewind_versions]
    files: [cos/spine/projects.js, idearium/repo/index.js, lib/cos-bridge.js]
    spec: cos/spec/cos-spine.spec
    blocks: [MOD-CS-PROJECTS]
    does: >-
      Every import and every new specced-and-phased project gets its compartment under its repo's id, declared by its .spec, with its first
      version; existing repos get one on first open. Idearium reaches COS through lib/cos-bridge.js, as it does today.
    proof: importing a zip makes a repo, its compartment and its first version under one id

  CS10_hats_bound_to_the_compartment:
    layer: integration
    status: "LATER — an idea, shelved 2026-11-07 (his: 'Those are all top of my head ideas'; the door is one idea, docs/FRAMEWORK-THREADS.md T8; picked up by the system that owns it: each system its own door, docs/2026-11-07-phases-are-ideas-phasemap.spec PIC0); was: OPEN"
    depends_on: [CS9_every_project_a_compartment, CS5_caps_per_compartment, CS3_the_registry_is_the_bridge]
    files: [cos/spine/hat-bind.js, lib/repo-hat.js, lib/hat-forge.js, lib/repo-agent.js]
    spec: cos/spec/cos-spine.spec
    blocks: [MOD-CS-HAT]
    does: >-
      A hat's file and command tools run inside its compartment (directory, caps, or machine), so the hat's stated "capability boundary, not a
      filesystem jail" becomes an enforced one; another compartment is reached only through the registry bridge.
    proof: a repo hat's run_command writing outside its compartment is refused or lands inside it, never outside

  CS11_raid_in_the_exe:
    layer: backend
    status: OPEN   # picked up 2026-11-13, his: "moves into cos. i feel like." (was: LATER, shelved 2026-11-07)
    status_previous: "LATER — an idea, shelved 2026-11-07 (his: 'Those are all top of my head ideas')"
    depends_on: [CS4_every_system_a_compartment, DB6_move_the_crossings, IM6_cortex_unclumped, CS_D8_raid_home]
    files: [cos/raid/index.js, cos/raid/store.js, cos/raid/routes.js, cos/app/desktop/main.js, cortex/core/raid/router.js, cortex/core/raid/worker.js, cortex/core/raid/officiator.js]
    spec: cos/spec/cos-spine.spec
    blocks: [MOD-CS-RAID]
    expanded_2026_11_14: >-
      Asked whether RAID's code lives inside COS's folder or RAID is its own compartment that COS runs and every system wires into, James,
      2026-11-14: "yes compartment". His shape the same day (RD9 decided_2026_11_14_topology and _wiring, docs/2026-10-13-projects-raid-and-gates-phasemap.spec):
      "the hub/raid in the center, cos above that, then each system/compartment stems or branches off of raid" · "each systems wires branch from
      the hooks (drawbridge) to raid". So RAID leaves Cortex as its own system and compartment, not into COS's folder: its own folder with its
      own server.js, component registry (drawbridge), routes, command rows, events and data (AXIOMS §5.9, §5.15, §5.16), supervised by COS
      like every system, and the hub every system's wires end at. The files above (cos/raid/*) are superseded by that folder; the coder reads
      its name as raid/ at the top level (to confirm). Cortex keeps the books (his, 2026-11-09): RAID's decisions are booked with Cortex by route.
    does: >-
      The last step of his order: once every caller reaches RAID by its route (DB6; 25 files load it in-process today, 50 tests) and its
      tables are its own (IM6; data/raid 168 files), RAID's always-on half moves into the COS app's process and serves the same /api/raid/*
      routes; the reasoning half (RQ27) is opened on demand. RAID weighs live compartment load, so it is the load balancer (CS7 rides on it).
      cortex/core/raid archived (§0.3).
    proof: with Cortex closed a routing decision is still made from COS; of two fit agents the less loaded is chosen and said
    expanded_2026_12_03_all_of_raid: >-
      His, 2026-12-03: "i want all of raid in cos. i see no benifit of half of it in cortex." (CS_D8 superseded_2026_12_03). Why it matters,
      measured 2026-12-02: RQ2's pipeline could not run while Cortex was down ("RAID unreachable ... ECONNREFUSED"), so RAID inside Cortex
      makes every routed request depend on Cortex (§5.15 rule 3). Read 2026-12-03: cortex/core/raid is 25 files, about 6,200 lines, its tests;
      89 files outside it reach it (lib 33, cos 18, guardian 9, loom 6, idearium 5, cortex 4, copilot 4, clear-glass 3, orchestrator 3,
      intelligence 2, diagnostic 1, architect 1), some by route (/api/raid/*), some by require; 57 tests. The order, every caller working at
      each step: (a) raid/ as its own compartment: compartment.json, server.js serving the same /api/raid/* routes, its drawbridge (registry
      read from its contract), declared to COS and started first; (b) cortex/core/raid moved to raid/core by git mv (history kept), Cortex's
      /api/raid/* forwarding to RAID while callers move, said on every forward; (c) callers by route re-pointed through COS's resolver
      (nexus://raid), callers by require moved to the route (DB6) or, inside RAID, to the moved path; (d) RAID's tables (JAA raid_* in
      cortex/memory, data/raid) moved into raid/data (IM6); Cortex books RAID's records by route; (e) Cortex's forward and cortex/core/raid
      removed, archived. Pipeline, supervisor and automation engine are COS's already (cos/pipeline, cos/manager, cos/automation); the
      orchestrator's remains are read and retired into COS as their own step.

  CS8_the_cos_screen:
    layer: ui
    status: "LATER — an idea, shelved 2026-11-07 (his: 'Those are all top of my head ideas'; the door is one idea, docs/FRAMEWORK-THREADS.md T8; picked up by the system that owns it: each system its own door, docs/2026-11-07-phases-are-ideas-phasemap.spec PIC0); was: OPEN"
    depends_on: [CS2_test_every_version, CS5_caps_per_compartment, CS7_spawn_despawn_and_balance]
    files: [cos/app/desktop/spine.html, cos/app/desktop/spine.js, cos/app/controller.js]
    spec: cos/spec/cos-spine.spec
    blocks: [MOD-CS-UI]
    does: >-
      The COS window's Systems, Versions and Links: each compartment's state, process, memory, CPU and caps; take, test, restore and branch a
      version; replicas. Co-pilot in it through the same `cos` commands. (Each phase above ships its route and command; the screen gathers
      them here — said, per the order of delivery.)
    proof: in Clear Glass, a version taken and restored from the screen

  CS12_every_system_on_its_drawbridge:
    expanded_2026_12_06_the_core_file_and_bundled_components:
      james: >-
        "raid is the routing system. the pipeline is the work surface for the system. like each step one by one. i need copilot working for the
        chat tunnel end point and the models working. then i want all the new pipeline additions from the last two days added into the process.
        everything need to be wired into the drawbrige. i want the pipeline able to do that. automate it in the pipeline. anything you can have
        the agents doing do it. like i need a dedicated agent for raid that is always loaded so i can talk to it. and i need everything explicit
        in the copilot chat. egx created one. and make sure the tunnel connects. thats the point of the drawbridge which will eventually be a
        part of the .eg core for each system. then the components for each module can also have a core eg file. all of the components wire in
        through the main core file. crf-cie-eg becomes the drawbridge inside the core. all eg files should be using it already. also the
        component registry for all the commands and api routes are to each system a single source of truth. also a map for other systems thats
        why we could also have each component bundled with its command, events, tools, schemas, ui elements. to make it more fluid and dynamic." (2026-12-06)
      his_order: >-
        (1) Co-pilot working for the chat tunnel and the models working (0.60.738: the tunnel is up behind his Cloudflare Access sign-in; the
        chat answers; one model on the card, PG4; the front door native, W5; still about 3 minutes a reply, the recall blocking Cortex: W5's
        expansion). (2) The pipeline additions of 2026-12-05 and 06 into the process. (3) Everything wired into the drawbridge, done by the
        pipeline, step by step, the agents doing what they can. Alongside: a dedicated RAID agent always loaded to talk to; everything explicit
        in the Co-pilot chat ("egx created one": to read with him, which one EGX made).
      does: >-
        The drawbridge's final form, his: each system's .eg core file holds its drawbridge (CRF-CIE-EG inside the core); each module's components
        may have a core .eg file of their own, wired in through the system's main core file; every .eg file uses it. The component registry,
        each system's own, is the single source of truth for its commands and API routes, and the map other systems read; each component is
        bundled with its command, events, tools, schemas and UI elements. Readings to confirm with him: "the .eg core" as each system's
        <system>.eg (inference.eg today holds its hooks; compartment.eg its declaration), and "egx created one" (a chat EGX made, or a core file).
      not_yet: everything after (1)
    expanded_2026_12_06_clear_glass_first:
      james: >-
        "clearglass should be first. then cos. every system needs a drawbridge which will be crf-cie-eg inside of the emerge.eg." (2026-12-06)
        · the same day: "orchastrator is retired." · "each system needs to be portable and constained in its compartment." · "the drawbridge is
        meant to make stuff like this easy to move around" · "also the data folder needs to go."
      order: "his, superseding the order above for these two (§8.8, the newer wins; the earlier kept, §0.3): Clear Glass, then COS, then the rest"
      the_drawbridge: >-
        His: each system's drawbridge is CRF-CIE-EG (his name: the component registry, event bus and interaction contract as one, CIE-EG, judged
        by his constraint relational field), inside emerge.eg, the core each system is planted from (MG2). emerge.eg does not exist yet
        (Emerge's docs/the-core.eg, open); inference.eg and cli.eg are the nearest built shape today (a component with in and out hooks, reached
        through COS's POST /api/cos/systems/:name/hook/:hook). The reading to confirm with him: whether emerge.eg is built first, or Clear
        Glass's drawbridge first in that shape and planted into emerge.eg when it exists.
      clear_glass_census: >-
        2026-12-06, read from the code (require lines and calls to :9000; the ratchet's own test SB-06 and its baseline): OUT to other systems:
        cos (src/rewind/engine.js → cos/vault/crypto.js, keyring.js; src/downloads/artifact-chat-index.js → cos/cli/commands/create.js,
        archetype.js, cos/host/index.js; src/plugins/schema.js → cos/foundation/hook-schema.js; src/releases/service.js → cos/app/store.js),
        inference (src/copilot/bridge.js → inference/copilot/lib/nexus-ask.js; src/mesh/agent-mesh.js → inference/copilot/lifeline.js), emerge
        (src/profiles/built/profiles.js → emerge/emerge/lang/runtime.js, a compiled file), the retired orchestrator by HTTP :9000 (src/copilot/bridge.js,
        verbs.js, src/main/index.js, src/options/store.js, src/userscripts/manager.js). OUT to lib/ (not a home, his 2026-11-03): listener-commands,
        blueprint-index, agent-tools/tool-guide, claude-code-backend, automation/engine, agent-router, jaa-store, reply-kind, run-state,
        micro-http, pulse. IN, other systems reaching into Clear Glass's files: guardian (cli.js, lib/chat-transcripts.js, code-artifact.js,
        response-sink.js → src/downloads/artifact-chat-index.js), lib (agent-memory, capability-registry, context-atlas, node-export, repo-agent,
        opportunity/draft → its artifact index and autofill proposal), orchestrator.js → src/copilot/tools.js.
      slices: >-
        (a) its drawbridge: what others ask of it (the artifact chat index, the autofill proposal, the automation nodes, its copilot tools) as
        hooks, and every IN caller moved onto them; (b) every OUT crossing a call through the owner's drawbridge (COS's vault, compartments,
        host, store; inference's ask), the :9000 calls removed (retired) or sent to their owners; (c) each lib/ file only Clear Glass uses moved
        into it (the census's homes(), SB-10), a shared one reached through its owner; (d) its data inside its compartment, none in the root
        data/; (e) its wall switched to enforce when its audit is empty. Done when sovereignty() reads 0 out and 0 in for clear-glass and it
        runs moved to another folder.
    status: OPEN
    depends_on: [CS_D7_sovereign_first]
    james: '"Before anything. I feel we need to wire each system to its drawbridge. Get them decoupled." (2026-11-29), carrying out his own CS_D7 of 2026-10-23: "Dont they need to be sovereign first? Then hooked into their own component registry for the event bus, and interaction contract"'
    found: >-
      2026-11-29, the day it was asked: Cortex (RAID's home) hung while its process held its port and COS showed it up; every RAID approval
      failed; COS's drawbridge route refused the model server's hooks; the bridge, with no model list, fell back to the uninstalled Ollama's port;
      the builds' calls failed (ECONNREFUSED :11434). Measured by Nexus's own lib/system-boundary.js sovereignty(): 159 crossings (a system
      reaching into another's code or data, not through its door): 129 of capability, 30 of data. Out: idearium 33, orchestrator 26, copilot 20,
      guardian 19, cortex 17, clear-glass 12, diagnostic 10, versionium 9, intelligence 7, cos 4, architect 2; ollama, loom, emerge, pillar,
      components 0. Reached into: cortex 126, cos 87, intelligence 85, copilot 35, loom 34. Sovereign: components and pillar only.
    does: >-
      Each crossing is replaced by a call through the other system's drawbridge (its registry's hooks or its declared routes, §5.16), one system
      at a time, until sovereignty() reads 0 out for it; then its registry, then its compartment (CS_D7's road: crossings → registry →
      compartment → ready). A capability crossing becomes a route or hook call; a data crossing becomes the owner's route for that data, or the
      data moves to the system that reads it. Every caller survives the other system being down: it gets a said refusal, never a hang or a
      fallback to something gone (the 2026-11-29 cascade). A system that holds its port but does not answer is not "up" (COS's health is an
      answer, not a pid).
    order: "the systems most reached into first, so a fault there stops cascading: cortex (RAID), cos, intelligence; then the ones that reach out most: idearium, orchestrator, copilot, guardian; each crossing a request the pipeline can carry where it writes the replacement"
    proof: "lib/system-boundary.js sovereignty() reads out 0 for every system; with Cortex stopped, a build's model call and the chat answer with Cortex's absence said, not ECONNREFUSED to a port that is gone"
    expanded_2026_11_29_each_layer: >-
      His words: "The drawbridge makes each component agnostic since it used the component registry. Same with emerge cie-eg. The drawbridge on
      each layer. Each systems boundaries can be enforced using cos." One drawbridge per layer, each existing: a component's record and hooks
      in the component registry (Emerge's CIE-EG: component … { in …, out … }, read by components(); Pillar and inference already so); a
      system's registry and interaction contract (11 registries, 595 capabilities); a compartment's declaration and its wall (COS:
      cos/compartment/boundary.js, cos/manager/walls.js, scripts/cos-walls.js). A caller sees only hooks in a registry, so what stands behind one
      (JS, Emerge, a model, an engine) is swapped unseen: agnostic. COS enforces each system's boundary by its wall, audit first (a crossing
      logged "would refuse"), enforce when the audit is empty (his DO_D9): a system leaves CS12 when its sovereignty() out is 0 and its wall
      is switched to enforce.
    expanded_2026_11_29_recursive_modules: >-
      His words: "Like each systems modules could be isolated in their own folder. With each component and capability isolated in its own
      folder with all respective files. Like recursive modular architecture. Each module in nexus are the 17 systems. Each with their own
      modules, each of those with their own? Like the more isolated we can get each layer the less resources we need per system." One shape at
      every level: a system is a module, its modules are modules, a component or capability is a module; each its own folder holding all its
      files (code, data, tests, spec) and its own drawbridge (its registry entry), reached only through it, walled by COS at its level. So: a
      call opens only the folder it needs (COS's on-demand start, one level down and the next), each piece is measured and capped alone, a
      fault stays in its folder, the pipeline builds and swaps one capability folder against its own test. Pillar and Emerge's CIE-EG components
      are this shape already. The move is per system, after its crossings are 0: each capability moved into its folder, its callers through its
      hook; sovereignty() and the walls then read per folder, not only per system.
      His next words: "Yes and the root folder is for the core system and files. Look at genesis." The root is the top level of the same
      recursion: Nexus's core and its one root registry, whose children are the systems. Already designed, shelved 2026-11-07, picked up here:
      docs/2026-10-17-system-drawbridge-phasemap.spec DB21_one_registry_schema_every_level (one registry shape for root, system and component,
      each naming its children, events, routes, commands and lifecycle; one walk from the root reaches everything) and DB22_the_root_and_the_
      missing_four (the root registry, and registries for orchestrator, components, cos and core). Genesis keeps its one rule (each component
      its own UI element files, his 2026-11-22), which this shape holds: they live in the component's own folder.
    expanded_2026_11_29_his_drawing: >-
      His drawing and words (2026-11-29): front end (UI / CLI / SSH) → RAID, the hub → a wire or tunnel → each system's drawbridge; each system
      inside its compartment. "Then raid routes to each drawbridge. Cos connects to each also. Then we could have each systems modules listed in
      cos ui in each system. The ability to toggle them or add new modules. Like each system has templates, schemas for modules, data structure,
      components" · "The drawbridge is how each system interacts. How raid will route. Each contract will be sent." · "Like nexus is cli based.
      API. And then ui is disposable." So: every interaction is a contract RAID routes to the target's drawbridge (no system calls another);
      COS reaches each system through its drawbridge too; each system's drawbridge lists its modules, and COS shows them per system, each
      turned on or off, new ones added from that system's own templates and schemas (modules, data structures, components); CLI and API first,
      the UI last and replaceable (§3.4, §5.12).
    cortex_first_2026_11_29: >-
      His words: "Cortex first. Right?" (CS12's order: the most reached into first). Done by the refactor tool (lib/architecture-apply.js, its
      SM1 gap fixed in 8e09eabc0: requires written without an extension), each a commit: intelligence/cfr/sigma.js, cfr/graph.js,
      baseline.js, telemetry-codec/engines.js and bda/ → lib/ (the core: shared algorithms run by each system on its own data; RF R2; his
      "the root folder is for the core"). Crossings 159 → 149 that day before bda. Cortex's remaining, each with its way:
      (1) RAID creating COS hosts and compartments in its own process (boot.js → cos/host, cos/foundation/snapshot; contract-intake.js →
      cos/host, cos/cli/commands/create): a contract through RAID to COS's drawbridge (COS creates compartments, MG20, SC24).
      (2) RAID dispatching an agent through Co-pilot's code (contract-intake.js, officiator.js → copilot/lifeline dispatchToNcpAgent): a
      contract to Co-pilot's drawbridge. (3) contract-intake.js importing Idearium's spec engine: a contract to Idearium's drawbridge.
      (4) tools/materialize-cli.js → loom/scanners/capability-map: Loom's scanner, asked through Loom's drawbridge (or the tool belongs to Loom:
      R1, code to the system it serves). (5) the Emerge runtime (boot.js, eg-build/resolve.js): the language itself; it goes with the refactor
      tool's own proposal _emerge → core. (6) contract-intake.js → intelligence/cfr/ledger.js: the ledger code writes Cortex's own database
      (cortex/memory/jaa-db) and needs three intelligence files; its owner settled first (§5.15). (7) Not Cortex's but through it: the
      cortex/snapshot shim, used by Guardian, the compartment engine, the self-build loop and two orchestrator files, loads Versionium's snapshot
      code into each process; the code writes Versionium's store and Cortex's database, so it is not shared code: its fix is CS1 (a version is a
      system state: each system offers its state at its drawbridge; Versionium asks each one through RAID).
    expanded_2026_11_29_cos_on_its_drawbridge: >-
      His words: "the drawbridge is the key to cutting down complexity for each component since the y can map to the component registry, each
      drawbridge can be used to map and manage each systems components, making it significantly easier to understand, maybe also queryable
      using the database for each server.js." Done the same day: COS's registry accepted (cos/registry-components.js, 136 routes read from
      cos/interaction-contract.json and the module contract it names, cos/manager/contract.json; DB16, DO8), and Loom reads it
      (loom/scanners/capability-map.js SYSTEMS). COS against genesis (RF0c): 10 roles missing → 9. Mapped, not built: each drawbridge queryable
      through its own server.js's database (each system's JAA store, its node index per type).
    expanded_2026_11_29_the_relational_field: >-
      His words: "The drawbridge. Makes components agnostic since it's a component registry. Emerge hooks into them also using cie-eg. Then we
      track everything in and out. It makes the entire system trackable, debuggable, we could call it a relational field instead of a
      drawbridge. Where the hooks and wires meet? What if we use nodes to represent the architecture? Like any changes are made the drawbridge
      first, then the system moves them around. What way we can use cos to enforce the boundaries so they don't couple again. This is all
      systems thinking. The relationships between things. … Then we can have each new component map to the drawbridge first, then get built.
      That way each systems map is the same format. Easy to query. This is high leverage. And saves the system from crumbling under the
      complexity." Read as: (a) the drawbridge is where hooks and wires meet; every in and out through it is recorded, so the whole system is
      traced (the relational field; whether it is his constraint relational field, CF1/RF1, is his to say); (b) the architecture kept as
      nodes, one per component with its hooks and wires (DB21's one registry shape at every level), and a change is made there first: the
      node changes, then the refactor tool moves the code to match (RF1 proposes, RF2 applies), so the map leads and the code follows;
      (c) COS's walls switched to enforce per system once its crossings are 0, so nothing couples again (audit first, his DO_D9);
      (d) a new component is mapped at its drawbridge first, then built (SC24, the compartment builder; Architect designs, his LA0), so every
      system's map has one format and one query reads them all. Recorded in docs/FRAMEWORK-THREADS.md and docs/PROOF-OF-COMPETENCY.md.
    expanded_2026_12_01_the_goal: >-
      His words, after the root data/ clean-up began (DL3) and the sibling worktree copies were removed: "the goal is to seperate each system
      into their own compartments. then the superviser would keep track and manage them in cos. cos will be an opperating system some point.
      the orchastrator its own system. once they are all wired to their drawbridge. in charge of their own data. then they can be managed by
      cos like their desktop applications." Restates CS_D15 and this phase's road (crossings → registry → compartment → ready); the data
      half is DL3 (docs/2026-10-21-data-layout-phasemap.spec): a data crossing ends when the owner holds its data. Measured the same day,
      sovereignty() out: architect 2, intelligence 7, versionium 8, cortex 8, diagnostic 9, cos 9, clear-glass 12, guardian 17, copilot 20,
      orchestrator 25, idearium 32 (149, as after cortex_first); in: cortex 126, cos 85, intelligence 68. Without a registry (drawbridge):
      orchestrator, emerge; without a compartment: cos, emerge. Reading, to confirm: "the orchastrator its own system" keeps the Orchestrator
      a system of its own (a compartment COS supervises), not folded into COS, while COS stays the supervisor (CS_D15).
      Answered 2026-12-02 (his): "raid should move to the superviser in cos i feel like and the orchastrator should migrate also ." The
      reading above is superseded and kept (§0.3): the Orchestrator migrates into COS's supervisor, as already decided 2026-11-08 (MG_D5, "Cos
      is meant to be the orchastrator"; MG38_the_orchestrator_into_cos, docs/2026-10-24-cos-manager-phasemap.spec), and RAID moves into COS
      (CS_D8 2026-10-23, CS11 his 2026-11-13 "moves into cos. i feel like"; step 1 group A built 0.60.523, groups B-F open). Both keep "i feel
      like": each first file move is still shown to him before it happens.

# ── ADDENDUM 2026-10-23 — the .spec is how a compartment declares; the virtual disk and miniworlds (his correction) ───────────────
# Context: the map above had CS4 read each system's compartment.json as its declaration. James, 2026-10-23: "No .spec is how it declares.
# Also what we can use as a virtual disk for os based? Or miniworlds? Look at the specs."
# Decided (his): a compartment declares itself through its .spec. guardian/spec/guardian.spec already declares core, events, routes,
# command_index and handshake. compartment.json (10 systems, lib/system-shape.js role 'compartment') becomes a derived cache, kept (§0.3)
# and checked against the spec. versionium/spec/versionium.spec has no routes or events sections yet, so not every system's spec declares
# enough today; CS4 lists which do.
# The coder's reading, by his NC0 evidence rule: the spec is what is declared and the component registry is what is discovered. The bridge
# (CS3) passes a call only where both agree. Rebuild (CS6) and drift compare the same two.
# Found in the specs, not built in code:
#   - docs/specs/IDEARIUM.spec, Miniworld Manager: "Each miniworld is a .nex file opened as a COS compartment sandbox" — nexus miniworld
#     list | boot | fork | snapshot | discard. No code names a miniworld.
#   - docs/cos.spec §GAP 2026-08-14: the ".cos portable archive" — a tar.gz of manifest.json, spec/compartment.spec, code/ and
#     history/*.nex.gz, "a blueprint's SOURCE artifact". Mapped, not built.
#   - docs/2026-09-02-nexus-vision-master-phasemap.spec D2: "Maybe we call it an idearium compartment... or miniworld." — naming left open.
#   - cos/playgrounds/cow-fs.js: copy-on-write is an eager full copy today. Lazy copy-on-write needs reflinks (Btrfs/XFS, or ReFS block
#     cloning on a Windows Dev Drive).
#   - The machine disk in use: qcow2 (cos/compartment/qemu-runtime.js) — a read-only base image, overlays of changed blocks, internal
#     snapshots.
# Proposed (to confirm): a miniworld is the .cos archive. Its spec declares it; its code/ holds the files; history/*.nex.gz holds its
# versions; for an OS-based miniworld, machine/ holds the qcow2 overlay chain, naming its base image by hash. Boot opens it as a
# compartment; fork is a new overlay or a copy-on-write copy; snapshot is a CompartmentVersion; discard drops the overlay.

# ── ADDENDUM 2026-10-23 — start with just COS; open systems as needed (his decision) ─────────────────────────────────────────────
# Context: the coder asked whether Idearium and COS should merge, whether Idearium becomes the orchestrator, whether specs are the repos
# and each repo a compartment and a system or project, and whether Versionium and QEMU should merge. The coder recommended: separate roles
# (Idearium orchestrates the work, COS runs it), one id across spec, repo, compartment and miniworld, and Versionium owning every version
# with QEMU as its machine part.
# James, 2026-10-23: "The point is that you start with just cos. Then open systems as needed."
# Decided (his): COS is the only thing that starts. Every other system (Idearium, Guardian, Clear Glass, Versionium, …) is a compartment
# COS opens when something needs it, its dependencies opened first, and closes when it is idle. Nothing merges: each system stays its own,
# and the question of who orchestrates is answered by who is running: COS. Idearium is the first compartment opened when there is work.
# Today's opposite, read in the code: cos/app/runtime.js (COSA3) starts nexus/autopilot.js, and autopilot spawns every system at boot.
# His runs on 2026-10-21 and 2026-10-22 hit critical memory, at 1–9% free (0.60.203, 0.60.205 in lib/version.js).
# What it changes in this map:
#   - CS4: each system is opened on demand from its .spec (the spec declares it; earlier addendum), not all at once; autopilot stays as
#     the supervisor of an opened set (§0.3), no longer the boot path.
#   - CS7: "despawn when idle" becomes the normal life of every system, not only of replicas.
# Still open, his: (a) one id across spec, repo, compartment and miniworld; (b) Versionium owning every version with QEMU as its machine
# part; (c) the miniworld as the .cos archive.

# ── ADDENDUM 2026-10-23 — every project a compartment; versions are its states; hats bind to the compartment (his decision) ──────────
# Context: still open from the coder's questions: one id across spec, repo, compartment and miniworld; Versionium owning every version.
# James, 2026-10-23: "Yeah, then versioning could also be the snapshotting of system states of different versions of each project or
# system. This is also for new. Anything imported, any projects imported, any new projects that have been spec'd and phased, get, like I
# said, any new Ethereum project would be a new compartment that gets built. Each hat for the agent, you know, how it binds them to the
# repo, would bind them to the compartment."
# Read as (the coder's): "Ethereum project" is the voice transcription of "Idearium project" — to confirm.
# Decided (his):
#   - versions are snapshots of the system states of every project and system, not only Nexus's own;
#   - every import and every new specced-and-phased project is a new compartment, built (CS9);
#   - each hat binds its agent to the compartment (CS10).
# This also answers open question (a) in practice: one repo, one compartment, one id.
# Found in the code (lib/repo-hat.js, its own header): a hat today is "a capability boundary, not a filesystem jail" — a scoped-in
# run_command can reach outside the repo. Binding the hat to the compartment makes that boundary real. That is the coder's observation;
# the decision is his.

# ── ADDENDUM 2026-10-23 — the order: sovereign first, then the registry, then the compartment; RAID in the exe last (his decision) ──────
# Context: he proposed moving RAID into the COS exe as the decision engine and load balancer. The coder read every related phasemap:
#   - request-spine decision_raid_home (2026-10-12): his "what if we move raid to a copilot module or intelligence system?", choices A–D,
#     never chosen; RQ27 blocked on it.
#   - drawbridge DB6 (move the crossings), DB11 (a COS compartment per system, partly built 0.60.134, loom/templates/cos-compartment.js,
#     with its stated precondition "a system cannot be isolated while other systems still require() its files"), DB16 (a registry for each
#     system), DB4 (one bus per system) and DB5 (the handshake for every system).
#   - infrastructure-migration IM5 and IM6 (Cortex's store unclumped); infrastructure-spine IN3 and IN6; projects-RAID RD0–RD4;
#     cortex-to-intelligence B3 (/context is called on every prompt).
# Measured in the tree (lib/system-boundary.js census): direct code links into each system from other systems: cortex 151, intelligence
# 88, copilot 35, ollama 12, clear-glass 10, idearium 8, guardian 6, versionium 3, diagnostic 1. RAID: 25 files outside Cortex load it
# in-process, 24 reach it over HTTP, 50 tests load it.
# The coder answered his "This will be minimal friction right?" with no: the leaf systems are cheap, Cortex and RAID are not. It proposed
# the order: COS boots alone with Cortex as the always-open core; the leaf systems open on demand; RAID moves into the exe last.
# James, 2026-10-23: "Yes do it. Dont they need to be sovereign first? Then hooked into their own component registry for the event bus, and
# interaction contract"
# Decided (his): CS_D7 (sovereign first: own data and no inbound code links, then its own registry with its event bus and contract, then its
# compartment, then opened on demand) and CS_D8 (RAID's always-on half in the exe, last; the reasoning half on demand; its routing is the
# load balancer).
# The order in this map is now: CS4a (COS boots alone, Cortex core; no code moves) → per system, lowest friction first: DB6 → DB16/DB4/DB5 →
# DB11 → CS4 (open on demand) → IM6 → CS11 (RAID in the exe) → CS7 (balance through RAID).

# ## ADDENDUM 2026-10-24 (c) — the phases mapped here on 2026-10-24 moved to their own map (nothing lost, §0.3)
# His 2026-10-24 directions were recorded here: the placement moves CS12–CS21, and each system sovereign and in its compartment,
# SV0–SV8. This map is tied to cos/spec/cos-spine.spec, and every phase in it must build modules of that spec
# (tests/modules/test-substrate-spec.test.js SS-02). Those phases build other things, so SS-02 went red on main
# (0.60.244, the coder's miss). They now live, word for word, in docs/2026-10-24-sovereign-systems-phasemap.spec. His answers
# CS_D9–CS_D14 stay above in decisions: they are answers about COS, not phases. DB6 still ends at SV7, and CS4 still waits on DB6.

# ── From brave-cori, merged 2026-10-26 (0.60.255): the addenda below were written there, at its numbering, unchanged (§0.3).

## ADDENDUM 2026-10-24 — what the anonymousservers NEXUS kernel offers COS (mapped, not built)
James, 2026-10-24, uploading anonymousservers-nexus-4-12.zip: "look at this for cos"
- **What it is (read, §0.1):** "NEXUS — Sovereign Self-Hosting Platform" (anonymousservers.info, 0.1.0): a kernel, nexus.js (641 lines),
  supervising 27 engine definitions (dns, smtp, tls, proxy, firewall, …; 23 described in its README) as separate Node processes talking
  newline-JSON over stdin/stdout, through an engine SDK (engines/_engine.js). The hosting engines are that product, not COS.
- **What COS takes from it, each into the phase that owns it (the coder's reading of "for cos"; to confirm which first):**
  - **Windows process discovery** (its killOrphans): PowerShell `Get-CimInstance Win32_Process` first, wmic as the fallback, because
    Windows 11 removed wmic. Nexus's nexus/autopilot.js:769 uses wmic alone, which is why per-system memory snapshots come back empty on
    his Windows PC (lib/pressure-window.js already reports that gap). Feeds CS5_caps_per_compartment (caps need the numbers). Smallest,
    and fixes something live.
  - **Restart with backoff** (its spawnEngine): 1 s doubling to 30 s, a restart count kept. cos/compartment/process-runner.js detects a
    crash loop and emits WATCHDOG.PROCESS_CRASH_LOOP but never restarts. → MOD-CS-SUPERVISE (CS4_every_system_a_compartment).
  - **Addressed delivery that says when it cannot deliver** (its handleIPC `to`): the sender gets `route:error` naming the target and the
    intended message instead of a silent drop. → MOD-CS-BRIDGE's error path (CS3_the_registry_is_the_bridge).
  - **Broadcast with the sender excluded and a hop limit (4)**, so a handler that rebroadcasts cannot ping-pong. → DB4_one_bus_per_system.
  - **The handler guard** (engines/_engine.js dispatch): a throwing handler is logged, the process keeps serving (its comment: one bad line
    in a status:ping handler caused an endless restart loop). → the compartment SDK side of CS4.
  - **Port claims to the kernel** (port:claim → the proxy is told): what CS4's "a system already running is adopted by its port" needs.
- **Not taken, by the axioms:** its db:query / db:update / db:delete build a function from a string carried in the IPC message
  (`new Function('r', 'return (' + payload.gate + ')(r)')`): any process on the channel runs code in the kernel. COS's bridge sends only
  what a contract declares (CS3), and never evaluates a string as code.
- **The upload** stays his; it is read, not copied into the tree (each idea above cites the file and function it came from).

## ADDENDUM 2026-10-24 — his correction: the engines themselves, as Nexus's networking backend (SV0–SV4)
James, 2026-10-24: "im saying for web servers, dns, firewall, email smtp, like integrating into deployable. i want to use those engines for
test env, web servers, etc all of them" · "this is all the networking backend for anything needed netwroking wise"
- **His correction of the coder's reading** (the addendum above said "the hosting engines are that product, not COS"; kept, §0.3): the
  engines themselves come in, all of them, as services COS deploys, and as the networking backend for anything in Nexus that needs it.
- **Spec first (his 2026-10-20 rule):** cos/spec/cos-services.spec (MOD-SV-KERNEL, -SDK, -ENGINES, -STACK, -DEPLOY, -ROUTE, -DOORS; compiles
  at full depth). Its phases SV0–SV4 are in their own map, docs/2026-10-24-cos-services-phasemap.spec (one spec, one map: the convention
  tests/modules/test-substrate-spec.test.js SS-02 holds); SV3 depends on this map's CS3.
- **Decided by the axioms:** where it lives — cos/services/anonymous/ (code belongs to the system it serves; the stacks are COS's). How many
  run — one kernel per root, so each compartment or test environment has its own stack (his platform already reads everything from
  NEXUS_ROOT). What is off by default — the engines that reach past their own root (firewall's host rules and UPnP, tunnel, peer, relay,
  autodns, registrar, ssh), on only where he allows them for a stack (USER_AUTONOMY: what touches his machine and network is his).
- **Found in the upload, said:** its conf/ holds live secrets (a DKIM private key, a 128-character jwtSecret, a 64-character billing
  encryptionKey, a peer identity). None comes into the tree; each stack writes its own. If that conf was ever used on a live server, those
  keys should be rotated.
- **Open, to map against what it replaces (not a phase yet):** Nexus's networking that already exists — Clear Glass's net posture and
  transports (clear-glass/src/net, docs/2026-10-15-clear-glass-network-posture-phasemap.spec), the TLS layer (docs/2026-10-16-tls-layer-phasemap.spec,
  clear-glass/tls-helper). Each moves onto these services as its own phase once SV1 runs; nothing is replaced silently.

## ADDENDUM 2026-10-24 — his point: in COS, a boundary is physical
James, 2026-10-24, after the systems-sovereign work and emerge + warp: "Oh, and just think, once it's merged with COS, those fucking
boundaries, they're not, it's not coupling after that. There's no coupling after that."
The coder's reading: once each system runs in its own compartment, reaching into another system's code stops being a habit to police and
becomes impossible, because the folder is not there. What remains is coupling through contracts (routes, events, .job/.response, the command
table): explicit, versioned and checkable, the kind the design wants. Two things a compartment does not remove by itself: the shared data
store (cortex/memory/jaa-db.js, which has to split, IM6) and a contract's shape (if one changes, every caller feels it). That is why CS_D7
holds: a system goes into COS only once it is sovereign.

## ADDENDUM 2026-10-24 — his direction: boundaries only, until COS can be integrated
James, 2026-10-24, shown what is left (clutter clean-up, sovereignty, the COS migration, the CB agent fixes, and the genesis self-heal system and
the COS distro still to map): "just don't, we don't need to do anything that's not, more, like, redefining those boundaries, right? Like, the
diagnostic and self-heal system is not important right now. Like, we'll do that after. I just want to get this, just get to the point where
COS becomes, like where we could get to the point where we could integrate COS, and then the Nexus would become immensely fucking easier to
manage and more powerful."
Decided (his): until COS can be integrated, the work is the boundaries only:
1. the EW moves (emerge + warp, the compiler and the IDE to Idearium);
2. homing or archiving the folders that are not systems;
3. the data store split (cortex/memory/jaa-db.js);
4. the remaining ways out, system by system;
5. then the COS spine phases.
Deferred by him (kept, not dropped): the genesis diagnostic and self-heal system, the COS Linux distro, and the README split. The CB fixes
are not boundary work, so they are deferred too; the coder will flag one if it starts blocking the boundary work (to confirm).

# ── ADDENDUM 2026-10-29 — categories and cos.exe as the full compartment manager (his) ──
# James, 2026-10-29: "catagories using either the architypes or the templates, with a full manager and editor, with the schemas, then catagories
# which can be managed, including systems which would then list each system compartment. also really need cos.exe to be a fully compartment
# manager with controls for the rewind engine, diagnostic tools, versions, data browser and tools. cli access. index.html/ui for the
# thumbnail. look at all of the cos phases, and add all of this to them." · and: "yes, clear glass macros and settings too."
# Mapped in full in docs/2026-10-24-cos-manager-phasemap.spec (addendum 2026-10-29: MG10 categories, MG11 the category manager UI, MG12 the
# exe is the compartment manager, MG13 CLI in the exe, MG14 live thumbnails).
# Here:
# - CS4_every_system_a_compartment feeds MG10's built-in 'systems' category (each system listed as its compartment).
# - CS8_the_cos_screen is gathered into MG12, the exe as the compartment manager: one window, not two. CS8's Systems, Versions and Links
#   become MG12's tree and its Versions tab.
# - CS1 (a version is the Versionium commit plus the QEMU snapshot) is what MG12's Rewind and Versions tabs drive.

# ── ADDENDUM 2026-10-31 — CS4a is the supervisor's bootSet 'core' (MG_D13, docs/2026-10-24-cos-manager-phasemap.spec) ─────────────
# CS4a now follows MG17: once COS's supervisor runs the system, "COS boots alone" is its policy bootSet = 'core', not a change to autopilot.

# ── ADDENDUM 2026-11-07 — CS3 expanded: COS bridges only what both harnesses declare (MOD-COS-BRIDGE) ──
# James, 2026-11-07: "The wiring harness" · "spec it." CS3 is the enforcement of his 2026-10-23 decision ("a compartment declares itself
# through its .spec"); the coder had shelved it as an idea that morning (PIC0) and said so. Picked up; COS reads each harness through that
# system's own door, never its files.

# ── ADDENDUM 2026-11-13 — CS11 picked up: RAID moves into COS (his), measured, expanded (mapped; nothing moved) ──
# James, 2026-11-13: "i want raid to be the hub that all systems run througj" · asked the three readings side by side (RAID decides all work ·
# every call goes through RAID · RAID moves into COS): "moves into cos. i feel like." Recorded as his direction; "i feel like" kept with it, so
# the move is confirmed with him before the first file moves (step 3 below).
# Measured 2026-11-13: 71 files load cortex/core/raid in-process (47 tests, 24 in systems: lib 11, idearium 3, orchestrator 2, copilot 2,
# cortex 2, scripts 2, diagnostic 1, architect 1); cortex/boot.js serves 15 /api/raid routes; cortex/core/raid is 18 files, 5,609 lines. RAID's
# worker and officiator run in the orchestrator's process today (SW5's census).
# Changed by this: SW5b (docs/2026-11-13-sovereign-and-wired-phasemap.spec) sent RAID's worker and officiator home to Cortex; with RAID moving into
# COS their home is COS. SW5b waits on step 1 here so they move once, not twice.
# The order (the coder's, by §5.15 and §5.14 — every caller reaches RAID by its route first, so the move breaks nothing):
#   1. the 24 system callers reach RAID by its routes (nexus://cortex/api/raid/…), one system at a time (DB6's pattern); tests follow their code;
#   2. RAID's books (data/raid, Cortex's contracts) read through RAID's own data folder (IM6, SW4);
#   3. with him: the move. RAID's always-on half (routing, contracts, the worker, the officiator, the load balance) runs in COS's manager and
#      serves the same /api/raid/* routes; nexus://cortex/api/raid answers from COS (a forward named where it went); the reasoning half opens on
#      demand. cortex/core/raid archived (§0.3);
#   4. CS7: COS balances load through RAID, which now sees every compartment's live load in its own process.
# ── ADDENDUM 2026-11-13 (0.60.523) — CS11 step 1, group A built: filing work with RAID goes by route ──
# James, 2026-11-13: "cs11, then pc12." Cortex: POST …/contracts/:id/outcome, POST /api/raid/gate-before; 'v2' no longer read as a contract id.
# Architect (5), Copilot (1), Idearium (verdict, spec build, chunk build, queue read) by route. The 24 callers grouped: A filing (done), B routing
# decisions (11), C RAID's contract engine in Idearium's process and its gate logic as a library (its own design: RAID calls back per brick),
# D worker and officiator (SW5b), E noise filter, F routing description. scripts/mco5, mco6 are RAID's own proofs and move with it.

# ── HANDOFF 2026-11-29 — read this first next session (his: "can you give me a handoff?") ──────────────────────────────────────
handoff_2026_11_29:
  read_first: "CLAUDE.md's first law (his, 2026-11-29): what he says is a request, mapped to Nexus before anything; never guess; ask when it maps nowhere. No JS written as a mechanism: Idearium's map → phase → build on the pipeline. Cite the axioms (docs/AXIOMS-v3.1.md Part IV) before each choice. Use Nexus to save his tokens; he has little money left."
  his_order: "decouple first (CS12), Cortex first; then the pipeline making its own code changes (SB7, docs/2026-11-08-pipeline-canvas-phasemap.spec PC13) so crossings stop needing the coder; the chat that remembers (RQ9 revised, RQ10) after."
  state:
    crossings: "lib/system-boundary.js sovereignty(): 159 → 148 on 2026-11-29; Cortex 17 → 12. Moved to the core (lib/) by the refactor tool, one commit each: cfr/sigma, cfr/graph, baseline, telemetry-codec/engines, bda/."
    cortex_remaining: "12, each with its way in CS12 cortex_first_2026_11_29: 8 real acts → contracts through RAID to COS, Co-pilot, Idearium, Loom drawbridges (lib/nexus-client.js is the existing transport: system + path, never a port); 2 Emerge runtime → with the refactor tool's own proposal _emerge → core; 1 CFR ledger → owner first (§5.15); snapshot shim → CS1 (a version is a system state)."
    refactor_tool: "lib/architecture-migrate.js (RF0/RF1, `system migrate`) and lib/architecture-apply.js (RF2, `node lib/architecture-apply.js <dir> <homeDir> [--apply]`). Fixed 2026-11-29 (8e09eabc0): requires without an extension. Its check still flags './lib/cfr' in a COMMENT of intelligence/cfr/index.js (false positive). It commits nothing itself: commit what is staged (renames included); never re-add by --name-only (that left a duplicate once, fixed in c001536cf)."
    rf0b: "RF0b_each_crossing_and_its_door (docs/2026-10-13-projects-raid-and-gates-phasemap.spec): mapped with examples; the pipeline's build of it produced nothing yet (idearium/refactor/ absent)."
    not_restarted: "Cortex still runs code loaded before the moves; the new lib/ paths take effect at its next restart (his yes)."
    machine: "Memory near 96% (his screenshot): ollama-bridge 'starting → degraded', orchestrator red. Cortex hung once today (held its port, answered nothing, COS showed it up); restarted by his yes. A system that holds its port but does not answer must not read as up (CS12)."
    model_path: "ollama/lib/ollama-client.js: admission by memory, a pulse while an engine answers, a dead engine restarted once (3090c76b5); when RAID cannot approve COS's hook call, the bridge falls back to Ollama's dead port :11434 — the fallback to fix (never to something gone)."
    previews_not_built: "cos/ui/chat-preview (his: 'I like this preview so far'), cos/ui/cockpit-raid-preview, cos/ui/run-console-preview (the pipeline canvas), cos/ui/inference-settings-preview. JS previews against his no-JS rule; the real screens are Looking Glass data (docs/looking-glass, P1 built in Emerge as a native window)."
    built_into_cos: "Settings › Model server (cos/ui/models, through the model server's drawbridge hooks: /api/cos/systems/:name/hooks, /hook/:hook); he confirmed it shows his 3 models."
  mapped_today: "CS12 (decoupling, his drawing, recursive modules, the root core, the relational field, Cortex's checklist), RF0 three uses (import, new, drift), RF0b, SC19 defrag, SC28, SC29, AU1 (atlases, specs, changelogs kept current by the passing step), RQ9 (cockpit → chat), RQ10 (the chat that remembers, its tools every system's registry), PC18/PC_D17 (our own model server: llama-server as a plugin, its settings), PC26 (the canvas shows the work), EMB9."
  not_pushed: "Everything since 0.60.647's tags is on main in D:\Backups\Downloads\nexus-0.60.356\nexus, not pushed (his: push after SB1 passes; SB1 has not passed)."
  next: "Cortex's 8 contracts through RAID, one crossing per commit, each tested (start Co-pilot or COS: his choice was asked, not answered); then _emerge → core; then switch Cortex's wall to enforce and stop Cortex to test the prediction in docs/FRAMEWORK-THREADS.md."
  later_2026_11_29: >-
    Done after the handoff: RF0c (idearium/refactor/shape.eg, a system read against a template or a spec; fcc834704); COS's registry
    accepted, its drawbridge (cos/registry-components.js, 137 routes from its contracts; Loom reads it; 325ad3b11); POST /api/cos/compartments
    on COS's drawbridge, RAID uses it (Cortex 10 → 8 system crossings; live, tested; 8a00e1b70); genesis COMPONENT_BUNDLE and
    NODE_TYPE_IN_TAXONOMY (fe04d4671). Memory: 7 build-phase runs resumed at once by COS's restart (19:50) held free memory at 5%; the 7B and
    3B models stopped and the 7 runs paused (his yes; PC38, PC39, PC41, RQ1, RQ2, RF0b, one unnamed; their met pieces kept). His ideas mapped:
    PC26, DB3, PIL5, OC9, CP6f, PC23, PC39, PC40. NEXT (his yes, 2026-11-29): PC40_branch_and_circle_back: constraints and gaps become branch
    nodes with end states on disk that return to the gate they left; the builder (cos/build/emerge-build.js) reads them before each try; route
    + command to take a branch; BDA for drift; Emerge's reserved words in the brief and the compile error (PC39 note: `let constraint`). Then
    CP6f: RAID freezes or stops runs under memory pressure, admission by memory, before resuming the 7 runs."

# ADDENDUM 2026-12-02 — CS_D8 extended: RAID, the Orchestrator and COS's supervisor become one; Cortex stays the book keeper (his)
# James: "raid should be in cos eventually cortex is the book keeper. raid, orchastrator, cos superviser should be one at some point". Said after
# RQ2's pipeline could not run while Cortex was down (RAID's approval in Cortex) and failed on Idearium's 180 s context step. Direction: RAID's
# whole always-on half (queue, contracts, approval, routing) joins COS's supervisor and the Orchestrator as one service (CS_D15: COS is the
# service); Cortex keeps the books (ledgers, failure modes, memory) and is read and written by route. First slice: RAID's approval answered inside
# COS, a request held in the queue while Cortex is down (RQ1), never refused.

# ADDENDUM 2026-12-02 (late) — COS stalls and is restarted; Nexus fixes it, the coder gives direction (his)
# James: "it should have been nexus. stop hand holding. it needs to fix itself. you only if needed but give direction" · "look deep into cos" ·
# "if it improves nexus, don't, if not fix it." · "also the intelligence system and debug system should be able to do a lo[t]".
# Measured: 124 event-loop stalls of 5-27 s in 6 hours; the Windows service kills the unanswering manager and it is handed over again (MG20),
# cutting every pipeline run (RQ2's was cut 4 times at its context step). 21 are measured by MG20's slow-sync rule: lib/nexus-update.js's
# synchronous git fetch/status (up to 13.9 s, the update check inside COS's loop) and the model server's planning (spawnSync eg run); about 100
# are not measured (the rule says a stall happened, never what ran).
# Direction, for Nexus's own pipeline (each step a node, its red filed as a fault with its cause):
#   1. measure with what Nexus has (his: "isn't that what warp field is? sigma deviation? rfr2? and the event ledgers? patterns?"): each COS
#      operation writes started and ended to its event ledger; the operation open across a stall is its cause, a declared RFR2 edge
#      (operation → stall → restart → run cut); sigma flags an operation whose time deviates from its baseline before it stalls; the same
#      cause three times is an invariant, one failure mode. Limit: a blocked loop writes nothing, so only an operation that writes its start
#      and end can be named; a CPU profile is the fallback for the rest. Diagnostic and Intelligence read them.
#   2. the update check and the model server's planning leave COS's loop (a child process each); a synchronous child call in COS is a red gate.
#   3. a run cut off by a restart is a fault with its cause (the stall), not only "interrupted".
#   4. a map whose order contradicts a phase's depends_on is a contradiction gap, raised by a gate before the build (found 2026-12-02 on RQ2).

# ADDENDUM 2026-12-03 — a fallback when a system is down: Cortex's books, and RAID through the drawbridge (his)
# James: "if cortex was the book keeper, it could always be a fallback for data when a needed system is down. like i want raid to potentially
# using the drawbridge, to directly reach into a system to the relavant needed data or files. like i feel like the cli and api are great but need
# a fallback if a system isn;t working." Found the day before: RQ2's pipeline stopped whenever Idearium or Cortex did not answer.
# The order a read takes: (1) the system's own API or CLI; (2) when it does not answer, RAID reads the data through that system's drawbridge:
# the reads its component registry declares (which files or stores, read-only), never a write, said as a fallback in the run's record; (3)
# Cortex's books (its copy of each system's records) when even that is unreachable. Writes stay the owner's alone (§10.1).
# This amends §5.15 rule 1 ("never reads or writes the owner's files") for reads, through the declared drawbridge only. To confirm with him
# when built: which reads each system declares.
# Same day, his: "thast why cortex would be a better system. also versionium files are managed by each system, and stored in versions for
# versionioning and backups." Versionium's versions (each system's files, managed by that system, kept for versioning and backups) are a source
# in the fallback order too: a file a down system owns is read from its last version when its drawbridge cannot answer.

# ADDENDUM 2026-12-03 — COS's UI floats on the drawbridge; the service is COS's supervisor, on emerge.exe (his)
# James: "cos ui should float on top. of the drawbridge. as an interaction contract. then the service is the cos superviser, not nexuscos. uses
# emerge.exe not node." With CS_D15 (COS is the service) and DB7 (every read and act a route in the interaction contract): COS's UI holds no
# state and reaches COS only through its drawbridge (cos/manager/contract.json and the event stream), so it can be closed or replaced without COS
# noticing (§5.12); the Windows service runs COS's supervisor itself, under its own name (the rename is mapped in the session that started this
# one), on emerge.exe rather than node.exe (CA4's session hook, CIE13). Measured the same day: the service killed a busy COS every ~11 min (3
# missed health checks); now 10 (136163a88, in force since his restart of the service on 2026-12-03).
# Same day, his: "yes and i want it to integrate smoother. sandboxed and isolated from the system? like vmware? decouple the ui and make it float."
# Two readings, his to choose: (1) the UI as its own walled compartment process (COS already walls systems: walled, wallMode), holding no state,
# speaking only through the drawbridge, so its crash or close is nothing to COS (the coder's recommendation: cheap, on 16 GB); (2) the UI in a
# full VM (COS has cos/compartment/qemu-runtime.js): the strongest isolation, at 1-2 GB more and a guest OS.
# Same day, his answer: "thats true, need to optimize for sovereinty and memory usage." · "not vm, that can come later". Chosen: the UI as its own
# walled compartment process, speaking only through the drawbridge; a VM later.

# ADDENDUM 2026-12-03 — COS in its own repository (his)
# James: "es we needa seperate repo for cos i feel lie". With CS_D15 (COS is the service; Nexus one project it runs): COS already has its own
# version (cos/app/version.js, 0.11.0 the same day), its own build (.github/workflows/cos-app.yml, scripts/build-cos-app.js) and its own releases
# (cos-v<version>). Its own repository holds the shell, the supervisor and the service host; Nexus links it as the service that runs it. To
# confirm with him: what moves (cos/app only, or cos/manager and cos/ui too), and the repository's name.
# His answer, the same day: "https://github.com/HorrisEllis/Compartment-OS — all of cos. then nexu swhen the drawbridges are done will be able to
# be completely isolated, in different locations, hooked into the emerge.exe that maybe replaces server.js for each system through the drfawbridge?"
# Decided: all of COS (cos/app, cos/manager, cos/ui, cos/pipeline, cos/automation, cos/build and the service host) moves to
# github.com/HorrisEllis/Compartment-OS. Found, to plan before the move: COS reaches into Nexus's lib/ and emerge/ by require (lib/node-export,
# lib/nexus-update, lib/bda, emerge/emerge/lang/runtime); each becomes a route of its owner or a copy COS owns. Then (his): each Nexus system,
# behind its drawbridge, isolated and anywhere, run as emerge.exe in place of its server.js, hooked into COS's supervisor through the drawbridge.

# ADDENDUM 2026-12-03 — all of COS is in its own repo (his)
# James: "https://github.com/HorrisEllis/Compartment-OS / all of cos." Pushed: Nexus's cos/ with its history (git subtree split, 627 commits)
# merged beside his README.md as commit 76ea309. Nexus's cos/ stays until the cutover. The cutover is open: COS still reaches into Nexus
# (lib/versionium-record.js, lib/raid-port.js, the emerge runtime, lib/node-export.js, lib/nexus-update.js, lib/zip.js, lib/bda and others);
# each becomes a route through the drawbridge or a COS-owned copy (§5.9) before Nexus drops cos/. Until then, refresh with a new subtree split.
# ADDENDUM 2026-12-03 — COS is released from its own repo (his: "you need to release cos")
# Compartment-OS .github/workflows/release.yml (commit e01a46e): when app/version.js changes, it publishes cos-v<version> there, republishing
# the exe Nexus's cos-app workflow built, its SHA256SUMS checked. Released: https://github.com/HorrisEllis/Compartment-OS/releases/tag/cos-v0.11.0.
# Open (the cutover): COS builds its own exe in its repo once scripts/build-cos-app.js, lib/zip.js and lib/release-version.js are COS's.
# ADDENDUM 2026-12-03 — each compartment contains one Nexus system; emerge.exe bridges its drawbridge to the supervisor and to RAID (his)
# James: "cos is basically meant to be nexus." · "like im saying how each compartment is a nexus system. thats meant to contain the system.
# using the emerge.exe to bridge the drawbridge to superviser, but also drawbridge to raid."
# Reading (the coder's): COS is Nexus as an operating system. Each system (Cortex, Idearium, Clear Glass, Guardian, Versionium...) runs inside
# its own compartment, which contains it. Its process is emerge.exe (replacing its server.js), and that is what bridges the system's drawbridge
# (component registry, event bus, interaction contract) on two edges: to COS's supervisor (start, stop, health, resume state), and to RAID
# (the reasoning: requests in, contracts, the data it reaches into when a system is down, with Cortex as the book keeper and fallback).
# Nothing in the repos moves for this; the Compartment-OS repo is the OS, and each system enters it as a compartment when its drawbridge is done.

# ADDENDUM 2026-12-04 (0.60.713) — CS11 (d): RAID's data in raid/data (his)
# James, 2026-12-04: "yes each system is in charge of it's own data." cortex/data/raid (routing, addresses.node, inputs), cortex/data/contracts/v2
# and data/raid (input, output, the CFR ledger) moved into raid/data, never committed. raid/reasoning (routing.js, contract-v2-door.js,
# contract-intake.js), cortex/boot.js and scripts/mco5-one-real-job.js read it there. JAA's raid_* tables in cortex/memory are not moved yet.
# Axioms: sovereignty (§5.9, each system owns its data in its own folder).
