# docs/2026-10-24-cos-manager-phasemap.spec — COS as a full management system, "like vmware, but for cos"
# The ideas, the order and the calls are James's. The census of what exists, the phase cut and the readings are the coder's; each reading
# is marked "to confirm". This map composes the COS phases already mapped (they are depended on, not redone) and adds MG phases only where
# nothing exists. By his 2026-10-20 rule ("everything needs to be speccced before built"), MG0b writes the full spec before any MG code.

origin: >-
  James, 2026-10-24 (while brave-cori's LM4 was being ported): "now loom need to use the component registry as the spine, the bridge for
  the compartment, event bus and interaction contract, and handshake verification. the ui floats on top. / then need to make cos genesis
  compartments use the component registry as the bridge/tunnel to the database and server.js, and read the data. / then well need a full cos
  management system. / integrating qumu state snapshots and versionium, and a full enterprise grade system state manager. a full browser and
  editor for each the archetype, schemas, blueprint and templates. / i am thinking of something like vmware, but for cos. all backend, cli and
  api, first, then ui uses cli and api routes, each page is isolated, seperate, all js, html and css are seperated and isolated per component
  and uses the component registry. / full settings, for cos and each compartment in relation to the template or type. / full automation and
  macro support, hats, hook into the main orchastrator and can edit resources per compartment, throttle, rewind, version, branch, run in
  parrell, test, create new compartment templates, compilers, web servers, test env, anything."
  Before it, his own words this stands on: 2026-10-23 "Okay, so COS would be the spine, right? … a load balancer … spawn and despawn
  systems … individual performance throttling … compartments can branch to benchmark versions of systems" (cos-spine) · "Dont they need to
  be sovereign first?" (CS_D7) · the VMware window he asked for earlier (COSA12_vmware_window, VM1_control_like_vmware).

status: "MAPPED 2026-10-24. Nothing built here yet."

found_2026_10_24:
  already_mapped: >-
    93 COS phases in 8 maps. The ones this map stands on:
    - VMware-like control: COSA12_vmware_window, VM1_control_like_vmware, CON7_enterprise_bar.
    - State: CS1_a_version_is_a_system_state (a version is the Versionium commit plus the QEMU snapshot), CS2_test_every_version,
      SN0_one_branch, SN1_open_a_snapshot_as_a_compartment, SN2_run_in_parallel.
    - Control: CS5_caps_per_compartment (throttle), CS7_spawn_despawn_and_balance, CS10_hats_bound_to_the_compartment.
    - Registry: CS3_the_registry_is_the_bridge, DB12_the_ui_handshake, DB21/DB22 (one registry schema at every level), DB26 (the UI on the
      registry).
    - Genesis: DB19_genesis_sandboxed_fork (parked), DB20_sealed_archetype.
    - Factories: SV0–SV4 (his network engines as COS services), CE1_the_compartment_machine (test envs), EL1_electron_compiler.
  already_built: >-
    - cos/workspace/vm-control.js: pause, resume, checkpoint, rewind on QEMU.
    - cos/archetype and cos/blueprint: registries and schemas.
    - loom/templates: cos-compartment.js, system-scaffold.js.
    - cos/compartment/boundary.js: the wall (0.60.249).
    - lib/cos-bridge.js: create, destroy, intent, start, stop.
    - The COS app shell (COSA0–COSA3).
    - lib/hat-seed.js (hats).
  not_found: >-
    - A browser or editor for archetypes, schemas, blueprints or templates.
    - Per-compartment settings layered by template or type.
    - Macros run against a compartment.
    - One state manager over every compartment.
    - A page shell where each page is its own HTML, CSS and JS, bound to its component's registry.

readings_to_confirm:
  - "\"loom need to use the component registry as the spine, the bridge for the compartment …\": Loom is the first system done end to end: its registry is its spine inside, the bridge to its compartment from outside (CS_D1, his), it carries its bus and its contract, and its UI shakes hands with it (DB12). Loom first because it is the first one walled (LM4)."
  - "\"cos genesis compartments\": compartments made from the genesis archetype (cos/archetype/nexus-system, DB19's fork). \"the bridge/tunnel to the database and server.js, and read the data\": the compartment reaches its system's store and server only through the registry's declared routes (DB13, the tunnel); COS reads the data through them, never the files."
  - "\"a full enterprise grade system state manager\": one manager over every compartment's state: its versions (Versionium + QEMU, CS1), branches, what runs, what it holds, and every change on the event ledger."
  - "\"each page is isolated … per component and uses the component registry\": each UI page is a component with its own .html, .css and .js, declared in the registry, reading only the routes and CLI rows the registry names (DB12's handshake)."

decisions:
  MG_D0_order:
    chosen: "Loom on its registry spine first; then genesis compartments through the registry; then the COS manager, backend → CLI/API → UI, as he wrote it; inside it, sovereignty still comes first for Nexus's own systems (CS_D7, docs/2026-10-24-sovereign-systems-phasemap.spec)"
    by: "his, 2026-10-24 (quoted in origin): \"now loom … then … then well need a full cos management system\" · \"all backend, cli and api, first, then ui\""
  MG_D1_ui_isolated_per_component:
    chosen: "every page is its own component: separate .html, .css and .js files, declared in the registry, using only the CLI rows and API routes it declares; no page shares code with another except through core"
    by: "his, 2026-10-24: \"each page is isolated, seperate, all js, html and css are seperated and isolated per component and uses the component registry\""

  MG_D2_category_is_a_registry_record:
    chosen: "a category is a record in COS's registry (CS_D1, the registry is the spine), validated against its archetype's or template's schema; every change to it is recorded in Versionium (§17.12)"
    by_the_axioms: "§5.15 one owner (COS owns its categories); §17.12; §8.6 (MG5's editors, not a second editor)"
  MG_D3_data_through_the_compartment:
    chosen: "the data browser reads a compartment's data only through the routes its registry declares (MG2's tunnel), never its files"
    by_the_axioms: "§5.15 rule 1"

  MG_D4_cos_is_the_autopilot:
    chosen: >-
      COS's manager is the one supervisor and the system's management screen: autopilot's job (boot, restart with backoff, circuit, memory
      floor, on-demand spawn and idle stop, its ledger, its :7799 door) moves into cos/manager, read from each system's compartment.json, and
      lib/nexus/autopilot.js becomes a launcher that hands over (kept, §0.3). The orchestrator on :9000 stays the API router it is. CS13
      (autopilot to orchestrator/) is superseded by it: there is no supervisor left to move. TO CONFIRM — the coder's reading of his words.
    by: >-
      his, 2026-10-30: "look at all of the phases for each cos and soveriegn phases. then lets spec the ui for the cos to manage the system.
      This will be the new orchastrator/autopilot." Standing on his 2026-10-23 "Okay, so COS would be the spine, right? It would be the
      orchestrator, right?". The reading (supervisor + management screen move into COS; the :9000 router stays) is the coder's; the other
      reading on the table is that COS also replaces the :9000 orchestrator, which is bigger and is not phased here.
    by_the_axioms: >-
      §10.3 two supervisors are competing truth layers (cos/app/runtime.js today starts autopilot as a second one beside COS's own
      process-runner); §8.6 COS already has process-runner, watchdog and proc-stats; §5.15 rule 2 each system declares its own runtime in its
      compartment.json instead of autopilot's hard-coded list; §5.12 the pages float on the manager and the manager runs headless; §0.3 the
      door on :7799 keeps every caller working.

  MG_D5_cos_is_the_orchestrator:
    chosen: >-
      COS is the orchestrator: it manages the overview (the tablet's, on compartments) and runs each system isolated in its compartment.
      Confirms MG_D4's reading of the role. Open, smaller: whether :9000's API router later moves into COS too (not phased).
    by: >-
      his, 2026-10-30, answering MG_D4: "cos is the orchastrator, manages the overview, look at tablet except it uses the compartments as a
      way to manage the compartments for each system and run them isolated." Same message: "no cos renamed to emerge." (read by the coder
      as: COS keeps its name; emerge is "meant to be for new systems. like a tracker" — what emerge tracks is TO CONFIRM.)
  MG_D6_the_spec_is_the_system:
    chosen: >-
      A system or project travels as one .spec file (SpecBundle): the spec is its metadata, a compressed payload is the whole tree, and its
      history (versions, commits, conversations, notes, decisions, phases, changelogs, benchmarks) rides inside, appended, never rewritten. Any
      zip with a .spec in it imports the whole project. COS and Idearium both export and import it; Idearium packs (it owns repos and their
      history), COS asks it by route and adds how it ran the compartment.
    by: >-
      his, 2026-10-30: "i want a full manager for adding, deploying or connecting/importing a system into cos. can also drag and drop zips. any
      zip with a .spec imports the entire project repo. the .spec is the entire compressed system, the spec is the metadata. i want each system
      to export as a compressed .spec file, in cos and indearium. the spec is the history of each project, versions, conversations, all of it,
      logged, tracked, expanded, compared, etc."
    by_the_axioms: >-
      The file's layout is decided by his axioms: §5.13 (the spec is the contract, the payload is not architecture) and §0.3 (nothing lost) give
      a YAML file whose metadata comes first and whose payload is one compressed field last, so every .spec reader in Nexus (55 files in lib
      alone) reads the metadata unchanged and none of them has to learn a container. The alternative, a zip renamed .spec, would break each of
      those readers. §5.15 places the packer with Idearium (the owner of repos and their history) and keeps COS on its route; §5.15 rule 3:
      with Idearium down, COS still reads the metadata and holds the import.

  MG_D7_pages_and_sections_on_the_registry_bus:
    chosen: >-
      Every page and every section of a page is its own component, bundled with its own html, css and js, declared in COS's component
      registry, and isolated: no shared DOM or style (each section in its own shadow root), no calls between them. They talk only by events
      on the registry's bus, and only the events their registry entry declares. Depends on COS's registry being accepted (DB16; today
      cos/registry-components.draft.json, his to accept).
    by: >-
      his, 2026-10-30: "each page is isolated from each other, completely decomposed and bundled with each section in relation to its
      component, css, and js file. these needs to be isolated from each other, using the component registry as the event bus." Extends his
      MG_D1 (2026-10-24) from pages to sections and names the bus.

  MG_D8_cos_becomes_nexus_emerge_replaces_it:
    chosen: >-
      The direction (his): COS becomes Nexus; it is eventually made into an OS; emerge replaces Nexus. Nothing is renamed or moved by this
      decision; it orders what follows. The coder's readings, each TO CONFIRM:
      (a) "cos becomes nexus" — what a person installs and runs is COS (the exe, the manager, the compartments), and it carries the name
      Nexus; today's systems are compartments inside it. The folders keep their names until a rename is phased (CS12's mover first, §0.3).
      (b) "make this into a os" — his Compartment OS design (cos/spec/cos-design-v1.6.0/v1.7.0: Rust/Cobalt, its own exe) was always an OS;
      the steps already mapped point there: COS boots alone (CS4a), machine compartments on QEMU (VM1, CE1), a version is the whole machine
      state (CS1). Booting on bare hardware (its own kernel, or a minimal Linux with COS as init and shell) is the end-state, not phased.
      (c) "emerge will be replacing nexus" — the JavaScript implementation is replaced, system by system, by systems written in emerge and
      rebuilt from their specs (why every spec compiles at full depth). The path is the one MG26 specs: the emerge-built system runs as a
      branch beside the JS one, benchmarked and friction tested, and merges only when it is as good or better.
    by: >-
      his, 2026-10-30: "cos becomes nexus. / i want to eventually make this into a os. / emerge will be replacing nexus." Earlier the same day:
      "the plan it to rebuild nexus at somepoint. in my emerge coding language. from the bottom up in my own language. almost everything in
      nexus is my own. I love architecture." · "no cos renamed to emerge."

  MG_D9_cos_dependencies:
    chosen: >-
      His: the files COS takes from outside Nexus are copied into cos/dependencies (his spelling "dependancies"; the folder is named
      dependencies, said). By his axioms, the copy carries VENDOR.lock.json (source, commit, sha256 per file) and a check that fails on any
      edit; it is refreshed only from its source. Sets: Emerge, the ERAVOS canvas and schemas, his update system, his SNR Passthrough, the ESS
      text. Not copied: Emergence and the Associative Lattice (they are Emerge's components, F5, kept in _archive). Until F2 switches the
      callers of lib/emerge, Nexus holds two copies of Emerge; that divergence is a named gap, not hidden.
    by: "his, 2026-10-30: \"copy every file you need to a cos/dependancies folder.\""
    by_the_axioms: >-
      §0.3 (preserved with provenance: source and commit per file); §10.3 (a copy that can drift unseen is a competing truth layer, so the lock
      and the check); §5.15 rule 2 (placement is ownership: COS owns what it holds, so it holds only what it will use, each set naming its
      consumer phase); §16.5 (no file without a consumer); §17.12 (the copy is a change recorded in Versionium).
  MG_D10_the_cockpit_has_its_own_server:
    chosen: >-
      The cockpit is served by COS's own small server (cos/ui/serve.js, 127.0.0.1:7797) that also forwards to the one endpoint (autopilot's
      door :7799 today, COS's manager on the same routes after MG17). Autopilot is not changed. CORS "*" on the door is refused.
    by_the_axioms: >-
      the tablet spec's connection law ("the tablet talks to ONE endpoint", docs/nexus-tablet.spec); §4.3 (CORS "*" on /control would let any
      website a person visits restart his systems; the server forwards a POST only from its own origin to a loopback host); §5.12 (the UI is
      disposable: stopping the cockpit server changes nothing that runs); §5.15 (COS's pages served by COS, not by lib/); §16.5 (no change to
      autopilot). Found while mapping: cos/tablet/index.html is served by nothing, and /status sends no CORS header, so the tablet has only
      ever shown its built-in fallback.
  MG_D11_idearium_look_forked:
    chosen: >-
      His "forking idearium specifically for cos for now": COS's cockpit takes Idearium's look (the --nx-* palettes, accents, motion and the
      self-hosted fonts), copied into cos/ui, with a test that fails when they differ; open and spacious, his "beautiful, not cramped, open".
      READING TO CONFIRM: the look and its patterns, not Idearium's pages; Idearium's ~3 MB UI is a coding workspace, and COS's screens are
      the tablet's containers.
    by: "his, 2026-10-30: \"what about using forking idearium specifically for cos for now, llook at the tablet spec. i want it to look beautiful, not cramped, open and use the axioms as law for each decisiion. full control panel/cockpit for each system.\""
    by_the_axioms: "§8.6 (reuse the theme that exists); §5.6 (one look across Nexus); §5.15 (COS cannot link Idearium's origin, so a copy with a test, as Idearium does with the main UI); §0.3"
  MG_D12_pages_in_frames_bus_declared:
    chosen: >-
      Until COS's registry is accepted (DB16), each page runs in its own frame (its own document, so no DOM, style or script crosses) and
      talks to the shell only by declared events over postMessage; each tab of a page is its own section folder. The bus moves onto the
      registry in MG30 without a page changing.
    by_the_axioms: "§5.7 (all inter-module communication through the bus; siblings never call each other); §5.12; §5.13 (html, css, js separate per section); his MG_D1 and MG_D7"

  MG_D15_the_handover_keeps_every_duty:
    status: DECIDED 2026-10-31 (by his axioms)
    chosen: >-
      (1) autopilot's duties that are not supervision stay lib's, in lib/nexus/core-duties.js, run by the launcher; they reach COS only by
      its routes (/api/cos/systems, /api/cos/ledger, /api/cos/systems/:name/restart, the door's /idle), never its files. The snapshot and the
      gap rows keep their types and shapes; the gap goes through lib/gap-field.js (the one gap writer), the snapshot through the fan-in
      (activity-log posts it to cortex's event_log by route), so core-duties requires nothing of cortex (no new crossing). The circuit gap and the stall diagnostic are driven by COS's ledger lines
      (circuit-open, a boot phase's health line). Autopilot's in-process warp stream is not carried: COS's ledger is the record now (said).
      (2) The launcher stays in the foreground by default, as `npm run start:all` always did (the terminal shows the logs, Ctrl+C stops every
      system); --detach is the spec's "start, say where, exit". (3) CS12 is dropped from MG17's depends_on; it stays open for CS13–CS21.
      (4) The MG18-before-MG17 order is superseded by MG16's door. (5) The old body is archived beside the launcher as
      lib/nexus/autopilot.retired-0.60.330.js; the tests that read or require it are pointed at the archive (they now prove the archive is
      intact, not that the live boot does it: the live boot's rules are test-cos-supervisor's), and its six baseline edges are renamed with
      it. `--legacy-supervisor` runs the archive, said loudly, so the handover can be undone without a release (REVERSIBILITY).
    by: >-
      decided by his axioms: §0.3 (nothing lost: every duty kept, the body archived), §5.15 and §5.9 (lib's duties stay lib's; COS reached by
      route), §10.3 (one supervisor: the launcher supervises nothing, and refuses to start beside an old autopilot), §1.2 (the foreground
      default keeps the boot visible; every skip said), §3.3 (the order follows the files: no file moves, so no mover), MG-003 (the door keeps
      the screens), REVERSIBILITY (the archive and --legacy-supervisor).

  MG_D16_the_ui_floats_above_the_bus:
    status: DECIDED 2026-10-31 (his; the reading of "floating, above the event bus" to confirm)
    chosen: >-
      COS's UI is built now, every page whose backend stands: MG18 (core, shell, Overview, Ledger, Proposals, the cockpit server, the theme),
      MG29 (each system's cockpit and its command rows) and, from MG9, Automation's policy form (its backend, /api/cos/policy, stands since
      MG15). The pages float above the event bus: COS's manager serves one stream (GET /api/cos/events, server-sent), the shell holds it and
      relays to each page only the events the page declares in the contract (MG_D12's interim bus until DB16), and the shell draws the bus
      itself as a quiet live field behind the floating panels, one pulse per event. The backends the pages need and the spec names but no
      phase built are built with them: the contract (MOD-MG-CONTRACT) and GET /api/cos/contract, the events stream, Proposals (store, take,
      drop), each system's recent output (logs) and its memory and CPU read back from the OS (usage). Pages whose backend phase is not built
      (compartment tabs past the cockpit, catalog, categories, add, timeline, resources, builder) are listed once, on a Planned page, each with
      its phase and what it will do: said, never hidden, never faked (§1.2, §0.1). READING TO CONFIRM (the coder's): "floating, above the event
      bus" read as panels over a live layer of the bus's events, and the pages as subscribers to it, never pollers while it is up.
    by: "his, 2026-10-31: \"okay. lets build cos ui. floating, above the event bus. all of the phases, build it. do not make this ugly, cluttered, cheap, or lazy\" (after the coder's options a/b/c for where the screen runs; his \"okay\" read as (c): as mapped, data-first)."
    by_the_axioms: "§1.2 and §0.1 (a page with no backend says so), §5.7 (pages talk only through the bus), §5.12 (the UI is disposable), §5.15 (COS serves COS's pages), §3.4 (backend → route → command → UI)"
  MG_D18_no_side_bar_every_compartment:
    status: DECIDED 2026-10-31 (his; the canvas reading to confirm)
    chosen: >-
      No side bar. COS's screen is an open canvas over the bus where every compartment COS holds (Nexus's systems, VMs, projects, canvases)
      floats as a tile; adding, deploying and building a compartment happen on it; pages open as floating windows; every page and section is
      its own .html at its own address (his answer, same day).
    by: "his, 2026-10-31: \"okay but no side bar, and its for all compartments. deplaying, adding, building, not static, open it up\" · \"im saying each dsection should be its own html. like settings.html index.html like each page\""
  MG_D19_only_compartments_have_a_control_panel:
    status: DECIDED 2026-11-01 (his)
    chosen: >-
      A control panel belongs to a compartment, nothing else: COS's main screen is the canvas of compartments (MG_D18), and each compartment
      opens its own full pop-out window, like a VM's in VMware: a toolbar (power, pause, restart, snapshot, rewind, versions, settings, deploy
      an agent), its screen (its own UI, or its desktop as Idearium shows a repo's VM, idearium/ui/desktop.html), and its controls generated
      from its server.js's interaction contract (each declared route a control, each declared event a live feed), so a new system gets a
      panel without anyone writing one. MG29's cockpit becomes this window's tabs.
    by: "his, 2026-11-01: \"only compartments have control panels. hooks into the server.js using the interaction contract. they each have what idearium has with the desktop envirement. a full popout window with controls. like vmware is kind of. look at all of the cos phases.\""
    by_the_axioms: "§5.10 (the contract is what a UI reads), §5.12 (the UI is disposable: the panel is generated), §8.6 (Idearium's desktop and MG29's cockpit reused), §5.15 (reached only through its door)"
phases:
  MG31_the_compartment_window:
    status: "SUPERSEDED 2026-11-01 by CP2_the_window in docs/2026-11-01-the-compartment-phasemap.spec (his "just dont have redundancy. like each compartment should be all of it."); the text below is kept"
    status_before: OPEN
    depends_on: [MG_D19_only_compartments_have_a_control_panel, MG29_the_cockpit, MG_D18_no_side_bar_every_compartment]
    files: [cos/ui/window, cos/ui/cockpit, cos/manager/server.js, cos/manager/contract.json, cos/app/main.js]
    spec: cos/spec/cos-manager.spec
    blocks: [MOD-MG-UI-COCKPIT]
    interface: [html, route]
    does: >-
      One pop-out window per compartment (a browser window, a BrowserWindow in the COS exe): the toolbar's acts through COS's routes; the
      screen its own UI or its desktop (noVNC, as idearium/ui/desktop.html); the controls generated from its door's interaction contract;
      MG29's tabs inside it (Logs, Events, API, Data, Files, Tests); Rewind and Versions from CS1/MG3 and Versionium, said as not built until
      they are; Terminal from CE4/CON5 when built.
    proof: "in Clear Glass: a compartment's window opened from its tile; its contract's routes listed as controls and one run; power and restart from the toolbar on COS's ledger; a system added with a contract gets its window with no new UI code"
  MG0b_the_full_spec:
    status: SPECCED 2026-10-30 — cos/spec/cos-manager.spec
    depends_on: [MG_D0_order]
    files: [cos/spec/cos-manager.spec, tests/modules/test-substrate-spec.test.js]
    spec: cos/spec/cos-manager.spec
    blocks: [MOD-MG-CONTRACT]
    does: >-
      The full spec in emerge's module format before any MG code (his 2026-10-20 rule): schemas (CompartmentState, Version, Branch,
      Settings layer, Macro, Template, PageComponent), the interfaces it stands on (vm-control, cos-bridge, versionium, archetype and
      blueprint registries, the wall, hat-seed), and each module with its exports, gates, contracts, errors and acceptance. It compiles at
      full depth (SS-01..03).
    proof: "cos-manager.spec compiles at specDepth 1.0, no BLACK node; every MG phase below names it and its blocks"

  MG1_loom_on_its_registry_spine:
    status: OPEN
    depends_on: [DB21_one_registry_schema_every_level, DB12_the_ui_handshake, CS3_the_registry_is_the_bridge, MG0b_the_full_spec]
    files: [loom/registry-components.js, loom/interaction-contract.json, loom/event-taxonomy.js, loom/ui]
    spec: cos/spec/cos-manager.spec
    blocks: [MOD-MG-LOOM-SPINE]
    does: >-
      Loom first, end to end: its registry is read as its spine (DB21's schema), it is the bridge to its compartment (CS3), it carries
      Loom's bus (event-taxonomy) and contract (interaction-contract), and Loom's UI shakes hands with it before any call (DB12). The UI
      floats on top: it reads only what the registry declares. Loom moves in when his seal question (loom-into-cos addendum b) is answered.
    proof: "Loom's registry validates as level 'system'; its UI's undeclared call is refused and shown; every route the registry names is served"

  MG2_genesis_compartments_through_the_registry:
    status: OPEN
    depends_on: [MG1_loom_on_its_registry_spine, DB20_sealed_archetype, DB13_the_tunnel]
    files: [cos/archetype/nexus-system.js, cos/archetype/genesis-catalog.js, lib/cos-bridge.js, raid/idearium/spec-engine/templates/genesis.spec, emerge/field/field.eg]
    spec: cos/spec/cos-manager.spec
    blocks: [MOD-MG-GENESIS]
    does: >-
      A compartment made from the genesis archetype reaches its own store and its server.js only through its registry's declared routes
      (the tunnel), and COS reads its data the same way, never its files.
    proof: "a genesis compartment's data is read through its routes; a direct file read from outside it is not used anywhere (the census)"
    expanded_2026_12_06_the_genesis_compartment_is_the_field: >-
      James, 2026-12-06: "also cos needs one source of truth. the genesis spec needs to be the constraint field that builds the structure. the
      resuable components be the first file in the compartment. compartments in cos are the constaint fields that define the structure. hold
      the resuable components. like each system starts on a deterministic foundation, copies a genesis compartment and creates a new system
      from it. then uses the spec as a map to build on top of it. deterministic structure, field builds it. its like my ideation method. take a
      compartment, set the conditions and axioms, then force an open loop using expiramental belief, let synthesis and intuition fill in the
      gaps if what is verified, tested and grounded in empiracal evidence. that is the deterministic foundation., then the rest is
      probabalistic. hypothetic, theoretical, fantasy or belief." Said after CIE10 was expanded (2026-12-05) to build inference from genesis
      as the first fully emergent system.
      Adds:
      (1) The genesis spec (raid/idearium/spec-engine/templates/genesis.spec) is a constraint field (his CRF, emerge/field/field.eg): its
          constraints and axioms build the structure; nothing in a system's structure is added outside it.
      (2) A COS compartment is a constraint field that defines a system's structure and holds its reusable components; the reusable components
          are the first file in the compartment.
      (3) A new system starts deterministic: COS copies the genesis compartment and creates the system from the copy; the system's own spec is
          then the map it is built from, on top of that foundation. Deterministic structure; the field builds it.
      (4) Two layers, his ideation method carried into COS (docs/innovation-toolkit-main.md: the end state first, experimental belief to hold
          it): the deterministic foundation is only what is verified, tested and grounded in empirical evidence (the compartment, its
          conditions and axioms); everything else is probabilistic (hypothetical, theoretical, fantasy or belief), the open loop that synthesis
          and intuition fill and that becomes foundation only once it is tested.
      Readings, the coder's, to confirm with him: (a) "one source of truth" for COS is the genesis compartment: every compartment's structure
      is read from it and its copies, never from a second template (today cos/archetype/nexus-system.js and genesis-catalog.js beside
      genesis.spec); (b) the reusable components are Pillar's (his reusable component store); (c) the probabilistic layer is held as gaps
      (the 2026-12-02 law: all unknown is a gap) until a test moves it into the foundation. The first system made this way is inference
      (CIE10, expanded 2026-12-05).
      His answer to (a), 2026-12-06: "raid has idearium with the specs. cos has the templates". So the one source of truth is split by kind,
      each with one owner (§5.9): the templates, genesis first, are COS's; the specs (each system's map, built on top) are RAID's, in its
      Idearium. Found the same day: the templates are not where he says they belong; genesis.spec, genesis-sandboxed.spec, compartments.spec,
      axioms.spec and the other templates sit in raid/idearium/spec-engine/templates/, while COS holds cos/archetype/nexus-system.js,
      genesis-catalog.js and cos/archetype/components/. To do, in this phase: the templates move to COS (one copy, archived where they were,
      §0.3), COS's archetype and catalog read from them and from nothing else, and Idearium reaches them through COS's drawbridge.
    expanded_2026_12_06_the_reusable_core_a_seed_planted: >-
      James, 2026-12-06: "the genesis template with emerge. imagine. thats a core that can be any project. as small as possible. resuable
      across any project. a contraint field of transformation" · "yes we make it the resuable core anything can build from. the idea is  a
      seed waiting to be planted into the core like a seed into a pot of soil. the canvas tracks the lineage, it does that already." · "the
      end-state is the minimum desired outcome for the emergent idea. the conditions are the dag and pre-req to map it all out bidirectionally
      from the end-state"
      Adds: genesis becomes the reusable core anything builds from, written in Emerge, as small as possible and the same for every project:
      a constraint field of transformation (CRF-CIE-EG; his field, emerge/field/field.eg: field(seed, constraints), propose, relate, judge).
      - The idea is the seed; the core is the soil it is planted in. Every project, of any kind (".eg can be anything"), starts from the
        same core and differs only in what grows on it.
      - The end state is the minimum desired outcome of the emergent idea.
      - The conditions are the DAG and its prerequisites, mapped out bidirectionally from the end state (his bidirectional causal chain,
        FA11, DONE 0.60.287, lib/intent-flow.js).
      - Each transformation is proposed and judged against the core's constraints: kept as foundation when its test passes, held as a gap
        when not (the two layers above).
      - The lineage, seed to end state, is tracked by the pipeline canvas, as it already does (cos/ui/automation/pages/canvas-*.js).
      Found the same day: genesis.spec is a spec template, not Emerge; nothing runs it and the field cannot judge against it. The constraint
      kind exists (emerge/kinds/constraint.eg, 0.60.732). To build: genesis's axioms and conditions as Emerge constraint fields in COS's
      template (his: "cos has the templates"); an idea planted as the seed with its end state; its DAG and prerequisites drawn from the end
      state both ways; each step a judged transformation. Inference is the first seed (CIE10).
    named_2026_12_06_emerge_eg: >-
      James, 2026-12-06: "i want it to be emerge.eg." · told no emerge.eg exists yet (Emerge has emerge/emerge.cos): "i know but were making our
      own operating system at somepoint". The core is one file named emerge.eg, held by COS as its template, the seed of every project and of
      his own operating system later (2026-11-14 idea hub; 2026-11-25 PG origin). Reading (the coder's, to confirm): "it" is the core, not the
      name CIE-EG.
    shape_2026_12_06_primitives_then_anything: >-
      James, 2026-12-06: "like imagine how cheap that would be. you define the primitives for the shape. then the rest can be anything".
      emerge.eg holds the shape's primitives (his names, §16.8), each tested before anything builds on it; every project is fill on that shape,
      judged against it. Prediction, registered before it is measured: the cost per new project on emerge.eg (model steps, failed runs, tokens)
      falls against today's; inference is the first measurement.
    proof_2026_12_06_core: "one idea planted in the Emerge core with its end state: its DAG and prerequisites drawn from the end state both ways; each transformation judged by the core's constraints, kept or held as a gap; its lineage on the canvas from seed to end state; the same core, unchanged, planted with a second, different kind of project"
    files_added_2026_12_06: [raid/idearium/spec-engine/templates/genesis.spec, emerge/field/field.eg, emerge/kinds/constraint.eg, lib/intent-flow.js]
    proof_2026_12_06: "a new system created by COS from a copy of the genesis compartment: its first file the reusable components; its structure refused where it leaves genesis's constraints; its spec built on top; each part marked foundation (with its test) or open (a gap), and a gap moving to foundation only when its test passes"

  MG3_the_state_manager:
    status: "SUPERSEDED 2026-11-01 by CP5_states_rewind_versions in docs/2026-11-01-the-compartment-phasemap.spec (his "just dont have redundancy. like each compartment should be all of it."); the text below is kept"
    status_before: OPEN
    depends_on: [MG0b_the_full_spec, CS1_a_version_is_a_system_state, SN0_one_branch, SN2_run_in_parallel, VM1_control_like_vmware]
    files: [cos/manager/state.js, cos/manager/routes.js, idearium/cli/route-commands.js]
    spec: cos/spec/cos-manager.spec
    blocks: [MOD-MG-STATE]
    does: >-
      One manager over every compartment's state: its versions (a Versionium commit and its QEMU snapshot under one id, CS1), its branches,
      runs in parallel, what is running, and every change on the event ledger. Backend, then route, then a command row.
    proof: "a compartment versioned, branched, rewound and run beside its branch, each act on the ledger, through the route and the command"

  MG4_resources_per_compartment:
    status: "SUPERSEDED 2026-11-01 by CP6_resources in docs/2026-11-01-the-compartment-phasemap.spec (his "just dont have redundancy. like each compartment should be all of it."); the text below is kept"
    status_before: OPEN
    depends_on: [MG3_the_state_manager, CS5_caps_per_compartment, CS7_spawn_despawn_and_balance]
    files: [cos/manager/resources.js]
    spec: cos/spec/cos-manager.spec
    blocks: [MOD-MG-RESOURCES]
    does: "edit a compartment's resources (memory, CPU, its throttle), spawn, despawn, balance, rewind: by route and command, read back from the OS or hypervisor (CS_D4)"
    proof: "a cap set, read back, and enforced on a fixture compartment; what cannot be enforced is said"

  MG5_browsers_and_editors:
    status: OPEN
    depends_on: [MG0b_the_full_spec]
    files: [cos/manager/catalog.js, cos/archetype/registry.js, cos/blueprint/registry.js, loom/templates]
    spec: cos/spec/cos-manager.spec
    blocks: [MOD-MG-CATALOG]
    does: >-
      A browser and editor, backend first, for each kind: archetypes, schemas, blueprints and templates. List, read, diff, validate against
      its schema, write (versioned, undoable), make a new one from an existing one.
    proof: "each kind listed, edited, validated, versioned and reverted through its routes and commands"
    expanded_2026_11_06: >-
      James, 2026-11-06, beside the planned Catalog page (MG5's, labelled MG9 in COS's contract): "Catalog <-- this when adding a system. connects to the the workshop also." The Catalog is what Add opens: pick an archetype, template or blueprint to make the new system from, or open one in the workshop
      (now COS's, BC_D8) to edit it first. COS's contract labels the Catalog page MG9 (superseded by CP2); its phase is this one, corrected when
      the page is built.

  MG6_settings_by_template_and_type:
    status: "SUPERSEDED 2026-11-01 by CP7_settings in docs/2026-11-01-the-compartment-phasemap.spec (his "just dont have redundancy. like each compartment should be all of it."); the text below is kept"
    status_before: OPEN
    depends_on: [MG0b_the_full_spec, AS1_one_resolver_global_then_repo]
    files: [cos/manager/settings.js]
    spec: cos/spec/cos-manager.spec
    blocks: [MOD-MG-SETTINGS]
    does: "settings for COS and for each compartment, layered schema default → COS's → the template's or type's → the compartment's own, one resolver (AS1's shape), each value saying where it came from"
    proof: "a template's setting shows on every compartment made from it; a compartment's own value wins and says so; reset falls back"

  MG7_automation_macros_and_hats:
    status: OPEN
    depends_on: [MG3_the_state_manager, CS10_hats_bound_to_the_compartment, CON8_nexus_server_hook, CP1_the_machine_and_its_door, CP5_states_rewind_versions]
    files: [cos/manager/macros.js, lib/hat-seed.js]
    spec: cos/spec/cos-manager.spec
    blocks: [MOD-MG-MACROS]
    does: >-
      Macros: a recorded or written sequence of COS commands, run against a compartment or many, on demand or by rule. Hats bound to the
      compartment (CS10). The main orchestrator can call every COS verb through the same routes (CON8). An agent's act is a proposal unless
      a rule he set allows it (cos-spine).
    proof: "a macro (snapshot → change → test → rewind) runs against a fixture compartment, each step on the ledger"

  MG8_the_factory:
    status: OPEN
    depends_on: [MG5_browsers_and_editors, SV2_into_a_compartment, CE1_the_compartment_machine, EL1_electron_compiler, CP1_the_machine_and_its_door]
    files: [cos/manager/factory.js]
    spec: cos/spec/cos-manager.spec
    blocks: [MOD-MG-FACTORY]
    does: "new compartment templates, and compartments that are compilers, web servers (his engines, SV), test environments (CE1), or anything a template describes, made from the editors (MG5)"
    proof: "a web-server compartment and a test-env compartment made from templates, each answering its health route"

  MG9_the_console_ui:
    status: "SUPERSEDED 2026-11-01 by CP2_the_window in docs/2026-11-01-the-compartment-phasemap.spec (his "just dont have redundancy. like each compartment should be all of it."); the text below is kept"
    status_before: OPEN
    depends_on: [MG3_the_state_manager, MG4_resources_per_compartment, MG5_browsers_and_editors, MG6_settings_by_template_and_type, MG7_automation_macros_and_hats, MG8_the_factory, MG_D1_ui_isolated_per_component, DB26_the_ui_floats_on_the_registry, COSA12_vmware_window]
    files: [cos/ui]
    spec: cos/spec/cos-manager.spec
    blocks: [MOD-MG-UI-COMPARTMENT, MOD-MG-UI-CATALOG, MOD-MG-UI-AUTOMATION]
    does: >-
      The VMware-like console, last, on the routes and commands above only: a tree of compartments, each one's state, versions and
      branches, resources, settings, macros and editors. Each page is its own component (MG_D1): its own .html, .css and .js, declared in
      the registry, shaking hands before it calls. Driven in Clear Glass, never Playwright.
    proof: "driven in Clear Glass: a compartment made, versioned, throttled, branched, rewound and destroyed from the pages; an undeclared call refused and shown"

  MG10_categories:
    status: OPEN
    depends_on: [MG0b_the_full_spec, MG5_browsers_and_editors, MG6_settings_by_template_and_type, CS4_every_system_a_compartment, MG_D2_category_is_a_registry_record, CP7_settings]
    files: [cos/manager/categories.js, cos/manager/routes.js, idearium/cli/route-commands.js]
    spec: cos/spec/cos-manager.spec
    blocks: [MOD-MG-CATEGORIES]
    does: >-
      Backend, then route, then command. A category is { id, name, from: archetype | template, source id, schema, settings layer (MG6),
      members }. List, show, new (from an archetype or a template), edit against its schema, rename, remove (archived, §0.3). Every change
      goes to Versionium. The built-in "systems" category lists each Nexus system as its compartment, with its state (CS4). Command rows:
      `cos category list|show|new|edit|rm`.
    proof: "a category made from an archetype and one from a template; an edit refused by its schema says why; systems lists every system compartment; each change in Versionium"
  MG11_category_manager_ui:
    status: OPEN
    depends_on: [MG10_categories, MG_D1_ui_isolated_per_component, DB26_the_ui_floats_on_the_registry]
    files: [cos/ui/categories]
    spec: cos/spec/cos-manager.spec
    blocks: [MOD-MG-UI-CATEGORIES]
    does: >-
      The manager and editor screens on MG10's routes only. Categories as a list; a category page with its archetype or template, its
      schema (a form built from the schema, and raw), its settings and its members. Systems is one of them. Each page is its own component
      (MG_D1).
    proof: "driven in Clear Glass: a category made, edited against its schema, and removed; systems shows every system compartment"
  MG12_the_exe_is_the_compartment_manager:
    status: OPEN
    depends_on: [MG3_the_state_manager, MG4_resources_per_compartment, MG9_the_console_ui, MG11_category_manager_ui, MG_D3_data_through_the_compartment, COSA6_the_exe, COSA12_vmware_window, CS8_the_cos_screen, VM1_control_like_vmware, CP2_the_window, CP5_states_rewind_versions, CP6_resources]
    files: [cos/app/desktop/main.js, cos/app/desktop/ui, cos/app/controller.js, cos/manager/routes.js]
    spec: cos/spec/cos-manager.spec
    blocks: [MOD-MG-EXE-MANAGER]
    does: >-
      cos.exe becomes the full compartment manager. On the left, a tree of categories and their compartments (MG10/MG11). Each compartment
      has tabs:
      - Rewind: VM1's checkpoint timeline and CS1's versions; restore, branch, pause and resume; Clear Glass's session rewind for a browser
        compartment, to confirm.
      - Diagnostics: health, failure modes, logs, lib/cos-debug-report.js.
      - Versions: its Versionium history and releases; restore a version.
      - Data: a browser of its data through its own routes (MG_D3).
      - Tools: the commands and tools its registry declares, run from here.
      It gathers CS8's screen into it rather than building a second one.
    proof: "driven in Clear Glass on the exe's UI: a fixture compartment rewound to a checkpoint, its diagnostics read, a version restored, its data browsed through its route, a tool run"
  MG13_cli_in_the_exe:
    status: "SUPERSEDED 2026-11-01 by CP3_one_terminal_one_cli in docs/2026-11-01-the-compartment-phasemap.spec (his "just dont have redundancy. like each compartment should be all of it."); the text below is kept"
    status_before: OPEN
    depends_on: [CON1_one_door_client, CON2_grammar_and_completion, CON5_pane, MG12_the_exe_is_the_compartment_manager]
    files: [cos/app/cli.js, cos/app/desktop/main.js]
    spec: cos/spec/cos-manager.spec
    blocks: [MOD-MG-EXE-CLI]
    does: >-
      CLI access. A console pane inside the exe (CON5). From a terminal, `COS.exe <command>` runs any row headless and prints the result:
      through CON1's one door when Idearium is up, and the local COS verbs when it is not.
    proof: "`COS.exe status` and `COS.exe cos category list` print without opening a window; the pane runs the same rows"
  MG14_live_thumbnails:
    status: "SUPERSEDED 2026-11-01 by CP2_the_window in docs/2026-11-01-the-compartment-phasemap.spec (his "just dont have redundancy. like each compartment should be all of it."); the text below is kept"
    status_before: OPEN
    depends_on: [MG12_the_exe_is_the_compartment_manager, CS3_the_registry_is_the_bridge]
    files: [cos/app/desktop/thumbnails.js, cos/app/desktop/ui]
    spec: cos/spec/cos-manager.spec
    blocks: [MOD-MG-THUMBS]
    does: >-
      Each compartment's own UI (the index.html its registry declares) rendered off-screen and shown as a live thumbnail in the manager's
      tree and grid. Refreshed on change or every few seconds, paused when hidden. Clicking it opens that UI. A compartment with no UI shows
      its status card instead, and says so.
    proof: "a fixture compartment's index.html appears as its thumbnail and updates after a change; one with no UI says it has none"

  MG15a_every_system_declares_its_process:
    status: BUILT 0.60.326
    depends_on: [MG0b_the_full_spec, MG_D13_the_supervisor_before_the_core_boot]
    files: [lib/cli/compartments.js, lib/system-registry.js, orchestrator/compartment.json, architect/compartment.json, diagnostic/compartment.json, cortex/compartment.json, guardian/compartment.json, idearium/compartment.json, intelligence/compartment.json, ollama/compartment.json, versionium/compartment.json, copilot/compartment.json, loom/compartment.json, clear-glass/compartment.json, tests/modules/test-compartment-declarations.test.js, tests/modules/run-all.js]
    spec: cos/spec/cos-manager.spec
    blocks: [MOD-MG-DECLARE]
    does: "every system's compartment.json carries its whole process, generated from today's boot list; orchestrator and architect get one; diagnostic's keeps its fields"
    proof: "the declarations reproduce autopilot's 13 processes field for field"
    # ── EXPANDED 2026-11-10 (0.60.482) — Nexus fitted to his machine. James: "What’s the highest leverage. To get this working." · "Do it." ──
    # His machine (Task Manager, 2026-11-10): a Lenovo all-in-one, i3-1215U, 7.7 GB, memory at 91%, disk at 99% (paging).
    # - Measured first, at boot: the 11 Node systems use 1,225 MB together (architect 89, copilot 81, cortex 83, diagnostic 142, guardian 131,
    #   idearium 107, intelligence 126, loom 96, ollama 83, orchestrator 138, versionium 149 MB). Every system started at boot, each allowed a
    #   1,024 MB heap.
    # - Declared now: architect, copilot, intelligence, loom, ollama and versionium start on demand and stop when idle (the supervisor's existing
    #   onDemand), with 384 MB heaps. The core (cortex, diagnostic, guardian, idearium, orchestrator) always runs, with 512 MB heaps. Each limit is
    #   about 3-4x its measured idle. His settings (COS's per-system settings: start.onDemand, memory.heap) still override.
    # - lib/nexus-client.js wakes a sleeping system: a call refused by it asks COS to touch it (POST /api/cos/systems/<id>/touch), then retries
    #   for up to 6 s. A health check never wakes; COS down leaves the first error. This is the interim until PR6, where a system announces it is up
    #   by its first beat.
    # Proof: test-call-system T-WAKE-1..4; test-cos-supervisor 8/8 (SV-08: cortex's 512 MB on its command line). Not this change, failing before
    # and after: test-compartment-declarations CD-01 (intelligence-consumer retired 0.60.380) and CD-02 (cortex.args since DO3a). CD-02 now skips
    # the two fields changed on purpose.
  MG15_the_supervisor_in_cos:
    status: BUILT 0.60.328
    depends_on: [MG0b_the_full_spec, MG_D4_cos_is_the_autopilot, MG_D13_the_supervisor_before_the_core_boot, MG15a_every_system_declares_its_process]
    files: [cos/manager/supervisor.js, cos/manager/server.js, lib/system-shape.js, idearium/api/index.js, idearium/cli/route-commands.js, orchestrator/orchestrator.config.json, loom/maps/cos-testenv-map.js, tests/modules/test-cos-supervisor.test.js, tests/modules/run-all.js]
    spec: cos/spec/cos-manager.spec
    blocks: [MOD-MG-SUPERVISOR, MOD-MG-SERVER]
    does: >-
      autopilot's supervision in COS, on process-runner, watchdog and proc-stats: the boot plan from every compartment.json (each system adds
      bootPhase, onDemand, maxOldSpaceMB to its own), backoff, circuit, memory floors, on-demand and idle, the ledger. Served by
      cos/manager/server.js on :7799 under /api/cos/, headless. Its defaults equal autopilot's constants. Backend, route, command rows
      (cos ps|start|stop|restart|boot|ledger), in that order.
    proof: "fixture systems: boot in phase order, a killed child restarted with backoff, a crash loop opens the circuit, on-demand start and idle stop, each a ledger line; the defaults test reads autopilot's constants and the policy's"
  MG16_the_autopilot_door:
    status: BUILT 0.60.329
    depends_on: [MG15_the_supervisor_in_cos]
    files: [cos/manager/autopilot-door.js, cos/manager/contract.json, cos/manager/server.js, cos/manager/supervisor.js, loom/maps/cos-testenv-map.js, tests/modules/test-cos-autopilot-door.test.js, tests/modules/run-all.js]
    spec: cos/spec/cos-manager.spec
    blocks: [MOD-MG-AUTOPILOT-DOOR]
    does: "every route autopilot serves on :7799, answered by the manager in the same shape; /files and /tables kept as legacy with their callers counted"
    proof: "each route's answer matches a recorded autopilot fixture; orchestrator /api/autopilot/status and Clear Glass's spawn of clear-glass work unchanged"
  MG17_autopilot_hands_over:
    status: BUILT 0.60.330
    depends_on: [MG16_the_autopilot_door, MG_D15_the_handover_keeps_every_duty]
    files: [lib/nexus/autopilot.js, lib/nexus/autopilot.retired-0.60.330.js, lib/nexus/core-duties.js, cos/manager/server.js, cos/manager/supervisor.js, cos/app/runtime.js, package.json, lib/nexus-self/systems.js, lib/contracts/drawbridge-baseline.json, loom/maps/cos-testenv-map.js, tests/modules/test-autopilot-handover.test.js, tests/modules/run-all.js]
    spec: cos/spec/cos-manager.spec
    blocks: [MOD-MG-AUTOPILOT-HANDOVER, MOD-MG-CORE-DUTIES]
    does: "MG17 above, with MG_D15: the launcher, core's duties beside it, the body archived, COS's runtime knowing which supervisor a release has"
    proof: "a fixture tree boots through the launcher with COS's manager as the only supervisor (ports and pids); an old autopilot holding :7799 is refused; the duties follow COS's ledger; an old release still starts in COS"
  MG17b_registry_reads_the_declarations:
    status: BUILT 0.60.331
    depends_on: [MG17_autopilot_hands_over]
    files: [lib/system-registry.js, lib/cli/compartments.js, tests/modules/test-compartment-declarations.test.js, tests/modules/test-system-registry.js]
    spec: cos/spec/cos-manager.spec
    blocks: [MOD-MG-DECLARE]
    does: >-
      Found by MG17's run: lib/system-registry.js (nine consumers) read ALL_KERNELS out of autopilot.js's source. MG17 points it at the
      archive, so the boot list is frozen at the handover. Here it reads each system's compartment.json runtime.process (MOD-MG-DECLARE's
      "then each file is its system's own"), and lib/cli/compartments.js stops deriving them from autopilot.
    proof: "kernels() equals the declarations for all 13 processes; a hand change to one compartment.json shows in kernels() and in COS's supervisor alike"
  MG18_the_supervisor_screen:
    status: BUILT 0.60.337
    depends_on: [MG0b_the_full_spec, MG_D1_ui_isolated_per_component, MG_D10_the_cockpit_has_its_own_server, MG_D11_idearium_look_forked, MG_D12_pages_in_frames_bus_declared, MG_D16_the_ui_floats_above_the_bus]
    files: [cos/ui/serve.js, cos/ui/core, cos/ui/shell, cos/ui/overview, cos/ui/ledger, cos/ui/proposals, cos/ui/automation, cos/ui/planned, cos/manager/contract.json, cos/manager/server.js, cos/manager/supervisor.js, cos/manager/proposals.js, cos/manager/usage.js, idearium/api/index.js, idearium/cli/route-commands.js, loom/maps/cos-testenv-map.js, tests/modules/test-cos-ui.test.js, tests/modules/test-cos-ui-theme.test.js, tests/modules/run-all.js]
    spec: cos/spec/cos-manager.spec
    blocks: [MOD-MG-UI-CORE, MOD-MG-UI-SHELL, MOD-MG-UI-OVERVIEW, MOD-MG-UI-LEDGER, MOD-MG-UI-PROPOSALS, MOD-MG-UI-SERVE, MOD-MG-UI-THEME]
    does: >-
      The first pages, as soon as the supervisor and its door stand (the most leverage first: the screen that replaces autopilot's status
      and the home page's tiles): ui/core (handshake, call, run, events, confirm), the shell (top bar, tree, router), Overview, Ledger,
      Proposals. MG9 then adds the compartment tabs, the catalog and automation on the same shell.
    proof: "driven in Clear Glass at /ui/shell/: a fixture system stopped, started and restarted from its card; the act on the Ledger with by = the person; an undeclared call refused and shown"
  MG19_the_spec_bundle:
    status: OPEN
    depends_on: [MG0b_the_full_spec, MG_D6_the_spec_is_the_system]
    files: [idearium/repo/spec-bundle.js, idearium/api/index.js, idearium/cli/route-commands.js, lib/node-schemas/schema.spec_bundle, tests/modules/test-spec-bundle.test.js]
    spec: cos/spec/cos-manager.spec
    blocks: [MOD-MG-SPEC-BUNDLE]
    does: "Idearium packs, unpacks, reads and compares a SpecBundle; GET /api/repos/:uuid/export.spec; POST /api/repos/import takes a .spec and any zip with a .spec; rows repo export|import|compare"
    proof: "a repo exported, imported as a new repo and compared with the first: no difference but the uuid; a corrupted payload refused before anything is written"
  MG20_add_deploy_connect:
    status: OPEN
    depends_on: [MG19_the_spec_bundle, MG15_the_supervisor_in_cos, MG8_the_factory, CS9_every_project_a_compartment]
    files: [cos/manager/intake.js, cos/manager/server.js, cos/manager/contract.json, tests/modules/test-cos-intake.test.js]
    spec: cos/spec/cos-manager.spec
    blocks: [MOD-MG-INTAKE]
    does: "COS's one way in: inspect a dropped file and say what it is; import (release zip, zip with a .spec, .spec bundle), deploy (template), connect (address, handshake); export a compartment as a .spec"
    proof: "each kind added to a fixture COS through the route and the row, each step a gate on the ledger; Idearium stopped, the import is held and said"
  MG21_the_add_screen:
    status: OPEN
    depends_on: [MG20_add_deploy_connect, MG18_the_supervisor_screen]
    files: [cos/ui/add, cos/ui/shell, cos/manager/contract.json]
    spec: cos/spec/cos-manager.spec
    blocks: [MOD-MG-UI-ADD]
    does: "the Add page and the window-wide drop: what was found, what will happen, Add, each step shown; Export on every card and compartment"
    proof: "driven in Clear Glass: a zip with a .spec dropped, shown, added and running, then exported from its card"
  MG22_template_and_archetype_builder:
    status: OPEN
    depends_on: [MG5_browsers_and_editors, MG8_the_factory, MG18_the_supervisor_screen]
    files: [cos/manager/builder.js, cos/ui/builder, cos/manager/contract.json, tests/modules/test-cos-builder.test.js]
    spec: cos/spec/cos-manager.spec
    blocks: [MOD-MG-BUILDER, MOD-MG-UI-BUILDER]
    does: "build a template or archetype from parts, declare its runtime, allocation, networks, volumes, settings and UI, validate, try it in a scratch compartment, save; backend, route, row, screen"
    proof: "a web-server template built from parts, tried, saved and deployed; driven in Clear Glass"
    expanded_2026_11_06: >-
      James, 2026-11-06: "like add like a framework builder ... templates, architetypes, schemas, like cos needs that already from the ui
      roadmap." The builder builds frameworks too: a framework is an archetype with its templates and schemas (the nexus-system skeleton is one),
      made from parts, validated, tried in a scratch compartment and saved; the universal compiler's targets are templates made here
      (docs/2026-11-01-build-from-cos-phasemap.spec BC6).
  MG23_allocation_and_balance:
    status: "SUPERSEDED 2026-11-01 by CP6_resources in docs/2026-11-01-the-compartment-phasemap.spec (his "just dont have redundancy. like each compartment should be all of it."); the text below is kept"
    status_before: OPEN
    depends_on: [MG4_resources_per_compartment, CS7_spawn_despawn_and_balance, CS11_raid_in_the_exe, MG15_the_supervisor_in_cos]
    files: [cos/manager/balancer.js, cos/manager/contract.json, tests/modules/test-cos-balancer.test.js]
    spec: cos/spec/cos-manager.spec
    blocks: [MOD-MG-BALANCER]
    does: "the host as a pool, each compartment allocated and throttled from it; RAID decides balance from .benchmark nodes and usage, COS acts and names the decision; pins"
    proof: "two fixture compartments under load: RAID moves load to the idle one; an over-commit refused with the numbers"
  MG24_network_manager:
    status: "SUPERSEDED 2026-11-01 by CP6_resources in docs/2026-11-01-the-compartment-phasemap.spec (his "just dont have redundancy. like each compartment should be all of it."); the text below is kept"
    status_before: OPEN
    depends_on: [MG15_the_supervisor_in_cos, SV2_into_a_compartment]
    files: [cos/manager/network.js, cos/compartment/qemu-runtime.js, cos/manager/contract.json, tests/modules/test-cos-network.test.js]
    spec: cos/spec/cos-manager.spec
    blocks: [MOD-MG-NETWORK]
    does: "virtual networks (isolated, nat, bridged), join, names and rules through his dns and firewall engines, bridges to the host through proxy, tunnel or tap, to run a server or service"
    proof: "a web-server compartment on an isolated network, bridged to the host on one port, answers from the host and from no other compartment"
  MG25_storage_manager:
    status: "SUPERSEDED 2026-11-01 by CP6_resources in docs/2026-11-01-the-compartment-phasemap.spec (his "just dont have redundancy. like each compartment should be all of it."); the text below is kept"
    status_before: OPEN
    depends_on: [MG15_the_supervisor_in_cos, MG3_the_state_manager, SV2_into_a_compartment]
    files: [cos/manager/storage.js, cos/manager/contract.json, tests/modules/test-cos-storage.test.js]
    spec: cos/spec/cos-manager.spec
    blocks: [MOD-MG-STORAGE]
    does: "storage locations (folder, drive, his object-storage engine), volumes with quotas, mounted into compartments, use read back, taken with versions"
    proof: "a volume made, mounted into a fixture compartment, written, its use read back, taken with a version"
  MG26_branch_benchmark_merge:
    status: "SUPERSEDED 2026-11-01 by CP5_states_rewind_versions in docs/2026-11-01-the-compartment-phasemap.spec (his "just dont have redundancy. like each compartment should be all of it."); the text below is kept"
    status_before: OPEN
    depends_on: [MG3_the_state_manager, SN0_one_branch, SN2_run_in_parallel, SN3_measured_by_rfr2]
    files: [cos/manager/merge.js, cos/manager/state.js, cos/manager/contract.json, tests/modules/test-cos-merge.test.js]
    spec: cos/spec/cos-manager.spec
    blocks: [MOD-MG-MERGE]
    does: "a branch runs beside its base under the same load, is benchmarked and friction tested, and merges back only on a MergeReport that says merge (or his ask), through lib/safe-apply.js mergeBack"
    proof: "a slower branch refused with its numbers; a faster one with equal friction merged, the target versioned first"
  MG27_state_and_resource_screens:
    status: "SUPERSEDED 2026-11-01 by CP2_the_window in docs/2026-11-01-the-compartment-phasemap.spec (his "just dont have redundancy. like each compartment should be all of it."); the text below is kept"
    status_before: OPEN
    depends_on: [MG23_allocation_and_balance, MG24_network_manager, MG25_storage_manager, MG26_branch_benchmark_merge, MG18_the_supervisor_screen]
    files: [cos/ui/timeline, cos/ui/resources, cos/manager/contract.json]
    spec: cos/spec/cos-manager.spec
    blocks: [MOD-MG-UI-TIMELINE, MOD-MG-UI-RESOURCES]
    does: "the snapshot browser (per compartment and whole-system timelines, lanes, compare, merge report) and the resources screen (pool, allocations, balancer log, network map, storage), each section its own component on the registry bus"
    proof: "driven in Clear Glass: a system state taken, a branch benchmarked, refused, changed and merged, the system restored; a memory cut read back, a network bridged, a volume mounted"
  MG28_cos_dependencies:
    status: OPEN
    depends_on: [MG_D9_cos_dependencies]
    files: [cos/dependencies, cos/dependencies/VENDOR.lock.json, cos/dependencies/check.js, tests/modules/test-cos-dependencies.test.js, tests/modules/run-all.js]
    spec: cos/spec/cos-manager.spec
    blocks: [MOD-MG-DEPS]
    does: "copy the five sets with their lock; check.js; a test that runs the check and proves a one-byte edit fails it"
    proof: "the check passes on the copy; an edited byte fails it naming the file"
  MG29_the_cockpit:
    status: BUILT 0.60.337
    depends_on: [MG18_the_supervisor_screen]
    files: [cos/ui/cockpit, idearium/cli/route-commands.js, cos/manager/contract.json]
    spec: cos/spec/cos-manager.spec
    blocks: [MOD-MG-CONTAINER-ROWS, MOD-MG-UI-COCKPIT]
    does: "the command rows first (cos ledger, contract, files, tables, test), then each system's cockpit: Overview, API, Data, Files, Events, Tests, Snapshot (said as not built)"
    proof: "driven in Clear Glass against a running door: tabs read, a restart confirmed and seen on the ledger"
  MG30_pages_on_the_registry_bus:
    status: OPEN
    depends_on: [MG29_the_cockpit, DB16_a_registry_for_each_system, MG_D7_pages_and_sections_on_the_registry_bus]
    files: [cos/registry-components.js, cos/ui/core]
    spec: cos/spec/cos-manager.spec
    blocks: [MOD-MG-UI-REGISTRY-BUS]
    does: "every page and section declared in COS's accepted registry; the bus checks against it"
    proof: "an undeclared event refused and shown, in Clear Glass"

  # ── ADDENDUM 2026-11-08 — MG_D5's open question answered (his): the orchestrator merges into COS ──
  # James, 2026-11-08: "And the orchastrator needs to be migrated to the cos supervisor." Asked: (a) the orchestrator merges into COS and its
  # process retires, :9000 a forwarder (the coder's recommendation, §10.3: two orchestrators are competing truth layers); or (b) only the
  # orchestration jobs move and :9000 stays a thin router. His answer: "Cos is meant to be the orchastrator." Read as (a).
  # The same message, recorded where they belong: "Eravos tools are meant to have a template or schema for building tools" (ERAVOS tools map) ·
  # "It’s running poorly on my pc." (a cost to measure: no number yet) · "Going to be running low on pro account tokens so I need nexus to
  # replace you asap. Continue to get the automation done."
  MG38_the_orchestrator_into_cos:
    expanded_2026_12_06_removed_as_a_system:
      james: '"Remove the orchastestor." (2026-12-06), after "orchastrator is retired." the same day; with: "Just get the pipeline doing all of this. Pipelines are to built inside of. Automation workflows are to build workflows. Like pipelines are the systems pipelines. Where data runs through. Automation engine is for automating workflows."'
      done: >-
        Slice a (0.60.739): the orchestrator is no longer a system. Its declaration (compartment.eg, compartment.json) archived to
        _archive/orchestrator-retired-2026-12-06/, so COS's rescan removed it; the port table every system call reads moved to COS
        (orchestrator/orchestrator.config.json → cos/nexus.config.json; lib/nexus-config.js and lib/loom-map.js, its only two readers by path).
        Proof: rescan "removed": ["orchestrator"]; Co-pilot and loom restarted on the moved table, Co-pilot's /api/prompt answered.
      not_yet: >-
        Its code stays in orchestrator/ until each piece is moved to its owner or archived: modules others require (orchestrator/lib:
        spec-drift, sigma-writer, mutation-contract, hot-loader, grammar-misfire-tracker, mcp-server, pulse; 53 files name its folder), the
        registrations with :9000 that every system still makes at boot (lib/nexus-connect.js, lib/pulse.js), lists that name it as a system
        (lib/nexus-self/systems.js, lib/cli/diagnose.js, lib/file-integrity.js, lib/cli/compartments.js). The coder's reading of his split:
        these moves are an automation workflow (the engine's script step already runs the refactor tool), not a pipeline.
    his_word_2026_12_06: '"orchastrator is retired." (2026-12-06, after the census). Found the same day: in the tree it is still declared to COS (orchestrator/compartment.json, on demand, not running: :9000 does not answer), 3,716 lines, and 71 live files still call :9000.'
    expanded_2026_12_06_the_census:
      james: >-
        "i was told orchastrator" (2026-12-06, asked what to decouple first) · before it the same day: "how many systems do we have left to
        decouple. then we can use any location for a physical boundary or clear line of seperation. like cos would be like an application
        manager aslo. like each system is contained within the compartment. sovereign. i feel like we cut a lot of decoupling work down when we
        consolidate systems. also the data folder needs to go. like each system needs to be portable and constained in its compartment." · "the
        drawbridge is meant to make stuff like this easy to move around" · 2026-12-05: "orchastrator should be removed."
      census: >-
        Step (1), read-only, 2026-12-06, from orchestrator/orchestrator.js (3,716 lines) by grep: 52 route areas (its sub== branches). By what
        each is: (a) forwards to another system, 147 calls: guardian 39, cortex 37, idearium 29, architect 21, intelligence 7, diagnostic 4,
        loom 3, copilot 3, versionium 2, emerge 1, autopilot 1 (areas cortex, guardian, idearium, architect, diagnostic, emerge, emergence,
        tension-field, failures, patterns, reuse); (b) orchestration, COS's by MG_D5: bus, broadcast, channels, clients, register, registry,
        heartbeat, peer, remote, push, request, exec, ledger, status, manifest, perf, trust, handshake, challenge, pubkey, revoke, autopilot;
        (c) maps and pages: api-map (a hand-written list of other systems' routes), intent-map, cli, ui, cos-ui, show, list; (d) its own odds:
        search, recall, nodes, meta, compile, engines, tools, version, update, baselines, warp. Callers of :9000 in live code (data/ copies,
        retired files and tests left out): 71 files: lib 39, inference 8, guardian 7 (its userscripts), clear-glass 5, cos 5, cortex 2,
        intelligence 2, diagnostic 1, raid 1, scripts 1. The same day's drawbridge ratchet (tests/modules/test-system-boundary.test.js SB-06):
        161 crossings beyond its 2026-10-17 baseline, most from moves (copilot and ollama into inference, idearium into raid), which renamed
        crossings rather than closing them; the root data/ holds 39 entries of systems' data. Next by the map: (3) the forwards retired one
        owner at a time (callers go to the owner's route), smallest first (§3.5); (2) orchestration into COS's manager; (4) data home.
    status: OPEN
    depends_on: [MG_D5_cos_is_the_orchestrator, AE6_the_engine_moves_into_cos]
    files: [orchestrator/orchestrator.js, orchestrator/orchestrator.config.json, orchestrator/compartment.json, cos/manager/server.js,
            cos/manager/contract.json, cos/manager/supervisor.js, docs/atlases/orchestrator-atlas.md]
    requires: [node]
    prerequisites: ["the census first: every route of orchestrator.js sorted by kind, each caller of :9000 listed (grep), so none breaks"]
    does: >-
      His "Cos is meant to be the orchastrator": the orchestrator's process retires into COS, in slices, :9000 forwarding behind each one so no
      caller breaks (AE6 slice a is the pattern). (1) The census: every route of orchestrator.js (3,688 lines; about 200 branches) sorted by
      what it is: orchestration (the bus and its SSE, request dispatch, the event ledger, autopilot's remains), a page of the UI shell, a
      forward to another system, or another system's own data served from here (ideas, memory, gaps, CFR, SNR, snapshots). (2) Orchestration
      moves into COS's manager. (3) Forwards are retired: callers go to the owner's route. (4) Another system's data goes home to its owner
      (§5.15, one owner per kind of data). (5) :9000 becomes a forwarder to COS, then its compartment is archived with a pointer (§0.3).
    proof: "per slice: the moved routes answer from COS and through :9000's forwarder; the boundary census shows no new crossing; the orchestrator's
      tests pass against their new owners; at the end the supervisor runs no orchestrator process and every :9000 caller still gets its answer"

build_order: "MG0b → MG1 → MG2 → MG3 → MG4 → MG5 → MG6 → MG7 → MG8 → MG9. Backend → route → command → UI in each, and MG9 (the UI) last, as he said. Sovereignty of Nexus's own systems (SV1–SV7) goes on alongside; COS opening a Nexus system waits on it (CS_D7)."

# ── ADDENDUM 2026-10-29 — categories, and cos.exe as the full compartment manager (his) ─────────────────────────────────────────────
# James, 2026-10-29: "catagories using either the architypes or the templates, with a full manager and editor, with the schemas, then
# catagories which can be managed, including systems which would then list each system compartment. / also really need cos.exe to be a fully
# compartment manager with controls for the rewind engine, diagnostic tools, versions, data browser and tools. cli access. index.html/ui for
# the thumbnail. / look at all of the cos phases, and add all of this to them."
# Grounded 2026-10-29 against all 12 COS maps (testenv, machines, app, console, spine, manager, services, guardian-into-cos, loom-into-cos,
# the copilot expansion, cos.spec, cos-debug-report.spec). What exists and is built on, not redone:
#   - MG5 (browsers and editors for archetypes, schemas, blueprints, templates)
#   - MG6 (settings by template and type)
#   - MG9 (the console UI)
#   - COSA6 (the exe, BUILT 0.60.89) and COSA12 (the VMware window, BUILT 0.60.90)
#   - CS4 (every system a compartment) and CS8 (the COS screen: systems, versions, links)
#   - VM1 (pause, resume, checkpoint, rewind on QEMU; cos/workspace/vm-control.js, built 0.39.371)
#   - CON1–CON5 (the one-door console, grammar, the pane)
#   - lib/cos-debug-report.js
#   - cos/archetype and cos/blueprint with their schemas; loom/templates
# Nothing existed for: categories, a "systems" category, one manager window with rewind, diagnostics, versions, data and tools per
# compartment, the exe as a CLI, or live thumbnails.
#
# readings_to_confirm (the coder's):
#   - "catagories using either the architypes or the templates … with the schemas": a category is a named group defined by one archetype
#     or one template, and it carries that one's schema. Compartments made from it are its members. Categories are made, edited, renamed
#     and removed in a manager, and edited against the schema.
#   - "including systems which would then list each system compartment": a built-in category, "systems", whose members are Nexus's own
#     systems, each as its compartment (CS4).
#   - "controls for the rewind engine": a compartment's rewind is its checkpoints and versions (VM1 on QEMU, CS1). For a browser compartment
#     it is also Clear Glass's session rewind (clear-glass/src/rewind/engine.js). To confirm which he meant.
#   - "index.html/ui for the thumbnail": each compartment's own UI (its index.html, the route its registry declares) shown as a live
#     thumbnail in the manager, the way VMware shows each VM's screen. To confirm.
#
# The decisions MG_D2 and MG_D3 and the phases MG10–MG14 are in this map's decisions: and phases: blocks above (real YAML, so
# lib/phase-dag.js checks them).
# build_order addendum: MG10 → MG11 → MG12 → MG13 → MG14, after MG3–MG9. Backend → route → command → UI in each (his order of delivery).

# ── ADDENDUM 2026-10-30 — COS is the new orchestrator/autopilot; the full spec (MG0b) and the UI specced (his) ───────────────────────
# James, 2026-10-30: "look at all of the phases for each cos and soveriegn phases. then lets spec the ui for the cos to manage the system.
# This will be the new orchastrator/autopilot."
# Read first, 13 maps: cos-app (COSA0c–COSA7 built; COSA5, COSA8 open), cos-console (CON1–8 open), cos-spine (CS1–11 open, nothing built),
# this map (MG0b–MG14 open, nothing built), cos-services (SV0 done, SV1–4 open), guardian-into-cos (GD0–1 done, GD2–8 open), loom-into-cos
# (LM0–4 done, LM5 open), sovereign-systems (SV0 done, SV1 partly, SV1_D1 his, SV2–8 and CS12–21 open), and the older track-b, versionium,
# observability, node-architecture and testenv maps (closed or retracted).
# Found: autopilot (lib/nexus/autopilot.js) is a second supervisor beside COS. cos/app/runtime.js says so in its header ("COS does not
# become a second supervisor: it starts the project's OWN supervisor"), and COS's own process-runner, watchdog and proc-stats go unused for it.
# Done in this addendum:
#   - cos/spec/cos-manager.spec written (MG0b): 8 schemas, 8 interfaces, 26 modules, every MG phase tied to it by spec:/blocks:.
#   - Decision MG_D4_cos_is_the_autopilot, the coder's reading, TO CONFIRM.
#   - New phases: MG15 (the supervisor in COS), MG16 (autopilot's :7799 door kept), MG17 (autopilot hands over), MG18 (the first screen:
#     core, shell, Overview, Ledger, Proposals).
# build_order addendum: MG0b → MG15 → MG16 → MG18 → MG17, then MG1–MG14 as before. The supervisor screen comes before the rest of the UI
# because it replaces something running today. The handover comes after the screen, so his stack never runs without a way to see it.

# ── ADDENDUM 2026-10-30 (b) — COS is the orchestrator (his); the system travels as one .spec; add, deploy, connect, import, export ───
# James, 2026-10-30: "no cos renamed to emerge. integrating its meant to be for new systems. like a tracker. / cos is the orchastrator, manages
# the overview, look at tablet except it uses the compartments as a way to manage the compartments for each system and run them isolated. /
# i want a full manager for adding, deploying or connecting/importing a system into cos. can also drag and drop zips. any zip with a .spec
# imports the entire project repo. the .spec is the entire compressed system, the spec is the metadata. i want each system to export as a
# compressed .spec file, in cos and indearium. the spec is the history of each project, versions, conversations, all of it, logged, tracked,
# expanded, compared, etc. / also idearium and emerge and warp integrate into one?"
# Recorded: MG_D5 (COS is the orchestrator; MG_D4's role reading confirmed), MG_D6 (the spec is the system). New: SpecBundle, MG19 (Idearium
# packs), MG20 (COS's intake), MG21 (the Add screen). The Overview page is the tablet on compartments (MOD-MG-UI-OVERVIEW).
# Stands on: POST /api/repos/import (repo.import-archive), idearium/repo/living-spec.js, COSA1's release-zip drop, MG8's factory, CS9.
# His three-way question was asked and decided on 2026-10-24 (docs/2026-10-24-emerge-warp-system-phasemap.spec EW_D0/EW_D1, his "okay warp
# and emerge."): emerge and warp one system, the spec compiler and IDE in Idearium (EW1-EW3 done, EW4-EW5 open). Asked again; the coder's
# answer is in the reply, his call stands until he changes it.
# build_order addendum: ... MG18 → MG19 → MG20 → MG21.

# ── ADDENDUM 2026-10-30 (c) — builder, resources, network, storage, the state manager's timeline and merge; sections on the bus (his) ──
# James, 2026-10-30: "full template, architype builder. a resource manager for each compartment in cos. so each system can be throttled,
# allowcated, balaced using raid as a load balancer, network manager, storage management. like adding storage locations, adding virtual
# networks and bridging it for running a server or service on. / full enterprise grade system state manager and snapshot browser with the
# timeline, ability to branch, benchmark and merge after friction testing. / each page is isolated from each other, completely decomposed and
# bundled with each section in relation to its component, css, and js file. these needs to be isolated from each other, using the component
# registry as the event bus."
# Stands on, read 2026-10-30: his network engines in COS (cos/services/anonymous/engines: proxy, tunnel, firewall, dns, storage, webserver,
# tls; SV0), qemu-runtime's -netdev (user with hostfwd, or none), lib/safe-apply.js (mirror → branch → check → mergeBack, RAID-gated),
# lib/raid-port.js decide, SN0–SN4 (one branch, open a snapshot, run in parallel, measured by RFR2), CS7 (spawn, despawn, balance), CS11
# (RAID in the exe, with load), MG4 (caps), MG5 (editors), MG8 (factory), the architecture spec's FrictionScore and RULE A/B.
# Recorded: MG_D7 (his). New in cos-manager.spec: ResourceAllocation, VirtualNetwork, StorageVolume, SystemState, MergeReport; IF-RAID-PORT,
# IF-SAFE-APPLY, IF-NET-ENGINES, IF-QEMU-RUNTIME, IF-ARCHETYPE-SCHEMA; MOD-MG-BUILDER (+UI), BALANCER, NETWORK, STORAGE, MERGE, UI-TIMELINE,
# UI-RESOURCES; state manager gains whole-system states. Phases MG22–MG27. MG18 now waits on DB16 (COS's registry accepted): the bus is it.
# Said: a tap bridge needs host admin rights; without them COS bridges through his proxy or tunnel engines.

# ── ADDENDUM 2026-10-30 (d) — the direction: COS becomes Nexus, an OS in time, emerge replaces the implementation (his) ──────────────
# James, 2026-10-30: "cos becomes nexus. / i want to eventually make this into a os. / emerge will be replacing nexus."
# Recorded as MG_D8 with three readings TO CONFIRM. Nothing renamed or built. Open question for him: after (a) and (c), "Nexus" names the
# product (COS) and emerge names the language its systems are written in; the coder reads it that way.

# ── ADDENDUM 2026-10-30 (e) — cos/dependencies; the cockpit on today's door; spec and map first (his) ─────────────────────────────────
# James, 2026-10-30: "no not every keystroke, only when you need it. or maybe make it a setting, using the contiious event stream. / copy every
# file you need to a cos/dependancies folder. then lets build cos, tabs, beautiful, what about using forking idearium specifically for cos for
# now, llook at the tablet spec. ..." Then, as the coder began copying: "SPEC AND MAP FIRST. DAG" · "THE AXIOMS IN DOCS THE 3.1 AS LAW".
# The coder had started the copy before the spec (a folder made, nothing copied, removed); this addendum and the spec modules are that work
# done first, as he ordered.
# Recorded: MG_D9 (his: cos/dependencies, locked), MG_D10 (by the axioms: COS's own cockpit server, one endpoint, no CORS "*"), MG_D11 (his:
# Idearium's look forked, reading to confirm), MG_D12 (by the axioms: pages in frames, a declared bus, sections as folders). New phases MG28,
# MG29, MG30. MG18 changed: it was [MG16_the_autopilot_door, MG_D1, MG_D7, DB16]; it is now [MG0b, MG_D1, MG_D10, MG_D11, MG_D12], because
# autopilot's door already serves the routes the screens need in the same shape (MG-003), and the registry bus moves to MG30 (which waits
# on DB16). The earlier line is kept here (§0.3).
# The assistant (F_D3): his answer recorded in docs/2026-10-30-foundation-up-phasemap.spec.

# ── ADDENDUM 2026-10-31 — MG_D13: the supervisor first, CS4a as its policy ───────────────────────────────────────────────────────────
# James, 2026-10-31: "lets do the orchastration. that needs to be done completely." MG15 depended on CS4a (COS boots alone: the core set
# first, every other system on demand), and CS4a's files are autopilot's (lib/nexus/autopilot.js), the code MG15–MG17 replace. Building
# CS4a into autopilot and then moving it would do the work twice.
decisions_d13:
  MG_D13_the_supervisor_before_the_core_boot:
    chosen: >-
      MG15 builds the supervisor with CS4a's behaviour as a policy (bootSet: 'all' by default, today's autopilot behaviour, so the move
      changes nothing; 'core' = CS4a: the core set at boot, every other system on demand). CS4a becomes setting that policy, after the
      handover (MG17). MG15 no longer waits on CS4a.
    by: "decided by his axioms: §8.6 (build once, on what exists), §3.3 (map before build: the order follows the files), MG-004 (defaults equal autopilot's constants)"

# ── ADDENDUM 2026-10-31 — MG15 built (0.60.328) ──────────────────────────────────────────────────────────────────────────────────────
# James, 2026-10-31: "do it 72% be effecient, and save as much tokens as possible". cos/manager/supervisor.js (autopilot's rules, read from
# the declarations MG15a wrote; every act ledgered first; bootSet 'core' = CS4a) and cos/manager/server.js (:7799, /api/cos/*, 127.0.0.1,
# exits while autopilot holds the port — MG-001). Idearium route /api/cos/* and rows cos ps|<act>|boot|ledger ('cos' added to the ports
# table, the same :7799). Found by the test: a system started outside boot stayed 'starting' (health read once at spawn) — now watched like a
# boot phase, 'degraded' and said if it never answers. lib/system-shape.js needed no change (MG15a's generator writes the declarations).

# ── ADDENDUM 2026-10-31 — MG16 built (0.60.329); MG_D14 ─────────────────────────────────────────────────────────────────────────────
# James, 2026-10-31: "go". cos/manager/autopilot-door.js answers every route autopilot serves, in its shapes: supervision routes from COS's
# supervisor (/status, /spawn, /control, /touch), the data routes by autopilot's own handlers extracted by script (lines 936-957,
# 1127-1426, 1487-1609; two lib requires re-pointed). /tables and /files carry X-Nexus-Legacy naming their replacement; each call is
# counted with its caller (GET /api/cos/legacy-callers). cos/manager/contract.json is not written here: the manager's contract is
# MOD-MG-CONTRACT's; until then the legacy mark rides on each reply.
decisions_d14:
  MG_D14_the_door_handlers_twice_until_the_handover:
    chosen: >-
      Until MG17, autopilot's data handlers exist in two places: in lib/nexus/autopilot.js (which still serves :7799) and, extracted, in
      cos/manager/autopilot-door.js. Moving them now would make lib require cos/ (a new crossing); MG17 archives autopilot's body and ends
      the second copy. The extraction is by script from the same lines, so the two are identical on the day they are made.
    by: "decided by his axioms: §5.15 (no new crossing; designed out first), §0.3 (MG17 archives, never deletes), §10.3 (the two-copy window said, with its end named)"

# ── ADDENDUM 2026-10-31 — MG17 mapped again before its code; MG_D15 ─────────────────────────────────────────────────────────────────
# James, 2026-10-31: "Starting the mg-17". Read first: MG17's .phase and .graph, MOD-MG-AUTOPILOT-HANDOVER, autopilot's 2022 lines, COS's
# runtime.js, the supervisor and its door, and the 28 tests that require or read lib/nexus/autopilot.js.
# Found while mapping:
#   - autopilot does more than supervise, and the spec named none of it: the fan-in, the ledger wire, error.log and the intelligence
#     substrate wired in its process; the post-boot vitals check; automatic updates; the loom registry refresh; an instance snapshot every
#     minute (autopilot.instance_snapshot, read by lib/pressure-window.js); a kernel_circuit_open gap when a circuit opens (read by the
#     fault taxonomy); a diagnostic run when a boot phase stalls. Handing over the supervision alone would have dropped all of them.
#   - MG17 depended on CS12 (the mover). MG17 moves no file: lib/nexus/autopilot.js keeps its path, and the old body is copied beside it.
#   - The 2026-10-30 build order put MG18 before MG17 "so his stack never runs without a way to see it". MG16 already keeps every screen
#     that reads :7799 (the tablet, Idearium's control panel, the COS app) answering in the same shape, which is what that order protected.
# The phase entry above was: depends_on [MG16_the_autopilot_door, CS12_the_mover_is_proven]; files [lib/nexus/autopilot.js, cos/app/runtime.js,
# package.json, lib/nexus-self/systems.js]. It is changed in place to the line below and the earlier one is kept here (§0.3).
# MG_D15 is in the decisions: block and MG17 changed in the phases: block (where lib/phase-dag.js reads them).

# ── ADDENDUM 2026-10-31 — MG17 built (0.60.330) ──────────────────────────────────────────────────────────────────────────────────────
# James, 2026-10-31: "Starting the mg-17". Built as MG_D15 says. Found by the run, said: lib/system-registry.js read ALL_KERNELS from
# autopilot.js's source (nine consumers, test-compartment-declarations went red) — pointed at the archive, so the boot list is frozen at the
# handover until MG17b; lib/cli/diagnose.js required autopilot's ALL_KERNELS (now system-registry's kernels()); lib/cli/find-orphans.js reads
# the archive and the launcher. Not this phase's, and said: the boundary ratchet was already red at 0.60.329 with MG16's two door edges
# (cos/manager/autopilot-door.js → cortex/memory/jaa-db.js, → intelligence/cfr/field.js), the legacy /tables and /files reads; MG17 adds none.
# The UI for it is MG18 (the supervisor screen); until then the door keeps every screen that reads :7799.

# ── ADDENDUM 2026-10-31 — MG17b built (0.60.331) ─────────────────────────────────────────────────────────────────────────────────────
# James, 2026-10-31: "next." (after MG17). lib/system-registry.js kernels() reads each system's compartment.json (runtime.process,
# runtime.processes) through lib/cli/compartments.js declarations(), in autopilot's kernel shape; with no declarations it falls back to the
# archive, said. frozenKernels() is the archive's list. lib/cli/compartments.js build() keeps a declared process as written and generates
# one only for a system with none. Measured: kernels() equals the archive's list field for field, 13 of 13, so the move changed nothing.
# Decided by his axioms: §5.15 rule 2 (each system declares its own runtime), §10.3 (one list: what COS boots is what the registry says),
# §0.3 (the archive kept as the fallback and the proof).

# ── ADDENDUM 2026-10-31 — the COS UI, mapped before its code (MG_D16) ───────────────────────────────────────────────────────────────
# James, 2026-10-31: "okay. lets build cos ui. floating, above the event bus. all of the phases, build it. do not make this ugly, cluttered,
# cheap, or lazy". Asked before it: (a) as mapped, (b) on the ERAVOS canvas, (c) as mapped but data-first so Looking Glass can host it
# later (the coder's recommendation). His "okay" is read as (c): the pages declare what they show and do in the contract.
# MG18's files grew from [cos/ui/serve.js, cos/ui/core, cos/ui/shell, cos/ui/overview, cos/ui/ledger, cos/ui/proposals,
# cos/manager/contract.json, tests/modules/test-cos-ui-theme.test.js] to the line above (§0.3): the backends its pages read (events,
# proposals, logs, usage, the contract route) had no phase. MG29 (the cockpit) and Automation's policy form (from MG9) are built in the same
# release; MG9's other tabs, MG11, MG21, MG22, MG27 and MG30 stay open and are listed on the Planned page.

# ── ADDENDUM 2026-10-31 — his vision for the COS UI, said while MG18 was being built (MG_D17, to be mapped into phases) ──────────────
# James, 2026-10-31, mid-build: "why not make each isolated html page also a compartment? this will be a full meta control panel, reploymet,
# cli interface for the round table, be able to address specific agents, oarchastration pipeline workflow and cli interface. like this needs to
# be fully, built, deploy agents to systems, have them do tasks, jobs, map them to each system like a drone. / completely dynamic canvas?
# eravos? completely fluid and dynamic and changes with use, like emergence"
# Recorded here first (lose nothing); the coder's reading, TO CONFIRM, and the phases follow in the next addendum, after MG18's base ships:
#   - each page a compartment (its own process boundary and registry entry, not only its own frame);
#   - a meta control panel: deployment, the round table's CLI, addressing one agent, orchestration pipelines and workflows with their CLI;
#   - agents deployed to systems as drones: tasks and jobs mapped to each system;
#   - the canvas fully dynamic (ERAVOS's, already a COS archetype since 0.60.104), changing with use, like emergence.
# Stands on, to read before mapping (reuse before build): the agents' control panel AC1–AC7 (0.60.334–0.60.335), orchestrator automation
# AE3–AE4 (0.60.317, 0.60.333), Guardian's jobs, the ERAVOS canvas archetypes (cos/archetype/eravos-*), Emergence (his 2026-10-30 upload).

# ── ADDENDUM 2026-10-31 — MG18 and MG29 built (0.60.337) ─────────────────────────────────────────────────────────────────────────────
# As MG_D16 says. Found while building, said: the cockpit server served the shell at "/", so its relative links resolved from "/" and its
# stylesheet did not load; "/" now redirects to "/shell/". The glass was too opaque for the bus to be seen through it (his "floating, above the
# event bus"); it is lighter, and the lanes and pulses brighter. Clear Glass drove every page against real processes under COS's manager, with
# no page error. Not built here, and listed on the Planned page: MG9's other tabs, MG11, MG21, MG22, MG27, MG30. His mid-build vision
# (MG_D17) is mapped next.

# ── ADDENDUM 2026-10-31 — his answer on the UI: no side bar, every compartment, deploy/add/build, open (MG_D18) ─────────────────────
# James, 2026-10-31, after seeing 0.60.337's screenshots: "okay but no side bar, and its for all compartments. deplaying, adding, building,
# not static, open it up"
# Read as (the coder's, to confirm where marked): the rail goes; the screen is an open canvas over the bus where every compartment COS holds
# (Nexus's systems, VMs, projects, canvases — not only supervised processes) floats as a tile; adding, deploying and building a compartment
# happen on that canvas; pages open as floating windows over it instead of a fixed frame. Mapped before code in the decisions block (MG_D18).
# His answer to the coder's question ("each page a compartment": its own process, or its own registry entry and data?), 2026-10-31:
# "im saying each dsection should be its own html. like settings.html index.html like each page". So: every page and every section is its
# own .html file, openable at its own address as well as inside the canvas (MG_D1's "separate .html, .css and .js files", now addressable).

# ── ADDENDUM 2026-11-01 — MG32: COS's autopilot door reaches into Cortex and Intelligence (a fix, phased first) ─────────────────────────
# Found by three tests on 2026-11-01 (test-versionium-owns-releases VO-03, test-registry-draft RD-01, the drawbridge census FD-09/FM-07):
# cos/manager/autopilot-door.js, moved into COS by MG17, requires cortex/memory/jaa-db.js (the event-graph read and the on-demand event log)
# and intelligence/cfr/field.js (computeRegime), and reads data/guardian/ledger/cfr/cfr_state.json. That is COS reaching into three systems'
# files (§5.9, §5.15): with Cortex down, COS's graph route breaks.
phases_addendum_2026_11_01:
  MG32_autopilot_door_through_doors:
    status: "BUILT 0.60.393 — test-cos-autopilot-door AD-05; the census adds nothing (402 → 400 edges, 0 past the baseline); CT-07 and FM-07 green"
    depends_on: [MG17_autopilot_hands_over]
    spec: cos/spec/cos-manager.spec
    blocks: [MOD-MG-AUTOPILOT-DOOR]
    files: [cos/manager/autopilot-door.js]
    interface: [route]
    does: "the graph read and the event log go through Cortex's routes (its event log and bus subscriptions), the CFR regime through Intelligence's route; with either down, the route says which and answers what it has"
    proof: "VO-03, RD-01, FD-09 and FM-07 green; the census adds nothing past its baseline; with Cortex stopped, the graph route answers with cortex: down"

# ── ADDENDUM 2026-11-01 (0.60.347) — MG33: COS's UI had no way in ───────────────────────────────────────────────────────────────────────
# James, 2026-11-01: "where is cos ui?" Found: nothing started the cockpit (cos/ui/serve.js, :7797) or linked to it; `npm run start:all` started
# only the manager (:7799). A screen reachable only by a typed command (his 2026-10-29 rule: a way in for a person).
phases_addendum_2026_11_01_mg33:
  MG33_cos_ui_has_a_way_in:
    status: "DONE 0.60.347"
    depends_on: [MG17_autopilot_hands_over]
    spec: cos/spec/cos-manager.spec
    blocks: [MOD-MG-UI-SERVE]
    files: [cos/manager/server.js, lib/ui/tv-shell/index.html, tests/modules/test-cos-ui-starts.test.js]
    interface: [html]
    does: "the manager starts its cockpit beside itself (COS_UI_PORT, default 7797; --no-ui to leave it off; a held port said, the manager runs on); the TV gains a COS channel framing it"
    proof: "test-cos-ui-starts: the manager started as start:all starts it serves the cockpit and its contract; with the port held, the manager still answers and says why"

  MG34_the_cos_channel_always_has_a_way_in:
    status: "DONE 0.60.352"
    depends_on: [MG33_cos_ui_has_a_way_in]
    spec: cos/spec/cos-manager.spec
    blocks: [MOD-MG-COS-CHANNEL]
    files: [lib/ui/tv-shell/channels/cos/cos.html, lib/ui/tv-shell/channels/cos/cos.js, lib/ui/tv-shell/index.html, orchestrator/orchestrator.js, tests/modules/test-cos-channel.test.js]
    interface: [html]
    does: "James, 2026-11-01: \"not tension, thats noise. cos ui needs a channel.\" (TENSION, 0.60.351, hidden from the rail, kept.) The COS channel framed :7797 blind: when the cockpit was not running (Nexus started without start:all, or before 0.60.347) the frame was a browser error. The channel is now a page that asks the orchestrator whether the cockpit and the manager answer; it shows the cockpit when it does, and when it does not says which is down and why, with Start COS: the orchestrator starts COS's manager (which starts its cockpit, boots nothing), or only the cockpit when the manager is up, and refuses beside an old autopilot on :7799, said"
    proof: "test-cos-channel: status read from stand-ins; the page shows the cockpit when up, the reason and the button when down; start refused beside an old autopilot"

  MG35_the_exe_starts_nexus:
    status: "DONE 0.60.364 (COS 0.2.0) — test-cos-app-link 4/4, test-cos-app-ui 22/22 (UI-06b). Windows: the folder picker, the tray notification and where node is found are unverified until it runs on his machine; the exe is built by the cos-app workflow on a Windows runner"
    depends_on: [MG34_the_cos_channel_always_has_a_way_in, COSA14_versionium_record, OC_D4_the_cos_app_is_the_application]
    spec: cos/spec/cos-manager.spec
    blocks: [MOD-COSA-LINK, MOD-COSA-LINKED-RUN, MOD-COSA-START-ON-LAUNCH]
    files: [cos/app/store.js, cos/app/runtime.js, cos/app/controller.js, cos/app/settings.js, cos/app/cli.js, cos/app/desktop/main.js, cos/app/desktop/preload.js, cos/app/desktop/ui, cos/app/version.js, tests/modules/test-cos-app-link.test.js]
    does: >-
      James, 2026-11-01: "need the exe for cos. its how were going to start nexus from now on". His Nexus is the git folder he updates in place,
      so the exe links it (Link a Nexus folder…) and starts it with the system node (never Electron-as-node, which would break Clear Glass),
      on launch when he sets it. COS 0.2.0: the workflow publishes cos-v0.2.0 (portable exe and installer) when this reaches main.
    proof: "test-cos-app-link: a fixture folder linked, started with the system node and no ELECTRON_RUN_AS_NODE, up on /status, stopped; start on launch on and off"

  MG35b_cos_attaches_to_the_running_nexus:
    expanded_2026_11_17_b: >-
      James, 2026-11-17: "the ui keeps crashing and kicking me out of the pipeline tab. i want that to stop, also keeps refreshing the overview of the systems." · "cos ui needs to stop refreshing and kicking me off the page when it reloads. pissing me off." Built 0.60.557 (COS 0.10.3): the window leaves the cockpit only after ~10 s of misses and returns to the
      page he was on. Asked the same message, not yet built: CPU of a service-run Nexus in the header; an open button per system (its ui/, its
      compartment settings); the UI floating above the systems through each one's drawbridge (its interaction contract).
    expanded_2026_11_17: >-
      James, 2026-11-17: "it needs to just do that not have a button. or not make another copy period. like it should be a projection ontop of the service" (COS said the ports were in use by another program). Nexus ran as the Windows
      service, so COS had no run record and started a copy. Built 0.60.556 (COS 0.10.2): start() asks the status port who holds it (whoRuns,
      /api/cos/health service cos-manager) and attaches. RT-10; test-cos-app-runtime 10/10.
    status: "BUILT 0.60.418 (COS 0.7.1) — test-cos-app-link 5/5 (CL-02 attaches, CL-05 silent → Restart; both fail on the old controller); on Windows unverified until his run"
    origin: >-
      Expanded from MG35 on 2026-11-06. James, 2026-11-06, with a screenshot of COS's window saying "Nexus did not start: nexus linked is
      already running (pid 7492): stop it first": "opening cos gives this error. can you make it so  only one can and will open to the same
      instance." Found: COS is already one instance (requestSingleInstanceLock; a second launch shows the first window; Task Manager's "COS (4)"
      is one app's four Electron processes). The bug is that Nexus, started detached by an earlier COS, outlives the window, and the next COS
      refuses to start it instead of using it. (His taskbar: "not a cos problem", his words; nothing here.)
    depends_on: [MG35_the_exe_starts_nexus, MG36_the_cockpit_is_the_window]
    spec: cos/spec/cos-manager.spec
    blocks: [MOD-COSA-START-ON-LAUNCH]
    files: [cos/app/controller.js, cos/app/window.js, cos/app/desktop/main.js, cos/app/desktop/starting.html, cos/app/desktop/starting-preload.js, tests/modules/test-cos-app-link.test.js]
    file_roles: "ui: starting.html, starting-preload.js"
    does: >-
      Start, when the linked Nexus already runs: answering → COS attaches to that same instance (ok, attached, its pid) and the cockpit opens;
      alive but not answering → said ("running (pid N) but not answering") with Restart Nexus (stop it, then start it), never "stop it first".
    proof: "test-cos-app-link CL-05: started once, a second start attaches to the same pid; a process alive but silent is said, Restart brings a new one that answers; the starting page shows Restart"

  MG36_the_cockpit_is_the_window:
    status: "DONE 0.60.365 (COS 0.3.0) — test-cos-app-window 6/6; on Windows unverified until his run: the UAC approval, the logon task, the tray at logon"
    depends_on: [MG35_the_exe_starts_nexus, CA_D0_the_cockpit_is_the_window]
    spec: cos/spec/cos-manager.spec
    blocks: [MOD-COSA-COCKPIT-WINDOW]
    files: [cos/app/window.js, cos/app/desktop/main.js, cos/app/desktop/starting.html, cos/app/desktop/preload.js, cos/app/version.js, tests/modules/test-cos-app-window.test.js]
    does: "James, 2026-11-02: \"no i mean cos ui as the app. like a full orchastration application. since it's like vmware. not the old one. but maybe add the old one as an manual update feature.\" The exe's window loads COS's cockpit (:7797) once it answers, a starting page until then; the old page opens as Versions & manual update (tray, and a cockpit link)"
    proof: "the window's target is the starting page, then the cockpit when it answers; Versions & manual update opens the old page"
  MG37_starts_with_windows:
    status: "DONE 0.60.365 (COS 0.3.0) — test-cos-app-window 6/6; on Windows unverified until his run: the UAC approval, the logon task, the tray at logon"
    depends_on: [MG35_the_exe_starts_nexus, CA_D1_with_windows_elevated_no_service]
    spec: cos/spec/cos-manager.spec
    blocks: [MOD-COSA-AT-LOGON]
    files: [cos/app/desktop/main.js, cos/app/settings.js, cos/app/logon.js, tests/modules/test-cos-app-window.test.js]
    does: "James, 2026-11-02: \"cos starts up with windows, minimizes to tray unless disabled. admin access and a service if applicable.\" Settings startWithWindows (on), elevated (a logon task with highest privileges; else the Run-key login item, said) and startHidden (on): started at logon it goes to the tray. No service (CA_D1)"
    proof: "the logon task's command (schtasks /Create … /SC ONLOGON /RL HIGHEST) and the login-item fallback built and removed; started with --hidden, no window shows"

# ── ADDENDUM 2026-11-05 (0.60.393) — MG32 built ─────────────────────────────────────────────────────────────────────────────────────────
# James, 2026-11-05: "next" (after the existing phases were checked and MG32 named as unblocked). COS's autopilot door read Cortex's store and
# Intelligence's field through their files: the two crossings the boundary ratchet had reported on main (cos -> cortex/memory/jaa-db.js, cos ->
# intelligence/cfr/field.js), which kept CT-07 and FM-07 red. /graph now reads through their routes: Cortex's GET /api/memory?table=&n=
# (memory.browse in its registry) for event_log, bus_subscriptions, raid_trails, guardian_artifacts and idearium_spec_chunks; Intelligence's
# GET /api/intelligence/friction for the field's regime. Cortex down: cortex: 'down' and why, trails unreadable (never empty), and the rest
# answered. A second require of jaa-db.js (_getJaaDB) that nothing called was removed, said. Proof: AD-05; CT-07 8/8 (was 7/8); FM-07,
# test-failure-modes 9/9 (was 8/9); test-flight-data 9/9; the census 0 past its baseline.


## ADDENDUM 2026-11-12 (0.60.497) — MG18: an agent can propose restarting COS itself
James, 2026-11-12: "Need to be able to propose restarts."
- A proposal kind restart-cos (target cos, a reason required), held; taken by him, COS restarts itself (opts.restartCos, as CE2b). An agent
  cannot take it. Command row cos.propose (restart cos, and restart|start|stop <system>). Proof: test-cos-propose-restart 3/3.

# ── ADDENDUM 2026-11-14 (0.60.531) — a caller wakes an on-demand system: the TV's co-pilot bar ──────────────────────────────────────────────
# James, 2026-11-14: "thats a problem also the console is supposed to hook into each system, and agent" (a screenshot of Nexus's home, its co-pilot bar reading "Co-pilot bridge error: Failed to fetch").
# Found on his PC: copilot on demand and asleep; the bar calls :3750 directly; nothing woke it. 0.60.524's fault (Emergence and Intelligence) in a
# second place (§17.7). COS's touch route had copilot answering in 2 s.
phases_addendum_2026_11_14_cbw:
  CBW1_the_tv_copilot_bar_wakes_copilot:
    status: "BUILT 0.60.531 — test-cos-ui-starts 4/4 (CS-04). On his screen, in Clear Glass: not yet seen by the coder"
    origin: 'James, 2026-11-14: "thats a problem also the console is supposed to hook into each system, and agent"'
    depends_on: []
    spec: cos/spec/cos-manager.spec
    files: [lib/ui/tv-shell/index.html, tests/modules/test-cos-ui-starts.test.js]
    requires: ["COS's manager answering on :7799 (POST /api/cos/systems/:name/touch, the supervisor's on-demand rule)"]
    does: >-
      The bar's ask to copilot, when refused, wakes copilot through COS's route (sent no-cors: the answer is not needed), waits for its health
      (25 s) and asks again. COS not answering, or copilot not starting, is said with where to look; a slow copilot's timeout stands.
      _wakeOnDemand(name, port) serves the page's other direct calls.
    by_the_axioms: "§1.2 (a raw network error is a silent failure to him), §17.7 (the second place of 0.60.524's fault), §5.15 (woken by COS's route, not by reaching into the supervisor)"
    not_built: "the page's other ten direct calls to a system's port do not wake yet; each is its owner's panel, to move onto _wakeOnDemand as it is touched"

# ── ADDENDUM 2026-11-18 — MG15 expanded: systems outlive COS's manager (mapped before code) ──
# James, 2026-11-18 (after COS restarted itself to load 0.60.575, stopped every system and cut NM1's DeepSeek build mid-run): "coupled. thats going
# to kill nexus. we are so close to nexus being able to be nexus after 7 months" · "yes the node instances should be hooked into the service, until
# emerge.exe is doned"
# Read first: restartCos (cos/manager/server.js) calls sup.shutdown, which stops every system; each system's stdout and stderr are pipes into the
# manager (supervisor.js spawn: stdio pipe), so a system left running when the manager exits dies at its next log line (EPIPE). No Windows job object
# holds them (resources.js says so), so a system process can outlive the manager once its output does not depend on it.
# MG15 slices, in order (each its own release, each proven before the next):
#   slice o: each system writes to its own log file in COS's data (cos/data/manager/logs/<name>.log, kept to 10 MB, one older file kept), not to a
#     pipe; the manager reads each file as it grows (fs.watch, no poll) for the console, the cos-boundary lines and EADDRINUSE, as it read the pipe.
#   slice a: the running table on disk (cos/data/manager/running.json: name, pid, port, startedAt); at boot a system whose pid is alive and whose
#     address answers is adopted (state up, said "adopted pid N"), not started again; an adopted system is stopped by its pid (taskkill /T).
#   slice r: COS's own restart (update, his yes, a proposal) leaves the systems running and hands the table to the next manager; stopping the
#     Windows service still stops them all. Proof: COS restarted during a build, the build goes on, the console shows the adoption.
# Until emerge.exe replaces node (his), this is how a system and COS's manager are decoupled.

# ── ADDENDUM 2026-11-18 (0.60.577) — MG15 slices o, a, r built together ──
# James, 2026-11-18: "yes the node instances should be hooked into the service, until emerge.exe is doned" · "system states saved as a node file, crash reverts them back to the most recent one." · "Next. Get this built. Please."
# Built: logs to files (read as they grow; a 500 ms local stat because Windows does not tell fs.watch reliably), the running state as a node file,
# adoption at boot, COS's restart handing over. Next (his, recorded): "What about instead of ports, we use: nexus://guardian nexus://idearium For each
# system. Then they wouldn't need ports They would be distinguishable" — each system on a named pipe (\\.\pipe\nexus-<name>), addressed only as
# nexus://<name>; COS's manager the one HTTP door for the pages (a browser cannot open a pipe). Not mapped as a phase yet.

# ── ADDENDUM 2026-11-18 (0.60.579) — MG15b: a port already held is adopted, not started again ──
# James, 2026-11-18: "get the pipeline built and upgraded. log all of the progress and notes."
# MG15b, a port already held is adopted: found running it, Idearium (4800), Guardian (7820) and Orchestrator (9000) were alive and answering but missing from running.node, so every start died on "port already in use" until the circuit opened and the pipeline could not reach Idearium. Before a spawn COS now reads who listens on the system's port (netstat); a live holder is adopted (its health decides up; one that does not answer in 30 s is stopped so a fresh one starts). test-cos-outlive 7/7 (MG15-7 new).
# Why it happened (coder's reading): those three were started before running.node existed or by a manager that did not keep them; after
# COS's restart nothing knew their pids. Adopting by port covers any such leftover, not only the ones the node file names.
# ── ADDENDUM 2026-11-18 (later) — MG15b proven live; MG15c mapped (his: "im getting sick of nexus being so unstalbe") ──
# Live at 12:31: "port 4800 already held by pid 16156: adopted" (and guardian 7820, orchestrator 9000); all 8 systems up.
# MG15c (open, mapped only): a live pid whose health does not answer at boot is waited for (retries over 60 s) before a second copy is
# started; the cause of the 16156 leftover. Stability record and numbers: docs/2026-11-18-session-log-and-stability.md.

# ── ADDENDUM 2026-11-18 (0.60.580) — MG15c built: busy is not dead ──
# James, 2026-11-18: "Rerun NM1 now" · "im getting sick of nexus being so unstalbe"
# MG15c, busy is not dead: the NM1 rerun was lost to 0.60.579 itself. COS booted at 12:43 while Idearium was mid-build (heap snapshot); its health did not answer in 30 s and the new rule stopped it as dead. Now a live pid that does not answer is adopted as degraded and its health waited for; it is never stopped for a slow answer (at boot from running.node, or by its port). test-cos-outlive 8/8 (MG15-8 new).
# The coder's fault: 0.60.579's stop-on-no-answer killed the build it meant to unblock (Cortex: cos.adopt-refused-busy, coder.killed-busy-system).

# ── ADDENDUM 2026-11-18 (0.60.582) — MG20: COS says what blocks it ──
# James, 2026-11-18: "im getting sick of nexus being so unstalbe"
# MG20, COS says what blocks it: the Windows service killed COS's manager 8 times today for not answering its health (event loop blocked 50 s, measured at 15:10), and each kill took the systems it had started (Idearium's NM1 builds at 14:38 and 14:59). The cause was not found by reading, so the manager now records it: every synchronous child process (execSync, execFileSync, spawnSync) over 2 s is a ledger line "slow-sync" with its command and time, and any event-loop stall over 5 s is a ledger line "stall". test-cos-outlive 8/8.
# Open (mapped): systems the manager starts escape its process tree, so the service's kill cannot take a build with it.

# ── ADDENDUM 2026-11-18 (0.60.583) — the memory line by baseline (CP6a), COS waits on Windows less (MG20) ──
# James, 2026-11-18: "baseline deviation or the intelligence system" · "just get the system stable. nexus needs to be able to code. work better?"
# the memory line is the machine's own, and COS waits on Windows less: (1) lib/prevention.js: after a memory crisis heavy work waited a day for a fixed 25% free; his machine normally sits near 24%, so DeepSeek was held 149 times (12:53 to 15:10). The line is now this machine's usual free memory less 2σ (Welford, kept in prevention.json), never below 20% (the monitor's warning line), never above 25%; with fewer than 30 readings the fixed 25% holds. Whether a model fits stays RAID's fit rule. (2) cos/manager/duties.js: the minute snapshot's memory read never blocks COS (async, through PowerShell; wmic is gone from Windows 11, so it had read nothing); the snapshot uses last minute's reading. (3) supervisor.js: taskkill gets a 15 s limit (it had none). test-prevention 9/9 (PV-08 new; PV-07's Windows import fixed), test-cos-outlive 8/8, test-cos-hidden-windows 4/4; test-autopilot-handover 5/7, the same AH-01b and AH-04 fail before this change (checked).

# ── ADDENDUM 2026-11-18 (0.60.584) — MG21: a system COS starts survives a kill of its manager ──
# James, 2026-11-18: "Both" (the freezes stopped, and the systems COS starts survive the service killing its manager) · "just get the system stable. nexus needs to be able to code."
# MG21, a system COS starts survives a kill of COS's manager: the Windows service kills the manager's whole process tree when its health does not answer (8 times on 2026-11-18); every system that manager had started died with it, Idearium's NM1 builds among them, while systems adopted from an earlier manager lived on. On Windows a system is now started through a launcher that starts it detached and exits at once, so it is outside the manager's tree; COS holds it as an adopted one (its pid, its log files), sees its end within 2 s (a signal-0 check, no process started) and restarts it by the usual rules. A shutdown (the service's Stop) still ends every system and waits for it. Kills of adopted systems run async (MG20). test-cos-outlive 11/11 (MG15-9 the tree killed as the service does, the system lives; MG15-10 an escaped system that ends is restarted; MG15-11 a shutdown still ends it); boot-and-deps 4/4, heartbeat 7/7, memory-baseline 7/7, autopilot-door 5/5, hidden-windows 4/4, desktop-watch ok; autopilot-handover 5/7 (AH-01b, AH-04 failed before this change).

# ── ADDENDUM 2026-11-18 (0.60.585) — MG21 followed through: the window starts over Nexus's own systems ──
# James, 2026-11-18, his COS screen ("Nexus did not start: ports 7799, 7820, 4800, 9000 already in use by another program"): "i cant get it to start"
# MG21 followed through, the COS window starts when Nexus's own systems hold their ports: since 0.60.584 the systems outlive the manager on purpose, and the service's Stop kills the manager without its shutdown running, so Idearium, Guardian and Orchestrator kept their ports and the window refused to start. Now, with COS's own status port free, a port whose holder answers /health as a Nexus system does not stop the start: the manager takes it over by its port (MG15b, proven 15:57: 9 systems adopted, none restarted). A port held by anything else still stops it, named. test-cos-app-runtime 11/11 (RT-04b new). The window runs from the installed app (D:\COS\resources\app), so it takes this with a COS app update. Open: a service Stop leaves the systems running until the service starts again and adopts them (the service host kills the manager; its shutdown cannot run).

# ── ADDENDUM 2026-11-19 (0.60.591) — nexus:// names: addressOf, each system's addresses its own ──
# James, 2026-11-19: "this is why we need to use nexus:// for each system instead of a port so we multiplex … so nothing is hardcoded. that way raid knows where to route, then have the naming convention saved to the genesis spec and my architecture spec."
# nexus://<system>.<surface>, each system's addresses its own: Open UI reached Clear Glass on its health address (:7704, its nexus-wire module) while its commands are on :7702 (its bridge), and failed "not found". Now one resolver in COS (addressOf) serves the pipeline's nexus:// steps and COS's own acts: nexus://<system> is the main address as before, nexus://<system>.<surface> the address the system declares under that name (runtime.process.addresses); Clear Glass declares cmd; Open UI asks for nexus://clear-glass.cmd. Proven by hand on his machine: window.open to :7702 was emitted. The convention recorded in the genesis spec (idearium/spec-engine/templates/genesis.spec, proposed 1.6.0) and the architecture spec: named, never numbered; each system declares its addresses in its own data, its .spec meta the target; RAID reads the same metadata to route. Not yet: COS writing the .spec meta at add/import, RAID reading it, retiring the port tables. test-cos-console 11/12 (CC-09, driven in Clear Glass, failed before), test-cos-service 11/11.

# ── ADDENDUM 2026-12-04 — MG20 expanded: the forensic audit of COS's freezes, from the ledgers (no new code) ──
# James Brooks, 2026-12-04, verbatim: "is that one reason why its been running badly?" · "yes the forensic audit." · "no. you do a forensic
# audit. this is the reason for the events per system and ledgers. cant you look for file changes, use the intelligence system, automation
# engine, like what part of cos is using that"
# Evidence (cos/data/manager/ledger.jsonl, 20,005 lines; cos/data/service/COS.out):
#   - Today: 91 stalls, 27 COS boots, 67 restarts. Two kinds: 0 s of COS's CPU (35 to 135 s: COS not running at all, the machine) and a
#     fixed 6 to 10 s of COS's own CPU however long the stall (COS's own work, slowed further when memory is short).
#   - The fixed kind comes every 10.0 minutes on the dot (18:28:12, 18:38:13, 18:48:12; 19:07:01, 19:17:01, 19:27:01 UTC), each ~6.5 s with
#     ~5.8 s of CPU. The ten-minute timer: intelligence/lattice/fanin-listener.js SWEEP_INTERVAL_MS (10 min), started inside COS's manager by
#     cos/manager/duties.js wire() → lib/ledger-fanin/boot.js (the lattice). Each sweep (pollReconcile) reads every file under data/ledger with
#     readFileSync and JSON.parses every line, only to skip rows older than its watermark: today 603 MB, 5,993 files, 1,620,252 lines. One
#     sweep blocks COS for the whole read; when the files are not in memory (4 GB free), the read itself is the rest of the 40 to 76 s.
#   - 85% of that is one ledger: data/ledger/copilot/copilot.stream/ (85 MB on 2026-11-15, 75 MB on 11-18, 61 MB on 11-21, ...): Copilot's
#     stream written into its ledger.
#   - Also heavy, not on a timer: cos/manager/supervisor.js ledger() reads and parses the whole 4.8 MB COS ledger on every call to return the
#     last 100 (the cockpit's overview and ledger pages call it); cos/manager/walls.js report() does that once per system (18 times a call).
#   - The detector's own label was wrong for these: "the machine, not COS" whenever COS's CPU was under half the stall, though the work was
#     COS's (a synchronous read waiting on the disk uses little CPU).
# Not changed (his call): the sweep reading only what is newer than its watermark (by file date), or running in Intelligence's own process
# (§5.9: it is Intelligence's work, wired into COS's); Copilot's stream kept out of the ledger or rolled; the ledger read from its end.
# His, the same hour, verbatim: "What is copilot even doing? I've barely used it. Also stop using the data folder goes against sovereignty. Are
# at least default to their own data folder. Also break up the ledgers. Like one entry at a time. The smaller we use the less ram. Just need a
# ledger to interconnect them or something."
# Found (data/ledger/copilot/copilot.stream/, 225,550 entries on 2026-11-15 alone): Copilot is not doing work. Its streamIngest takes every
# Nexus system's events (to keep him updated), rebroadcasts each as copilot.stream.event, and since every broadcast also became a ledger row
# (copilot/server.js broadcast → lib/component-ledger.js) each lands in Copilot's ledger: 69% clear-glass.driver.result, 17%
# clear-glass.rewind.snapshotted, then ledger.entry, orchestrator.pulse, Idearium's task feed. A second copy of everyone's events.
# lib/component-ledger.js writes every system to the shared data/ledger/<system>/<component>/<day>.jsonl (NEXUS_DATA_ROOT or <repo>/data).
# His, to map (the coder's reading, to confirm before building):
#   a. each system's ledger in its own folder (<system>/data/ledger/...), the shared data/ no longer the default (§5.9 sovereignty);
#   b. one entry at a time: each entry its own small record, never a day's file read whole; a linking ledger joins them (by id, time, the
#      cause), so a reader takes only what it asks for and RAM stays small (§7.8 ledgers, not logs);
#   c. Copilot stops copying other systems' events into its own ledger: it reads them through the linking ledger when it needs them.
# Fixed (his "Yes.", 2026-12-04), intelligence/lattice/fanin-listener.js pollReconcile: it read every ledger file whole each 10 min, and its
# watermark lived in memory only (0 at each boot, so the first sweep after each of the day's 27 boots applied every row again). Now each file's
# byte offset and the watermark are kept in Intelligence's own data (intelligence/data/lattice-sweep.json, §5.9); a sweep reads only the bytes a
# file gained since the last (fs.promises: never blocking COS), skips a file that has not grown, waits for a half-written line; with no saved
# state it starts at each file's end (the live listener covers what follows; history is not replayed). Proof to come: COS's ledger with no
# 10-minute stall once COS runs it. Still open (his calls): the sweep in Intelligence's own process; the ledgers per system and per entry.

# ── ADDENDUM 2026-12-04 21:51 UTC — the sweep fix, live proof (MG20) ──
# He started COS (Task Manager → Services; COS pid 20088, manager pid 940, booted 20:47:01 UTC). Read from cos/data/manager/ledger.jsonl over the
# next 64 minutes: no stall at 20:57, 21:07, 21:17, 21:27, 21:37 or 21:47, where before the fix every 10.0 minutes brought 6–10 s of COS's own CPU.
# intelligence/data/lattice-sweep.json written (705 KB of offsets), so the next boot does not read 603 MB again. Two stalls remain, said: 44.3 s
# at 20:54:27 (10.1 s CPU, labelled "the machine") and 14.1 s at 20:55:05 (9 s CPU, COS's own), 7–8 minutes after boot; their cause is not yet
# found (not the sweep: its timer fires at 10 minutes). Versionium answered "busy" at 21:02 and was stopped idle at 21:13 (rule:idle).

# ── ADDENDUM 2026-12-05 (0.60.724) — MG18: Overview, the side panel and Resources merged; MG38: his word again ──
# James, 2026-12-05: "orchastrator should be removed. the three of these need to be merged. the systems list in the overview. the side panel.
# resources tab."
# MG18, built: each Overview card carries what the Resources page had (priority, memory limit, restart above, start at boot; CP6a) and Balancing
# is under the cards (CP6f); the cards are grouped by system as the side panel counts them (inference, raid: one heading over their processes).
# The Resources page leaves the side panel; #/resources opens Overview (contract: "mergedInto": "overview"). Checked live: 13 cards, 13 with
# their controls, Balancing read, no call refused. The coder's reading of "merged", to confirm: one systems page, the side panel its index.
# MG38 (the orchestrator retires into COS), his word repeated: still OPEN; its census comes first (every route of orchestrator.js, every caller of
# :9000), then the slices. Not started in this release.

# ── ADDENDUM 2026-12-05 (0.60.727) — MG38: Clear Glass no longer starts on the Orchestrator ──
# James, 2026-12-05, with Clear Glass opening on "Nothing is listening at this address http://127.0.0.1:9000/": "needs to go to raid." The
# default start page (clear-glass/src/options/store.js) was the Orchestrator's :9000; it is nexus://raid now, and an install still on :9000
# moves once (options schema v3; a start page he chose is kept). The census of what else still points at :9000 (copilot/bridge.js's
# capabilities prompt, the tray's Home UI and BrainOS items, the registration in main/index.js) is MG38's, still open.

# ── ADDENDUM 2026-12-16 — MG33b: COS's page is started again when it is gone ──
# James, 2026-12-16, with a blank COS window: "cos isn't orkign" · "Okay. I need this fixed right now." Measured: the page (cos/ui/serve.js, :7797)
# had ended while the manager (:7799) ran on. The manager started it once, at its own start, and never looked again, so nothing brought it back,
# and COS's window, which leaves the page only when both ports are free, stayed blank. Now the manager looks every COS_UI_LOOK_MS (default 5 s): two
# looks in a row with nothing listening on the page's port, and it is started again, and said. A page that is only slow is not started twice: a
# refused connection counts, a slow answer does not. This holds until COS's ui sits on cos.eg (CA14 (4)), where there is no second program to lose.
# Proof: the manager run on spare ports, its page ended by hand, the page back by itself.
# Built and measured 2026-12-16. Testing it found why COS froze: the manager stood still inside execFileSync of versionium.exe, "took 30.2 s, blocking
# COS" (its own ledger, 21:11), each time a pipeline was recorded, and at the 30 s limit the record was lost. One 43 KB record took 65 s. Causes, from
# the bottom: Emerge found a letter by counting from the start of a text that held one letter not ASCII (Emerge RT1, fixed there); Nexus's copy of
# Emerge was behind (box.eg, ledger.eg, ledger_eg.eg, ledger_v2.eg brought over: each letter made a whole list again). versionium.exe rebuilt:
# 65,146 ms -> 317 ms, the ledger written by the old one still verifies, 136 entries and on. lib/versionium-record.js no longer holds the program
# that asks: one record at a time, in order, beside it. OPEN: the rest of Nexus's copy of Emerge is still behind; git and spawnSync waits (160 in
# cos/data/service/COS.out) hold COS the same way. The biggest, the automatic update check (git, 36.3 s in one stretch at 21:13), now runs in its own
# process as every other update step does (duties.js checkFn, lib/nexus-update.js autoTick).
#
# MG34 COS'S PAGE WITHOUT NODE (James, 2026-12-17: "also node needs to be replaced with each systems core" · "like no more node.exe")
# cos/ui/serve.eg, in Emerge, built to cos/ui/bin/serve.exe, takes the place of `node cos/ui/serve.js`. The same rules: cos/ui's files on 127.0.0.1,
# only the contract's routes to the manager, a write only from COS's own page on this machine. One loop that waits for no one, so a live stream or a
# caller that says nothing holds nobody up. When the manager is down its files are still served and an ask is answered 502.
# Proof 2026-12-17, beside the Node one: 249 of 249 files the same bytes and kind; 13 addresses answered alike; writes from another site, no origin,
# another port, a look-alike name and a public host all refused; 1,200 asks at 20 at once in 1.0 s; 15 MB; about 1 % of one core at rest.
# Not carried over: a write through the Cloudflare tunnel (its sign-in is an RSA signature, which Emerge cannot check yet): refused, and said. The
# tunnel's sign-in is not set up on his machine today. serve.js stays as a file only because COS's older tests load it; nothing runs it.
