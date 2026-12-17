spec:

  # docs/2026-12-04-idearium-and-the-pipeline-as-one-phasemap.spec — Idearium, the pipeline, the pipeline module and the automation engine
  # as one; Idearium's features that belong to other systems moved to them, reached through RAID and the drawbridges; the Orchestrator and
  # Loom retired. MAPPED ONLY: nothing moves until he has read it.
  # James Brooks, 2026-12-04, verbatim, in order:
  #   "what about consolidating the pipeline, automation engine and idearim into one? im sick of the idearium pipeline split."
  #   "im sick of this. i have told you everything about the pipeline. end state first reasoning. working backwards from the end state. not a
  #    pipeline of deterministic shape. each step is mapped bidirectionally, from the end-state, each condition/file/dependancy/step needed in
  #    order to reach the end state. analyze it. the contract. each end state. and have it figure out all of the gates and the steps, each
  #    dependancy. look at raid pipeline/"
  #   "this needs to stop being so dependant on everthing." · "not api calls. garbage and ineffecient. all context is gathered first, dag. all
  #    of what nexus has and whats needed mapped. not each step. when the pipeline is created by raid."
  #   "im saying idearium and the pipeline as one. is the automation engine the pipeline" · "thats what i mean. consolidate all of that" ·
  #   "yes. merge."
  #   "with the orchastrator also? how much calls does the orchastrator have left?" · "i mean this is an orchastration system with no
  #    orchastrator..." · "loom needs to be retired. are those useful? it hasn't run in a while."
  #   "yes idearium is a place for ideas to become repos. like it was a place to manage nexus using nexus. a project manager. a place to work on
  #    projects. like a lot of the features in idearium should be in other systems that are called from the routes through raid and the
  #    drawbridges.."
  # His earlier words this stands on: 2026-11-06 (AE_D3, docs/2026-11-03-registry-per-system-phasemap.spec): "Cos I feel like. Have cos be the
  # orchastrator complelelt." · 2026-11-03: "Loom is going to be removed" · 2026-10-29 (FA11): "Each problem needs to build a dag using reverse
  # end state reasoning." · 2026-12-02 (PC7): "supposed to map before the pipeline even runs".
  # The idea and the calls are his. The census, the readings and the order of phases are the coder's, named as such, for him to correct.

  meta:
    name:        idearium-and-the-pipeline-as-one
    version:     0.0.1
    author:      james-brooks
    created_at:  2026-12-04T00:00:00Z
    status:      mapped (nothing moved)
    purpose: >
      Idearium is where ideas become repos and projects are worked on and managed (Nexus managed by Nexus). Its pipeline is the plan of a
      request: RAID's contract and its end state, analysed backward to every condition, file, dependency, gate and step, all context gathered
      once when the pipeline is created, then run. What Idearium holds that is another system's job moves to that system and is called through
      RAID and its drawbridge. COS orchestrates (his 11-06). The Orchestrator and Loom are retired, archived (§0.3), each caller moved first.

  census:
    read_on: 2026-12-04 (from the code; counts by line and grep, the coder's)
    idearium: "repo 9,626 · spec-engine 4,879 · api 12,756 · lib 6,609 · ui 14,404 lines (code tab: code-surface, code-tab-panels, code-tab-flight, phase-graph-view; repo-settings; gaps.eg; autobuild; the phase ledger)"
    cos_automation: "5,150 lines: engine.js (the automation engine: runs one step of its catalogue, on triggers and schedules), pipeline.js (PL1: tasks in a DAG, each one engine step, gated, a checklist), deps.eg, method.eg, ladder.eg …"
    cos_pipeline: "3,010 lines: box, gate, runs, plan.eg (a FIXED 8-step shape, each step a route call while it runs), contract.eg, framework.eg, index.js (sync, HTTP)"
    end_state_pieces: "lib/intent-flow.js FA11 (backward and forward chain, gaps, refuses a change that cannot cause the end state) · RAID L0 (input a node) and L3 (contract is the end state) built, L2 (RAID drafts the DAG) a gap · contract-template.js (each DAG node a gate)"
    runs: "no Automation run ever finished: 15 of 'build: RQ2_one_ledger_by_id', Dec 3–4, each failed or cut off (Idearium asleep, RQ1 open, Versionium 1,203 s and 809 s to answer while loading data/cortex/memory, 1.1 GB)"
    orchestrator: "27 files, 10,355 lines; last ran 2026-12-03 20:13 UTC; ~80 files, ~200 lines still point at it (/health, /api/register, /api/index, /api/ledger, /api/prompt, /api/events, /api/heartbeat, /api/raid/queue|decide, /cfr/field)"
    loom: "69 files; 33 files outside it require it"

  decisions:
    IP_D1_one:
      status: "DECIDED 2026-12-04 (his): \"yes. merge.\""
      chosen: Idearium, the pipeline, the pipeline module and the automation engine are one system, Idearium.
    IP_D2_what_idearium_is:
      status: "DECIDED 2026-12-04 (his)"
      chosen: >-
        "a place for ideas to become repos … a place to manage nexus using nexus. a project manager. a place to work on projects." What is
        another system's job (the census names each) moves to that system and is reached through RAID and its drawbridge (§5.9, §5.16).
    IP_D3_cos_orchestrates:
      status: "DECIDED 2026-11-06 (his, AE_D3), restated by him 2026-12-04"
      chosen: COS is the orchestrator; the Orchestrator system is retired, its useful parts moved to their owners.
    IP_D4_loom_retired:
      status: "DECIDED 2026-11-03 (his), restated 2026-12-04"
    IP_D5_context_once:
      status: "DECIDED 2026-12-04 (his)"
      chosen: >-
        All context is gathered when RAID creates the pipeline; a step runs from that map, never a route call to fetch context. The coder's
        reading, to confirm, of how this sits with "called from the routes through raid and the drawbridges": reaching another system goes
        through RAID and its drawbridge, at creation (to gather) and where a step must act on that system (to hand it work), not per step to
        ask what the map already holds.

  open_for_him:
    - "The coder's reading in IP_D5 (routes at creation and to act, never to fetch per step)."
    - "Where the Nexus MCP tools live once the Orchestrator goes (orchestrator/lib/mcp-stdio.js, mcp-server.js, mcp-tools-tokensave.js; .mcp.json starts them)."
    - "Whether COS's Automation tab and pipeline canvas move with the pipeline into Idearium's UI, or stay COS's screens reading Idearium."

  phases:
    IP0_the_census_of_owners:
      status: OPEN
      depends_on: []
      axioms: ["§8.6 reuse before build", "§5.9 sovereignty", "§0.3 nothing lost"]
      files: [idearium/api/index.js, idearium/repo, idearium/lib, idearium/spec-engine, idearium/ui, cos/automation, cos/pipeline, orchestrator, loom]
      does: >-
        Every feature of Idearium, every file of cos/automation and cos/pipeline, every Orchestrator file and every Loom file, one row each:
        what it is, who calls it, and its owner by IP_D2: Idearium (ideas to repos, projects, the pipeline, its engine) or the system whose job
        it is; plus what already does it elsewhere (a duplicate is archived, not moved). The Orchestrator's first reading is in PC7's addendum
        of 2026-12-04 (docs/2026-11-08-pipeline-canvas-phasemap.spec).
      relationalfield_out: "every file has an owner or is marked a duplicate, named; none unknown"
      proof: "the census node, read by IP2–IP6"
    IP1_the_end_state_plans_the_pipeline:
      status: OPEN
      depends_on: [IP0_the_census_of_owners, PC7_iterate_to_the_end_state, L2_the_dag_of_what_is_needed]
      axioms: ["his FA11 bidirectional chaining", "§3.3 map before build", "§1.2 nothing silent"]
      files: [cos/pipeline/plan.eg, lib/intent-flow.js, cortex/core/raid/contract-template.js, idearium/lib/gaps.eg]
      does: >-
        RAID's contract is the end state. From it, backward (FA11) through Nexus first (maps, registries, schemas, Pillar, crystals): every
        condition, file, dependency and step needed; forward from what exists; where they meet is the plan; what nothing reaches is a named gap
        (gaps.eg). The gates and steps are figured from that, each with the context it needs, all gathered when RAID creates the pipeline and
        written to disk (§ persistence). plan.eg's fixed 8-step shape is superseded (kept, §0.3).
      relationalfield_out: "RQ2's request plans to a pipeline whose steps and gates come from its contract, with RQ1 found as a precondition before any step runs"
      proof: "the same request planned twice gives the same DAG; a precondition removed shows as a gap, named; no step calls a route to fetch context"
    IP2_the_pipeline_and_engine_into_idearium:
      status: OPEN
      depends_on: [IP0_the_census_of_owners, IP1_the_end_state_plans_the_pipeline]
      axioms: ["§5.9 sovereignty", "RF the refactor tool, never a script (his 2026-11-29)"]
      files: [cos/automation, cos/pipeline, idearium/compartment.json, idearium/api/index.js, cos/manager/server.js]
      does: >-
        cos/automation and cos/pipeline move into Idearium through Idearium's refactor tool (idearium/refactor), each caller moved first; COS
        starts, stops and watches Idearium as any system and reaches its pipelines through its routes.
      relationalfield_out: "every pipeline in Automation lists and runs from Idearium; COS holds none of the engine"
      proof: "the pipeline and engine tests pass from their new home; COS boots with no require into them"
    IP3_idearium_features_to_their_owners:
      status: OPEN
      depends_on: [IP0_the_census_of_owners]
      axioms: ["§5.9", "§5.16 each registry its own", "IP_D2"]
      files: [idearium/api/index.js, idearium/lib, idearium/repo]
      does: "each feature the census gives another owner moves there, Idearium calling it through RAID and that system's drawbridge"
      relationalfield_out: "Idearium holds only ideas to repos, projects, the pipeline and its engine"
      proof: "the census node's rows all closed"
    IP4_the_orchestrator_retired:
      status: OPEN
      depends_on: [IP0_the_census_of_owners]
      axioms: ["IP_D3", "§0.3"]
      files: [orchestrator, .mcp.json, intelligence/cfr, versionium/server.js]
      does: >-
        The useful parts move to their owners (the MCP tools: where, asked; /cfr/*: Intelligence's; spec-drift, sigma-writer: by the census);
        each of the ~80 callers moves to COS or the owner; then orchestrator/ is archived and COS stops declaring it.
      relationalfield_out: "no file outside _archive reaches 127.0.0.1:9000 or 'orchestrator'"
      proof: "the census grep returns nothing; Versionium's sigma trigger reads the field from Intelligence"
    IP5_loom_retired:
      status: OPEN
      depends_on: [IP0_the_census_of_owners]
      axioms: ["IP_D4", "§0.3"]
      files: [loom]
      does: "the 33 files that require loom/ are moved off it (each to the system whose job it is), then loom/ is archived"
      relationalfield_out: "no require of loom/ outside _archive"
      proof: "the grep returns nothing; every system boots without it"
    IP6_versionium_reads_only_its_own:
      status: OPEN
      depends_on: []
      axioms: ["§5.9", "§1.2"]
      files: [versionium/server.js, versionium/lib/migrate-legacy-data.js]
      does: >-
        Versionium stops loading Cortex's memory store (data/cortex/memory, 1.1 GB) at every boot (its legacy migration); it reads only its own
        data, so a build's snapshot does not wait 13–20 minutes on it.
      relationalfield_out: "Versionium answers its health within seconds of starting"
      proof: "the timed wake (809 s on 2026-12-04) repeated after: under 10 s"

  # ── ADDENDUM 2026-12-04 — Architect (his) ────────────────────────────────────────────────────────────────────────────────────
  # James, 2026-12-04: "also architect should of never happened. it was/is meant to be an architectural designing and management system for
  # this exact thing were working on right now." Its atlas today (docs/atlases/architect-atlas.md): one process on :3747, "the design surface
  # for how systems connect": a spec builder, a hook registry, a blueprint scanner, a block canvas. The coder's reading, to confirm: what was
  # built is not what Architect was meant to be; Architect is meant to be where Nexus's architecture is designed and managed (which system
  # owns what, consolidations and retirements like this map's, the census of owners), and IP0's census is its kind of work. Not mapped further.
  # ── IP6 estimated (the coder's, asked "will that get done quickly?"): versionium/lib/migrate-legacy-data.js (87 lines) requires Cortex's
  # jaa-db and reads its whole store (data/cortex/memory, 1.1 GB) at every boot, to copy rows it already copied. The change is small (run it
  # once, keep a done marker in Versionium's own data, then stop reading Cortex's files), but it is a JS edit (his word first) and its proof
  # needs Versionium started again and timed; that the store is the whole delay is likely, not yet proven.
  # James, 2026-12-04, the same hour: "also like idearium architect canvas was more what i meant it to be". Found: idearium/ui/js/arch-canvas.js
  # (668 lines, 0.39.299 AR3, docs/2026-10-02-workshop-codex-rewind-phasemap.spec): "THE ARCHITECT'S CANVAS, one for both Architects", his
  # 2026-10-02 "one is for the idearium pipeline and the other is for the repos", stripped from MASTERMIND's canvas. That canvas, not
  # architect/'s service on :3747, is what Architect was meant to be (his). Where it lands with this map's merge: asked.

  # ── ADDENDUM 2026-12-04 — IP0 first slice: who reaches cos/automation and cos/pipeline (the coder's grep) ──────────────────────────
  # James, 2026-12-04: "do the migration phase" · "like idearium and automation pipeline and.. remember." · "like as little tokens as
  # possible. use nexus for anything that can save tokens. agent tools. the models. give them tasks anythgin. copilit"
  # 88 files in the two folders. 217 files name them: 121 are idearium/data (run records, not code), 38 are inside the two folders, and
  # 58 are code outside them that must move first (IP2): cos/ui 13, lib/automation 11, tests/modules 10, cos/build 9, cos/manager 6, and one
  # each in lib/version.js, lib/repo-procedures.js, lib/automation-registry.js, lib/automation-nodes.js, idearium/lib, idearium/cli,
  # idearium/api, cortex/core, clear-glass/src. Found: the refactor tool's apply (RF1, RF2 in docs/2026-10-13-projects-raid-and-gates-
  # phasemap.spec) is MAPPED, not built; only its read (RF0c, idearium/refactor/shape.eg) exists. The files outside:
  # clear-glass/src/main/index.js cortex/core/raid/contract-v2-door.js cos/build/backplan-run.eg cos/build/backplan.eg cos/build/build-phase.js cos/build/emerge-build.js cos/build/rung.cjs cos/build/steps.eg cos/build/test/backplan.test.eg cos/build/test/steps.test.eg cos/build/ways.eg cos/manager/automation-door.js cos/manager/cli.js cos/manager/code-moved.eg cos/manager/eg-build/code-moved.js cos/manager/hub.js cos/manager/server.js cos/ui/automation/canvas.js cos/ui/automation/engine.html cos/ui/automation/engine.js cos/ui/automation/index.html cos/ui/automation/preview/index.html cos/ui/cockpit-preview/server.js cos/ui/cockpit-raid-preview/server.js cos/ui/pipeline-editor/preview-8.html cos/ui/pipeline-editor/preview-9.html cos/ui/pipelines/index.html cos/ui/pipelines/page.js cos/ui/run-console-preview/index.html cos/ui/run-console-preview/server.js idearium/api/index.js idearium/cli/route-commands.js idearium/lib/emerge-rung.cjs lib/automation-nodes.js lib/automation-registry.js lib/automation/cron.js lib/automation/dom.js lib/automation/engine.js lib/automation/from-macro.js lib/automation/pipeline.js lib/automation/routes.js lib/automation/scripts.js lib/automation/steps.js lib/automation/task-node.js lib/automation/template.js lib/automation/templates.js lib/repo-procedures.js lib/version.js tests/modules/run-all.js tests/modules/test-cos-automation-home.test.js tests/modules/test-cos-hub.test.js tests/modules/test-cos-pipeline.test.js tests/modules/test-orchestrator-automation.test.js tests/modules/test-pipeline-box.test.js tests/modules/test-pipeline-ledger.test.js tests/modules/test-pipeline-method.test.js tests/modules/test-pipeline-starts-its-system.test.js tests/modules/test-pipeline-waits-for-a-system.test.js 

  # ── ADDENDUM 2026-12-04 — IP2 first slice: the folders moved by the refactor tool (0.60.703) ───────────────────────────────────────
  # James, 2026-12-04: "do the migration phase" · "yes build it. all of it" · "refactor tool. since thats resuable" · "use ti" · "just dont
  # waste tokens". cos/automation → idearium/automation and cos/pipeline → idearium/pipeline, by idearium/refactor/apply.eg (RF1, RF2): 41
  # files' paths rewritten, 2 folders moved, proven by the 7 automation and pipeline tests that passed before (home, engine, nodes,
  # registry, pipeline-ledger, pipeline-method, contract-gates: 7/7 after). The record: idearium/data/refactor/IP2 (plan, before, applied,
  # ledger); `eg run idearium/refactor/apply.eg undo IP2` puts it all back.
  # Found by the tool's own test run: idearium/package.json says "type": "module", so COS's CommonJS read as ES modules under idearium/
  # (the first apply failed and was undone whole). Each moved folder now carries { "type": "commonjs" }; the tool does this for any move.
  # Not yet (IP2's relationalfield_out): COS still requires the engine from its new home (cos/manager → ../../idearium/automation), a crossing named,
  # until Idearium serves the automation routes itself; the routes keep their /api/cos/automation names. 425 lines are left for a person,
  # nearly all comments, docs and route names that say "cos/automation" (the plan file lists each). The 7 other pipeline tests that failed
  # before the move were not run as proof. COS answered after the move with the code it had loaded; its next reload proves its requires.
  # ── 2026-12-04, the same hour: James: "okay now move idearium back to where it was." Undone by the tool (apply.eg undo IP2): cos/automation
  # and cos/pipeline back in cos/, the 41 files as before, the carried package.json removed; the home test 3/3. IP2 stays OPEN.

  # ── ADDENDUM 2026-12-04 — IP_D1 superseded (his, §8.8 the newer wins) ──────────────────────────────────────────────────────────
  # James, 2026-12-04: "back where the pipeline was" · "like its not idearium. its going to be the orchastrator for the system. what about the
  # superviser? or raid integrated into the orchastrator with idearium" · "well the pipeline and automation engine are for orchastrator. and
  # no it doesnt send work to the orchastrator we retired it".
  # So: the pipeline and the automation engine are the orchestration, COS's (his 11-06 AE_D3: COS is the orchestrator); they stay in
  # cos/pipeline and cos/automation (where the undo left them). They do not merge into Idearium: IP_D1 and IP2 are superseded, kept (§0.3).
  # The Orchestrator system stays retired (IP4); nothing sends work to it. Open, his: whether RAID joins COS's orchestration, and how
  # Idearium's work reaches it. The supervisor stays its own layer beneath (CA11), the coder's reading, not answered by him.

  # ── ADDENDUM 2026-12-04 — IP_D1 restated by him: one system, named RAID (supersedes the addendum above; §8.8) ─────────────────────
  # James, 2026-12-04: "nto one. not into idearium. the pipeline and automation and idearium into one. not turn into idearium. make it raid".
  # So: the pipeline (cos/pipeline), the automation engine (cos/automation) and Idearium become one system, and that system is RAID. Not
  # Idearium absorbing the others. RAID today is 25 files in cortex/core/raid (Cortex's folder), with no folder or server of its own; there is
  # no raid/ at the top. The moves are done by the refactor tool (RF1, RF2; built today). Mapped only until the census (IP0) gives each file
  # its place in RAID. Phases IP1–IP3 are read with RAID as the one system.

  # ── ADDENDUM 2026-12-04 — RAID, the one system, decided (his) ───────────────────────────────────────────────────────────────────
  # James, 2026-12-04, asked whether RAID gets its own top-level raid/ with everything moved into it: "yes raid is the reasoning engine. it
  # all routes through it. raid uses it for every request. reasoning. automation. scheduling. copilot is above is as the copilot of the
  # orchastrator."  So: raid/ at the top, its own system (§5.9). RAID is the reasoning engine every request routes through: reasoning
  # (cortex/core/raid), automation (cos/automation), scheduling, the pipeline (cos/pipeline) and Idearium, one system. Copilot sits above it,
  # the copilot of the orchestrator. Moved by the refactor tool, each move proven by tests and undoable.

  # ── ADDENDUM 2026-12-04 — IP_D5 answered by him (closes its open reading) ─────────────────────────────────────────────────────────
  # James, 2026-12-04, pointing at a step's screen that says "Idea lineage · Asking Idearium…": "all files, context and etc. collected before
  # the pipeline forms. not api calls unless its using a capabiliy thats not stored in data."
  # So: every file, every piece of context, gathered when the pipeline forms and kept on disk with it (persistence); a step, a gate and every
  # screen of the canvas read only that. A route is called only for a capability that is not data (to act: run a build, start a system, ask a
  # model), never to fetch what could have been gathered. The canvas's step screen asking Idearium for the idea lineage at view time is one
  # such call; it reads the gathered context once IP1 writes it. IP1 is the phase that makes this real.
  # ── 2026-12-04, the same hour: James: "look at all the other phases that mention this". Found (the coder's grep of every phasemap):
  #   RQ13_the_work_surface_and_provenance (request-spine), expanded 2026-12-03 with his "all context for each node, contract, pipeline, etc.
  #     needs to be copied to the raid compartment to use as a work area. not routes."; it owns L1 and L7 of the RAID request lifecycle.
  #   L1_the_open_loop_and_the_compartment, L2_the_dag_of_what_is_needed, L16_the_contract_compartment_and_its_record
  #     (raid-request-lifecycle): the same 2026-12-03 words; RAID collects what is needed from Nexus, working backwards.
  #   PC7_iterate_to_the_end_state (pipeline-canvas): 2026-12-02 "supposed to map before the pipeline even runs"; 2026-12-04 "not api calls …
  #     all context is gathered first, dag … when the pipeline is created by raid".
  #   PC41_leverage_with_his_slope (pipeline-canvas, addendum): "all the context first. then each gate holds it. each node and gate have a
  #     corosponding id".  ·  raid-queue-and-signal-field: "contracts, nodes, and all the context by id".
  # So IP1 says what RQ13, L1, L2, L16, PC7 and PC41 already say. Phases expand, they are not written again: IP1 is a duplicate; the work is
  # theirs, and with RAID the one system (his, today) they are all RAID's: the compartment (RQ13, L1, L16) holds the copies, the DAG (L2) is
  # what is needed worked backwards, the pipeline (PC7) and its gates (PC41) read only that.

  # ── ADDENDUM 2026-12-04 (late) — RAID the hub; it announces itself; the moves (his) ───────────────────────────────────────────────
  # James, 2026-12-04: "it was mnigrated right. get it all moved. raid. idearium all of it." · "move it now. not the pipeline. you" ·
  # "consolidating right? all three?" · "raid is basically the brain right? also cos should be using the heartbeat and pulse system. cos
  # finding it is not what it is supposed to do. systems announce themselves." · "its the hub. copilot above it as the mind right next to me."
  # · "do that first. thats the move right?" · "the heartbeat and pulse"
  # Done (0.60.710): cortex/core/raid → raid/reasoning, cos/automation → raid/automation, cos/pipeline → raid/pipeline (the refactor tool, RAID2).
  # Next, his order: RAID announces itself by the heartbeat and pulse (§5.17; emerge/kinds/pulse.eg, lib/pulse.js), not found by COS from its
  # folder; then Idearium → raid/idearium (RAID3 planned: 377 edits, 3788 lines left, 152 path joins outside it), RAID answering on 4800.
  # Then, his: "i want egx.exe its own compartment so then we can use as a pipeline from emerge to egx. like steps. like idea into copilot or
  # idearium, then into specces, then phases, e" (cut off; the rest to ask).

  # ── ADDENDUM 2026-12-09 — RAID the hub, the pipeline its module, Idearium the pipeline's (his) ─────────────────────────────────────
  # James, 2026-12-09: "the pipeline should be a module of raid i feel like. idearium a module of the pipeline." · "raid is the reasoning, routing, decision making system. the hub for contracts. basically raid is what connects the system together. its like the event bus, translator for each request. whic is why its the orchastrator, cos the superviser."
  # Earlier the same day: "each system needs to be soverien." · "stop using a server and start calling through each systems core, using the
  # interaction contract for direct calling" (CLAUDE.md, Sovereignty).
  # So, nested: RAID (raid/) is the hub: reasoning, routing, decisions, the contracts, the event bus and the translator of each request; it is
  # the orchestrator, COS the supervisor. The pipeline (raid/pipeline) is RAID's module; Idearium is the pipeline's module (raid/pipeline/
  # idearium): where an idea sets a run's end state. Found against it (the coder's read): RAID's process starts from Idearium's server
  # (raid/compartment.eg runtime entry raid/idearium/api/index.js, port 4800), so the hub's way in is its innermost module's; the pipeline
  # calls that server over HTTP to log an idea (raid/pipeline/run.eg _log_idea), RAID calling itself; Idearium's ideas are kept in Cortex's
  # store (raid/idearium/lib/db.js, cortex/memory/jaa-db), not RAID's. The phase below maps the move; RAID3 (Idearium into raid/) was done by
  # the refactor tool the same way.
    RAID4_raid_the_hub_the_pipeline_its_module_idearium_the_pipelines:
      status: MAPPED
      depends_on: []
      axioms: ["§5.9 sovereignty", "§5.16 each registry its own", "RF the refactor tool, never a script (his 2026-11-29)", "§8.8 the newer wins"]
      files: [raid/compartment.eg, raid/idearium, raid/pipeline, raid/pipeline/run.eg, raid/idearium/api/index.js, raid/idearium/lib/db.js]
      does: >-
        (a) raid/idearium moves to raid/pipeline/idearium by the refactor tool, each caller moved first, every move undoable. (b) RAID's way in
        is RAID's own core, the hub: the request comes in, is translated, routed and decided there, and the pipeline and Idearium are reached as
        its modules by direct call, not over RAID's own port (raid/pipeline/run.eg _log_idea calls Idearium's core, not http://127.0.0.1:4800).
        (c) Idearium's tables move from Cortex's store into RAID's own data (one writer, RAID). COS supervises RAID as one subsystem.
      relationalfield_out: "nothing in raid/ calls 127.0.0.1:4800; raid/idearium is raid/pipeline/idearium; RAID's ideas are in RAID's data"
      proof: "a Copilot request runs end to end through the pipeline with RAID's ideas logged by direct call; the pipeline, Idearium and RAID tests pass from the new paths"

  # ── ADDENDUM 2026-12-09 — every aspect of Idearium the pipeline's, built from Emerge (his; RAID5–RAID11 written; nothing above changed) ──
  # James, 2026-12-09: "what does idearium have left? what if we merge the pipeline. automation engine. like i want all of the idearium features
  # for raid i feel like or the pipeline" · "yes. i want all the idearium aspects. what about merging that and also emerge as where it builds
  # from" (Idearium idea 0619c0d3). It restates IP_D1 as decided on 2026-12-04 ("the pipeline and automation and idearium into one … make it
  # raid") and RAID4 ("the pipeline should be a module of raid … idearium a module of the pipeline"); the newer wins (§8.8).
  # Found today (the coder's count): Idearium is ~84,000 lines (ui 21,801 · spec-engine 14,350 · api 12,763 · lib 10,395 · repo 9,626 · cli,
  # refactor, hub, architecture-spec ~5,400) and 1,255 phase files; there are three pipeline engines (RAID's run, the automation engine run
  # inside COS's process, the learning build) and a fourth copy of the build in Idearium's lib.
  # RAID_D1 (his, 2026-12-09): every aspect of Idearium is kept and becomes the pipeline's, inside RAID; none is lost (§0.3). The coder's
  #   reading, to confirm: where this meets IP_D2 ("features … should be in other systems"), the newer wins: an aspect stays with RAID's
  #   pipeline; only a true duplicate of what another system already does is folded into one copy, said in the census, never dropped.
  # RAID_D2 (his, 2026-12-09): Emerge is where it builds from. Each slice moves a part by the refactor tool first (undoable, proven), then the
  #   part's JavaScript is replaced by Emerge on the core (kinds, the drawbridge, WARP 2, narrow, the compiler), written by the pipeline's own
  #   build (raid/pipeline/build): Nexus building Nexus, measured each slice (lines replaced; pieces the build wrote, by hand, refused) (§17.13).
    RAID5_the_census_of_idearium:
      status: MAPPED
      depends_on: []
      axioms: ["§0.3 nothing lost", "§8.6 reuse before build", "RAID_D1"]
      files: [raid/pipeline/idearium/api/index.js, raid/pipeline/idearium/ui, raid/pipeline/idearium/spec-engine, raid/pipeline/idearium/lib, raid/pipeline/idearium/repo, raid/pipeline/idearium/cli, raid/automation, raid/pipeline/build]
      does: >-
        One row per feature of Idearium and per file of the automation engine: what it is, who calls it, the slice that carries it (RAID6–RAID11),
        and what it is built from in Emerge (an existing kind, a new one, or the build to write). A duplicate (Idearium's lib copy of the build,
        two autocorrects, two canvases) names the one copy it folds into. Extends IP0's census; does not repeat it.
      relationalfield_out: "every file has its slice and its Emerge base, or is a named duplicate; none unknown"
      proof: "the census node, read by RAID6–RAID11"
    RAID6_one_engine:
      status: MAPPED
      depends_on: [RAID5_the_census_of_idearium]
      axioms: ["§5.9 sovereignty", "IP_D3 COS supervises", "RAID_D2"]
      files: [raid/automation, cos/manager/automation-door.js, cos/manager/server.js, raid/pipeline/run.eg, raid/pipeline/tasks.eg, emerge/kinds/task.eg]
      does: >-
        RAID's run (run.eg, the .task graph) is the one runner. The automation engine's step kinds (workflow, macro, script, agent, cron, gate)
        are a .task's do; its reuse, ladder, constraints and run ledger hold for every task. The engine runs as the pipeline's own, not inside
        COS's process: COS starts, watches and restarts it. engine.js and pipeline.js are then rewritten in Emerge by the build, piece by piece.
      relationalfield_out: "COS requires nothing in raid/automation; a .task whose do is a workflow runs through run.eg"
      proof: "the engine's tests pass from the pipeline; a Fiverr workflow and a build pipeline both run as tasks; COS boots without the engine"
    RAID7_one_build:
      status: MAPPED
      depends_on: [RAID5_the_census_of_idearium]
      axioms: ["§8.6", "RAID_D2", "his 2026-12-09: \"like it was learning\""]
      files: [raid/pipeline/build, raid/pipeline/idearium/lib/emerge-rung.cjs, raid/pipeline/idearium/lib/gaps.eg, raid/pipeline/idearium/lib/hints.eg, raid/pipeline/idearium/lib/regress.eg, raid/pipeline/idearium/lib/autocorrect.eg, emerge/emerge/lang/core/coding.eg, raid/pipeline/coding.eg]
      does: >-
        raid/pipeline/build is the one coding loop. Idearium's copy of the rung is archived; its build button calls the pipeline's build directly.
        The core's autocomplete and its grammar (lang/core/coding.eg) become a step of the rung before the model; RAID's coding tasks are handed
        to it. What it learned (raid/data/build: 1,976 runs, the gap chains, ways, notes, the repair stream) keeps counting.
      relationalfield_out: "one rung in Nexus; RAID's coding task, Idearium's build and the engine's build step all reach it"
      proof: "a phase built through the rung with the autocomplete writing words before the model, its passed pieces in the same stream"
    RAID8_specs_and_maps_the_pipelines:
      status: MAPPED
      depends_on: [RAID5_the_census_of_idearium]
      axioms: ["RF the refactor tool", "RAID_D2", "§3.3 map before build"]
      files: [raid/pipeline/idearium/spec-engine, raid/pipeline/idearium/phases]
      does: >-
        The spec engine (phase ledger, phase graphs, spec compiler, templates) and the phase store become the pipeline's: where an end state
        and its conditions come from. Moved by the refactor tool; then rewritten in Emerge by the build, the phase ledger first.
      relationalfield_out: "every phase-ledger and phase-specs call works from the new place; the spec compiler's suites pass"
      proof: "this map's phases logged and graphed from the new place"
    RAID9_repositories_the_pipelines:
      status: MAPPED
      depends_on: [RAID5_the_census_of_idearium]
      axioms: ["RF the refactor tool", "RAID_D2", "IP_D2 ideas to repos"]
      files: [raid/pipeline/idearium/repo]
      does: >-
        Repositories (import, scan, snapshot and restore, roadmap, proof run, deviation, file state, watcher) become the pipeline's: the material
        a task works on and the proof that it held. Moved by the refactor tool; then rewritten in Emerge by the build.
      relationalfield_out: "a repository imports, snapshots and restores from the new place"
      proof: "the repo suites pass from the new place; a snapshot restored byte for byte"
    RAID10_one_set_of_screens:
      status: MAPPED
      depends_on: [RAID6_one_engine, RAID8_specs_and_maps_the_pipelines, RAID9_repositories_the_pipelines]
      axioms: ["§5.9", "RAID_D1", "DB32 the canvas (EmergentGraphics canvas.spec, its own project)"]
      files: [raid/pipeline/idearium/ui, cos/ui/automation, cos/ui/pipeline-editor, cos/ui/canvas, cos/ui/run-canvas-preview, cos/ui/run-console-preview, cos/ui/cockpit-raid-preview]
      does: >-
        Idearium's screens and COS's pipeline screens are one set, the pipeline's, served from RAID's own way in (RAID4 b). COS keeps only its
        supervisor screens. They are replaced, screen by screen, by the Emerge canvas (DB32), never rewritten in JavaScript.
      relationalfield_out: "cos/ui holds no pipeline, canvas or run screen; each opens from RAID"
      proof: "a pipeline opened, run and edited from RAID's screens; COS's cockpit shows only supervision"
      expanded_2026_12_10_routing_per_system: >-
        James, 2026-12-10: "then raid could have a ui for the routing per system, intents per system, methods, commands and frameworks per
        intent." Expanded: among RAID's screens, one of its routing: each system, its intents, and per intent the methods, commands and
        frameworks that answer it. The screen reads RAID's own route files and editing it edits them (as raid/pipeline/frameworks/run.framework
        is edited and the run follows); nothing hardcoded. Made in EmergentGraphics (his "all ui and applications are made in looking glass").
        RAID is the hub for contracts and routing, the intelligence system part of it (architecture-spec ADDENDUM 2026-12-10). Coder's
        reading, to confirm: where the route files live (one per system, each system's own, §5.16).
    RAID11_idearium_server_retired:
      status: MAPPED
      depends_on: [RAID6_one_engine, RAID7_one_build, RAID8_specs_and_maps_the_pipelines, RAID9_repositories_the_pipelines, RAID10_one_set_of_screens]
      axioms: ["§5.9 direct calls through each core", "DB27 one core, two ways in", "§0.3"]
      files: [raid/pipeline/idearium/api/index.js, raid/compartment.eg, raid/copilot/chat/server.js]
      does: >-
        Each of Idearium's routes is RAID's, answered by RAID's core through its drawbridge (the interaction contract), directly or on RAID's one
        port; every caller of 127.0.0.1:4800 is moved; then index.js is archived and :4800 is retired.
      relationalfield_out: "nothing in Nexus reaches 127.0.0.1:4800; every Idearium feature answers from RAID"
      proof: "the census's rows all closed; a Copilot request runs end to end with Idearium's server not running"
  # ── ADDENDUM 2026-12-09 (later) — the go-ahead for RAID6 and RAID10; the build learns quickly; the Emerge workshop (his) ──
  # James, 2026-12-09: "move the canvas from cos. same with the automation engine/" (the go-ahead for RAID6 and RAID10) · "like i want that
  # build pipeline for learning. it should learn quickly" (RAID7 expanded below) · "what if we also rebuild spec workshop as a agnostic emerge
  # workshop. like the ui builder. I want to build specs to make money. it needs to be build for emerge for planning." (RAID12) · Idearium
  # ideas 9c5f4428, 1aa9ca15, 7c351b86. Also found the same hour: COS's wake read the raw declaration's onDemand, not his setting, so Idearium
  # was never woken (fixed, dfb76b628).
  # RAID7, expanded (his "it should learn quickly"; the measure the coder's, to confirm): learning speed is read from its own baseline (§11.5):
  #   per build, the share of gaps answered first try, tries per passed piece, and the rounds until a repair becomes a rule. Today's baseline
  #   from raid/data/build: 27,768 gaps asked, 19,547 answered, 1,127 pieces passed, 4 of 1,976 runs landed; a repair becomes a rule only on
  #   his three-gap rule. What could make it quicker is the build's own, each measured against that baseline: what passed read into the
  #   autocomplete at once (lang/core/coding.eg learns each pass), the narrowing leaving the model only what can fit (narrow.eg), and a lesson
  #   carried to every build, not only the next try of the same gap.
    RAID12_the_emerge_workshop:
      status: MAPPED
      depends_on: [RAID8_specs_and_maps_the_pipelines, RAID10_one_set_of_screens]
      axioms: ["his: \"I want to build specs to make money\"", "RAID_D2 Emerge is where it builds from", "DB32 the canvas", "§3.3 map before build"]
      files: [raid/pipeline/idearium/lib/workshop.js, raid/pipeline/idearium/ui/workshop.html, raid/pipeline/idearium/ui/js/workshop.js, raid/pipeline/idearium/ui/ui-editor.html, raid/pipeline/idearium/ui/js/ui-editor.js, raid/pipeline/idearium/spec-engine]
      does: >-
        The spec workshop (SW1: a spec made by hand or with the agent) and the UI editor (UE1, GrapesJS) become one agnostic Emerge workshop, on
        the Emerge canvas: a spec is built from kinds, block by block, for planning any end state; the spec is Emerge (the spec compiler speaks
        Emerge's primitives, the order of 2026-12-04); what is planned there is what the pipeline builds. A spec finished there is a product he
        can sell: it carries its end state, conditions, tasks and proof.
      relationalfield_out: "a spec made in the workshop, from kinds, compiles as Emerge and plans a pipeline run"
      proof: "one spec built there end to end, the plan it makes run by the pipeline; the old workshop and UI editor archived"

  # ── ADDENDUM 2026-12-09 (0.60.811) — RAID4 (a) done: Idearium is the pipeline's module ─────────────────────────────────────────────
  # James, 2026-12-09: "i want this done." raid/idearium is raid/pipeline/idearium, moved by the refactor tool (plan raid4: 387 files edited,
  # 1 folder moved, proven by 7 tests, undoable). 36 lines it left for a person, done by hand (22 in code; the rest history, kept as written).
  # Found after, by running the 275 test files the move touched against the code before it: 7 passed before and failed after. Two causes,
  # both the tool's, both fixed in the tool (rewrite.eg; refactor/test/rewrite.test.eg 3/3): a folder written as quoted pieces
  # (path.join(ROOT, 'raid', 'idearium')) was only seen beside __dirname (86 files, including COS's build step, the boot list and the release
  # script); a path inside a pattern (raid\/idearium\/x) lost its escapes. After the fixes all 7 pass, or fail as they did before.
  # Open: (b) RAID entered through its own core, the pipeline calling Idearium directly (DB27); (c) Idearium's ideas in RAID's own data.

# ── ADDENDUM 2026-12-09 (0.60.826) — RAID4: one system, no call to Idearium (his) ──
# James, 2026-12-09: "if they are all one system, they wouldn't need to call idearium". Found: RAID's run kept ideas by HTTP to Idearium's
# server (:4800); with it down, his idea was lost. Built: raid/pipeline/idearium/ideas.eg (one .idea file each in Idearium's data folder, said
# once by ref), ideas-cli.eg; run.eg keeps the idea through it; Idearium's index.js foldIdeaFiles() reads unseen files through ideas-cli.eg on
# start and on list (the one JS change, at the edge, no JSON file, no second writer on its Cortex table). Proof: ideas.test.eg 3/3; his two
# ideas of the day kept; the fold's read checked by hand. Open: Idearium restarted to fold them (his click); the hub's import.eg and Copilot's
# other idea calls moved the same way; Idearium's table itself in Emerge.

# ── ADDENDUM 2026-12-09 — RAID4: COS's build is the pipeline's; COS only supervises (his) ──
# James, 2026-12-09: "can you merge it with the pipeline? cos is the superviser. move the canvas from it to the pipeline. the canvas is meant to
# replace the canvas with a emerge one built better for it" · before it, on the build that learned: "what happened to the build pipeline" ·
# "like it was learning" · "look at idearium" · "all of it".
# Found: the learning build (Idearium's Emerge rung, EMB1–EMB16, moved to cos/build on 2026-12-03, PC33) ran 1,976 builds to 2026-12-06:
# 27,768 gaps asked, 19,547 answered, 1,127 pieces passed Emerge's compiler, 1,468 answers repaired, 103 ways and 84 methods of his toolkit
# taken when stuck, 4 runs landed whole. From 2026-12-06 RAID's request run (run.eg) built without it, and 2026-12-09 added a third loop in
# Emerge's core (lang/core/coding.eg). Three loops; the one that learned was not called.
# Done (slice a): cos/build → raid/pipeline/build and its data cos/data/build → raid/data/build, by the refactor tool (plan build-into-pipeline:
# 20 files edited, 2 folders moved, proven by the build's 9 Emerge suites, undoable). The tool's stray check was wrong for a folder written in
# quoted pieces outside the moving folder (every such line was stray); fixed in plan.eg, refactor/test/stray.test.eg 4/4. By hand, said here
# (§1.2): the repository root one level deeper in build-phase.js, emerge-build.js, update-electron.js, rung.cjs (the tool does not see
# path.resolve(__dirname, '..', '..')); two tests (test-cos-rung 15/15; test-cos-pipeline 7 of 22 as before the move); build.domain's files.
# COS keeps its door (POST /api/cos/build/brick) until COS is restarted onto the new path, then it moves to RAID's core with the rest of the
# engine. The open question above ("whether COS's Automation tab and pipeline canvas move with the pipeline") is answered: they move to the
# pipeline, and are replaced by the Emerge canvas (EmergentGraphics canvas.spec, its own project).
# Open: (b) the canvas and the run previews (cos/ui/automation, pipeline-editor, canvas, run-*-preview, cockpit-raid-preview) to the pipeline;
# (c) RAID's coding tasks handed to this build, the core's autocomplete one step in it before the model (one loop, not three).
# Found after (0.60.830): the automation engine runs the build through two one-line doors in its scripts folder
# (data/orchestrator-automation/automation-scripts/build-phase.js, update-electron.js), which the refactor tool never walks (data/ is skipped,
# and never committed). Both pointed at cos/build; repointed by hand on disk. A gap in the tool, said: a move should list the data that
# requires code it moves.
  # ── ADDENDUM 2026-12-09 (evening) — RAID_D1 corrected; Architect; each part a pipeline; money now; ground it end to end (his) ──
  # James, 2026-12-09: "where is the idea hub? like way too much idearium features that should be other places. like the graphs. look at
  # idearium. tell me what is left" · "architect stays maybe? or becomes a module in the pipeline. like its a way to manage the architecture
  # each part of idearium is meant to be a pipeline for making ideas into projects either manually or with ui" · on RAID12: "like i need money.
  # asap. yes like i want each." · "i want to ground anything. nexus can offer, with you testing it end to end. we need this all to work end to
  # end. i need nexus building itself. in the automation engine. task after task. step by step. in the pipeline"
  # RAID_D1, corrected (§8.8 the newer wins over the coder's reading above): features that are another system's job go to it (the graphs to
  #   the Emerge canvas, Intelligence's tab to Intelligence, Versionium's to Versionium, the settings console to COS and the inference door);
  #   what stays is ideas to projects. Each part of what stays is a pipeline that turns an idea into a project, by hand or with the UI.
  # Architect: open, his "maybe": it stays as Idearium's, or it becomes a module of the pipeline that manages the architecture.
  # The idea hub had no way in (its tile hidden since 0.39.295); the ideas count opens it now (dd2332fc7).
  # Order now: ground what Nexus already offers, end to end, tested by the coder, starting with Nexus building itself in the automation engine
  #   (the build pipelines, task after task); RAID12 (specs to sell) next, as soon as the build path is proven.
  # ── ADDENDUM 2026-12-09 (night) — RAID7 slice a: RAID's run builds his phases and maps; Copilot end to end (his) ──
  # James, 2026-12-09: "keep going. get it building end to end. you need to have it use say." · "yes the pipeline and the end state first with
  # the quesions and judgement" · "like the pipeline needs to start from raid. like with the questions and stuff." · "like this is meant to
  # build my ideas. like it needs to be able to build from my specs, phases, problems in nexyus." · "like i want all of this integrated with
  # copilot. same with building uis. like i want emergent graphics in copilot." · "like copilot needs to build things end to end"
  # Built (8071b0c6c): raid/pipeline/build-step.eg; run.framework's kind step gives kind-code when his words name his phases or maps, and the
  #   build step plans and runs each in the engine (POST /api/cos/pipeline/plan, run), after RAID's questions and his OK, judged by Emerge's
  #   compiler and the phase's own test. Copilot's "build …" starts it (raid/copilot/chat/server.js, unchanged).
  # Found grounding it (fixed): the phase reader missed ids like PC33c2 (56e208788); the build's "figure out how" counted as a recovery, so an
  #   unbuilt phase was logged built (51f56478c; the false line corrected in the ledger, not removed).
  # Open, in order: slice b, problems (a problem becomes a phase first, phase.add); slice c, the core loop in the build: say and the
  #   autocomplete first, then the model held to the core's grammar (lang/core/coding.eg), before the engine's free answer (the 3b writes
  #   JavaScript today: "t.toLowerCase()", let for var, stopped and corrected mid-answer, run cc85ffd4); EmergentGraphics in Copilot (his).
  # ── ADDENDUM 2026-12-09 (later) — the graphs are data, kept by their owners; the canvas only draws them (his question) ──
  # James, 2026-12-09: "EmergentGraphics why the graphs go there?" · "remember the intelligent gates, mental models, gates as working memory"
  # Correction of the coder's line in RAID_D1 above ("the graphs to the Emerge canvas"): a graph is data and stays with its owner. Phase, spec
  #   and DAG graphs: the pipeline (RAID, "dag and contract hub"). The learning graphs (the autocomplete's links, WARP 2's field): Emerge. The
  #   repo graph: Idearium's repos (history: Versionium). EmergentGraphics' canvas draws them; it keeps none.
  # Gates as working memory (his, 2026-12-02: "everything from the agent tools langs in the gate and or mental model"; EMB8 the gate is the
  #   context): the core loop's step in the build (raid/pipeline/code-piece.eg) reads the gate's memory first (its tries, why each failed, its
  #   best) and writes its own tries back, so the gates compound ("intelligent gates that compound").

# ── ADDENDUM 2026-12-13 (mapped, not built) — RAID runs every project's tests and benchmarks, read from each project's core (his) ──
# James Brooks, 2026-12-13: "i would love raid to be able to run tests on all these. like benchmarks. and stuff. we were testing emg33" ·
# "like i want to make sure this is all organized, isolated, clear lines of seperation." Written before it is built.
#   RT1 the projects say their tests .. RAID reads only what a project's own core declares (Emergence's core already names its 12 tests and
#                                        its zips, 2026-12-13; Emerge's and EmergentGraphics' cores to declare theirs the same way). It never
#                                        reaches into a project's folders past what its core names: the line of separation is the core.
#   RT2 one run, every project ........ RAID builds each test with the Emerge release that project's core pins, runs it, and writes each
#                                        result as a crossing (its cause: the project, the commit, the compiler's hash) in its ledger.
#   RT3 benchmarks over time ........... a benchmark is a test with numbers (the codec benchmark of 2026-12-12; the audio kernels' speed; the
#                                        compiler's fixed point and build time); each number read against its own history with sigma and delta
#                                        (0.60.907), so a slower build or a bigger file is said, not missed.
#   RT4 the format's benchmark ......... the audio and video .eg format against every codec (Emergence docs/benchmarks/2026-12-12), rerun by
#                                        RAID from its scripts and recipes, kept in the repository it measures (today its files are only in his
#                                        downloads). Its name: EMG33 today; his name for it is open (his: "emc33 needs to be named something
#                                        different").
# Order: RT1 → RT2 → RT3 → RT4. Proof for each before it is called built: a run listed on his screen with every project, its pass and fail.

# ── ADDENDUM 2026-12-13 (mapped, not built) — Idearium the studio of the SDKs; Field; the rest to its owners (his) ──
# James Brooks, 2026-12-13, in order: "no the rebuild for idearium" · "or we rebuild whats in idearium in the pipeline. and model server" ·
# "im saying the agent features build as features added to inference for the agent features. like all the pipeline features added to the
# pipeline. idearium becoming the studio for emerge sdk and pillar sdk. emergent graphics is the the studio to build applications in emerge
# using the sdks. the interact through the sdks. i am thinking something like the spec workshop but called field." · "keep it agnostic. this
# will build anything" · "and a way to track it all and keep it up to date." · "with copilot able to assist with anything. also look genesis.
# like it all builds from the core using crf-cie-eg"
#   Refines RAID_D1 (the newer wins, §8.8): agent features to inference; pipeline features to the pipeline; what stays Idearium's is the
#   studio of the SDKs. RAID12 (the Emerge workshop) is Field, in EmergentGraphics, his name for it.
#   RAID5, the routes and files: raid/pipeline/idearium/spec/census.eg. 515 routes and 285 code files (77,684 lines), each one home, none
#     unplaced. Its other half (the automation engine's files; who calls each) is still to do. Two files mix every home and are split as their
#     parts move: api/index.js (counted under cos) and ui/js/app.js (counted under the studio).
#   The studio: raid/pipeline/idearium/spec/studio.spec.eg, a new system on genesis. Compiled: 13 relational fields, none missing; 12 of 12
#     genesis blocks, 37 of 37 laws stated. It takes the place of idearium-on-egx.spec.eg (kept, §0.3).
#   Field: EmergentGraphics spec/field.spec.eg. Compiled: 21 relational fields, none missing. It stands on new-project.spec.eg and canvas.spec.
#   An SDK is a project's core: what it offers, with its shapes (emerge.spec API1). The coder's reading, to confirm: three, Emerge's, Pillar's
#     and EmergentGraphics' (his question, "graphics emergent graphics sdk?").
#   ST1 an SDK read from its core ... Emerge's core first: what it offers, its ins and outs (API1). The studio and Field both wait on it.
#   ST2 a change checked ............ against every project that uses it (API2).         ST3 released and rippled, in his order (API3).
#   ST4 tracked ..................... every project, from its core; lib/projects.cjs replaced.   ST5 the screen, in EmergentGraphics.
#   ST6 Copilot ..................... through the same hooks; its proposals judged as a person's change is.
#   FD1 start on genesis · FD2 design and change · FD3 build, trace · FD4 run, debug · FD5 assist, show (after ST1).
#   Agnostic, true today: Emerge has two platform cores, windows and linux. Each other target is a new platform core, not a change to Field.

# ── ADDENDUM 2026-12-13 (the size, a prediction; nothing built) — how many lines the new one takes in Emerge and EmergentGraphics ──
# James Brooks, 2026-12-13: "field builds from kinds. kinds determine the type of file. so a eg file can be anything." · "you can calculate how
# much lines it would take in emerge and egx to code the new one. i want the ui floating above its core. a eg can be muliple things at once.
# change or adapt fluidly. like halfway through a video file could change shape into something else both backend and front end. egx is a
# layered ui builder."
#   Field's spec holds the three now (kinds; the UI above its core; a running file becoming another kind), recompiled: 24 relational fields.
#   Registered before any of it is built, to be judged against wc -l of what is. All lines, comments counted, as every count here.
#     Field, 4,750: a file becoming another kind, core and UI together 400 · UI floating above its core 350 · start 150 · design 600 · edit
#       (code and fields) 700 · build 150 · lineage 250 · run 300 · debug 400 · Copilot 250 · the screens (scenes) 1,200
#     Studio, 2,250: read a core 120 · check 180 · release 200 · ripple 200 · track 150 · core, drawbridge, ledger 200 · projects in, out and
#       git 900 · screen 300
#     Pipeline features 2,650 · agent features 350 (the JavaScript counted in census.eg at 0.293: the spec compiler, 7,725 lines of JS, is
#       2,267 in Emerge)
#     Code 10,000; tests 4,000 (0.4 of the code; the spec compiler has 0.49, the pipeline 0.30, EmergentGraphics 0.18). 14,000 in all;
#       expected between 11,000 and 20,000. Field and the studio alone: 9,800 with tests.
#   By the same ratio all 77,684 lines would be 22,800: the ceiling, since COS's and Emerge's shares mostly exist in Emerge already.
#   Weak points, said: the ratio is one sample; api/index.js and ui/js/app.js mix every home, so the pipeline's and the agent's shares are the
#   likeliest to be low; each part of Field is sized by the nearest real file, not measured.
#   It stands on what exists: EmergentGraphics 8,472 lines (the builder, layers, morph) and Emergence (panels, explode, why). Not counted: a
#   platform core for each new target, and a decoder for recorded video (none in Emerge).

# ── ADDENDUM 2026-12-13 (built: the first slice of Field's "adapt"; mapped: the editor layer) ──
# James Brooks, 2026-12-13: "use my framework. to estimate again then show me, log it and well use that test to see if it is accurate or not."
# · "also use my framework to build it"
#   Built in EmergentGraphics, all .eg: a running file becomes another kind, its core and its UI together. egx/core/become.eg judges each change
#   in Emerge's relational field (is there a core for it, a UI for it, is anything held lost), writes it with its cause in the file's own
#   ledger, and takes it back. The core runs with no UI. scenes/world.eg: his synthwave video, a step sequencer from 4 seconds.
#   The count against the estimate: docs/FRAMEWORK-THREADS.md T30. 1,019 lines against 862; three predictions held, one failed (the UI's size).
#   Not built: recorded video (no decoder in Emerge); a kind handed in while it runs (the cores are built into its player).
#
# James Brooks, 2026-12-13, seeing it: "this is egx right? the visual? like i want the top layer to be a editor for every layer before it with the ability to add a relation field in between layers so a end point can be added."
# · "if we can invent or reinvent it. i want to do that." · "like we will be build a operating system at somepoint. i also want to impliment gap detection." · "like the questions in copilots end state pipeline. the framework. i want to be able to edit it." ·
# "like i want all compartments in cos ui. i then want what is codegen?" (as sent; the sentence stops there)
#   Phases expanded, none new:
#   FD2 (design and change) is the editor as the top layer of any EmergentGraphics file: it reaches every layer under it. What exists: the
#     player's build mode selects, moves, resizes, adds and removes elements of the scene; it does not reach the layers (synthwave, particles)
#     or the cores. Relations between an element and a layer exist (EGX tests/relations.eg, 24 checks); a relation between two layers does not.
#   FD2, the relational field between two layers: what one gives the other, judged by crf.eg as become.eg's changes are. "So a end point can be
#     added": read as a place on that field where something from outside connects (a hook, a tool, an agent, another file), through the
#     drawbridge. To confirm.
#   FD4 (run, debug) holds gap detection: what is not connected, not given or not answered, shown on the layer it belongs to. What exists:
#     emerge/kinds/spec/gaps.eg finds a spec's gaps and weighs them by tension; the player writes a gap when a file's core is missing.
#   The end state's questions, edited by him: the framework and its questions are files; they have no screen to change them. The editor is it.
#   "All compartments in COS UI": read as every compartment shown and edited from COS's UI through the same editor layer. To confirm.

# ── ADDENDUM 2026-12-13 (0.60.912) — FD2: any edge programmable (his); the smallest pieces of it written by the 3b ──
# James Brooks, 2026-12-13: "each relational field can be programmed also for anything between frames, transitions, scenes, components, anything,
# between any edge. so like morphing, running a toast, running a branching system, expanding using what ifs and worlds to expirament."
#   Answers the reading left open above: what stands between two layers is the relational field itself, programmed. Built so far: the pieces
#   under it (raid/pipeline/pieces/between.eg: between_two, ease, far_along, fade_row, wipe_row, scene_at …), 10 of 12 by the 3b. Not built:
#   the field on an edge that runs them; a toast; a branch from a screen. becoming another kind (become.eg) is the first such edge, by hand.
#   Replacing ffmpeg: his own format Ripple (Emerge media/ripple.eg) is the lossless sound; sound.eg the everyday sound jobs, 13 of 14;
#   pictures and video still to break down. A recorded film needs a decoder for the format it is in, once, at the edge.

# ── ADDENDUM 2026-12-13 (0.60.913) — a step of RAID's run names the framework it reasons with ──
# raid/pipeline/frameworks/run.framework: the decompose step carries "framework"; run.eg method_of reads it, a request's own wins. UD24's
# breakdown.framework is the second one it can name (docs/2026-11-25-break-anything-down-phasemap.spec, the same day).
