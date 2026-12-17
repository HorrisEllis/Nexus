spec:
  meta:
    name:        architecture-spec
    version:     0.15.0   # 2026-12-10: addendum at the end, consolidated — the core, fields and kinds, relational fields, the one workflow, map and terrain bridged, each system's part (his) · 2026-12-04: addendum at the end — his day's laws (the version stays: a JavaScript test pins it, and no JavaScript is changed for it) · 0.15.0 2026-11-03: addendum — boundaries: one door per system (the component registry: spine, event bus, contract; CLI, API and UI through it), per system and sovereign, COS the orchestrator (his); 0.14.0 2026-10-31: addendum — every piece traced to its origin; phased only (his); the gaps measured; 0.13.0 2026-10-30: addendum — behaviour schemas, .benchmark, data pipelines, the dependency gate (his); 0.12.0 2026-10-17: addendum — the registry as the drawbridge; NODE_SYSTEM begun (P33a)
    extends:     genesis-devkit-v1-0000-2026-0710-jamesbrooks-001  # idearium/spec-engine/templates/genesis.spec v1.3.0 — the default template of a system spec since 0.39.286; since 1.3.0 the architecture of the system template, section by section (Domain 0a)
    foundation:  TBD — no runtime exists yet, unassigned until first real implementation
    port:        TBD — no runtime process exists yet
    uuid:        TBD — assign on first real implementation, convention nexus-architecture-spec-v1-0000-<date>-jamesbrooks-001
    status:      draft
    james: >
      "each component only needs to connect to the registry. that cuts down immensly on context. i am trying to make
      this need as little tokens as possible. scales as it builds, and as simple as possible." · "Like I want this to be
      a skeleton, only using the minimal code. Then expands from there. Using the .spec as a living model. Then an atlas
      in the atlas template but not a list, each detailed, and referenced. All expanded."
    james_2026_10_12: >
      "each system hands the file off to the target system, using the registry and hanbdshake verification to tag the
      progress and success or failure of the handoff and why." · "nexus is recursive, builds itself, using itself. the
      same architecture on every level." — 0.11.1: the template's tree and rules carry the handoff folders and modules/
      (cos/archetype/nexus-system lib/handoff.js, lib/modules.js, template/).
    james_2026_11_17: >
      "somewhere the entire system is explained. im tired of having to repeat myself. architecture doc or genesis. i need nexus coding
      asap. like basically dynamic end state. the pipeline is everything." · "like i had a dream of using ai to speed up innovation and
      human advancement. nexus is that system. my framework is a piece. me and nexus are meant to improve each other."
    whole_system: >
      docs/atlases/nexus-atlas.md, its first section ("Read this first"): the dream, the goal, how a request moves through Nexus, what holds
      it together, in his words, the one place it is all explained (2026-11-17). The request, stage by stage:
      raid/spec/2026-11-17-raid-request-lifecycle-phasemap.spec. The road to Nexus coding itself: raid/spec/2026-11-17-nexus-codes-itself-phasemap.spec.
    template:    idearium/spec-engine/templates/architecture-spec.template.yaml   # the tree, the registry and the rules — one home; this spec points at it, never copies it
    schemas:     idearium/spec-engine/templates/system/schemas/                    # schema.<type> for component, capability, command, event, route, hook, wire, bundle — a new system copies and owns them
    purpose: >
      The formalized architecture of NEXUS itself, stated once so every
      new sovereign system can be scaffolded from the same real thing
      instead of each system re-deriving it. Not a new invention —
      a consolidation of three already-real pieces that currently live
      apart: genesis.spec (the sovereign-system grammar: kernel/engine/
      runtime, lattice, pulse), loom/schema/*.js (the real component/
      hook/wire schema), and guardian/lib/node-registry.js (the real
      JAA-backed per-type index + folder watcher + ledger). This spec
      is the seam between them, not a fourth competing description.
    written_from: >
      idearium/spec-engine/templates/genesis.spec, loom/schema/
      {component,hook,wire}.js, guardian/lib/node-registry.js,
      NODE-TAXONOMY.md — restates and unifies real, proven contracts.
      §8.6 reuse-before-build, applied to spec authorship itself.

  core:
    # ── Node vs Chunk — a boundary, not a detail ────────────────────────
    # A node is a declared FACT: this component/hook/wire exists, here is
    # its shape. A chunk is a unit of DISPATCH: send this prompt to an
    # agent, verify what comes back (idearium's real CHUNK_STATES machine,
    # chunk-dispatch.js's retry ladder). A chunk may PRODUCE a node's file
    # or the code behind it — the node itself is never generated content.
    # Collapsing the two is how a "chunk" ends up too large for an agent to
    # hold in context at once, which defeats §SMALLEST_UNIT below.
    #
    # ── Why small surface area — the actual reason this spec exists ────
    # Every schema below stays minimal on purpose: an agent working on one
    # node should never need more than that node's own file plus its
    # directly-wired neighbors in context. This is genesis.spec's own
    # axiom SMALLEST_UNIT ("one component = one file = one intent, nothing
    # bundled"), restated as the reason, not just a rule.
    schemas:
      - Component: "{id, namespace, name, version} required — loom/schema/component.js COMPONENT_SCHEMA, unchanged"
      - Hook: >-
          {id, component_id, name, type, direction} required —
          loom/schema/hook.js HOOK_SCHEMA, unchanged. type is fully
          open, not a closed enum, and not limited to software/API
          endpoints: any point of interaction, interface, or wire
          connection — network, data structure, architecture level,
          anything (loom/schema/hook.js's own words: "api, event bus,
          callto, direct and any invention you can think of, like
          webserver"). This is the same agnosticism genesis.spec's
          lattice already has across its four levels (data, network,
          software, application) — a hook is not a software-only
          concept, it's whatever crosses any two of those levels.
      - Wire: "{id, from_hook_id, to_hook_id} required, +intent optional — loom/schema/wire.js WIRE_SCHEMA, unchanged"
      - NodeBundle: >-
          {bundle_id, members: [node_id...]} — new. A reference-only
          grouping of related node ids (a component with its intent,
          command, config, and event nodes) so they can be addressed,
          moved, and tracked as one set. Never a merge into one file —
          the members stay independent files; the bundle is an index
          entry, not a container. Preserves SMALLEST_UNIT while still
          answering "what travels together."
      - CompiledLattice: "{generated, nodes, edges, orphans} — the compiled projection of Component/Hook/Wire files, level-agnostic per genesis.spec's lattice domain"
      - LedgerEntry: "{event_id, timestamp, node_id, hook_id, kind, payload_ref, status, corrects?} — per-type ledger entry, same shape guardian/lib/node-registry.js already writes"
      - FrictionScore: >-
          {friction, orphanCount, openGapCount, breakdown} — new, this
          spec's own contribution. Direct generalization of loom's real
          GET /api/friction (loom/registry-components.js), computed from
          THIS system's own lattice.orphans + this .spec file's own
          gaps.entries instead of proxied from a shared diagnostic kernel.
      - TensionScore: >-
          {tension, friction, windowDays, opened, closed, accumulation}
          — new. Generalization of loom's real GET /api/tension
          ("friction + gap accumulation"). accumulation = gaps opened
          minus gaps closed within windowDays, read from this .spec
          file's own gaps.entries[].opened/closed timestamps.
      - ConfigNode: >-
          {id, value} required, value intentionally untyped — new, this
          spec's own contribution. The node kind that makes
          HARDLINE_AS_LITTLE_AS_POSSIBLE real rather than aspirational:
          a changeable setting is a file in .architecture/nodes/config/,
          not a literal in source. Writing one goes through the exact
          same watch/validate/index/ledger path every other node kind
          does — no separate hot-reload mechanism, no second code path.
    axioms:
      - AX-001  validate all inputs at boundary (shared, applies unchanged)
      - AX-002  no silent failures — bus event on error (shared, applies unchanged)
      - AX-004  self-describing — a repo's registry is served at GET /api/repos/:uuid/architecture and written as nodes/
      - AX-010  sovereign transport — no cross-system require() into another system's data/ or ledger/
      - SMALLEST_UNIT  one component = one file = one intent, nothing bundled into a single file (genesis.spec, restated here as load-bearing, not just inherited)
      - SPEC_IS_LIVING_MODEL  a .spec is edited as the real system changes, in place, with version_history as the audit trail — not a one-time snapshot (already the real behavior of clear-glass.spec, warp.spec, etc.; stated explicitly here so it's a rule, not an inferred convention)
      - "HARDLINE_AS_LITTLE_AS_POSSIBLE  code contains the smallest possible set of deterministic, unchanging lines — anything that can plausibly change (a value, a route, a rule, a threshold) is a node, not a literal in a file. This is CONFIG_OUTSIDE_CODE (genesis.spec) generalized past config: not just adjustable settings, ANY dynamic or changeable fact belongs in a node so it can be declared, watched, indexed, and ledgered like every other node — never buried in source where changing it means editing and redeploying code instead of dropping or editing a node file."
    constants:
      NODE_STATUSES:       "[open, stub, unproven, built] — the template's component status (0.10.0); was [stub, wired, verified], read by no code"
      HOOK_DIRECTIONS:     "[in, out, bidirectional]"
      KNOWN_HOOK_TYPES:    "[api, event_bus, callto, direct, webserver, cli, ...] — open seed list, register don't edit, not limited to this set"
      LATTICE_LEVELS:      "[data, network, software, application] — genesis.spec's four levels; a hook/wire may cross any two directly, no enforced hierarchy"
      NODE_KINDS:          "[component, capability, command, event, route, hook, wire, bundle, toast, contract, config] — the template's node types, each its own folder, schema and JAA index (0.10.0); watcher.js/api.js watch component, hook, wire, bundle, config today"

  events:
    # 0.8.0 — the eleven architecture-spec.* events 0.7.0 listed are emitted by nothing in NEXUS (checked: no code under
    # architecture-spec/ or elsewhere emits them). Moved to docs/architecture-spec/_archive/architecture-spec-0.7.0.spec.
    # The events that DO exist for this pattern are idearium's: idearium.repo.architecture.written (POST
    # /api/repos/:uuid/architecture), and the registry's own event nodes (nodes/event/*.event) for a repo's events.
    emits:
      - "idearium.repo.architecture.written"   # idearium/api/index.js — after ARCHITECTURE.json and nodes/ are written
    handles: []

  routes:
    # Real and tested — the registry-api module, run this pass with an
    # actual HTTP server, real requests, and a real teardown:
    - method: GET
      path: /nodes/:type
      returns: "every node of that type, or filtered by any field via query params — real, tested with ?name=ingest"
    - method: GET
      path: /nodes/:type/:id/history
      returns: "that node's real ledger entries — real, tested"
    - method: GET
      path: /config
      returns: "every config node's current value — real, tested"
    - method: POST
      path: /config/:id
      body:    "{id, value} — a ConfigNode"
      returns: "{ok, id} — a real, watched file write; picked up by the same watch path every other node kind uses, no separate hot-reload code. Real, tested: written by a simulated agent-style POST, read back correctly."
    # 0.8.0 — the six "target surface, not yet built" routes (/<system>/lattice, api-routes, bundles, friction, tension,
    # gaps) were never built; moved to the archive. The routes that serve this pattern in NEXUS today:
    - method: GET
      path: /api/repos/:uuid/architecture        # idearium — a repo's registry: components, hooks, wires, routes, CLI, events, orphans, breaches, data dirs
      returns: "idearium/repo/architecture.js architecture() over the repo's code index"
    - method: POST
      path: /api/repos/:uuid/architecture        # idearium — writes ARCHITECTURE.json and the registry as nodes (nodes/<type>/<id>.<type>)
      returns: "{ stats, nodes: { written, unchanged, archived, failed, total } }"
    - method: GET
      path: /api/nodes/:type                     # orchestrator — every system's nodes of one type (lib/system-nodes.js)
      returns: "one node type across every system, ?system=&q=&limit=&full=1"

  handshake:
    components_count: 0
    note: >
      No registry-components.js-equivalent exists for this system itself
      — architecture-spec IS the definition of that pattern, for other
      systems to implement. It is the map, not (yet) a mapped system.
      registry-api.js is, as of this pass, the first module in this spec
      other systems (copilot, agents, anything) can actually reach —
      over HTTP, never require() — matching the sovereignty rule this
      spec already states in its own axioms.

  modules:
    - id: capability-node-schema
      path: idearium/architecture-spec/registry/{component,hook,wire,bundle,config}.js   # 0.8.0: the real paths (0.7.0 said schema/)
      description: >
        The declared unit — Component / Hook / Wire / NodeBundle /
        Config files. Restates loom/schema/*.js unchanged for the first
        three; bundle and config are this spec's own additions,
        reference-only and deliberately-untyped respectively.
    - id: lattice-compiler
      path: idearium/architecture-spec/registry/lattice.js   # built — compileLattice() (0.7.0 said compiler/lattice.js, not built)
      description: >
        Reads every Component/Hook/Wire file, resolves every wire's two
        hook ends against real node ids across any lattice level,
        produces CompiledLattice. Direct generalization of
        loom/schema/registry.js's graph() method.
    - id: registry-watcher
      path: idearium/architecture-spec/registry/watcher.js   # built — createWatcher(), NODE_TYPES [component, hook, wire, bundle, config]
      description: >
        Generalization of guardian/lib/node-registry.js out of guardian
        and into this spec's own registry/ domain (matching genesis.spec's
        registry/ naming) — a live folder watcher per node type, JAA-backed
        expanding index table per type, append-only per-type ledger, exactly
        the mechanism guardian already runs, scoped for reuse by any system
        instead of owned by guardian alone.
    - id: friction-tension
      path: idearium/architecture-spec/registry/friction.js  # built and tested against this very .spec file's own gaps.entries during authoring — see version_history 0.3.0
      description: >
        Computes FrictionScore and TensionScore live from this system's
        own compiled lattice orphans plus this .spec file's own
        gaps.entries — direct generalization of loom's real GET
        /api/friction and GET /api/tension (loom/registry-components.js),
        scoped per-system instead of proxied from a shared diagnostic
        kernel. Self-verified: run against architecture-spec.spec's own
        4 open gaps (AS1-AS4) plus one deliberately orphaned test wire,
        it returned friction: 5, tension: 9 — real numbers computed from
        this file's own real gaps section, not illustrative ones.
    - id: decompose
      path: idearium/architecture-spec/registry/decompose.js  # built and tested against real loom phasemap data
      description: >
        Agnostic decomposition tool — walks any seam-bounded structure
        (a phasemap, a component, a spec block) and produces node-sized
        pieces: phase records grouped by system, plus the Hook/Wire node
        pairs that make their dependencies real edges in the lattice,
        not just prose. Seam detection is pluggable
        (findSeamsByTopLevelKeys is the one built so far); a different
        content shape needs a new strategy function, not a rewrite.
        Self-verified against real data: decomposed the actual LP1→LP2→
        LP3 phase chain from docs/loom-phasemap-section-phasemap.spec,
        migrated it into per-system phase files, wired it into a test
        registry, and compiled the lattice — orphans: [] on the first
        run only after a real bug was found and fixed (the tool
        initially wrote wires referencing hook endpoints it never
        created, confirmed by running the real lattice compiler against
        its own output before the fix).
    - id: registry-api
      path: idearium/architecture-spec/registry/api.js
      description: >
        The real, cross-system-safe surface onto this registry — what
        makes it possible for copilot, agents, or any other system to
        organize, understand, index, and change this system's nodes
        without a direct require() across the process boundary. Query
        (not just list-all) via GET /nodes/:type filtered by any field;
        per-node history via the real ledger; and a ConfigNode kind
        that makes runtime-changeable settings real files a system can
        write to live (POST /config/:id) rather than literals baked
        into source — the concrete mechanism behind
        HARDLINE_AS_LITTLE_AS_POSSIBLE and dynamic_over_hardline.
        Self-verified end to end this pass: started a real server,
        seeded two real components, queried one back by field filter,
        had a simulated agent POST a config value and read it back
        correctly, and pulled a real node's ledger history — all
        against actual HTTP requests, not mocked. One known, unfixed
        caveat carried over from watcher.js: fs.watch still double-
        fires per write (added→changed for one real change) — the same
        debounce gap noted against watcher.js itself, not yet ported.
    - id: create-atlas
      path: idearium/architecture-spec/registry/create-atlas.js
      description: >
        Scaffolds and synthesizes a system atlas from multiple real
        sources at once — a system's own .spec (governance/meta), its
        real registry (what nodes actually exist), its taxonomy (which
        node kinds are REAL/OPEN/DEFERRED), and its live node index
        (what's actually running right now) — instead of reading only
        the .spec. synthesize() compares registry counts against live
        counts per kind; toCortexMemory() converts a version_history or
        gaps entry into cortex's real CortexMemory shape
        ({uuid, key, value, tags, source, tier: 'long', ts}) so history
        stays queryable data, not prose trapped in a markdown file.
        Self-verified this pass: a deliberately mismatched test fixture
        (registry claimed 3 hooks, live index had 1) was correctly
        surfaced as a visible discrepancy rather than silently averaged
        away. toCortexMemory() is shape-tested only — no live cortex
        was reachable this session to confirm the POST /api/memory/write
        leg actually lands.

    # 0.8.0 — real files under architecture-spec/registry/ that 0.7.0 did not list:
    - id: phases
      path: idearium/architecture-spec/registry/phases.js
      description: "PHASE_SCHEMA, PHASE_STATUSES, checkPhase, summarize, oneLine — a phase as a node (decompose.js's output)."
    - id: edit-atlas
      path: idearium/architecture-spec/registry/edit-atlas.js
      description: "findSection, editSection — edits one section of an atlas in place."
    - id: nexus-atlas-aggregate
      path: idearium/architecture-spec/registry/nexus-atlas-aggregate.js
      description: "aggregate — the per-system atlases into one NEXUS view."

  # ── 0.8.0 — the registry as the doorway (docs/2026-10-01-routing-registry-genesis-phasemap.spec RC1/RC2) ─────────────
  # James: "add the components registry as an 11th chunk … after the file list and tree … is its self the doorway, and the
  # rest is isolated modular, interacting through the interaction contract/registry … routes, cli, nodes and dir …
  # the nodes based data structure exactly like guardian."
  registry_block:
    template:  idearium/spec-engine/blocks.yaml — block 11, `registry`, dependsOn [build_order], fallback [ollama, gemini]
    produces:  nodes/<type>/<id>.<type> — lib/node-export.js envelope (Guardian's layout)
    node_types: [component, hook, wire, event, command, contract, system]   # all in lib/node-export.js KNOWN_TYPES
    generator: idearium/repo/architecture.js — architecture(intel, { readFile }) + toNodes(); POST /api/repos/:uuid/architecture
    archive:   a node no longer produced moves to nodes/_archive/<type>/; an unchanged node is not rewritten (fingerprint)
    rules:
      - a module reaches another only through a declared hook — an import wire, an event, a route or a CLI command
      - lower layers never require higher ones (breaches are listed on the contract node)
      - the UI reads the registry and calls routes and events; it imports no module
      - an orphan, or an event with no consumer, is a gap on the contract node
    test:      tests/modules/test-repo-architecture.test.js AR-08…AR-11

  # ── 0.8.0 — routing (docs/2026-10-01-routing-registry-genesis-phasemap.spec RG1–RG4) ──────────────────────────────────
  routing:
    module:    lib/pipeline-routing.js — policyFrom, plan, classify, shouldFallback, breaker
    config:    idearium routing.* — mode (learned | fixed | chain | local-first | economy; learned the default since
               0.39.287 — the route ordered per chunk type by what has worked, Ollama per model), chain, ollama_models,
               learn_min_records, fallback_on, max_hops, attempts_per_hop, breaker_threshold, breaker_cooldown_ms, skip_open
    surfaces:  GET /api/routing · GET /api/routing/plan?block=&agent= · POST /api/routing/breaker/reset · `idearium routing`
               · the settings console's Routing & fallback page
    provenance: "every hop kept on the chunk (chunk.route — provider, outcome, class, ms) — spec-engine recordChunkRoute"
    test:      tests/modules/test-pipeline-routing.test.js

  history:
    - date: 2026-09-22
      summary: >
        First draft .spec authored, generalizing loom's real component/
        hook/wire schema into a reusable scaffold pattern.
    - date: 2026-09-22
      summary: >
        Revised after discovering genesis.spec (2026-07-10, status:
        proposed) already defines the sovereign-system grammar this spec
        was independently re-deriving, and guardian/lib/node-registry.js
        (2026-09-12) already implements the JAA-per-type-index +
        watcher + ledger pattern. Rewritten as the seam unifying both,
        not a fourth competing description. Added NodeBundle (reference-
        only grouping, preserves SMALLEST_UNIT), generalized Hook.type
        to be level-agnostic per genesis.spec's lattice domain, and made
        SPEC_IS_LIVING_MODEL an explicit axiom instead of an inferred
        convention.

  gaps:
    as_of: 2026-10-01
    entries:
      - id: AS1
        type: implementation
        summary: >-
          CLOSED 2026-10-01 — the code exists: architecture-spec/registry/ holds the schemas, lattice.js, watcher.js,
          friction.js, decompose.js, api.js, create-atlas.js, phases.js, edit-atlas.js, nexus-atlas-aggregate.js. What
          stays open is the 0.39.271 note: only Guardian's own watcher runs; no system boots this watcher.
        opened: 2026-09-22
        closed: 2026-10-01
      - id: AS2
        type: coverage
        summary: >
          Not yet added to loom/scanners/spec-map.js SPEC_DIRS allowlist
          — same gap shape as clear-glass's SM1, not fixed here.
        opened: 2026-09-22
      - id: AS3
        type: integration
        summary: >-
          CLOSED 2026-10-01 — genesis is in idearium's template menu (templates.js id 'genesis') and is now the default:
          checked in the New spec form, and the template a `type: system` spec starts from when none is named.
        opened: 2026-09-22
        closed: 2026-10-01
      # AS4 ("BPM for health scoring") moved to the archive: no BPM-based scorer exists anywhere in NEXUS.
      - id: AS5
        type: planned
        summary: >-
          PLANNED, NOT BUILT — registry-driven moves (docs/2026-10-01-idearium-agent-ready-master-phasemap.spec RM1).
          James, 2026-10-01: "make the component registry have the ability to move the components around and have the
          agent move it in the code." Moving a component in the registry plans the file move and rewrites every import
          from the registry's own wires — deterministic, no model; a dry run first, then one staged change, the
          architecture re-projected and the repo's tests run. The agent is asked only for references the wires cannot
          see (dynamic requires, string paths), each named in the plan. Code stays the truth; the registry is the lever
          that moves it. Moves here from gaps to a real section when it is built.
        opened: 2026-10-01

  version_history:
    - version: 0.14.0
      date: 2026-10-31
      summary: >-
        Additive (ADDENDUM 2026-10-31 at the end): RULE E, every piece traced to its origin (skeleton slot → spec module with an id and a
        type → phase), and RULE F, phased only (his); with what is missing from rules A-F and from genesis, measured on main 0.60.320.
        Nothing removed or renamed.
    - version: 0.13.0
      date: 2026-10-30
      summary: >-
        Additive, his four rules for every system (ADDENDUM 2026-10-30 at the end): behaviour schemas, .benchmark nodes for sigma
        deviation from baseline traced by Intelligence and acted on by COS's load balancer, a data pipeline door per system, and the
        dependency gate (.dep nodes; every step a gate). Each names the substrate it composes. Nothing removed or renamed.
    - version: 0.11.0
      date: 2026-10-10
      summary: >-
        Additive (James: "can you add that to the architecture spec if its additive"): every system is a node system like
        guardian — its own node registry over its own store, the store a node, every change timestamped, nodes in the
        lattice, read/edited/created by copilot through the contract; and every system's stack, UI on top. See the
        ADDENDUM 2026-10-10 at the end. Nothing removed or renamed.
    - version: 0.10.0
      date: 2026-10-05
      summary: >-
        James's system template (0.39.314–0.39.316): the spec points at the template (tree, registry, rules) and its
        schemas instead of restating them; NODE_STATUSES are the template's (open, stub, unproven, built); NODE_KINDS
        gain capability, command, event, route, toast and contract. His words in meta.james. (Four axioms added in
        0.39.316 were the coder's framing of his explanation, not his — removed in 0.39.317.)
    - version: 0.9.0
      date: 2026-10-05
      summary: >-
        extends genesis 1.3.0; defers pulse, the taxonomy, the component shape and ownership to it (0.39.313).
    - version: 0.8.1
      date: 2026-10-01
      summary: >-
        routing names the learned mode (0.39.287); AS5 — registry-driven moves, planned (master phasemap RM1).
    - version: 0.8.0
      date: 2026-10-01
      summary: >-
        Cut to what exists in NEXUS (James: "remove anything from the architecture spec thats absent from nexus").
        Module paths corrected (registry/, not schema/ or compiler/); lattice.js and watcher.js marked built; three
        unlisted real modules added. Moved to docs/architecture-spec/_archive/architecture-spec-0.7.0.spec, kept whole:
        the eleven architecture-spec.* events (nothing emits them), the six unbuilt target routes, the three proposed
        axioms with no enforcement, gap AS4 (BPM — no such scorer). Added: the registry block (the spec template's 11th,
        nodes in Guardian's layout) and routing. AS1 and AS3 closed. extends now names genesis's real uuid.
      versioniumCommitId: null
    - version: 0.1.0
      date: 2026-09-22
      summary: >-
        First draft spec — first-principles module set only.
      versioniumCommitId: null
    - version: 0.2.0
      date: 2026-09-22
      summary: >-
        Reframed as the formalized architecture of NEXUS itself (seam
        over genesis.spec + loom schemas + guardian's node-registry,
        not a new pattern). Added NodeBundle, SMALLEST_UNIT and
        SPEC_IS_LIVING_MODEL as explicit axioms, generalized Hook.type
        to be level-agnostic. AS3/AS4 opened as real unresolved
        questions rather than guessed answers.
      versioniumCommitId: null
    - version: 0.3.0
      date: 2026-09-22
      summary: >-
        Added HARDLINE_AS_LITTLE_AS_POSSIBLE axiom (CONFIG_OUTSIDE_CODE
        generalized past config to any dynamic/changeable fact — it
        belongs in a node, not a literal in source). Added FrictionScore/
        TensionScore schemas and the friction-tension module, generalizing
        loom's real GET /api/friction and GET /api/tension per-system.
        friction-tension is the one module in this spec that's actually
        been run: against this file's own gaps.entries (AS1-AS4) plus one
        deliberately orphaned test wire, it returned friction: 5,
        tension: 9 — the spec scoring itself, not a hypothetical.
      versioniumCommitId: null
    - version: 0.4.0
      date: 2026-09-22
      summary: >-
        Added the decompose module (agnostic seam-based decomposition,
        real-tested against loom's own LP1→LP2→LP3 phase chain). Also
        fixed a real drift bug in this file itself: meta.version had
        been stuck at 0.2.0 since the 0.3.0 changelog entry was written
        — the changelog moved, the meta field didn't. Corrected here as
        its own visible line rather than silently patched, since a spec
        whose own version field drifts from its own version_history is
        exactly the kind of thing SPEC_IS_LIVING_MODEL exists to catch.
      versioniumCommitId: null
    - version: 0.5.0
      date: 2026-09-22
      summary: >-
        Added ConfigNode (deliberately untyped, the real mechanism
        behind HARDLINE_AS_LITTLE_AS_POSSIBLE — a changeable setting is
        a watched file, not a literal in source) and the registry-api
        module — the first module in this spec other systems can
        actually reach over HTTP: GET /nodes/:type with field filtering,
        GET /nodes/:type/:id/history from the real ledger, and
        GET/POST /config for runtime-changeable settings. All four
        routes real and tested this pass against an actual running
        server, not mocked. config added to NODE_KINDS and watcher.js's
        watched types. One caveat carried over unfixed: fs.watch's
        double-fire-per-write quirk, same as noted against watcher.js.
      versioniumCommitId: null
    - version: 0.6.0
      date: 2026-09-22
      summary: >-
        Added create-atlas module (multi-source synthesis: .spec +
        registry + taxonomy + live node index, plus a real cortex
        CortexMemory shape converter for history). Fixed a real,
        self-inflicted YAML bug found by that tool's own test run: the
        HARDLINE_AS_LITTLE_AS_POSSIBLE axiom line had an unescaped colon
        mid-sentence, which YAML silently parsed as a mapping key,
        turning that whole axiom into a {key: value} object instead of
        a string — every axioms-consuming tool (including this one)
        would have silently dropped it. Fixed by quoting the line;
        confirmed with a direct isinstance(str) check across every
        entry in core.axioms before and after.
      versioniumCommitId: null
    - version: 0.7.0
      date: 2026-09-22
      summary: >-
        T1 (clear-glass tab-per-repo) traced and patched end to end:
        6 real files (lib/repo-agent.js, copilot/server.js,
        copilot/lifeline.js, guardian/server.js, guardian/ask.js,
        guardian/lib/dispatcher.js), full chain logic-simulated, both
        the happy path (ncp.pushTab) and fallback (pushActive) verified.
        One real gap left, located not guessed: guardian's userscripts
        generate tabId client-side with no repo-awareness — clear-glass's
        own bgTab-open code needs to inject it, not read this session.
        Read AXIOMS-v3.1.md in full (613 lines) — the AX-### codes cited
        throughout this session's atlases are a separate convention from
        this document's own §-numbered laws; both real, not the same
        system. 3 phases added to the rich-dispatch phasemap (AG1 agent
        nodes sorted by provider, RS1 repo settings sections, GC1 global
        component reuse store, the last grounded directly in §17.10).
      versioniumCommitId: null

# ── ADDENDUM 2026-09-27 (0.39.271) — docs/2026-09-27-one-idearium-phases-living-spec-nodes-phasemap.spec ──
# "all data are nodes" — per-system command/capability/system nodes are now generated from the tree by
# lib/system-nodes.js (docs/system-nodes.spec), marked declared vs served, archived (never deleted) when their
# source goes, and readable at the orchestrator's GET /api/nodes/:type (the route this spec plans at /nodes/:type).
# Guardian hosts .hat and .agent and boots its per-type registry (watcher + ledger + JAA index). AS1 (a registry
# watcher for every system) stays open: only Guardian's watcher runs.

# ── ADDENDUM 2026-10-05 (0.39.313) — docs/2026-10-05-build-from-the-spec-phasemap.spec SB17 ──
# James: "like can you make sure this is all added to the system template. like look at the architecture spec." · "why not
#   identity context file_structure modules -> components summary, with routes and commands, anything else relevant. then
#   everything relevant to the modules, is listed each module and component. not in seperate sections" · "yes add it the
#   spec for genesis. like genesis is the exact architecture for a new system template."
# 0.9.0: this spec, the system template (idearium/spec-engine/templates/architecture-spec.template.yaml, rewritten in his
#   structure in 0.39.312) and genesis.spec 1.3.0 now say the same thing. genesis is the architecture (Domain 0a maps each
#   template section to its domains); the template is the shape a system's spec is written in; this spec is the seam
#   between genesis, loom's schema and guardian's node registry, as before. What this spec lacked and now defers to them:
#   pulse and the heartbeat (genesis Domain 10; the template's identity.heartbeat, whose snapshot carries each node type's
#   count), the event taxonomy (derived from the components — the template's generated.event_taxonomy), each component's
#   capabilities, commands and events as nodes (genesis axiom COMPONENT_SHAPE, capability_node in Domain 2c), and a system
#   owning its own data, schemas, contract, config, heartbeat and pulse (axiom SYSTEM_OWNS_ITS_OWN). The JAA node index it
#   already described (registry-watcher) is genesis Domain 2d.


# ── ADDENDUM 2026-10-10 (0.56.0) — every system is a node system, like guardian (additive) ────────────────────────────
# James: "im saying all systems are supposed to be like guardian with the nodes. like look at the architecture spec. like
#   the node taxonomy, also cortex data is clumped together instead of being decoupled. like all data is the relative
#   systems job to create, read, manage, integrate into the index for each node as tables for each, then its a jaa database
#   which is also a node, all timestamped and holds the history, connects to the lattice as nodes, that makes them dynamic,
#   copilot can read them, edit and create them. so they can expand contract and grow with the system. can you add that to
#   the architecture spec if its additive." · "routes and cli commands, and the component registry for each system, as an
#   interaction contract, and event bus, each component uses the registry sorted by module, and then each system uses for
#   ineraction and handoffs, the ui floats on top. then a event ledger for each registry?"
#
# Additive to SYSTEM_OWNS_ITS_OWN (genesis axiom, 0.9.0) and to AS1 above. Stated as the rule:
#
#   NODE_SYSTEM — every system owns its data as nodes. For each node type it owns: a schema (its own schemas/), the files
#     (<system>/data/nodes/<type>/), an index (a JAA table per type in the system's OWN store) and a ledger (every create,
#     edit, archive, timestamped — the history). guardian/lib/node-registry.js is the pattern; today only guardian runs it.
#   STORE_IS_A_NODE — a system's JAA store is itself a node (.store: owner, tables, counts, hash, location). Cortex is the
#     bookkeeper: its catalog is the list of store nodes and the associative lattice over them — never a second copy.
#   NODES_IN_THE_LATTICE — a node is a lattice node; its relations carry a field, so nodes grow, shrink and connect with use.
#   NODES_THROUGH_THE_CONTRACT — copilot and every agent list, read, create, edit and archive a system's nodes only through
#     that system's contract; the owner validates, writes, indexes and ledgers. A new node type is proposed the same way.
#   THE_STACK — the same for every system, top to bottom:
#       UI (floats on top: drawn from the registry and its ledger, keeps no state of its own)
#       interaction contract (routes + CLI commands — <system>/interaction-contract.json)
#       component registry, sorted by module (core components first, then each module's components — <system>/registry-components.js)
#       event bus (each component's events, named in <system>/event-taxonomy.js)
#       event ledger, one per registry (every event a component emits or handles, timestamped)
#       node registry (watcher + per-type index + per-type ledger)
#       the system's own store (its JAA database — a node)
#     Systems interact and hand off only through the contract, with a handshake (sovereign-node P13).
#
# Found 2026-10-10, against the tree (what exists of THE_STACK per system):
#   interaction-contract.json  15 of 16 (eravos has none)
#   event-taxonomy.js           8 of 16 (cortex, guardian, copilot, intelligence, versionium, cos, orchestrator, emerge)
#   registry-components.js     12 of 16 (cos, orchestrator, diagnostic, warp have none)
#   data/nodes/                14 of 16 — but static kinds (capability, command, component, system) almost everywhere;
#                              live kinds only in guardian (provider, response), idearium (chunk, filetree, repository),
#                              intelligence (bep_pattern, resonance_crystal), cortex (failure_mode), copilot (injection)
#   node registry running       1 of 16 (guardian)
#   the clump: cortex's one store holds other systems' tables — guardian_ledger, idearium_ideas, idearium_repos,
#     idearium_spec_chunks, idearium_spec_manifests, repo_agent_log (idearium), chat_log (copilot), forged_hats, and the
#     nodes_* / nodes_*_ledger tables of several systems.
# Mapped (not built): docs/2026-09-11-sovereign-node-architecture-phasemap.spec — brought back from the shelf — P2–P6, P8,
#   P13, P19–P22 and P33–P37 (node registry everywhere, nodes in the lattice, copilot through the contract, an event ledger
#   per registry, the UI on the registry); docs/2026-10-05-cli-data-code-phasemap.spec DS1 (cortex the catalog) and DS2
#   (one system moves home at a time, behind a warning shim).

# ── ADDENDUM 2026-10-10 (0.57.0) — ConfigNode made real for every system (additive) ──────────────────────────────────
# James: "i prefer options over hard coded, and i prefer it over code honestly."
# HARDLINE_AS_LITTLE_AS_POSSIBLE and ConfigNode (above) now have one implementation for every system:
#   lib/options.js            the leaf shape {type, default, min, max, unit, description, env, copilot_writable}
#   <system>/options.js       a system's schema
#   <system>/data/options.json  its values, owned by the system
#   <system>/data/options-ledger.jsonl  every change, with who made it
#   GET/POST <system>/api/options  how anything else reads and changes them (JSON writes only)
# Guardian is the first system (0.57.0). Idearium's config-core is the same shape and stays as it is.

# ── ADDENDUM 2026-10-17 (0.60.126–0.60.130) — the registry as the drawbridge; NODE_SYSTEM begun (additive) ─────────────
# James, 2026-10-17: "i want to eventually have the component registry for each system be the interaction contract and event
#   bus, with handshake verification. basically the spine of each system, like looms component registry but as the
#   drawbridge for each compartment for each system, the only way to interact between systems. using the api routes, and cli
#   interface. ui floats ontop" · "yes, interaction contract and event bus and queue and dependancy and wiring harness and
#   spine and the only way to interact between the systems using the api routes and the cli interface, with a handshake
#   verification for the ui and handoffs for contracts and nodes, etc for tracking, debugging, making the ui disposable,
#   soveriegn. cos is the isolated compartment for each system using the regisry as a drawbridge" · "each system is
#   soveriegn and self contained. use the compartments to isolated each system, integrate the system-registry.js as the
#   tunnel or drawbridge?" · "all system relevant files should stay with the system. the data nodes should reflect guardians
#   nodes but in relation to the system they are for." · "each system, reads, writes, and manages its nodes. each system has
#   a database for each index of nodes with all the history. listener, schemas for all the  node types, the database. nodes
#   for all persistant data. ... thats the point of using the component registry as the spine that way its easy to move them
#   around and use it as a map. ... all of this and more is phased already."
#
# Additive to THE_STACK and NODE_SYSTEM (addendum 2026-10-10). His decisions, as rules:
#   DRAWBRIDGE — a system's registry is its interaction contract, event bus, queue, dependency graph, wiring harness and
#     spine. Systems reach each other only through it: the API routes and the CLI (sovereign-node P13 handshake; the UI has a
#     handshake too, so it stays disposable). Read by the coder as "the routes and commands are the contract"; whether a call
#     inside one process may use the same contract without HTTP is to confirm.
#   SOVEREIGN_COMPARTMENT — each system is self-contained, isolated in its own COS compartment, its registry the drawbridge.
#   FILES_WITH_THEIR_SYSTEM — a file that serves one system lives in that system's folder (a compartment holds only its folder).
#   THE_TUNNEL — lib/system-registry.js (his 2026-09-06 "need a system registry.") is the one answer to "where is system X and
#     how is it reached": its runtime, its declared routes, the commands that reach them, its toasts, its heartbeat over its
#     own health route.
#   NODES_IN_RELATION — a system's nodes name their system, and its relations are nodes (.wire per system it depends on).
#
# Built against THE_STACK (docs/2026-10-17-system-drawbridge-phasemap.spec; sovereign-node P33):
#   the census and ratchet    lib/system-boundary.js (DB1): every require() across a system boundary; contracts/
#                             drawbridge-baseline.json holds the system-to-system and lib/-upward ones (552) and may only shrink
#   declared vs source        lib/drawbridge-registry.js (DB9/DB10): a system's registry against its source, the negative space
#                             through lib/shadow.js (declared routes not served; files reached past the drawbridge)
#   the tunnel                lib/system-registry.js tunnel()/heartbeat() (DB13/DB14)
#   nodes in relation         lib/system-nodes.js: meta.system on every node; .wire nodes; depends_on/consumed_by (DB18)
#   node registry, any system lib/node-registry.js (P33a): guardian's per-file rules as an instance per system, indexed into
#                             <system>/data/node-index (nodes_<type> + nodes_<type>_ledger, all the history), with the listener;
#                             every system's nodes indexed into its own store at the boot sync
#   the kernel's store        guardian/jaa-store.js moved to lib/jaa-store.js (the old path re-exports it)
#
# Found 2026-10-17, against the tree (THE_STACK per system; eravos was removed 2026-10-16, so 15 systems where the 2026-10-10
# census counted 16 — the counts below keep its row as missing to stay comparable):
#   interaction-contract.json  15 of 16 (eravos gone)
#   event-taxonomy.js           8 of 16 — unchanged (missing: architect, clear-glass, diagnostic, idearium, loom, ollama, warp)
#   registry-components.js     11 of 16 (cos, diagnostic, orchestrator, warp, and eravos, have none)
#   data/nodes/                13 of 16
#   node registry              the LISTENER runs in 1 (guardian); every system's nodes are now INDEXED into its own store at boot
#                              (P33a); each system starting its own listener is P33b, open
#                              — 0.60.131 P33b: the listener runs in 12 (every system with its own process), one writer per store
#   guardian's own index        lives in the central cortex store, not guardian's (P33b moves it) — moved, 0.60.131
#   capability events           only 4 registries declare events (clear-glass, copilot, ollama, versionium); no event/ node
#                              exists anywhere — SB22 / P36 open
#   crossings                   297 system to system, 255 lib/ reaching up into a system, 531 systems using lib/ (DB1)
#   declared routes             27 of 544 not served by their source; 15 of 109 CLI commands reach a route some registry declares

# ## ADDENDUM 2026-10-24 (0.60.236 RF2) — the registry modules moved into idearium
# James, 2026-10-24: "need the systems soveriegn" · "yes start rf2, security goes with remote desktop". The top-level folder architecture-spec/
# was not one of the 15 systems; only idearium uses it, so the refactor tool (lib/architecture-apply.js, RF2) moved it to
# idearium/architecture-spec/ (git kept each file's history). Every `path:` field above now names the new place; the narrative and the
# history notes beside them are left as written (§0.3). Proof: tests/modules/test-genesis-and-architecture-spec.test.js GA-01.

# ## ADDENDUM 2026-10-30 (0.13.0) — four rules every system follows (his), and what each one stands on
# James, 2026-10-30: "the plan it to rebuild nexus at somepoint. in my emerge coding language. from the bottom up in my own language.
# almost everything in nexus is my own. I love architecture. / i want to be able to have data pipelines to each system. API for routing
# data to and from them. / oh and add to the architecture spec that each system needs schemas to use for expected system behavior. also i
# want .benchmark nodes for the sigma deviations from baseline to record into. to monitor peformance, and use the intelligence system to
# track the events causing performance dips, and drops. that way we can optimize performance. and use a load balancer. / I was thinking.
# The event gates, with conditions or event listeners, dynamic and a step or gap for each dependancy. like make it universal for any
# requests dependancies. like every single step is a gate. the success of the previous, triggers the next, with retry logic including
# increasing the timing little by little, but most important failure mode logging and dianostics using the intelligence system and
# escalating if its not critical. like maybe a dependancy also includes which systems with gate ids and .dep nodes that are sent to each
# gate, all tracked with an id and contract id. each piece tracked, logged, and physcial on the backend for persistence. once cos is built
# fully, we can have system states saved, and survive restart."
# The rules are his. The census of what each stands on, and the readings marked TO CONFIRM, are the coder's. Spec in emerge's module format
# and phases come next (his 2026-10-20 order); nothing here is built yet.
#
# RULE A — behaviour schemas. Every system declares what it is expected to do, as schemas it owns: <system>/schemas/behaviour/*.schema.
#   Each names an input (a route, command or event), the events it must emit, the outputs' schema, the time envelope it should answer in,
#   and its invariants. They are the "expected" the baseline is measured against and the oracle its tests run against (§12.4, §5.13
#   schemas are truth). Stands on: the system schemas the template already gives every system (idearium/spec-engine/templates/system/
#   schemas/), interaction-contract.json (15 of 15 systems), event-taxonomy.js (8 of 15; the other 7 get one with their behaviour schemas).
#
# RULE B — .benchmark nodes, sigma from baseline, causes traced, load balanced. Every system's measured behaviour (latency, throughput,
#   memory, CPU, error rate, per route and per gate) is compared with its baseline and its behaviour schema's envelope. A deviation past
#   threshold is written as a .benchmark node: the metric, the baseline, the reading, sigma, the window, the system and compartment, the
#   version (CS1), and the events in that window. Intelligence traces the events that came before each dip or drop (the cause) and links
#   them to the node, so a slowdown reads as a story (§16.2) and repeats become a known pattern (§7.4). COS's load balancer (CS7, MG4)
#   reads the nodes: it spawns a replica, moves load or caps a noisy neighbour, and each act names the .benchmark it answered (§17.11).
#   Stands on: intelligence/baseline.js (per-kernel baseline, sigma, friction, failure ledger), schema.sigma_record (the sigma reading,
#   with baselineSnap), intelligence/rfr2 (sigma, delta), intelligence/causal (anomaly, compound: causal impulse), lib/warp/dispatch/
#   benchmark.js (measurements, not estimates), cos/watchdog (per-compartment memory, CPU, stall). New: the .benchmark node type
#   (lib/node-schemas/schema.benchmark), owned and written by Intelligence (§5.15: one writer), read by COS through Intelligence's route.
#
# RULE C — a data pipeline door per system. Every system takes data in and gives data out through declared pipes: each pipe has a name,
#   a direction, a schema for its records, and a contract id, listed in the system's interaction contract. Routing data between systems
#   goes through one router API that checks both ends' contracts (the handshake, §5.11) before it delivers, and records every hop.
#   READING TO CONFIRM: the router is COS's (the registry is the bridge, CS3; MG_D4 makes COS the manager), at /api/cos/pipes/route,
#   and Nexus's :9000 orchestrator forwards to it. NAME CLASH, said: schema.pipeline is already Clear Glass's site pipeline (PL1-PN4);
#   the system-to-system one needs its own name (the coder's suggestion: "pipe", schema.pipe). Stands on: interaction-contract.json,
#   DB12 (the UI handshake), CS3 (the registry is the bridge), CompartmentLink (cos-spine.spec), lib/pipeline-routing.js (read first).
#
# RULE D — the dependency gate: every step is a gate, universal for any request's dependencies. A request becomes a chain of gates;
#   each dependency is a step or a gap. A gate opens when its condition holds or its listened-for event arrives, and the success of one
#   triggers the next. Each dependency is a .dep node sent to the gate that needs it: { id, contractId, chainId, fromSystem, fromGate,
#   toSystem, toGate, needs (the condition), state, attempts, nextAt, failure }. Each step is tracked by its id and contract id, logged,
#   and written to disk before it runs (§9.2), so a chain resumes where it was after a restart.
#   Retry: the delay grows a little each attempt (base × factor^n, factor small, jittered, capped), and a gate past its attempts stops.
#   Failure: every failure is classified and written as a failure mode, diagnosed by Intelligence (cause, what changed, the fix map), and
#   escalated on the escalation ladder (escalation.spec levels 0-4).
#   READING TO CONFIRM — "escalating if its not critical": a non-critical failure climbs the ladder by itself (known fix, safe fix,
#   snapshot + proposal, deep scan); a critical one stops its chain and comes straight to him (level 4). The other reading is the reverse.
#   Stands on, nearly all of it: his gate walker (lib/gate-walker.js, 0.60.258: "each gate can be a step ... use the gates as the surface"),
#   schema.step_chain and schema.step_gate, schema.gate (a durable record per transition, by reference), the executable .contract
#   (cortex/core/raid/contract-gates.js: gates with depends_on, pass_when, on_failure, classifyFailure), lib/phase-dag.js (dangling and
#   cycles), cortex/self-heal (escalation, fault-taxonomy, failure-intake), and autopilot's backoff and circuit (moving into COS, MG15).
#   New: the .dep node type (schema.dep), the retry ladder in the walker, and the walker resuming from its records at boot.
#   Survive restart: the gate records survive now; whole system states (files and machine) survive once COS's versions do (CS1, MG3).

# ## ADDENDUM 2026-10-30 (b) — the end-state (his)
# James, 2026-10-30: "cos becomes nexus. / i want to eventually make this into a os. / emerge will be replacing nexus."
# The architecture this spec states is what carries over: the same registry, contract, handshake, bus and node architecture at every level
# ("nexus is recursive, builds itself, using itself. the same architecture on every level", 2026-10-12) is what an emerge rebuild compiles
# from and what an OS made of compartments runs. Readings and order: docs/2026-10-24-cos-manager-phasemap.spec MG_D8.

# ## ADDENDUM 2026-10-30 (c) — RULE C measured: no system has a data pipe door yet; the door's shape
# James, 2026-10-30: "just have hooks for the backend storage. like apis or urls for api routes. each system in nexus needs those data flow
# pipeline apis. do they?"
# Census 2026-10-30 (the interaction contracts): 12 of the 15 systems in lib/nexus-self/systems.js have a contract (~520 routes; ollama's sits
# at ollama/, components and core have none). Data moves through each system's own one-off routes (imports, exports, streams); no route
# shape is shared and no system serves /pipes. So yes: every system needs the door, and none has it.
# The door, the coder's proposal (TO CONFIRM), three routes the same in every system, so one client, one test and one agent tool serve all:
#   GET  /api/<system>/pipes                 the pipes it declares: { name, dir: in|out|both, schema, contractId, owner }
#   GET  /api/<system>/pipes/:name?since=c   records out, oldest first, from cursor c (the system's own ledger seq); { records, next }
#   POST /api/<system>/pipes/:name           records in; each checked against the pipe's schema; a refusal is a typed gap with its reason
# Routing between systems: COS's router (RULE C, to confirm) checks both ends' contracts and delivers by these three routes only.
# Storage behind a system is its own business; another system (the tutor included) reaches it only as a URL to a pipe (§5.15).

# ## ADDENDUM 2026-10-30 (d) — the pipe door: both (his); RAID routes; too many primitives, and ESS
# James, 2026-10-30, sending ESS-spec-v0.1.0, Signal_to_Noise1 and Associative_Lattice (kept: _archive/imports/2026-10-30-uploads/):
# "non-linear / input, which can be any input, any data packet, then the system / way to many primitives i feel like / the data needs to flow
# into the /input and then moved to the output one by one." Then, on the coder's three pipe routes: "both, one per system using the server.js
# as a ingest, from the input folder, with the intent as a flag after the command. / and then orchastrator/cos using raid as the routing, for
# systems, load balancing, and agents"
#
# RULE C decided (his): every system has one door, both halves, served by its own server.js:
#   - an input folder: any data packet dropped there is ingested by the system's server.js, one by one, in order; the three routes
#     (GET pipes, GET pipes/:name?since, POST pipes/:name) are the same door over HTTP; /input takes any packet, /output gives results one by one;
#   - each packet carries its intent, given as a flag after the command (READING TO CONFIRM: `<command> <packet> --intent "<what it is for>"`,
#     and the intent travels with the packet and is recorded with it);
#   - COS (the orchestrator, MG_D5) routes between systems with RAID: which system, which agent, and the load (CS11, MG23).
#   Stands on: his SNR Passthrough (INPUT → plugin chain → OUTPUT, POST /snr/input, every stage optional and reorderable) is already this
#   shape for one stage; it becomes the template of a system's door.
#
# "way to many primitives" — the coder's census, his call: CIE-EG names a registry, roads, a gate, gaps and 13 ledger entry kinds; the Emerge
# language adds compartment, component, kind, template, hook, wire, signal, constraint, boundary, record, gap, promote, whatif, spawn; SISO and
# WARP add Event, Gate, Axiom, Stream, StreamLog; Nexus keeps 73 node types (lib/node-schemas). His ESS (End-State Signal v0.1.0) has five:
#   WRITE (a function hashed at write time) · BIND (a role to a hash) · CALLTO (a signal to a hash or a role) · RESOLVE · UNRESOLVE.
# They are the same kernel as CIE-EG under other names: WRITE = register, BIND = road, CALLTO = emit through the gate, RESOLVE = deliver,
# UNRESOLVE = a gap. The coder's recommendation, TO CONFIRM: ESS's five are the kernel; everything else is a function registered as a hash,
# i.e. a library, not a primitive. That is the reduction he asked for, from his own spec.
# The coder's review of ESS v0.1.0 (his to take or leave):
#   1. Short hashes: 7 hex characters is 28 bits. The store is append-only and keeps every version, so the odds of two functions sharing a
#      short hash reach one in two at about 19,000 functions. The full SHA-256 should be the identity; the short form display only, lengthened
#      when ambiguous, as git does. ("69fn332" is not hex; cosmetic.)
#   2. A hash pins code, not behaviour: a function that calls `callto:gate` behaves differently after gate is rebound, with the same hash.
#      Only hash calltos pin behaviour; the spec should say so.
#   3. BIND is power: any callto can rebind any role, including the roles that load plugins, so every plugin is effectively root. §1.4
#      protects the registry only. A capability per role (who may rebind it) keeps the non-linear property without that risk.
#   4. Adaptive I/O: a plugin widening its own contract because its output goes unresolved can turn noise into signal by redefining it.
#      A CONTRACT_UPDATE should be a proposal that passes a test (or him) before it binds.
#   5. Replay uses `ts` (the clock); two binds in one millisecond, or a clock change, reorder history. A sequence number, as in Emerge's
#      ledger, makes replay exact.
#   Structural noise (§8: noise = what the kernel cannot route) is the strongest idea in it: objective, content-free, and it pairs with the
#   content SNR in Signal_to_Noise1 (snr.js) as two different measures, kept apart.

# ── ADDENDUM 2026-10-31 — RULE E: every piece traced to its origin; RULE F: phased only (his); what is missing, measured ──────────────
# James, 2026-10-31: "Spec it all out. go through the .phases. and spec out everything that is a module, capability, or new component? that
# way we can have every component traced to its origin, and each piece tracked also. like it all builds from the origin as a foundation/core
# like the system.js, which needs the config. map all of whats missing from all of this, to the architecture spec and genesis spec." ·
# "how about anything new, spec, any changes, fixes, or additions is phased only." · "like what if we use spec ids and types, then have a
# queue/library for specs."
#
# RULE E (his; the reading of his system.js as the skeleton's lib/system.js is the coder's, TO CONFIRM): every code file traces to its origin.
#   origin = the system skeleton (genesis 1.5.0, cos/archetype/nexus-system): config → lib/system.js (schemas, store, ledger and bus, node
#   index, listener, heartbeat) → server.js and cli.js → components → UI. Each file fills a slot of it or is a component under it; each is
#   owned by a spec module with an id and a type (<type>:<system>:<slug>); each module is built by a phase. Specs are one library
#   (docs/SPEC-REGISTRY.spec, given ids and types) and the work one queue, foundation first. Spec: idearium/spec/spec-library.spec;
#   map: docs/2026-10-31-spec-everything-phasemap.spec.
# RULE F (his): nothing is built outside a phase. Anything new, every spec, change, fix and addition is a phase of a map, with its spec and
#   blocks; a code change outside every phase is reported (MOD-SL-PHASED).
#
# What is missing, measured on main 0.60.320 (a one-off trace; MOD-SL-TRACE makes it repeatable):
#   RULE A behaviour schemas ......... 0 systems have <system>/schemas/behaviour.
#   RULE B .benchmark nodes .......... 0 .benchmark files.
#   RULE C the door .................. 3 systems have an input/ folder; 0 have the pipe routes (addendum (c)'s census stands).
#   RULE D the dependency gate ....... 0 .dep files.
#   RULE E origin trace .............. 1,876 code files: 233 (12%) owned by a spec module, 1,028 (55%) in a phase, 203 (11%) both, 818 (44%)
#                                      neither. No system boots from the skeleton's core (lib/system.js): 0 of 13.
#   RULE F phased only ............... not checked anywhere yet (SE5).
#   Skeleton slots missing:
#     idearium      server.js, cli.js, event-taxonomy.js
#     clear-glass   server.js, cli.js, config.js, event-taxonomy.js
#     cortex        server.js, cli.js (boot.js is its server)
#     architect     server.js, cli.js, compartment.json, event-taxonomy.js
#     orchestrator  server.js, cli.js, config.js, compartment.json, registry-components.js, schemas/index.js
#     cos           server.js, cli.js, config.js, compartment.json, registry-components.js, schemas/index.js
#     ollama, loom  cli.js, event-taxonomy.js
#     versionium, intelligence   cli.js
#   The reference system breaks its own axiom: Guardian keeps 12 JAA tables with no node files (genesis ALL_DATA_ARE_NODES), indexes 10 of
#   the 12 node types it writes, and writes twice outside its folder (guardian/spec/guardian-nodes.spec).
#   Diagnostic records findings (16 kinds), beats, pulse, causality, heal attempts and a wire report with no schema (NC0 schema rule;
#   diagnostic/spec/diagnostic-schemas.spec).
#   The handshake reports 0 routes for systems that publish components[] (docs/system-doors.spec MOD-DOOR-HANDSHAKE).
# Mapped 2026-10-31: docs/2026-10-31-spec-everything-phasemap.spec (SE1-SE6), docs/2026-10-31-system-doors-phasemap.spec (DO0-DO5),
#   guardian/spec/2026-10-31-guardian-nodes-phasemap.spec (GND1-GND4), docs/2026-10-31-diagnostic-schemas-phasemap.spec (DSC1-DSC4).

# ── ADDENDUM 2026-10-31 (b) — RULE E corrected by him: the origin is server.js ───────────────────────────────────────────────────────
# James, 2026-10-31: "system.js i meant server.js". RULE E above read his "like the system.js, which needs the config" as the skeleton's
# lib/system.js; that reading is superseded (kept, §0.3). RULE E, as he meant it: every code file traces to its system's server.js, which
# needs the config — config → server.js → the registry → components → UI. A file traces when its system's server.js reaches it (the
# require graph from the door, or a registry component the door mounts). Six systems have no server.js and so no origin yet: idearium,
# clear-glass, cortex, architect, orchestrator, cos (docs/2026-10-31-system-doors-phasemap.spec gives them one). "0 of 13 boot from
# lib/system.js" stays true but is no longer a gap against his rule; the boot core is the coder's suggestion, to confirm (DO_D2).

# ── ADDENDUM 2026-11-01 — RULE THE_AGENT_CLI: one command line for agents, a mode per agent, built live from every system's command nodes ──
# James, 2026-11-01: "just give the copilot the ability to update. wait, what if we create a cli, literally for the agents to use, a mode made
# for each of them, dynamic, and spectific in relation to them. give them as much power as possible. connects to each system using the
# commands, then each command index for each systems database that the server.js uses with the command nodes. that way it updates when any of
# the systems do. add what of that is missing to genesis and architecture spec."
# What exists (read, not assumed): each system's command nodes (<system>/data/nodes/command/*.command, indexed in its node database); the
# genesis server.js builds its routes from them (cos/archetype/nexus-system/server.js); GET /commands on guardian and ollama
# (docs/command-index-per-system.spec); the one command table (idearium/cli/route-commands.js) behind nexus.command; procedures (PD1) give
# copilot the update (`procedure run update-nexus`, his yes at the confirm step).
# The rule, as his design (the cut into three parts is the coder's):
#   1. THE INDEX IS THE SYSTEM'S. Every system's server.js serves GET /commands from its own command nodes (the same index its routes are built
#      from), with each command's route, args, capability, owner component and personOnly. Genesis gains this route, so every system built from it
#      has it; a system without it is a gap the system-check names. A new command node changes the index; nothing else is edited (§5.15, §10.2).
#   2. THE AGENT CLI READS THEM LIVE. One CLI for agents asks each system's door for its /commands (through the registry's ports, never their
#      files) and merges them with the one command table: every command any system has, the moment it has it.
#   3. A MODE PER AGENT. Each agent's mode is that live set filtered and ordered by the agent's own scope (its hat's tools, its system, its
#      trust), "as much power as possible": everything a person can run, except a row marked personOnly, which is held for him (MG-006).
# Map: docs/2026-11-01-the-compartment-phasemap.spec CP3a (part of CP3, one terminal one CLI). Not built yet.

# ════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
# ADDENDUM 2026-11-03 — boundaries: one door per system, COS the orchestrator (his decisions, in his words; recorded, not yet built)
# James, 2026-11-03: "Okay. I’m overwhelmed. This is a shit show. That’s why boundaries need to exist. Cli and API routes through the component
# registry like the ui. All of this needs to update the genesis spec and architecture spec"
# Every decision below is his, said on 2026-11-03, with its record in docs/2026-11-03-registry-per-system-phasemap.spec (PL_D1–PL_D13) and AXIOMS §5.16.
# 1. THE DOOR. "No component registry is the spine." · "The drawbridge is the the component registry, which is also the event bus, and
#    interaction contract and bridge into the compartment." · "Cli and API routes through the component registry like the ui." Each system has
#    one door: its own component registry. Its CLI, its API routes and its UI all go through it.
# 2. PER SYSTEM, SOVEREIGN. "No component registry is per system. That needs to be implemented" · "And enforce that. … It’s fucking sovereign."
#    · "Each system is sovereign. It is responsible for its own data, its own modules. Its own commands, lib is not a directory for anything that
#    a system uses that it does not have within its own directory. Each system needs to work independent of the system." · "Nothing a system
#    needs lies outside of its own boundaries, beyond another system. Like Idearium needs Guardian, right? But I could slot another system in
#    its place to use. It's not hardwired, it just uses the API routes and the CLI server". No central registry (AXIOMS §5.16; the ratchet
#    lib/registry-sovereign-check.js holds today's 12 central callers and 22 Loom maps from growing). "Not loom. Never said loom. Loom is going
#    to be removed" · "The lib folder is not the component registry."
# 3. THE PROCESS. "the server.js is the process for each system. It’s what cos manages. The spine and component registry for each system routes
#    through there. Cli and api."
# 4. THE SYSTEM REGISTRY AND COS. "Then the system registry is for connecting the component registries. Cos and The orchastrator uses that to
#    orchestrate." · "Cos is the orchastrator now. That’s the point. The reason for the sandbox is to seperate the systems." · "Cos is meant to
#    be the orchastrator complelely. Replace autopilot." · "Cos ui stays the cos ui. It’s already for ochastrating." · automation: "It’s in the
#    orchastrator." (its AE phases follow the orchestrator to COS — the coder's reading, to confirm).
# 5. DUMB COMPONENTS. "Yes so each component can be dumb, and agnostic at some point." · "Yes. This reduces the complexity for each
#    complement." A component takes its input and returns its output; the door checks the caller and the contract, carries the events, routes.
# 6. SANDBOXED, NOT VIRTUAL MACHINES. "I just want them to be isolated from each other. This should make the system easier to manage but give me
#    more control over resource usage and limits." Each system an ordinary process in its own sandbox (its folder, its code, no other programs
#    unless allowed, its limits), on his 16 GB machine.
# 7. ONLY CHANGES. "I just don’t want the versions to be bigger than only the changes." · "Look at versionium. It’s meant to record changes."
#    Snapshots and versions are Versionium's, recorded as changes, through its routes.
# 8. EVERY PHASE A DAG. "Okay we also need to clean the phases at some point. Add to the Claude.md. That every phase needs a dag."
# 9. THE TEMPLATE. "Look at iseariums template for a new systme" — idearium/spec-engine/templates/architecture-spec.template.yaml (his,
#    2026-10-05 → 10-17) is the shape each system is rebuilt toward; it already says "the registry is the interaction contract, the event bus,
#    the queue, the dependency graph, the wiring harness and the spine" and "hardcoded has to earn its place".
# Measured on 2026-11-03, against 1–3: 6 of 14 systems have a server.js COS runs; 11 have their own registry, 4 serve it themselves, 7 also send
# it to the old orchestrator's central registry; in none is the registry the event bus; 152 places reach past a registry into another system's files.
# Still his, not decided (do not build on a guess): whether .nex names a snapshot in Versionium or drops out; the TV shell (its own thing, or
# gone); one source for registry, contract and events (the template lists three files); the template's "what every system uses is the kernel's"
# against "lib is not a directory …"; where the .cos sits in the tree; network isolation; the qcow2 virtual disk's future.

# ════════════════════════════════════════════════════════
# ADDENDUM 2026-11-14 — the operating system he wants "at some point": dumb components, data that makes them dynamic, chunks shared and woken
# when relevant (his direction, in his words; recorded, not built, no phase yet). Also in genesis.spec's proposed 1.6.0 block.
# James, 2026-11-14: "this is how i want my operating system at somepoint"
# 0. NEVER A MONOLITH. "It can't be conglomerate. Like, it cannot be one clump. It cannot be a fucking monolith. That's the whole fucking point.
#    Clear lines of separation." · "an interdisciplinary OS" · "I'm learning as I go, so I'm fixing the architecture as I learn." What makes it
#    faster: "Each component dynamically routed on … not just running the entire application, but running it in chunks" and "using similar
#    components across the entire system … because the overlap".
# 1. THE RULE. "components are static and dumb. the cie-eg and drawbridge makes them agnostic. config and node based memory structure and
#    database tables makes it dynamic." · "behavior is the component, values are the configs." Extends 2026-11-03 §5 (dumb components): a
#    component is stateless behavior (same input, same output, it remembers nothing); what changes lives in config, nodes and tables. The
#    contract joins them: it declares the values a component takes, and the gate refuses what it does not. Different values → config;
#    different logic → another component or a strategy the caller names.
# 2. DATA IS GATED LIKE CODE. Where data drives behavior the data is the program: config and nodes carry contracts, are checked at the gate,
#    and every change is ledgered. (The coder's addition, agreed by him: "yes, add it".)
# 3. THE SUBSTRATE SEES THE RUNNING SYSTEM. "can we hook the node.exe instances into the service? i want emerge.exe to eventually do that. hook
#    into the substrate" · "substrate -> process -> subprocess?" Running processes enter docs/substrate.spec's one graph as Blocks: system
#    —runs→ process, process —spawned→ process, process —loaded→ module, module —requires→ module, each edge with evidence (read from the OS:
#    executed). A module is code inside a process, not a subprocess. Today node.exe is matched by its command line; emerge.exe announces itself
#    by its heartbeat (lib/pulse). Needs: the substrate's kinds gain `process`.
# 4. CHUNKED, WOKEN WHEN RELEVANT. "you can chunk each systems processes. that would optimize performance. like each component a chunk that can
#    be routed to when relevant so the system doesn't need to run the entire system as a whole. using the drawbridge as the event bus, hooking
#    into cie-eg." The registry knows which chunk answers an interaction; the drawbridge's event gate holds the event while an asleep chunk
#    wakes; the gap ledger records misses and slow wakes. COS's onDemand + idle reaper already do this per system; this is per component.
#    Chunks cost (a process is ~30–50 MB and a cold start), so boundaries come from substrate evidence: heavy and rare → its own process;
#    small or hot → a lazy-loaded module in a warm process.
# 5. SHARED CHUNKS, ISOLATED CONFIG. "chunks would focus on the overlapping components, and share across the entire system" · "then can use a
#    isolated config for using it differently per process". High fan-in components are chunked once: heavy or stateful → one service through
#    the drawbridge; small and stateless → shared code. Each caller's config travels with the call (the handshake names its profile), namespaced
#    so one caller's values never reach another. The higher the fan-in, the stricter the contract's versioning (blast radius).
# 6. ONE COMPARTMENT, LAYERS, GATES BETWEEN THEM — AND THE WAY IDEARIUM BUILDS. "the compartments in idearium need to be synced with the cos ui
#    compartments, should be the same compartment with a different lens" · "they need to be the same, but different layer of architecture" ·
#    "then they just need a gate" · "gates between each layer. the drawbridge … each system has its modules, each module its components, each
#    components its node, each component its primitives. im layering everything. then pipeline can be each layers components also." ·
#    "what about reusing the gate? gate.eg if its identicle?" · "I want that to be the way idearium builds."
#    - One identity per system: compartment.json's root id (nexus.<system>). Today each layer names its own (cos.nexus.<x>, nexus-self-<x>,
#      repo.nexus.<x>, measured on all 12 systems 2026-11-14); each layer points at the root id instead: runtime (COS: process, memory, wall,
#      health), build (Idearium: repo, phases, snapshots), data (nodes, index, ledger).
#    - A gate between every layer, at every level: system → module → component → node → primitive. Each layer is also a pipeline of its own
#      components, so a failure or a bottleneck is located at its layer and step.
#    - One gate, reused: gate.eg is behavior; its strength is config per level (full handshake between systems and compartments: identity,
#      permission, contract version · contract shape between modules and components · checked at compile time for nodes and primitives,
#      lang/cie/check.eg). It reads the same contracts lang/cie/contract.eg parses. A check that is truly different is a named check the config
#      switches on, never `if level == X` inside the gate.
#    - Idearium builds through the gates: before a build snapshots or indexes, the build layer asks the runtime layer through the gate whether
#      the compartment can carry it (memory against COS's baseline); a no holds the build with its reason. Found 2026-11-14: a whole-tree build
#      appears to have taken Idearium down mid-build, and the pipeline then read "no build of CS12_the_mover_is_proven has been started here"
#      (unconfirmed until his log shows the exit).
#    - Gates were designed for separation and performance (his correction: "the gates are for performance, not security"); identity and
#      permission checks make crossings costly for what does not belong as a side effect.
# 7. THE SYSTEM WATCHES ITS OWN ARCHITECTURE. "nexus monitors its own architecture. Supposed to with the intelligence system. Imagine cos being able
#    to do that. Patterns, gaps, friction, tension, deviation, etc." The intelligence system (intelligence/, BaselineMonitor: sigma, slope,
#    friction, gap latch) reads the substrate and the gates' ledgers: patterns (what recurs), gaps (a crossing no contract covers, a miss at a
#    gate), friction (slow or refused crossings), tension (layers that disagree: COS says down, Idearium says building), deviation (sigma from
#    a measured baseline; deltas for gaps). COS already judges memory by sigma against this machine's baseline (supervisor.js memoryJudge);
#    the same reading applied to every gate and layer is COS watching its own architecture. It reports to the mind (copilot); it does not
#    become a third thinker.
# Still open (his): which chunks first; whether shared services live in COS or in a system of their own; how far emerge.exe replaces node.exe.

# ── ADDENDUM 2026-11-17 — the request lifecycle (his) ───────────────────────────────────────────────────────────────────────────────────────
# James, 2026-11-17: "input into nexus goes to raid. creates a input node … then creates a dependancy graph of whats needed to fullfill the
# request creating a contract as setting is as the end state of the compartment. the dag is conditions needed in order to complete the
# request. basically no or i dont know isn't a anwser. … query nexus first, check the component store before building anything … gates hold
# context, and persistence, nodes to maintain data after restarts, cortex is the bookkeeper for all data architiving to query." · "wouldn't
# raid be the bridge?"
# How a request moves through the architecture, at this spec's level (the stages, L0–L14, are in raid/spec/2026-11-17-raid-request-lifecycle-phasemap.spec):
#   surface (CLI, cos.exe, Clear Glass, copilot) → RAID (Cortex) keeps the .input node → RAID opens a loop and a compartment (the work
#   surface) → drafts the DAG of what is needed (its conditions) → sets the contract (v2) as the compartment's end state → each DAG node is
#   answered from Nexus first (component store, Cortex memory, the lattice, each system's door), then outward, then him; a missing capability
#   becomes an Idearium build; nothing ends as "no" or "unknown" → RAID decides and delivers each step (RAID is the bridge: one door knows each
#   agent's kind) → gates hold context and persistence; nodes survive restarts; Versionium snapshots and the rewind engine restore → the
#   fill index records what filled each need, from where, when → Cortex books every record for query.
# Each system keeps its own data (his, 2026-11-17); RAID reaches every system by its route (§5.9, §5.16); Cortex is the bookkeeper (2026-11-09).

# ADDENDUM 2026-11-19 — nexus:// names, not ports: each system's addresses are its own metadata, RAID routes by them (his; convention recorded)
# James, 2026-11-19: "this is why we need to use nexus:// for each system instead of a port so we multiplex. we can also use that with raid
# for the routing, each new system in cos could have a setting that saves into the .spec data store for the meta data that raid can read can
# as well, so nothing is hardcoded. that way raid knows where to route, then have the naming convention saved to the genesis spec and my
# architecture spec." · earlier (2026-11-18): "What about instead of ports, we use: nexus://guardian nexus://idearium"
# What showed it (0.60.591): Clear Glass answers health on :7704 (its nexus-wire module) and commands on :7702 (its bridge); COS guessed the
# command address from the health address and Open UI went to the wrong one.
# THE CONVENTION (proposed for genesis 1.6.0, applied in part by 0.60.591):
#   - a system is named, never numbered: nexus://<system> is its main surface; nexus://<system>.<surface> a named one (cmd, ui, events, wire …).
#     A path follows as usual: nexus://idearium/api/phases/next · nexus://clear-glass.cmd/cmd.
#   - each system declares its own addresses by name, in its own data: today runtime.process.addresses { <surface>: <url> } in its compartment
#     (Clear Glass declares cmd first); the target is its .spec meta (address: nexus://<system>, addresses: { … } in place of port:), written by
#     COS when a system is added or imported, so the address lives in one place, the system's own.
#   - one resolver turns a name into an address (COS's addressOf, 0.60.591); no caller holds a port. RAID reads the same metadata to route a
#     request to the system and surface that owns it (the SW6 wires through RAID), so RAID knows where to route and nothing is hardcoded.
#   - multiplexing: one name, many surfaces and transports; a system can move port, pipe or host and only its own declaration changes.
# NOT YET (mapped): the .spec meta fields and COS writing them at add/import (SC4 builder); RAID reading them; retiring the hardcoded port
# tables (cos/automation/engine.js SYSTEM_PORTS, lib/nexus-client ports, orchestrator.config.json ports).

# ── ADDENDUM 2026-12-04 — the day's laws and decisions, his (AXIOMS §3.5, §5.17, §5.18, §7.8, §8.8, §11.5, §16.8, added the same day) ──
# James, 2026-12-04: "like can you take everything from today and update the genasis and architecture specs and the axioms in the docs and maybe
# clean it up a bit." What his words of the day change here, each with where it is mapped. The quotes are his; the wording is the coder's.
#   - The smallest unit first (§3.5). "like a constaint field is also the smallest representable unit of something. first principles and
#     builds the core file. then each addition is a new file that builds from that. each one a new module and file." · "every component is
#     broken down as much as possible." A system starts as its core file (deterministic, immutable); every addition is its own module in its
#     own file built on the core. SMALLEST_UNIT (one component = one file = one intent) holds, and now orders the build.
#   - The gate is the file (§5.18). "the "gate" in this context would be a litteral seperation each component thats why per file." · "any edge
#     between where something ends and something new begins is a contraint field. what defines something. each file." A component's boundary
#     is its file, judged once at build; replace a component and what holds it adapts.
#   - Kinds (emerge.adaptive.spec AD9, AD14, AD2; 0.60.690-0.60.693). A box file's first box declares its kind, and emerge.exe opens it by
#     that kind. A kind is one plain file, emerge/kinds/<kind>.eg, whose name is the kind's name; the core is emerge/kinds/core/. Delete a
#     kind and nothing breaks. "i want kinds to modular and disposable. thats optimimal for every layer."
#   - Systems announce themselves (§5.17; PR3, PR4, PR6). "heartbeat and pulse dude... each system uses that to anounce itself." · "i want
#     to make systems can be deleted or moved without needing to be coded to account for it". The beat goes to the supervisor, as one packet
#     or through the CLI (the pulse), a method per system; it carries the metrics the system's settings name and quickens on deviation. The
#     supervisor keeps a tiny ledger, one line per system; bpm is the stability; a system's last emission is its baseline. Supersedes the
#     pulse to the Orchestrator and the diagnostic as the hearer (kept, §0.3).
#   - The supervisor is the service manager (his "yes like the superviser would be the service manager right?"), and the supervisor becomes
#     the orchestrator: "its what manages each system. new systems added to cos like vmware." Direction: "i want this to turn into an
#     operating system at some point." (CA9 b, docs/2026-11-02-cos-the-application-phasemap.spec.)
#   - Ledgers, not logs (§7.8). "each exe would have the event ledger like cie-eg." · "logs: ledger.eg why logs over ledgers?" One format,
#     CIE-EG's; each executable carries its own and only what it needs ("each emerge.exe would only have to use what is needed").
#   - Every measure against its own baseline (§11.5; emerge/emerge/field/wave.eg). "the center of the interaction points of oscillation":
#     sigma is deviation from it, delta the gap past its band, learned over time.
#   - A spec of every part: identity (kind and file name), context (history and relationships), intent (what it does and serves); design and
#     build axioms editable; human endpoints as simple and powerful as possible (raid/spec/2026-11-14-idea-hub-phasemap.spec, 2026-12-04).
#   - The pipeline (step 2 of his order): branches as if/then and what-if, counterfactuals for experiments, cause-and-effect chains and
#     feedback loops; RAID as the agnostic engine that runs any pipeline for any system at any level; steps that can be macros. Readings to
#     confirm (docs/2026-11-08-pipeline-canvas-phasemap.spec, 2026-12-04).
#   - Names come from him (§16.8): "i hate when you name the primitives this is supposed to maintain architectural consistency from my mind."
#     New requests are measured against what was built before (§8.8): "i don't always want what was built."
# Not yet built, said: the beat as one packet (native Emerge has no datagram yet), the supervisor's tiny ledger, a ledger in every executable,
# the service layers each carrying their own code. Tidied here: nothing removed; the earlier pulse wording stands, superseded by this addendum.

# ── ADDENDUM 2026-12-10 — consolidated: the core, fields and kinds, relational fields, the one workflow, map and terrain bridged (his) ──
# James, 2026-12-10: "can you consolidate all of this. and update the specs. think we could potentially have it so you change the spec and it
# changes the project. map and terrain bridged". This one addendum replaces the day's two (the first, and "(b)"), merged and ordered; every
# quote of his is kept verbatim, nothing of his removed. The readings are the coder's; each marked "to confirm" is his to settle.
# Where each piece is mapped: genesis.spec ADDENDUM 2026-12-10 (a new system's shape); warp/spec/warp-2.spec ADDENDUM 2026-12-10 (the
# field graph); emerge/emerge/spec/emerge.adaptive.spec ADDENDUM 2026-12-10 (kinds); docs/2026-12-04-spec-compiler-in-emerge-phasemap.spec
# ADDENDUM 2026-12-10 and SE1, SE6, SE7, SE8, SE9; IH1, RAID10, GH1, GH5, RN2 (expanded 2026-12-10).
#
# 1. The core is the load-bearing structure; the shape and the field.
#    "the core is only what everything else depends on. the core is the load bearing structure. The contraint field. every core for each
#    project is the load brearing primitives that define the structure of the project. the field is what builds each layer, each upon the
#    last." · "this needs to be in the architecture spec not genesis." · "the genesis spec is only for a new systems. a contraint for the shape of the structure, then the field is what builds or
#    synthesizes" · "specs, schemas, templates, define the shape of the structure of the field. the field is what makes everything dynamic.
#    like giving creativity a structure." · "emerge should be enforcing crf-cie-eg."
#    Reading: a core holds only what everything else depends on; what only some parts use is a layer on it. Specs, schemas and templates are
#    the shape (what must be there, where it goes, what a filled part must hold); the field moves inside it, filling, synthesizing, adapting,
#    each layer on the last. Genesis is the shape of a new system, and the default schema (SE1). Emerge refuses what is not CRF-CIE-EG at its
#    edge rather than converting it (where first: to confirm).
#
# 2. Fields, edges and kinds: how Emerge works.
#    "that is how emerge works. should be atleast. the relationfield is for the relationships between contraint fields. contraint fields are
#    structured fields defined by their edges. like nodes" · "nodes should be fields. edges defined by constraints. core would be defined by
#    kind which could be anything. which replaces kernals engines and runtimes"
#    Reading: a node is a field; a constraint field is defined by its edges (its boundaries, "where something ends and something new
#    begins", 2026-12-04). An edge is defined by constraints: what must hold between the two fields it joins. The relational field is the
#    relationships between constraint fields, each measured against both sides' baselines, its cause typed, written as a WARP 2 link. A
#    core is defined by its kind, and a kind can be anything: a kind replaces a kernel, an engine and a runtime.
#
# 3. Relational fields, not gates.
#    "relational fields replace gates, which would make them completely fluid and adaptive. not static boxes." · "we stop using gates. we use
#    relational fields" · "im bridging the architecture of each layer together."
#    Reading: the boundary belongs to the field, the relationship to the relational field; nothing is a gate. What Nexus calls a gate today
#    (gate_in / gate_out, SE7, SE8, DB29) is read as the relational field it stands for; a relational field relates deterministically from
#    the constraints first and asks a model only where they do not decide (the coder's caution, to confirm). The laws naming gates
#    (AXIOMS §5.18, CLAUDE.md) are not yet rewritten.
#
# 4. Nested: cores, components, primitives, functions.
#    "the file tree would be the project name creates the name of the ciore file <projectname>.eg is the core. the core is the primitives that
#    define the shape of the structure of the field, then each field for each layer is gated, each new field would be a new block in the
#    spec, like a module, each component for each core stays with the core. each core is a bundle of its components, then each component is
#    a bundle of its primitives, the a bundle of each function, gated and use the core as a warp 2 field. -> each core is a new contrant
#    field, like a new module?" · "what about making the ability to define those like how js has error logging? like you enable it and its
#    like a nesting doll, like it creates the seperate files, and dependancies."
#    Reading: <projectname>.eg is the core; each layer a field, each new field a new block of the spec, a module; core, components,
#    primitives, functions each a bundle of the next; the core a WARP 2 field over them. A component that grows its own parts becomes a core,
#    its own constraint field, nested in its parent (his question "each core is a new contrant field?": yes). One switch, like turning on
#    error logging, makes each layer its own file with its dependencies written (uses / used_by, as emerge/emerge/lang/cie/js/chunks.eg reads
#    them). Settled, his 2026-12-10: "no the compartment is for cos. the system.eg file is meant to be the core. the former server.js" —
#    <system>.eg (the project's name) is the core and replaces server.js; compartment.eg is COS's, the compartment that holds the system for
#    COS to supervise, not the core. This supersedes genesis PROPOSED 1.7.0's THE_CORE_IS_THE_COMPARTMENT ("<system>/compartment.eg").
#
# 5. One workflow, through WARP 2.
#    "inpuit runs through warp 2. intelligent gates but as relational fields as a gate, saves progress and data to compartment, and loggs to
#    warp chain. step one log idea to a new build compartment. compartments linked to requests. ... step 2 send to raid ... step 3 raid runs
#    a intent mapped to a method (framework, macro, command, etc.) ... step 4 saves" · "The idea from idearium, gets analyzed and sent to the
#    next step in the workflow, can be anything, in this case would be the spec compiler." · "modular by desine. would give warp 2 a cause." · "this needs to be
#    written down. this is huge." · "mirgrating ideariun and emerge." · "idea -> spec workshop in idearium rebuild for emerge entirely"
#    Reading: the input is WARP 2's root link; each step a link, a relational field between each two, each step's progress and data kept in
#    the request's own build compartment (persistence). (1) the idea logged into a new build compartment linked to the request; (2) sent to
#    RAID; (3) RAID runs the intent mapped to a method; (4) saved. What follows an idea is whatever its analysis says; here, the spec
#    compiler, whose workshop and compiler are rebuilt in Emerge, the screen in EmergentGraphics. Built in part: Copilot's words logged in
#    Idearium first, the compartment from genesis, his yes, the pipeline (raid/pipeline/run.eg, 0.60.761). Open: native Emerge cannot yet
#    wait on a person or call the host; a live workshop needs both.
#
# 6. Map and terrain bridged: change the spec, the project changes.
#    "think we could potentially have it so you change the spec and it changes the project. map and terrain bridged"
#    Reading: the spec is the map, the project the terrain, and they are one thing read two ways (genesis PROPOSED 1.7.0, ONE_FILE_MANY_FACES).
#    A change to a spec's field is related to the project's fields it constrains and emitted into them (SE9, what is determined emitted); a
#    change in the project is read back into its spec (as chunks.eg reads a file's parts and relationships; the check "spec matches code",
#    cos/spec/check-catalogue.spec CK-086), so neither drifts from the other. Each crossing is a WARP 2 link with its cause. To confirm:
#    both ways, or the spec leading and the project only reported back.
#
# 7. Each system's part.
#    "cortex for memory systems, graphs, and knowledge." · "cos for compartment" · "intelligence system should integrate into raid. for the
#    reasoning and decision making. the hub for contracts, routing," · "versionium iteration, versioning, and system backup" · "remember
#    with idearium for ideas" · "then raid could have a ui for the routing per system, intents per system, methods, commands and frameworks
#    per intent." · "also need a ui for the ideas so i can see them."
#    Reading: Cortex memory, graphs and knowledge; COS compartments; RAID reasoning, decisions, routing, the hub for contracts, the
#    intelligence system part of it (his 2026-12-09: "raid is the reasoning, routing, decision making system"; RAID4); Versionium iteration, versions, backup (the changelog its own, from a .framework he edits: RN2);
#    Idearium ideas (its screen: IH1); RAID's routing screen (RAID10). Copilot pulls a repo or uploads a zip into a blank COS compartment and
#    Idearium, and pushes, through RAID (GH1, GH5).
#
# 7b. Three projects, one architecture.
#    "this is paradigm shift right? look at emergence, emergentgprahics, and emerge. like with those we have adaptive ui," · "emerge, adaptive
#    code" · "emergent graphics adaptive ui" · "emergence is the adaptive application framework." · "Everything is a zip that builds from
#    that core: each kind is a new domain, contraint for the edges of the nodes, the fields as nodes, kinds, faces, even how you interact.
#    Take a zip out and what it did is gone."
#    Reading: Emerge (adaptive code), EmergentGraphics (adaptive UI) and Emergence (the adaptive application framework) are the same
#    architecture at three levels; in Emergence each zip brings a kind, a new domain, its fields as nodes and the constraints for their
#    edges, and the core relates them. Their own specs say so (Emerge docs/the-core.eg; EmergentGraphics egx.spec and
#    apps/emergence/spec/emergence.map.spec, ADDENDUM 2026-12-10). The coder's view, asked whether it is a paradigm shift: one model at every
#    layer with cause tracking built in is not a pattern the coder knows elsewhere (live systems, constraint layout and plugins each exist on
#    their own); proven when the field graph runs under all three, not before.
#
# 8. Also said. "proper uui right?": crypto.randomUUID maps to an RFC 4122 version 4 UUID, not uid(); core or layer, to confirm. Said and
#    withdrawn the same moment: "what about using the intelligence system for the learning. wait".
#
# What Emerge has today (read 2026-12-10): the parts, not yet joined. narrow.eg: nodes with their own boundaries, edges checking a pair (over
# values inside one program). field.eg: nodes, relations and constraints inside one field. synth.eg: fields per layer, none related.
# relationship.eg: any two signals measured, not pointed at two fields. causal.eg and warp.eg: causes typed, links and expectations.
# Missing: the graph of fields joined by constraints with its relational field in the warp chain; Nexus's kernels, engines and runtimes as
# kinds; the spec and the project bridged.
# Not yet built, said: all of the above except what is named built.

## ADDENDUM 2026-12-11 — the core declares its primitives bundle; .eg as one data packet; the packet the smallest unit of batched primitives (his)
James Brooks, 2026-12-11, in order: "Okay so runtime should be broken down" · "A core defines the primitives bundle. Could be anything. Kernal
engine runtime" · "Oh man, Claude, you know what I realized is like, imagine EG is one data packet." · "The packet would the smallest unit of
batched primitives."
Context: said the day the domain tests measured .eg against every format (docs: BENCHMARKS.md 2026-12-11) and RB1 cut every program to what it
reaches (0.60.889, docs/2026-11-06-cie-eg-build-phasemap.spec RB1, RB2). Built on part 4 above (2026-12-10: "each core is a bundle of its
components, then each component is a bundle of its primitives, the a bundle of each function").
Reading (the coder's, to confirm): one structure at every scale. A core declares the bundle of primitives it is made of (RB2); a program
carries only the part of its core's bundle it reaches (RB1); the packet is the smallest batch of primitives that means something on its own:
the unit that is stored, sent, judged by CRF-CIE-EG and written in the ledger. The same unit for code and for data. Measured the same day
(messages shaped like the drawbridge's, WARP 2's, a game's; grade C): with the kinds installed at both ends, a 60-move game as one packet is
412 B (7 B a move); a binary packet of values in the kind's shape order would be 2–4x smaller than JSON; provenance (CRF-CIE-EG's form, +37 B
per text) is cheap when one hash proves a whole batch. Open: whether a primitive the receiver lacks travels by its hash (sent once, then named);
the binary form of a packet; the uuids (half of every structured .eg file today).
Then, the same day: "All layers mutate. Egx. Emergence. Emerge." Reading (to confirm): mutation, a change with its cause, is not one layer's
feature but the property of all three: Emergence (zips add domains, tools, mods, packs to a blank core; edit mode; the canvas ledger replayed),
EGX (components dropped in or out and composed; fluid and morph; scenes as editable .eg), Emerge (the compiler rebuilds itself every release to a
proven fixed point; the autocorrect's rules and the contract's words held as data; kinds dropped in; RB1). Open, found the same day: a zip can
change Emergence's and EGX's layers but not yet Emerge's own (0.60.875 open: "load lang/foreign as an actual dropped-in zip once the autocorrect
is zip-aware"); each layer keeps its own ledger, so a why chain that crosses the layers (a pixel → the zip → the component → the compiler build)
is not built.

## ADDENDUM 2026-12-12 — Nexus's shape: COS, RAID, Cortex; Loom and Architect retired (his)
James Brooks, 2026-12-11/12, in order: "cos canvas, pipepine and workflop engine need to be in raid. each as modules." · "like i want to be
able to add a system in cos ui. and import a zip like the idearium pipeline. or pull from git like." · "i want the pipeline and workflow, and
emerge, integrated better, espcially with ideariuunm" · then: "nexus: cos. Raid, intelligence becomes a module of raid. pipeline, automation
engine, canvas" · "merge cos and idearium. evventually rebuild both in emerge. like the system compartments in cos ui, also map onto the former
idearium ones." · "cortex, would have the graphs, each systems long term data. all memory, models, learning, failure modes, complete book
keeper, well organized and sorted and tracked and tagged." · "raid would merge, clearglass a module of raid?. copilot would have access to all
of the data." · "cos/superviser is nexus" · "raid is the relational field/event bus. each core connects through raid. like a module/" ·
"versionmium merges with cos" · "loom gets retiredd and deleted. same with architect system". Also, 2026-12-11: "compartment os and cos are
the same project". All logged in Idearium (raid/pipeline/idearium/data/ideas, 2026-12-11/12).
Built on: 2026-12-04 ("raid is the reasoning engine. it all routes through it" · "its the hub") and part 4 above, 2026-12-10 ("we stop using
gates. we use relational fields"; every core already hooks into raid/core/field.eg).

Reading (the coder's, to confirm), three systems:
  COS = Nexus itself. Its supervisor is what runs Nexus; COS and Compartment OS are one project. Into it: Idearium (its compartments and
    COS's system compartments become one list: an Idearium project is a COS compartment), Versionium (versions, snapshots, roll back: COS
    already rolls back a dropped zip, 0.60.893). Add system takes a folder, a zip or a git URL; the zip and the clone use the ingest Idearium
    has (lib/zip-ingest.js, lib/repo-git.js), so one import is a COS system and an Idearium project at once. Later: both rebuilt in Emerge.
  RAID = the relational field and event bus. Every core connects only through it. Its modules: intelligence, pipeline, automation engine
    (workflow), canvas, copilot (raid/copilot today), clear-glass (asked, "?", to confirm).
  Cortex = the long-term book keeper of every system: graphs, memory, models, learning, failure modes; organised, sorted, tracked, tagged.
    Copilot reads all of it.
  Retired and deleted: Loom, Architect.

What is there today (read 2026-12-12, from the code):
  - raid/: pipeline (.eg), automation engine (raid/automation), Idearium (raid/pipeline/idearium), copilot (raid/copilot), reasoning, core
    (field.eg, systems.eg). The canvas, the pipeline editor and the workflow pages are still in cos/ui (canvas, pipeline-editor, pipelines,
    automation). Idearium's process is RAID's process today (raid/raid.cos, :4800): moving Idearium to COS moves RAID's running process.
  - intelligence/ (648 files) began as cortex/intelligence (its own header says so). cortex/ (579) holds memory, memory-systems, gap-finder.
  - versionium/ (1,180) is its own server with changelogs every release writes (versionium/changelogs).
  - clear-glass/ (1,816) now holds Lite and the web logins' inference (CGE5, 0.60.890-0.60.892); Guardian (666) was stripped into it.
  - loom/ (399) is still used: its scanners (phasemap-map, capability-map, source-map, stub-finder, mock-data-finder) by lib/agent-tools,
    lib/loom-map.js, lib/atlas-generate.js, lib/nexus-self/systems.js and 52 test files. architect/ (118): architect/service.js by lib (hooks,
    uid, cli, contracts, nexus-self) and raid/reasoning. Deleting either breaks these until each caller is moved or retired.
  - Not named by him (to confirm where they go): guardian, inference, orchestrator (holds cos-ui-door.js), diagnostic, pillar, lib, warp,
    erosmancer, components; emerge stays its own (project boundaries, 2026-12-10).

Open, to confirm with him: "raid would merge" (merge with what?); clear-glass in RAID (the "?"); Idearium out of RAID into COS (it reverses
2026-12-04's "Idearium under raid/"); what of Loom's scanners lives on (in Cortex, or retired with Loom); where Architect's hooks and spec go.
Order (the coder's proposal): (1) Add system from a zip or git in COS, one import into COS and Idearium; (2) canvas, pipeline, workflow as
RAID modules, their pages out of cos/ui; intelligence into RAID; (3) Loom and Architect: callers moved or retired, then both deleted
(git keeps their history); (4) Versionium and Idearium into COS; (5) Cortex as the book keeper, copilot reading it; (6) COS and Idearium in Emerge.
Not yet built, said: all of it.
Answered, 2026-12-12 (his): "raid would merge" — with Cortex: "cortex. I appreciate you not assuming." So RAID and Cortex are one system:
  the field and event bus with the long-term book keeper (graphs, memory, models, learning, failure modes) inside it.
Also his, the same day: "anywhere there is something missing, or unknown, we impliment a gap. for the models, for data, for the system. track
  the gap with the gap types." The types are his, 2026-12-06 (docs/2026-11-25-break-anything-down-phasemap.spec, expanded_2026_12_06_gap_types_
  system_wide): ambiguity, uncertainty, missing dependency, missing context. Nothing missing or unknown is guessed or left as prose: it is filed
  through lib/gap-field.js report() with its type. This addendum's open points were filed so on 2026-12-12 (7 gaps, gaps table,
  location = this addendum): 2 ambiguity (clear-glass in RAID; Idearium into COS), 2 missing_context (where the unplaced systems go; how RAID and
  Cortex run as one), 3 missing_dependency (Loom's scanners' callers; Architect's callers; the types not enforced in report()).
Loom's scanners, read 2026-12-12 (loom/scanners): capability-map (the capability/consumer registry), phasemap-map (the phasemap layer),
  source-map (components, hooks, wires), spec-map (specs against capabilities), event-taxonomy-map, closed-door (built but never wired),
  dangling-report (requires that point at nothing), stub-finder (built fake), mock-data-finder (fake data standing in), wiring-gaps.
  Most of them are gap finders: when Loom goes, what they find goes into the gap field with its type, not lost (to confirm with him).
Answered, 2026-12-12 (his, in order): "Clear Glass in RAID. as a module." · "then we have emergence a sinlge ui for the entire system, built
  for the system and copilot. specced already some of this." · "Idearium moving into COS. the repo managementment, compartment controls,
  architect, spacial void, spec worshop becomes a egx compartment which runs the probam in egx withouth electron." · "Guardian an engine inside
  of Inference, until we replace it with the clearglasss native features." · "orchastrator deleted." · "pillar inside of emerge." · "warp
  renamed to warp 2, assuming it has een updated, raid module." · "lib and pillar merge as much as possible" · "raid is the core, cortex is
  above. using raid as the event bus, raid connects directory to the service one layer below cos supervuiser."
The shape, as it now stands (the coder's reading of his answers; the layers bottom up):
  service       one layer below COS's supervisor; RAID connects to it directly.
  RAID          the core and the event bus. Modules: intelligence, pipeline, automation engine (workflow), canvas, copilot, clear-glass,
                WARP 2 (renamed from warp).
  Cortex        above RAID, using RAID as its event bus: the book keeper (graphs, memory, models, learning, failure modes); copilot reads it.
  COS           = Nexus; its supervisor runs it all. Idearium and Versionium merge into it. Idearium's repo management, compartment
                controls, architect, spatial void and spec workshop become one EGX compartment, run in EGX without Electron (Looking Glass).
  Emergence     the single UI for the entire system, built for the system and for copilot (Looking Glass, apps/emergence).
  Inference     Guardian an engine inside it, until Clear Glass's native features replace it.
  Emerge        Pillar inside it; lib and Pillar merged as much as possible.
  Deleted       Loom, Architect (the system), Orchestrator: each after its callers are moved or retired.
Checked 2026-12-12: WARP 2 is partly updated (W2 synth.eg and W4 translate.eg built 2026-12-02; W1, W3 open); warp/ holds only its spec, its
  code is in emerge/emerge/field. Orchestrator is required by 47 test files, lib (16), scripts, cortex/self-heal, loom/maps, raid/reasoning,
  raid/copilot, lib/ui/brainos, and orchestrator/cos-ui-door.js serves COS UI.
Gaps, 2026-12-12 (lib/gap-field.js, location = this addendum): closed 4 by his answers (clear-glass, Idearium, the placement, how RAID and Cortex
  run). Open 11: ambiguity 3 (WARP 2's code: move into RAID or built on Emerge's field; lib + Pillar across the Emerge boundary; "architect" in
  Idearium's EGX compartment vs the architect/ system deleted), uncertainty 1 (WARP 2 updated: partly), missing_context 2 (Emergence's part
  for the system and copilot not found in emergence.map.spec; inference and diagnostic unplaced), missing_dependency 5 (Loom's callers,
  Architect's callers, Orchestrator's callers, Idearium's pages rebuilt in EGX before the move, the gap types not enforced in report()).
Then, the same day (his): "each systems core is the systems runtime. also its crf-cie-eg, the drawbridge." · "each system hooks into raids
  core, and interact through it using an interaction contract that must update with the system using the crf-cie-eg." · "cos supervises."
  Built on: 2026-12-09 (Nexus/CLAUDE.md, Sovereignty: "stop using a server and start calling through each systems core, using the interaction
  contract for direct calling" · "cos is the superviser"); 2026-12-04 ("Call the drawbridge crf-cie-eg"); AXIOMS §5.16.
  Reading (to confirm): one file per system, <system>/<system>.eg, is at once its runtime (what COS starts), its drawbridge (CRF-CIE-EG: every
  ask in and answer out crosses it, in the ledger) and its hook into RAID's core (raid/core/field.eg). Systems interact only through RAID, each
  by its interaction contract; the contract changes when the system changes, carried by CRF-CIE-EG, never edited by hand.
  Checked 2026-12-12: cores exist for clear-glass, cortex, diagnostic, inference, raid, cos, versionium (made by raid/core/make_cores.eg), but
  each runs from a Node entry beside it (server.js, index.js): the core describes the system, it does not run it. guardian and intelligence
  have no core. Every interaction-contract.json is a static file no code writes; versionium and inference have none.
  Gaps filed (6): missing_dependency 4 (core is not the runtime; guardian, intelligence without a core; contracts not updated with their
  system), ambiguity 1 (the contract a file of its own, or the core's hooks as the contract, "no second list"), missing_context 1 (the gap
  field's dedup key, domain::type::source, merged 3 of these gaps into others; their counts were reset and they were filed again under their
  own system or domain). Open from this addendum: 17 (missing_dependency 9, ambiguity 4, missing_context 3, uncertainty 1).
Then (his, 2026-12-12): "WARP 2's code: does it move into RAID, yes as a module for reasoning, and the pipeline" · "warp 2 is built into the
  core already isn't it? WARP 2 build on Emerge's field?" · "then we can use egx to create a adaptive ui that changes for each system" · "i want
  this all upading the atlas and the architcture spec/".
  Answered from the code (2026-12-12): yes. RAID's core, raid/core/field.eg, is built on Emerge's field: use "<field>/field.eg" and
  "<field>/warp.eg", carried in emerge.exe; raid/reasoning/front-door.eg, raid/reasoning/relationship.eg and raid/pipeline/backward.eg use it
  too. WARP 2's translate (W4) answers on RAID's drawbridge route /api/raid/field/translate, still served by Cortex's server.
  Gaps: closed 1 (WARP 2's code: a RAID module for reasoning and the pipeline). Filed 2: ambiguity (which of emerge/emerge/field moves: all of
  it, or Emerge keeps the field primitives and RAID holds WARP 2's process), missing_context (what each system gives EGX's adaptive UI to adapt
  to: its core, its interaction contract, its component registry). Open from this addendum: 18.
  The atlas: docs/atlases/nexus.atlas.eg, "Read this first", gained "Nexus's shape, 2026-12-12" (the wording above it kept); README.md and
  docs/atlases/nexus-atlas.md rendered from it by emerge/kinds/atlas.eg (opened with emerge/kinds/core/open.eg, built by native emerge.exe).
Then (his, 2026-12-12): "we need to start doing some contracting, some infrastructure work." · "yeah seperate the gaps."
  0.60.897: the gaps separated. lib/gap-field.js keys a gap by domain::type::source plus its component and missingVariable (pillar:gap) when
  given; a caller giving neither keeps its old key. test-gap-field 20/20. The addendum's gaps: 18 distinct keys, each counted once. Filed: the
  Clear Glass gig autofill failing in run-all (missing_dependency, this._gigSiteKey), and "contracting" (ambiguity: RAID contracts for the
  infrastructure moves, paid contracting work, or both). Open from this addendum: 19.
Then (his, 2026-12-12), answering what "contracting" meant: "no. i mean start reducing noise from nexus. that was the point of all of this." ·
  "the goal is once they're soverien, we can manage them with cos. like move them around especially. seperate them litterally." · "then we
  need raid to have the atlas for every single system, every core, every kind, every field, every world, compartment, schema, spec, template,
  every file, version, iteration, deviation, gap, everything routes through raid and its pipeline."
  The purpose of this addendum, in his words: reducing the noise. The order it sets (the coder's reading, his to correct):
    1. Sovereign: each system stands alone in its own folder; it reaches another only through RAID's core by its interaction contract, and what
       two share is a component in lib or Pillar that requires no system.
    2. Separated: COS manages the systems and moves them, literally: a system's folder can be put anywhere and COS still supervises it.
    3. Known: RAID holds the atlas of everything: every system, core, kind, field, world, compartment, schema, spec, template, file, version,
       iteration, deviation and gap; everything routes through RAID and its pipeline.
  The noise, measured 2026-12-12 (git ls-files, .js/.cjs/.eg, tests, data, phases and _archive left out): 2,013 requires/uses cross from one
    top-level folder into another, in 86 pairs. 1,340 go into lib. lib reaches back into the systems 320 times (cortex 87, cos 82, raid 60,
    intelligence 40), so lib is not yet a shared base. Out of each system: raid 942, lib 320, guardian 144, orchestrator 111, clear-glass 85,
    cortex 85, cos 76, intelligence 73, diagnostic 46, loom 34, versionium 30, inference 28. This number is the baseline (§11.5): each step of
    the separation is measured against it, toward 0 crossings outside RAID's core and the shared components.
  What RAID knows today: raid/core/systems.eg (the systems, as he named them 2026-12-09) and units for 6 systems (clear-glass, cortex, cos,
    diagnostic, raid, versionium; 839 in RAID's own). Elsewhere: the atlas (docs/atlases/nexus.atlas.eg, rendered by emerge/kinds/atlas.eg;
    lib/atlas-generate.js on Loom's scanners), kinds (emerge/kinds, 31), versions (Versionium), gaps (Cortex's gap field). COS can already
    import a folder outside Nexus (cos/manager/add-system.js), but a moved system breaks every relative require it has into another folder.
  Gaps: closed 1 ("contracting": his answer, reducing the noise). Filed 3, missing_dependency, high: COS cannot move systems apart (the 2,013
    crossings); lib reaches into the systems (320); RAID has no atlas of everything. Open from this addendum: 21 (missing_dependency 12,
    ambiguity 4, missing_context 4, uncertainty 1).
## ADDENDUM 2026-12-12 — the 2026-12-10 "to confirm"s, settled by him; the other half mapped
James Brooks, 2026-12-12: "finish the other half of the 12-10". Asked the open readings side by side, he chose:
- Part 6, map and terrain: "Both ways" (over "the spec leads, the project reported back"). A spec's change flows into the project and a project's
  change is written back into its spec; each crossing a WARP 2 link; a change on both sides is said, never merged silently.
- Part 1, "emerge should be enforcing crf-cie-eg", where first: "The drawbridge first" (over "everything Emerge reads" and "only what Emerge
  writes"). Asks are refused unless CRF-CIE-EG; source files stay UTF-8 for GitHub, editors and models. Found while mapping (the coder's): the
  JavaScript askers move first, through Emerge's own encoder program, so the refusal breaks nothing and adds no JS encoder.
- Part 2, the first kernel, engine or runtime re-expressed as a kind: "The audio engine" (over RAID's runner and lib/ the kernel), built with
  Emergence's EMG21/EMG22 so it is a kind from its first line.
Already done of the other half (read 2026-12-12): no gates in Emerge's core (0.60.872, 0.60.876); the field graph (emerge/emerge/field/process.eg,
W6); every ledger as WARP 2 links (ledger_warp.eg); the spec compiler SE1-SE11. The "Missing" line above is superseded in part by these (kept, §0.3).
What is left is mapped: docs/2026-12-12-architecture-other-half-phasemap.spec (OH1a-OH5).

# ── ADDENDUM 2026-12-13 (mapped, not built) — each system in its own folder outside Nexus, when it can be decoupled (his) ──
# James Brooks, 2026-12-13: "okay i want each system in its own folder outside of nexus. when we can decouple it. crf-cie-eg fixes the coupling
# problem". Written before any move. A system leaves Nexus when its core declares everything it stands on (Emerge's release, Pillar's pieces,
# by hash) and nothing in it reads another system's folder by path: then it is its own repository, as Emerge, Emergence and EmergentGraphics
# are (2026-12-13). Nexus keeps the tools that join them. The order and each system's readiness: to be mapped one system at a time, its
# couplings counted first (each a path into another folder), its move a phase of its own.

# ── ADDENDUM 2026-12-16 (mapped, not built) — inference a module of RAID; no server that must run all the time (his) ──
# James Brooks, 2026-12-16 (asked whether RAID should be in inference, "since its the orchastrator"): "opposite of that, inference maybe a module or raid? then it
# 't need to ba online. just like idearium doesn't." · "Whether a site may answer on review or auto is a decision, and decisions are RAID's. raid but i can change it
# at anytime in either idearium or clearglass." · "im saying no longer servers that need to run all the time until we make the core for each new system."
# This places inference, listed above among "Not named by him (to confirm where they go)": it becomes a module of RAID (as Idearium and Copilot are), asked
# when there is something to ask, not a door kept running on :3749. Its engines (the model processes) still start and stop under COS's resource manager.
# The rule for every system from now on: no new always-running server; a system gets its process only once its own core is made.
# Done now: the per-site word (review, auto, off) is RAID's (PL13, docs/2026-11-08-pipeline-canvas-phasemap.spec ADDENDUM 2026-12-16 (g)).
# Not done: the move of inference/ under raid/ and the end of the :3749 door. Its callers are many (the chat, the pipeline, the canvas, Idearium, the hat,
# the spec compiler; commit c485d023b repointed three to :3749 on 2026-12-14): the move is a phase of its own, its callers counted first.

## ADDENDUM 2026-12-16 (later) — each spec lives with its system; each phase a file in its system's phases folder; the main repo's index only scans
His words, 2026-12-16: "also thats why each phase needs to be seperate. with its context. with its affected files, dag. like each nested, is isolated, so it
  doesn't load the all at once. also only 7." · "yes. each system has its own .phase files. in each systems phases folder." · "how about the main repo has a
  index which is just a map that scans each phase folder" · "why not use the leverage formula, my framework and run the gaps through the lenses" · "each spec
  should live with each system." · "can you make it so i can access idearium withouth it being online".
Found, 2026-12-16: Idearium blocked for minutes parsing the 274 phase maps in docs/ (7.2 MB, 3,026 phases) for every caller (fixed for now by a cache in
  loom/scanners/phasemap-map.js). 17 systems have a phases/ folder already, but as YAML exports of a JavaScript tool (phase-specs.cjs): 3,121 files, 2,904 ids,
  stale; nothing reads them. docs/ holds 445 specs.
The shape (the coder's names, his to rename):
  <system>/spec/<map>.spec            the map lives with its system. Its phases are not written in it.
  <system>/phases/<map>/<phase>.phase  one phase, a field file of kind phase: its context, does, status, files, depends_on, blocks. Opened alone.
  phases.index.eg (Nexus root)        a map only, made by scanning every <system>/phases/: a line a phase (system, map, id, status, depends_on, its path),
                                      and every other system whose files it names. A phase file is read again only when its hash changed. Nothing is kept
                                      twice: the index points, the phase file is the phase.
The owner (read through his lenses and Leverage = Tension×Weight×f(Slope) − tolerance, the coder's reading, the inference door being down; D′ scored
  highest): a phase lives with the system that holds most of its files (old paths read through the refactor tool's recorded moves: cos/automation, cos/pipeline,
  cortex/core/raid, idearium, copilot → raid). A phase over several systems is listed in the index under each and marked a gap, split into one phase per system
  linked by depends_on when next worked on, not before. A spec lives with the system that owns most of its phases' files.
Measured 2026-12-16 over docs/*.spec: 212 have an owner by files (105 clear, 60% or more; 107 split); 233 none (171 not phase maps, 68 whose phases name no
  files); 57 come out lib/, the shared folder.
Moves go through the refactor tool (raid/pipeline/canvas/automation/pipeline/idearium/refactor: plan, apply proven by tests, undo whole), never a script
  (his, 2026-11-29). It moved folders only: a moved file was read as a failed move. Expanded the same day to move a file.
OPEN: the 233 with no owner by files; lib/'s 57 (lib is shared: its own system, or each to the system that uses it — his); the 7 with other sessions' uncommitted
  changes are not moved; "only 7" (what it limits is his to say); Idearium read with nothing running (an EGX window reading the index, the phase files and
  the ideas from disk).
#   Broke and put back, 2026-12-16 (the coder's): the refactor tool, built natively for the first time, wrote every edited file with the native write_file,
#     which writes CRF-CIE-EG: 153 files (CLAUDE.md, .js tests, maps, the registry) came out in Emerge's encoding, unreadable to node, git and editors. Found
#     the same minute (his CLAUDE.md showed it). Fixed at the tool (apply.eg: a repository file is written as plain bytes, write_bytes(bytes(text))), then
#     every move undone by the tool's own undo, newest first; four .js.eg files that git keeps in CRF-CIE-EG put back from git, their text proven equal by
#     read_file. The walk had also entered another session's untracked raid/pipeline/canvas: the tool is now told the folders it may touch, never .claude,
#     his-words or changelogs (records, verbatim), and a file may be named among them (CLAUDE.md). plan.eg and apply.eg take a file as well as a folder;
#     rewrite.eg names a moved file by its whole path in prose (test/named.test.eg 5 of 5). Two plans still crash natively (clear-glass's 31 at once, RAID's
#     first five): OPEN.
#   Moved 2026-12-16 with the tool, every file plain after: pillar 1, guardian 2, intelligence 2 (then RAID's in batches). Held: diagnostic (gate-memory map),
#     cos (cos/manager/supervisor.js), RAID's second five (the idearium-and-the-pipeline map): each names a file another session has changed, uncommitted.
#   Readers: lib/phasemap-parse.js phasemapPaths(root) — docs/ and every <system>/spec/ (raid/<module>/spec/ too); loom/scanners/phasemap-map.js,
#     lib/phase-census.js, Idearium's build queue and RAID's front door ask it.
#   His, the same day: "ollama bridge needs to be removed." · "from idearium". Done: ollama-bridge out of lib/nexus-self/systems.js (0.60.711 had moved Ollama
#     into inference; its card named inference's entry and :3749). The atlas lists 16 systems.
#   His, the same day, to map next: "can you use ripple in the compiler. and the listener for the model server, copilot and clearglass. so it improves
#     overtime. and the download manager." · "can you wire the copilot chat to ideariums agent chat. and the hat," · "sure. this side tab should tasks. like
#     when you give copilot or a agent a request, all of its tasks should show there."
#   Ripple across domains (his, 2026-12-16): "can you use ripple in the compiler. and the listener for the model server, copilot and clearglass. so it
#     improves overtime. and the download manager." · asked which reading: "1. just improving cross domain improvements." His framework, Section 14: "Any
#     output can be fed into any system, any tool can be an input for a different output". Mapped, not built. It builds on Emerge media/ripple.spec (the
#     Ripple session's, committed): AN1-AN3 (media/any.eg, one coder for any bytes, learning which memory to trust), AN16 (better over time: a memory is a
#     file of what the contexts learned, named by its SHA-256; a file says the memory it began from; gains measured on files the memory has not seen) and
#     AN18 (every Clear Glass download packed on its way in).
#   XD1 one listener, every domain: what the model server answers (.response nodes), Copilot's chats, Clear Glass's downloads (its download listener,
#       clear-glass/src/downloads/adapter.js; SP7) and the compiler's outputs are packed by any.eg as they arrive, each named with its domain.
#   XD2 cross-domain memory: each domain begins from the memory the others have grown (AN16), so a pattern learnt in one (a repeated header, a code shape,
#       a phrase) is ready in the next. Kept only where it measures smaller on that domain's unseen files than the domain's own memory alone (AN16's rule:
#       both tried, the smaller kept); which domains help which is itself recorded, a table in RAID's core.
#   XD3 the order: AN16 first (the Ripple session's), then XD1 on the model server's .response nodes (the listener exists), then Copilot, Clear Glass's
#       downloads (with AN18), the compiler. any.eg's speed (~55 microseconds a byte) bounds XD1 on large downloads, as AN18 says.

## ADDENDUM 2026-12-16 — novelty is how close to unstable without destabilising (his)
James Brooks, 2026-12-16, asked whether a graph or field would solve the lack of creativity, and told the graph proposes while judgment
decides: "integrate a the dht or a mesh to catch the ambiguity. or a grapsh or field" · "would that solve the lack of creativity" · "judging
it? strethcing itself thin. the close you get to unstable without destabilizing the ssytem the more novel the idea"
- His measure of novelty: how far a change stretches the system from its baseline while what must hold still holds. Read with the core's
  parts (the coder's reading, his to correct): the graph proposes joins (Emerge lang/cie/core/relational/joins.eg); the field measures each
  (crossing/: sigma = how far from its own baseline, §11.5; the bands and constraints = what must hold); novelty = sigma reached with every
  constraint and band holding; a join that breaks one is destabilising and refused, a join with sigma near zero is safe and not novel. The
  most novel is the largest sigma still inside every band: the edge, found by stretching, not by a judge's opinion.
- Prior work, named so the claim is exact: the edge of chaos (Langton, Kauffman), self-organised criticality (Bak), the adjacent possible
  (Kauffman). His: novelty made an operational score inside a relational field (stretch measured against each component's own baseline,
  bounded by the system's own constraints), used to rank what a graph proposes.
- Also: bundling's ambiguity (a test folder, _archive, a name that is a keyword) is caught by the graph (nothing takes from it) and raised as a
  gap in the field, not decided by a fixed list (CF0, docs/2026-11-08-pipeline-canvas-phasemap.spec).
- His, the same day, after the above: "or the tension building, creating instability". So novelty is read over time, not at one point: the
  tension is how the stretch builds, change after change (sigma's trend over the field's window, §11.5), toward instability. The coder's
  reading, his to correct: the field tracks each component's sigma across its window; rising sigma with every band still holding is tension
  building; the novel moment is where it is highest and still holds; the next change that would break a band is where it releases (rupture),
  and what was learned there is kept (repair). Already in Nexus to use, not built beside: his tension meter (CIE_D6), the tension lens
  (raid/pipeline/lenses/tension.lens), the brain's wonder/tension (inference/brain/wonder/tension/tension.eg), crossing's standing() and
  its window (Emerge lang/cie/core/crossing/weighed.eg).
- His, the same day: "plaus with the mesh, branching". The coder's reading, his to correct: tension is not built along one line but across
  branches (LAB6, docs/2026-11-08-pipeline-canvas-phasemap.spec: each what-if a branch, in its own compartment), each stretching the system a
  different way; the mesh (cores meeting by pulse, Emerge lang/cie/core/pulse/meet.eg) is how branches see each other's tension, so a branch
  near its edge draws others toward it and a rupture in one is a lesson to all (repair shared, not repeated). The most novel is the branch
  holding the most tension; the mesh is how that is found across many branches at once, and branches that hold nothing are let go.
- His, the same day: "including my .framework for innovation". docs/innovation-toolkit.framework (his Innovation Toolkit, the method Nexus is
  built on; read by the brain already: build/brain-real.eg teaches it with Know.teach_file) is part of the loop, not beside it. The coder's
  reading, his to correct: the framework is what each branch is made with and pushed by: its sections open the branches (what-ifs, reframes,
  the wall that may be a real limit or not), its lenses are the hostile push at each branch's peak, and its leverage equation weighs what a
  rupture taught before it is shared over the mesh. So: the graph proposes, the framework branches and pushes, the field measures the tension,
  the mesh shares, the edge that holds is the novel idea. inference/frameworks/ (multidisciplinary, signal-to-noise) join the same way.
- His, the same day, giving the go: "sure. the brain is what holds this. he needs to use it always." The loop (graph, framework, branches,
  field, mesh) is held by the brain (inference/brain), and the brain uses it on every ask, not as an option. Build order (the coder's): (1)
  Emerge's bundler catches unclear folders by the graph, so inference finishes as a core; (2) the tension field (crossing's sigma over its
  window, per component); (3) the brain's every ask runs the loop.
