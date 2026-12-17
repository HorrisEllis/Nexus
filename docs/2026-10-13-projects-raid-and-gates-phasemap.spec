spec:
  meta:
    name:     projects-raid-and-gates
    version:  1.0.0
    date:     2026-10-13
    release:  "0.60.6 (base)"
    uuid:     nexus-projects-raid-and-gates-phasemap-v1-0000-2026-1013-jamesbrooks-001
    owner:    "idearium (projects as repos: import, history, roadmap, notes) · cortex (RAID: its contract, routes, commands, events, gates) · cos (the check catalogue's stations, the test env) · loom (stable wires) · clear-glass (workflows through the driver)"
    status:   "MAPPED 2026-10-13. Done in 0.60.6: NT0 (notes), PL0 (five of his projects imported for real), CK0 (the catalogue written). Everything else OPEN. `exists` read in source this session, and PL0 run, not recalled."
    voice: >-
      The ideas, the direction and the calls are James's. Each phase's `james:` is his, verbatim. `does:` is the coder's
      reading, his to correct. `pushback:` is where the coder thinks the plan as said has a hole — his to decide.
    axioms:   docs/AXIOMS-v3.1.md — §3.3 map before build, §8.6 reuse before build, §5.2 everything routes through RAID, §9.1 RAID is the only write authority for requests, §5.10 interaction through contracts only, §0.3 nothing lost, §17.3 every decision recorded
    companions: "docs/2026-10-12-request-spine-phasemap.spec (RQ0–RQ27: the contract, the gates, the verifiers, the failure index) · docs/2026-10-12-browser-providers-and-work-phasemap.spec (TB, PV, JB, MX, RN, CS) · cos/spec/check-catalogue.spec (the checks)"
    origin: >-
      James, 2026-10-13: "here is two huge ones. i have more. this is what i mean by i need to be able to log these somewhere,
      its too much. like can we have a notes or something section for the repos so i can note all of this down? im out of
      ideas" · "remember that i want nexus to be able to parse, import, map, and i want you to build anything nexus needs to
      completely manage a project. past, present and future." · "what if a contract uses each chunk as a one block of the
      contract, like a contract file that fullfilled, is each chunk as a block and synthesized into one contract file. raid
      needs routes and cli commands, events, connects to the interaction contract. idearium doesn't use raid. make sure
      idearium is all wired together, using the component registry as the event bus? interaction contract? like that needs
      to happen at somepoint. raid needs commands to add, remove, and edit axioms, gates, test." · "gates for everything to
      reduce workload from agents, checkpoints, and fault and fialure mode mapping, and diagnosing when there is a failure,
      tagging and updating the system each gate, gated, and tracked through the system. what do you think? also adding a
      bunch of workflows using cleardriver and the provers, brainos, idearium, like internal and external." · later the
      same day: "you're mapping all of this right. here is some more. remember not just the components. importing them as
      repositories, so i can continue, expand, fix, manage, and test them. like expand idearium, or any part of nexus that
      gives full capability to do this. invent, expand, innovate, wire, build, use from already existing code first, then
      expand outward."

  exists:
    projects:
      - "Import a project as a repo: Bring in → Import project → POST /api/project-import/start then /:uuid/finalize (lib/project-container.js, lib/zip-ingest.js with the importer's bounds) — a COS compartment, the files on disk, chunked later (deferChunking), a baseline snapshot. repo.import-archive does the same in one call."
      - "lib/history-import-job.js + cli/import-history.js (N30): a series of archive zips of NEXUS → a git history, one commit per archive, dry run first. Built for Nexus's own archives."
      - "lib/project-decompose.js (0.60.5): a project → components; bundles. lib/repo-notes.js (0.60.6): notes per repo."
      - "idearium spec-plan / build-surface (specPlan derive, replan), roadmap.addPhase, the Phases tab — a repo's future is its phasemap."
    raid:
      - "Routes (cortex/boot.js): GET /api/raid/queue, /api/raid/decide (reads ?intent only; declared POST in cortex's contract), POST /api/raid/feedback, /api/raid/status, /api/raid/health. POST /api/officiator/synthesize (orchestrator). No contract or gate or axiom route."
      - "Commands: orchestrator `raid` (status only). No idearium/cli/route-commands.js row, so nexus.command and every agent have no RAID door."
      - "Events: cortex.raid.decided, raid.route.request|decided|no_route|fulfilled|failed (declared in cortex/event-taxonomy.js); nothing in production subscribes to raid.route.decided/fulfilled. The contract lifecycle (raid.contract.submitted|rejected|acknowledged|stage.*|pass|fail|reconciled.*) goes to RAID's own CFR ledger, not the bus; cortex/core/raid/event-taxonomy.js declares four other names and is imported nowhere. HEAL_REQUESTED is undeclared."
      - "Axioms are code constants (lib/constitutional-ai.js AXIOMS, contracts/nodes/axioms.node.js, cos/foundation/axioms.js COS-1..17); gates are code (idearium/index.js _registerGates); the test list is tests/modules/run-all.js. Nothing adds, removes or edits any of them at run time."
      - "Idearium already touches RAID in three places: chunk-dispatch decideForContract, spec.build and build submitting contracts (submitContract + reportExternalOutcome). The repo agent, the code tab and the phase build do not."
    registry_and_bus:
      - "lib/component-registry.js is the component registry (JAA; systems register their registry-components.js through POST /api/register). It validates hooks but never runs them; wires_to is read only by static analysers. RAID's router resolves intent → capability namespace through it — the one runtime use."
      - "Every system has an interaction-contract.json except RAID (its routes live in cortex's). intelligence/cfr/contract-verifier.js checks observed behaviour against them."
    gates_and_checks:
      - "cos/spec/check-catalogue.spec (0.60.6): 96 checks, 12 primitives, 86 deterministic; cos/spec/qa-catalog.spec (81 methods, prose); torture-chamber stations (unbuilt); proof-run's four check kinds; diagnostic-engines (12 engines, 3 invariants); intelligence/gap/predicate.js (7 gap predicates)."

  proof_run:   # PL0 — run 2026-10-13 in a sandboxed Idearium through the real routes (POST /api/project-import/start → /finalize)
    - "update-system: 10 files, all chunked — 0.2 s"
    - "ERAVOS 3.31-alpha: 544 entries, 465 chunked, 79 binary kept as files not chunked — 1.1 s. Decomposed: 169 components, 0 require edges — its scripts share through window globals (CK-126)."
    - "Bridge-OS: 657 entries, 171 chunked, 470 omitted — every one of them .git (its history)"
    - "nexus 4.23 relay-origin-fix: 1838 entries, 430 chunked, 1118 omitted — every one of them nexus/sites/eravos/.git (a nested repo's history)"
    - "MASTERMIND v0.1.50: 1376 entries, 1355 chunked — 5.4 s. Decomposed: 1026 components; 143 imports point at files that are not in the project (most under unintegrated/); three copies of spatial-v2 (v2_0_0, v2_1_0, v2_2_0_1). Two store bugs found and fixed: a URL import named as the npm package 'https:', a required ./package.json reported missing."
    - "All five became repos. What did not come in is history — the .git folders — and that is the 'past' of 'past, present and future'."
    - "Found by the run itself: an import under the test sandbox still wrote its files into the real idearium/repo/repos/ (lib/project-import.config.js REPO_STORAGE is not one of lib/test-sandbox.js's STORES), and other suites then scanned them. The five were removed; the store is named in PL1's proof so a test import stays in its sandbox."
    - "0.60.7, the same sandbox, the routes of VM0: Bridge-OS's .git became 33 versions on repo-<uuid>@history (2026-07-24 'Initial import: Bridge OS pre-review snapshot' to 2026-08-11 'fix(forensic-sweep)…', author James Brooks) in 3.6 s, its zipped files skipped as equal to the last commit; first → last commit: 10 added, 5 removed, 31 changed. clearglass-gig-import's two zips: two versions in order; the same zip again: nothing stored."
    - "0.60.7 import checks on the four: ERAVOS 22 duplicate files (the zip ships the source and a packaged windows-x64 build of it), 1 undeclared package; Bridge-OS 2 undeclared packages, 2 duplicates; clearglass-gig-import 24 requires that resolve to nothing (it is a patch over the clear-glass tree, not a whole project); update-system clean. Each a note on its repo."
    - "0.60.7 the eyes (Electron, the engine Clear Glass runs on, over the sandboxed Idearium; DOM read beside each screenshot): every imported repo's Files tab said 'manifest only — file content isn't stored yet' with 544 files on disk (app.js read repo.localPath, which nothing writes); the library headed each project with its compartment uuid; the title bar said 'Repository' with no name. All three fixed and seen fixed on the next pass."

  folds:
    - "'what if a contract uses each chunk as a one block of the contract … a contract file that fullfilled, is each chunk as a block and synthesized into one contract file' → request spine decision_contract_format / decision_contract_files [A] (recorded 1.2.0) and RQ21. RD4 below records his sentence as the confirmation: the contract file is one; each chunk is a block of it; when the contract is fulfilled the blocks — each with its result and evidence — are synthesized into that one file."
    - "'gates for everything … checkpoints, and fault and fialure mode mapping, and diagnosing when there is a failure, tagging and updating the system each gate' → request spine RQ1 (verifiers), RQ2 (failure vocabulary and index), RQ24 (the gate transaction: checkpoint, revert, report), RQ25 (progress as evidence), RQ16/RQ17 (diagnose by hypothesis, observe by request); the checks themselves are cos/spec/check-catalogue.spec."
    - "'i want nexus to learn' → check-catalogue CK-220–CK-223 (every failure tagged; recurring failure becomes a guard; repeated procedure becomes a tool; a check earns its place) and request spine RQ2, RQ4, RQ19."

  pushback:
    - >-
      Editing the system's axioms at run time is a change to the constitution. Adding and editing a repo's or a contract's
      axioms (a charter, a contract's boundary) is ordinary work and gets commands for him and the agents; the SYSTEM axioms
      (AXIOMS-v3.1, constitutional-ai, COS-1..17) get commands that only he can run (personOnly, the way access keys are),
      and every change is a dated, quoted decision (docs/CLAUDE.md).
    - >-
      "The component registry as the event bus" is a large change to how every system talks. The registry already knows
      every hook; making it route events means a hook declared in the registry is subscribed for real and a wire is a
      live subscription. Done for one path first — RAID's raid.route.decided reaching the system it names (RD3) — measured,
      then widened. Never as a big switch.
    - >-
      Routing Idearium through RAID is the axiom (§5.2, §9.1) and the stable direction, but only after RQ0 proves the spine
      and decision_raid_home is made: RAID was answering 'claude' for everything until 0.60.3. RD2 starts with the build
      path that already submits contracts and makes it the only path, before the chat.
    - >-
      .git history is the most valuable thing an import throws away, and also the largest and the one that can carry secrets
      (old commits). PL2 keeps it, with the secrets check (CK-060) run over it before it is stored.

  decisions:
    decision_axiom_edit_authority:
      choices:
        - "[A] a repo's and a contract's axioms: him and agents (through the gate); system axioms: him only (personOnly), each change a quoted decision  ← recommended"
        - "[B] everything editable by agents through RAID with his approval per change"
        - "[C] system axioms stay code; only repo/contract axioms are editable"
      chosen: open
    decision_history_on_import:
      choices:
        - "[A] a zip's .git becomes the repo's git history (Versionium imports the commits); nested .git dirs become linked repos  ← recommended"
        - "[B] keep .git as plain files beside the repo (cheap; history unread)"
        - "[C] skip as now"
      chosen: >-
        A, 2026-10-13. James: "can you add history import tool to the repos. like maybe with versionium. i want real
        versions with the versionium tab." Built 0.60.7 as a tool he drops zips on (and the import keeps the latest files as
        before), not automatic at import: the coder's reading, because a history import stores every commit and can carry
        credentials, so it runs with a dry run and a secrets stop. To confirm: run it automatically on every import of a
        zip that carries .git. Nested .git dirs becoming linked repos (nexus 4.23's eravos) is still open.
    decision_refactor_tool:
      asked: '"can you have a refactor tool, or a option to fix or migrate archecture, like decompose components, and use the component registry for the spine, decompose nodes, organize file structure… like the way guardian is using nodes, and the way the architecture spec and genesis are, the taxnomy, the phases, like what do you think of that?"'
      choices:
        - "[A] a proposal engine: read the architecture, propose a migration as phases, apply each as staged injects with a snapshot before and tests after; nothing moves without his yes  ← recommended"
        - "[B] an automatic rewriter that reorganizes a repo in one pass"
        - "[C] report only (what is wrong with the architecture), no changes"
      chosen: "A — the proposal engine (2026-10-16). James delegated the pick: \"pickest the highest leverage, structural change. axioms in the docs are law\". The coder chose under the axioms: §0.3 (B overwrites; A stages each move with a snapshot), §3.3 (A is a map before it moves anything), §0.4 (each A phase is undoable, so options grow), USER_AUTONOMY (nothing moves without his yes); C fails his own ask (\"fix or migrate\"). The refactor tool runs through the agent work funnel (docs/2026-10-16-agent-work-funnel-phasemap.spec)."

  phases:
    NT0_notes:
      layer: ui
      systems: [idearium]
      component: lib.repo-notes
      status: "DONE — 0.60.6"
      james: '"can we have a notes or something section for the repos so i can note all of this down? im out of ideas"'
      files: [lib/repo-notes.js, idearium/api/index.js, idearium/cli/route-commands.js, idearium/ui/js/repo-notes.js, idearium/ui/index.html, lib/context-atlas.js]
      does: >-
        A Notes tab on every repo: one box (Enter saves), kinds note · idea · decision · todo · question · quote, tags, pin,
        done, archive (never delete), search, this repo or every repo; notes on no repo. Routes, commands (repo notes, repo
        note, notes, note, note done) so every agent reads and writes them, and the context atlas searches them.
      proof: "tests/modules/test-repo-notes.test.js RN-01–RN-08, WR-01–WR-03"

    PL0_his_projects_imported_for_real:
      layer: library
      systems: [idearium, cos]
      component: lib.project-container
      status: "DONE — run 2026-10-13 (proof_run above)"
      james: '"importing them as repositories, so i can continue, expand, fix, manage, and test them"'
      files: [lib/project-container.js, lib/zip-ingest.js, lib/project-decompose.js, lib/component-store.js]
      does: "Five of his projects imported through the real Import routes in a sandboxed Idearium, and decomposed; what came in, what did not and why is in proof_run. On his machine: Bring in → Import project, one zip at a time (PL1 makes it many)."
      proof: "proof_run"
    PL1_many_projects_at_once:
      layer: ui
      systems: [idearium]
      component: idearium.ui.import
      status: "OPEN"
      james: '"here is two huge ones. i have more."'
      depends_on: [PL0_his_projects_imported_for_real]
      files: [idearium/ui/js/app.js, idearium/ui/index.html, lib/project-container.js, lib/project-decompose.js]
      does: >-
        Import project takes several zips: each becomes its own repo (name from the zip, the goal asked once for all or per
        repo), decomposed into the component store, and the import checks run (PL4). One line per project says what came in;
        the repos list shows them as they land. A command (repo import <zip…>) does the same for agents.
      proof: "five zips dropped at once become five repos, each with its components and its import report; under the test sandbox the repos land in the sandbox (REPO_STORAGE redirected), never in idearium/repo/repos/"
    PL2_history_kept:
      layer: library
      systems: [idearium, versionium]
      component: lib.repo-history
      status: "DONE — 0.60.7 (as a tool: Versionium tab → import history, repo history-import, POST /api/repos/:uuid/history/import). Nested .git as linked repos: OPEN"
      james: '"completely manage a project. past, present and future."'
      depends_on: [PL0_his_projects_imported_for_real]
      files: [lib/zip-ingest.js, lib/project-container.js, versionium/lib/engine.js, lib/history-import-job.js]
      does: >-
        Per decision_history_on_import: a zip's .git is no longer thrown away — its commits become the repo's history
        (browsable in Versionium, blame per line), after the secrets check over the history; a nested .git (nexus 4.23's
        sites/eravos) becomes its own repo, linked to the parent.
      proof: "Bridge-OS imported with its 447 git objects: its commit log is the repo's history; nexus 4.23's eravos is a linked repo"
    PL3_versions_become_history:
      layer: library
      systems: [idearium, versionium]
      component: lib.repo-history
      status: "DONE — 0.60.7 (cli/import-history.js scanZip/orderScans reused; clearglass-gig-import's two zips became two versions in order)"
      james: '"past, present and future"'
      files: [lib/history-import-job.js, lib/cli/import-history.js]
      does: >-
        The N30 archive importer (built for Nexus's own archives) for any project: several zips of one project (MASTERMIND
        v0.1.x, nexus 4.x) are ordered by their version and become one repo's history, one commit per zip, dry run first.
      proof: "three versions of one project dropped together become one repo with three commits in order"
    PL4_import_reports_what_is_broken:
      layer: library
      systems: [idearium, cos]
      component: lib.import-checks
      status: "DONE — 0.60.7 for the deterministic six (CK-001, CK-002, CK-006, CK-008 whole-file, CK-060, IMP-01); the rest of the catalogue's import stage waits on CK1"
      james: '"i want nexus to be able to parse, import, map"'
      depends_on: [CK1_the_catalogue_runs]
      files: [lib/project-decompose.js, cos/spec/check-catalogue.spec, lib/repo-notes.js]
      does: >-
        On import, the catalogue's import-stage checks run (parses, imports resolve, cycles, npm declared, dead code,
        duplicates, complexity, secrets, licences, terminology, spec vs code, reachability, dynamic and global links). Each
        finding is a note (kind question or todo, source 'import') on the repo, grouped, so the repo arrives with what is
        already broken written down — MASTERMIND's 143 broken imports and its three spatial-v2 copies would be the first.
      proof: "MASTERMIND imported: its Notes list the broken imports by package and the duplicate copies"
    VM0_versionium_managed_per_repo:
      layer: ui
      systems: [idearium, versionium]
      component: lib.repo-history
      status: "DONE — 0.60.7"
      james: '"i want real versions with the versionium tab. like a full index of versions, versions, revisions from the work surface, diffs, backups/snapshots, etc. like full management system for versionium backend, then with the api, expand the idearium ui repo tab."'
      files: [lib/repo-history.js, lib/import-checks.js, idearium/api/index.js, idearium/cli/route-commands.js, idearium/ui/js/repo-versions.js, idearium/ui/js/app.js, idearium/ui/index.html]
      does: >-
        Nothing stored beside versionium. One index per repo: snapshots (repo-<uuid>), backups (the pre-restore snapshot a
        restore takes), staging (@staging), imported history (@history, ordered by the original dates), work-surface revisions
        (injects). A diff between any two versions or one against the files on disk, with patches. One file put back (the
        write is itself versioned). Routes GET versions / versions/diff / versions/tree, POST versions/restore-file /
        history/import; commands repo versions (now the whole index), repo diff, repo restore-file, repo history-import, repo
        integrity. The tab: kind filters, A/B compare, open a version, diff now, put back, drop zips to import history.
      not_yet: [".nex backups (versionium/lib/snapshot.js backup_records) are system-wide, not per repo: not in the index", "restore a whole staging commit or branch from the tab", "blame per line"]
      proof: "tests/modules/test-repo-history.test.js RH-01–RH-12, IC-01–IC-05, WR-01–WR-03 (20/20, against versionium's real engine and file layer); the eyes run in proof_run"

    RF0_architecture_read:
      layer: library
      systems: [idearium, loom, core]
      component: lib.architecture-migrate
      status: "MAPPED"
      james: '"can you have a refactor tool, or a option to fix or migrate archecture, like decompose components, and use the component registry for the spine, decompose nodes, organize file structure… like the way guardian is using nodes, and the way the architecture spec and genesis are, the taxnomy, the phases"'
      depends_on: [VM0_versionium_managed_per_repo, PL4_import_reports_what_is_broken, PL6_global_links_seen]
      files: [lib/project-decompose.js, lib/component-store.js, lib/import-checks.js, idearium/repo/architecture.js]
      does: >-
        What the repo's architecture is now, from what already exists: its components and real edges (component store,
        decompose), cycles and coupling (CK-004, CK-104), duplicates (CK-008), files that sit outside any layer, and how far
        its layout is from the target taxonomy (architecture-spec and genesis: system / layer / component, Guardian's node
        files). Read only.
    RF0b_each_crossing_and_its_door:
      layer: library
      systems: [idearium]
      component: idearium.refactor.crossings
      status: OPEN
      depends_on: [RF0_architecture_read]
      files: [idearium/refactor/crossings.eg, idearium/refactor/test/crossings.test.eg]
      james: '"Get nexus decoupling the system. As much as possible. Like use the pipeline for what you can. Idearium phases were planned out to add a tool or capability for refactoring but also for each new systme" · "Get it all built. Do not waste tokens." (2026-11-29); the open part of RF0 (its component-level read), for CS12 (docs/2026-10-23-cos-spine-phasemap.spec)'
      does: >-
        The component-level read RF0 left open, in Emerge. Given the crossings (lib/system-boundary.js scan: { from, to, fromSystem, toSystem,
        kind }) and each target system's registry (its components, each with its route and the file that serves it), it says for each crossing
        of kind system the door that already offers what is reached (a component of the target whose file is the crossing's target), or that
        none does. RF1 turns each into a phase. Corrected 2026-11-29, his words: "The drawbridge is how each system interacts. How raid will
        route. Each contract will be sent." No system calls another, by route or by code: the crossing becomes a contract the system sends
        to RAID (PC16, §5.2, §9.1), which routes it to the target's drawbridge, to the hook that serves it ("send through RAID to hook X");
        where the target's drawbridge has no such hook, the phase adds it there first ("add hook to <system>'s drawbridge"). Read only.
      examples:
        - 'crossings_of([{ from: "cortex/a.js", to: "intelligence/b.js", fromSystem: "cortex", toSystem: "intelligence", kind: "system" }, { from: "cortex/a.js", to: "lib/c.js", fromSystem: "cortex", toSystem: "lib", kind: "kernel" }], "cortex") == [{ from: "cortex/a.js", to: "intelligence/b.js", system: "intelligence" }]'
        - 'door_for({ to: "intelligence/b.js", system: "intelligence" }, [{ id: "intelligence.b", file: "intelligence/b.js", route: "GET /api/b" }]) == { id: "intelligence.b", route: "GET /api/b" }'
        - 'door_for({ to: "intelligence/z.js", system: "intelligence" }, [{ id: "intelligence.b", file: "intelligence/b.js", route: "GET /api/b" }]) == null'
        - 'proposal({ from: "cortex/a.js", to: "intelligence/b.js", system: "intelligence" }, { id: "intelligence.b", route: "GET /api/b" }) == { from: "cortex/a.js", to: "intelligence/b.js", act: "send through RAID", hook: "intelligence.b" }'
        - 'proposal({ from: "cortex/a.js", to: "intelligence/z.js", system: "intelligence" }, null) == { from: "cortex/a.js", to: "intelligence/z.js", act: "add hook to the drawbridge", hook: null }'
      proof: "for Cortex: each of its 17 crossings named as a contract sent through RAID to the target's drawbridge hook, or a hook to add there, from the live scan and the targets' own registries; nothing moved"
      axioms: "§3.3 map before build; §8.6 reuse (the census and the registries exist); §5.9, §5.10, §5.16 sovereignty, contracts, each registry its own"
      proof: "MASTERMIND read: its three spatial-v2 copies, its cycles, and its layout against the taxonomy, as one report"
      expanded_2026_11_29_three_uses: >-
        His words (2026-11-29): "I'm talking about a refactor tool for when importing a project, building a new one, or if a current system
        drifts." · "Like each system needs to reflect genesis. Idearium has plans for this. A refactor tool." The same read (RF0), proposal (RF1)
        and apply (RF2), run in three places: an imported project (read against the target shape, its migration proposed as phases), a new one
        (made in the target shape from the start: each system, module and capability its own folder and drawbridge, CS12), and a system that
        drifts (RF0 run again on it; what no longer matches the shape proposed as phases). Through Idearium's steps, on the pipeline, never a script.
      expanded_2026_11_29_the_target_a_template_or_a_spec: >-
        His words (2026-11-29), after "Every System needs to reflect genesis. I told you this": "maybe, what if we add the ability to use a
        template or a spec". The target shape RF0 reads against, RF1 proposes toward and RF2 applies is chosen, not fixed to genesis: a
        template (genesis, idearium/spec-engine/templates/genesis.spec; an archetype, cos/archetype/nexus-system.js; the blueprints and schemas
        the compartment builder uses, SC24) or a spec (any system's own .spec, so a system can be made to match what its spec says). The same
        choice serves his three uses: an import made to a template, a new system made from one (COS's factory create(templateId), MG8), a
        drifted system read against its own spec. First use: every system against genesis (the system-doors map DO1–DO8; COS, DO8, has none
        of server.js, its registry, compartment.json, schemas). An idea, his; mapped, not built.
    RF0c_read_against_a_template_or_a_spec:
      layer: library
      systems: [idearium]
      component: idearium.refactor.shape
      status: OPEN
      depends_on: [RF0_architecture_read]
      files: [idearium/refactor/shape.eg, idearium/refactor/targets/genesis.target.json, idearium/refactor/test/shape.test.eg]
      james: '"Every System needs to reflect genesis. I told you this" · "maybe, what if we add the ability to use a template or a spec" · "Yes, build it" (2026-11-29)'
      does: >-
        Says how far a system is from a chosen target, deterministic, no model. A target is a template (a .target.json: its roles, each
        { role, own: [paths, <system> filled in], kernel?, state?, why }; genesis's is the 19 roles lib/system-shape.js held as code, moved
        to data) or a spec (each `path:` the spec names under the system's folder is a role: the file the spec says exists). For each role:
        own (the system has it), kernel (the core holds it for systems that predate genesis, decision D1), state (made at boot), or missing,
        with why. Read only; what is missing becomes phases through RF1 and is applied by RF2.
      examples:
        - 'role_of({ role: "entry", own: ["server.js"], why: "the one door" }, "cos", ["cos/interaction-contract.json"], []) == { role: "entry", status: "missing", want: "cos/server.js", why: "the one door" }'
        - 'role_of({ role: "contract", own: ["interaction-contract.json"], why: "x" }, "cos", ["cos/interaction-contract.json"], []) == { role: "contract", status: "own", file: "cos/interaction-contract.json" }'
        - 'role_of({ role: "store", own: ["jaa-store.js"], kernel: "lib/jaa-store.js", why: "x" }, "cos", [], ["lib/jaa-store.js"]) == { role: "store", status: "kernel", file: "lib/jaa-store.js" }'
        - 'spec_roles("    path: cos/manager/factory.js\n    path: lib/x.js", "cos") == [{ role: "manager/factory.js", own: ["manager/factory.js"], why: "named in the spec" }]'
      proof: "every system read against genesis, and COS against its own spec (cos/spec/cos-manager.spec), each role own, kernel, state or missing; the genesis result for each system the same as lib/system-shape.js gives"
      axioms: "§3.3 map before build; §8.6 reuse (lib/system-shape.js's roles, genesis, the archetype); §5.16 each registry its own; his no-JS rule (Emerge; the roles move from code to data)"

    RF1_migration_proposed_as_phases:
      layer: library
      systems: [idearium]
      component: lib.architecture-migrate
      status: "MAPPED"
      depends_on: [RF0_architecture_read]
      files: [lib/architecture-migrate.js, idearium/repo/roadmap.js]
      does: >-
        The migration as a phasemap in the repo: each phase one kind of move (split a component, merge duplicates, move files
        into the taxonomy's folders, rewrite the requires that point at them, emit a node file per component), bottom-up
        (leaves first), each with its proof (the import checks and the repo's tests still pass).
      proof: "the proposal for MASTERMIND is a phasemap its Phases tab shows; nothing changed on disk"
    RF2_applied_one_phase_at_a_time:
      layer: library
      systems: [idearium, versionium]
      component: lib.code-edit
      status: "MAPPED"
      depends_on: [RF1_migration_proposed_as_phases]
      files: [lib/code-edit.js, lib/repo-inject.js, lib/repo-history.js]
      does: >-
        A phase's moves are staged as injects on repo-<uuid>@staging (lib/code-edit.js stage), the snapshot taken first,
        promoted all-or-nothing, the checks and tests run after; a failure rolls back (promote already does) and is written
        as a note. Every step is a version in the index, so any migration can be compared and undone.
      proof: "one MASTERMIND phase applied: the diff in the Versionium tab, the tests green, and its undo"

    PL5_specs_become_the_roadmap:
      depends_on: [RF1_migration_proposed_as_phases]   # mapped from the files they share: RF1_migration_proposed_as_phases (idearium/repo/roadmap.js)
      layer: library
      systems: [idearium, loom]
      component: idearium.repo.spec-plan
      status: "OPEN"
      james: '"completely manage a project. past, present and future."'
      files: [idearium/api/build-surface.js, idearium/repo/roadmap.js, loom/scanners/phasemap-map.js]
      does: >-
        A project's own specs (ERAVOS ships 129 .spec files) are read as its spec registry and its future: phasemaps loom can
        parse become the repo's Phases; plain specs become proposed phases (spec-plan derive) for him to accept (MX1).
      proof: "ERAVOS's specs appear in its Spec and Phases tabs; one accepted becomes a buildable phase"
    PL6_global_links_seen:
      depends_on: []   # 2026-10-23 SL3: was [RF0_architecture_read], written by MP4 (0.60.29) from a shared file (lib/project-decompose.js); RF0's own authored depends_on names PL6, so the two closed a cycle. An inferred edge never overrides an authored one (§0.1); kept here, not lost (§0.3).
      layer: library
      systems: [core]
      component: lib.component-store
      status: "OPEN"
      james: '"parse, import, map"'
      files: [lib/component-store.js, lib/project-decompose.js]
      does: "Check CK-126: a browser app that shares through window globals and script order (ERAVOS: 169 components, 0 edges) has its links read from script tags and window.X assignments/reads, so its components connect."
      proof: "ERAVOS decomposed shows its real links"

    RD0_raid_has_its_own_contract:
      layer: library
      systems: [cortex]
      component: cortex.raid
      status: "PARTLY BUILT 0.60.157 (the gating census) — /api/raid/status, /api/raid/officiator and /api/raid/officiator/unpark declared in cortex/interaction-contract.json; HEAL_REQUESTED declared in cortex/event-taxonomy.js. Open: decide reading its POST body; the contract lifecycle on the bus; cortex/core/raid/event-taxonomy.js and cortex/event-taxonomy.js are two vocabularies (surfaced, not collapsed). Was: OPEN"
      james: '"raid needs routes and cli commands, events, connects to the interaction contract."'
      files: [cortex/interaction-contract.json, cortex/registry-components.js, cortex/event-taxonomy.js, cortex/core/raid/contract-intake.js, cortex/boot.js]
      does: >-
        RAID's routes, events and components declared where the contract checker reads them: /api/raid/status and the new
        routes in cortex's interaction contract; /api/raid/decide reads its POST body (declared POST, reads only ?intent);
        the contract lifecycle (submitted, rejected, acknowledged, stage.*, pass, fail, reconciled.*) emitted on the bus as
        well as RAID's ledger, and declared in cortex/event-taxonomy.js; the dead raid/event-taxonomy.js retired into it;
        HEAL_REQUESTED declared.
      proof: "test-event-contracts finds every RAID event declared; a submitted contract's stages reach the bus"
    RD1_raid_commands:
      layer: library
      systems: [cortex, idearium]
      component: cortex.raid
      status: "OPEN"
      james: '"raid needs commands to add, remove, and edit axioms, gates, test."'
      depends_on: [RD0_raid_has_its_own_contract]
      files: [idearium/cli/route-commands.js, cortex/boot.js, cortex/core/raid/contract-intake.js]
      does: >-
        RAID through nexus.command for him and every agent: raid status, raid queue, raid decide <intent>, contract show
        <id>, contract submit, contract gates <id>; and, per decision_axiom_edit_authority: axioms list / add / edit / retire,
        gates list / add / edit / retire, checks list / add / run (from the catalogue, CK1). Axioms and gates become node files
        (.axiom, .gate) with schemas so they can be added without editing code; the code constants are their seed.
      proof: "an agent lists RAID's queue and a contract's gates through nexus.command; a repo axiom added by command is enforced at the next gate"
    RD9_every_input_through_raid:
      expanded_2026_11_17_lifecycle: >-
        James, 2026-11-17, giving the request lifecycle whole ("input into nexus goes to raid … raid decides what to do with each request … WE need a huge document for all of this, a map keep it all logged and referencable.").
        RD9 owns L0 (BUILT, slice a) and L3 (BUILT, slice b) of raid/spec/2026-11-17-raid-request-lifecycle-phasemap.spec; the whole line from input to met contract is mapped there, stage by stage.
      layer: library
      systems: [cortex, idearium, cos]
      component: cortex.raid
      status: "OPEN — slice a BUILT 0.60.486 (the .input node, the route, the decision recorded); slice b BUILT 0.60.529 (the contract template, filled and booked as v2; test-raid-input 6/6). Next: RAID drafts the DAG and outcome itself (RQ6, RQ7), the gap as a question on screen (RQ8), the booked contract run by COS (PC12a)"
      james: '"I want raid to get done. That way we can have the cli in nexus hooked into raid, inputs into raid, saved as a .input node, then raid decides what to do with using the routing." (2026-11-12) · "I meant as cos.exe. like i feel like im trying to make a operating system. eravos the desktop ui, cos the runtime, resource manager the task manager, clearglass the browser, idearium the explorer.exe." (2026-11-12)'
      depends_on: [RD0_raid_has_its_own_contract]
      files: [cortex/core/raid/input.js, cortex/core/raid/envelope.js, cortex/core/raid/router.js, cortex/boot.js, cortex/interaction-contract.json, lib/node-export.js, idearium/cli/route-commands.js, cos/manager/cli.js, tests/modules/test-raid-input.test.js]
      reuse: "RAID's envelope (envelope.js make/stamp), its router (router.js route), contract intake, the node envelope (lib/node-export.js already names the type input), POST /api/raid/decide, COS's request through a pipeline (0.60.474), AE_D8 (RAID the hub of what and whether; COS of how and where)."
      does: >-
        One way in, for the operating system he describes (COS the runtime, ERAVOS the desktop, Clear Glass the browser, Idearium the explorer,
        the resource manager the task manager): RAID is what every input reaches first. POST /api/raid/input { text | command, args, from, by }
        → (1) kept first as a .input node file (who, which surface, when, the words as given); (2) RAID's envelope made from it; (3) the router
        decides: a command a system owns → that system's route; a request → a contract, end state first, run by COS as a pipeline; a question →
        the agent RAID picks; nothing fits → a gap, held for him; (4) the decision, its why and what it became written back on the node.
        Slices: (a) the .input node, the route, the decision recorded, nothing acted on; (b) the router acts; (c) cos.exe's command line and
        the Nexus CLI send what they do not recognise to it; (d) inputs listed and replayed.
      proof: "an input by route is a .input file before RAID decides; each of the four routings from a stand-in; the decision and its why on the node; cos.exe's unknown words arrive as an input"
      expanded_2026_11_14: >-
        James, 2026-11-14: "input -> raid uses agent and contract tool with the schema or template listing the system, agent, what hat if
        applicaple, capability/command, the data from the compartment whether the contents of a file, zip or context synthesized from a dag,
        tags, dag to determin the conditions, etc. contract as the end state. already mapped this at one point"
        Where he mapped it, read 2026-11-14: his 2026-11-08 words in the request spine (docs/2026-10-12-request-spine-phasemap.spec RQ7:
        "raid creates compartments using a contract and the test and the dag for the stopping conditions … using a hat that any agent can
        ware, then creates a dag as whats needed for the outcome"), RQ6 (one intent map), RQ7 (the context obligations: a DAG of what is
        needed, each answered from Nexus's sources), RQ8 (what is not found is a question to him), RQ21 (the .contract file is the record,
        tags in a closed grammar); PC16 (RAID answers 'who does this' for every agent call). All but PC16 were shelved 2026-11-07; this picks
        their contract-building part up, by his word. Built already: the .input node (slice a, 0.60.486), contract v2 with outcome, gates,
        invariants and completion (cortex/core/raid/contract-gates.js, its door contract-v2-door.js), B1's synthesizeContract (forAgent,
        intention, system, endState, conditions), COS's request through a pipeline booked as a RAID contract (0.60.474).
        Two contract shapes exist today: B1's (schema.contract: forAgent, intention, system, endState, conditions) and v2's (outcome.what,
        outcome.done_when, gates, invariants). Neither carries the hat, the capability or command, where the data came from, or tags.
        Slice b, the contract template his words list, filled by RAID from an input, as v2 (the shape RAID executes), the B1 fields mapped in:
          system      the system that owns the work (its registry, SW1)            agent  the one RAID picks, and why (PC16)
          hat         the persona any agent can wear, when one applies (.hat)      capability / command  what is invoked (a .command node)
          data        from the compartment: a file (its path and hash), a zip (its manifest and hash), or context synthesized from the DAG
                      (each piece a reference with its source and hash, RQ7's evidence shape: the original stays the authority)
          tags        RQ21's closed grammar (request:, phase:, gate:, outcome:, rung:, kind:) plus system: and hat:
          dag         what must be known or done first; each node is a gate, so the DAG is the conditions (done_when) and the stopping rule
          outcome     the end state: what must be true when it is done; completion is derived from the gates, never declared
        From the .input node: RAID reads the words, matches an intent (RQ6, deterministic first), drafts the DAG (RQ7), fills the template
        from Nexus's own sources, and what it cannot fill is a gap put to him (RQ8). The .input node names the contract it became.
        Files for slice b: cortex/core/raid/input.js, cortex/core/raid/contract-template.js (new, or .eg if RAID's Emerge port lands first),
        cortex/schemas/schema.raid_contract, cortex/core/raid/contract-v2-door.js, idearium/cli/route-commands.js, tests/modules/test-raid-input.test.js.
        Proof for slice b: an input with a file, one with a zip, one that needs context: each a valid v2 contract with every field filled or a
        gap named; its DAG's nodes are its gates; booked through the v2 door; the .input node points at it.
      decided_2026_11_14: >-
        His, 2026-11-14: "look at emerge it does the same thing. end state. raid is meant to route every request, from a contract or request." · then, asked how RAID's contract and Emerge's end state fit: "only emerge based contracts that need emerges code". Read as (to confirm): RAID routes every
        request and books its own contract; a request whose work is Emerge code is read first by Emerge's say (by its route), which gives the
        end state and names its gaps; no other request asks Emerge. Built 0.60.530.
      expanded_2026_11_14_b: >-
        Asked whether RAID is the hub (the coder's reading of his "make raid the beginning step in it all. every system routes through it.
        the hub. i want the pipeline doing all of the work through it."), James, 2026-11-14: "yes. like each request or input into the cli or
        copilot goes to raid." Slice c widens: not only what the CLI does not recognise, but each request or input typed into the Nexus CLI,
        cos.exe's command line, or copilot is first a .input node and reaches RAID; RAID routes it (a command a system owns → that system's
        route; a request → a contract run by COS as a pipeline, RAID its first step; a question → the agent RAID picks; nothing fits → a gap).
        Files added for slice c: copilot's way in (copilot/ ask and chat routes) beside cos/manager/cli.js and idearium/cli/route-commands.js.
        Readings to confirm when built: whether a plain read-only command (e.g. `status`) is recorded as an input and passed straight to its
        owner, or also decided by RAID (the coder reads: recorded and routed by RAID's router, which sends it straight on; nothing skips RAID).
      decided_2026_11_14_topology: >-
        James, 2026-11-14: "basically like the hub/raid in the center, cos above that, then each system/compartment stems or branches off of
        raid". The shape: RAID is the hub at the center; COS sits above it (the runtime and supervisor: it starts, watches, restarts and
        resources every system, RAID included); each system or compartment branches off RAID, so every request reaches a system through RAID
        and no system routes to another around it. The coder's drawing of it: COS → RAID → {cortex, idearium, clear-glass, copilot, emerge, …}.
        Reading to confirm: CS11 (RAID moves into COS, his 2026-11-13) — RAID's code living in COS's folder, or RAID its own compartment
        under COS that every other compartment hangs from.
      decided_2026_11_14_wiring: >-
        James, 2026-11-14: "each systems wires branch from the hooks (drawbridge) to raid. like the hook and wire registry, thats what its for. like each system is wired into raid, cos wired into that, copilot as a reasoning and assistent. automation. this is meant to be autonomous"
        Each system's wires start at its hooks, its drawbridge (its own component registry: routes, commands, events, hooks; AXIOMS §5.16),
        and end at RAID. The hook-and-wire registry is what records them. COS is wired into RAID the same way; copilot is wired in as
        the reasoning agent and assistant RAID calls, not a way around RAID; automation runs through it, so Nexus runs without him (autonomous).
        Readings to confirm: (1) a system that needs another system goes by its wire to RAID and RAID routes it on, rather than calling the
        other system's route directly (this re-aims SW6's target, docs/2026-11-13-sovereign-and-wired-phasemap.spec); (2) "cos wired into
        that" read as COS wired into RAID like every system, while it still supervises the processes (decided_2026_11_14_topology).
      confirmed_2026_11_14: >-
        James, 2026-11-14 (answering whether a system reaches another by its wire to RAID, RAID passing it on): "yes and with that you can find bottlenecks, tension and friction. like looms map. thats thepoint of cfr and now the pipeline is the final layer"
        Reading (1) confirmed: a system reaches another by its wire to RAID, and RAID routes it on; SW6's crossings end as wires to RAID.
      decided_2026_11_14_compartment: 'James, 2026-11-14: "yes compartment". RAID is its own compartment and system (CS11 expanded_2026_11_14), not code inside COS''s folder.'
      decided_2026_11_14_brain_and_mind: >-
        James, 2026-11-14, asked whether decomposition belongs to RAID: "Is that good? Like raid is like the brain." · then: "Raid the brain
        and oLlama the mind". RAID is the brain: it decides, routes, splits work and records each decision. Ollama is the mind: the local
        model that does the thinking by default (his "using ollama primarily", 2026-11-13), the one RAID gives each step to unless the step
        needs more (PC17, the model fits by what it runs). The coder's recommendation, not yet his call: the chunk builder (deciding the split)
        to RAID, the chunk dispatcher (running the chunks, the retry ladder) to COS's pipeline; RAID holds no running work, gates hold progress,
        COS supervises RAID, a run in flight continues on its last decision if RAID does not answer (§5.15).
      also_asked_2026_11_12_not_yet_mapped: "the panel's 27 engines (cos/services/anonymous/engines) as templates for networking compartments, in the catalog, as test-environment and DAG dependency options (cos-services map, after SV2); .erv opened by ERAVOS on install (Windows file association); `cos import` a system into cos.exe (cos-console map, after SC4). Each is mapped in its own map before it is built."
    RD2_idearium_routes_through_raid:
      layer: library
      systems: [idearium, cortex]
      component: idearium.api
      status: "OPEN"
      james: '"idearium doesn''t use raid. make sure idearium is all wired together"'
      depends_on: [RD0_raid_has_its_own_contract]
      files: [idearium/api/index.js, lib/repo-agent.js, cortex/core/raid/contract-intake.js]
      does: >-
        After request spine RQ0 and decision_raid_home: the phase build (which already submits contracts in spec.build and
        build) goes only through RAID — one path, the contract as its record; then the code tab's requests (MX1's front door)
        become contracts too. The door (pipeline-routing) stays RAID's policy for who answers, not a second router.
      proof: "a phase build's every chunk is a RAID contract block with its gate results; no build dispatch bypasses RAID"
    RD3_the_registry_carries_events:
      layer: library
      systems: [core, cortex]
      component: lib.component-registry
      status: "OPEN"
      james: '"using the component registry as the event bus? interaction contract? like that needs to happen at somepoint."'
      depends_on: [RD0_raid_has_its_own_contract]
      files: [lib/component-registry.js, cortex/core/raid/router.js, lib/capability-registry.js]
      does: >-
        The registry's hooks become live: a component that declares it consumes an event is subscribed to it by the
        registry, and a wire is a subscription the contract checker can see working. First path only: raid.route.decided
        reaching the system it names (nothing subscribes today). Measured, then widened system by system.
      proof: "raid.route.decided for idearium arrives at idearium's declared hook; the registry shows the wire live"
    RD4_the_fulfilled_contract_is_one_file:
      depends_on: [RD2_idearium_routes_through_raid]   # mapped from the files they share: RD2_idearium_routes_through_raid (cortex/core/raid/contract-intake.js)
      layer: library
      systems: [cortex]
      component: cortex.raid.contract-intake
      status: "OPEN — folds into request spine RQ21"
      james: '"what if a contract uses each chunk as a one block of the contract, like a contract file that fullfilled, is each chunk as a block and synthesized into one contract file."'
      files: [cortex/core/raid/contract-intake.js, lib/node-export.js]
      does: "His confirmation of decision_contract_files [A]: the .contract is one file; each chunk is one block; as blocks pass their gates their results and evidence are written into the block; the fulfilled contract is the one file with every block synthesized — the record of what was asked, done and proven."
      proof: "a three-chunk contract fulfilled: one .contract file, three blocks, each with its gates, result and evidence"

    CK0_the_catalogue_written:
      layer: library
      systems: [cos]
      component: cos.spec.check-catalogue
      status: "DONE — 0.60.6"
      james: '"look in all relevant domains … to find, invent, and discover extensive tests … make a huge list"'
      files: [cos/spec/check-catalogue.spec]
      does: "96 checks across structure, chunking, behaviour, runtime, security, interface, communication and language, systems, traversal, data, agents, process QA/QC, Da Vinci's principles and learning — from 12 primitives compared across domains; 86 deterministic."
      proof: "the file loads (js-yaml) with 96 entries, every field present, no duplicate id"
    CK1_the_catalogue_runs:
      layer: library
      systems: [cos, cortex, idearium, diagnostic]
      component: lib.check-catalogue
      status: "OPEN"
      james: '"for the test env, for the gates, the debugging system in repos, the diagnostic system and the intelligence system"'
      depends_on: [CK0_the_catalogue_written]
      files: [lib/check-catalogue.js, cos/templates/torture-chamber/stations, idearium/cli/route-commands.js]
      does: >-
        lib/check-catalogue.js serves the entries by stage; the deterministic ones with code already named in `exists` are
        wired first (each a station or an RQ1 verifier, never both); checks list / run through nexus.command; each run's
        result tagged with RQ2's classes. The rest are built in the order the request spine's measures say they pay.
      proof: "checks run --stage import on a repo returns each check's verdict with evidence; a failure carries its class"

    WF0_workflows:
      layer: library
      systems: [clear-glass, idearium, cos, intelligence]
      component: clear-glass.automation
      status: "OPEN"
      james: '"also adding a bunch of workflows using cleardriver and the provers, brainos, idearium, like internal and external."'
      files: [clear-glass/src/automation/nodes.js, clear-glass/src/automation/steps.js, clear-glass/src/driver/glass.js, idearium/repo/proof-run.js]
      does: >-
        Workflows as .workflow nodes (they already exist, with cron, event and webhook triggers), each step a command, a
        driver action or a proof: internal — import project → checks → notes; nightly: each repo's tests in COS → a report in
        its Notes; a provider's drift check; a phase built → proven → its gate results posted. External — a gig written →
        reviewed → filled; an application → the follow-up prompt; a site's element endpoint watched → an event. BrainOS shows
        them running.
      proof: "the nightly workflow runs a repo's tests in COS and leaves a report note; one external workflow runs end to end in Clear Glass"

    LM0_loom_wires_have_stable_ids:
      layer: library
      systems: [loom]
      component: loom.scanners.source-map
      status: "BUILT 0.60.157 (the gating census, layer 1) — a wire's id is its endpoints (source.wire.<from>--<to>, uuid from their hash); the numbered scan wires are pruned as superseded; a re-declaration identical to the stored record is UNCHANGED, one that differs REPLACES it, so a bootstrap over its own registry no longer reports every existing record as a failure (6,333 on 2026-10-18). Was: OPEN"
      james: '"what aboiut 34000 lines? can you check that for me?"'
      files: [loom/scanners/source-map.js, loom/bootstrap.js]
      does: >-
        Found 2026-10-13: a wire's id carries its position in the scan (source.wire.<n>.<from>--<to>), so one new file
        renumbers every wire after it. A bootstrap over the existing registry then adds ~2300 duplicate wires under new ids
        (the 34k-line diff), and a from-scratch bootstrap loses ~125 real edges (115 unresolved export hooks, 10 of them
        clear-glass/src/main's requires) — while the true change was +31 components, +31 hooks, +40 wires, 0 removed. Fix:
        a wire's id is its endpoints (source.wire.<from>--<to>), so ids are stable; then one regeneration, checked
        endpoint by endpoint against today's registry, and the 115 unresolved export hooks fixed at their cause.
      proof: "two bootstraps in a row change nothing; adding one file adds only its own wires; no endpoint lost against today's registry"

# ## ADDENDUM 2026-10-16 (0.60.112): the refactor tool's first input is a carve
# James: "look at rfr2. versionium. event ledgers. causal graph. cos test env. its a product?" · "can you branch it into a idearium repo?"
# The coder's reading (to confirm): those pieces are a product (an undo button and flight recorder for AI coding agents), and RF2
# (applied one phase at a time, every step a version) is its demo. Built: raid/spec/2026-10-16-repo-carve-phasemap.spec CV1, which copies
# a part of Nexus into its own Idearium repo with everything it requires. The flight_recorder preset needs 217 files across 15
# systems (loom, warp, guardian and emerge come along through requires): that report is RF0's first real input (CV2).

# ## ADDENDUM 2026-10-24 (0.60.234): RF0 + RF1 built — the refactor tool reads and proposes; first input: the 15 systems
# James, 2026-10-24: "need to make the refactor tool from the phgases. so we can make each system sovereignfor the cos migratoin" ·
# "15 systems. the rest of the folders need to migrate." (his 2026-10-05: "There is only 15 systems. Not 27. Any system that's in idearium
# is a system, nothing more.") Decision A (proposal engine, 2026-10-16) is what was built: lib/architecture-migrate.js
#   read() RF0 — the 15 systems (lib/nexus-self/systems.js) and every top-level folder the boundary census counts outside them, with who
#     uses it and what it uses (lib/system-boundary.js scan, the same crossings the ratchet counts)
#   propose() RF1 — a home per folder by his axioms (code belongs to the system it serves; shared code is kernel): R1 one system uses it →
#     that system; R2 lib/ or two systems → core (lib/<dir>/); R3 nothing uses it and it uses one place (not lib/) → there; R4 no evidence →
#     unplaced, to confirm, never guessed. bottom-up dependsOn.
#   phasemap() — the proposal as docs/2026-10-24-fifteen-systems-migration-phasemap.spec (22 folders, DAG-clean; 13 placed, 9 to confirm)
# Doors: `node lib/architecture-migrate.js [--write f] [--json]`, row `system migrate`. Read only — nothing moved. Test
# tests/modules/test-architecture-migrate.test.js 3/3. Narrowed from RF0's original scope (a repo's whole component architecture) to the
# question he asked today (top-level folders → the 15 systems); the component-level read stays open in RF0. RF2 (apply, one phase at a
# time, staged and undoable) is next, after the 9 homes are confirmed.

# ## ADDENDUM 2026-10-24 (0.60.236): RF2 applied — batch 1
# James, 2026-10-24: "yes start rf2, security goes with remote desktop". lib/architecture-apply.js applies one proposed move at a time:
# plan (moves + only the provable rewrites), apply (git mv; baseline file names renamed), check (parse, resolve, no new crossing), one
# commit or a rollback. Batch 1: jaa, seams retired (_archive/2026-10-24-retired-systems/); service split into guardian, cortex, idearium
# (live launchers — not retired); auth → orchestrator; mesh → guardian; architecture-spec → idearium; erosmancer → clear-glass; security,
# remote-desktop, tablet → cos (his). The census's systems: 36 → 27. RF2's original plan (stage through lib/code-edit.js injects on
# repo-<uuid>@staging) is for a repo inside Idearium; for Nexus's own tree git is the staging: one commit per move, `git revert` undoes it.
# Remaining: cockpit, contracts, hooks, meta, sentinel, siso, ui, emerge, emergence, warp, nexus, cli → lib/.

  # ── ADDENDUM 2026-12-04 — RF1 and RF2 built in Emerge: a move of folders, proposed, applied, proven, undone (0.60.703) ─────────────────
  # James Brooks, 2026-12-04: "do the migration phase" · "like idearium and automation pipeline and.. remember." · asked whether to build
  # the refactor tool's apply first or move by hand: "yes build it. all of it" · "refactor tool. since thats resuable". · "like as little
  # tokens as possible. use nexus for anything that can save tokens."
  # Built in Emerge, not the JS files the phases named (his no-new-JS rule; lib/code-edit.js and lib/architecture-migrate.js are kept, §0.3),
  # in idearium/refactor/, one seam a file (§3.5): path.eg (paths: norm, dir_of, join_to, rel, inside), move.eg (where a path goes),
  # refs.eg (the quoted text in a line that could be a path), rewrite.eg (one file's paths made right; reads the disk only to ask whether
  # a path exists), walk.eg (the code files a move may edit: never data, _archive, node_modules), plan.eg (RF1: the moves, every edit, and
  # each line it cannot make right itself, "left" for a person, e.g. path.join(__dirname, '..', 'automation')), apply.eg (RF2: the plan file
  # is the gate, refused if planning now gives anything else; each edited file's text kept in idearium/data/refactor/<id>/before; the
  # folders moved; the tests run; one failure undoes all of it; every act a line of idearium/data/refactor/<id>/ledger; undo by hand too).
  #   eg run idearium/refactor/apply.eg plan  <id> <from>=<to>[,…] [dir,…]
  #   eg run idearium/refactor/apply.eg apply <id> <from>=<to>[,…] [dir,…] [test;test…]
  #   eg run idearium/refactor/apply.eg undo  <id>
  # Proof: idearium/refactor/test/move.test.eg 10/10; a sandbox shaped like IP2 (cos/automation → idearium/automation): planned 3 edits and
  # 1 line left; applied with a failing test → undone, the files byte for byte as before; applied with a passing test → kept; undone → as
  # before. Not yet: staging on repo-<uuid>@staging through lib/code-edit.js (RF2's first reading) and the Versionium snapshot; the
  # before-texts and the ledger stand in for both until IP6 makes Versionium answer quickly. The move is RF2's first kind; split, merge
  # and the node files per component (RF1's list) are not built.
  # ── 2026-12-04, later: James: "sure through the canvas. so its all explicit" · "i want that changed to emerge also at somepoint but yes.
  # steps shouldn't be hardcoded anywaus". The canvas's script step runs Emerge programs (cos/automation/scripts.js: any .eg in Nexus, args from
  # the step's `args`); no new step type. The record moved to data/refactor/<id> so a move of idearium/ never moves it mid-apply; tests may be
  # named as files joined by ",". On the canvas: "RAID move 1: plan" and "RAID move 1: apply" (cortex/core/raid → raid/reasoning, RAID's 18
  # passing tests). Open, his: the automation engine itself in Emerge; the step catalogue as data, not code.
