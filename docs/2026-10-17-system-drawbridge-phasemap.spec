spec:
  meta:
    name:     system-drawbridge
    version:  1.0.0
    date:     2026-10-17
    release:  "0.60.126 (DB1)"
    uuid:     nexus-system-drawbridge-phasemap-v1-0000-2026-1017-jamesbrooks-001
    owner:    "lib (the census and the drawbridge) · every system with a registry-components.js · orchestrator (the handshake) · loom (the self-model)"
    status:   "MAPPED 2026-10-17. DB1 BUILT 0.60.126 (the census and the ratchet). DB9/DB10 PARTLY BUILT 0.60.127. DB13 BUILT, DB14 PARTLY BUILT 0.60.128. DB18 BUILT, DB17 census 0.60.129. P33a (sovereign-node P33) BUILT 0.60.130, P33b 0.60.131. DB0a-DB0c are his to decide; DB2-DB8 OPEN."
    voice: >-
      The ideas, the direction and the calls are James's. `james:` is his, verbatim. `does:` is the coder's reading, his to
      correct. `pushback:` is where the coder thinks the plan as said has a hole — his to decide.
    origin: >-
      James, 2026-10-17: "lets work on wiring everything together. i want to eventually have the component registry for each
      system be the interaction contract and event bus, with handshake verification. basically the spine of each system,
      like looms component registry but as the drawbridge for each compartment for each system, the only way to interact
      between systems. using the api routes, and cli interface. ui floats ontop"
      · just before, on the debugging systems: "need the debugging, intelligence,cos and debugging system, cfr and rfr2, sigma
      deviation and tensino and frictoin system for debugging. should be soome phases recentlty"
    axioms: docs/AXIOMS-v3.1.md — §3.3 map before build, §8.6 reuse before build, §1.1 nothing pretends to work, §1.2 nothing silently fails, §5.2 the contract is the bridge

  # ── What exists (read 2026-10-17, before mapping) ───────────────────────────
  exists:
    - "His design is already written, once, in the COS archetype (cos/archetype/nexus-system): registry-components.js is
      'the spine. Every component connects only to this'; lib/bus.js is 'the one way an event moves' (ledger first, undeclared
      events marked); lib/handoff.js is 'the drawbridge' and quotes him — 'each system hands the file off to the target
      system, using the registry and handshake verification to tag the progress and success or failure of the handoff and
      why'; interaction-contract.json names POST /handoff 'the drawbridge'. Every new system made from the archetype has it."
    - "No existing system was made from the archetype (build-from-the-spec found_1_10_0 said the same of genesis). 13 systems
      have a registry-components.js (cortex, idearium, guardian, loom, ollama, intelligence, clear-glass, emerge, versionium,
      architect, copilot, nexus-healer, clear-glass/seam), but there it is a ROUTE list (id, route, params, permissions,
      hooks): no consumers, no wires, no events emitted or heard. Read: intelligence 61 rows, cortex 24, loom 25, ollama 9 —
      0 with wires."
    - "orchestrator/lib/contract-handshake.js already verifies a system over HTTP: it fetches /api/contract, checks the id,
      the routes and a schema hash, and holds a trust state (UNVERIFIED, VERIFIED, DEGRADED, MISMATCH, UNREACHABLE). It
      covers systems that boot as services, not code that one system requires from another."
    - "contracts/nexus-interaction-contract.js, contracts/SYSTEM-CONTRACTS.js, contracts/event-contract-baseline.json (a
      ratchet already used for events), seams/seam-contracts.js, docs/seam-component-registry.spec (comp_id, compartment),
      idearium/event-taxonomy.cjs and cortex/core/raid/event-taxonomy.js, loom/maps/* and loom's registry."
    - "Measured 2026-10-17 by the coder (a scratch census, which DB1 makes the real one): 1,314 JS files across 22 top-level
      systems; 1,547 relative require()s cross a system boundary, over 133 system pairs. Of these, 184 go system to system
      without lib/ on either end (idearium -> cortex 30, orchestrator -> cortex 29, idearium -> cos 23, copilot -> cortex 22,
      lib -> cortex 89 and lib -> cos 82 run the other way: the shared library reaching up into systems)."

  # ── His decisions, open ─────────────────────────────────────────────────────
  decisions:
    DB0a_is_lib_a_system:
      question: "Is lib/ a system behind its own drawbridge, or the shared kernel that any system may require directly?"
      options:
        - "kernel (coder's recommendation): lib/ holds primitives (atomic write, node envelope, zip, step gates). A system may
          require it directly; the drawbridge governs system to system. lib/ requiring UP into a system (lib -> cortex 89,
          lib -> cos 82) is then a defect: those modules belong to the system they reach into, or the call goes through the
          drawbridge."
        - "system: everything crosses the drawbridge, lib/ included. 1,547 calls to move, most of them for no gain."
      status: "DECIDED 2026-10-17 by his axioms (applied by the coder, under his rule \"use the axioms in the docs for each disicio nthat doesn't show my competence\") — D1: lib/ is the kernel, mounted read-only (§5.9, §0.5, §10.1, §5.14); see docs/2026-10-17-decisions-by-the-axioms.spec"
    DB0b_in_process_or_http:
      question: "When two systems run in the same process, does a crossing go over HTTP (the API route) or in-process through
        the same contract?"
      options:
        - "one contract, two transports (coder's recommendation): the drawbridge looks up the capability in the target's
          registry, checks the handshake, logs the crossing on the bus, then calls in-process or over HTTP. The contract and
          the record are the same either way; only the hop differs. HTTP for everything adds a network hop to calls made
          thousands of times a run."
        - "HTTP always: the API route is the only door, as he said ('using the api routes, and cli interface')."
      status: "DECIDED 2026-10-17 by his axioms (applied by the coder, under his rule \"use the axioms in the docs for each disicio nthat doesn't show my competence\") — D2: routes and CLI between systems, in-process within one; one contract (§5.10, §5.11, §5.14); see docs/2026-10-17-decisions-by-the-axioms.spec"
      pushback: "His words name the API routes and the CLI as the way. The coder reads that as 'the contract IS the routes and
        commands', not 'every call must be an HTTP request'. To confirm."
    DB0c_how_it_is_enforced:
      question: "How does 'the only way to interact between systems' become true without breaking 1,547 calls at once?"
      options:
        - "a ratchet (coder's recommendation; DB1 built it): today's crossings are a baseline; a NEW crossing outside the
          drawbridge fails a test; each migration lowers the baseline and the baseline can never rise. The same pattern
          contracts/event-contract-baseline.json already uses for events."
        - "observe only: count and show, enforce later."
        - "refuse now: any crossing outside the drawbridge throws. Breaks Nexus today."
      status: "DECIDED 2026-10-17 by his axioms (applied by the coder, under his rule \"use the axioms in the docs for each disicio nthat doesn't show my competence\") — D3: the ratchet (§0.4, §1.2, §3.1); see docs/2026-10-17-decisions-by-the-axioms.spec"

  # ── Phases, bottom-up ───────────────────────────────────────────────────────
  phases:
    DB1_the_census_and_the_ratchet:
      status: "BUILT 0.60.126"
      does: >-
        lib/system-boundary.js reads every system's source and lists each require() that crosses from one system into another
        (from file, to file, the pair). census() gives the totals per pair; check() compares against
        contracts/drawbridge-baseline.json and reports new crossings (drift) and closed ones (progress). GET /api/system/drawbridge,
        command `system drawbridge [--new]`, loom wires (loom/maps/run-state-map.js). The test fails if a new crossing appears
        between systems (lib/ excluded until DB0a is decided).
      stands_on: "the scratch census of 2026-10-17; the ratchet pattern of contracts/event-contract-baseline.json; loom's
        scanner idea (declared ≠ served) applied to system boundaries."
      ui: "deferred to DB7, said: today the numbers are on the command and the route."
    DB2_the_registry_says_what_it_offers:
      status: "LATER — an idea, shelved 2026-11-07 (his: 'Those are all top of my head ideas'; the door is one idea, docs/FRAMEWORK-THREADS.md T8; picked up by the system that owns it: each system its own door, docs/2026-11-07-phases-are-ideas-phasemap.spec PIC0); was: OPEN"
      does: >-
        Each system's registry-components.js gains, beside its route rows, what it offers other systems (capabilities: name,
        the file and export that serve it, the route and command that reach it), the events it emits and the events it hears.
        Seeded from DB1: every crossing today names a target file and export, which is a capability the target is already
        giving away undeclared. Loom reads it, so the registry is wired, not a list.
    DB3_the_drawbridge:
      status: "LATER — an idea, shelved 2026-11-07 (his: 'Those are all top of my head ideas'; the door is one idea, docs/FRAMEWORK-THREADS.md T8; picked up by the system that owns it: each system its own door, docs/2026-11-07-phases-are-ideas-phasemap.spec PIC0); was: OPEN"
      does: >-
        lib/drawbridge.js: cross(from, to, capability, args). Looks the capability up in the target's registry (DB2), checks
        the handshake (DB5), records the crossing on the bus (DB4), then calls it (in-process or HTTP, per DB0b). A capability
        not declared is refused and said why. The archetype's lib/handoff.js is the file-moving form of the same door, for
        work that should be tangible (his words in it); cross() is the call form. Both write the same record.
      expanded_2026_11_29_many_things_and_the_bookkeeper: >-
        His words, 2026-11-29 (ideas, mapped, not built): "than architect in idearium can be used to manage each systems architecture. then loom
        will be on it's way out, or it will read each systems drawbridge. then again cortex is the book keeper. also what about a ledger graph in
        cortex for the bookkeeping. node ledger. event ledger per system. using the drawbridge as a interaction point, could use that for tracking
        handoffs, contracts, friction or tension, drawbridge could also move physical files in the re4spective systems input as a queue to hold
        it. then each system could use that folder to import and run work." · "just know the drawbridge is also the event bus, interaction
        contract, event gate, and more. its not one thing. just like cie-eg in emerge."
        Read against what exists: (1) the drawbridge is several things at once (event bus DB4, interaction contract, event gate, handshake DB5,
        registry DB2), as CIE-EG is in Emerge: never reduced to one. (2) Architect in Idearium manages each system's architecture through its
        drawbridge (RF0c reads a system against a template or spec). (3) Loom either retires or only reads each system's drawbridge (its
        capability-map already reads each registry-components.js; COS's added 2026-11-29). (4) Cortex the bookkeeper: a ledger graph, a node
        ledger and an event ledger per system, fed by every crossing at the drawbridges (handoffs, contracts, friction, tension). (5) The file
        form: the drawbridge moves a handoff's files into the receiving system's input folder, which holds them as its queue; the system imports
        and runs work from there (the archetype's lib/handoff.js and its processing/, done/, failed/ folders, cos/archetype/nexus-system/).
    DB4_one_bus_per_system:
      status: "LATER — an idea, shelved 2026-11-07 (his: 'Those are all top of my head ideas'; the door is one idea, docs/FRAMEWORK-THREADS.md T8; picked up by the system that owns it: each system its own door, docs/2026-11-07-phases-are-ideas-phasemap.spec PIC0); was: OPEN"
      does: >-
        Every crossing and every system event goes through the system's bus, archetype-style: ledger first, an undeclared
        event delivered but marked. Reuses idearium/event-taxonomy.cjs and cortex/core/raid/event-taxonomy.js as the declared
        events; nexus/nexus-bus.js carries them between systems.
    DB5_the_handshake_for_every_system:
      status: "LATER — an idea, shelved 2026-11-07 (his: 'Those are all top of my head ideas'; the door is one idea, docs/FRAMEWORK-THREADS.md T8; picked up by the system that owns it: each system its own door, docs/2026-11-07-phases-are-ideas-phasemap.spec PIC0); was: OPEN"
      does: >-
        orchestrator/lib/contract-handshake.js extended from HTTP services to every system in the registry: its contract is
        its registry (routes, capabilities, events), hashed; the trust state is checked at boot and on change, and a crossing
        into a MISMATCH or UNREACHABLE system is refused with why.
    DB6_move_the_crossings:
      status: "LATER — an idea, shelved 2026-11-07 (his: 'Those are all top of my head ideas'; the door is one idea, docs/FRAMEWORK-THREADS.md T8; picked up by the system that owns it: each system its own door, docs/2026-11-07-phases-are-ideas-phasemap.spec PIC0); was: OPEN"
      depends_on: [SV7_intelligence_cos_cortex]   # 2026-10-24: cut into SV0–SV7 (docs/2026-10-23-cos-spine-phasemap.spec addendum (b))
      does: >-
        The crossings move to the drawbridge one system pair at a time, largest first, each move lowering the DB1 baseline.
        The debugging systems go first, because he asked for them: intelligence (cfr, rfr2, sigma) and diagnostic (friction,
        tension) are offered as capabilities with routes and commands — this is GW23 (wire what exists) of
        docs/2026-10-15-gate-held-work-phasemap.spec, done through the drawbridge.
    DB7_the_ui_floats_on_top:
      status: "LATER — an idea, shelved 2026-11-07 (his: 'Those are all top of my head ideas'; the door is one idea, docs/FRAMEWORK-THREADS.md T8; picked up by the system that owns it: each system its own door, docs/2026-11-07-phases-are-ideas-phasemap.spec PIC0); was: OPEN"
      james: "ui floats ontop"
      does: >-
        A drawbridge view reads only the routes: each system, its gate (trust state), what it offers, the crossings today and
        the ratchet's number going down. No logic in the UI.
    DB8_agents_have_it:
      status: "LATER — an idea, shelved 2026-11-07 (his: 'Those are all top of my head ideas'; the door is one idea, docs/FRAMEWORK-THREADS.md T8; picked up by the system that owns it: each system its own door, docs/2026-11-07-phases-are-ideas-phasemap.spec PIC0); was: OPEN"
      does: "Every drawbridge route has a command row, so copilot and every agent reach it through nexus.command."

  build_order: [DB1, DB2, DB6 (debugging systems), DB3, DB4, DB5, DB7, DB8]

  # ── ADDENDUM 2026-10-17 (a) — his answers, and what the registry holds ─────
  # Asked about DB0a-DB0c (lib/ a system or the kernel; in-process or HTTP; how it is enforced), he answered:
  # James, 2026-10-17: "shadow and negative space reasoning for debugging. maybe every repo has to generate a component
  # registry. the component registry can also be a dependancy graph?
  # yes, interaction contract and event bus and queue and dependancy and wiring harness and spine and the only way to
  # interact between the systems using the api routes and the cli interface, with a handshake verification for the ui and
  # handoffs for contracts and nodes, etc for tracking, debugging, making the ui disposable, soveriegn.
  # cos is the isolated compartment for each system using the regisry as a drawbridge"
  addendum_a:
    decided:
      - "The registry is all of these at once (his list): the interaction contract, the event bus, the queue, the dependency
        graph, the wiring harness and the spine. The only way between systems is the API routes and the CLI."
      - "A handshake verification for the UI. Handoffs for contracts and nodes. The purpose, in his words: tracking, debugging,
        making the UI disposable, sovereign."
      - "COS is the isolated compartment for each system, with the registry as its drawbridge."
      - "Every repo generates its component registry, and the registry is also its dependency graph (asked as a question;
        the coder's answer: yes, it already is one — loom's wires are require() edges, and idearium/repo/architecture.js
        already derives a repo's registry with components, wires, consumers and orphans)."
      - "Shadow and negative space reasoning for debugging."
    DB0b_reading: >-
      His words, "the only way to interact between the systems using the api routes and the cli interface", answer DB0b as
      routes and CLI. The coder's recommendation (the same contract also called in-process) is NOT his decision. To confirm:
      the coder reads COS compartments as making this physical: a system in its own compartment cannot require() another's
      files, so the routes and the CLI are the only door that remains. The cost, said: calls made thousands of times a run
      become HTTP calls; DB3 must measure that before the large pairs move.
    DB0a_still_open: >-
      If each system is its own COS compartment, lib/ either goes into each compartment (the kernel, copied or mounted
      read-only) or becomes a system behind routes. He has not said which. The coder's recommendation stays: kernel, mounted.
    DB0c_reading: "He did not object to the ratchet; it stays, observing and stopping new drift. Not taken as his decision."
    exists_for_it:
      - "Shadow and negative space are his idea of 2026-09-29 ('What about using shadow and negative space reasoning?'),
        built 0.39.282 as lib/shadow.js for build steps: a step declares what must exist after it (files, events, fields);
        when it settles, each absence becomes a gap (lib/gap-field.js) and a liminal item for intelligence; CK-230 checks it.
        emergence/vendor/rfr2/liminal/negative-space.js is the conversational form (what is circled and avoided)."
      - "A repo's registry is generated already, on request: GET /api/repos/:uuid/architecture (idearium/repo/architecture.js,
        0.39.284 W7 + 0.39.286 RC2, his words there: 'the registry ... is its self the doorway'); POST writes ARCHITECTURE.json
        and its nodes. It is not generated by default, and Nexus's own systems are not read this way."
      - "lib/system-registry.js (his 2026-09-06 'need a system registry.') is the RUNTIME half: each kernel's port, health URL and
        version merged from autopilot, diagnostic and lib/version.js, with drift between them reported. DB5 composes it. (0.60.127
        first overwrote it by reusing the name; restored the same day, and the source half is lib/drawbridge-registry.js.)"
      - "The queue: the archetype's handoff folders (input/ processing/ done/ failed/), docs/seam-queue.spec, lib/queue.js. The
        wiring harness: loom/maps/*. The contract: interaction-contract.json and orchestrator/lib/contract-handshake.js. The
        bus: nexus/nexus-bus.js and the archetype's lib/bus.js. COS compartments: lib/cos-bridge.js, cos/compartment."
  phases_added:
    DB9_every_repo_generates_its_registry:
      status: "LATER — an idea, shelved 2026-11-07 (his: 'Those are all top of my head ideas'; the door is one idea, docs/FRAMEWORK-THREADS.md T8; picked up by the system that owns it: each system its own door, docs/2026-11-07-phases-are-ideas-phasemap.spec PIC0); was: PARTLY BUILT 0.60.127 — Nexus's own systems: lib/drawbridge-registry.js registryOf/graph (GET /api/system/registry[/:system], `system registry`). OPEN: a repo's registry generated by default on import or chunk (architecture.js runs only on request)."
      does: >-
        A repo's registry (architecture.js) is generated when it is imported or chunked, not only on request, and kept as
        nodes. Nexus's own systems get the same: each system's generated registry is its dependency graph (what it depends
        on, what it offers, who consumes it), seeded by DB1's crossings. The hand-kept registry-components.js stays as the
        declared half; the generated one is the observed half.
    DB10_shadow_and_negative_space_at_the_drawbridge:
      status: "LATER — an idea, shelved 2026-11-07 (his: 'Those are all top of my head ideas'; the door is one idea, docs/FRAMEWORK-THREADS.md T8; picked up by the system that owns it: each system its own door, docs/2026-11-07-phases-are-ideas-phasemap.spec PIC0); was: PARTLY BUILT 0.60.127 — from source: declared routes not served, dangling wires (absent), files reached past the drawbridge (extra); settle → gaps through lib/shadow.js. OPEN: the runtime half (events seen on the bus, handshakes answered, handoff receipts) waits on DB4/DB5. Said: lib/drawbridge-registry.js itself adds one upward crossing (into loom/scanners/capability-map.js), held in the baseline by name; it moves to loom's route when DB3 lands."
      does: >-
        The declared registry is the shadow; what is observed (DB1 crossings, served routes, events seen on the bus,
        handshakes answered, handoffs received) is what is present. The negative space is read as data through lib/shadow.js,
        the same path as build steps: declared but never served or used (a dead route, an event nobody emits, a handoff with
        no receipt), and used but never declared (a crossing, an undeclared event). Each absence is a gap and a liminal item,
        so intelligence (cfr, rfr2, sigma) reasons over what did not happen at a boundary. This is the debugging he asked for.
    DB11_cos_compartment_per_system:
      status: "LATER — an idea, shelved 2026-11-07 (his: 'Those are all top of my head ideas'; the door is one idea, docs/FRAMEWORK-THREADS.md T8; picked up by the system that owns it: each system its own door, docs/2026-11-07-phases-are-ideas-phasemap.spec PIC0); was: PARTLY BUILT 0.60.134 — James: /'and you know i mean cos compartment right? make a template for it now that loom holds/'. loom/templates/cos-compartment.js: each system's compartment (the nexus-self-<system> his 0.39.261 made) with a checkable intent (end state: sovereign), mounts, drawbridge, stores, and a seal ready only when sovereign; served by loom (/api/compartments). OPEN: moving a sealed system in (its process run inside, its folder read-write) — nexus-healer first."
      does: >-
        Each system runs in its own COS compartment (lib/cos-bridge.js), and its registry is its drawbridge: routes, CLI,
        handoffs. It comes after DB6, because a system cannot be isolated while other systems still require() its files.
        The ratchet's number reaching zero for a system is the proof that it can move into its compartment.
    DB12_the_ui_handshake:
      status: "LATER — an idea, shelved 2026-11-07 (his: 'Those are all top of my head ideas'; the door is one idea, docs/FRAMEWORK-THREADS.md T8; picked up by the system that owns it: each system its own door, docs/2026-11-07-phases-are-ideas-phasemap.spec PIC0); was: OPEN"
      does: >-
        A UI declares the routes and events it uses; at load it shakes hands with the system's registry, and a call to
        anything the registry does not declare is refused and shown. The UI holds no state and no logic of its own, so it can
        be thrown away and rebuilt (disposable); the system runs without it (sovereign).
  build_order_a: [DB9 (Nexus's systems first, from DB1), DB10, DB2, DB6 (debugging systems), DB3, DB4, DB5, DB12, DB7, DB11]

  # ── ADDENDUM 2026-10-17 (b) — sovereign systems; his system-registry.js is the tunnel ──
  # Context: the coder had counted 12 systems with a registry and 17 without, and asked whether to draft the missing ones.
  # James, 2026-10-17: "okay each system needs one right?" · then: "each system is soveriegn and self contained. use the
  # compartments to isolated each system, integrate the system-registry.js as the tunnel or drawbridge? then through that
  # access the command line interface, and routes in the api and toasts, the heartbeat system for status of the system using
  # routes?"
  addendum_b:
    decided:
      - "Each system needs a registry (his 'each system needs one right?', answered yes by the coder)."
      - "Each system is sovereign and self-contained, isolated in its own COS compartment (DB11, now his decision)."
      - "lib/system-registry.js (his 2026-09-06 module) is the tunnel: the one place a system is reached. Through it: the CLI,
        the API routes, the toasts, and the heartbeat, with status read over routes."
    reading_to_confirm: >-
      The coder reads 'the tunnel or drawbridge' as: lib/system-registry.js stays the one answer to 'where is system X and
      how do I reach it' (it already merges port, health URL, phase, data dir and version for 14 systems), and is extended with
      what each system offers (its routes from registry-components.js, the commands that reach it, the toasts it declares)
      and how it is (its heartbeat, read from its health route). lib/drawbridge-registry.js (0.60.127) stays the source-side
      check that feeds it (declared vs what the source holds). Two modules, one registry: the runtime face and the source face.
    exists_for_it:
      - "lib/system-registry.js build/get/list: 14 systems, each { name, port, healthUrl, healthPath, phase, critical,
        optional, onDemand, dataDir, label, version, sources }, from autopilot ALL_KERNELS, diagnostic SYSTEMS and
        VERSION.services, read from source text so nothing is started; drift between the three reported."
      - "Heartbeat: lib/heartbeat.js (beats, BPM, 3 missed = degraded, 10 = dead) and lib/pulse-watch.js."
      - "Toasts: idearium/ui/js/app.js decides which event names toast, in the UI's own code; no system declares its toasts."
      - "Compartments: lib/cos-bridge.js createCompartment / mountPath / listCompartments / tree."
  phases_added_b:
    DB13_the_tunnel:
      status: "BUILT 0.60.128 (read side)"
      does: >-
        lib/system-registry.js gains tunnel(name): the system's runtime entry plus what it offers — its declared routes
        (registry-components.js), the command rows that reach those routes (idearium/cli/route-commands.js), and its toasts
        (DB15) — and heartbeat(name): its health route called, with status (up, degraded, down), latency and why. GET
        /api/system/tunnel[/:name], `system tunnel [<name>]`. The read side only: a call THROUGH the tunnel is DB3.
    DB14_heartbeat_over_routes:
      status: "LATER — an idea, shelved 2026-11-07 (his: 'Those are all top of my head ideas'; the door is one idea, docs/FRAMEWORK-THREADS.md T8; picked up by the system that owns it: each system its own door, docs/2026-11-07-phases-are-ideas-phasemap.spec PIC0); was: PARTLY BUILT 0.60.128 — one probe per call through its health route. OPEN: lib/heartbeat.js beating every system from the registry, its degraded/dead events on the bus, kept across restarts."
    DB15_toasts_declared:
      status: "LATER — an idea, shelved 2026-11-07 (his: 'Those are all top of my head ideas'; the door is one idea, docs/FRAMEWORK-THREADS.md T8; picked up by the system that owns it: each system its own door, docs/2026-11-07-phases-are-ideas-phasemap.spec PIC0); was: OPEN"
      does: >-
        A system declares in its registry which of its events a person should see (toasts: [{ event, level, text }]). The UI
        toasts what the registry says instead of a list in app.js, so the UI holds no knowledge of its own (disposable).
    DB16_a_registry_for_each_system:
      status: "LATER — an idea, shelved 2026-11-07 (his: 'Those are all top of my head ideas'; the door is one idea, docs/FRAMEWORK-THREADS.md T8; picked up by the system that owns it: each system its own door, docs/2026-11-07-phases-are-ideas-phasemap.spec PIC0); was: PARTLY BUILT 0.60.229 — drafted for the systems with none (0.60.231, Idearium's 15 only: orchestrator, cos, components; lib/registry-draft.js; <system>/registry-components.draft.json); OPEN: his acceptance, system by system"
      does: >-
        A registry drafted for every system that has none (cos, nexus, warp, orchestrator, meta, siso, cli, cockpit,
        diagnostic, auth, mesh; then remote-desktop, emergence, jaa, erosmancer, sentinel, security) from its source: the
        routes it serves, its commands and events (idearium/repo/architecture.js readers), and the files other systems reach
        into today (DB1) as its first capabilities. Drafts are proposals, his to accept.
      open_question: "Which folders are systems. The coder's reading: contracts, hooks, service, components and
        architecture-spec are parts of other systems; ui and tablet are faces on routes; lib is DB0a."
  build_order_b: [DB13, DB14, DB16 (cos first), DB15, DB11, DB3, DB12]

  # ── ADDENDUM 2026-10-17 (c) — files stay with their system; nodes in relation to their system ──
  # Context: 0.60.128 had just made his lib/system-registry.js the tunnel, and the coder had listed what comes next.
  # James, 2026-10-17: "all system relevant files should stay with the system.
  # the data nodes should reflect guardians nodes but in relation to the system they are for."
  addendum_c:
    decided:
      - "A file that serves one system lives in that system's folder (his words: 'all system relevant files should stay with
        the system'). It follows from his 'sovereign and self contained' (addendum b): a compartment can only hold what is in
        its folder."
      - "Each system's data nodes are in Guardian's shape (data/nodes/<type>/<id>.<type>, lib/node-export.js's envelope) and
        carry their relation to the system they are for."
    exists_for_it:
      - "lib/system-nodes.js (0.39.271 X1-X3, his 'exactly like gaurdian where all data, commands, etc are physical node
        types') already writes every system's capability, command and system nodes into <system>/data/nodes, regenerated at
        boot by the orchestrator. What was missing: every node said system: null, and no node held the system's relations."
    reading_to_confirm: >-
      'In relation to the system they are for' is read by the coder as: each node names its system, and the system's
      dependencies are nodes too (one .wire per system it depends on, with the file edges behind it; the .system node says
      what it depends on and who consumes it). Another reading: each node names the other systems IT touches (a command
      node naming the systems its handler reaches). Only the first is built; the second needs DB4's bus. To confirm.
  phases_added_c:
    DB17_files_stay_with_their_system:
      status: "LATER — an idea, shelved 2026-11-07 (his: 'Those are all top of my head ideas'; the door is one idea, docs/FRAMEWORK-THREADS.md T8; picked up by the system that owns it: each system its own door, docs/2026-11-07-phases-are-ideas-phasemap.spec PIC0); was: PARTLY BUILT 0.60.129 — the census: lib/system-boundary.js homes(), GET /api/system/homes, `system homes [<system>]`. OPEN: the moves, one system at a time, each a proposal: the file moves into its system and leaves a one-line re-export at the old path, so nothing that requires it breaks, then the re-export goes when the ratchet shows no one uses it."
      measured: "0.60.129: 495 files in the shared folders (lib, hooks, service, contracts, components, architecture-spec,
        seams). 93 belong to one system: used only by it, or named for it in hooks/ or service/ (idearium 34, copilot 14,
        guardian 9, cortex 9, nexus 5, clear-glass 4, orchestrator 4, cli 3, others 1-2). 58 are required by nothing through a
        static path. Those are not dead without a check:
        tools and entry scripts are loaded by name."
    DB18_nodes_in_relation_to_their_system:
      status: "BUILT 0.60.129 — lib/system-nodes.js: meta.system on every node; .wire nodes (GENERATED_TYPES + wire) from
        DB1; the .system node holds depends_on and consumed_by. A wire that stops holding is archived, not deleted.
        Regenerated at boot (orchestrator), so the nodes on his machine update on the next start; data/** is not committed."
  found_c:
    - "DB1's pattern missed `_require(...)`: idearium reaches other systems through createRequire, and \\brequire needs a word
      boundary that `_require` lacks. 22 crossings had always been there and were unseen (idearium to cos 6, cortex 5, ollama
      3, intelligence 3, loom 2, others 1 each). They were added to the baseline as seen_late, with that reason; they are not
      new drift. Found because homes() said lib/system-registry.js is used only by cli, while idearium's API uses it."
  build_order_c: [DB17 moves (hooks/ and service/ first: 12 files named per system), DB16, DB15, DB14, DB11]

  # ── ADDENDUM 2026-10-17 (d) — each system reads, writes and manages its nodes; this is phased already ──
  # James, 2026-10-17: "each system, reads, writes, and manages its nodes. each system has a database for each index of nodes
  # with all the history. listener, schemas for all the  node types, the database. nodes for all persistant data. look at the
  # node taxonomy in lib, as a baseline. using nodes as a way to make the system explicit. look at the architecture spec in
  # idearium.
  # thats the point of using the component registry as the spine that way its easy to move them around and use it as a map.
  # look at all of the specs for nodes, each tool, command and route has its events. expand capabilities through the nodes.
  # all of this and more is phased already."
  addendum_d:
    decided:
      - "Each system reads, writes and manages its own nodes, with a database per node index holding all the history, a
        listener, and schemas for every node type. All persistent data is nodes. Nodes make the system explicit."
      - "The registry is the spine BECAUSE it lets components move and serves as the map."
      - "Each tool, command and route has its events. Capabilities expand through nodes."
      - "His instruction: this is phased already, so the existing phases are the plan, not this map."
    owned_by_existing_phases:
      - "docs/2026-09-11-sovereign-node-architecture-phasemap.spec (addendum 2026-10-10): P33 every system runs its node
        registry; P36 an event ledger per registry (= DB4 here); P37 the UI floats on the registry (= DB7/DB12); P38 every
        graph has its route, command and node; P35 Copilot reads, edits and creates nodes; P3 schemas; P8 per-system
        registry (= DB16); P13 handshake (= DB5)."
      - "docs/2026-09-29-nex-node-store-phasemap.spec: invariants I0-I9 (everything that persists is a node; one store per
        system); N6 time/history; N8 one writer per system; N17 data moves to its owning system (= DB17); N24 YAML node types."
      - "docs/2026-10-05-build-from-the-spec-phasemap.spec: SB20 each system owns its own; SB22 capability → command → events
        as nodes."
      - "docs/architecture-spec/architecture-spec.spec addendum 2026-10-10: NODE_SYSTEM, STORE_IS_A_NODE, THE_STACK (UI →
        contract → registry by module → bus → event ledger per registry → node registry → own store); its census: node
        registry running in 1 of 16 systems."
      - "idearium/spec-engine/templates/architecture-spec.template.yaml and cos/archetype/nexus-system: the target shape,
        built once as a template, used by no existing system."
      - "NODE-TAXONOMY.md (repo root, not lib/ — the coder's correction of 'in lib'): 39 slots; per-system
        <system>/spec/<system>.node-taxonomy.spec in 13 systems."
    this_map_from_here: "DB phases that duplicate an owning phase above are carried by it; DB13/DB17/DB18 stay (built here).
      New work names the owning phase id first."
    found_d:
      - "guardian/jaa-store.js is the shared store (cortex, idearium, clear-glass, intelligence, copilot, versionium and cli
        require it) living inside guardian: a kernel file in one system's folder, the inverse of DB17. 0.60.130 moves it to
        lib/jaa-store.js, with guardian/jaa-store.js left as a one-line re-export."
      - "The adapter JaaStore → node-index (query aliased to all) is written three times: intelligence/lib/domain-nodes.js,
        copilot/lib/inject-config.js, versionium/lib/store.js. lib/node-registry.js holds it once; the three stay until each
        moves onto it (reported, not removed: §0.3)."
      - "guardian/lib/node-registry.js, the one live registry, indexes into the CENTRAL cortex store, not guardian's own."
      - "74 files under */data/node-index are tracked in git with no writer in the tree (an old run's state)."
  P33_slices:
    P33a_a_registry_for_any_system:
      status: "BUILT 0.60.130"
      does: >-
        lib/node-registry.js createNodeRegistry({ system }): Guardian's proven per-file logic (parse, type check, schema
        check, ledger line, index, bus event) as an instance any system can run over <system>/data/nodes, indexed into the
        system's OWN store <system>/data/node-index (lib/jaa-store.js): a nodes_<type> table per index and a
        nodes_<type>_ledger with all the history. scan() indexes now; start() adds the listener (fs.watch per type folder).
        lib/system-nodes.js sync() scans each system it writes into that system's own store (not guardian, which runs its
        own registry). GET /api/system/nodes/:system[?type&id], `system nodes <system> [<type> [<id>]]`.
    P33b_each_system_runs_its_listener:
      status: "BUILT 0.60.131 — James: \"do it. what other systems?\" 12 systems start their listener at boot; guardian on the shared registry and its own store; one writer per database (N8)"
      does: "Each system's own server starts its registry's listener at boot, so the system manages its nodes in its own
        process (sovereign). Guardian moves onto the factory, indexed into guardian's own store."

  # ── ADDENDUM 2026-10-17 (e) — diagnostic and the healer, one system ──────────────
  # James, 2026-10-17: "diagnostic and nexus healer should be one system."
  # His decision. The coder's reading of how, by the axioms: the healer joins diagnostic (diagnostic runs, under autopilot at
  # :7825, and holds the heal loop; nexus-healer never ran). The name "diagnostic" is a reading, to confirm. Built 0.60.136:
  # nexus-healer moved under diagnostic/ (healer/api, healer/cli, schemas, spec, registry), served under /healer, its data in
  # diagnostic's own store; diagnostic gains its first registry (healer rows + its contract's routes, read from the contract).
  # Effect on this map: there is one fewer system; DB16's list loses nexus-healer and diagnostic now has a registry.
  merged:
    nexus_healer_into_diagnostic: { date: 2026-10-17, release: 0.60.136, his_words: "diagnostic and nexus healer should be one system.", archive: _archive/2026-10-17-nexus-healer-into-diagnostic/ }

  # ── ADDENDUM 2026-10-18 (c) — DB3 and DB5's first instance: the compartment terminal ─────────────────────────────────
  # James, 2026-10-18: "Use the component registry as a tunnel into the CLI interface for the terminal in Linux. As an
  # interaction contract with handshake verification." Mapped in docs/2026-10-18-compartment-environment-phasemap.spec: CE3
  # builds DB3's cross() and DB5's handshake for one capability (a compartment's shell), end to end; COS gets its own route
  # (CE1a, DB11's sovereignty applied to COS). DB3/DB5 stay open for every other system.

  # ── ADDENDUM 2026-10-21 (f) — a fork of genesis: sealed in a sandbox, the registry the drawbridge, three tunnels ───────
  # Context: he asked "how does genisis work? is it valuable?"; the coder answered from the code (genesis is the template every
  # new system spec starts from and the shape `system shape` checks; 1 of 12 systems matches it). Then, James, 2026-10-21:
  # "can you add to a fork of genesis spec, its contained in a isolated sandbox using the component registry as a drawbridge, and
  # tunnel into the compartment, the bridge, and interaction contract."
  addendum_f:
    decided:
      - "His: a fork of genesis (genesis itself unchanged) for a system contained in an isolated sandbox, the component registry
        its drawbridge, and tunnels into three places: the compartment, the bridge, and the interaction contract."
      - "Decided by his axioms (§8.6 reuse, §0.3, and the working agreement's 'divergent copies of a spec are two contracts'): the
        fork is a delta file, fork_of genesis 1.5.0, holding only what it adds; idearium/spec-engine/templates.js readSeed gives
        a fork its base first, so a spec started from it carries both. A test fails when genesis moves past the named version."
    reading_to_confirm: >-
      "the bridge" is read as the system-to-system bridge: genesis's lib/handoff.js and the Bridge's request lifecycle
      (handshake, created → accepted → complete | rejected | expired). The other reading, lib/cos-bridge.js (the bridge into
      COS), is the far end of the compartment tunnel, so it is covered either way.
    stands_on:
      - "DB13/DB14 tunnel(name) and heartbeat(name), lib/system-registry.js: the tunnel's outside end."
      - "genesis 1.5.0 REGISTRY_IS_THE_DRAWBRIDGE, SOVEREIGN_FOLDER; lib/drawbridge-registry.js (declared vs source; 'extra' is a way past the drawbridge)."
      - "lib/cos-bridge.js (the one entry into COS); cos/compartment/qemu-runtime.js ephemeral 'windows-sandbox'."
      - "genesis's lib/handoff.js, contracts/handshake.js, interaction-contract.json + GET /contract, lib/commands.js."
  phases_added_f:
    DB19_genesis_sandboxed_fork:
      status: "LATER — an idea, shelved 2026-11-07 (his: 'Those are all top of my head ideas'; the door is one idea, docs/FRAMEWORK-THREADS.md T8; picked up by the system that owns it: each system its own door, docs/2026-11-07-phases-are-ideas-phasemap.spec PIC0); was: PARKED — built 2026-10-21 as a delta (fork_of genesis 1.5.0), test-genesis-sandboxed GSB-01..04 passing; he then said /'i asked for a fork/': a full copy or this delta is his to confirm, and he turned to Idearium building any project"
      depends_on: [DB13_the_tunnel]
      files: [idearium/spec-engine/templates/genesis-sandboxed.spec, idearium/spec-engine/templates.js]
      does: >-
        The fork: six axioms (SEALED_SANDBOX, DRAWBRIDGE_IS_THE_ONLY_CROSSING, THREE_TUNNELS, TUNNEL_IS_DECLARED,
        HANDSHAKE_AT_THE_GATE, SANDBOX_IS_DISPOSABLE), domains sandbox / drawbridge / tunnel, three spine bindings, and a
        six-file catalog (sandbox.json, lib/drawbridge.js, lib/tunnel.js, their two component nodes, tests/sandbox.test.js).
        Registered as template 'genesis-sandboxed'; seeded as genesis + fork.
      proof: "manifest check clean (6 files, 5 layers); GSB-01..04"
    DB20_sealed_archetype:
      status: "LATER — an idea, shelved 2026-11-07 (his: 'Those are all top of my head ideas'; the door is one idea, docs/FRAMEWORK-THREADS.md T8; picked up by the system that owns it: each system its own door, docs/2026-11-07-phases-are-ideas-phasemap.spec PIC0); was: OPEN"
      depends_on: [DB19_genesis_sandboxed_fork]
      files: [cos/archetype/nexus-system.js, cos/archetype/genesis-catalog.js]
      does: >-
        The six files as a sealed COS archetype (nexus-system-sealed), so a system scaffolded from the fork gets them, not only
        the spec: lib/drawbridge.js over the system's own registry-components.js and contracts/handshake.js, lib/tunnel.js with
        the three tunnels, sandbox.json read by COS at create. The catalog regenerated from it, as genesis's is.
      proof: "a system scaffolded from the fork refuses an undeclared crossing with a receipt and crosses each tunnel after the handshake (tests/sandbox.test.js in the skeleton passes)"

  # ── ADDENDUM 2026-10-24 (g) — one registry at every level of recursion; COS agnostic; autopilot to the orchestrator ──
  # Context: RF2 had just put every folder inside one of the 15 systems, and the census showed 2 of 14 sovereign. The coder was
  # reporting how Nexus now starts (npm run start:all → lib/nexus/autopilot.js) when he wrote:
  # James, 2026-10-24: "what about moving autopilot ot the porchastrator folder?
  # remember that nexus uses a component registry for each incremement. so nexus root, then each system, as the event bus interaction
  # contract component registry as the spine for wiring each level of recursion.
  # then cos will use the same registry, same with the ui floating on top, with handshake verification and an event ledger.
  # that makes each system, able to be load balanced, throttled, paused, rewound, despawned, build, created,etc. immense leverage. cos
  # is agnostic"
  # Before it, his own words this extends: addendum (a) 2026-10-17 "interaction contract and event bus and queue and dependancy and
  # wiring harness and spine … cos is the isolated compartment for each system using the regisry as a drawbridge"; DB7 "ui floats ontop".
  addendum_g:
    decided:
      - "One registry shape at every level of recursion: Nexus root → each system → its components. At each level the registry is
        the event bus, the interaction contract and the component registry together, and it is the spine that wires that level to the
        one below (his words)."
      - "COS uses the same registry and nothing else, so COS is agnostic: it knows a registry, not a system (his words)."
      - "The UI floats on top of the same registry, with handshake verification and an event ledger (his words; DB7, DB12)."
      - "What it buys, in his words: each system can be load balanced, throttled, paused, rewound, despawned, built and created."
    reading_to_confirm: >-
      The coder's reading, to confirm: "for each incremement" = for each level of nesting (root, system, component), one schema for
      all of them, so the same code reads any level. "build, created" = COS scaffolds a new system from the registry template
      (DB11/DB20) and builds it, the same as any other.
    autopilot_reading: >-
      "what about moving autopilot ot the porchastrator folder?" was asked as a question; the coder's recommendation is yes, as
      orchestrator/autopilot.js. Autopilot is the supervisor that starts and restarts every system, which is orchestration. One
      constraint: autopilot also restarts the orchestrator's server, so it stays its own process. A folder is not a process: it moves
      in the tree, and still runs beside the server, not inside it. COS keeps finding old releases (lib/nexus/autopilot.js,
      nexus/autopilot.js) through runtime.js entryOf. To confirm.
    found_2026_10_24:
      registries: "11 of the 15 systems have registry-components.js (architect, clear-glass, copilot, cortex, diagnostic, guardian,
        idearium, intelligence, loom, ollama, versionium). None for orchestrator, components, cos, core (lib), and none for Nexus's root."
      merged_view: "lib/system-registry.js merges autopilot's ALL_KERNELS, diagnostic's SYSTEMS and version.js modules (read-only);
        lib/drawbridge-registry.js registryOf/graph reads each system's registry (DB9)."
      lifecycle: "cos/spec/cos-spine.spec: spawn/despawn/balance of compartments (process-runner), pause/resume/checkpoint/rewind
        (cos/workspace/vm-control.js), 'a person's acts or a rule he set; an agent may read and propose'. Not found: throttle,
        load balancing beyond the spec's spawn-and-balance."
  phases_added_g:
    DB21_one_registry_schema_every_level:
      status: "OPEN — picked up 2026-11-07 for the wiring harness (idearium/spec-engine/templates/wiring-harness.spec; his 'The wiring harness' · 'spec it.'); LATER — an idea, shelved 2026-11-07 (his: 'Those are all top of my head ideas'; the door is one idea, docs/FRAMEWORK-THREADS.md T8; picked up by the system that owns it: each system its own door, docs/2026-11-07-phases-are-ideas-phasemap.spec PIC0); was: OPEN"
      depends_on: [DB16_a_registry_for_each_system, DB9_every_repo_generates_its_registry]
      files: [loom/templates/registry-level.spec, lib/registry-level.js, tests/modules/test-registry-level.test.js]
      # files grew 2026-11-07 (the harness, .eg per §17.13): idearium/spec-engine/templates/harness/harness.eg (MOD-HARNESS-READER) in place of loom/templates and lib/registry-level.js
      does: >-
        One schema for a registry at any level: level (root | system | component), id, its children (each a registry of the next
        level), the events it emits and accepts (the bus), the routes and commands it offers (the contract), its components and their
        wires (the registry), and its lifecycle (which verbs it supports). lib/registry-level.js reads and validates any level and walks
        the tree. The existing registry-components.js files are read as the system level unchanged (§8.6).
      proof: "the 11 existing system registries validate as level 'system'; a component registry validates as 'component'; one walk from the root reaches every system"
    DB22_the_root_and_the_missing_four:
      status: "LATER — an idea, shelved 2026-11-07 (his: 'Those are all top of my head ideas'; the door is one idea, docs/FRAMEWORK-THREADS.md T8; picked up by the system that owns it: each system its own door, docs/2026-11-07-phases-are-ideas-phasemap.spec PIC0); was: OPEN"
      depends_on: [DB21_one_registry_schema_every_level]
      files: [registry-components.js, orchestrator/registry-components.js, components/registry-components.js, cos/registry-components.js, lib/registry-components.js]
      does: "Nexus's root registry (its children are the 15 systems) and registries for orchestrator, components, cos and core, written from what each does today (§0.1)."
      proof: "the walk from the root reaches all 15; each new registry's routes are served (loom's declared ≠ served scanners)"
    DB23_autopilot_to_the_orchestrator:
      status: "LATER — an idea, shelved 2026-11-07 (his: 'Those are all top of my head ideas'; the door is one idea, docs/FRAMEWORK-THREADS.md T8; picked up by the system that owns it: each system its own door, docs/2026-11-07-phases-are-ideas-phasemap.spec PIC0); was: OPEN"
      depends_on: []
      files: [orchestrator/autopilot.js, lib/nexus/autopilot.js, package.json, cos/app/runtime.js, lib/nexus-self/systems.js]
      does: >-
        lib/nexus/autopilot.js → orchestrator/autopilot.js through the refactor tool (lib/architecture-apply.js), still its own
        process. package.json scripts and COS's entryOf learn the new path, keeping the old ones for installed releases.
      proof: "npm run start:all boots every system from orchestrator/autopilot.js; a COS release with the old path still starts"
    DB24_cos_reads_only_the_registry:
      status: "LATER — an idea, shelved 2026-11-07 (his: 'Those are all top of my head ideas'; the door is one idea, docs/FRAMEWORK-THREADS.md T8; picked up by the system that owns it: each system its own door, docs/2026-11-07-phases-are-ideas-phasemap.spec PIC0); was: OPEN"
      depends_on: [DB22_the_root_and_the_missing_four, DB11_cos_compartment_per_system]
      files: [cos/manager.js, cos/kernel.js, cos/compartment/process-runner.js]
      does: >-
        COS learns what to run from the registry walk alone (no list of Nexus's systems in COS): each system-level registry is a
        compartment, its lifecycle verbs are what COS may do to it. A registry COS has never seen runs the same way (agnostic).
      proof: "a fixture registry tree with a fake system COS has never seen is spawned, health-checked and despawned"
    DB25_the_lifecycle_verbs:
      status: "LATER — an idea, shelved 2026-11-07 (his: 'Those are all top of my head ideas'; the door is one idea, docs/FRAMEWORK-THREADS.md T8; picked up by the system that owns it: each system its own door, docs/2026-11-07-phases-are-ideas-phasemap.spec PIC0); was: OPEN"
      depends_on: [DB24_cos_reads_only_the_registry]
      files: [cos/manager.js, cos/workspace/vm-control.js, cos/compartment/process-runner.js, idearium/cli/route-commands.js]
      does: >-
        Each verb a registry declares, for any system, through one route and one command row: create, build, spawn, despawn, pause,
        resume, rewind (vm-control's checkpoints), throttle (a rate cap on its routes at the drawbridge) and balance (more than one
        instance behind its registry). Each act is a person's or a rule he set (cos-spine.spec), on the event ledger.
      proof: "each verb on a fixture system: the act, its ledger row, and the state after; an agent's call is a proposal, not the act"
    DB26_the_ui_floats_on_the_registry:
      status: "LATER — an idea, shelved 2026-11-07 (his: 'Those are all top of my head ideas'; the door is one idea, docs/FRAMEWORK-THREADS.md T8; picked up by the system that owns it: each system its own door, docs/2026-11-07-phases-are-ideas-phasemap.spec PIC0); was: OPEN"
      depends_on: [DB25_the_lifecycle_verbs, DB12_the_ui_handshake]
      files: [idearium/ui/desktop.html, idearium/ui/js/registry-view.js]
      does: "A view built only from the registry walk and the event ledger: every level, its state, its verbs. It shakes hands first (DB12)."
      proof: "driven in Clear Glass: the tree shows; a verb runs and its ledger row appears; an undeclared call is refused and shown"
  build_order_g: [DB23, DB21, DB22, DB24, DB25, DB26]

# ── The addenda below were written on brave-cori (claude/brave-cori-eczug1) and ported to main at 0.60.247 (BCR2, his "Port it
# phase-by-phase"), unchanged (§0.3). Their version numbers are that line's. RF2 on main did its own folds, so where they describe folds,
# docs/2026-10-24-fifteen-systems-migration-phasemap.spec says what main did. Their DB16 drafts arrive with the DB16 port.
## ADDENDUM 2026-10-24 (0.60.229) — DB16 drafted; the way to sovereign, measured
James, 2026-10-24: "then we need to resume the component registery for each system, get the mall sovereign, then cos phases to migrate." · to
the choice "1 registries per system (DB16), COS first … 2 specs via local models": "1"
- **Built:** lib/registry-draft.js draft / missing / text. Each draft comes from the tree only: the routes its interaction-contract.json
  declares (lib/route-contract-check.js holds those to the code), its event-taxonomy.js pointed at (the one truth for its event names, ET1),
  the literal event names it emits and handles, the files other systems reach into today (DB1: each is a capability that needs a route,
  DB6), and its own way out by blocker (data, primitive, capability). Written for all 16 systems with none as
  <system>/registry-components.draft.json. GET /api/system/registry-drafts, GET /api/system/registry/:system/draft, `system drafts`.
- **Decided by the axioms (REVERSIBILITY, USER_AUTONOMY: drafts are his to accept):** a draft is JSON under its own name. lib/system-registry.js,
  lib/system-nodes.js and others take any <system>/registry-components.js as declared, so a draft under that name would have been in force
  before he accepted it (the first try did that, caught before commit). JSON because siso is an ES module package and a CommonJS draft broke
  there. Accepting one: it becomes the system's registry-components.js and the system goes onto loom's SYSTEMS list.
- **Measured (sovereignty census, lib/system-boundary.js):** no system is sovereign today. With no way out at all (their own registry, bus,
  handshake and compartment are what is left): auth, erosmancer, jaa, mesh, remote-desktop, security, sentinel, siso. COS: 5 ways out (1 data,
  cos/manager.js → cortex/memory/jaa-db.js; 4 primitives into siso/warp), 39 of its files reached into by others (cos/host/index.js by four
  systems). Orchestrator 38 ways out, cli 20, meta 12, emergence 9, nexus 8.
- **No screen yet:** the drafts are on a route and a command; the UI is deferred, said.
- **Found, not this change's:** test-system-boundary SB-06/SB-08 fail on the committed tree too — three crossings not in the baseline
  (idearium/repo/roadmap-import.js → loom/scanners/phasemap-map.js since 0.60.199; lib/phase-dag.js → the same; lib/verify-first.js →
  cos/testenv/run-target.js). Reported.

## ADDENDUM 2026-10-24 (0.60.230) — his decision: eight folders are not systems
James, 2026-10-24, reading the coder's "auth, erosmancer, jaa, mesh, remote-desktop, security, sentinel and siso already reach into no other
system" (0.60.229's report, which counted them as the systems closest to sovereign): "Aren't systems. They should have been dealt with already"
- **His decision:** those eight are not systems. His axiom §5.9 already said so ("a primitive with none of these [state, lifecycle,
  persistence, execution] is not a system", docs/2026-10-17-decisions-by-the-axioms.spec); the census (lib/system-boundary.js) never
  applied it, and DB16 drafted registries for them. That cost: eight drafts and a wrong "closest to sovereign" list in 0.60.229.
- **What it changed:** lib/system-boundary.js FOLDED, each one's home read from who uses it — auth → orchestrator (its only user,
  orchestrator/orchestrator.js), mesh → guardian (guardian/routes/mesh.js), jaa → guardian (its schema is "Guardian v8 — Schema"), siso → the
  kernel (a primitive cos, emerge and idearium use; PRIMITIVES already said so); erosmancer, remote-desktop, security, sentinel → parked
  (nothing requires them; a use of one is reported as parkedUses, never hidden). Their files count as their home's; they are never listed
  as systems; their eight drafts were withdrawn (generated output, regenerable: nothing lost).
