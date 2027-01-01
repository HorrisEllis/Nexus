spec:
  meta:
    name:        idearium
    version:     4.35.0   # §0.39.360 (MINOR) — SB42–SB45: POST /api/repos/:uuid/expand; files/state uncoded; slotOpen. · §0.39.359 (MINOR) — SB31: genesis specs and codegen code repos are the nexus-system skeleton, the idea slotted in; plan.slot. · §0.39.358 (PATCH) — ?from=repo with no .spec opens the template picker; + NEW SPEC. · §0.39.357 (MINOR) — RS5: the workshop's template picker; /api/workshop/templates (list, save, remove); create takes { template, mode }. · §0.39.356 (MINOR) — LS3/LS4: POST /api/repos/:uuid/agent/stream; the agent writing live in the Code tab and the Plan. · §0.39.355 (MINOR) — PB1–PB5: routing.min_build_b; a phase attempt that changed no file is incomplete; prove takes { debt } and reports known debt. · §0.39.354 (MINOR) — WS7: the workshop answers parts and modes and takes a mode; ui/workshop.html rebuilt (css/workshop.css, js/workshop.js). · §0.39.340 (PATCH) — DK2: the desktop setup popup; the repo's setup passes the desktop account. · §0.39.339 (PATCH) — SB39: nexus.learn.tool named in context-tools; the checklist to copilot. · §0.39.338 (PATCH) — SB38: the preview carries the prerequisites checklist; prompt blocks 1.6.0 'prereqs'. · §0.39.337 (PATCH) — SB37: the 'workset' prompt block; the repo agent passes it and the question to copilot (Ollama). · §0.39.336 (PATCH) — SB36: repo.code reads use _agentDir; tool-syntax for every tool-loop backend. · §0.39.335 (PATCH) — SB35: every agent send reads an indexed directory (_ensureIndexed); nexus-self flushes per system and survives a lost mark. · §0.39.334 (PATCH) — merge of the branch (0.39.328–334, was 0.39.308–314): build context through four editable build blocks, the Settings tab in categories. · §0.39.309 (MINOR) — SB12: codegen plans from the registry block, verify checks against it. · §0.39.308 (MINOR) — a repo made with a compartment gets its hat at creation (RepoLayer.ingest returns `hat`). · §0.39.307 (PATCH) — a spec section is judged as a section (lib/seam/detector.js kind 'section'); the Agent tab's guardian click resolves to a guardian agent, never ollama. · §0.39.306 (PATCH) — findPriorSection never hands out an author section. · §0.39.305 (MINOR) — every new document spec is framed by the standing templates (config specs.default_templates); setAuthorWords: the workshop's sections become the spec's (purpose ← his idea + purpose); the section prompt is domain agnostic. · §0.39.304 (PATCH) — phases proven from their files when they declare no conditions. · §0.39.303 (MINOR) — phase runs end in a proof run of the phase's conditions (PH1). §0.39.302 (MINOR, new routes) — POST|GET /api/repos/:uuid/deliver/check, POST …/deliver/conditions (the delivery checker). Previous 4.24.2: # §0.39.300 (PATCH) — snapshots: a versionium outage is a stated 502, a missing snapshot 404 (one adapter, idearium/index.js vx); the Architect's save pushes its gaps to intelligence's synthesis; one bar (the top bar's logo, counters, settings and connection in the tab bar), full screen (⛶ · SHIFT+F), the welcome's three actions (BRING IN holds the rest); the workshop a work surface (one bar, the six stations, no sky); semantic zoom on the canvas. Previous 4.24.1: # §0.39.299 (PATCH) — the Architect rebuilt on one canvas (ui/js/arch-canvas.js, css/arch-canvas.css): architect.html and the repo's Architect tab both on it; Build › Architect loads architect.html; a component may carry x, y (its place). Previous 4.24.0: # §0.39.298 (MINOR, new routes) — GET|POST /api/architect, GET /api/architect/registry, GET|POST /api/architect/:id, POST …/draft, …/proposal/:pid (or all), …/save; ui/architect.html; spec/<name>.architecture.yaml beside the spec. Previous 4.23.2: # §0.39.297 (PATCH) — the spec workshop's page rebuilt in the Void's look; a section ≤ 20000 characters, a title ≤ 160 (400 with the count); /api/workshop/sources ideas carry their Void dials. Previous 4.23.1: # §0.39.296 (PATCH) — the void's limits: an idea ≤ 4000 characters, a kept part ≤ 1000 (400 with the count). Previous 4.23.0: # §0.39.295 (MINOR, new routes) — GET /api/void, POST /api/void/idea, GET|POST /api/void/idea/:uuid, POST …/echo, …/spec, POST /api/void/collide, POST /api/void/echo/:id, POST /api/void/spark/:uuid/idea; ui/void.html + ui/fonts; an idea may carry void {dials, place, born}. Previous 4.22.0: # §0.39.294 (MINOR, new routes) — GET|POST /api/workshop, GET /api/workshop/sources, GET|POST /api/workshop/:id, POST …/feed, …/proposal/:pid, …/save; ui/workshop.html. Previous 4.21.1: # §0.39.293 (PATCH) — the VM setup offers the desktop; a desktop start on an image without one answers 409 with the fix. Previous 4.21.0: # §0.39.292 (MINOR, new route) — POST /api/spec-library/:key/to-repo; the library page's → pipeline. Previous 4.20.0: # §0.39.291 (MINOR, new routes) — POST /api/repos/:uuid/verify, POST|GET /api/repos/:uuid/prove, POST …/prove/cancel; spec-engine markForRepair + the repair block. Previous 4.19.0: # §0.39.290 (MINOR, new routes) — PUT /api/spec-library/import, GET /api/spec-library, ui/spec-library.html; importSpec({ bannerRe }) and in-memory completion. Previous 4.18.1: # §0.39.288 (PATCH) — nexus-self updates a spec in place; ingestFilesAsSpecAsync / updateIngestedSpecAsync; manifest.meta.json. Previous 4.18.0: # §0.39.287 (MINOR, new route + config keys) — GET /api/routing/learned; routing.ollama_models, routing.learn_min_records; routing.mode learned (default). Previous 4.17.0: # §0.39.286 (MINOR, new routes + config keys) — /api/routing, /api/routing/plan, POST /api/routing/breaker/reset; config routing.*; the spec template's 11th block (registry); POST /api/repos/:uuid/architecture writes nodes/. Previous 4.16.0: # §0.39.285 (MINOR, new routes) — /api/repos/:uuid/file/versions and /file/version (per-file history, from the nexus-14 fork); a FAILED chunk may be reassigned (this line was not moved then — synced here, §5.4). Previous 4.15.0: # §0.39.284 (MINOR, new routes + config keys) — /api/repos/:uuid/worksurface; /api/history/import (+ upload, /archive-import.html); spec/plan {derive:true} and its fallbacks; ui.theme / ui.accent / ui.motion. Previous 4.14.0: # §0.39.283 (MINOR, new config keys) — repos.draft_then_review / repos.review_provider; each phase build in a fresh chat; the shadow on manage, plan and phase runs; the Manage workbench. Previous 4.13.0:   # §0.39.282 (MINOR, new config keys) — repos.default_provider (default ollama); desktop.user / desktop.password; plan and manage jobs read blocked when the reply is blocked at its step gate. Previous 4.12.0: §0.39.281 (MINOR, new routes) — /api/economy proxy and the Provider economy page (docs/2026-09-29-provider-economy-phasemap.spec). Previous: 4.11.0 §0.39.280 (MINOR, new routes) — the build surface (docs/2026-09-29-build-surface-phasemap.spec). 4.8.0–4.10.0 (0.39.274–0.39.279) moved lib/version.js and the addenda but not this line — synced here (§5.4). Previous 4.7.0:    §0.39.257 (MINOR, new routes) — Agent tab: every tool (enforced), /tools /scope /debug /graph /run /test /diagnose, plain-language /help with aliases and closest-match; GET/POST /api/repos/:uuid/agent/tools|debug|graph. Previous 4.6.1: §0.39.256 (PATCH) — Agent tab live feed: streamed chunks build the reply live (reset replaces it), guardian.job.gate rows + the gate in the header. Previous 4.6.0: §0.39.253 (MINOR, new route) — three-way agent backend switch (ollama/copilot/guardian, no checkbox), per-compartment Ollama model, GET /api/ollama/models. Previous 4.5.0: §0.39.248 (MINOR, new route) — sync only: 0.39.245 (spec-engine manifest, 4.4.0) and 0.39.246 (responses to the downloads manager, repo-import graphs, 4.5.0) bumped idearium/package.json alone; this, index.js and lib/version.js stayed at 4.3.1.
                         # (DOM mutations, the reply's node anchor, stages, streaming text) via
                         # guardian-stream onFeed → os.broadcast (SSE only); late-reply lookup
                         # takes the guardian jobId. Previous — 4.3.0 §0.39.241 (MINOR, two new routes) — GET/POST /api/repos/:uuid/agent/late:
                         # the Agent tab picks up a reply guardian filed into Clear Glass's
                         # Responses index after copilot stopped waiting (lib/repo-agent.js
                         # findLate = read-only, adoptLate = learn/inject/log once per reply).
                         # Previous — 4.2.1 §2026-09-25 (PATCH, no API change) — every idearium
                         # data path goes through idearium/lib/data-dir.cjs, and a
                         # test process gets a throwaway root (lib/test-sandbox.js);
                         # repo-node.js and chunk-nodes.js stopped ignoring
                         # IDEARIUM_DATA_DIR; the event ledger follows
                         # NEXUS_DATA_ROOT. See lib/version.js 0.39.236.
                         # 4.2.0: §5.4 drift fix 2026-09-13 — was 3.2.0, out of sync with
                         # idearium/package.json's 4.1.0 since at least the
                         # 2026-09-03 "idearium 3.3.0" session. package.json is
                         # the one actually bumped per-release; this field had
                         # simply stopped being updated alongside it.
                         # §2026-09-22 — real bump, not drift correction this time:
                         # eravos mods (28 real ones, read live from eravos/ui/mods/)
                         # joined COS archetypes/blueprints as a third selectable
                         # category in the New Spec modal's "architecture & features"
                         # picker (lib/file-tree-plan.js's listEravosMods/fromEravosMod),
                         # and Brainstorm gained real AI assistance through the
                         # previously-uncalled copilot-adapter gate (POST /api/copilot/
                         # suggest) — an "assist" button on the capture row, a "refine"
                         # button on every unpromoted card, brainstorm.promote gained an
                         # optional text override. Full detail in lib/version.js's own
                         # 0.39.208/0.39.209 changelog entries.
    foundation:  nexus-system-foundation@1.0.0
    port:        4800
    uuid:        nexus-idearium-v3-0000-2026-0615-jamesbrooks-001
    purpose: >
      The idea manager and project repository. Every build starts here
      as a seed idea and progresses through phases.
      The Spatial lattice builds a resonance-weighted graph connecting
      ideas to specs to gaps. High-weight edges = strong association.

  core:
    schemas:
      - Idea:    "{ uuid, text, phase, tags, specRef, gapScore, weight, ts }"
      - Project: "{ uuid, name, phase, specFile, artifacts[], gaps[], ts }"
    phases: [seed, expanding, tensioned, specced, building, complete]
    axioms: [AX-001, AX-002, AX-003, AX-007, AX-008]
    constants:
      LATTICE_THRESHOLD:  0.65   # minimum edge weight to cluster
      PHASE_TRANSITIONS:  "seed→expanding→tensioned→specced→building→complete"

  # ── AX-008 (foundation addendum v1.1.0) ────────────────────────────────────
  # ✅ CLOSED 2026-06-29 — idearium/index.js's _broadcast() pushes every
  # os.emit() to all SSE clients on GET /sse. copilot/server.js had an
  # IDR_URL constant declared since at least v3 but never connected to it —
  # scoped, never wired. Added _connectIdeariumStream() (same pattern as
  # _connectCortexStream/_connectGuardianStream), wired into copilot's boot
  # sequence, and added hooks/idearium.hooks.js's 4th entry
  # (idearium-to-copilot, seam:idearium-copilot-bridge) so the wire is
  # registry-visible, not just code. idea/project/lattice activity now
  # reaches copilot live.

  events:
    emits:
      - "idearium.booted"
      - "idearium.idea.created"
      - "idearium.idea.phase_changed"
      - "idearium.project.created"
      - "idearium.project.spec_dropped"
      - "idearium.project.build_started"
      - "idearium.lattice.connected"
      - "idearium.lattice.crystallised"
    handles:
      - "guardian.job.complete → artifact.store"
      - "cortex.gap.found     → project.gap_attach"
      - "spec.compile.complete → project.build_start"

  modules:
    - id: idea-store
      description: "CRUD for ideas. Phase management. JAA-backed."

    - id: project-repo
      description: >
        Project manager. Accepts dropped zips via file-push router.
        Watches for .spec files and queues them for build.
        Links projects to ideas, specs, artifacts, gaps.

    - id: lattice
      description: >
        Spatial engine integration. Builds resonance-weighted graph.
        Nodes: ideas, specs, gaps, artifacts.
        Edges: reinforced on every association (view, link, co-occurrence).
        Connected-components clustering above weight threshold.
        High-weight edges crystallise into long-term cortex memory.

    - id: queue-listener
      description: >
        Watches for .spec files. On detect: validates, queues,
        dispatches to spec-compiler via Guardian.

  command_index:
    status: DONE       # verified 2026-09-03 -- GET /api/contract/live, 72 real endpoints, 72=72 against fresh grep
    spec: "docs/command-index-per-system.spec"
    note: "idearium's existing routes array (72 entries) maps directly -- cheapest phase, exposure not extraction."

  routes:
    external:
      - "GET  /health"
      - "GET  /contract"
      - "GET  /api/projects"
      - "POST /api/projects"
      - "GET  /api/projects/:id"
      - "POST /api/projects/:id/spec"
      - "GET  /api/ideas"
      - "POST /api/ideas"
      - "PUT  /api/ideas/:id/phase"
      - "GET  /api/lattice"
      - "POST /api/lattice/connect"

  handshake:
    components:
      - id: "idearium.projects.list"
        grammar: ["idearium projects", "projects", "proj"]
        route: { method: GET, path: "/api/idearium/projects" }
        description: "List all projects by phase"

      - id: "idearium.ideas.list"
        grammar: ["idearium ideas", "ideas"]
        route: { method: GET, path: "/api/idearium/ideas" }
        description: "List all ideas with phase and weight"

      - id: "idearium.ideas.create"
        grammar: ["idearium new idea", "new idea", "idea"]
        route: { method: POST, path: "/api/idearium/ideas" }
        description: "Create a new seed idea"
        params: [{ name: text, type: string, required: true }]

      - id: "idearium.lattice.view"
        grammar: ["idearium lattice", "lattice"]
        route: { method: GET, path: "/api/idearium/lattice" }
        description: "View the current idea-spec-gap lattice"

  ui:
    type: "panel in nexus-shell"
    hotswap: true
    panels:
      - "PROJECTS — phase board (seed→complete), spec drop zone"
      - "IDEAS — idea list with weight and lattice connections"
      - "LATTICE — resonance graph visualisation"

  built_2026_09_19_compiler_t0_and_bottom_up_build:
    what: >-
      idearium/spec-engine/compiler-t0.js — docs/spec-compiler.spec's T0 tier (directory tree + placeholder
      emission, zero LLM tokens), reusing addChunk()'s existing real chunk-creation path rather than a new
      one. addChunk() gained real dependsOn support (validated against the manifest's real sectionIds,
      fails loudly on a bad reference). New _topoOrder() — real Kahn's-algorithm bottom-up sort over
      build_order's own per-file dependsOn edges; throws on a genuine cycle rather than emitting an
      unbuildable graph in file-list order. isPrimitive derived directly from the real dependency graph
      (no dependencies of its own, but something else depends on it), not a separate, driftable flag.
    two_real_bugs_fixed: >-
      ingestFilesAsSpec() used to mark an empty/uncaptured file COMPLETE with a fabricated markdown-comment
      placeholder instead of failing — now calls failChunk() instead. RepoLayer.materialize() (repo/
      index.js) returned ok:true even when every chunk failed and zero real files were written — now
      ok:false when a non-empty manifest produces zero real output with nothing legitimately deferred to a
      real source file.
    also: >-
      lib/extract-code.js (real fenced-code-block extraction from an agent's raw chat reply, fails loudly
      on zero/unclosed/empty/ambiguous-multiple blocks) wired opt-in into warp-build-dispatch.js's
      generate() via chunk.realPath's extension (record.expectCode) — none of the 10 real blocks.yaml
      section types (all realPath:null) are affected; only a real target-file chunk with a real code
      extension opts in.
    proven: >-
      parseBuildOrder's dependency validation, _topoOrder against a chain/diamond/real-cycle (cycle fails
      loudly naming the exact stuck files), extractCode against 10 real cases including every failure path.
    honest_gap: >-
      No real caller in this system's own dispatch orchestration (index.js/api/index.js) yet builds a
      build_order chunk or calls emitStructure() as part of a real spec's own lifecycle — proven standalone,
      not yet wired end-to-end without a human calling it directly.

  built_2026_09_22_eravos_mods_and_brainstorm_ai:
    what: >-
      James: "add eravos organisms to architecture & features — select any combination" and "brainstorm
      should have full ai assistance." (1) lib/file-tree-plan.js gained listEravosMods()/fromEravosMod(),
      reading live from eravos/ui/mods/<name>/ (28 real, complete mods — a schema/schema.json +
      <name>.engine.js pair each; nexus-shared correctly excluded, no schema.json) exactly the way
      listCosTemplates() already reads live from cos/ — a third selectable category in the New Spec
      modal's "architecture & features" picker, alongside COS archetypes and blueprints. speceng.create's
      COS-only file-tree check widened to isFileTreeTemplate (either catalog). (2) brainstorm.promote
      gained an optional body.text override; the Brainstorm capture row and every unpromoted card gained
      an "assist"/"refine" action routing through the REAL, already-existing copilot-adapter gate (POST
      /api/copilot/suggest) — which had zero UI callers anywhere before this despite its own comment
      claiming "the wizard's 'ask copilot' button hits this."
    why_no_new_routes: >-
      Neither change added a route. Eravos mods ride the existing speceng.templates/speceng.create actions
      (already in this spec's routes:); brainstorm's AI assist calls copilot.suggest, a real route that
      already existed and is unrelated to idearium's own routes: list. Nothing here needed a
      registry-components.js entry for the same reason — see clear-glass.spec's own 2026-09-22 entry for
      where that class of gap DID need real registry work, on the clear-glass side of this same session.
    honest_gap: >-
      This spec's modules: list (idea-store/project-repo/lattice/queue-listener) and routes: list (11
      entries) both predate essentially everything idearium has become since — spec-engine, repos,
      compartment agents, the New Spec picker, Brainstorm, none of it is named there. Backfilling that is
      a real, separate, much larger pass than this one; this entry documents only what changed this
      session, not a reconciliation of the whole file against current reality.
    tests: >-
      tests/modules/test-file-tree-plan.js 63/63 (30 new eravos-mod checks), tests/modules/idearium-
      brainstorm-assist.test.js 17/17. Full detail in lib/version.js's 0.39.208/0.39.209 entries.
  built_2026_09_25_three_way_switch:
    shipped: "0.39.253"
    asked_by: >-
      James: "i want the cli in idearium to be like the 3 way cli in the floating menu cli in the tv ui. that way it doesn't use check box. also have ollamas models to choose from in a drop down menu for the agent tab."
    change: >-
      Agent tab CLI + Settings → Agents: segmented switch ollama · copilot · guardian (ui/tv-shell #cp-backend-toggle's
      shape), replacing the guardian on/off checkbox, which could not express copilot (stored provider 'auto'). Dropdown
      only where there is a choice: guardian agents, or Ollama's installed models (+ "default (<bridge default>)"; a
      stored model no longer installed is shown as such). lib/repo-agent.js: backendOf, settingsView.backend,
      per-compartment ollamaModel (setOllamaModel refuses a model not in the installed list, or when the list cannot be
      read), sent as payload.model on ollama dispatches only. GET /api/ollama/models (nexus-client → ollama :3749
      /api/models). CLI /model [name|default]. copilot 3.5.2 passes body.model to Ollama.
    open: Chromium click-through of the switch not run; copilot.spec is still not valid YAML (pre-existing).
    tests: tests/modules/test-repo-agent-provider.js 60/60 (18 new or rewritten).
    versionium: vtm-8b55aba2

  built_2026_09_26_live_feed_gates:
    shipped: "0.39.256"
    versionium: "vtm-d2b95239"
    asked_by: >-
      James: "supposed to stream it live as it happens." / "can we make the error specific to the gate? not just a generic error?"
    change: >-
      The Agent tab's live feed (_agentFeedIn / _agentFeedHtml): a chunk with reset replaces the live reply instead of
      appending (the 500 ms transcript streamer re-sends a re-rendered reply whole); streamed chunks (source transcript)
      update the live text without a log row each; guardian.job.gate frames (guardian/lib/gate-trail.js) are rows —
      "gate <label> · <state> <detail> → <fix>", failed in red — and the header shows the gate the job is at. No route or
      contract change: the frames arrive through the existing idearium.repo.agent.feed relay.
    tests: >-
      tests/modules/test-live-stream-and-gates.test.js GS-10 runs the feed functions extracted from ui/js/app.js;
      test-agent-feed AF-09 updated for the chunk's added fields.

  built_2026_09_26_agent_tools_help_graph:
    shipped: "0.39.257"
    versionium: "vtm-fc71e0ef"
    asked_by: >-
      James: "the toolscope for the agents tab. need the full capabilities, with the /help and tool awareness to help. need
      the commands as user friendly as possible. including debugging, using the intelligence system … also context on by
      default and wire in the graph". Asked which tools: "i want everything, at least for now."
    found: >-
      The repo agent's dispatch (lib/repo-agent.js) sent copilot a plain prompt — no tool loop — so the agent had no tools
      at all; its hat's 21-tool scope was listed but never used or enforced (the Agent tab said so). Context was already
      on by default (retrieval each prompt), but a question naming no code ("hello") got nothing, and graph.json — built
      by the import pipeline — was never read.
    change: >-
      lib/repo-agent.js: per-compartment toolScope 'all' (default) | 'project' (the hat's own list); every ollama or
      browser-agent dispatch sends body.tools { scope, identity (the hat), repoDir, maxIterations 6 } so copilot runs the
      real tool loop with the scope enforced; 'auto' (copilot's own cascade) is said to be unenforced. The reply carries
      toolCalls (shown under the answer). listTools (copilot's catalog, scope-marked), debugReport (syntax via node
      --check, unresolved imports from graph.json, this agent's failed exchanges with their gate sentence, and the
      intelligence system: intelligence_query failures, fault_log for this agent, diagnose gaps — each section names its
      source). lib/repo-context.js: matched chunks get "how these files connect"; nothing matched → the project map from
      the graph (size, top folders, entry points, most depended-on). Routes GET agent/tools, POST agent/debug, GET
      agent/graph; POST agent/settings toolScope. The Agent tab: /help regrouped in plain words (ask & investigate · run &
      check · the agent · code it writes) with aliases (/? /h /st /t /dbg /hist) and a closest-match suggestion for a
      typo; /tools [words], /scope all|project, /debug, /debug <question> (the agent investigates using the intelligence
      system), /graph [file], /run /test /diagnose; tool calls under each answer; the context line says when the graph
      was used.
    tests: >-
      tests/modules/test-agent-tools-and-graph.test.js 13/13 (C/D parts: a real repo through the repo layer and a stub
      copilot on :3750; the CLI helpers run from app.js); test-repo-agent, test-repo-agent-provider, test-repo-context
      updated for the intended changes. 13 mutations, each caught.
  built_2026_09_26_compartment_recursive_tabs:
    shipped: "0.39.262"
    versionium: null
    asked_by: >-
      James: "in idearium can you make the tabs much more recursive, deep and expanded fully? interconnected. i want
      ideas once promoted to move to the compartment idea section for brainstorming, problem solving, expanding, and
      improving".
    found: >-
      Promote turned a brainstorm into an idea and stopped: the idea landed in the flat Ideas list with nowhere to work
      it. Tabs were two one-level dropdowns (Create, Build); nothing nested and nothing linked across views.
    change: >-
      idearium.workbench (lib/idea-workbench.js, pure): members (ideas in the Compartment, parentIdea makes ideas
      recursive) and entries (lane brainstorm|problem|expand|improve — closed set, unknown lane is a hard error;
      parentUuid nests to any depth; links[] cross-reference any entry or idea, walked both ways). Tables
      idearium_workbench_members / idearium_workbench_entries (JAA). Routes GET /api/workbench, GET|POST
      /api/ideas/:uuid/workbench, POST .../workbench/admit, PATCH|DELETE /api/workbench/:uuid, POST .../spawn (entry →
      child idea, causal link, seeded lane), POST .../assist (copilot per lane, preview-first). brainstorm.promote admits
      the new idea and seeds its Brainstorm lane; SSE workbench.changed. UI (ui/js/compartment.js,
      idearium.ui.compartment): Compartment view (recursive idea tree, lane columns, link mode, fold, resolve, move lane,
      spin out, links view); Compartment tab dropdown recurses idea → child idea → lanes as flyouts; "Expand all"
      swaps the tab bar for a full navigator tree (views, ideas, compartment ideas + lanes, repos + every subtab).
    tests: >-
      idearium/test/idea-workbench.test.js 10/10; idearium/test/compartment-ui.smoke.cjs (jsdom); live API run on an
      isolated data dir: promote → add → nested add → bad lane refused → spawn → link → index → cascade delete.

  # ## ADDENDUM 2026-09-26 (0.39.264)
  # 1. Create, Build and the ideas/specs counters show only inside a repo (James: "this in idearium
  #    needs to only show in nested compartments/repos"): .nest-only + body.in-repo (_syncNestScope in
  #    ui/js/app.js); the navigator nests them under the open repo. Top level: Welcome + Repos.
  # 2. The nexus repo's Home atlas is written out (docs/atlases/nexus-atlas.md) with a contents list and,
  #    under each system, links into its nested atlas and its repo; new atlases for orchestrator,
  #    architect, eravos, core. nexus-self.js resolveWith()/indexOf() exported (the page's rules, testable);
  #    a glob reference opens its directory; code spans are no longer mangled by emphasis.
  # 3. GET /api/cos/testenv + POST /api/cos/testenv/setup (cos/testenv/setup-job.js); the Run menu offers
  #    "Set up the test VM" and its VM option runs the repo's plan; tests found by every convention.
  # 4. A new Eravos organism arrives from the Eravos frame (postMessage, frame-checked) as an idea, or
  #    the New Spec dialog filled in and linked to it.
  # Proven: tests/probe/nexus-atlas-home.js 17/17 in a real browser; test-nexus-atlas-refs 45/45.

  # ## ADDENDUM 2026-09-27 (0.39.267–269) — the hat on any backend, memory in builds, no Eravos in New Spec
  # docs/2026-09-27-agent-hat-memory-download-manager-phasemap.spec (H2, H3, G5, M5).
  # 1. Providers are lib/agent-providers.js (copilot, ollama, every guardian userscript on disk) — GET /api/agent-providers;
  #    the per-chunk select reads it, gains "default" (the repo's Agent-tab switch and hat), a hand pick is pinned
  #    (chunk.agentPinned), "" un-pins, unknown names refused.
  # 2. speceng.build and the codebase planners go through _buildIdentity(specUuid): a repo's spec wears the repo hat and
  #    builds on the repo's switch and Ollama model; a spec with no repo wears the_builder. buildChunkWithAgent resolves
  #    'copilot' first and records the provider that answered. Builds default to DEFAULT_MODEL (not the 7b).
  # 3. Memory: before a chunk goes out, lib/agent-memory.js recall() — the agent's own exchanges from the download
  #    manager and the files already finished in this spec (exports/requires) — sits between the hat and the prompt,
  #    beside WARP's cache key, not in it. Guardian is sent agentId (repo-<uuid>), hatInPrompt and fileName; Ollama
  #    answers are recorded. The build response names agentId and the memory used.
  # 4. New Spec lists no Eravos mods (GET /api/spec-engine/templates?include=eravos still does).

  # ## ADDENDUM 2026-09-27 (0.39.270) — the Idearium atlas, rewritten from the code
  # docs/2026-09-27-idearium-atlas-phasemap.spec (mapped before building). docs/atlases/idearium-atlas.md now describes
  # the system as it is: the process and its stores, the 7 views and 13 repo tabs, the Agent tab end to end (the hat,
  # one message's path, the backend switch, the 14 prompt blocks, context, both kinds of memory, the 109 tools and 3
  # scopes, every command, injects, the live feed, late replies, Settings → Agents, where its state lives, its 37
  # routes), ideas → specs → one chunk's build, repos (import, tiers L0–L8, snapshots, run, git/CI), NEXUS inside
  # Idearium, the 217 routes by group and the event names. Every reference resolves; test-nexus-atlas-refs now holds it
  # to 0 dead references. The earlier atlas is archived (docs/atlases/_archive/idearium-atlas.pre-0.39.270.md).

# ── ADDENDUM 2026-09-27 (0.39.271) — docs/2026-09-27-one-idearium-phases-living-spec-nodes-phasemap.spec ──
# Idearium is one app: the top bar is always Welcome + Repos; Create and Build are the last two entries of the
# open repo's own tab row, and their views carry a bar back to the repo ("two ideariums" — James).
# Phasemap + Roadmap are one Phases tab (idearium/repo/phases.js, docs/phases-manager.spec): every phasemap form,
# board/layers/table/maps, status, add, and build (Versionium snapshot first, then the repo's agent). Phasemap's
# verification tiers + graphs moved to the Intelligence tab. The Spec tab shows the living spec first
# (idearium/repo/living-spec.js); the spec-engine chunk builder is under "build manifest". Routes added:
# repo.phases.{get,runs,status,add,build}, repo.living-spec, nexus-self.{versions,snapshot}. Repo snapshot lists
# read the repo's own versionium branch, newest first (they read the first 200 commits of every repo). The run
# route takes `from` (continue a test.all) and keeps each failure's debug report.

# ── ADDENDUM 2026-09-27 (0.39.273) — docs/2026-09-27-idearium-codebase-toolkit-phasemap.spec, docs/code-intel.spec ──
# James: "I want idearium solid for building codebases. Fully built, enterprise grade. Agent tools completely solid,
# all context is easy to search and understand for each chunk."
# 1. Chunks are structural (lib/code-intel/chunker.js 2.0.0): never cut mid-body, a declaration's doc opens its chunk,
#    ≤150 lines (split at members / cases / sub-headings), every line once, ids from kind + qualified name. Measured
#    on 0.39.272: 1054 of 3584 chunks began at a nested function and 984 ended in the next symbol's doc.
# 2. Every chunk has a card (indexes/cards.json): kind, qualified name, signature, doc, one-line summary, neighbours,
#    what it uses and what uses it — each with its basis (import | same-file | name) — and its tests. A BM25 index
#    (indexes/search.json) makes the code itself searchable, not only symbol names and paths.
# 3. Routes: GET/POST /api/repos/:uuid/code/:op (idearium/repo/code-api.js) — overview, tree, search, grep, chunk,
#    outline, read, definition, changes; edit, write, delete, move, batch, check. Every write is an .inject (review mode
#    stacks a later edit onto the pending proposal; auto mode applies all-or-nothing); a syntax-breaking write is
#    refused unless force. /api/repos/:uuid/search and /chunks are unchanged.
# 4. The repo page has a Code tab (search by meaning or exact text; any chunk's card and code; links follow uses).
# 5. Agents: eleven idearium.code_*.tool tools; the harness scope lists code_map/search/chunk/read/edit/write/check +
#    loom.find (loom.read/write stay allowed, no longer listed); the persona and the card block name them.
# 6. RepoLayer.readTextFile/deleteTextFile: an imported file is read and deleted as its real bytes, not its chunk (a
#    chunk of a file over max_chunk_bytes is a truncated reading — proposing an edit against it wrote the truncation).

# ── ADDENDUM 2026-09-29 (0.39.280) — the build surface (docs/2026-09-29-build-surface-phasemap.spec) ──
# repo/file-state.js (BS2), repo/deviation.js (BS3: from the baseline and since the last version, recalculated on every
# repo snapshot and on a major file change — config repos.deviation_major_files / _fraction), repo/spec-plan.js (BS5:
# the agent writes <spec>-phasemap.spec, bottom-up by layer with the axioms; validated by loom's parser; refused if not
# bottom-up), repo/build-plan.js (BS6: gates mapped → snapshot → dispatched → replied → landed → closed; the ledger
# per step). api/build-surface.js (BS7): GET files/state, GET|POST deviation, GET|POST environment,
# POST environment/setup, GET|POST spec/plan, POST spec/build, GET plan, POST manage — every write-side step behind a
# Versionium snapshot. UI (BS8–BS11, BS18): Files states + Manage, the Spec tab's build bar, Phases ▶, Settings
# environment + the console embedded (settings.html?embed=1), the plan panel, Start building, Sync & CI theme,
# window-chrome.js for the pop-outs. BS13: _buildIdentity builds a code spec with no repo as its original, else the
# repo-agent default. BS15: deleting a spec.codegen repo clears its document spec's codeSpecUuid (kept in
# codeRetired), unlinks the shared hat and removes a branch's worktree (branch kept).

# ## ADDENDUM 2026-09-29 (0.39.281) — the Provider economy page (docs/2026-09-29-provider-economy-phasemap.spec EC5, EC7, EC8)
# api/index.js: GET|POST /api/economy and GET /api/economy/:what (usage | limits | routing) proxy to guardian (one
# authority for the policy). ui/settings.html → Provider economy: every provider's tier, enabled, limits (jobs per hour
# / day, tokens per day, concurrent, min gap), quiet hours and on-limit action; job types and their allowed tiers; stage
# tiers; the router's exploration and minimum records; live usage against each limit; learned token limits drawn as a
# graph (input tokens by outcome, the safe limit marked); the router's scores; what is not included, on purpose. Changes
# queue and save as one POST. EC5: a reply from a stage-tier provider (default: local) in an auto-inject repo is staged
# on repo-<uuid>@staging (a Versionium commit, causedBy economy:<tier>:<provider>) instead of applied; promote is the
# existing code/promote. EC7: a build with no chosen provider is ordered by the learning router once the ledger holds
# enough build outcomes (seamRecord.routedBy says so). Proven by tests/modules/test-economy.test.js and
# tests/probe/economy-console-chromium.js.

# ── ADDENDUM 2026-09-29 (0.39.282) — idearium 4.13.0 ──
# repos.default_provider decides who answers a repo that chose no provider; its default is ollama (James: "Ollama
# should be default"), and clearing it restores guardian's first agent. desktop.user / desktop.password (default nexus
# / nexus) are the repo desktop VM's login: set at provisioning, applied through the guest agent on every boot, shown
# in ui/desktop.html. A plan or manage job whose reply fails reply.accept (lib/step-gate.js — a refusal with no code)
# reads blocked, with the reason, never replied; no empty file is written (code.write).

# ── ADDENDUM 2026-09-29 (0.39.283) — idearium 4.14.0 ──
# Each phase build asks in a FRESH chat (repo-agent dispatch { session } = its runId). When Ollama drafted a phase or
# a writing manage action, the drafted files (full content from their inject nodes) go to a guardian agent in one
# plain conversation (lib/draft-review.js; repos.review_provider, '' = guardian's first; repos.draft_then_review turns
# it off); the review is its own run linked by draftRunId, with its own shadow. Every manage, plan and phase run
# declares its shadow (lib/shadow.js): what must come back; an absence is a gap and a liminal item, and the run reads
# incomplete. Run states: blocked, incomplete, reviewing, reviewed, skipped. The Manage modal is a workbench
# (idearium/ui/js/file-manage.js, css/file-manage.css): actions grouped and marked WRITES/READS, line scope with a
# live preview, related code, who does it, the pipeline stated before sending, the file's run history.

# ── ADDENDUM 2026-09-30 (0.39.284) — idearium 4.15.0 ──
# Map: docs/2026-09-30-idearium-coding-flow-phasemap.spec (W0–W6) and docs/2026-09-29-nex-node-store-phasemap.spec (N30).
# James: "most important. get it coding the projects" · "the phases tab needs to populate with the plan" · "below the plan
# … the worksurface" · "the create and build tabs … back to the main navbar" · "consistent with the main ui".
#   W1  speceng.codegen branches the original with cos/workspace branchWorkspaceAsync (execFile) — the sync git on a
#       91 MB tree had held the event loop 3.5 minutes (OFFLINE, the build trigger refused on :4800).
#   W2  a plan run always lands a phasemap: the agent's file, else a map in its reply text (planFromReply), else one
#       DERIVED from the spec's own sections (spec-plan.js derivePlan; meta.planned_by/reason/planned_at). An invalid
#       agent map is kept as <map>.agent-draft.txt. POST /api/repos/:uuid/spec/plan {derive:true} = at once. CLI:
#       idearium repo plan <repo> <spec> [--derive|--dry] · repo plan --dry --file <spec> · repo phases · repo build.
#   W3  GET /api/repos/:uuid/worksurface — a projection over .inject nodes and idearium_phase_runs: each changed file
#       (newest state), its unified diff against the file before it was applied (or as it is now), +/−, the run that
#       made it, its actions; the tools given (scope, listed) and every call made. Phase and plan runs keep their tool
#       calls (tools on the row). UI: js/work-surface.js + css/work-surface.css under the Plan panel.
#   W4  Create and Build on the main bar (not the repo tab row); Build ▾ → Build this repo (Home's Start building +
#       the Plan panel). A sliding ink under the active tab; dropdowns animate; views fade in.
#   W5  css/nexus-theme.css (the main UI's palette, token for token; 'midnight' = the look before; 'graphite'),
#       js/theme.js; config ui.theme / ui.accent / ui.motion; the settings console's Appearance page.
#   N30 GET|POST /api/history/import, PUT /api/history/import/upload, /archive-import.html (lib/history-import-job.js
#       runs cli/import-history.js as a child); /import-archives in the Agent CLI; the Clear Glass pane's intent.

# ── ADDENDUM 2026-10-01 (0.39.285, 0.39.286) — docs/2026-10-01-routing-registry-genesis-phasemap.spec ──
# 0.39.285: GET /api/repos/:uuid/file/versions?path= and /file/version?path=&commitId= (Versionium's files layer; the
#   Files tab's Version history). setChunkAgent accepts a FAILED/ESCALATED chunk (back to pending, the failure kept as
#   priorFailure). The Plan panel shows a code spec's build; an unbuilt file in the Files tab says its chunk's state.
# 0.39.286: routing and fallback — config routing.* (mode, chain, fallback_on, max_hops, attempts_per_hop,
#   breaker_threshold, breaker_cooldown_ms, skip_open), GET /api/routing, GET /api/routing/plan?block=&agent=,
#   POST /api/routing/breaker/reset, `idearium routing`; speceng.build walks lib/pipeline-routing.js's route and keeps
#   each hop on the chunk (chunk.route). spec-engine/blocks.yaml gains block 11, `registry` (dependsOn build_order).
#   POST /api/repos/:uuid/architecture also writes the registry as nodes (nodes/<type>/<id>.<type>, node-export envelope)
#   and reads routes, CLI commands and events. A `type: system` spec with no template starts from genesis.
#   Emits (existing): idearium.repo.architecture.written now carries { nodes: { written, unchanged, archived } }.

# ── ADDENDUM 2026-10-01 (0.39.287) — learned routing ──
# routing.mode 'learned' (default): candidates are providers and Ollama models (ollama:<model>, from routing.ollama_models);
# every chunk hop is recorded to lib/economy/ledger.js under its chunk type (build:<block> or build:file.<ext>); from
# routing.learn_min_records outcomes on, the route is ordered by success rate for that type (lib/pipeline-routing.js).
# GET /api/routing/learned. A WARP cache hit is not recorded as a model's success.

# ── ADDENDUM 2026-10-05 (0.39.305) — docs/2026-10-05-build-from-the-spec-phasemap.spec ──
# James: "like it needs to use the templates as default." · "nexus needs to be able to build itself from within also.
#   i havce hundreds of specs i want built. that why i had the resuable architecture"
# SB1: every new document spec (createSpec with no explicit templateIds: []) is framed by config specs.default_templates
#   (default axioms, architecture, schemas, checklists). Each pending section whose template has text for it carries
#   chunk.frame { templateId, text } — the shape its agent fills; the section stays pending. meta and purpose are never
#   framed. The manifest records templateFrames and templateFramesMissing. A named template still seeds verbatim.
# SB2: setAuthorWords(specUuid, sections) (spec-engine default export) keeps manifest.authorWords and completes the
#   sections his words name, by agent 'author' (purpose ← idea + purpose); a section an agent or a template wrote is
#   kept. workshop.save calls it on every save and returns `authored`; RepoLayer.ingest({ bare }) takes `description`
#   (the workshop passes his first words) instead of "bare repo: <name>".
# SB3: a document section's prompt is domain agnostic — his words, the frame, the earlier sections as bounded excerpts
#   (lib/spec-digest.js, meta and his own left out), no comp_id/seam_id/contract_id, the axioms by meaning. blocks.yaml's
#   meta/purpose/axioms/schema/api/events descriptions no longer name comp_id, JAA or AXIOMS-v1.0.
# 0.39.306: findPriorSection skips sections written by 'author' (his words are his spec's, never another's reuse).
#   Mapped (phasemap 1.1.0, SB8–SB14): per-block promote options + write-in, the .spec file as the artifact, reuse keyed
#   on the block contract, block and component chunking, the registry block driving the file tree, order and checklist.
# 0.39.307: chunk-dispatch passes kind 'section' for a document section (lib/seam/detector.js: 200-char floor, markdown
#   endings accepted, no prompt-relative too_short). POST /api/repos/:uuid/agent/settings {useGuardian:true} with no
#   guardian agent chosen picks one (current → default if a guardian agent → chatgpt → first); none → 409 with why.

# ── ADDENDUM 2026-10-05 (0.39.328, 0.39.329) — docs/build-context.spec · build-from-the-spec phasemap BC1, BC2 ──
# James: "We need the agents to use it." · "Parse rhe axioms in the docs folder. Do not deviate They are law" · "They need
#   context. All of it. From the hat/repo"
# 0.39.328 (BC1, built before it was mapped — drift recorded in the phasemap): lib/build-context.js packs a file
#   chunk's relations; spec-engine _buildFilePrompt sends the 3 lower files it is most about in full and every other one
#   by interface (rankFiles / interfaceOf) — was the first 12 in full, the 13th unseen.
# 0.39.329 (BC2): a file build gets every context source the Agent tab has, through four repo prompt blocks, when:
#   'build', ON by default (build-memory, build-context, build-atlas, build-code — lib/repo-prompt-blocks.js
#   renderBuild/enabledBuild), editable in Settings → Agents; a block switched off costs no search; a failed source is
#   warned with its reason. The build persona is the repo's 'persona' block as edited ({persona} = the hat's generated
#   persona; off = none) — _personaAsEdited in _buildIdentity, so plans wear it too. speceng.build's response
#   memory = { chars, used, sources, failed, buildContext }; the chunk.complete event's buildContext (declared in
#   event-taxonomy.cjs) = { chars, used, sections }.

# ── ADDENDUM 2026-10-05 (0.39.330) — docs/2026-10-05-verified-primitives-phasemap.spec VP0, VP7 ──
# James: "the settings tab needs to be cleaned up … With catagories of options like github. Not in a long list. In tabs."
# The repo's Settings tab (idearium/ui/js/repo-settings.js renderRepoSettings — moved from app.js): categories
#   General · Files & danger zone · Agent · Prompt · Hat & tools · Environment · Desktop, one pane at a time, the choice
#   remembered per browser. The whole-console iframe (repoSettingsConsoleEmbed) is gone; the prompt blocks render only
#   in Prompt (no longer also under Agent). The environment option list and the desktop's VM settings are behind a
#   button. settings.html takes ?tab=agent|prompt|hat|env and &single=1 (one view: no tab strip, no subtitle).
#   No route, no API change. Mapped (VP1–VP6): confidence from evidence, adversarial review, the repo lens on the user
#   model, the primitive field, provenance, debug + intelligence in the Debian desktop VM.
# 0.39.308: RepoLayer.ingest forges the repo's hat (lib/repo-hat.js ensureRepoHat) when the repo has a compartment, and
#   returns { hat: { ok, name, created } | null }. No compartment → no hat, as before. A failed forge is logged, never fatal.
# 0.39.309 (SB12): the registry section's prompt ends with lib/registry-plan.js REGISTRY_FORMAT (a yaml components list).
#   POST /api/spec-engine/specs/:uuid/codegen plans from it when it parses (plan.planSource 'registry'; body.freePlan
#   forces the agent planner) and answers registry { used, components, problems }; the code spec keeps manifest.registry.
#   POST /api/repos/:uuid/verify adds checks.registry and a 'registry' failure per promised file that is missing, empty
#   or unparsable (in byFile, so the prove loop sends it back). createFileTreeSpec honours a planned file's dependsOn.

# ── ADDENDUM 2026-10-05 (0.39.335) — build-from-the-spec phasemap SB35 ──
# James: "why are the agents still not using the context. fix it. actualy fix it. do not hand it back until you. wasting
#   my fucking tokens"
# Every agent entry point (POST /api/repos/:uuid/agent/prompt, …/agent/blocks/preview, …/agent/late/adopt, the phase
#   build and its review, speceng.build's repo context) takes its repoDir from _agentDir → _ensureIndexed(repoUuid):
#   waits (≤ IDEARIUM_AGENT_INDEX_WAIT_MS, 120 s) for a nexus-self sync of that repo (nexus-self.js syncing(uuid));
#   uses the first of materializeDir, nexus-self/repos/<uuid>, data/projects/<uuid> that holds indexes/cards.json; when
#   none does and the sources are on disk, runs runImportPipeline there (as POST /reindex) and re-grounds the hat's
#   persona; concurrent sends share one run. A failure is warned and the send still goes. No route or shape changed.
# nexus-self: flushTables() (idearium/lib/db.js) after each system's annotate; a repo whose nexusSelf mark was lost is
#   found by name (source 'nexus-self') and updated in place, not re-ingested.

# ── ADDENDUM 2026-10-05 (0.39.336) — build-from-the-spec phasemap SB36 ──
# James: "the agents job is to find context. ollama, copilot, guardian agents need to be able to use the agent tools."
# GET /api/repos/:uuid/code/:op (what the agents' idearium.code_* tools read) takes its directory from _agentDir (SB35):
#   the one that holds indexes/cards.json, indexed on demand. Writes keep the layer's own directory.
# lib/repo-prompt-blocks.js 1.4.0: tool-syntax is when 'tools' (guardian and ollama) and says the tools run in Nexus, not in
#   the model's built-in tool list; context-tools names memory only (context rides on every send since SB34). A stored
#   block text equal to an earlier default (PREVIOUS_DEFAULTS) follows the current default; a text written by hand stays.

# ── ADDENDUM 2026-10-05 (0.39.337) — build-from-the-spec phasemap SB37 ──
# lib/repo-prompt-blocks.js 1.5.0: block 'workset' (when tools; a template like tool-result, never in the first message;
# placeholders {workset} {reads}); worksetTemplate(blocks). lib/repo-agent.js dispatch sends body.tools.worksetTemplate and
# body.tools.question (the message as asked) to copilot for Ollama, null for a browser agent, and returns out.workset.

# ── ADDENDUM 2026-10-05 (0.39.338) — build-from-the-spec phasemap SB38 ──
# James: "the prerequisites, the questions, right? That way, then if it can't, if it can't find context, then it'll, it'll
#   just ask me the rest, or reference the past conversations"
# lib/context-prereqs.js check({ repoDir, message, agentId, record }): intent (explain · change · debug · build, by its
# words), target (code-intel query, top hit), the intent's checklist, each item found in the index, remembered from a past
# conversation (agent-memory search: this repo's agent, then copilot), or missing → a question for James. record: a
# lib/shadow.js declare/settle, each missing item a gap. lib/repo-agent.js prereqsFor() → the 'prereqs' block
# (lib/repo-prompt-blocks.js 1.6.0, when always, before 'question', {prereqs}); dispatch records, the preview
# (POST /api/repos/:uuid/agent/blocks/preview) does not. The dispatch's context carries prereqs { intent, target, items, ask, shadow }.

# ── ADDENDUM 2026-10-05 (0.39.339) — build-from-the-spec phasemap SB39 ──
# lib/context-prereqs.js 1.1.0: domains code · data · topic; learn() (async, picks the domain); registerDomain().
# nexus.learn.tool (lib/agent-tools/tools/query/learn.js, category Memory & thinking). Prompt blocks 1.6.1: context-tools is
# one line naming nexus.learn.tool. The repo agent sends its checklist (body.tools.checklist) to copilot for Ollama.

# ── ADDENDUM 2026-10-05 (0.39.340) — idearium-agent-ready-master phasemap DK2 ──
# James: "when clicking on setup desktop, i want to have a popup with the progress … asking for the username and password.
#   and i want options for the vm"
# ui/js/desktop-setup.js openDesktopSetup(repo) (+ css/desktop-setup.css): Account → VM → Progress. Writes through the
# routes that exist: POST /api/config (desktop.user, desktop.password, desktop.ram_mb, desktop.cpus, desktop.network —
# actor 'user'), POST /api/repos/:uuid/environment (options.desktop, options.extras), POST …/environment/setup; reads
# GET /api/cos/testenv for progress. POST /api/repos/:uuid/environment/setup now passes the desktop account
# (desktop.user / desktop.password) to cos/testenv/setup-job.js, as POST /api/cos/testenv/setup always did.

# ── ADDENDUM 2026-10-05 (0.39.354) — workshop-codex-rewind phasemap WS7 (and part of WS6) ──
# James: "okay spec workshop looks like shit. needs to be enterprise grade. feed the pipeline" · "needs to be a full
#   workshop. like a full document writter. emerge. like we talked about. animated, alive, like void, like not a small
#   little ui,fully featured,"
# ui/workshop.html + css/workshop.css + js/workshop.js replace the WS4 page (kept: ui/_archive/workshop-0.39.300-ws4.html);
# the Void's sky (js/void-sky.js) is back behind it. lib/workshop.js: PART_TIERS (minimum · mods · components over the
# spec engine's blocks), TIER_ORDER, MODES (manual · assisted · stretched; a new session is assisted), MODE_GUIDE (said
# in feedPrompt), partsOf(session, blocks), setMode(session, mode); editSection takes part (kept on add) and
# move ('up' | 'down' | index). /api/workshop/:id GET answers { workshop, ambition, feeds, parts, modes }; POST takes
# { mode } and answers { workshop, parts }; …/feed and …/proposal/:pid answer parts too. The page's SEND TO THE PIPELINE
# uses the repo's routes as they are: …/save → GET /api/repos/:uuid/spec/plan?path= → POST …/spec/plan {path, replan}
# (watched on GET /api/repos/:uuid/plan?map= until its PLAN run is replied / failed / blocked; {derive:true, replan:true}
# when he asks) → POST …/spec/build {path, phase?}. app.js's nexus:repo.open takes subtab 'phases'.

# ── ADDENDUM 2026-10-05 (0.39.355) — cli-data-code phasemap PB1–PB5 ──
# James: "okay. i clicked on a phase in the phases tab in nexus core to have it built. it needs to actually build it"
# config routing.min_build_b (default 3, 0 keeps every model; Settings → Routing): the derived escalation ladder
# (lib/pipeline-routing.js 1.2.0 ladder → { rungs, below, from }) leaves off sized Ollama models smaller than it and says
# so; a written routing.escalation is taken as written. _phaseBuild: an attempt that replied but changed no file
# (PRt.changedAnything — no inject, no write tool that succeeded) is 'incomplete' (row.unchanged), so the ladder climbs.
# POST /api/repos/:uuid/prove takes { debt: 'baseline' | 'repair' } (default: baseline for a Nexus repo, repair
# otherwise); with baseline the loop verifies once before it builds and each round is BV.against(verify, baseline,
# { built }) (lib/build-verify.js 1.1.0): failures that predate the run, in files it did not build, are known debt —
# round.known / round.knownFiles, shown on the Plan, never sent back. cos/runtime/run.js resolveDeps: a quoted string is
# an import only after require( / import( / from / import; _archive/ is not checked.

# ── ADDENDUM 2026-10-05 (0.39.356) — cli-data-code phasemap LS3, LS4 ──
# James: "also the dom mutator/node anchor, or ollama or cpilot stream live into the worksurface panel and code tab."
# POST /api/repos/:uuid/agent/stream (repo.agent.stream, WRITE_IDEAS): { event: dispatched | chunk | complete | error |
# timeout, jobId, model?, text?, fullLen?, chars?, generating?, session? } → os.broadcast('idearium.repo.agent.feed',
# { repoUuid, event, jobId, source: 'ollama', provider: 'ollama · <model>', model, … }) — the guardian feed's event and
# shape, SSE only. lib/repo-agent.js sends tools.streamUrl beside progressUrl. The page: app.js agentLiveHtml(uuid) /
# agentLivePaint(uuid) draw the Agent tab's feed state (AGENT_FEED) into every [data-al="<uuid>"] slot — the Code tab
# (.cs-live, above activity) and the Plan panel (.pp-live, above the work surface); an Ollama chunk is appended exactly.

# ── ADDENDUM 2026-10-05 (0.39.357) — spec-workshop-rebuild phasemap RS5 ──
# James, asked "Should the workshop's start page become the RS5 'photoshop style' template picker?": "yes with a custom or manual."
# GET /api/workshop/templates → { custom, blocks (the 11), templates: [{ id, label, description, group: custom | document |
# cos-archetype | cos-blueprint | saved, default (genesis), builtin, preview: [{ id, title, tier, filled, laid, excerpt }],
# files? (COS, { path, layer }), roles?, note?, version?, versions?, basedOn? }] } — + CUSTOM first, genesis first of the
# documents (spec-engine's own 'custom' is the + card). POST /api/workshop takes { template, mode }: the template's sections
# (lib/workshop.js templateSections: spec-engine templateSeedSections — the parser createSpec seeds with —, a COS template's
# files as the Build Order part, a saved one's sections as saved; the MINIMUM parts it does not fill laid out empty; never a
# part the source already has) after the source's; the session keeps template { id, label, group, version? }; CUSTOM is
# manual unless a mode is given; no title → the template's label. POST /api/workshop/templates { workshop, label?,
# description? } → a saved template (table idearium_workshop_templates, one row per version): a new label (or a workshop not
# from a saved template) is version 1 of its slug (or the slug's next); no label from a saved template's workshop is that
# template's next version. POST /api/workshop/templates/:tid/remove (saved:<slug>) appends an archived row — every version
# kept, no longer listed; a built-in id is refused (400). lib/workshop.js makeSession keeps a section's part and takes mode
# and template. The page: ui/js/template-picker.js (window.TemplatePicker), #np in workshop.html; ?from=idea:<uuid> opens
# the picker with the idea as START FROM; ?from=library|repo opens straight into the writer, as before.

# ── ADDENDUM 2026-10-06 (0.39.358) — RS5 follow-up ──
# James: "where are the quick spec templates and the photoshop template start screen" (the workshop opened from nexus/core: a
# blank Purpose). workshop.html?from=repo:<uuid> for a repo whose sources list no .spec file opens the template picker with
# the repo as START FROM (POST /api/workshop { from: { kind: repo }, template, mode } — the template's sections, its repo kept);
# a repo with a .spec, and ?from=library, open straight into the writer as before. The bar has + NEW SPEC (the picker).

# ── ADDENDUM 2026-10-06 (0.39.359) — SB31: every new repo is the skeleton, the idea slots in ──
# James: "This should be what each new repo builds and slots the idea into like a slot. Agnostic." · "then we can have it a
# cos template with reusable components." POST /api/spec-engine/specs with genesis (the default for type: system) makes a
# file-tree spec whose files are the COS archetype nexus-system (genesis 1.4.0's catalog), templateIds kept; the agent plans
# only the slot, and the answer's plan.slot names the components slotted in (or plan.slot.empty and plan.warning, the spec
# still made). POST /api/spec-engine/specs/:uuid/codegen: the code repo is the skeleton with the spec's registry slotted in
# (planSource 'skeleton + registry', no agent), or the agent's components ('skeleton + agent'); an agent that slots nothing
# in is a 422, nothing made. body.skeleton === false keeps the plan without the skeleton.

# ── ADDENDUM 2026-10-06 (0.39.360) — SB42–SB45: a repo grows from its spec, phased, chunked, coded ──
# James: "expanding using the specs, then phased, then chunked, then coded. look at the nexus repo. skeletons need to be
# greyed out until they're coded." POST /api/repos/:uuid/expand { feature, ask } or { feature, components }: on a skeleton
# repo (registry-components.js with the slot) — a snapshot first; the new components slotted into the registry, the
# living spec and the nodes; docs/<date>-<feature>-phasemap.spec written (one phase per component, in build order), read
# by the Phases tab; each code file a pending chunk until a phase writes it. Answers { components, phasemap: { path,
# phases }, written, planned, rejected, snapshot }; 409 NOT_SKELETON, 422 nothing new, 502 no snapshot — nothing written.
# Emits idearium.repo.expanded. GET /api/repos/:uuid/files/state adds the state 'uncoded' (a planned file not coded yet).

# ── ADDENDUM 2026-10-10 (0.58.0) — IA0–IA4: who may act on Idearium (docs/2026-10-10-idearium-access-phasemap.spec) ──
# James: "what about a app password style login in idearium from clearglass panel, then we could accounts per hat/repo?"
# One gate before every API route, /sse and /cfr (idearium/lib/access.cjs decide()). config access.mode: open (nobody signs
# in) · origin, the default (a website — an Origin not loopback nor in access.trusted_origins — or another device signs in)
# · password (everyone but /health and /api/access/{me,login,logout}). An app password (nxa_<id>_<secret>, kept as a
# sha256 hash) holds a label, an optional hat, repos ('*' or a list) and CAPS; a keyed caller (Authorization: Bearer, or the
# nx_idearium session cookie from POST /api/access/login — HttpOnly, SameSite=Strict, access.session_days) is held to
# ROUTE_CAP — declared since the start and never read until now — and to /api/repos/<uuid> in its list, in every mode; a
# wrong or revoked one is 401. CORS answers only a trusted or signed-in origin (api.cors_origin default 'trusted', was '*').
# Routes: GET /api/access/me · POST /api/access/login · POST /api/access/logout · GET/POST /api/access/keys (admin) ·
# POST /api/access/keys/:id/revoke (admin). Emits idearium.access.key. Files: <data>/access/{keys,sessions}.json, ledger.jsonl.
# Not yet: a scoped key still sees every repo in list routes (only /api/repos/<uuid>/… is held); Nexus's own processes do
# not carry a key, so password mode refuses them (IA6).

## ADDENDUM 2026-10-15 — 0.60.66 intent blocks, the spec framework, builds with their mapped context
# Prompt blocks (lib/repo-prompt-blocks.js 1.8.0) can apply by intent (`when: intent:<name>`, intent from lib/context-prereqs.js intentOf: explain · change · debug · build · spec). New default blocks: 'spec-framework' (intent:spec — the spec compiler's format) and 'build-phase-map' (build — what Nexus mapped for the phase, lib/phase-map-auto.js contextText). A phase build passes `map::phase` to RA.dispatch so a spec it writes is tagged with it. James: "need to inject a framework for generating a .spec file. then need to listen for it to collect it." test-spec-pipeline, test-chunked-phase-build CB-03b.

## ADDENDUM 2026-10-15 — 0.60.68 specs laid out from the templates, genesis by default
# Setting specs.default_template (default genesis). POST /api/repos/:uuid/specs/compile takes template; `repo compile-spec --template`. The spec-framework prompt block carries {template}. James: "Use the templates. The genesis by default." test-spec-pipeline SP-08..08c.

# ── ADDENDUM 2026-10-18 (0.60.147) — a dependency graph before every phase (DG2) ─────────────────────────────────
# James, 2026-10-18: "each phase, has to have a dependany graph before executing."
# _phaseBuild: after DG1 (depends_on closed), lib/phase-graph.js graphFor() assembles the phase's graph from its mapping (MP1),
# DG1's view and the boundary census. With none: 409 NO_GRAPH, the remedy said, no run; `anyway` does not pass it. With one: it is
# written to <data>/phase-graphs/<repo>/<phase>-<hash>.json before anything runs, and graphHash / graphFile go on every run row.
# GET /api/repos/:uuid/phases/graph?phase&map · `repo phase-graph` · the Phases tab's detail pane (js/phase-graph-view.js).
# Map: docs/2026-10-17-pieces-not-order-phasemap.spec addendum (f). Proof: tests/modules/test-phase-graph.test.js 5/5.

# ── ADDENDUM 2026-10-21 (0.60.193) — the nexus Home reads its atlas whole ──
# His screenshot of NEXUS/CORE Home: "docs/atlases/nexus-atlas.md is binary" where the atlas should render.
# - Cause: idearium/repo/nexus-self.js fileText() used the 200 KB chunk limit (MAX_TEXT_BYTES) as its size limit and named anything over it
#   "binary". The atlas has been ~490–550 KB for weeks.
# - Fix: the chunk limit still decides what is chunked into a system repo. A read-only read allows 8 MB, and anything over that is said as
#   "too large to show", never "binary".
# - Proof: test-nexus-atlas-and-glass AT-003 reads a 330 KB atlas whole. It failed with the very message from his screenshot before the fix.

# ── ADDENDUM 2026-10-21 (0.60.199) — an imported project continues from its own roadmap (SD17) ──
# James, uploading MASTERMIND-v0_1_50: "so i can import a project and have it continue? Like the one uploaded" · "yes."
# - Before: a repo's plan was read only from *-phasemap.spec. A project that came with its own roadmap (MASTERMIND: phasemap/phases.json
#   and PHASEMAP.md) showed "no phases", and nothing could continue it.
# - Now: idearium/repo/roadmap-import.js finds phases.json / roadmap.json / PHASEMAP.md / ROADMAP.md (one per folder) and writes
#   <folder>/roadmap-phasemap.spec. Each phase keeps:
#   - the project's own id; P3-UI becomes P3u, because loom's parser needs an id before the underscore, and source_id keeps the original;
#   - its state and percent (status done | in-progress | pending, with source_state and progress beside it);
#   - its edges: blocks and depends_on from the JSON, plus the chains of the markdown's "Critical path" tree. Each edge is named in
#     depends_from with the file it came from, and a tree line marked "unblocked" gets no edge;
#   - its exit criterion, as proof.
#   Files are unknown (the source names none); "⇄ map files & dependencies" fills them. What cannot be an edge (a block naming no
#   phase, a cycle) is said in meta.said. The map is parsed back by loom before it is written.
# - Doors: GET /api/repos/:uuid/roadmaps; POST …/roadmaps/import {dir?, replace?} (409 EXISTS without replace); `repo roadmaps`,
#   `repo roadmap-import`; the Phases tab offers it in its empty state and in the rail ("roadmap not imported yet" · ⇣ import).
# - Proof: tests/modules/test-roadmap-import.test.js RI-01..05 (RI-05 in Clear Glass). MASTERMIND's real roadmap gives 16 phases, 4 done,
#   no DAG problem, and next P0 (9 phases wait on it).

# ── ADDENDUM 2026-10-21 (0.60.200) — what Idearium needed to work on MASTERMIND (SD18) ──
# James: "i just want you to add what idearium needs to work on mastermind."
# Found by driving his MASTERMIND-v0_1_50 zip through the real API in the test sandbox; each line is a stop that run hit, and its fix.
# - The import: a zip whose files all sit under one folder (MASTERMIND's mm9/) lands at the repo's root. lib/zip-ingest.js has
#   stripWrapper, on for project-import.finalize and repo.import-archive only; finalize answers `wrapper`.
# - The roadmap import:
#   - candidates are counted (rankRoadmaps): one that names no phase is left out and listed in `ignored`; the JSON-backed one is primary
#     and is taken when no folder is named;
#   - an edge names its source file by its bare name, because a path in a phase's text is read as a file the phase changes;
#   - the files a section names (with an extension) are carried as named_in_source, for the file mapper to find with no model.
# - Proof: "tests pass" with no package.json test script runs the project's own runner (tests/run-all.js, test/run-all.js, tests/run.js,
#   test/run.js, tests/index.js, test/index.js) and says which; with none, "no test runner" is said.
# - Import checks (lib/import-checks.js): each note line is cut at 400 characters and each body at 19,000, pointing at the full list. One
#   note the store refuses is listed in `failed`; the other checks' notes are still written.
# - Proof: tests/modules/test-mastermind-ready.test.js MR-01..04. The real run gives 1,371 files at the root, 16 phases, P1's graph
#   from evidence, and a build that reaches the agent ladder.

# ── ADDENDUM 2026-10-21 (0.60.201) — any project's tests; a busy Idearium said plainly ──
# James: "okay, remember this is for any project. not just mmine"
# - Proof's "tests" condition, with no command given, reads the project's way (idearium/repo/proof-run.js testWayOf): an npm test script,
#   its own runner, Gradle (wrapper or build), Maven, pytest, Cargo, Go, a Makefile test target. The first match wins; a missing tool is
#   unmet `tool_missing`; finding no way is unmet `no_tests`, with the ways listed.
# - The UI's api() turns a wait that ran out into "Idearium did not answer <METHOD> <path> within Ns — it may be busy …" (name AbortError
#   kept). The upload start waits 60 s.
# - Proof: test-any-project-tests AP-01..03; test-pipeline-root-causes RC-19.

# ── ADDENDUM 2026-10-21 (0.60.202) — a refused proposal goes back to its agent (SD19) ──
# James: "need a retry or automatically ask for the fix if possible, or a tool or something" · "that error needs to be fixed."
# - POST /api/repos/:uuid/injects/:id/apply: when an agent's proposal is refused because linked tests that pass on the current file
#   fail on it, it is rejected with the refusal (the failing tests, expected and actual) as its reason, and _learnFromRejection runs
#   (the agent is told, the lesson kept, the phase built again within repos.reject_retries). The error answer says so, with
#   detail.sentBack:true and detail.regressed:true. repos.retry_on_refusal:false or body.sendBack:false turns it off.
# - UI: toast() counts an identical message (×N) and shows a long one's first line (the whole on hover); wsAct shows a sent-back
#   refusal as a warning.
# - Found, not changed: an Apply clicked before the background evidence finishes is not checked against the tests.
# - Proof: tests/modules/test-refusal-sendback.test.js RS-01..03.

# ADDENDUM 2026-12-16 — Idearium no longer freezes while it reads the disk (NF1-NF3)
# James Brooks, 2026-12-16: "fix rsync" · "like idearium is unstable". Measured the same day: GET /api/context/directory took 43.7 s and
# GET /api/workshop/sources 39.6 s on first use, and :4800/health waited as long as each; COS read the silence as a missed pulse.
# - NF1 lib/spec-census.js _specFiles: the skip list (node_modules, data, _archive, .git) is written with "/", the path it was held against had
#   Windows' "\", so nothing was ever skipped. A path is made with "/" before it is tested. .claude (other sessions' copies of the whole
#   repository) is skipped too. So the list holds Nexus's own specs, once each.
# - NF2 lib/context-atlas.js directory(): a table nobody searches by default (NOISY: the logs, constitution_decisions at 414176 rows and 206 MB)
#   was loaded whole, and kept in memory, to show how many rows it has. It is listed with rows null ("?"), as the heavy ones already were.
#   Its own search (sources: ["jaa:<table>"]) is unchanged.
# - NF3 environmentSetup: a repo whose folder is not on disk gave "Cannot read properties of undefined (reading 'extras')"; it says so (409).
# - Not done: the scan is still in Idearium's own process. Delta-replay (Emerge spec, 2026-12-14) is what removes it altogether.

# ADDENDUM 2026-12-20 — TK: the repo agent works a repo's tasks, one by one, to the end (MAPPED, nothing built)
# James Brooks, 2026-12-20: "idearium needs to build everything end to end in the repos. like i need to be able to talk to the repo agent and
# have it use the tools to figure it out." · "like i need to be able to give the agents tasks. or have them break down tasks into requests, they
# have the tools, and idearium has all it needs. they just need to follow tasks one by one." · "small of steps as possible ... this needs to be
# able to replace you for my projects asap. builds from specs imported or creating a new repo."
# HAVE (read 2026-12-20, each at its line):
#   the agent: Agent tab -> POST /api/repos/:uuid/agent/prompt (api/index.js:4384) -> lib/repo-agent.js -> inference tool loop, at most 6 tool
#     calls a message, 12 the cap (inference/tool-runtime/tool-runtime.js:756). Its tools: loom find/card/read/write/test
#     (inference/agent-tools/tools/loom/harness.js:81-163), idearium code_map/search/grep/chunk (tools/idearium/code.js:92-139), ~100 more.
#   the tasks: raid/pipeline/task-ledger.eg: open (:85) writes one task per file of files.eg (shape :9-12, each with a check), next (:113),
#     finish (:125), progress (:144). Made by RAID's run (run.eg:348). Taken only by hand (raid/pipeline/cli.eg:368-369).
# GAP (capability): no agent tool makes, takes or finishes a task; nothing hands the agent the next task after a reply (one message, one loop).
# James Brooks, 2026-12-20 (the newer word, it leads): "the tasks have to be small. a real file with a spec for each file. each file is one
# unit using the smallest amount of code per part. using the architecture spec logic. each layers components one by one, and its components
# components. each layers cores with its components, layer by layer."
# The architecture spec already says it: Emerge emerge/spec/architecture.spec.eg map_and_build (:342-373): BC1 a spec and its DAG are the build
# contract Idearium builds from, one file per unit; BC2 the DAG's order is the checklist, bottom up, each step one unit, ticked when its file
# exists, its test passes and the gate holds, the next opens only on what is ticked; "Idearium runs the list, it does not read it".
# A task is one unit: one spec, naming one file. Emerge's template is that tree (Projects/1-Active/Emerge/template, 20 .spec.eg measured
# 2026-12-20; the architecture spec says 36): os -> its layers (interface, memory, network) -> each layer's cores (api, cli, application/gui)
# -> their components -> primitives -> functions. Each spec names its file, slot and level (template/os/interface/api/component/primitive/
# function.spec.eg:5-10, file = "…function.eg", slot = "primitive"); level 0 is built first.
# THE STEPS, smallest first; each proven before the next:
#   TK1 the tree: a repo's specs, one per file, in the template's tree. A new repo: the template laid. NOT READ: how imported specs come into
#       the tree (Emerge kinds/spec/nested.eg, the reader for his YAML-block specs, is written and not built).
#       STATE 2026-12-20: GAP, not built; no repo made (ledger e71). Idearium lays a new repo one way: Create repo (ui/js/app.js:1542, POST
#       /api/repos bare) -> repo.ingest (api/index.js:5681, lay at :5722) -> pipelineLay (repo/build-plan.js:389; its ask holds dir, name, words
#       only, :395) -> raid/canvas/canvas.exe Project.lay (build-plan.js:274-276; project.eg:10; made/begun.eg:12) -> core.exe adopt from a
#       fixed source, the default core: raid/canvas/automation/pipeline/idearium/build/work/core.eg:33. core.exe lays from any core folder
#       (Emerge emerge/lang/cie/core/make.eg:2-5; adopt :108-117, copy :86-95, new uuids :133 and :138-140): the road gives it no other.
#       Import (api/index.js:5759) copies files and lays no core; the template's uuids would be copied (make.eg:184: a copied folder needs its
#       own). The template is in Emerge only (Projects/1-Active/Emerge/template); the lay finds Nexus (build/work/root.eg:6), which has none.
#       His words at build-plan.js:385 (2026-12-18): "each new project uses a slotted core which also the default core."
#       NEEDS his say: the template copied to Nexus; the lay's source able to be the template (core.eg:33), every new repo or only when asked;
#       canvas.exe built again with it (make.eg:192-202); then one test repo by Create repo. Not run: core.exe adopt from the template.
#       20 or 36: 36 was counted before his edit (ledger e27, e31); his edit (e32, 21:08-21:14) took out default/, os's slots and network's
#       component tree: 20 on disk. architecture.spec.eg:369 still says 36.
#       TK1 AGAIN 2026-12-21, his answers (ledger 2026-12-20 e73, e74; 2026-12-21 e1). James Brooks: "The template. And picking what cores to
#       pick. Starts with the main core from the architecture doc. The main core is what everything builds from. Builds each layer from it. Slots
#       the idea or end state into the slotted core." · "From the list of cores. Need a core builder. Find the default one in the template folder
#       in the emerge/emerge folder. The specs in the spec folder also" · "cores/os" · "These cores at to make any project using each layer and
#       the specs to understand what is needed. Only uses the deepest layer as its deepest layer."
#       THE CODER'S READING, his to correct: the list is Emerge cores/os. The default one is its main core, default/core.eg (his: "the main core
#       is the default one in the cores folder", Emerge architecture.spec.eg:405; the same bytes as emerge/core/default/core.eg), and the 14
#       cores of spec/emergeos.spec.eg (:30-114), each its spec in its own spec folder. What a project needs is read from the specs: its end
#       state's needs, worked back to the cores that give them and on through what each takes (Emerge kinds/spec/chain.eg plan, :27), down to
#       the main core and no deeper. The core builder is core.exe: the main core laid first, then each needed core from it, its spec in its spec
#       slot. The idea or end state goes in the main core's idea slot (build/work/core.eg:22-28, as today).
#       STEPS, each proven before the next:
#       B1 cores/os into Nexus (Emerge the source, unchanged): its own 16 files and default's encoder; the 394 old copies under from/ (100 .js)
#          left in Emerge. Proof: the copied files the same bytes in both.
#       B2 needed: one .eg unit beside the lay (build/work/), with its test: a project's needs -> its cores, by chain.eg over emergeos.spec.eg;
#          a need no core gives is a gap, said. Proof: its test.
#       B3 the lay (build/work/core.eg:30-34): the main core from cores/os/default, then each needed core laid in <layer>/<core> with its spec.
#          Proof: a lay into a scratch folder, read by core.exe line; each spec the same bytes as in cores/os.
#       B4 a project's needs: a spec dropped in New project gives its end_state needs; a sentence: its words matched to the cores' gives, the 3b
#          (made/picked.eg) only for what words leave, marked as filled by a model. Proof: one spec and one sentence, each to its cores.
#       B5 canvas.exe built again (make.eg:177-203); one test repo by New project; open on his screen; TK1 ticked.
#       Found, not fixed: interface/api, cli, gui in cores/os have empty spec folders; emergeos.spec.eg's parts have no api, cli or gui.
#       STATE 2026-12-21: BUILT, the os from the bottom up (ledger 2026-12-21 e5). His: "Need movement not more maps." · "Interface only needs a
#       Cli interface for the kernal." · "Emergentgraphics and egx are framework." · "Use raid.eg or another systems core as an example". B1:
#       Emerge cores/os/default and interface/cli copied to Nexus emerge/cores/os (112 files, diff -r none). B3: the lay (build/work/core.eg
#       laid) lays the main core from emerge/cores/os/default, kind system (as raid.eg), then each core of cores/os holding a spec folder in its
#       own folder (today interface/cli). canvas.exe built again (32 s). Test repo tk1-os, made by New project: Emergence/zips-src/tk1-os holds
#       tk1-os.eg, the five deepest-layer specs (same bytes as cores/os), interface/cli/cli.eg, idea/idea.eg, one encoder at the top; built;
#       GET /api/repos/nexus-id-repo-e606ff09/line: tk1-os (system) and cli (module), ok. NOT BUILT: B2 and B4 (the pick from the specs: today
#       the cores laid are the ones Nexus's cores/os holds); cli's spec slot empty (a gap); the Repos card counts Idearium's own 11 section
#       files, not the core's; named only, the repo was made without words (words start a build, ui/js/app.js:1546).
#       UNDONE 2026-12-21 (ledger e11, e12). His: "Undo that." The lay's core.eg back to its bytes before; canvas.exe built again from it;
#       Nexus emerge/cores, the tk1-os folder and its run file to the Recycle Bin; tk1-os archived by repo.archive. Not undone: canvas's encoder
#       (5 crf-cie-eg files) follows the Emerge it was built with, and the old canvas.exe was not kept. TK1 is back to its STATE 2026-12-20.
#   TK2 the checklist: the whole tree read into one order, bottom up, level 0 first, layer by layer, a unit after every need it takes from
#       (map_and_build.order: "the checklist Idearium runs, bottom up"). NOT BUILT: dag.eg orders the parts of one spec (dag.eg:84); nothing
#       orders a whole tree (architecture.spec.eg:366-370, measured there). Kept by task-ledger.eg: one field per unit, path = the spec's
#       file (shape :9-12), next (:113), finish (:125).
#   TK3 take: the next unit's spec, alone, to the repo agent (api/index.js:4384); it writes that one file, the least code. NOT READ: whether
#       agent/prompt answers after its tool loop ends (6 tool calls a message, tool-runtime.js:756).
#   TK4 tick: ticked only when its file exists, its test passes and the gate holds (BC2); else the failure told, tried once more, then held and
#       said (his "contracts retry"). Progress (:144) on the repo's screen. NOT READ: which tab shows it.
#   TK5 both ways. James Brooks, 2026-12-20: "yes it all maps to each layer of each core. and each layer of each component of each layer,
#       bidirectionnal. like the architecture spec says." MB1 (architecture.spec.eg map_and_build): the map tells the build what to make and in
#       which order; the build tells the map what is (the read-back: terrain.eg); where they disagree is a gap, and the map changes only
#       through the gate. Each ticked unit is read back into its spec before the next opens. terrain.eg today reads the phases' states from
#       their maps (terrain.eg:1-4).
#       James Brooks, 2026-12-20: "yes include. like it needs to make sence biderectionally. look at the architecture spec. emerge/emerge/specs."
#       The rules it must line up with, each at its line (Emerge emerge/spec/, read 2026-12-20):
#       - map logic.spec.eg:75 line_up: "works birectionally and has to line up top to bottom." Each layer's components shaped by their
#         components as primitives, each component by its dependencies (his words in its context.his).
#       - architecture.spec.eg:69-76 A1: each core has its spec in its spec slot; the spec says what must hold, the units say what is; each unit
#         changed is read again and its part of the map written. :74 bidirectional causal chaining: forward from the code, backward from the
#         spec, meeting where they agree; the gap between is tension. Its gap, said there: "nothing writes a unit's reading into its core's
#         spec slot when the unit changes".
#       - core.spec.eg:1046-1051 CH16, CH17: non linear; relation, state and shape change each other; between layers the same, both ways; the
#         ledger written one way, read both ways.
#       HAVE, the backward leg: emerge/lang/cie/to_spec.eg (FC3, emerge.spec:443-463) reads a file into a spec (components, takes, gives,
#       calls). It parses JavaScript only (to_spec.eg:4 uses ./js/parse.eg), so an .eg unit is not read back yet (fixes.note.eg b8). NOT BUILT:
#       reading an .eg unit back into its spec slot.
#       The coder's reading, his to correct: CH16 (2026-12-18) says nothing is built as a pipeline of steps; BC2 (2026-12-20, newer) makes the
#       bottom-up order the checklist. They agree if the order is read from what each unit takes and gives (M2), never a fixed line.
# One task is one unit for one 3b: it wrote a working part 14 of 15 times when the part is one small unit (fixes.note.eg the_3bs.unit).

# ADDENDUM 2026-12-21 — NF4: the nexus Home no longer waits on the file states (files/state in the snapshot's own thread)
# James Brooks, 2026-12-21: "can you fix ideariums performance."
# Measured first, on the running Idearium (:4800), 2026-12-21 (ledger e261): /health 3 ms; GET /api/repos 34-40 ms; the first page load, every
# call under 150 ms; the Repos screen drawn from the list it holds. A click on nexus: the atlas drawn at 1 367 ms, its route waiting 952 ms behind
# GET /api/repos/:uuid/files/state (1 441 ms). files/state alone on nexus/core: 9.0 s cold, /health waiting 7.4 s; at 12% free memory over 60 s,
# the atlas 23.8 s and 39.7 s. Its part that holds the thread: collectFiles over nexus/core's 7 176 files (86.3 MB), 12.4 s cold, 0.78 s warm,
# all of it with the thread stopped, and every byte kept, then thrown away. That is the "loading the Nexus atlas" of about 12 s.
# His framework (Nexus CLAUDE.md section 2), one line each:
#   end state: a click on nexus shows the atlas in about a second, cold or warm, and Idearium answers while the file states are read.
#   have: repo/snapshot.js prepareOffThread with repo/snapshot-worker.js (0.60.604; James, 2026-11-19: "it is meant to chunk all of that, look at
#     the import pipeline.") already runs collectFiles in a worker, no bytes kept. api/build-surface.js _manifest runs it on the main thread.
#   gap: constraint; files/state's file pass is on Idearium's one thread.
#   before the cause: nexus/core is 7 176 files -> _manifest reads and hashes them in one loop -> every request waits -> the atlas, /health.
#   downstream: every route answers during files/state; deviation (the same _manifest) too. The Files badges still take as long as the disk.
#   slope, smallest piece: prepareOffThread({ filesOnly }) runs the file pass alone (no snapshot record) and _manifest calls it.
#   attacked: a worker costs tens of ms on a small repo; the repo record is copied to it; a worker that fails is answered by the same pass inline,
#     without bytes, as prepareOffThread already does when a worker cannot start.
# - NF4 repo/snapshot-worker.js: workerData.filesOnly skips buildSnapshotRecord (the pass that hashes every file for the record).
#   repo/snapshot.js prepareOffThread({ filesOnly }): passes it on, and its inline road does the same.
#   api/build-surface.js _manifest: prepareOffThread({ repo, repoDir, maxBytes: 64 MB, filesOnly: true }); col.entries, col.skipped as before.
# - Not done, the slowest step left: the nexus-self sync's core.read (repo/nexus-self.js _syncSystem), its loop with no pause: 116 s cold,
#   3.8 s warm on 2026-12-21, 38-453 s in the log to 2026-12-19. While it runs Idearium answers nothing. NF4 does not touch it.
# NF4 MEASURED, 2026-12-21, outside Idearium on nexus/core's real folder (7 176 files), the same files listed with the same hashes both ways
#   (one digest): the main thread's longest stall while the manifest is made, old 12 509 ms cold and 719-745 ms warm; NF4 23-24 ms warm (258 ms
#   the first time in a fresh process: its imports). The whole call: 755 ms warm old, 857-867 ms NF4 (the worker's ~100 ms). A small repo:
#   55-75 ms a call in the worker (nexus/pillar, nexus/components), 13 ms inline before; off the thread both ways. Tests: test-build-surface
#   BS2-01 to BS7-03 pass, BS7-04 fails (an Ollama timeout) and the run then waits, before and after alike; test-repo-expand 5 of 7 before and
#   after (EX-03, EX-04a fail on the old code too); EX-04b, the Files tab's states through files/state, passes. Not yet on his screen.
# ADDENDUM 2026-12-21 — RT: a system that leaves the systems list loses its repo (RT1-RT3)
# James Brooks, 2026-12-21: "can you clear out the old repos." · "Only nexus/core stays" · "Yes, change the sync".
# Measured the same day: the Repos screen's nexus card read "17 systems"; lib/nexus-self/systems.js lists 12. orchestrator, architect, loom,
# copilot and ollama-bridge left the list (2026-12-16, 2026-12-18) and kept their repos: sync() made and kept a repo per listed system but
# never took one away, Delete refuses an immutable repo (RepoLayer.archive), and the heal restored any archived one.
# - End state: the nexus card reads 12 systems; the five retired repos archived, kept, readable; nothing else changes.
# - Cause: repoBySystem counted every system repo, archived or retired (rl.list includeArchived); the parent's children came from it.
# - RT1 sync(): a system repo whose system is not in systems.js is archived by the sync (RepoLayer.archive(uuid, { sync: true }): the
#   immutable guard is the sync's own to pass; nothing purged). The heal leaves such a repo archived. A system put back in the list is
#   restored by the heal, as before.
# - RT2 repoBySystem holds only live systems with an active repo; the parent's children are written again when they differ, even when
#   NEXUS.md (its hash) is unchanged.
# - RT3 the result says what it retired: sync() answers retired: [{ uuid, name }].
# - Not changed: the 12 live system repos (Nexus phase builds go to them, api/index.js _phaseRun); the old atlas docs nexus/core lists.

# NF4 ON HIS SCREEN, 2026-12-21 (ledger e268): work/2026-12-21 at d69996b15 holds NF4 (merge f2e25c5ae). COS restarted Idearium itself at 21:37:51
#   (its rule code-moved, after the merge changed 15 files Idearium runs; cos/data/manager/ledger.jsonl mxy9vmuyb). The browser pane, Repos, a
#   click on nexus, /health asked back to back meanwhile:
#   BEFORE (the old code): 1) "Idearium did not answer GET /api/nexus-self/atlas within 20s", files/state 23.6 s, /health waited 20.4 s;
#     2) the atlas drawn at 10.9 s, files/state 11.1 s, /health waited 10.6 s.
#   AFTER (NF4): 1) the first click after the start: the atlas drawn at 1.4 s, files/state 11.2 s in its thread, /health asked 2 423 times, the
#     longest 1.1 s (the atlas route itself, 1.14 s on its first call); 2) the atlas at 0.49 s, files/state 1.4 s, /health at most 0.44 s;
#     3) the atlas at 0.45 s, files/state 1.3 s, /health at most 0.45 s, that once as files/state ended.
#   Still on the main thread, not touched: what files/state does with the worker's 7 176 entries (fileStates, the spec, the injects, 576 KB of
#   JSON: about 0.45 s warm); the atlas route (0.24-1.14 s) and resolve (0.19-0.5 s), each one blocking pass.

# ADDENDUM 2026-12-22 — NF5: the sync no longer walks the worktrees inside Idearium's folder (ledger 2026-12-22 e5)
# James Brooks, 2026-12-21: "can you fix ideariums performance." · 2026-12-22: "Yes, the sync next"
# Measured first: "sync now" (2026-12-21 21:41-22:01, 1 194 576 ms) froze Idearium 48.2 s at 21:43:27 and ended idearium: failed. That was the
# idearium step: guardian's sources written 21:43:24, diagnostic's 21:44:18, idearium's untouched since 2026-12-18 19:31 (its last good sync).
# Its snapshot held 38 022 files, 503 MB (233 s to read outside Idearium): the app's worktrees, whole copies of Nexus, sit in
# raid/pipeline/idearium/.claude/worktrees. The walk: 55 815 files, 36 145 of them there. lib/nexus-self/systems.js skips ".claude/worktrees" by
# its whole path (SKIP_PATHS.has(norm), :68, :93): at the root only.
# His framework, one line each:
#   end state: "sync now" ends with idearium updated and Idearium answering through it; the snapshot walks Nexus's own files only.
#   have: the rule exists (PL26: "a worktree is a copy of the whole tree: its maps showed twice"), at one depth: fix it.
#   gap: constraint. before the cause: worktrees inside Idearium's folder -> skipped() misses them -> 487 MB walked and stored, idearium 38 022
#     files -> its read holds the thread 48 s and fails; nexus/idearium stuck at 2026-12-18.
#   downstream: the walk, the idearium step; apply.js, branch.js, change-pack.js, atlas-generate.js (each asks skipped()).
#   slope, smallest piece: one condition in skipped(): a folder whose path ends ".claude/worktrees" is skipped at any depth.
#   attacked: nothing real lives there; .claude itself is kept as before; the blobs already stored stay (data, not deleted).
# - NF5 lib/nexus-self/systems.js skipped(): norm.endsWith("/.claude/worktrees") -> skipped. Test: test-nexus-self-and-cos-run NS-204.
# MEASURED, outside Idearium, the same live tree, warm: the walk 57 140 files in 18 708 ms (37 470 under the worktrees, 537 MB) -> 19 670 files in
#   616 ms, none there; idearium 39 347 -> 1 877 files; core 8 053 both ways. Tests: 27 passed, 4 failed before (NS-202, RT-001, RT-004,
#   DP-004); 28 passed, the same 4 failed after, NS-204 the new one.
# NF5 ON HIS SCREEN, 2026-12-22 (ledger e11). Idearium restarted through COS 01:47:38 on his "Yes, restart and sync"; "sync now" 01:48:16 to 02:09:00.
#   lastSync ok: true (was false, idearium failed); idearium updated, 1 877 files (stuck at 2026-12-18 before). The snapshot lap 113 363 -> 37 283 ms.
#   Not faster in all: 1 243 981 ms (was 1 194 576). versions 921 882 ms waiting on Versionium (down); core read 51 960, core spec 81 490 (the
#   machine short of memory, not traced). /health over 1 s: 13 times, 171 s in 733 asks (was 166 s); the 48.2 s is gone; the longest now 79.2 s
#   at 02:02:32, inside the versions lap, not traced to a line.

# ADDENDUM 2026-12-22 — NF6: the sync in Emerge, on the WARP 2 ledger (ledger e10, e12). SPEC ONLY: nothing built.
# James Brooks, 2026-12-22: "convert to to eg. than it would have a warp 2 ledger and regression gate." · asked which part, he chose the whole sync:
#   "b, you can use the compiler to convert also. just needs to use the ledger to stop wasting resource"
# Measured (scratch only, nothing in Nexus changed): emerge/emerge/lang/cie/convert_js.eg on today's repo/nexus-self.js: 61 185 bytes in 4.4 s,
#   15 pieces refused (try…finally; import "module" twice; fs.rmSync options; a spread; regex flags i/m x7; assignment in an expression; to this x2;
#   .pop in an expression). eg check stops at line 166: "compartment" is an Emerge keyword. 6 of the 9 modules it uses have no .eg (lib/nexus-self/
#   store.js, systems.js, lib/zip-ingest.js, lib/cos-bridge.js, phasemap/phasemap-map.cjs, lib/ledger-writer.js). Emerge is synchronous: the converter
#   strips await (cie/js/parse.eg:224), so the sync's yields go, and run in Idearium's thread it would hold Idearium the whole sync (20 min).
#   The 2026-12-14 copy, repo/nexus-self.js.eg, is behind the JS and nothing runs it.
# His framework, one line each:
#   end state: the sync is Emerge; each step it takes is a WARP 2 entry (warp/lang/core/warp.eg append, its cause); a step whose input is already
#     in the ledger is not done again; a new version kept only if no worse (warp/lang/core/regression.eg gate).
#   have: the converter (convert_js.eg, from_js.eg); warp.eg (append, head, verify, since); regression.eg (gate, built for tries: warp-2.spec UC2);
#     the way COS runs an .eg (cos/manager/code-moved.eg -> eg build -> eg-build/code-moved.js, required with lang/runtime.js, server.js:894);
#     the sync's own hash skips (repo/nexus-self.js:130 a system, :367 a version), kept on the repo row, not in a ledger.
#   gap: capability (Emerge has no await: the sync must run apart from Idearium's thread, or keep its waits outside the .eg) and map (6 modules).
#   before the cause: the waste measured 2026-12-22 01:48: versions 921 882 of 1 243 981 ms, waiting on Versionium (down) for each repo in turn,
#     every sync again; core spec 81 490 and pipeline 45 211 redone whole for a changed system.
#   slope: the versions step first: 74% of the sync's time, one loop (repo/nexus-self.js:362-382), and a ledger answers it: what is committed
#     for which hash, what is pending, and Versionium down asked once a round, not waited on for each.
#   attacked: a version given up while Versionium is down must not be lost: pending stays in the ledger until committed; the hash skip at :367
#     must keep working the same; the gate has nothing to weigh a version by yet (UC2 not built for versions): said, not invented.
# Open, his call: where the Emerge runs (Idearium's thread, with its waits left to the JS around it, as COS's code-moved; or its own process).

# ADDENDUM 2026-12-22 — SY3: WARP 2, its own repo in Nexus (ledger 2026-12-22 e38)
# James Brooks, 2026-12-22: "can you add warp 2 in a repo?" · given three readings side by side, he chose: "Its own Nexus repo"
#   (his of 2026-12-12: "warp renamed to warp 2, assuming it has een updated, raid module." · 2026-12-13: "warp 2 its own project?")
# His framework, one line each:
#   end state: on the Repos screen a repo nexus/warp-2 holds warp/'s files; nexus/core no longer does; the nexus card counts 13 systems.
#   have: the sync makes one repo per system its list names (lib/nexus-self/systems.js SYSTEMS; repo/nexus-self.js:303). Pillar came in this way
#     (systems.js:54, PIL1). Nothing is built: one entry is added.
#   gap: map. warp/ is listed as core's (systems.js:11); measured: ownerOf('warp/warp-2.eg') = core.
#   downstream: warp/'s 176 files (2 612 565 bytes, the ones the sync keeps, measured) leave nexus/core for nexus/warp-2, with their own versions,
#     spec (warp/spec) and phases. The tag 'warp' resolves to warp-2 now (systemFor reads it as the folder warp/), as his "warp renamed to warp 2".
#   slope: one entry and one test (NS-205); the first sync of only warp-2 and core (POST /api/nexus-self/sync {only}, api/index.js:1254).
#   smallest piece: { name: 'warp-2', dirs: ['warp'], loom: [], entry: null, port: null }. Its name is its core's (warp/warp-2.eg:12); not 'warp':
#     dirOf('warp') already gives lib/warp, the old WARP (systems.js:127). No process, like Pillar, so COS has nothing to supervise.
#   attacked: a place listing the systems by hand would miss it. Searched lib, tests, Idearium's api, repo and ui, cos/manager, cos/supervisor:
#     only systems.js and tests/modules/test-pillar.test.js name pillar (search cut to those folders).

# ── ADDENDUM 2027-01-01 — IDEARIUM IS THE STUDIO FOR EMERGE; EACH FILE HOLDS ITS OWN HISTORY (his; SPEC, nothing built) ──
# James Brooks, 2027-01-01, word for word: "i want idearium to be the studio for emerge. we need all the files in the build folder to compiler with the active folder in projects. like each file holds its own history. do not isolate new changes again."
# Said before, 2026-12-22: "we need studio. i want it it to be the new idearium. but completely emerge based." His Studio is already begun: Studio/Studio.spec.eg (SU1 to SU7, FW1 to FW6, LK1 to LK6) and EmergeOS emerge/spec/os/idearium/idearium.spec.eg (ST1 to ST12). This adds to those; it is not another studio.
# His framework, one line each (the coder's reading, his to correct):
#   end state: one window, Idearium's, where a project of Projects/1-Active is opened, changed and built, and any file is turned back to any version it ever was, from the file alone.
#   have: Studio (his pages, its core, its face as Idearium's); Emerge's compiler builds and keeps a file in itself (--keep, --put, --give, --become, --heal: warp-2.spec TW6, TW13).
#   gap: (1) the Builds folder's programs are not tied to the files of 1-Active they are made from; (2) the files of 1-Active do not hold their history; (3) Studio has no page that opens a file's history.
#   the build folder, read as: every program in Emergence/Builds is built from the files in Projects/1-Active, and can say which. NOT CONFIRMED by him. NOT SEEN: that folder is on his computer, which offers no folder to a cloud session today.
#   smallest piece: one project's files given their history out of git, on a copy, and its program built from them the same byte for byte.
#   attacked: the files grow; a small one most of all (297 bytes became 1,557). An editor shows the history as lines under the program.
# MEASURED 2027-01-01, on copies (Linux, the coder's session; not his screen):
#   js.eg of Emerge, 9 versions: all 9 given back the same. 11,113 bytes alone, 70,103 if each were kept whole, 13,901 as one file holding all 9.
#   make.eg of Emerge's core, 9 versions: all 9 given back the same. 13,111 alone, 97,500 each whole, 18,809 as one file.
#   a program of warp-2's files built from ones that hold their history and from ones that do not: the same byte for byte.
#   SLOW: both files together took 31 s; emit.eg was stopped at 80 s, not finished. Too slow for a whole project as it is.
# DO NOT ISOLATE, read as: a change goes into the project and the file it belongs to, its history with it, and into that project's own ledger.