- **The same mistake one level down, decided by the axioms (§5.9; DB16's open question, the coder's reading, to confirm):** the parts of
  other systems (contracts, hooks, service, components, architecture-spec, seams) and the faces (ui, tablet) were listed as "sovereign".
  lib/system-boundary.js PARTS: still scanned (crossings into hooks/ are real edges), never in the sovereignty list. lib/registry-draft.js
  reads the same lists (one truth).
- **"They should have been dealt with already" — what is left, to confirm:** the table only counts them right. Dealing with them means
  moving each into its home (DB17: auth/ into orchestrator/, mesh/ and jaa/ into guardian/, siso/ beside the kernel) and archiving the parked
  four (§0.3: archive, not delete). The coder's reading is that he wants that done; erosmancer (231 files, its own OS spec) may be his own
  project rather than parked code — his to say.
- **Found and fixed on the way:** 0.60.229 put the drafts' route case between `case 'system.registry':` and `case 'system.registry.one':`,
  so GET /api/system/registry answered with the drafts instead of the dependency graph (test-drawbridge-registry SR-07). Moved; guarded.
- **Measured now:** 20 systems; none sovereign. Fewest ways out: cockpit 1 (data), warp 1, emerge 4, cos 4 (1 data, 3 primitive into warp/core).

## ADDENDUM 2026-10-24 (0.60.231) — the systems are Idearium's 15
James, 2026-10-24, after 0.60.230 counted 20 systems: "15 systems. only the ones with a .spec in the directory. all the systems in idearium"
- **His decision:** the systems are exactly Idearium's list, lib/nexus-self/systems.js SYSTEMS: orchestrator, cortex, guardian, idearium,
  architect, diagnostic, intelligence, ollama-bridge (ollama/), versionium, copilot, loom, clear-glass, components, cos, core (the kernel,
  lib/). It supersedes 0.60.230's count of 20, and the coder's reading that put components among the parts (both kept here, §0.3).
- **What it changed:** lib/system-boundary.js realSystems() reads that list; the sovereignty census lists only those 14 folders (core is the
  kernel) and names every other folder with code as unhomed, with who uses it: warp, nexus, meta, emerge, hooks, cockpit, cli,
  architecture-spec, contracts, emergence, seams, service, tablet, ui. The scan itself is unchanged (a require into warp/ is still a real edge,
  and the ratchet's baseline still holds it). lib/registry-draft.js drafts only for those 15: orchestrator, cos, components; the six drafts
  for cli, cockpit, emergence, meta, nexus, warp withdrawn (generated, regenerable).
- **His ".spec in the directory", checked:** 13 of the 15 have one in their folder (<system>/spec/*.spec). components has none; core has no
  folder of its own (lib/; docs/lib.spec exists). Said, not decided: components is on his list without a spec.
- **What is left for the unhomed:** each needs a home (moved into the system that uses it, DB17) or to be archived; the census lists their
  users, so the home is read from the evidence, as 0.60.230 did for the eight. warp is used by ten folders (it is the primitive the
  census's PRIMITIVES already names), nexus by eleven.

## ADDENDUM 2026-10-24 (0.60.232) — "Archive."
James, 2026-10-24: "Archive." — his answer to the coder's "1. Home or archive the unhomed folders … Your erosmancer question is still open."
- **The coder's reading (to confirm):** archive what is not a system and is not needed. By the axioms (REVERSIBILITY, §1.2 nothing fails
  silently), a folder that live code still uses cannot be archived without breaking it; it needs a home instead. Each candidate was checked
  for requires, paths named by name (spawned, served, read), workspaces and tests.
- **Archived** to _archive/2026-10-24-not-systems/ (git mv; a README says why and how to restore): remote-desktop, security (the top-level
  e2e-channel and signaling-envelope), emergence (with its own suites; tests/modules/test-emergence-and-warp-suites.test.js keeps WARP's).
- **Not archived, his to decide:** erosmancer (Clear Glass starts ErosmancerOS from erosmancer/erosmancer-os, his "erosmanceros to start
  with clearglass"; an npm workspace) and sentinel (cli/sentinel.js and two tests use it). **Kept, live:** service (the Idearium UI tells him
  to start node service/idearium-service.js), tablet (two tests read its pages), seams (tests/brutal.test.js requires it), ui (served), and
  the used unhomed folders (warp, nexus, meta, emerge, cli, cockpit, hooks, contracts, architecture-spec): each needs a home, not the archive.
- **A regression of 0.60.230, found and fixed:** test-cos-compartment-template CT-03/CT-04 used sentinel as the sovereign example; 0.60.230
  made sentinel not a system and the test was not run then (it passed at 0.60.229). The example is now components (of his 15, the one that
  requires nothing in another system). CT-07 fails as it did at 0.60.229 (the ratchet's three crossings).

## ADDENDUM 2026-10-24 (0.60.233) — erosmancer moved into Clear Glass
James, 2026-10-24: "move erosmancer to either clearglass or guardian"
- **Which, decided by the evidence (§0.1):** Clear Glass. It starts ErosmancerOS (clear-glass/src/eros/supervisor.js), wires it
  (clear-glass/wire/nexus-wire.js), drives its input and runs its workbench; no Guardian file uses it.
- **Moved (git mv):** erosmancer/erosmancer-os → clear-glass/erosmancer-os; erosmancer/spec/erosmancer.spec → clear-glass/erosmancer-os/spec/.
  Every live path updated (the supervisor, the wire, the macro tool, five tests, two loom maps, the npm workspace and lock, the README,
  the atlases, the spec registry); history (CHANGELOGs, version lines, older maps) left as written. lib/system-boundary.js FOLDED no longer
  needs an entry for it. Clear Glass's electron-builder config excludes it from the app.
- **Left:** sentinel, still parked (its CLI and two tests).

## ADDENDUM 2026-10-24 (0.60.234) — Sentinel archived
James, 2026-10-24: "I'm not sure what Sentinel is, dude. Is that, like, tell me, I don't think that got mixed in to this project." The coder
read docs/nexus-sentinel.spec and its history: his 2026-07-24 plan (quoted three times in it) to merge four diagnostic surfaces into one
diagnostic-and-repair authority; only S1 was built (a contract whose routes were declared and never served, and cli/sentinel.js); its job is
the diagnostic system's now (one of his 15; the healer joined it in 0.60.136). The coder recommended archiving it. He: "Yeah archive it."
- Archived (git mv) to _archive/2026-10-24-not-systems/sentinel/: the folder, cli/sentinel.js, tests/modules/test-sentinel-cli.js (out of
  both run-all lists, said there), and test-adversarial-sim's AS-004..AS-006 (they tested that CLI). The spec stays in docs/, addended.
- Found: test-sovereign-systems SV-08 used sentinel as its sovereign example; 0.60.230 broke it and it was not run then (the second test
  that change broke, after CT-03/04). Now components. Every test touching the census is being run (CHANGELOG-0.60.234.md).

## ADDENDUM 2026-10-24 (0.60.236) — sovereign: components, ollama, cos (DB6 begun)
James, 2026-10-24: "We need the systems sovereign."
- **warp counts with the kernel** (lib/system-boundary.js FOLDED warp: 'lib'), as siso does: nine systems use warp/core, so inside idearium or
  guardian (his earlier "warp would probably be idearium or guardian") every one would depend on that system and none could be sovereign.
  Decided by his axioms for his goal; to confirm. The folder has not moved.
- **The pulse moved to the kernel** (DB17): orchestrator/lib/pulse.js → lib/pulse.js (node built-ins only), the old path a one-line
  re-export; cortex/boot.js, idearium/api, clear-glass/wire/nexus-wire.js, nexus/nexus-connect.js and orchestrator.js require lib/pulse.js.
  Cortex, idearium and Clear Glass no longer reach into orchestrator for a heartbeat.
- **ollama sovereign:** its one way out was nexus/nexus-connect.js startHeartbeat, which only handed off to the pulse; it takes the pulse
  from the kernel.
- **cos sovereign:** its one way out was cortex/memory/jaa-db.js's JaaDB class (a compartment's own store). CompartmentManager takes
  openStore(dir) from whoever boots it, as it already takes jaaDB; without one it says so and uses the shared store (it fell back silently).
- **Measured now:** sovereign components, ollama, cos. Next fewest ways out: loom 5 (3 data — cortex's jaa-db; 1 primitive — nexus-connect;
  1 capability — ollama-client), architect 6, clear-glass 9. The two files most systems still reach for: cortex/memory/jaa-db.js (data) and
  nexus/nexus-connect.js (it is not a pure primitive: it lazily requires intelligence/lattice; moving it into the kernel as it stands would
  be an upward crossing, so it needs its lattice use cut first).

## ADDENDUM 2026-10-24 — emerge, read in depth: a language whose modules are sovereign by construction
James, 2026-10-24, after the coder proposed splitting the shared store (cortex/memory/jaa-db.js) by a table → owner map: "Look at emerge.
Deeply Custom"
- **What emerge is (read, §0.1).** Two things.
  - The Emergence language. emerge/emerge.spec is its grammar: 6 root types, 7 axioms (NO_SILENT_DROP, RECORD_IS_TRUTH,
    GRAMMAR_APPLIES_TO_ITSELF …), 45 domains covering nearly all of Nexus (jaa: table, schema, migrate, ledger; identity: systemid,
    componentid; persistence; network; agent; contract; raid; cortex …). emerge-kernel.js reads the grammar, gates tokens by signal/noise
    (SNR), parses compartment / invariant / signal / gap / law / loop / whatif / ledger / output, and boots compartments (Co → I → In → O →
    Co). emerge-codegen-v2.js compiles a .eg program into a CommonJS module.
  - The spec compiler (emerge/compiler/: kg-builder, invariants, T0/T1 scaffolding with no model, T2, pipeline) — what every .spec in Nexus
    is compiled with.
- **The finding.** A module compiled from Emergence is sovereign by construction: it requires only the SISO primitive and crypto; its
  store and bus are given to it (init({ bus, jaa })); it declares the tables it owns (JAA_TABLES) and writes its own event_log; its routes,
  handlers and intervals are declared. That is the shape the store split needs, written in his language instead of a JS map.
- **Gaps, said.** No .eg program exists in the tree (0 files). The kernel's parser is indent-and-token based and the codegen is
  pattern-based (v2 lists its own fixes). emerge is not on Idearium's list of 15 (it is unhomed), and 0.60.231's list put it among the
  folders that "can be archived"; his "Deeply Custom" is read by the coder as: keep it, it is his (to confirm).
- **Proposed (to confirm):** the store split is declared in Emergence. Each system gets <system>/<system>.eg declaring its compartment, the
  tables it owns, its ledger and its routes; the codegen emits its store module; the table → owner map is compiled from those
  declarations (one truth), and a table another system writes is reached through the owner's declared route. Pilot: loom (its last three
  ways out are all data).

## ADDENDUM 2026-10-24 (0.60.237) — emerge is a system, warp folded into it; the language is not a crossing
James, 2026-10-24: "okay warp and emerge. / spec compiler, ide, and idearium". Supersedes 0.60.236's FOLDED warp → lib (kept above, §0.3).
lib/nexus-self/systems.js gains emerge (dirs emerge, warp); lib/system-boundary.js FOLDED warp → emerge, and LANGUAGE (warp/core, dispatch,
plugins, index.js; emerge/core) makes a use of the runtime kind 'language': not ratcheted, not a sovereignty blocker (EW_D2, by his axioms).
Map: docs/2026-10-24-emerge-warp-system-phasemap.spec.

## ADDENDUM 2026-10-24 (0.60.242) — the census has two blind spots; the wall covers them
Found when Loom ran in its compartment behind cos/compartment/boundary.js (docs/2026-10-24-loom-into-cos-phasemap.spec LM4):
1. A system's use of lib/ is never a crossing, but lib/ itself reaches into systems (241 upward edges). A system that loads lib/gap-field.js
   loaded Cortex's store with it.
2. A require whose path is built at run time (``require(`../hooks/${system}.hooks.js`)``) is not read by the scanner.
The wall sees both, because it judges every require as Node resolves it. So a compartment move runs audit first, then enforce. The census
stays the ratchet; the wall is the proof.

# ── ADDENDUM 2026-10-30 — CIE-EG's component registry slots into each system's spine (his); DB21's component level ───────────────────
# James, 2026-10-30, after the Emerge repo (github.com/HorrisEllis/Emerge, CIE-EG_Specification_v0_3_1.md) was read into the session:
# "the component registry in the cie-eg slots into the systems spine. i have been removing as much friction within my systems as possible"
# Read against the tree, field by field (the coder's census):
#   CIE-EG §5.1 record          {id, namespace, name, version, uuid, hooks, shape_hash}
#   Nexus Component             {id, namespace, name, version} required (loom/schema/component.js) + uuid (the loom.uuid-present axiom)
#     → the five identity fields are the same fields.
#   CIE-EG hooks                inline, {dir: in|out, shape}            Nexus Hook: own record, {id, component_id, name, type, direction}
#     → CIE-EG adds the payload SHAPE (Nexus has none: it is the architecture spec's RULE A, behaviour schemas, at the hook);
#       Nexus adds the open transport TYPE (api, event_bus, webserver, ...) CIE-EG does not carry; Nexus's bidirectional = an in and an out.
#   CIE-EG road (6.1)           one out hook → one in hook ("the existing wire statement ... compiles to a road")
#   Nexus Wire                  {id, from_hook_id, to_hook_id} → the same edge.
#   CIE-EG registry hash (5.3) + contract_hash   ≈ Nexus registryVersion (components, spine, eventBus, contract, each hashed; CS1).
#   CIE-EG gate pipeline (6.2)  source registered → shape → a road exists → destination fits → ledger, then deliver; a failure is a typed
#     gap with a pressure, and a gap at or above block_at closes its road ≈ the dependency gate (architecture-spec RULE D), the handshake
#     (§5.11) and autopilot's circuit breaker, in one mechanism.
# Recorded as his decision (USER_AUTONOMY): DB21's schema takes CIE-EG §5 as its component level, with Nexus's hook `type` kept as an
# optional transport field and payload shapes added to Nexus's hooks. COS's registry bus (cos-manager MG_D7) is the CIE-EG gate.
# Readings TO CONFIRM: (1) the source of truth for the record is Emerge's (crf-cie-eg.spec), and Nexus's loom schemas conform to it, not the
# reverse; (2) Nexus's hook `type` goes into CIE-EG upstream, or stays a Nexus extension. DB21 is still OPEN; nothing is built by this.

# ── ADDENDUM 2026-11-07 — DB21 expanded: the wiring harness's reader (MOD-HARNESS-READER) ──
# James, 2026-11-07: "The wiring harness" · "spec it." His "one registry schema every level" is the harness's HarnessEntry and Harness schemas
# (idearium/spec-engine/templates/wiring-harness.spec). Built as a template in .eg, copied into each system as its own (PIC_D3), not in lib/ or
# loom/ (§5.16, his "Not loom"). Taken off the shelf it was put on that morning (PIC0).

# ADDENDUM 2026-12-04 — the drawbridge is called CRF-CIE-EG (his)
# James, 2026-12-04: "Call the drawbridge crf-cie-eg. Upgrade crf-cie-eg in emerge and enforce it. Then they can hook in. Each component builds
# with the crf-cie-eg. Then emerge.exe uses it. The drawbridge from the system gets integrated into also as one whole adaptive and fluid system".
# His name (AXIOMS §16.8). What it is: the constraint relational field joined to CIE-EG's ledger and observer, so every crossing into a system is
# proposed, judged by every constraint, written before it applies, and read back as the field. Its phases are AD15–AD19 of
# emerge/emerge/spec/emerge.adaptive.spec: AD15 the gate (lang/cie/crf.eg) and AD16 adapting through it are built (0.60.714); AD17 found
# mostly built in the compiler (every component's in hook already judged and written by lang/cie/world.eg; its ledger is in memory);
# AD18 emerge.exe opening through it; AD19 each system's drawbridge here (lib/drawbridge-registry.js, <system>/registry-components.js) moved
# into it, one system first. AXIOMS §5.16 still says "drawbridge": the axiom's wording is his to change.

  # ── ADDENDUM 2026-12-09 — CRF-CIE-EG in each system's core replaces server.js; Architect manages the architecture on the canvas (his) ──
  # James, 2026-12-09: "im wanting to make architect a way manage the architecture of the system. like the drawbridge becomes crf-cie-eg, in the core of each system to replace the server.js · that way relationships, events, components, interactions, etc  are all build in. and i want to be able to manage the systems using the canvas, also. like each systems components are a file each, which is the minimal core of its capability, then anything added is a module. any changes are additive using the regresssion gate. i am trying to use emerge to code structurally. self-correcting, devbuggable by nature, easy to maintain, should we add the devation system and deltas to crf-cie-eg.. that could benchmark and add iteration and versioning automatically. reversability from the event ledger."
  # Asked "should we add the devation system and deltas to crf-cie-eg": the coder answered yes, said why in DB28. Stands on his same-day words:
  # "each system needs to be soverien." · "stop using a server and start calling through each systems core, using the interaction contract
  # for direct calling" · "cross dependancies are what lib and pillar are for" · "raid is ... the hub for contracts ... the orchastrator, cos
  # the superviser" · and 2026-12-04: "architect should of never happened. it was/is meant to be an architectural designing and management
  # system for this exact thing" · "idearium architect canvas was more what i meant it to be".
  phases_2026_12_09:
    DB27_crf_cie_eg_is_each_systems_core:
      status: "PARTLY 2026-12-09 (0.60.831-0.60.833): built: CRF-CIE-EG whole in emerge.exe and the drawbridge is crf.eg; RAID's core is WARP 2's field (raid/core/field.eg); every system's core file made (raid/core/make_cores.eg, 14) and hooked into the field, discovered and announced to COS. Left: each system answering its hooks from its own program instead of its server.js (this phase's relationalfield_out). Status line brought up to its addenda 2026-12-13; it still said MAPPED."
      status_before: MAPPED
      depends_on: [DB26_the_ui_floats_on_the_registry]
      files: [emerge/kinds/drawbridge.eg, emerge/emerge/lang/cie/crf.eg, emerge/emerge/lang/cie/world.eg, emerge/emerge/lang/ledger.js, raid/compartment.eg]
      does: >-
        Each system's core is CRF-CIE-EG: its component registry (each component one file, the minimal core of a capability), its interaction
        contract (what it can be asked, by direct call: an ask box judged before anything runs), its event gate and its event ledger (every
        crossing, hash-chained, with its causal parent). This replaces the system's server.js: no port between systems; COS supervises each
        core as a subsystem. Relationships, events, components and interactions are not added to a system, they are what its core is. One
        system first (RAID, the hub; RAID4 makes its way in its own core).
      relationalfield_out: "one system answers every ask through its core with no server.js, run alone; its ledger holds every crossing"
    DB28_every_crossing_measured_versioned_reversible:
      status: MAPPED
      depends_on: [DB27_crf_cie_eg_is_each_systems_core]
      files: [emerge/emerge/lang/cie/crf.eg, emerge/emerge/field/wave.eg, emerge/emerge/lang/ledger.js, versionium/lib/files.js]
      why_yes: >-
        The coder's answer to his question, the reasons: the ledger already records every crossing in order with its cause, so it is already a
        series; the instrument (wave.eg) is Emerge's own and agnostic, so measuring inside the core adds no dependency on any system; a
        crossing's deviation from its own baseline is a benchmark that needs no benchmark suite; the deltas between versions are what VR7 maps
        per system, and here they come from the ledger itself; reversal is the ledger played back to an earlier entry. Costs, said: each
        crossing does a little more work (measured when built), and the ledger grows (its retention is a decision to make when built).
      does: >-
        CRF-CIE-EG measures and versions every crossing itself. (a) Deviation: each component's and each hook's crossings (time, size, outcome)
        read against their own baseline by the instrument, so a benchmark and a regression signal exist for every capability without being
        written. (b) Deltas and versions: a change to a component file is a new version of it, stored as what deviates from the previous one
        (VR7's baseline-then-delta, here in the core), its tests run as the gate. (c) Iteration: each version's deviation compared with the last
        says whether a change made it better or worse. (d) Reversibility: any component or the whole system played back from the event ledger
        to an earlier version.
      relationalfield_out: "a component changed, run, measured against its own baseline, kept as a delta, and reversed from the ledger, in one system"
      expanded_2026_12_09_the_spec_is_the_core_each_change_an_addendum:
        his: >-
          "need to expand the specs with addendums each time we expand. just like emerge. the spec is the core, each addition is a new
          addendum. like a new branch. changes to the core have to be verified and tested before implementation. but it can be used at every
          layer, for each process, for any request. even for fixing itself or expanding nexus. thats why mapping first is vital, snapshots,
          versionium. crf-cie-eg can you build it. like we need each change logged in a ledger inside of each system, a new version, that
          needs to corralate with the specs addendum. and snapshot and version in versionium. emerge will now track lineage, relationships,
          events, changes, iterations, etc. which is huge but you need to build that into the core." (2026-12-09)
        reading: >-
          One rule for every layer and every request, Nexus fixing or growing itself included: a spec is a core, and every addition is an
          addendum to it, a branch off the core (PC26's branch, here for specs). A change to a core is verified and tested before it is
          applied (DB29's regression gate). Every change is one record in the changed system's own ledger (CRF-CIE-EG's, inside the system),
          carrying: the new version, the addendum it answers (spec and addendum id), what changed (the delta, DB28 b), and the snapshot taken
          for it in Versionium. The four must agree, or the change is refused: no change without an addendum, no addendum without its change.
          Lineage, relationships, events, changes and iterations are then all read from that one ledger, in the core of every system.
        relationalfield_out: "a change in one system: its ledger entry names the version, the spec addendum and the Versionium snapshot; a change with no addendum is refused"
    DB29_components_core_modules_additive_through_the_regression_gate:
      status: MAPPED
      depends_on: [DB27_crf_cie_eg_is_each_systems_core, DB28_every_crossing_measured_versioned_reversible]
      files: [emerge/kinds/component.eg, emerge/kinds/test.eg, raid/pipeline/gate.eg]
      does: >-
        A system's components are one file each, the minimal core of its capability; anything added is a module beside them, never an edit
        inside a core file. Every change is additive and passes the regression gate first: the component's tests, and its deviation against its
        baseline (DB28), or it is refused with the reason, nothing written.
      relationalfield_out: "a change that breaks a component's tests or deviates past its band is refused; an addition that passes lands as a module"
    DB30_architect_manages_the_architecture_on_the_canvas:
      status: MAPPED
      depends_on: [DB27_crf_cie_eg_is_each_systems_core]
      files: [architect, raid/idearium/ui/js/arch-canvas.js, architect/spec/architect.spec]
      does: >-
        Architect is what he meant it to be (2026-12-04): where Nexus's architecture is designed and managed. It reads every system's core
        (components, contract, events, relationships, each crossing's deviation, each version) and draws it on the canvas, where he manages the
        systems: what each owns, what is added as a module, what a change did. It reads by asking each system's core, never its files.
      relationalfield_out: "the canvas shows every system's components, interactions and their deviation from what the cores say, and a change made there passes the regression gate"
    DB31_the_encoder_open_ended_the_compiler_carries_it_features_by_flag:
      status: MAPPED
      his: "i want this done. what if we make the encoder modular? like leave it open ended? like the compiler can update the encoder when you run old versions of emerge through it. · the compiler does this. maybe have flags or options to enable these as features. (2026-12-09)"
      depends_on: [DB27_crf_cie_eg_is_each_systems_core]
      files: [emerge/emerge/lang/cie/crf.eg, emerge/emerge/lang/eg.js, emerge/emerge/lang/core/primitives.eg, emerge/emerge/spec/crf-cie-eg.spec, emerge/emerge/lang/cie/build.eg, emerge/emerge/lang/cie/change.eg, emerge/emerge/lang/native/emerge.eg]
      does: >-
        (a) The encoder is modular and open-ended: each form CRF-CIE-EG encodes to and from (its own bytes; UTF-8, UTF-16 at the edges, per the
        2026-12-09 addendum's contract) is a module, and a new one is added, never edited in. (b) The encoder is versioned, and the compiler
        carries it: a program written for an older Emerge, run or built, is brought up to the current encoder by the compiler, each upgrade a
        step kept with its version, so old programs keep working and are moved forward as they pass through. (c) The core's features are
        options the compiler enables: the ledger, the deviation (DB28 a), the deltas and versions (DB28 b), reversal (DB28 d), the regression
        gate (DB29), each a flag or a declared option of the system's core, so a system turns on what it needs and a feature lands once, in
        the compiler, for every system.
      relationalfield_out: "an older program runs and builds through the current compiler, upgraded and recorded; a system's core built with and without a feature flag, both run"
      expanded_2026_12_09_each_aspect_a_module:
        his: "also yes we make each aspect a module: cfr-cie-eg each a module we can edit, change, manage, upgrade or remove using the compiler. (2026-12-09, the same hour)"
        reading: >-
          (c) widened, his: not only the features but every aspect of CRF-CIE-EG is a module: the component registry, the interaction
          contract, the event gate, the ledger, the encoder and each encoded form, the constraint field, the observer, the deviation, the
          deltas, reversal and the regression gate. Each is one module the compiler can edit, change, manage, upgrade or remove: a system's
          core is the modules it declares, and the compiler builds it from them. So the encoder upgrade in (b) is one case of a module upgraded
          by the compiler, and the flags of (c) are modules on or off.
        relationalfield_out: "one aspect of CRF-CIE-EG added, upgraded and removed through the compiler, a system built with and without it, every step in the ledger"
      expanded_2026_12_09_egx_the_test_surface:
        his: "yes its replacing utf-8. i also need looking glass/emergentgraphics updated through the compiler as the test surface. (2026-12-09)"
        reading: >-
          DB31's gate is met only when EGX (EmergentGraphics, formerly Looking Glass) builds with the new compiler, its tests pass, and its
          builds are in EGX's own change ledger (EmergentGraphics/data/changes), so the compiler's every change is tried on a whole real
          program (text, fonts, layers, motion) and not only on the compiler's tests. The encoder change (UTF-8 replaced, (a)) is proven on
          EGX's text first: the same glyphs, the same frames.
        relationalfield_out: "EGX rebuilt by the new emerge.exe, its programs byte-equal to the last compiler's, its tests pass, each build an entry in EGX's ledger"

  # ── ADDENDUM 2026-12-09 (0.60.812) — DB28's first slice built: the change ledger (his "yes.") ──
  # emerge/emerge/lang/cie/change.eg + change_cli.eg (bin/change.exe); crf-cie-eg.spec MOD-CHANGE. RAID is baselined (version 1). Open: the
  # deviation of each crossing (DB28 a), the compiler calling it on every build (DB31), Versionium answering the asks (DB27), the canvas
  # drawing the ledger (DB30).

  # ── ADDENDUM 2026-12-13 (0.60.907) — DB28 (a) built: sigmas and deltas, a module of CRF-CIE-EG (his) ──
  # James Brooks, 2026-12-13: "can we add sigmas and deltas to crf--cie-eg, as a module, that would increase capability immensely" ·
  # "changing the spec is meant to change the core and vise versa." · "this needs to start being built." Built in the Emerge repo first
  # (c414fa3): emerge/emerge/lang/cie/sigma_delta.eg (MOD-SIGMA-DELTA, a module per DB31 c), crf.eg measured(g). Each crossing measured
  # against the spec's bands (synth) and the field's own learned baseline from its ledger (wave, the deviation DB28 a named); drift where the
  # learned band has gone past the declared one. Cost measured: +35 % time, +75 % ledger at 200 crossings. Open: drift driving the spec
  # change (W7 through kinds/core/shape.eg), the compiler enabling it per system by declaration (DB31 c), Versionium (DB27).

  # ── ADDENDUM 2026-12-09 (0.60.813) — RAID's modules, the canvas from Emerge, the compiler carrying CRF-CIE-EG, EGX the test surface (his) ──
  # James, 2026-12-09: "copilot is the front door to nexus. raid is the orchastrator with copilot. then the pipeline is what work runs through,
  # automation engine is what maps workflows, the canvas is the map of it all. making it all explicit. node based canvas. step by step, planning,
  # building piece by piece like a torrent, nonlinear. the canvas can be for any relationship, process, its agnostic and domain independany."
  # · "i want them as modules for raid. i want a canvas built from emerge. i want emerge core and compiler using the crf-cie-eg. using the new
  # chanfgweas" · shown the order (core first, ahead of WARP 2 and Intelligence) and asked to confirm: "yes its replacing utf-8. i also need
  # looking glass/emergentgraphics updated through the compiler as the test surface."
  # Read: "the new chanfgweas" is the new changes, the change ledger (0.60.812). "yes" takes the order: DB31 first, then DB32, then DB30. "its
  # replacing utf-8" confirms crf-cie-eg.spec's 2026-12-09 encoding addendum (CRF-CIE-EG Emerge's own bytes, UTF-8 an adapter at the edge) as
  # part of DB31 (a). Looking Glass is EmergentGraphics (EGX, D:/Emergence/Projects/1-Active/EmergentGraphics; README.eg "Looking Glass"): every
  # step of DB31 and DB32 is proven by rebuilding EGX with the new compiler and running its own tests, its frames compared with the last build.
  # Supersedes, said to him: the coder's 2026-12-09 proposal that the canvas host sit in Pillar (his answer: modules for RAID); cos/ui/canvas
  # (ERAVOS's JavaScript canvas, imported 2026-11-14) is retired once raid/canvas runs.
  # DB31 expanded above (expanded_2026_12_09_egx_the_test_surface).
  phases_2026_12_09_b:
    DB32_raid_modules_pipeline_automation_canvas:
      status: MAPPED
      depends_on: [DB29_components_core_modules_additive_through_the_regression_gate, DB31_the_encoder_open_ended_the_compiler_carries_it_features_by_flag]
      files: [raid/compartment.eg, raid/pipeline, raid/automation, raid/canvas, cos/ui/canvas, cos/ui/automation, cos/ui/pipeline-editor]
      does: >-
        His layers made explicit: Copilot the front door; RAID the orchestrator, with Copilot; the pipeline what work runs through; the
        automation engine what maps workflows; the canvas the map of it all. The pipeline, the automation engine and the canvas are modules of
        RAID, added on RAID's core through the regression gate (DB29). The canvas is written in Emerge, drawn with EGX: node based, domain
        independent (its host knows nodes, relations and states, never a domain; pipeline and automation each register their own kinds of
        node, as can any domain), and built piece by piece like a torrent: each node planned, building or done, filled in any order, its
        missing pieces and what waits on them shown. An edit on the canvas is an ask through the owning module, so it lands in RAID's change
        ledger. cos/ui/automation (32 files, the same count as raid/automation) is compared first and removed if a leftover copy.
      relationalfield_out: "raid/canvas draws a pipeline and a workflow from their own modules; a node edited on it lands as a change in RAID's ledger; cos/ui/canvas retired"

  # ── ADDENDUM 2026-12-09 (after 0.60.813) — DB31 (c) per project (his) ──
  # James, 2026-12-09 (while 0.60.813 was being built): "crf-cie-eg is what the drawbridge was. i want raid to be able to run different frameworks for its reasoning. the relational field is what exists between nodes. the constraint field is what defines the boundary. optional flags or features per project. imagine how valuable that is. it fixes major problems with coding today and slm would have way less complexity to manage. sigmas to compare pillar components to a new request." · "hardcoding has to each its place. emerge is modular and fluid by nature. adaptive."
  # DB31 expanded: the features of CRF-CIE-EG are optional per project, not only per system: a project (a system, a repository, an
  # application such as EGX) declares the ones it turns on, and the compiler builds in only those. 0.60.813's --no-changes and each
  # system's data/changes/skip are the first two; the declaration a project keeps is to build (where it lives in a project: to confirm).
  # The fields by his definition (crf-cie-eg.spec, after 0.60.813): relational, what exists between nodes; constraint, what defines the boundary.

  # ── ADDENDUM 2026-12-09 (0.60.814) — DB31 (a) first slice built: CRF-CIE-EG's own form for text (his "do that now.") ──
  # crf-cie-eg.spec MOD-ENCODER: form_crf.eg (Emerge's own, version 1), form_utf8.eg and form_utf16.eg at the edge, encoder.eg, bin/encode.exe;
  # rt.eg's read_file reads it natively. The compiler from 152 CRF-CIE-EG sources and EGX from 85 build byte-identical; EGX's suites and frames
  # pass (its L-104). Open: the runtime's string held as CRF-CIE-EG in memory; files written in CRF-CIE-EG (his: on disk, or UTF-8 for GitHub
  # and models); each text's relations as WARP 2 links (his "should we build warp 2 into emerge?", to confirm); (b) the compiler carrying a
  # later version; (c) the aspects as modules on or off per project.

  # ── ADDENDUM 2026-12-09 (0.60.815) — DB31 (a) second slice: Emerge's own writes in CRF-CIE-EG, each naming its cause (his "get it done.") ──
  # crf-cie-eg.spec 0.60.815: write_text/read_text/cause; the compiler carries the encoder; change-ledger versions and EGX's build written in
  # CRF-CIE-EG. Open, his: ledger version 2 (hashes over CRF-CIE-EG's own bytes, version 1 kept) before the runtime holds strings as code points.

  # ── ADDENDUM 2026-12-09 (0.60.816) — DB31 (a) third slice built; DB31 (d) and DB32 expanded with his words ──
  # James, 2026-12-09: "we can create an ide for it ourselves. we can use the canvas to make a workflow as an ide. we can use the encoder on
  # itself. make the ui disposable and hotswappable." · "debugs itself, as well as the compiler rejects core with errors. the is isolated from
  # everything else. each addition is a new file. nothing makes the core dependant on its additoins." · "thats how i want the canvas. each
  # system. every component has the core." · "using emerge to build itself."
  # DB31 (a) third slice, built: ledger version 2 (ledger_v2.eg) and convert.eg (crf-cie-eg.spec 0.60.816).
  # DB31 (d), expanded: the core isolated. CRF-CIE-EG's core (the form, the ledger, the contract, the field) is closed to its additions:
  #   each addition is its own file, and the core imports none of them (to be checked by the compiler, as relationships.eg checks causes);
  #   the compiler refuses to build the core when it has errors (the checker, CIE6 b, run on the core's own modules, not only the main file),
  #   and the core debugs itself (debug.eg's reading of its own ledger). Next slice, the coder's reading: a check that names any core module
  #   importing an addition.
  # DB32, expanded: the canvas is the IDE. A workflow on the canvas edits CRF-CIE-EG text through the encoder (the encoder used on itself);
  #   every piece of its UI is a disposable component, swapped while it runs (EGX's compose pattern, L-104/L-105); every component carries the
  #   core, so each system's canvas is the same core with its own additions. Once it edits text, the repositories are converted (encode.exe
  #   tree) and UTF-8 is only what an outside tool asks for.

  # ── ADDENDUM 2026-12-09 (after 0.60.816) — DB32 expanded: the new canvas is the core; the Field from Eravos; kinds added from a file ──
  # James, 2026-12-09: "don't need the ide yet. that will ne the new canvas build with the emerge core. then it will support everything emerge
  # can do. the fields, kinds, boxes, all of it. it can read and understand new additions automatically. like if we add in the canvas a way of
  # reading documents with the eg file extension it can understand how to read and adapt to the kind." · "emergentgraphics is the compiler i
  # feel like. the ui editor and application framework, should it be seperate?" · "like kinds can be added from a new file. like how adding a
  # zip in eravos adds the tool. i want it compatable from both sides. like modules aren't static. editable build surface with the canvas. add
  # and remove modules, kinds change them anything like in eragvos." · "the core is the canvas. anything added builds from it." · "the canvas
  # would have a editor that can edit itself? field in eravos canvas. look in eravos canvas. with emergent graphics we have a completely fluid
  # ui system" · pointing to his repository: "https://github.com/HorrisEllis/Eravos-Canvas" · "we are building a new canvas. .then each
  # component in the ui can be broken down into its primitives, with each core is the field that defines behavior, like the identity of the
  # component."
  # Read (the coder, from his repository at 5767a88, read only): Eravos's kernel knows no domain (kernel.js: "The kernel never learns what any
  # domain is"); a dropped .zip installs a pack, any other file goes to the first handler an installed domain registered (intake.js); the
  # Field (tools/core/field/field.js, his "Rename it Field", 2026-11-13) is a domain-free surface whose whole picture comes from the KIND that
  # is open: a kind gives layers(doc) with fields, get, set, draw, and optionally tools, actions, stations; addKind checks it and names each
  # problem. His rule there: "the constraint field only adds (an option, off by default)".
  # DB32, expanded (his order, the IDE later, the canvas first):
  # - the canvas is Emerge's core and nothing else; everything on it is an addition, its own file, and the core imports none (DB31 (d)).
  # - a kind arrives as a file, as a zip adds a tool in Eravos: the canvas reads Emerge's own kinds (emerge/kinds/*.eg, boxes, fields) and adapts
  #   to each, so a new .eg document is understood by the kind it declares; compatible both ways (an Eravos kind and an Emerge kind each
  #   read by the other's surface, through one kind contract).
  # - modules are not static: added, removed and changed on the canvas while it runs (hot-swapped, as EGX's components are composed).
  # - the Field is the canvas's editor, and it edits itself: the Field is one more kind, opened in the Field.
  # - every UI component breaks down into its primitives; at each component's core is its field, which defines its behaviour: the field is
  #   the component's identity (CRF-CIE-EG's constraint relational field, crf.eg, per component).
  # - EmergentGraphics draws it: the coder's answer to his question, to confirm: three parts, kept apart: the canvas (the core, in Emerge),
  #   the editor (the Field, an addition on the canvas), and EGX (the graphics compiler and application framework: scenes to frames,
  #   components composed), which the canvas and every addition draw through and which depends on neither. EGX stays its own repository.

  # ── ADDENDUM 2026-12-09 (after 0.60.816) — DB32: Emerge only; the new canvas is Eravos v2; every part a node, the two fields its edges and overlaps ──
  # James, 2026-12-09: "emerge only. no js." · "this is going to also be eravos v2." · "like it will be emerge, built in emerge, for building with
  # emerge, on every layer. everything is a node. the constraint field defines the edges, the relationfield defines the point inbetween edges,
  # or the overlap"
  # DB32, expanded: the new canvas is Eravos v2, written in Emerge only, on every layer (kernel, intake, the Field, kinds, the UI through EGX);
  # no JavaScript, Eravos v1's JS read for what it does and never ported line for line. Everything on it is a node; the constraint field
  # (CRF-CIE-EG) defines each node's edges, its boundary; the relational field defines what lies between edges, where two nodes overlap.
  # Kept with his earlier words the same day: "the relational field is what exists between nodes. the constraint field is what defines the
  # boundary." Open, his: whether Eravos v2 lives in his Eravos-Canvas repository or a new one (each system its own repository, EAS_D11).

  # ── ADDENDUM 2026-12-09 (after 0.60.816) — DB32: each domain a kind; explode any component into its primitives; any project's wiring mapped ──
  # James, 2026-12-09 (with a screenshot of Eravos's Field: the Ripple tool exploded on the canvas, its core wired to each of its parts):
  # "yes the canvas is the core. like i said. then each domain would be a kind. see how you can explode tools on the canvas. i want to be able
  # to do that per component into its primitives. break down any projects architecture and using crf-cie-eg can now map the wiring and
  # relationships. hooks and wires."
  # DB32, expanded:
  # - each domain is a kind on the canvas (RAID's domains included, PC2), so opening a domain shapes the canvas to it.
  # - explode: any component opens into its primitives on the canvas, its core (its field, its identity) wired to each part, as Eravos's Field
  #   explodes a tool; each part explodes again, down to Emerge's primitives (core/primitives.eg).
  # - any project's architecture broken down and its wiring mapped by CRF-CIE-EG, from what Emerge already records (read, not rebuilt):
  #   the compiler's relationships (lang/native/relationships.eg, AD15d): every module a node through the field's gate, its uses the field's
  #   relations (where they meet: the overlap, the relational field) and its cause a WARP 2 link; every build's lineage (lineage.eg);
  #   the running program's components, hooks and wires (world.eg components_graph, send_in, emit_out, wires) in its event ledger. The edges
  #   drawn are the constraint field's; what lies between them, where uses meet, the relational field's.
  # - a project not yet in Emerge is read through the encoder and the kinds it declares; what cannot be read is named, never guessed.
  # The coder's first slice, to confirm: the compiler writes a project's map (modules, uses, causes, components, hooks, wires) as one Emerge
  #   box file beside its lineage, the data the canvas explodes; then the canvas draws it through EGX.

  # ── ADDENDUM 2026-12-09 (after 0.60.816) — DB32: the canvas builds Emerge and codes with it in blocks; it replaces COS's pipeline canvas ──
  # James, 2026-12-09: "like this can build emerge, and also code with it like blocks or units that make up emerge." · "the canvas is going to
  # replace the cos one for the pipeline. so we can run workflows through it, debug with it, code with it, combine and synthesize new
  # components like you can in eravos."
  # DB32, expanded:
  # - the canvas builds Emerge itself and codes with it: Emerge's units (modules, primitives, kinds, boxes) are blocks placed and wired on the
  #   canvas, and the compiler builds what is wired (Emerge building itself, his "using emerge to build itself").
  # - it replaces COS's pipeline canvas (docs/2026-11-08-pipeline-canvas-phasemap.spec, PC4, PC8): workflows run through it, debugged on it
  #   (the event ledger, lineage and the field per node), coded on it.
  # - combine and synthesize: parts wired into a new component, as Eravos's suites combine tools (suites.js: "each tool to have its
  #   components as tools, then they all connect to the suite, but can be mixed and matched"); synthesis without a model first (lang/cie/
  #   synth.eg, MOD-SYNTH: "Replable code generation, without ai."), a model only where the deterministic rungs stop.

  # ── ADDENDUM 2026-12-09 (after 0.60.816) — DB32: the canvas is its own system, not Emerge's; everything in Nexus runs through it ──
  # James, 2026-12-09: "the canvas is independant. im going to use it for a lot of different things. like a lot. its phased out. what if for
  # branching, debugging, ideas, like everything in nexus runs through it. it doesn't belong to emerge soley."
  # Correcting this map's earlier "DB32 … RAID modules" reading and the 2026-12-09 addenda above where they placed the canvas inside Emerge or
  # RAID: the canvas is a system of its own (sovereign, §5.9–§5.16), built in Emerge, on CRF-CIE-EG's core, owned by neither. Emerge, RAID's
  # pipeline, branching, debugging, ideas and every other part of Nexus run through it as kinds; none of them holds it. Its home (its own
  # folder and repository, EAS_D11's rule; Eravos v2) is his to name.

  # ── ADDENDUM 2026-12-09 (after 0.60.816) — DB32 corrected: the canvas is built in Looking Glass (EmergentGraphics), not a system of its own ──
  # James, 2026-12-09: "its not a system per se. its built in looking glass. no electron. each layer of the ui can interact with the canvas.
  # like the ui in looking glass, look at the spec." · "also like one component is meant to be made up its primitives. those encoded by
  # crf-cie-eg to map it all." · "okay get copilot to try to build this end to end."
  # Correcting the addendum above ("a system of its own"): the canvas is built in Looking Glass, EmergentGraphics' repository, on its spec:
  # egx.spec §2.2 (layers a runtime operation, added and removed live, none named in the engine) and §2.3 (layers isolated, talking only by
  # typed messages on the event bus, the interaction contract), so each UI layer interacts with the canvas through the bus; EGX's own plan
  # already holds it: docs/eravos-v2-emerge-looking-glass.eg EL8 ("ERAVOS UI on Looking Glass: canvas, windows, wires, timeline, piano roll as
  # typed data") and C1 ("the canvas rebuilt in Emerge on Looking Glass, bottom up"), EL9 (Electron dropped). Each component is made of its
  # primitives, each encoded by CRF-CIE-EG, so the whole is mapped.
  # Sent through Copilot the same day (his "get copilot to try to build this end to end"): build bmxgbkyxz (raid/data/requests/), waiting on
  # his yes to its spec.

  # ── ADDENDUM 2026-12-09 (after 0.60.817) — DB32: the canvas morphs to the request; the canvas edited on the canvas; the core off-limits ──
  # James, 2026-12-09: "i want the canvas to morph to the request. looking glass. like fluidly adapt. i also want to be able to edit the canvas
  # using the canvas. the core would be offlimits. then we build from it. like the ui isn't static." · "emerge code would be unbelievably
  # adaptive."
  # DB32, expanded: the canvas reshapes itself to each request, fluidly, through Looking Glass's motion (EGX's morph from one kind to another,
  # L-09x: "show me the fluidity, i want to see it transform from one kind to another"); it is edited from inside itself (the Field opened on
  # the canvas's own kind); its core cannot be edited there (DB31 (d): the compiler refuses a change to the core that is not its own,
  # tested and addended, change.eg's rule), and every addition builds on it.

  # ── ADDENDUM 2026-12-09 (after 0.60.818) — DB32 specced: EmergentGraphics canvas.spec ──
  # James, 2026-12-09: "you need to be speccing the new canvas" · "spec it now" · "lookat the axioms in the docs with everything ive said" ·
  # the order: "finish emerge. then i want the pipeline working end to end. bottom up."
  # The canvas's spec is EmergentGraphics/canvas.spec (it is built in Looking Glass, so the spec lives there): his words of 2026-12-09 and
  # 2026-11-13 in order; the axioms each rests on (§0.2, §0.3, §1.2, §2.1–§2.3, §3.1, §3.5, §5.6, §5.8, §5.10, §5.12, §5.14, §5.17, §5.18,
  # §7.8, §10.4, §11.1, §13.2, §16.3, §16.8, §17.13); the core is Emerge's own, the canvas adds none; what a canvas needs at minimum,
  # deduced by his method (17 components, each with its primitives, what exists and what is missing: wires, pan and zoom, the kind contract
  # both ways, intake while running, the Field as a kind, the map file, explode); DB32 sliced (a)–(j), bottom up, no new phase ids.
  # Built after Emerge is finished and the pipeline works end to end (his order). Open, his: where Eravos v2 lives; its name; the kind
  # contract's shape; who owns the canvas's file kind.

  # ── ADDENDUM 2026-12-09 (after 0.60.819) — DB27 expanded: one core, two ways in; servers too heavy for now (his) ──
  # James, 2026-12-09 (during the Copilot end-to-end test, when Idearium, an on-demand server, was down and COS's wake did not start it):
  # "this is basically becoming an llm, outsourcing the neural network. i want to be able to call the core, the one that replaces the
  # server.js, via the interaction contract and call either directly or using the api/cli interface using the port. i feel the systems being
  # servers was useful for boundaries but now its too resource heavy, at least until we sort out the rest of the refactor."
  # DB27, expanded:
  # - one core per system (CRF-CIE-EG: its registry, interaction contract, event gate and ledger), reached two ways onto the same contract:
  #   directly (an ask box through the drawbridge, in the caller's process, no port) or through its API/CLI on its port, for whatever cannot
  #   call it directly; both are judged by the same contract and land in the same ledger.
  # - why now: a system as an always-on server cost what this test showed (Idearium 552 MB, the top consumer in COS's memory-pressure notes;
  #   an on-demand server not woken left the build's first step held). Servers were useful for boundaries; the contract keeps the boundary.
  # - "until we sort out the rest of the refactor": the servers stay where they are until each system's core can answer directly; none is
  #   removed before its core answers its whole contract (relationalfield_out above).
  # Read (the coder's, to confirm): his "outsourcing the neural network" as Nexus doing the reasoning a model's weights do (the framework,
  # the field, WARP 2's causes and expectations, the compiler), so the model only chooses where those leave more than one answer (T27).

  # ── ADDENDUM 2026-12-09 (later) — DB27 expanded: RAID the event bus; each core adaptive, its UI, by EGX through CRF-CIE-EG (his) ──
  # James, 2026-12-09, verbatim: "or should we make the replacement to the server.js. cortex.eg, idearium.eg. cos.eg, which is the compartment,
  # the ?" · "like each core hooks into the raid as the subsystems. raid can act as the event bus. the interaction point. then the the supervisser
  # connects to the event bus. and supservises the system.," · "they remain adaptive and fluid. then we can use crf-cie-eg as an interaction
  # contract for the ui to use built fromegx. the core is also the ui. which can change and adapt if needed. that way we can use architect to
  # modify the architecture."
  # DB27 expanded, not a new phase; DB26 (the UI floats on the registry, shelved 2026-11-07) and DB30 (Architect) are where it lands:
  # - Each system's core (its compartment.eg; the way in its drawbridge, emerge/kinds/drawbridge.eg) replaces its server.js, and hooks into
  #   RAID as a subsystem. RAID is the event bus: the one interaction point every ask and every event crosses (its ledger, each crossing with
  #   its cause). COS, the supervisor, connects to RAID's bus and supervises from there, not by watching each server.
  # - The cores stay adaptive and fluid (emerge.adaptive.spec): a component is added, changed or removed as a module through the regression
  #   gate (DB29), never by rewriting the core.
  # - CRF-CIE-EG is the interaction contract the UI uses: a UI asks a core exactly as a system does, through its drawbridge, so nothing in a
  #   UI reaches a core any other way (DB26's "floats on the registry", now by the contract).
  # - The core is also the UI: each core carries its own face, drawn by EGX (EmergentGraphics' egx.exe, native Emerge, no Electron), and the
  #   face changes and adapts with the core (a component added, its face added).
  # - Architect (DB30) reads every core through the same contract and modifies the architecture there: what a system owns, what is added
  #   as a module, what a change did, each change through the regression gate.
  # Order (the coder's, his to change): DB27 with RAID first (the hub and the bus), then COS connected to RAID's bus, then one system's core
  # (Cortex) answering through RAID with no server.js and its EGX face; then PC49 (the pipeline's nodes) and the canvas (DB32, canvas.spec in
  # EmergentGraphics) on that shape; then Architect (DB30). Servers stay until each core answers its whole contract (above).

  # ── ADDENDUM 2026-12-09 (later still) — DB27: one file, its representations; disposable; contracts when not accessed (his) ──
  # James, 2026-12-09, verbatim: "and the core is the ui but also disposable? like i want to show off emerge using them as the same file with
  # different representations. but contracts when it isn't being accessed."
  # Mapped: a system's core and its UI are one .eg file of boxes (emerge.adaptive.spec A_D5), read in different representations: as the
  # running core (its components and contract), as its face drawn by EGX, as node and layers in Architect (A_D7). The face is disposable: made
  # from the file when accessed, never kept apart from it. When nothing accesses the system it contracts to its contract (the drawbridge: what
  # it can be asked), as on-demand systems already stop when idle (COS's supervisor, test-cos-supervisor SV-06), and expands again when asked.
  # This is the demonstration of Emerge he names: one file, many faces.

  # ── ADDENDUM 2026-12-09 (evening) — DB27: nesting dolls; the drawbridge built in; the registry maps everything in relation (his) ──
  # James, 2026-12-09, verbatim: "yes but its like nesting dolls. like maybe we have a compressed word that when called, expands? like only uses
  # whats needed" · "yes the drawbridge is built in. the relationships are mapped using crf-cie-eg. llike we can have the component registry also
  # map the hooks and wires, data directory, relationships between eg files. configuration files, ui files, everything that exists in relation
  # to somethiong"
  # Mapped:
  # - Nesting dolls: what RAID's bus keeps of a core is its compressed word (its name, its file's hash, the hooks it declares: its contract).
  #   Called, the word expands only as far as the ask needs (the core, then its drawbridge, then the one hook), and contracts again; an ask for a
  #   hook the word does not declare is refused from the word, the core never opened. Written as a first try (raid/core/bus.eg, uncommitted):
  #   built on the drawbridge kind file, which a plain module cannot import natively (its strings hold braces; the kinds extract kind code into
  #   emerge/data/kinds-cache first), so its test did not compile.
  # - Found the same hour, the right ground: the drawbridge is already built into the language. The native compiler lowers compartment,
  #   component, contract, on, emit, send and wire to lang/cie/world.eg (compartments, components with ins and outs, wires as roads, rejection,
  #   the hash-chained ledger). So RAID's core is an Emerge compartment; each system a component whose ins and outs are its hooks; the wires
  #   between them are the relationships; the bus is world.eg's routing and ledger, not a new module beside it.
  # - The registry maps everything in relation: every system's component registry holds its hooks and wires (eg components already exports
  #   components, hooks and wires as records), its data directory, the relations between its .eg files (use), its configuration files, its UI
  #   files: everything that exists in relation to something. Each relation is carried by CRF-CIE-EG (a CRF-CIE-EG text holds its relations:
  #   kind and value, lang/cie/form_crf.eg), so the core's word is its registry compressed, and expanding it follows the relations.
  # Next (the coder's, his to change): rewrite raid/core/bus.eg as RAID's compartment in Emerge on world.eg (hooks as ins and outs, wires as the
  # relationships), proven natively; then the registry's relations (files, data, config, UI) read into the word.

  # ── ADDENDUM 2026-12-09 (0.60.831) — DB27: CRF-CIE-EG fully in the core; the drawbridge is CRF-CIE-EG; RAID's core is WARP 2's field ──
  # James, 2026-12-09, verbatim: "yes crf-cie-eg needs to be fully build into the core." · "no the drawbridge is litterally a redunant version
  # of crf-cie-eg." · "i want to be able to easily make changes to the core, without breaking anything. adatpive and fluid is usefil here.
  # emerge.exe and the service are outdated." · "each system builds from the core. each as module of the core. crf-cie-eg is the event bus for
  # the modules." · "imagine the systems could build themselves from the core eventually." · "no json files." · "uses .eg file a ledger." ·
  # "right then each file is completely compatible with each otgher" · "event bus or warp 2s field?" · "yes let do the field"
  # Built (the coder's): emerge.exe carries CRF-CIE-EG whole; the drawbridge kind's code is crf.eg's (the kind only names it); ledgers are .eg
  # files (lang/cie/ledger_eg.eg); raid/core/field.eg: the core is WARP 2's field, each module a node with its word (file, hash, hooks), each
  # hook a gate node, each crossing a link from its hook, everything a module names (data, config, ui, uses) a relation; it expands only the
  # hook asked. The bus written earlier the same day (raid/core/bus.eg) was replaced by the field before it was committed.
  # Next: COS, Cortex and Idearium hooked in as modules; each system's own registry's relations read into the field; then the service.

  # ── ADDENDUM 2026-12-09 (0.60.832) — DB27: every system's core file ──
  # James, 2026-12-09, verbatim: "i want the core files made for each system." The <system>/<system>.eg mapped here 2026-10-24 ("Each system
  # gets <system>/<system>.eg declaring its compartment") is made: raid/core/make_cores.eg writes it from the system's compartment.eg and the
  # command rows that reach it (its hooks), its data, config, ui and uses; all 14 join RAID's field as modules (raid/core/tests/cores.eg 5/5).
  # Next: each system answers its hooks from its own program (its .exe) instead of its server.js; the five with no hooks get theirs.

  # ── ADDENDUM 2026-12-09 (0.60.833) — DB27: every unit's uuid by groups and what it connects to; the systems as he named them ──
  # James, 2026-12-09, verbatim: "the eg files are the drawbridge, the compartment, like only whats needed is loaded. which would optimize
  # signigicantly. component, primitive, function routing. should we add uuid to the encoder? that could add more fliudity, and more structure
  # while making it more fluidity." · "we could always the uuids as identifyers. like the last 2 could connect connected components, the first 5
  # could be the core they are connected to?" · chose "A uuid for every unit, meaning each component, function and primitive inside a file,
  # kept across edits" and "A. By groups: The first group (8 characters) names the core. The middle groups name the component inside it. The
  # last group (12 characters) names what it's connected to." · "i just want the crf-cie-eg to be the event but, map what components connect
  # to what others." · "don't lose the meaning. also we don't have 14 systems. Architect and loom, needs to be retired. idearium isn;t a system
  # anymore. and copilot is a hat for raid and the chat. raid ollama isn't a system anymore. and i feel like the intelligence system should be
  # a module of raid."
  # Built (the coder's): lang/cie/units.eg (each unit's uuid by groups, its connections, its meaning); raid/core/systems.eg (8 systems, the
  # modules and hat folded into raid, the retired named); 8 core files, each with its units map.
  # Mapped, not done (his to order): Architect and Loom retired as folders, through the refactor tool (their servers and COS's supervision of
  # them go with them); ollama's folder retired (models through the inference door); intelligence's folder moved into raid; then routing by
  # unit: an ask names a unit's uuid, the field reads the core from its first group and opens only that unit.

  # ── ADDENDUM 2026-12-09 (0.60.834) — DB27: RAID calls what is needed through the core; nothing kept running ──
  # James, 2026-12-09, verbatim: "guardian isn't either. like i want raid to be able to call whats needed from any system through the core so we don't need to have them running online burning through ram." · "they aren't useful for anything right?"
  # Mapped (the coder's wording): RAID asks any system through the field (raid/core/field.eg): the ask names the system and its hook (later the
  # unit, by its uuid); the field reads only that system's word, opens only that hook, and the system's own program is started for that one
  # ask, answers with a box, and stops. No system's server is kept running between asks, so nothing burns RAM while idle (his "contracts when
  # it isn't being accessed", 2026-12-09, the same idea). Each system needs its own program for its hooks (<dir>/<name>.exe, named in its core
  # file) in place of its server.js: that is the build that follows. Guardian is not a system (raid/core/systems.eg).
  # Measured for "they aren't useful for anything right?": Architect, Loom and Guardian are not running; only Cortex is, of the systems
  # (276 MB). Retiring their folders goes through the refactor tool, on his go-ahead.

  # ── ADDENDUM 2026-12-09 (after 0.60.834) — DB27: faster ──
  # James, 2026-12-09, verbatim: "ollama needs to have all of its components migrated into the model server as features. / guardian shouldn't be needed anymore if we use cleardriver instead. and bookmark urls with injected scripts or using macros. / should this be faster? and also the heartbeat and pulse emission for the compartment"
  # Measured (the coder's): one ask through the core, the system's program started for it and answering, 54 ms; making the core files 19 s,
  # nearly all of it parsing Emerge's 1,466 units again. Mapped to make it faster: a program that is asked often stays up while asks keep
  # coming and stops when they stop (his "contracts when it isn't being accessed"), so a burst of asks pays the start once; the units maps
  # re-read only the files whose hash changed. Ollama's move into the model server: ME16 (one-model-engine map); Guardian's replacement: GT7
  # (gated-flows map); the compartment's pulse from the core: PR7 (announce-pulse map).

  # ── ADDENDUM 2026-12-09 (after 0.60.834) — DB27: events are the heartbeat; the core's UI face is EGX ──
  # James, 2026-12-09, verbatim: "maybe we use events a heartbeat? / and then make the ui using egx. so we don't need electron anymore. this is also a perfect demo. / cos and clearglass are big uis. i also want to be able to edit any ui in realtime, when double clicking or right clicking."
  # Events as the heartbeat: PR7 (announce-pulse map, refined). The core's UI face drawn by EGX, Electron gone, any UI edited live on double- or
  # right-click: the EGX roadmap (docs/looking-glass/roadmap-phasemap.spec, ADDENDUM 2026-12-09; P2, P11).

# ── ADDENDUM 2026-12-09 (0.60.841) — the core is the compartment; CRF-CIE-EG is its way in; one at a time ──
# James, 2026-12-09, verbatim: "The core is the new compartment. No json" · "Do the smallest at a time." · "One first." · "The crf-cie-eg is
# the new drawbridge."
# One first: Versionium. versionium/versionium.eg is its compartment now (edited there; make_cores.eg no longer remakes it: its mark is gone),
# declaring its hooks, commit (needs a message) and history. An ask crosses CRF-CIE-EG (lang/cie/crf.eg ask) against those hooks, the verdict
# in versionium/data/versionium.ledger.eg before anything runs; admitted, versionium.exe answers (versionium/way-in.eg: `versionium.exe ask
# <hook> <ask>`). lib/versionium-record.js asks that way. Proven: an undeclared hook and a missing message refused and written; a commit
# admitted, written and answered on one chain, 72 ms. Not yet, said: versionium/compartment.json and compartment.eg still exist (the next
# smallest step: the core file the only one, the JSON gone); the other systems' core files are still made by make_cores.eg.
# 0.60.856 (his, 2026-12-10: "versionium.eg is the core file" · "deleting is is what needs to happend" · "node need to go so does json"):
# versionium/compartment.json, compartment.eg and interaction-contract.json deleted; versionium.eg the only core file; COS declares no
# Versionium, so its Node server is not started again; record() through the core only. Next smallest: the old commits into the ledger.

# ── ADDENDUM 2026-12-16 — the agent files are inference's, shared by every system (AG1) ──
# James, 2026-12-16, verbatim: "move the agent features from lib and move them to inference." · "maybe agnostic agent features and tools in
# inference ." · "can we decompose copilot into features for inference?"
# AG1a  lib/agent-system/ → inference/agent-system/, lib/agent-tools/ → inference/agent-tools/ (the same depth, so a path counted up to the
#       repository still lands there), and the twenty lib/agent-*.js he gathered into agent-system → inference/agent-system/.
# AG1b  Moved by Idearium's refactor (raid/pipeline/idearium/refactor): planned to a file, applied, undone whole if a test fails.
# AG1c  Agnostic: no system owns them. What lib/ was to each system's wall, these two folders now are: every wall that allows lib/ allows them.
# AG1d  Proven by loading every agent file and tool before and after: the same files load, giving the same names and the same list of tools.
# Not in this step: agent-forge, repo-agent*, tool-*.js and the other files in lib/; copilot's own features (its map comes next).

# ── ADDENDUM 2026-12-16 — copilot as features of inference (CF1): the map ──
# James, 2026-12-16, verbatim: "can we decompose copilot into features for inference?"
# Copilot is 12,265 lines: one server (3,062) and 43 files around it. Nine features hold all of them; the shell goes last.
#   chat      the conversation, its sessions and streams   server.js's prompt, stream, sessions, channel · chat/ · joins inference/chats, answer
#   self      what it knows of itself and Nexus            self-model, nexus-awareness, capabilities, copilot-context, system-status, activity-recall
#   person    what it knows of the person                  user-model, person-model/, routes/person-model, ui/person-model
#   think     what an ask means and how to answer it       intents, grammar-router, autonomy-router, intent-learning, nexus-ask, intuition,
#                                                          analysis, adversarial · joins inference/brain
#   tools     using a tool and making a new one            tool-runtime, workset, capability-extend, module-builder · uses inference/agent-tools
#   mend      finding what is wrong and repairing it       diagnostics, diagnostic-sweep, recursive-diagnose, assist-loop, repair-on-prompt,
#                                                          adaptive-fulfillment, movement-map, optimizer
#   rules     what is put before a model                   axiom-manager, inject-config
#   lifeline  asking another agent for help                lifeline, lifeline-contracts · uses inference/agent-system
#   words     one thing said many ways                     reword, descriptor-projector
#   shell     goes when nothing is left in it              server.js (:3750), cli, config, registry-components, event-taxonomy
# How: one feature at a time, with Idearium's refactor, each proven to load the same before and after. The chat door (:3750) keeps answering
# until every feature has left, so nothing that talks to copilot breaks on the way.
