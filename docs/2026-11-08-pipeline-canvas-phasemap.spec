# docs/2026-11-08-pipeline-canvas-phasemap.spec — pipelines as a node canvas: boxes, wires, gates; procedures and frameworks as steps; a step that
# is a build request. Spec: cos/spec/pipeline-canvas.spec. The ask and the direction are James's; the inventory, the cut and the order are the coder's,
# by his axioms (§3.3 map before build, §8.6 reuse before build). Only what nothing covers is written here; the rest EXPANDS the phases that own it
# (his 2026-11-03 rule, SL_D11), listed under `expands:`.

origin: >-
  James, 2026-11-08: "spec whats needed. phase steps towards the endstate. like we need editable proceedures/frameworks to use as a step by step
  proceedure. like a macro but i want those to be able to be a step, recursive automation pipelines." · "like i want a beautiful visual, steps as
  boxes, with wires as the flow into the hooks of gates as compartments. boxes can  be gates, systems, agents, macros, pipelines, tools, like a node
  based canvas for pipelines, which are compartments from cos or the ability to have them built from the pipeline like a step can also be a build
  request, like a gap, or error or bottleneck, holy shit that is huge. build pipeline, automation pipeline, debug pipeline, coding pipeline, agnostic
  pipelines, using dag, contracts, gaps, stepwise, automations, compartments. etc." Said after OC8a (0.60.447, COS the hub) and his context the
  same day: "i want idearium to be used to build capability towards an endstate if nexus cant do it, build it. like synthesizing into a compartment."

end_state: >-
  Any pipeline in Nexus (build, automation, debug, coding, or any other) is drawn and run on one canvas. Each step is a box: a gate, a system, an
  agent, a macro, a pipeline, a procedure (or framework), a tool, or a build request. Wires carry the flow into a box's hooks. A box that is a
  pipeline or a procedure opens into its own canvas, which makes the pipelines recursive. A step Nexus cannot do becomes a build request: a gap, an
  error or a bottleneck turned into a box that gets the capability built (his "synthesizing into a compartment") and then lets the run go on. Each
  pipeline is a DAG, each box has a contract, and each run lives in a COS compartment.

found_while_mapping:
  # read in source 2026-11-08; none of it was run for this map
  - "Recursive pipelines already run: lib/automation/steps.js has the step 'pipeline' (⛓ Run a pipeline). engine.js refuses a loop in the chain and stops at MAX_DEPTH 5 (lines 1232–1249). Workflows nest the same way. What is missing is a chain that spans kinds (pipeline → procedure → pipeline)."
  - "Procedures exist (PD1, 0.60.354): lib/repo-procedures.js, the library idearium/procedures/, served at GET /api/procedures and POST /api/procedures/:id/run. A procedure is not yet a step in a pipeline."
  - "The canvas is decided (OC_D2, his, 2026-11-01): the ERAVOS canvas (cos/archetype/eravos-canvas), each step a tool, each dependency a wire, run through COS. Its tools are EO0–EO5 (docs/2026-11-01-eravos-orchestration-tools-phasemap.spec), all OPEN."
  - "Gates: the gate after every step (PA4, MB1, BUILT); one gate shape for macros and pipelines is MB3, OPEN."
  - "The step catalogue is the engine's: browser, extract, wait_until, script, autofill, pipeline, macro, workflow, agent, command, … (lib/automation/steps.js). The canvas's box kinds are a superset: a system and a build request are not engine steps."
  - "A build request has a home already: GM5's 'build' row (lib/context-sources.js) returns what no source covers as what a build would be asked. RAID's contract queue (RD0) holds contracts. The hub slot 'experiments' (OC8a) waits on RQ15, a compartment made from a contract, the test and the DAG. Nothing turns a failed step into a build request yet."

decisions:
  # PC_D1–PC_D3 are his to reconcile (CLAUDE.md, 2026-11-03: "Ambiguity must be reconciled by me"). Side by side; the coder's recommendation is named as the coder's.
  PC_D1_gates_as_compartments:
    status: >-
      DECIDED 2026-11-08 by James, superseding both readings below (kept, §0.3): "Gates need to be programmable. Maybe compartment types like that
      cos has. Cos and agents can make more types by using schemas or building them from the chunking tool, work surface, etc." A gate is an instance
      of a gate TYPE, as a compartment is an instance of an archetype (cos/archetype: built-ins plus custom, checked by its schema). PC5 builds it.
    his_words: "with wires as the flow into the hooks of gates as compartments"
    readings:
      a: "Each gate is the door of a compartment. Wires go into a box through its gate, and the hooks are the gate's inputs and outputs. This fits his words on the registry: 'The drawbridge is the the component registry, which is also the event bus, and interaction contract and bridge into the compartment.'"
      b: "Each gate box runs as a COS compartment of its own, sandboxed. Its check runs in there, and its hooks are that compartment's ports."
    coders_recommendation: "(a). It is the drawbridge he already named, and it adds no process per gate. (b) is possible later for a gate that runs code (a script check)."
  PC_D2_frameworks_as_procedures:
    status: "DECIDED 2026-11-08 by James — \"yes .framework\": reading (a), his .framework files run as procedures, each section a checked step"
    his_words: "editable proceedures/frameworks to use as a step by step proceedure"
    readings:
      a: "A .framework file of his (docs/innovation-toolkit.framework) can be run as a procedure. Its sections become steps, each with a check of what that section must produce. So 'use my framework' becomes a step a pipeline can hold."
      b: "'Framework' is another word for procedure, and nothing beyond .procedure is needed."
    coders_recommendation: "(a). It turns thread T10's by-hand framework pass into a step that can be run and checked again."
  PC_D3_when_a_step_becomes_a_build_request:
    status: "DECIDED 2026-11-08 by James — \"Using the gates to determine gaps after each step.\" The gate after every box finds the gap (reading b);
      the offer is held for his take by his axioms (OC-002, USER_AUTONOMY), and a build box can always be placed by hand (a)."
    his_words: "a step can also be a build request, like a gap, or error or bottleneck"
    readings:
      a: "Only when he (or an agent) places a build box."
      b: "Also by itself: a step that fails, a gap the context search could not fill, or a box over its time budget offers a build box in its place. The offer is held as a COS proposal until he takes it."
    coders_recommendation: "(b), offered and never applied by itself (OC-002, USER_AUTONOMY), with (a) always available."

  PC_D5_emerge_writes_the_code:
    status: "DECIDED 2026-11-08 by James"
    his_words: "Eravos for the visual canvas, emerge for the code generation, idearium has a pipeline, all programmable and manageable. Agnostic. Eravos is perfect for this."
    chosen: >-
      The canvas is ERAVOS (his again; OC_D2). The code a build request needs is generated by Emerge, reached by its own route (§5.15), so PC3 is the
      first consumer of Emerge's code generation and the focus (Emerge first) and this map meet there. Pipelines are agnostic: the box shape names no
      domain; build, automation, debug and coding are templates (OC9).
  PC_D6_idearium_has_a_pipeline:
    answered_2026_11_08_b: >-
      James, 2026-11-08, asked between "Idearium's build pipeline (idea, spec, phases, build)" and "Idearium's .pipeline nodes (PN2)": "First one.
      Like pipelines. Which can use the .frameworks for procedures. Look for the phases for this". Reading (a) is now his: Idearium's own build
      pipeline is the first real pipeline drawn and run on the canvas, and its steps can be procedures, a .framework among them (PC_D2, PC2). The
      phases that carry it, found by reading (the ledger's covers found none by intent): PC2 (procedures and .frameworks as steps, slice b below),
      OC9_templates (the build pipeline as the first template, expanded there), PC4 and EO5 (it shows on the canvas in COS's Automation tab).
    status: >-
      ANSWERED 2026-11-08 by James: "idearium is for project management." The coder's reading, to confirm: Idearium holds the project, its end state
      and its phases (what is managed); a pipeline is a project's artifact, kept with the project in Idearium, and COS runs it (closest to b). His
      self-building loop as the first pipeline on the canvas (a) is not ruled out by it; not assumed either.
    his_words: "idearium has a pipeline"
    readings:
      a: "Idearium's own pipeline (spec → phases → each phase specced → build, the self-building loop) is one of the pipelines drawn and run on the canvas, its first real one."
      b: "Idearium is where pipeline definitions live and are managed (the library), and COS runs them."
      c: "both."
    coders_recommendation: "(c): his self-building loop as the first pipeline on the canvas, and Idearium holding the library as it holds the procedures (PD_D0 placement)."
  PC_D7_portable_pipelines:
    status: "DECIDED 2026-11-08 by his axioms; to confirm"
    chosen: >-
      A .pipeline is a portable artifact: a node file in the shared envelope, its boxes and wires checked against the Box schema, runnable by any runtime
      that honours it. COS is one runtime, and Emerge's port is another (PC_D4). Asked of him by an assistant he quoted; answered here by his NC0 rule
      ("the components in the component registry can be any language") and §5.15 (swappable).
    by_the_axioms: "NC0 (neutral core, a schema for everything reusable), §5.15, §10.3"
  PC_D8_options_not_neat_boxes:
    status: "DECIDED 2026-11-08 by James"
    his_words: >-
      "Like run tests, notify failure, run diagnostics or log failures or faults, retry logic gate to prevent from continueing or have options. Like
      options are better than neat boxes. Programmable. Hard corded has to earn its place and a node or api call is better than static." · "nexus is
      meant to be agnostic and non linear."
    context: >-
      Said after PC_D1's two readings (a gate as a compartment's door, or a gate in its own sandbox). Found when mapping: today a gate's outcome is one
      of three hard-coded words (lib/automation/steps.js AFTER_CLOSED = stop | skip | retry, PA4).
    chosen: >-
      A gate's check and everything it does on each outcome are programmable: each is a node or a route call, not code in the engine. Outcomes are
      open, closed and gap (PC_D3). Each outcome holds a list of actions (run tests, notify, run diagnostics, log a fault, retry with a policy, hold the
      run, branch to another box), and a gate can offer the person a set of options to choose from instead of one fixed path (his "options are
      better than neat boxes"). stop, skip and retry stay as the first shipped actions, now data (§0.3). The flow is non-linear: an action can wire to
      any box, not only the next.
    by_the_axioms: "his 'hardcoded has to earn its place' (idearium/spec-engine/templates/architecture-spec.template.yaml); §5.15 (an action is a route call); NC0 (a schema for everything reusable); USER_AUTONOMY (options are his to pick)"
  PC_D9_meta_autonomous_agnostic_nonlinear:
    status: "DECIDED 2026-11-08 by James"
    his_words: >-
      "yes then the intelligence system can find anomolies, bottlenecks, gaps, etc. meta, autonmous, agsnotic, and nonlinear, is the goal, using
      emerge as the language. build anything it doesn't have, iterate until it reaches the end state. cos for tests, emerge should build stable code,
      agents. like this is huge." · "gate types, can also use the snapshot engine, versionium and cos. its all connected. agents and copilot and all
      the agent tools." · "also show me the preview for the ui before building it but bottom up, first."
    chosen: >-
      The roles: Intelligence watches every run and finds anomalies, bottlenecks and gaps (PC6); Emerge is the language and writes the code a build
      needs (PC_D5); COS runs the tests and holds the compartments; Idearium manages the project and its end state (PC_D6); agents, copilot and every
      agent tool are boxes and gate actions. The loop iterates until the end-state contract passes (PC7). Gate types can act through the snapshot
      engine, Versionium and COS (PC5). The order is bottom up (PC1 first); the canvas UI is shown to him as a preview before it is built (PC4's
      prerequisite) — the coder's reading of "show me the preview for the ui before building it but bottom up, first", to confirm.
  PC_D10_the_canvas_is_the_surface_tools_are_made:
    status: "DECIDED 2026-11-08 by James"
    his_words: >-
      "It's all connecting. No, okay. Well, don't. I don't need a copy. It's going to be the same. I don't need a copy. Right, the canvas is what the visual surface is, and then the tools are what to make for it. So that way, if it needs a tool, it can be made. If it's missing something, it can be built."
    context: >-
      Asked which ERAVOS PC4 builds on, after HorrisEllis/Eravos-Canvas was cloned (3.48.3: dataflow, agents and coding domains): (a) the repo,
      (b) Nexus's copy (cos/archetype/eravos-canvas), (c) the repo as the source.
    chosen: >-
      One canvas, ERAVOS, in its own repository; no copy in Nexus (ERV_D1, ERV_D2). The canvas is the visual surface; every box kind is an ERAVOS
      tool, made for it (an orchestration domain beside dataflow, agents and coding). A tool the canvas lacks is not worked around: it is a build
      request (PC3) whose output is an ERAVOS tool from ERAVOS's own tool template, tested, then registered in ERAVOS's registry (ERV2).
  PC_D12_cos_is_the_meta_system:
    status: "DECIDED 2026-11-10 (his)"
    james: '"cos is going to be the entire meta system for nexus."'
    context: "Said with: COS replaces polling with each system's heartbeat (PR6), the pipeline builds Nexus, and every step measured. COS as the orchestrator of compartments was specced the same day (cos/spec/pipeline-canvas.spec)."
    chosen: "COS is Nexus's meta system: it runs, watches, measures and rebuilds the systems; the pipeline is its piping"
  PC_D13_the_pipeline_works_first_then_cos_optimised:
    status: "DECIDED 2026-11-10 (his)"
    james: '"okay but the pipeline in the automation engine in cos needs to be able to execute, or manage the pipeline. thats what its for. seeing, changing, managing, diagnosing, exporting, testing, agnostic. the pipeline is going to be huge. like we can use it to record each step in raids decision, dynamically building each step, as it goes. it all needs to be visable. creating copilot tools, frameworks, macros, agnostic in every way. all of nexus programmable and visable and then completed contracts can become replayable pipeline nodes." · "so pipeline working needs to happen. then cos optimized"'
    context: >-
      Said after the coder laid out what Nexus needs to build itself on his machine (a Lenovo all-in-one: i3-1215U, 7.7 GB, memory at 91%, disk
      at 99%): on-demand systems, heap caps, the heartbeat with its deltas (PR6, PR4), load balancing (CP6f) and the PC7 loop. He put the
      pipeline first.
    chosen: >-
      First, the pipeline in COS's automation engine works and is operable: execute, see, change, manage, diagnose, export and test, for any
      kind of step (copilot tools, frameworks, macros). RAID's decisions are recorded as steps as they are made, everything is visible, and a
      completed contract becomes a replayable pipeline node (PC7). Then COS is optimised (PR6, PR4, CP6, on-demand and heap caps).
  PC_D14_a_desktop_driver_for_agents:
    status: "DECIDED 2026-11-11 (his)"
    james: '"would you be able to the Remote Desktop that you have. Can you replicate that as an option so you can utilize that in COS UI?" · "Do it. Are you able to build or add an option for remote" · asked who it is for: "I’m saying for you. Like look at clearglass. Nexus nerve, cleardriver injecting coordinates into the dom." · asked its default: "Na"'
    context: >-
      Asked: is the remote option for him from his phone, for Nexus's agents, or for the coder through COS. The coder said that Anthropic's own
      Remote Control already lets a cloud session see and drive his PC. He answered: for the coder, the way Clear Glass's driver (the nerve,
      ClearDriver) injects coordinates into a page.
    chosen: >-
      A desktop driver: the whole screen driven the way ClearDriver drives a page, through COS (screen, click at x,y, type, key, scroll),
      used by the coder through his Remote Control link (the coder runs COS's commands on his own PC, so nothing is exposed to the internet)
      and by Nexus's agents as a pipeline step.
    reading_to_confirm: >-
      "Na" to the default was read as no preference. The coder's default, by the axioms (REVERSIBILITY, USER_AUTONOMY, §1.2): off until he
      arms it from COS for a set time. Armed, it acts; a kill switch disarms it; every act is logged with who and why.
  PC_D0_reuse_first:
    status: "DECIDED 2026-11-08 by his axioms"
    chosen: >-
      The canvas is ERAVOS (OC_D2). Boxes are EO tools (EO1–EO3). The run is the engine's (lib/automation, moving into COS by AE6, AE_D3). Gates are
      the PA4/MB1 gate in one shape (MB3). Procedures are his .procedure (PD_D0_addendum). This map adds four things: one box shape over every kind
      (PC1), procedure and framework steps with one chain across kinds (PC2), the build-request step (PC3), and the box kinds on the canvas (PC4).
      The pipeline kinds he named (build, automation, debug, coding, agnostic) are templates over the one shape, which expands OC9; they are not
      separate engines.
    by_the_axioms: "§8.6 reuse before build; §10.3 one truth per type (one box shape, one gate shape); §5.15 each box reaches its owner by route; §3.3; his 2026-11-03 rule (phases expand)"
  PC_D4_language:
    status: >-
      SUPERSEDED 2026-11-08 by James (the text below kept, §0.3): "using emerge as the language" · "emerge should build stable code". PC1–PC7 are
      written in Emerge (.eg), each a component with hooks in Emerge's own registry (CIE-EG §5, as pillar/). What Emerge lacks is built into Emerge,
      not worked around (§17.13): found 2026-11-08, Emerge has read_file and parse_json but no YAML reader and no folder listing, and the .pipeline
      and .procedure nodes are YAML; so the box tests feed JSON, and a test harness in JS converts the tree's YAML for the round-trip, named as
      temporary until CIE14 (parse_yaml) and CIE13 (sys_file listing) land. Route serving and processes in .eg wait on CIE10 and CIE13; until then
      COS's manager (JS by its contract) calls the .eg components by eg build output, said on each phase.
    chosen: >-
      COS's manager code is JavaScript by its contract (cos/spec/cos-manager.spec language_stack), and the engine moves into COS as it is (AE_D4). So
      PC1–PC3 land as JavaScript in cos/automation/, and their .eg port follows the engine's (CIE13, CIE10, thread T10). The box shape is written as a
      schema first (cos/spec/pipeline-canvas.spec), so the port is a re-implementation against the same contract (§17.13 names the contract).
    by_the_axioms: "§17.13 (another language only where a contract names it), NC0 schema rule"

phases:
  PC1_one_box_shape:
    status: "BUILT 0.60.448 — in Emerge: cos/automation/box.eg, cli.eg, test/box.test.eg 8/8; test-pipeline-box 4/4 (fiverr-gig.pipeline and update-nexus.procedure round-trip unchanged). Built: the shape, both conversions, problems(). Left for PC2–PC5: refs checked against live owners (known is passed in; unchecked kinds are said)."
    expanded_2026_11_08: "his 'Using the gates to determine gaps after each step': the gate after every box answers open, closed or gap; each box carries budget, recovery and deterministic; a nested run gets its own context (only wired hooks cross)"
    layer: library
    depends_on: [PC_D0_reuse_first, PC_D4_language, PL1_pipeline_core, PD1_procedure_nodes_and_commands, OC4_deploy_to_any_system]
    spec: cos/spec/pipeline-canvas.spec
    blocks: [MOD-PC-BOX]
    files: [cos/automation/box.eg, cos/automation/cli.eg, cos/automation/test/box.test.eg, cos/spec/pipeline-canvas.spec, tests/modules/test-pipeline-box.test.js, tests/modules/run-all.js]
    requires: [node]
    prerequisites: ["the engine's step catalogue read from lib/automation/steps.js (STEP_TYPES), not copied"]
    does: >-
      One Box shape for every step on the canvas: { id, kind: gate|system|agent|macro|pipeline|procedure|tool|build, ref, hooks: { in[], out[] },
      contract: { requires, gives }, gate? }, and a Wire: { from: box.hook, to: box.hook }. toBox() and fromBox() convert both ways with an engine
      pipeline task (PL1), a procedure step (PD1), a deploy task (OC4a) and a COS compartment, so a pipeline drawn on the canvas is the same file the
      engine runs (PN2's .pipeline) and nothing is kept twice. validate() checks the DAG (no cycle, every wire's hooks exist, every box's ref names
      something that exists, said when it does not).
    proof: "every existing .pipeline and .procedure in the tree round-trips through toBox/fromBox unchanged; a cycle, a dangling hook and an unknown ref are each refused and named"

  PC2_procedures_and_frameworks_as_steps:
    status: "OPEN — slice a BUILT 0.60.45x (the engine's 'procedure' step, AE7, OA-08); slice b, the .framework as a procedure, open"
    expanded_2026_11_08_c: >-
      James, 2026-11-08: "First one. Like pipelines. Which can use the .frameworks for procedures." Slice b: a .framework runs as a procedure inside
      Idearium's build pipeline. Read first, found: docs/innovation-toolkit.framework is today a document (Parts 1 to 8 and Section 0 as prose); it
      declares no inputs, outputs or checks. By his own PC2 rule ("A .framework shouldn't just be a document describing what to do") it is refused
      as a step until it declares them, and the refusal names what is missing (§1.2). So slice b is: (1) the .framework's executable form, its
      sections each a step with takes, gives and the check of what that section must produce, written beside the prose and never replacing it
      (§0.3; the prose is his); (2) Idearium reads it as a procedure through its own route (POST /api/procedures/:id/run, kind framework); (3) the
      engine's 'procedure' step runs it unchanged. Which sections become steps, and what each must produce, are his to say (his method, his words):
      the coder drafts from the Parts' own headings and he corrects.
    expanded_2026_11_08_b: >-
      James, 2026-11-08: "I'd pay particular attention to PC2. A .framework shouldn't just be a document describing what to do. It should be an
      executable, composable procedure with defined inputs, outputs, contracts and execution behavior. That creates a common foundation for macros,
      pipelines, procedures and nested workflows." · "Like the macros is clearglass. They should be executable. Also all of this can be exported or
      imported using a node. Like clearglass." So PC2 is the common executable foundation: a .framework, a .procedure, a Clear Glass macro and a
      .pipeline each declare inputs, outputs, a contract and execution behaviour (retry, recovery, budget, deterministic: PC1's Box fields), each runs
      as a step of any other (nested, the shared chain and MAX_DEPTH), and each exports and imports as a node in the shared envelope
      (lib/node-export.js), as Clear Glass macros and pipelines already do (PN2, clear-glass/automation/nodes/). A .framework that only describes is
      refused as a step, said. Read first: docs/innovation-toolkit.framework (his), lib/node-schemas/schema.framework, Clear Glass's macro runner
      (lib/agent-tools/tools/clear-glass/macro.js) and node import (/automation/nodes/:id/import).
    layer: library
    depends_on: [PC1_one_box_shape, PC_D2_frameworks_as_procedures, PD4_the_procedure_library]
    spec: cos/spec/pipeline-canvas.spec
    blocks: [MOD-PC-PROCEDURE-STEP]
    files: [lib/automation/steps.js, lib/automation/engine.js, idearium/api/index.js, idearium/procedures/, tests/modules/test-pipeline-box.test.js]
    requires: [node, "Idearium answering /api/procedures (its route; never its folder)"]
    does: >-
      A procedure is a step: the engine's new step 'procedure' runs one through Idearium's POST /api/procedures/:id/run and returns its run as the
      step's output. A procedure's confirm step (his yes) holds the pipeline at that box until he answers. A procedure step can run a pipeline (the
      command row), so the chain is shared across kinds: engine.js's chain carries every pipeline, workflow and procedure it passes through, a loop
      is refused, and MAX_DEPTH (5) counts them all. If PC_D2 is (a): a .framework is read as a procedure, its sections as steps with checks.
    proof: "a pipeline with a procedure step runs it and waits on its confirm; pipeline → procedure → the same pipeline is refused as a loop, said; depth 6 across kinds is refused"

  PC3_the_build_request_step:
    expanded_2026_11_17_lifecycle: >-
      James, 2026-11-17, giving the request lifecycle whole ("input into nexus goes to raid … raid decides what to do with each request … WE need a huge document for all of this, a map keep it all logged and referencable."): "if it doesn't have the capability is can use idearium to build the capability."
      Owns L6 of raid/spec/2026-11-17-raid-request-lifecycle-phasemap.spec: a capability no registry offers (the component store checked first, RL_D3) becomes a build request to Idearium, a DAG node the contract waits on.
    status: OPEN
    layer: integration
    depends_on: [PC1_one_box_shape, PC_D3_when_a_step_becomes_a_build_request, PC_D5_emerge_writes_the_code, PC_D10_the_canvas_is_the_surface_tools_are_made, AE_D4_the_hub_structural, OC8_the_console]
    spec: cos/spec/pipeline-canvas.spec
    blocks: [MOD-PC-BUILD-STEP]
    files: [cos/pipeline/build-request.eg, cos/manager/server.js, cos/manager/contract.json, cos/manager/hub.js, idearium/cli/route-commands.js, tests/modules/test-pipeline-build-step.test.js, tests/modules/run-all.js]
    requires: [node, "Cortex answering RAID's contract routes (2a)"]
    does: >-
      His "a step can also be a build request, like a gap, or error or bottleneck". A build box carries a BuildRequest: { from: gap|error|bottleneck,
      what (the capability missing), evidence (the failed step's error, the gap's question, the time over budget), end (what done looks like: the test),
      dag (the box's place: what waits on it) }. Taking it (a COS proposal; his own taken at once, an agent's held) files it as a RAID contract by
      Cortex's route and opens a compartment for the build (the hub's "experiments" slot). The pipeline waits at the box. When the contract is
      fulfilled and its test passes, the box opens and the run goes on; when refused, the box fails with RAID's reason. If PC_D3 is (b): a failed
      step, an unfilled gap or a box over its budget offers a build box in its place, held for him. GET/POST /api/cos/builds, row `cos build`.
    proof: "a failing step offers a build box (held); taken, a RAID contract is filed on a stand-in Cortex; its fulfilment opens the box and the run finishes; a refusal fails the box with the reason"

  PC4_the_box_kinds_on_the_canvas:
    status: OPEN
    layer: ui
    depends_on: [PC1_one_box_shape, PC_D1_gates_as_compartments, PC5_programmable_gate_types, PC_D10_the_canvas_is_the_surface_tools_are_made, EO3_work_tools, EO5_opened_from_cos, MB3_one_shape_with_pipelines]
    spec: cos/spec/pipeline-canvas.spec
    blocks: [MOD-PC-CANVAS]
    prerequisites: ["a preview of the canvas shown to him and his go, before the UI is built (his 2026-11-08: 'show me the preview for the ui before building it')"]
    files: [Eravos-Canvas:tools/orchestration/work, Eravos-Canvas:tools/orchestration/flow, cos/ui/orchestration, tests/modules/test-pipeline-canvas.test.js]
    interface: [html]
    expanded_2026_11_14: >-
      James, 2026-11-14 (asked whether the pipeline builder comes first, since the pipeline could do the rest): "need the pipeline builder first? the pipeline could do all of this in theory" · then: "each step can be dynamically decomposed into smaller steps."
      The preview prerequisite is met: his "okay. thats more like it" to cos/ui/pipeline-editor/preview-11 (the quiet canvas, right tabs that
      slide out) and preview-9 (the Workshop on one gate). The canvas opens from COS's "Edit pipeline" (cos/spec/pipeline.spec addenda c–e).
      Built first, before RD9 slice c and the RAID compartment, so those are run by the pipeline rather than coded by hand. First slice: the
      canvas wired to real runs (run window, compartments and gates, Run / Pause / Retry from a step), a plain properties editor on double-click;
      the full Workshop later (MOD-PL-WORKSHOP).
    does: >-
      His "a beautiful visual, steps as boxes, with wires as the flow into the hooks of gates". Each kind is an ERAVOS tool with its own face (gate,
      system, agent, macro, pipeline, procedure, tool, build). Wires go from a box's out-hook into the next box's gate (PC_D1). A pipeline or procedure
      box opens into its own canvas and back (recursive). While a run goes, each box shows its state, a wire lights as the flow passes, and a closed
      gate says what it saw. Saved, it is the .pipeline file (PC1). It is never a picture of a run that did not happen: state comes from the engine's
      run.
    proof: "in Clear Glass (glass.js): a pipeline drawn with a gate, a procedure and a nested pipeline is saved, reopened the same, run, and each box shows its real state; the nested box opens its own canvas"
    # ── EXPANDED 2026-11-10 — James, 2026-11-10: "each step can be used as a progress status, with an indicator or bar."
    # Adds: a running pipeline shows each step's state, and a bar whose expected length is the step's baseline delta (PC6).

  PC5_programmable_gate_types:
    status: OPEN
    expanded_2026_11_08: "his 'gate types, can also use the snapshot engine, versionium and cos. its all connected. agents and copilot and all the agent tools.': shipped actions gain snapshot (Idearium's /api/snapshots, before a risky box) and rollback to it, record (Versionium, by lib/versionium-record.js's contract), cos-test (COS runs a test in a compartment), agent-tool (any agent tool through copilot's one door), and watch (PC6)"
    layer: library
    depends_on: [PC1_one_box_shape, PC_D1_gates_as_compartments, PC_D8_options_not_neat_boxes, MB3_one_shape_with_pipelines, PA4_a_gate_after_every_step]
    spec: cos/spec/pipeline-canvas.spec
    blocks: [MOD-PC-GATE-TYPES]
    files: [cos/gate/types.js, cos/gate/types/, cos/manager/server.js, cos/manager/contract.json, idearium/cli/route-commands.js, lib/automation/steps.js, lib/automation/engine.js, tests/modules/test-gate-types.test.js, tests/modules/run-all.js]
    requires: [node]
    prerequisites: ["the .gate extension defined in COS's own registry (EQ5: what it is, its schema, owner, writers, readers, kind) before the first type file is written"]
    does: >-
      Gate types, as COS has compartment types (cos/archetype). A GateType is a node file in COS's folder (cos/gate/types/<id>.gate): its check
      (a condition, a test run, a route call or a node), and for each outcome (open, closed, gap) a list of GateActions or a set of options for
      the person. A GateAction is a route call "<METHOD> <path>" on its owner (Diagnostic's diagnostics, the failure-mode index, a notify, a test
      runner), a node (a procedure, a pipeline) or one of the shipped actions (stop, skip, retry with a policy, hold, branch to a box). The starter
      types ship as files, not code: check, test, diagnose, fault-log, notify, retry, hold, options, gap. COS and agents make more: a new type is
      checked against the GateType schema and held as a COS proposal (an agent's waits for him); a type can be drafted from Idearium's tools (the
      chunker, the work surface) by their routes. The engine's gate after every step (PA4) reads its type instead of AFTER_CLOSED. GET/POST
      /api/cos/gate-types, row `cos gate-types`.
    proof: "a step whose gate type runs a stand-in test route closes, logs a fault through a route and offers his options; picking one branches the run; an agent's new type is held until taken; a type that fails the schema is refused, named; the three old onClosed words still run unchanged"

  PC6_intelligence_watches_the_runs:
    status: OPEN
    expanded_2026_11_08_measure: >-
      James, 2026-11-08: "deltas and sigmas to measure the gaps between have, and need. for the dag. can also potential use them to measure the time it takes pipeliness" Each box's run time gets a sigma against its own history (CFR, intelligence/cfr/sigma.js: 0 expected, 1 extreme; stored at write time, never recomputed), so a slow pipeline or box is a measured anomaly, not a feeling; the pipeline's whole time likewise. Time is his "potential" use: the coder reads it as wanted, to confirm.
    layer: integration
    depends_on: [PC1_one_box_shape, PC5_programmable_gate_types, PC_D9_meta_autonomous_agnostic_nonlinear]
    spec: cos/spec/pipeline-canvas.spec
    blocks: [MOD-PC-WATCH]
    files: [intelligence/pipeline-watch.eg, intelligence/routes.js, intelligence/registry-components.js, cos/gate/types/, tests/modules/test-pipeline-watch.test.js]
    requires: [node, "Intelligence answering its route", "COS's ledger and the engine's runs readable by COS's route"]
    does: >-
      His "the intelligence system can find anomolies, bottlenecks, gaps". Intelligence reads every pipeline run (by COS's route, never its files) and
      finds: anomalies (a box whose time, output size or failure rate leaves its own history: CFR's sigma, intelligence/cfr/sigma.js), bottlenecks (a
      box over its budget, or the box the most time waits on: RFR2's friction), and gaps (a gate that answered gap; a box whose ref names nothing).
      Each finding is a record with its evidence and offers a build box (PC3) in its place, held for him. A gate type "watch" (PC5) asks Intelligence
      at any box. Its own route: GET /api/intelligence/pipelines/findings.
    proof: "on stand-in runs: a box 5× slower than its history is an anomaly; the box most waited on is the bottleneck; a gap answer is a gap; each offers a build box, held"
    # ── EXPANDED 2026-11-10 — James, 2026-11-10: "the pipeline could handle this also, make it explicit, each event a step. each step measured by a delta, which
    # could be used for the timing in between each step agnostically, to establish a baseline. then we could add support for the supervisers load
    # balancer to establish base runtime behavior and sigmas to optimize. sigmas and deltas are domain agnostic." · "then be optimized overtime."
    # Adds: every event is a step; each step records its delta (the time since the previous); a baseline per step and its sigma, learned over runs;
    # the supervisor's load balancer (CP6f) reads the baseline as base runtime behaviour; a step past its sigma is a finding, and the run is
    # optimised over time from them.
  PC7_iterate_to_the_end_state:
    status: OPEN
    expanded_2026_12_02_map_before_run: >-
      James Brooks, 2026-12-02: "like each pipeline run needs to map each run. no reason to add more if their is a dag graph, like each node should serve a purpose and understand it" · "supposed to map before the pipeline even runs. that way it knows whats needed first, and each node that hsa branches needs to branch." · "lets get this building alread." Slice a, BUILT 0.60.674 (the coder's): cos/pipeline/runmap.eg maps a pipeline before it runs, worked back from the end state (endState.by names the end step, else the one step nothing waits on). Each step gets serves, path (its shortest way to the end), purpose (one line: what it makes possible, toward what), branch, joins and wave. The request door (cli.eg "request") refuses a pipeline with an end state whose steps include one that serves nothing, or a circle, before any file is written, said. runs.eg writes each step's purpose into its .step and the map into dag.dag. plan.eg: a phase's per-file build steps branch from its DAG step and run side by side (pipeline.js already runs ready steps together, up to settings.parallel); evidence joins them; opts.chain keeps the old order. pipeline.js keeps endState.by on save. Tests: cos/pipeline/test/runmap.test.eg 7/7, runs.test.eg 7/7. Not yet: the purpose handed to a step's model or agent when it runs (his reading B, not asked yet); the iteration loop itself (the rest of PC7).
    expanded_2026_11_08_measure: >-
      James, 2026-11-08: "deltas and sigmas to measure the gaps between have, and need. for the dag. can also potential use them to measure the time it takes pipeliness" The gap between have and need is a delta (RFR2, intelligence/rfr2/delta) over the DAG: for each box, what its contract needs against what exists and passed; the sum over the DAG is the distance to the end state. Each iteration must shrink it; a delta that does not shrink twice stops the loop, said (replaces "two iterations that change nothing" with the measured form).
    layer: integration
    depends_on: [PC3_the_build_request_step, PC6_intelligence_watches_the_runs, RQ15_cells_in_parallel, PC_D9_meta_autonomous_agnostic_nonlinear]
    spec: cos/spec/pipeline-canvas.spec
    blocks: [MOD-PC-LOOP]
    files: [cos/pipeline/loop.eg, cos/manager/server.js, cos/manager/contract.json, idearium/cli/route-commands.js, tests/modules/test-pipeline-loop.test.js]
    requires: [node, "Idearium answering the project's end state by route", "Emerge answering its build route"]
    does: >-
      His "build anything it doesn't have, iterate until it reaches the end state." A loop pipeline: read the project's end state from Idearium (its
      contract and its test), run the pipeline, let the gates and Intelligence name what is missing, build each missing piece (PC3, Emerge writing the
      code, COS running its tests in a compartment, a snapshot before and Versionium recording after), and run again. It stops when the end-state test
      passes, when a budget (iterations, time, tokens) is spent, or when two iterations in a row change nothing (said, with what is still missing).
      Every iteration is a record; nothing is claimed done without the end-state test's pass.
    proof: "a stand-in project whose end state needs two missing pieces: the loop finds both, builds each (stand-in Emerge), passes on iteration 3; a project it cannot reach stops on its budget, said, with what is missing"

  # ── 2026-12-02, his, on the node view (a screenshot of add_kind, EMB3_the_autocorrect, 2 tries, the seven Section 0 branches) ──
  PC44_pick_what_the_framework_proposes:
    status: OPEN
    depends_on: []
    files: [cos/ui/automation/index.html, cos/build/build-phase.js]
    james: '"need to be able to pick what my framework comes up with. also i need to be able to see the methods and tools used. also second step should be find and map missing files, context, dependancies, relationships, uncertainty and ambiguity. find all gaps then the next step. also branches for alternative timelines, ideas, fallbacks, solutions," (2026-12-02, on the node view of EMB3_the_autocorrect: "open loop · branches from section 0 (proposed, yours to take)")'
    does: >-
      The node view's open-loop branches (Section 0 of his framework, "proposed, yours to take") become choices: he picks one; the pick is a node
      (his words, the branch, the time) and the next try follows it. Until he picks, the run does not choose for him.
    proof: "on add_kind he picks branch 4 (is it a problem or an assumption); the next try runs that check first and its node names his pick"
  PC45_methods_and_tools_shown:
    status: OPEN
    depends_on: []
    files: [cos/ui/automation/index.html, cos/build/build-phase.js]
    james: '"need to be able to pick what my framework comes up with. also i need to be able to see the methods and tools used. also second step should be find and map missing files, context, dependancies, relationships, uncertainty and ambiguity. find all gaps then the next step. also branches for alternative timelines, ideas, fallbacks, solutions," (2026-12-02, on the node view of EMB3_the_autocorrect: "open loop · branches from section 0 (proposed, yours to take)")'
    does: >-
      Every try shows the method it used (the framework section, the agent tool, the system) beside what it wrote, so he sees how each answer was
      reached, not only that it failed.
    proof: "each try in the node view names its method and its tool; a try with none says so"
  PC46_find_and_map_the_gaps_second:
    status: OPEN
    expanded_2026_12_11_signal_to_noise_the_law_as_the_front_gate: >-
      James, 2026-12-11, after Copilot took "lets build something" and built something: "needs to reject the statement, or treat the end li\ke
      a gap." · "lets build something <gap>" · "we use gaps for empty spaces, amiguity, uncertainty, missing dependancy, file, context, etc." ·
      pointed at the intelligence system core ("gap hunter, gap field, liminal space, all of the intelligence system"), then named the frame:
      "signal to noise." Asked whether this step is a true gate (the build never runs on a noise request) or scores-and-builds-anyway, and whether
      to hardcode it: "yes. nothing hardcoded. workflow steps we can edit."
      So this second step — find and map the gaps before the next step — is Intelligence's own law made the front gate of every request. The law
      already exists and is unused on the request path: intelligence/topo-kernel/snr.js, "Signal/Noise Root. The law of the system. Nothing
      downstream ever sees noise." · below threshold dropped, above real. Today its eight gates (entropy, variance, consistency, fidelity,
      causality, pattern, implicit-memory, Bayesian trust) score only the numeric relational-field signals; the request/intent never passes
      through it. "lets build something" has no object: it fails the fidelity gate (a signal must declare its field) and the entropy gate (no
      information), so it is dropped — held as a gap, not passed to RAID to build. The drop's reason IS the gap: the REFERENCE / DEFINITIONAL
      gap that intelligence/liminal/index.js declares in its GAP_TYPE enum but no detector ever emits (the taxonomy's empty slot — the one piece
      genuinely to build; every other part is reuse). The gap is held in intelligence/liminal-space (hold → resolve/dissolve) and carried through
      intelligence/gap/predicate (predicate, truth floor, TTL, closure), and surfaced to him; the run holds at step 2 and does not proceed. He
      fills it, or picks a branch (PC44, PC47). This is his confirmed behavior: SNR is the gate on every request, noise held back before RAID
      sees it.
      Nothing hardcoded (§11.5; his dynamic law, §DYNAMIC-TENSION 2026-08-23 "no hardcoded. dynamic updating over time"): the threshold, the gate
      weights and the detector's rules live in the editable step node (the .pipeline box, PC1; edited/debugged/removed/managed as a step, PC48),
      never baked into the code. The gates are the workflow steps he can edit: each SNR gate is a step of the gap-finder, shown and editable on
      the canvas, method per gate agnostic (his 2026-11-20 "set the method or framework per gate or step"). Read as the relational field the law
      stands for, not a hardwired gate (architecture-spec ADDENDUM 2026-12-10, "we stop using gates. we use relational fields").
      The coder's readings, to confirm: (a) this step (PC46) is where signal-to-noise lives — his 2026-12-02 "find all gaps then the next step"
      and his 2026-12-11 "signal to noise" are the same step; (b) SNR (topo-kernel) is its engine, applied to the request through an
      intent→signal adapter so the existing gates score a request; (c) the new detector fills the REFERENCE / DEFINITIONAL slot, nothing else new.
    axioms: ["§5.17 systems announce themselves", "§5.18 the gate is the file (read as the relational field, 2026-12-10)",
             "§11.5 every measure against its own baseline; dynamic, not hardcoded", "§8.6 reuse before build", "§3.5 smallest unit first, its own file",
             "§17.13 Emerge only", "his 2026-12-02 all unknown is a gap"]
    depends_on: []
    files: [cos/build/build-phase.js, cos/build/backplan.eg,
            intelligence/topo-kernel/snr.js, intelligence/liminal/index.js, intelligence/liminal-space/index.js, intelligence/gap/predicate.js,
            raid/copilot/chat/server.js]
    james: '"need to be able to pick what my framework comes up with. also i need to be able to see the methods and tools used. also second step should be find and map missing files, context, dependancies, relationships, uncertainty and ambiguity. find all gaps then the next step. also branches for alternative timelines, ideas, fallbacks, solutions," (2026-12-02, on the node view of EMB3_the_autocorrect: "open loop · branches from section 0 (proposed, yours to take)")'
    does: >-
      The second step of every run: find and map what is missing (files, context, dependencies, relationships, uncertainty, ambiguity), every
      gap written as a node, before the next step starts. A gap the run cannot close goes to him as a question. Its engine is Intelligence's SNR
      law (topo-kernel), applied to the request itself: a request below the signal threshold is noise, held as a REFERENCE/DEFINITIONAL gap, and
      the run does not proceed (expanded 2026-12-11, "signal to noise").
    proof: "a run on a piece with a missing file and an unclear word stops at step 2 with both gaps mapped; filled, it goes on; 'lets build something' is dropped by SNR as a REFERENCE gap and nothing is built until he fills or branches it"
  PC47_branches_as_alternative_timelines:
    status: OPEN
    expanded_2026_12_09_an_immense_amount_branches_can_do: >-
      His words (2026-12-09, after PC40a and PC40 were built): "like we can branch for alternate timelines. different versions. measure
      deviations. find anomolies. benchmark. yes like mental simulations. counterfactuals. choices. miniworlds, projects that stem from another,
      potential avenue. immense amount branches can do" (logged in Idearium, 23999ce5). One branch (raid/pipeline/branch.eg, PC40a), many
      uses, each a kind of branch, none a new mechanism: an alternate timeline or version (a branch run beside the line, compared on the same
      end-state test, this phase); deviations and anomalies (each branch measured against the line it left: the change ledger's diff and
      sigma, DB28, CRF-CIE-EG's deviation and deltas); a benchmark (branches of one piece, each its own row against its own baseline, §11.5);
      a mental simulation, counterfactual or choice (the branch tried in its own compartment, Emerge's whatif, before it is taken: PC35's
      miniworlds); a project that stems from another (a branch that never returns, kept as its own line with its parent named). The coder's
      order, to confirm: act on Section 0's verdict first (the branch a run already opens), then two branches of one piece side by side with
      the deviation measured (this phase's proof), then the whatif compartment (PC35).
    depends_on: [PC44_pick_what_the_framework_proposes]
    files: [cos/ui/automation/index.html, cos/build/build-phase.js]
    james: '"need to be able to pick what my framework comes up with. also i need to be able to see the methods and tools used. also second step should be find and map missing files, context, dependancies, relationships, uncertainty and ambiguity. find all gaps then the next step. also branches for alternative timelines, ideas, fallbacks, solutions," (2026-12-02, on the node view of EMB3_the_autocorrect: "open loop · branches from section 0 (proposed, yours to take)")'
    does: >-
      Branches for alternative timelines, ideas, fallbacks and solutions: each a node on the canvas, run side by side or held, compared on the same
      end-state test; the one he keeps becomes the line, the others stay as branches (nothing deleted).
    proof: "two branches of one piece run; both kept; the canvas shows which passed the end-state test"

  PC48_the_page_step:
    status: "OPEN (mapped 2026-12-04, his \"Yes, map it\"; nothing built)"
    depends_on: [PC13_his_request_built_by_the_pipeline, PC8_operate_a_pipeline]
    james: >-
      '"like i type an idea, then click a button, next step in the pipeline, loads the page for me, i type what ever and click button, next step
      in the pipeline. thats what i mean by pipeline. that way it can be edited, debugged, removed or managed." · "like everything raid does could
      to that, like each choice, each step etc" · asked whether to map the page step as its own phase: "Yes, map it" (2026-12-04)'
    axioms: ["§5.18 the gate is the file", "§5.9 sovereignty: a system's page stays its own", "§3.5 smallest unit first, its own file",
             "§17.13 Emerge only", "§7.8 ledgers, not logs", "his 2026-11-14 persistence: a held run survives a restart"]
    files:
      - "cos/automation/page.eg (new): the step kind's whole logic, pure: what a page step declares, what it waits for, whether what came back is enough"
      - "cos/automation/tests/page.eg (new): its tests"
      - "cos/automation/bundle.eg (one line: the part named)"
      - "cos/automation/steps.js (config: one catalogue entry, so the canvas offers the step; no logic)"
      - "cos/automation/pipeline.js (the host: the step pauses the run through the pause()/unpause(vars) it already has, PC8 b, PC13 0.60.526)"
      - "cos/ui/automation/index.html (ui: the held step shows its page and the Continue button)"
      - "idearium/pipelines/his-request.pipeline (config: its gap answer becomes a page step, the first user)"
    requires: ["COS running with the code-moved rule (a new part loads in place)", "the owning system up, or woken by the step (deps.eg wake, 0.60.703)"]
    prerequisites: ["the nexus://<system> resolver (built)", "pause and continue with values (built, PC13 0.60.526)", "a run's state on disk (built, 2026-11-14)"]
    does: >-
      One new step kind, "page": the step names a page of the system that owns it (nexus://<system>/<page>, the resolver finds its address) and
      what it waits for (the fields he fills, each with its name; or only the click). When the run reaches it: the run holds, saying which step
      and which page (an event and a ledger line, §7.8); the canvas and the console show the held step with the page opened in COS's frame and
      a Continue button under it; he types on the system's own page and clicks Continue; what he filled goes into the run's vars (unpause with
      values, as his gap answers do today) and the run goes on to the next step. Nothing is added to the system's page: COS's frame carries the
      button, so every existing screen (Ideas, the workbench, Spec Builder, Phases, the Code tab) can be a step without changing it. The step's gate
      checks what came back (each declared field present; else it stays held and says which is missing). Because it is a step like any other,
      it is placed, reordered, removed, edited and debugged on the canvas, and every hold and continue is in the run's ledger.
    relationalfield_in: "PC13's pipeline runs today with its gap answered in a field"
    relationalfield_out: "a page step holds the run, shows the page, and continues on his click with his values; a restart while held keeps it held"
    proof: >-
      page.eg's tests (a step with fields; one without; values missing → still held, the missing named); a two-step pipeline run end to end in
      Clear Glass (never Playwright): step 1 a page step on Idearium's Ideas, he types, clicks Continue, step 2 reads his words from vars; the
      same run with COS restarted while held resumes held.
    readings_to_confirm:
      - "where the button lives: in COS's frame around the page (the coder's lean, nothing on the system's page changes), or on the page itself"
      - "'step by step macro': recorded steps (Clear Glass's macro recorder) turned into the pipeline's steps; a later phase, not this one"
    then: >-
      His pipeline from idea to build as pages (ADDENDUM 2026-12-04 PC13 expanded below): idea, brainstorm with Copilot, template, spec, phases,
      build; then RAID's choices as page steps where he wants to choose himself (L9 expanded, raid/spec/2026-11-17-raid-request-lifecycle-phasemap.spec).

expands:
  # the phases that own the rest of the ask, each expanded in its own map with his words (2026-11-08), not rewritten here
  - "EO3_work_tools (docs/2026-11-01-eravos-orchestration-tools-phasemap.spec): the procedure, tool, system and build boxes beside macro, pipeline, workflow and agent"
  - "OC10_pipelines_on_the_canvas (docs/2026-11-01-orchestration-console-phasemap.spec): the canvas is PC4's; boxes open recursively; runs shown on the boxes"
  - "OC9_templates (same map): build, automation, debug, coding and agnostic pipelines as templates over the one box shape"
  - "MB3_one_shape_with_pipelines (docs/2026-11-01-macro-blocks-phasemap.spec): the gate box is the one gate shape, and that shape is an instance of a gate type (PC5)"
  - "PD4_the_procedure_library (docs/2026-11-01-procedures-phasemap.spec): procedures editable on the canvas; frameworks as procedures if PC_D2 (a)"

order: >-
  His readings first (PC_D1, PC_D2, PC_D3). Then PC1, the shape every other piece stands on. Then PC2 and PC3 side by side (different files). EO0 →
  EO2 → EO3 and MB3 run beside them. PC4 comes last, because the canvas draws what PC1–PC3 and the EO tools already run. The coder's estimate,
  checked against the work and not promised (PC6 and PC7 added the same day, about one session each, after PC3 and PC5): PC1 one session, PC2 one, PC3 one to two, PC4 two to three with EO0–EO3 (EO is about 2 more). PC5 one to two, beside PC2 and PC3; PC4 draws the gate types PC5 makes.

handoff_2026_11_08: >-
  Session handed off at his 98% usage. State on claude/mg-17-startup-xpplxj (pushed, tree clean): 0.60.447 OC8a the hub (test-cos-hub 4/4);
  0.60.448 PC1 the box shape in Emerge (cos/automation/box.eg, eg test 8/8, test-pipeline-box 4/4). Decided today, his: PC_D1 gates are
  programmable types, PC_D2 .framework executable, PC_D3 gates find gaps, PC_D5 Emerge writes the code, PC_D8 options and nodes over static,
  PC_D9 meta/autonomous/agnostic/nonlinear with Emerge the language, PC_D10 one canvas (ERAVOS's repo), ERV_D1/ERV_D2. Open, his: PC_D6's
  reading ("idearium is for project management"), PC_D7 (portable .pipeline, by his axioms, to confirm). Next, bottom up, his order: PC2 (his
  emphasis above), PC3, PC5; then the canvas PREVIEW shown to him before any UI (PC4's prerequisite); building ERAVOS tools needs the repo attached
  with push (add_repo access push). Emerge gaps: no parse_yaml, no folder listing (CIE14); keywords as names (state). No PR opened for
  0.60.447/0.60.448 yet: ask him. Pre-existing, not fixed: two maps fail YAML parse (automation-engine 2026-10-25 line 133, cie-eg-build line 44),
  test-registry-sovereign RS-01 (Loom maps grew on main), CL-07 needs Guardian.

# ── ADDENDUM 2026-11-08 (0.60.451) — PC2 slice a built: a procedure is a step ──
# James, 2026-11-08: "A .framework shouldn't just be a document describing what to do. It should be an executable, composable procedure with defined
# inputs, outputs, contracts and execution behavior." · "Continue to get the automation done."
# - The engine's new step 'procedure' (lib/automation/steps.js, engine.js) runs one of Idearium's procedures through the host's port: COS's door
#   calls POST /api/procedures/:id/run (cos/manager/automation-door.js, its route, never its folder). The procedure's run is the step's output.
# - A confirm step waits for his yes. The run stops there and says what waits ("waits for your yes at: …"); the step's checkbox passes it.
# - The chain is the pipelines' chain, shared across kinds: a procedure already in it is refused as a loop; every kind counts toward MAX_DEPTH 5.
#   An engine with no procedure port says so.
# - Proof: test-orchestrator-automation OA-08 (a stand-in Idearium: the run, the held confirm, the loop, depth 6, no port), 8/8. Engine suites
#   green: automation-engine 16, automation-v2 18, test-pipelines 6, gates 7, nodes 5, steps 5, cos-hub 5.
# - The step is JavaScript inside the engine, which stays JavaScript until Emerge has timers and processes (CIE13): said, not hidden.
# Slice b, still open:
#   - Idearium carries the chain on when its procedure runs a pipeline, so procedure → pipeline → the same procedure is refused across systems;
#   - a .framework read as a procedure (PC_D2);
#   - each kind exported and imported as a node (lib/node-export.js).

# ── ADDENDUM 2026-11-08 (0.60.452) — PC3 slice a built: RAID takes a build request by route ──
# James, 2026-11-08: "a step can also be a build request, like a gap, or error or bottleneck" · "Continue to get the automation done."
# Found mapping PC3: RAID's contract queue could be read (GET /api/raid/queue) but nothing outside Cortex could write to it; submitContract was
# internal. Laid side by side: COS keeps build requests itself until RAID moves (it bypasses RAID, §9.1), or Cortex serves a submit route now. The
# route was taken: RAID is the only write authority for requests (§9.1), and the route moves with RAID when RAID moves into COS.
#   POST /api/raid/contracts { contract: { content, testContract?, title? }, source, intention, dependsOn?, onFail? } → { queueId, status }
#   GET  /api/raid/contracts/:id → the contract's row (status, stage, ...), or 404
# Proven on a real Cortex in the sandbox (port by NEXUS_PORT): a build request filed and queued; read back; a contract without content refused with
# the reason; an unknown id 404. No new test file (his rule: no new JS unless it replaces JS); the check is recorded here and in the changelog.
# Slice b: COS's builds (a build box offered as a held proposal after a failed step, his PC_D3; taken, filed by this route), and the engine's
# build step, which waits until the contract passes, then opens.

# ── ADDENDUM 2026-11-08 (0.60.454) — PC1 reachable: route, commands (agents and copilot), the COS page ──
# James, 2026-11-08: "cli commands, agent tools, copilot commands, inject nodes to agents. keep going. i want this built and added to cos ui."
# - Backend: cos/manager/boxes.js (JavaScript by COS's manager contract; no logic of the shape) runs Emerge's cos/automation/cli.eg boxes on a
#   pipeline read from COS's engine (its automation door) or a procedure read from Idearium's GET /api/procedures/:id (by route).
# - Routes: GET /api/cos/boxes?pipeline=|?procedure= and GET /api/cos/procedures, in COS's contract (its registry).
# - Commands: cos boxes, cos pipelines, cos procedures in idearium/cli/route-commands.js. One table: agents and copilot reach them through
#   nexus.command (copilot's DEFAULT_CHAT_TOOLS carries nexus.command.tool); none is personOnly. No second tool list (§10.3).
# - UI: the cockpit's Pipelines page (cos/ui/pipelines/): pipelines and procedures listed; the chosen one drawn as boxes (kind colour, ref, id,
#   gated), curved wires from its DAG, a box's whole shape on click, faults named. Read-only; ERAVOS is the editing canvas (PC4, PC_D10).
# - Found and fixed: cos/ui/serve.js matched a contract route's method exactly, so AE6's "GET|POST|PATCH|DELETE /api/cos/automation/*" was
#   refused for every page; it now reads a | list (and test-cos-ui CU-02 reads the contract through serve.js's own allowlist()).
# - Open, his: "inject nodes to agents" read two ways (see the version's question).

# ── ADDENDUM 2026-11-08 (after 0.60.454) — the UI is ERAVOS's, made of tools ──
# James, 2026-11-08, shown the cockpit's Pipelines page (0.60.454): "okay the ui is for eravos. using the tools."
# So the pipeline UI is not a COS page: it is ERAVOS's canvas, and each box kind is an ERAVOS tool (PC_D10, PC4, EO0–EO5). The cockpit's
# Pipelines page (cos/ui/pipelines/) is superseded as the UI; it is kept (§0.3) until the ERAVOS tools draw the same pipelines, then archived and
# reported. What 0.60.454 built beneath it stays and is what the tools call: GET /api/cos/boxes, GET /api/cos/procedures, the cos boxes / cos
# pipelines / cos procedures rows, Emerge's box.eg. HorrisEllis/Eravos-Canvas is attached to the session with push (2026-11-08), so the tools are
# built in its repository by its own rules (its CLAUDE.md, axioms, specs/).

# ── ADDENDUM 2026-11-08 (0.60.455) — nothing hard-coded on the page ──
# James, 2026-11-08: "yes. I need this done today. nothing is hardcoded. or integrate the canvas into the cos ui for now. but dont change anything,
# unless the tool needs more from the ui." · "i like that though. except for listing the kinds under it. show me a new preview"
# The kinds list is gone; GET /api/cos/boxes carries kinds (Emerge's box.KINDS); colours are computed from a kind's place in that list. Preview sent.

# ── ADDENDUM 2026-11-08 (0.60.456) — PC4 slice a: the box on ERAVOS's own canvas, by .erv ──
# James, 2026-11-08: "no i meant the entire canvas. i want nothing about the canvas changed. i want the tools compatable with eravos independantly. eravos is the build surface for nexus. that way if something needs to be built, we can make a tool for eravos. not rebuild it." · "nothing is hardcoded"
# - ERAVOS gains a domain of tools, not a rebuilt canvas: eravos.orchestration.box (HorrisEllis/Eravos-Canvas, branch claude/orchestration-domain).
#   It knows no kind, system or address: kind, ref, state and the whole step are data it is given; a kind's colour is its place in the kinds it
#   was given.
# - Nexus writes a pipeline or procedure as an .erv (Emerge, cos/automation/box.eg to_erv: one Box layer per step, laid out by the DAG; wires as
#   dataflow wires; JSON, which is YAML). Route: GET /api/cos/boxes?as=erv; row `cos erv`.
# - Proof: eg test 9/9; test-pipeline-box 5/5 (PB-05 reads the .erv through COS); in ERAVOS, the real canvas opens Nexus's fiverr-gig.erv with
#   Erv.open: 3 boxes, 2 wires, no faults (docs/previews/orchestration.png there); Box tool contract 4/4, its tests 3/3; boundary 10/10.
# - Next slice: run state on the boxes (COS's run events), and the cockpit page retired once he has seen the canvas.

# ── ADDENDUM 2026-11-08 — other domains' tools as steps; the Workshop; the name (asked) ──
# James, 2026-11-08: "why not call them compartments or steps? we could also support tools from other domains in the pipeline like making music.
# merge the other brach. also look at the workshop"
# - Merged: HorrisEllis/Eravos-Canvas PR #138 (the Orchestration domain and its Box tool) into ERAVOS's main, merge 3f0ea33.
# - Other domains' tools in a pipeline (PC4 slice b, the coder's reading, to confirm): a step whose ref names an ERAVOS tool (any domain: a
#   music tool, an image tool, AI Step, Code Cell) is that tool itself on the canvas, wired to the steps around it by the ports it has (dataflow
#   where it has them; a step box beside it where it has none), so a pipeline can make music as one of its steps. The .erv carries the real tool
#   layer instead of a box.
# - The Workshop (ERAVOS specs/eravos.workshop.spec, agnostic, his: "Agnostic." 2026-11-06; W1 built 3.150): ONE object on a work surface edited
#   completely; layers (curve, value, events, raster, adjust, and since 2026-11-07 constraint and emergent); a zoom path up and down levels; a
#   domain plugs in by Workshop.addKind, the workshop unchanged. A step and a pipeline fit it as kinds: a gate is a constraint layer (admits or
#   refuses), a run's output is the emergent layer, the zoom path is step ↔ pipeline ↔ project (his recursion, PC2), the contract a value layer.
#   That is the edit surface for one step (PC4 slice c, to map with him), the canvas stays the surface for the whole pipeline.
# - The name: asked side by side (his): Step (the unit of a pipeline; the category is already "Steps") or Compartment (COS's isolated unit
#   where a step runs, or a build happens: RQ15, PC3). The coder's recommendation: the tool is "Step", and a step that runs isolated runs "in a
#   compartment". Renaming changes the tool id (eravos.orchestration.box → .step); the only .erv using it is the preview, regenerated.

# ── ADDENDUM 2026-11-08 — the canvas holds the tools; the Workshop edits one (PC4 slice c, built in ERAVOS) ──
# James, 2026-11-08: "like we can use it for nodes, each compartment. like eravos needs to stay agnostic. maybe it edits steps, like it does a
# note, or pattern." · "always show me the ui preview first so i can give feedback" · shown the preview, then: "okay the workshop it to edit. the
# canvas are for the tools."
# - Built in ERAVOS (PR #139, merge 518e8dd): the Workshop kind orchestration.step, added by the Box's window (Workshop.addKind), the Workshop
#   unchanged. Its layers come from the step: gate (constraint, one field per gate key), step (kind from the kinds given), settings (every leaf,
#   typed), contract, last value (emergent). Every edit, undo and redo reaches the tool live. P153 2/2; boundary 10/10.
# - His rule, kept for every UI from here: a preview first, his feedback, then build (ERAVOS HIS-WORDS-MAP N7).
# - Still his: the name (Step or Compartment).

# ── ADDENDUM 2026-11-08 (0.60.457) — the Box in AI Automation; the Workshop reshapes to the step; no kinds shown ──
# James, 2026-11-08: "also no need to show kinds in the ui. stop doing that. adding noise to the ui" · "also pricing?" · "Also isn’t ai automation a
# domain already." · "The ui is meant to dynamically change in relation to the kind. Show me the ui for the workshop" · "I liked the uploaded
# screenshot. 3d. Is it like that? So why not use that domain? Yes. Follow the spec."
# - ERAVOS PR #140 (merge d9c2798): the Box is eravos.agents.box in AI Automation (category Steps); the Orchestration domain removed; the step's
#   Workshop kind is agents.step and reshapes to the step (IN PLAY / NOT IN PLAY from its data, as ERAVOS's UI field); no kind shown anywhere.
# - Nexus: box.eg writes eravos.agents.box; each box carries the step's own label (his pipelines label every task, e.g. "Scope & Pricing: each
#   package"); COS's Pipelines page shows no kind word.
# - The 3D studio layout he liked is the Workshop spec's later phases (ERAVOS specs/eravos.workshop.spec); the flat W1 is what is built.
# - Still his: the name (Step or Compartment; he said "eravos already uses compartments … thats find actually").

# ── ADDENDUM 2026-11-09 (0.60.463) — gates stand between steps on the canvas ──
# James: "Gates are inbetween steps. So compartment, gate, compartment, gate." box.eg with_gates: a step's gate becomes its own box after it; the
# step's wires out leave from its gate. Idearium's build pipeline opens as 16 tools (8 steps, 8 gates) and 15 wires, no faults
# (cos/ui/automation/preview/idearium-on-canvas.png). eg test 9/9, test-pipeline-box 6/6 (PB-06).

# ── ADDENDUM 2026-11-09 (0.60.464) — "steps are compartments from cos", gates as compartments, wires that track the request (his) ────────────────
# James, 2026-11-08, after Idearium's pipeline opened on ERAVOS's canvas with gate boxes between the steps: "Okay. So steps are compartments from
# cos. That way is can use the cos ui. Also need to show the programmable gates in between as a compartment themselves. I want the wires to track
# the actual request running through the pipeline. Check the phases. It’s agnostic. This can map anything. Can use the gates to build one step at
# a time, discover gaps. Like look at idearium. Like the code tab. Like I want it all programmable, manageable, explicit, automatic when it comes
# to requests. Use it to build macros, frameworks, pipelines, stepwise procedures or repeatable systems. I like the settings."
# Checked against the phases (his "Check the phases"; phase-ledger covers): nothing new is written; each part expands the phase that owns it.
expanded_2026_11_09:
  PC_D1_gates_as_compartments: >-
    Widened by his "steps are compartments from cos. That way is can use the cos ui": a step is a COS compartment too, not only a gate, so each box
    has COS's page for a compartment (its state, its log, its config, its resources) rather than a page of its own. Reading TO CONFIRM (his, §5.9):
    (a) each step IS a compartment COS declares (a long-lived entry in the system registry, with the cockpit page), or (b) each step RUNS in a
    compartment COS makes for the run (RQ15's cell, gone when the run ends), shown with COS's cockpit while it lives. Not built until he says.
  PC5_programmable_gate_types: >-
    His "need to show the programmable gates in between as a compartment themselves" · "programmable, manageable, explicit, automatic when it comes
    to requests": a gate is drawn and managed as its own compartment (box.eg with_gates, built 0.60.463, puts one between steps on the canvas); its
    type is the programmable part (cos/gate/types/<id>.gate), editable from the gate's box. Unchanged order: PC5 is built before PC4.
  PC4_the_box_kinds_on_the_canvas: >-
    His "I want the wires to track the actual request running through the pipeline": a wire shows the request itself as it passes (what left the
    step, what the gate saw and decided, how long), from the engine's run (automation.pipeline.task, AE5 0.60.462) by COS's route, never a picture.
    Backend first: the run record carries each task's output summary and each gate's verdict, then the event, then the canvas.
  PC7_iterate_to_the_end_state: >-
    His "Can use the gates to build one step at a time, discover gaps. Like look at idearium. Like the code tab" · "Use it to build macros,
    frameworks, pipelines, stepwise procedures or repeatable systems": the loop runs one step, its gate names the gap, the gap becomes a build
    request (PC3), and the next step is built only when the gate opens — as Idearium builds a project phase by phase. Agnostic (PC_D9): the same
    loop over a macro, a .framework (PC2 slice b), a pipeline, a procedure (OC9 templates).

# ── ADDENDUM 2026-11-09 (0.60.466) — PC5 slice a built ───────────────────────────────────────────────────────────────────────────────────────
# James, 2026-11-09: "Gates can hold context, test, verify, gates would do a lot. But not the same everytime." · "Okay. So build this."
built_2026_11_09:
  PC5_programmable_gate_types:
    status: "slice a BUILT 0.60.466 — eg test cos/gate/test/gate.test.eg 7/7; test-gate-types 6/6. Open: PC5b (his option resumes a held run; branch; notify)"
    files_built: [cos/gate/gate.eg (new), cos/gate/cli.eg (new), cos/gate/test/gate.test.eg (new), cos/gate/types/check.gate (new), cos/gate/types/test.gate (new), cos/gate/types/verify.gate (new), cos/gate/types/context.gate (new), cos/gate/types/emerge.gate (new), cos/gate/types/options.gate (new), cos/manager/gates.js (new), cos/manager/server.js, cos/manager/automation-door.js, cos/manager/contract.json (config), lib/automation/engine.js, lib/automation/pipeline.js, idearium/cli/route-commands.js, tests/modules/test-gate-types.test.js (new), tests/modules/run-all.js]
    prerequisite_met: "the .gate extension defined (cos/spec/pipeline-canvas.spec ADDENDUM 2026-11-09), in COS's spec until EQ5's registry exists"
    decided_by_his_axioms: >-
      Where the deciding lives: Emerge (§17.13, his "using emerge as the language"); COS's door only calls and keeps (§5.15: each owner by its route).
      Clear Glass's engine keeps its own instance and refuses a typed gate, said, rather than reaching into COS (AE_D2, §5.9).

# ── ADDENDUM 2026-11-09 (0.60.466) — PC5 expanded: one module in Emerge; a request kept as files until met (his) ──────────────────────────────
# James, 2026-11-09: "The gates are temporary unless it didn't finish." · "No. Terrible folder structure. This needs to be a module." · "Needs to use
# actual physical files in the backend, the steps. Like the dag and contract, and the relevant nodes. Like each step needs to be persistent until the
# contract and conditions for the request from the dag have been met." · "follow claude.md i thought we chose to move on and use .eg, emerge for code?"
expanded_2026_11_09_module:
  PC5_programmable_gate_types:
    status: "slice a BUILT 0.60.466 as the module cos/pipeline/ — eg tests box 10/10, gate 7/7, runs 4/4; test-cos-pipeline 8/8; test-pipeline-box 6/6"
    files_now: [cos/pipeline/box.eg, cos/pipeline/gate.eg, cos/pipeline/runs.eg (new), cos/pipeline/cli.eg, cos/pipeline/index.js (the one door), cos/pipeline/registry.json (config), cos/pipeline/types/*.gatetype, cos/pipeline/test/box.test.eg, cos/pipeline/test/gate.test.eg, cos/pipeline/test/runs.test.eg (new), emerge/emerge/lang/runtime.js, emerge/emerge/lang/MAP.md, emerge/emerge/lang/native/check_env_text.eg, emerge/emerge/lang/native/bin/emerge, lib/automation/pipeline.js, cos/manager/server.js, cos/manager/contract.json (config), idearium/cli/route-commands.js, tests/modules/test-cos-pipeline.test.js (new), tests/modules/test-pipeline-box.test.js]
    superseded_files: "cos/automation/{box.eg,cli.eg,test}, cos/gate/*, cos/manager/boxes.js, cos/manager/gates.js and a JavaScript runs.js written the same day: moved into the module or rewritten in Emerge (§17.13, his reminder)"
    decided_by_his_axioms: >-
      The logic of a request's files is Emerge (§17.13); where Emerge lacked folders, Emerge was grown (CIE14), not worked around. The door keeps only
      what Emerge cannot do yet: start a process, open a socket (CIE13, CIE10). The engine stays shared (AE_D2): a request's files are COS's, tied to
      an engine run by the start event's meta.

# ── ADDENDUM 2026-11-09 (0.60.468) — PC5 and PC4 expanded: the wires carry nodes (his) ────────────────────────────────────────────────────────
# James, 2026-11-09: "i meant the data that runs through the pipeline like idearium pipeline does, emerge, .contracts with .dag, .chunk, .context or
# any of the nodes." · "look at the idearium pipeline, don't limit to just my request for the node types".
expanded_2026_11_09_nodes:
  PC5_programmable_gate_types: "the node check and node.gatetype: a step's data is a node of its type, checked against lib/node-schemas; an undefined type is a gap"
  PC4_the_box_kinds_on_the_canvas: "what the wires carry is now data: each wire of a request's dag.dag names its node types, each step names the node files it took and gave (nodes/<step>/out.<type>); the canvas draws these"
  files_2026_11_09: [cos/pipeline/runs.eg, cos/pipeline/gate.eg, cos/pipeline/cli.eg, cos/pipeline/index.js, cos/pipeline/types/node.gatetype (new), cos/pipeline/registry.json (config), cos/pipeline/test/gate.test.eg, cos/pipeline/test/runs.test.eg, lib/automation/pipeline.js, lib/node-schemas/schema.context (new), lib/node-schemas/schema.dag (new), lib/node-export.js, cos/manager/server.js, tests/modules/test-cos-pipeline.test.js]
  proof: "eg gate 8/8, runs 5/5; test-cos-pipeline 9/9 (CP-08: .context → .contract → .chunk through COS's real engine; a .chunk missing its fields closes its gate, named)"
  open: "the steps that make these nodes from Idearium's own tools (RQ7 context, RQ9 the chunked contract, RQ12 the phase DAG) as pipeline steps by route: the next slice, after his go"

# ── ADDENDUM 2026-11-09 (0.60.470) — PC2 slice b built: frameworks as steps; requests recursive (his) ─────────────────────────────────────────
# James, 2026-11-09: "you did the .frameworks right? .macros? .pipeline? like for steps? its meant to be recursive and meta."
# Checked first, said to him: .macro, .pipeline, .procedure and workflows were steps already; .framework was not (PC2 slice b open); a pipeline step
# started a child run, but the child's request did not know its parent and the parent step did not name its child.
built_2026_11_09_pc2b:
  PC2_procedures_and_frameworks_as_steps:
    status: "slice b BUILT 0.60.470 — eg framework 4/4; test-cos-pipeline 12/12 (CP-11)"
    built: >-
      Meta: a .framework that declares its steps (a ```json framework-steps block beside its prose, never replacing it) compiles to a .pipeline
      (cos/pipeline/framework.eg): each step a task with takes, gives, a node gate of its type, a condition, what it waits on, and — when it names no
      run — an agent step (agentKey, await) asked to do its section with what it takes. That pipeline runs as a step of any other. A framework that
      only describes is refused, named (409): "it only describes: it declares no steps". GET /api/cos/frameworks, POST /api/cos/frameworks/:file/
      pipeline; rows cos frameworks, cos framework-compile.
      Recursive: a step that runs a pipeline passes itself as the child's parent (the engine's __parent, meta.parent); the child request names its
      parent request and step, the step names its children, at any depth.
      His framework: docs/innovation-toolkit.framework gains a DRAFT executable block (the coder's, from Sections 2–10's own words; Section 0 is the
      gate before it, Section 1 the loop around it (PC7), Section 11 somatic and his); "agent": "claude" is the coder's draft too. It compiles to a
      9-step DAG ending in hostile verification. Which Sections are steps, what each gives and who does them: his to correct.
    files: [cos/pipeline/framework.eg (new), cos/pipeline/test/framework.test.eg (new), cos/pipeline/cli.eg, cos/pipeline/index.js, cos/pipeline/runs.eg, cos/pipeline/registry.json (config), cos/manager/server.js, cos/manager/contract.json (config), lib/automation/engine.js, lib/automation/pipeline.js, idearium/cli/route-commands.js, docs/innovation-toolkit.framework, tests/modules/test-cos-pipeline.test.js]

# ── ADDENDUM 2026-11-09 (0.60.471) — PC2 expanded: a framework as a step, recursive; schemas for executable processes (his) ───────────────────────
# James, 2026-11-09: "Frameworks as steps. Or a framework as a step. Recursive. Fully programmable. Executable processes. Schemas for them."
expanded_2026_11_09_recursive:
  PC2_procedures_and_frameworks_as_steps:
    built: "schema.process, schema.process_step; the engine's framework step (frameworkFn); compile_tree (children first, loops refused named); execution defaults; the default node gate only where an agent does the step"
    files: [lib/node-schemas/schema.process (new), lib/node-schemas/schema.process_step (new), lib/node-schemas/schema.framework, lib/node-export.js, lib/automation/steps.js, lib/automation/engine.js, cos/manager/automation-door.js, cos/manager/server.js, cos/pipeline/framework.eg, cos/pipeline/cli.eg, cos/pipeline/index.js, cos/pipeline/registry.json (config), cos/pipeline/test/framework.test.eg, tests/modules/test-cos-pipeline.test.js]
    proof: "eg framework 7/7; test-cos-pipeline 13/13 (CP-12: pipeline → outer → mid → inner, each request linked; a loop of frameworks refused when compiled and when run)"

# ── ADDENDUM 2026-11-09 (0.60.474) — one contract, RAID's; every thing Nexus does, one step and gate at a time (his) ───────────────────────────────
# James, 2026-11-09: "All of it. Not just this systems. Litterally from input to an end state. Frameworks for copilot step by step. Coding one
# chunking at a time, one primitive at a time. This is meant to completely reduce the amount of code drastically. Look at idearium" · then, read
# with two readings side by side ((a) one contract, RAID's executable .contract v2 by Cortex's route, the pipeline as orchestrator — the coder's
# recommendation; (b) one contract, COS's): "Yes. This makes nexus programmable. Every point of failure can be mapped. Bottle neck made explicit.
# Every. Thing nexus does, end state first, step by step, each gate checks, if it fails becomes a gap to fix to get the pipeline moving again.
# Basically copilot is meant to take an input. This is all written down. Nexus builds from what I ask. Litterally anything nexus does could be run
# in the pipeline. One step and gate at a time." Read as (a), said to him.
    # ── EXPANDED 2026-11-10 — James, 2026-11-10: "i also want my framework to be able to be read and used in pipeline."
    # Adds: his Innovation Toolkit (docs/innovation-toolkit.framework) readable as a framework step, its sections as procedures, the way PC2 runs
    # a .framework today. Which sections become steps is his to say (to confirm).
decisions_2026_11_09:
  PC_D11_one_contract_raids:
    status: "DECIDED 2026-11-09 by James (his yes; read as (a), the coder's recommendation, said)"
    chosen: "a request's contract is RAID's executable .contract v2 (cortex/core/raid/contract-gates.js), booked with Cortex by route; COS's pipeline orchestrates and keeps the request's files; the contract.contract written that morning is gone"
    axioms: ["§5.15 each system reached by its routes", "§9.1 / §5.2 RAID the one write authority for contracts", "§8.6 reuse before build: RAID's packet, split, budget, staleness already exist", "his 2026-11-09 'Cortex is the book keeper'"]
built_2026_11_09_raid:
  - "cortex/core/raid/contract-v2-door.js (new) and cortex/boot.js: POST /api/raid/contracts/v2, GET /:id, POST /:id/evidence (moves the contract as far as its evidence; a gate is checked only once its evidence is recorded), POST /:id/gates/:gate/check | split, GET /:id/gates/:gate/packet. Files in Cortex's own data folder (cortex/data/contracts/v2/, not committed: .gitignore)."
  - "cos/pipeline: each request's contract drafted in Emerge (runs.eg contract_of: one task gate per step, passing on step:<id>) and booked by the door; a step met is its evidence; met is RAID's answer, COS's own steps when Cortex is not reached (said: verdict.by), the booking's answer in run.run contract.booked / why."
  - "Proof: test-raid-contract-door 3/3; test-cos-pipeline 15/15 (CP-14: booked per request, evidence per step, RAID's verdict; Cortex down breaks nothing, said); eg runs 6/6; test-contract-gates 20/20 unchanged."
next_in_order:
  - "a step's agent is handed RAID's packet for its gate (the smallest context); a gate too big for its agent is split by RAID (split, budget): one chunk, one primitive at a time — reuse first (a verified primitive: crystal, Pillar)"
  - "the input-to-end-state framework for copilot: input → intent → context.find → the contract drafted → split → each gate's writer (the free web agents through Guardian) → eg check / eg test gates → evidence → RAID's status → the loop (PC7) until the end state holds; a failure becomes a gap (PC3)"

# ── ADDENDUM 2026-11-09 (0.60.475) — PC7 slice a: a request planned into its own .pipeline, end state first; the pipeline building Nexus (his) ──────
# James, 2026-11-09: "Like we need this pipeline able to build nexus." · "It's end state first reasoning. My framework at every level" · "Okay just
# needs to use the pipeline automation engine we built. Using a .pipeline. They build upon request, dynamically".
built_2026_11_09_plan:
  PC7_iterate_to_the_end_state:
    status: "slice a BUILT 0.60.475 — test-cos-pipeline 16/16 (CP-15). Open: the loop over build-next until nothing is ready; counting it (SL6); the live run on his machine"
    built: >-
      Idearium serves one Nexus phase whole (GET /api/phases/one?key=<map>::<id>: does, files, depends_on, proof, its block; row phases one).
      cos/pipeline/plan.eg (Emerge) plans the phase into its own .pipeline, end state first: its proof is the pipeline's endState, which is the
      RAID contract's outcome, booked before any step runs; then context (Idearium's context finder: a .context), his framework when asked (a
      framework step), the DAG, the build (one step per planned file with chunks: one chunk at a time), closed on evidence, the ledger — each an
      Idearium route with a gate. COS: POST /api/cos/pipeline/plan (plan, and run with run) and POST /api/cos/pipeline/build-next (the next phase
      Nexus can build, planned and run); rows cos plan, cos build-next (running is his; an agent proposes). The engine keeps a pipeline's endState.
    files: [cos/pipeline/plan.eg (new), cos/pipeline/cli.eg, cos/pipeline/index.js, cos/pipeline/runs.eg, cos/manager/server.js, cos/manager/contract.json (config), idearium/api/index.js, idearium/cli/route-commands.js, lib/automation/pipeline.js, tests/modules/test-cos-pipeline.test.js]

# ── ADDENDUM 2026-11-10 (0.60.478) — PC4 slice a: the way back — a pipeline drawn on the canvas becomes a .pipeline ──
# James, 2026-11-10: "Also needs to be able to create pipelines. That's what the canvas is for." · "I want to program it myself using the pipeline
# instead of needing you." The canvas could open a pipeline (box.eg to_erv) but nothing came back. Built: box.eg from_erv (Emerge): Step tools →
# tasks (one from a pipeline gives its task back; one drawn new is made from its kind and what it names: macro, pipeline, procedure, agent, system,
# build → a framework, tool → an engine step type or a step as JSON); a gate tool after a step is its gate (JSON, or text the output must contain);
# wires are dependencies; a tool that is not a step is left out, named; ERAVOS's re-saved labels ("Step") are no rename. COS: POST
# /api/cos/pipeline/from-erv, row cos pipeline-from-erv, the Automation tab's Import takes .erv; the node file is written first and imported (a
# name used again updates the same pipeline). Proof: eg box 14/14; test-cos-pipeline CP-17 (drawn → imported → in the engine, gated, wired;
# updated; 422 names what is missing; an agent's 403). Still PC4 (OPEN, preview first): the Step tool's face for choosing kind and what it names,
# saving straight to COS from ERAVOS, and each box's live state while it runs.

# ── ADDENDUM 2026-11-10 (0.60.479) — the stuck build pipeline; RAID writes the first step; heartbeats, not polling (his) ─────────────────────────
# James, 2026-11-10 (his screenshot): "it is stuck. The phase is mapped … GET http://127.0.0.1:4800/api/repos//phases/map → HTTP 404" · "need to get
# the pipeline building nexus. also where are the pipeline files? needs to be a way to create the pipelines. its meant to be a visual way to run it
# also. to see it running. i feel like raid should create the beginning step. raid can then use the agents to think for it? like above raid then
# raid the contract hub to route." · "cos ui needs to use the heartbeat system from each system for the resource managenent. not polling. that way
# polling doesn't need presence. cos can listen for them and add new ones. like in the genesis spec in idearim."
# Fixed (0.60.479): Idearium's build pipeline ran with no repo, so its addresses read "repos//phases". (1) Idearium reads "nexus" (or "self") as
# Nexus's own repo (its Nexus-self parent) in every /api/repos/:uuid route; the pipeline's repo is "nexus", and a planned phase defaults to it.
# (2) The engine refuses to start a pipeline while a value a step's address needs is empty, naming it (needs); the Automation tab's Run asks for
# it and runs. Proof: test-cos-pipeline CP-18.
# Direction recorded, not built: (a) RAID writes the beginning step — a request reaches RAID, RAID's agents think it into the contract and the
# first step (end state first), and RAID as the contract hub routes it (AE_D8); (b) COS listens for each system's heartbeat (genesis Domain 10:
# <system>.heartbeat, a pulse with a health snapshot) for resources and presence, and adds a system that starts beating — no polling. As built,
# COS's UI polls /api/cos/systems and /api/cos/usage every 5 s (cos/ui/shell/page.js, overview); lib/heartbeat.js polls /health; few systems
# emit a heartbeat. Both are phases to write (map first), then the pipeline can build them.
    # ── EXPANDED 2026-11-10 — James, 2026-11-10: "i've been trying to get the pipeline to build nexus now. like how idearium is meant to build in the pipeline,
    # should be added mostly. just map this." · "each contract when fullfilled could become a replayable macro to rebuild or reconstruct."
    # Adds: Idearium's build runs as pipeline steps end to end (0.60.475 planned each phase into its own .pipeline; this makes the building itself
    # the pipeline's, not Idearium's loop beside it); a contract met becomes a .macro of its steps, replayable to rebuild or reconstruct what it
    # built (the snapshots of "every step snapshotted, any run replayed", cos/spec/pipeline-canvas.spec).
  PC8_operate_a_pipeline:
    expanded_2026_12_03_no_answer_is_busy: >-
      His 2026-12-03 "How are jobs getting lost?" then "yes. get the pipeline working". Found: COS stopped the bridge as idle at 18:11:50 one second
      after the build sent it a job; its health did not answer in 3 s (it was busy) and no answer read as idle. cos/manager/supervisor.js
      _busyByHealth: no answer in time is busy, not idle (test-cos-supervisor 12/12). The build waits for the same job through a wake instead of
      asking twice; a job is lost only when the bridge is up and has no record of it.
    expanded_2026_11_17_stuck: >-
      James, 2026-11-17: "like ollama needs to use the contract as a map. like each step can  be broken down into smaller steps, like the bricks in
      idearium. each word, building from the last in emerge. like ollama needs to figure it out when it gets stuck, not just get stuck". After
      "when a step is ambiguous or uncertain, run my framework on it" was named as not wired. The stuck ladder, one gate strategy, in order;
      each rung is something Nexus already has, wired into the gate (decided by his words and §8.6):
        1. the contract is the map: the agent is handed its DAG node, its pass_when and what the steps before it gave, never the whole task;
        2. retry with the gate's own words (RQ3's repair: the check's message back to the agent; routing.retries_per_rung);
        3. decompose: a step that fails becomes smaller steps under it, as Idearium's bricks and chunker do (spec-compiler/chunk, chunk-dispatch);
           in Emerge, word by word, each word building on the last (CIE-EG), each checked as it lands;
        4. ambiguity or uncertainty: run his framework on the step (a .framework step, PC2; docs/innovation-toolkit.framework; IP11's one
           primitive for risk, ambiguity and uncertainty) and take its answer as the step's new context;
        5. diagnose: the diagnostic and the intelligence system read the failure (its report in the system's failures/, FMR2) and name the cause;
        6. escalate: the next rung of routing.escalation (a bigger model, then an agent), by RAID;
        7. ask him: only what Nexus could not find or build (RQ8), as a question in the run, the run held, never dropped.
      Every rung is a line in the run's ledger (PC8 slice c), so Nexus learns which rung unsticks which kind of step (the learned order, RAID).
      Not "stuck": a step ends passed, decomposed, answered, escalated or asked.
    expanded_2026_11_21_the_run_console: >-
      James, 2026-11-21: "ideariums work surface, where it shows the code being generated live. i would love a console for that or something in the
      pipeline. like a console for the pipeline, and the ui have all the side tabs idearium does, plus anything else additive?" Slice d, "seeing":
      a run console in COS's pipeline screen. Reuse found (the coder's census, 2026-11-21): the live text is already kept on each Ollama job while it
      runs (ollama/lib/dispatch.js job.partial, LS1 0.39.356; GET /api/jobs, GET /api/jobs/:id), with its model, meta.source and timing; Idearium's
      work surface (idearium/ui/js/work-surface.js, GET /api/repos/:uuid/worksurface) shows the files changed; COS's console (SC11,
      cos/ui/console) already merges every system's lines. The run console joins them per run: each model call a block (step, gap, model,
      rung) streaming as it is written, the code fenced, then its test and gate result. The side rail carries Idearium's repo tabs (Home, Idea,
      Spec, Phases, Code, Architect, Debug, Finish, Git, Intelligence, Notes, Versionium, Settings) as COS tabs, each moved by its own phase
      through the drawbridge (DB1–DB7), never stripped; additive tabs the coder proposes, for him to choose: Gaps (the contract's .gap files),
      the ladder (which rung each gap climbed), the tape (replay a call), the flight record, the ledger. Preview first (his rule), on live data:
      cos/ui/run-console-preview/. The coder's reading, to confirm with him.
    expanded_2026_11_24_the_console_is_the_automation_tab: >-
      James, 2026-11-24: "the console preview is supposed to replace the lab tab" · then "cos/ui/run-console-preview should be the automation
      tba". Read as: the run console preview (cos/ui/run-console-preview, shaped with him 2026-11-21 to 2026-11-24) becomes COS's Automation tab,
      in place of cos/ui/automation; the Lab (cos/ui/lab, EMB4, read-only lists of requests, builds and pieces) is to be replaced by it (the
      console's Build tab shows the same, live). DECIDED (his, 2026-11-24): "the lab be migrated into the new automation tab. like i want to use the pipeline for almost anythiogn":
      the Lab's views (requests, builds, pieces) move into the Automation tab as its own tabs, then the Lab tab is removed; the pipeline is the
      one surface for almost anything (with the one-surface map, docs/2026-11-21-one-surface-phasemap.spec).
      Never stripped (§8.6): what the Automation page does today moves into the console first, then the page is replaced. Census, the coder's,
      2026-11-24: the Automation page runs, pauses, continues and retries a run; saves and exports a pipeline; reads COS's events, policy,
      boxes, pipeline sync/ready/runs/from-erv/baseline and the desktop driver's state, log, arm and disarm. The preview has none of the run
      controls yet and reads its data through its own preview server (cos/ui/run-console-preview/server.js: the bridge's jobs, COS's runs,
      systems, usage, console, CLI, catalogue, Idearium's lineage and phases, components, frameworks, templates, baseline), which becomes a COS
      route door (each answer from its owner's route, §5.16; the Ollama /api/ps read becomes the model server's), so the page asks COS only.
      Order: the door; the run controls and the rest of the census in the console; the console served as cos/ui/automation; the Lab's tab per
      his answer. Tested in Clear Glass (his rule), said where its driver cannot open a window on this PC.
    status: OPEN   # slice a BUILT 0.60.481 (a delta and a baseline per step; RAID's decisions as steps; the bar); slice b BUILT 0.60.484 (pause, continue, retry from a step)
    james: '"seeing, changing, managing, diagnosing, exporting, testing, agnostic." · "record each step in raids decision, dynamically building each step, as it goes. it all needs to be visable."'
    depends_on: [PC_D13_the_pipeline_works_first_then_cos_optimised, PC5_programmable_gate_types]
    files: [lib/automation/pipeline.js, lib/automation/routes.js, lib/automation/engine.js, cos/manager/automation-door.js, cos/pipeline/runs.eg, cos/pipeline/cli.eg, cos/ui/automation/engine.js, cos/ui/automation/page.js, idearium/cli/route-commands.js, cos/pipeline/index.js, cos/manager/server.js, tests/modules/test-cos-pipeline.test.js, idearium/api/index.js, idearium/pipelines/idearium-build.pipeline, lib/nexus-client.js, lib/repo-agent.js, guardian/lib/ncp-handler.js, guardian/server.js, tests/modules/test-ncp-handler-sr3.js, tests/modules/test-pipelines.test.js, cos/automation/pipeline.js, cos/automation/engine.js, cos/automation/routes.js, guardian/lib/jobs.js, cos/pipeline/runs.eg, cos/pipeline/cli.eg, cos/pipeline/test/runs.test.eg, cos/automation/run-ledger.eg, cos/automation/eg-build/run-ledger.js, cos/automation/test/run-ledger.test.eg, tests/modules/test-pipeline-ledger.test.js, cos/ui/automation/canvas.js, lib/bda/pendulum.js]
    requires: [node]
    prerequisites: ["the census of 2026-11-10 (below)"]
    census_2026_11_10: >-
      The engine (lib/automation/routes.js) already: lists, creates, validates, gets, updates, archives, runs, starts and cancels pipelines and
      workflows; keeps runs and their history; runs one step; imports; saves .pipeline node files. COS's Emerge module (cos/pipeline/*.eg)
      gives the box shape, gates, runs kept as files, planning, and frameworks as steps. Missing: pause, resume and retry of a step; a test
      (dry) run; a diagnosis per failed step; the run's live state on the boxes (PC4's next slice); a delta per step (PC6); RAID's decisions shown
      as steps of the run (each request is booked with RAID gate by gate since 0.60.474, but the decisions are not steps); a met contract
      replayed as a node (PC7).
    expanded_2026_11_14: >-
      James, 2026-11-14 (asked whether the pipeline builder comes first, since the pipeline could do the rest): "need the pipeline builder first? the pipeline could do all of this in theory" · then: "each step can be dynamically decomposed into smaller steps."
      A step decomposes, while the run is live, into smaller steps: a sub-pipeline under it, recursive (its framework: bricks, chunks, gaps).
      When: a gate fails in a way a smaller step would pass; the work does not fit the model that would run it (PC17); or RAID's contract
      names more than one outcome. RAID decides and records the decomposition as its decision (his "record each step in raids decision,
      dynamically building each step, as it goes"); each new step is shown on the canvas under its parent and opens like any step. It stops
      at a step one model can do and one gate can check, or names a gap. Prediction registered before any run (FRAMEWORK-THREADS): multi-file
      moves pass on local Ollama once decomposed to one file per step, with a reasoning agent only for the plan.
    expanded_2026_11_14_b: >-
      James, 2026-11-14: "intelligence system to help with complex tasks, agent tools also, gates hold persistence and decomposing reduces load. look at ideariums chunking. thats what i mean about idearium. i feel a lot of idearium is misplaced"
      The decomposition is not new code: Idearium already has it. idearium/spec-engine/spec-compiler/chunk/index.js builds a CHUNK, the least a
      small model needs to do one node (subject, signature, constraints, deps, events, errors, gates, gaps, the contract it is tested against,
      what Cortex already knows, a token budget), in tiers (0 and 1 deterministic, 2 for a small model, 3 for a better one); chunk-dispatch.js
      runs each chunk with a retry ladder and a check of the answer (lib/seam/queue.js QueueCompartment). PC8's dynamic decomposition reuses
      both: a step too big for its model becomes chunks, each a step. Around it: Intelligence helps where a task is complex (it plans and finds
      the pattern, PC6); agents use their tools (the agent tools, through RAID); each gate holds persistence (what passed is kept at the gate,
      so a run resumes from its last passed gate and nothing passed is redone); decomposing reduces load (each step fits its model, PC17).
      Where the chunker and dispatcher live is SW8's question (Idearium's census).
    expanded_2026_11_14_c: >-
      James, 2026-11-14, after each step became a node file (0.60.538): "then we can track each file moving through the backend. tagging each step,
      and gate". Each step node and each gate's verdict carries tags: the run, the pipeline, the step, the gate's outcome, and every file the step
      read or wrote (file:<path>, taken from what the step gives: its output's files, a build's changed list, Versionium's record of the change).
      A file's trail is then a query over the step nodes on disk: which runs and steps touched it, in order, through which gates, with what
      outcome. Slice a: the tags written; GET /api/cos/automation/trail?file=<path> and `cos file-trail <path>`; then the canvas shows a file's
      trail from OUTPUTS. Reading to confirm: "moving through the backend" read as across every system the step calls (each through RAID), not
      only COS's engine.
    expanded_2026_11_17: >-
      James, 2026-11-17: "The pipeline needs a ledger also. Each step, job and response that came back. The ui is for me. Backend first always,
      commands and api routes." Slice c, the pipeline ledger. Grounded the same day: each step is already a .process_step node with its own
      event ledger (0.60.538), but an agent step keeps only the reply's text: cos/manager/automation-door.js _dispatchAgent gets Guardian's jobId
      back from POST /command and askAgentFn drops it (it returns { text, decision }); the fire-and-forget enqueueFn drops it too. Nothing joins a
      step to the Guardian .job it made or the .response that came back.
      Backend (COS's, cos/automation/, the engine COS runs; lib/automation/ is its older copy, not touched):
        - the run's ledger, one append-only file per run beside its step nodes (runs/<run>/run.ledger, one JSON line per event, written as it
          happens, never only in memory — his 2026-11-14 rule): step (each state change, from the steps' own event ledgers), job (an agent step
          dispatched: jobId, provider, RAID's decision), response (it came back: jobId, chars, contentHash, the .response node's reference, how
          long it took), and the run's start and end. Two lines in one order, never rewritten.
        - the step node names its jobs (jobs: [jobId]); the answer's text is NOT copied into the ledger: the .response node is the one source of
          truth (GD_D3), the ledger names it.
        - Guardian's job names where it came from: POST /command takes origin { system: 'cos', run, step }, kept on the .job (guardian/lib/jobs.js),
          so the reference is both ways. Ids only: COS and Guardian stay decoupled (§5.9, §5.10), each reading the other by route.
        - a job sent and never answered is a ledger line too (unanswered, with Guardian's queue state read by route), never a silent gap (§1.2).
      API route (COS's manager): GET /api/cos/automation/pipeline-ledger?run=<id> | ?pipelineId=<id>&limit=n, each line with, for a job, its
      state from Guardian's GET /jobs/ledger (by route, Guardian down said).
      Command row: cos pipeline-ledger <run id | --pipeline <id>> (idearium/cli/route-commands.js), so every agent has it.
      UI last, his: the Automation tab, each step with its job and the response that came back, opening the .response.
      Axioms: §2.1/§2.2 persistence, §2.3 state observable, §3.4 raw → library → API → CLI → UI (his order), §5.9/§5.10 decoupled by route and
      ids, §9.2 ledger before dispatch (the job line is written before the dispatch returns), §10.2 the ledger names the .response, never copies
      it, §1.2. Relation: GD5a (docs/2026-10-24-guardian-into-cos-phasemap.spec) is where the .response is written; this slice only reads it
      and does not wait on GD5a (GET /response/:jobId already answers).
    proof_slice_c: "a run with an agent step leaves runs/<run>/run.ledger with its step, job and response lines in order; the step node names the jobId and Guardian's .job names the run and step; GET /api/cos/automation/pipeline-ledger and `cos pipeline-ledger` print the same lines; a job with Guardian stopped is a line marked unanswered; COS restarted mid-run, the ledger continues in the same file; tested in tests/modules (sandboxed), UI in Clear Glass, never Playwright"
    corrected_2026_11_17: >-
      James, 2026-11-17: "Sit besides. Maybe bundle in the compartment? Look at the pipeline in cos." · asked which compartment bundles them, his choice: "Guardian's, referenced".
      Slice c as first written (above, kept §0.3) put the ledger in the Automation engine's runs folder, in JavaScript. COS's pipeline already
      keeps the bundle for this: one folder per request (cos/pipeline/runs.eg: run.run, dag.dag, steps/<t>.step, nodes/<t>/out.<type>, gates/),
      the engine's run attached to it and its events written in order. Decided by the axioms (§8.6 reuse, §17.13 Emerge for new code):
        - the ledger is <request>/run.ledger, appended by runs.eg's on_event (Emerge), beside run.run and dag.dag; it moves to done/ with the
          request and is kept (§0.3). The Automation engine's .process_step nodes are unchanged.
        - the step file (steps/<t>.step) names its jobs: jobId, provider, RAID's decision, and Guardian's reference to the job's folder.
        - his choice: the .job and its .response sit side by side in GUARDIAN's compartment (one folder per job, GD5a); COS's bundle holds
          the reference, never a copy, and reads the content by Guardian's route (GET /response/:jobId, GET /jobs/ledger). One source of truth.
        - the only JavaScript touched is the doors: cos/manager/automation-door.js stops dropping Guardian's jobId and passes it on with the
          answer; cos/automation/engine.js carries it on the agent step's result; cos/pipeline/index.js hands it to runs.eg. Guardian's
          POST /command keeps origin { system: 'cos', request, step } on the .job.
      Route: GET /api/cos/pipeline/ledger?request=<id> (cos/manager/server.js, beside the request routes). Command: cos request-ledger
      <request id> (beside cos request-show). UI last, his.
    proof_slice_c_corrected: "a request with an agent step leaves <request>/run.ledger (step, job, response lines, in order) written by runs.eg; its step file names the jobId and Guardian's job folder; GET /api/cos/pipeline/ledger and `cos request-ledger` print the same lines; the request moved to done/ keeps its ledger; tests in cos/pipeline/test/runs.test.eg and tests/modules (sandboxed)"
    corrected_2026_11_17_b: >-
      James, 2026-11-17: "All systems keep their own data. look at Claude.md" (docs/CLAUDE.md, his 2026-11-09: "Data is stored in the relevant systems data folder. Cortex is the book keeper.")
      Where each piece lives, by his rule: the request bundle and its run.ledger are COS's, in COS's own data folder (cos/data/manager/pipeline/
      runs/, as runs.eg already writes); the .job and .response are Guardian's, in guardian/data/jobs/<id>/ (not a COS compartment: the word
      "compartment" above was the coder's and is withdrawn). The ledger names Guardian's job by id; neither system writes the other's folder.
      Cortex keeps the books: the request is already booked with Cortex as RAID's contract (runs.eg booked); whether each ledger line is also
      booked with Cortex is to confirm.
    decided_2026_11_17_d: >-
      James, 2026-11-17, asked whether each ledger line (step, job, response) is also booked with Cortex: "yes. we need to have this logged somewhere. look at the changelogs in versionium."
      Every run.ledger line is also booked with Cortex by its route after it is written in cos/data/manager (Cortex down: kept in COS's outbox,
      booked on replay, said). Released as 0.60.548.
    does: >-
      A pipeline is operable from COS, the way a person and an agent would want it: run, pause, resume and retry a step; test it dry, the steps
      planned and their gates checked with nothing changed; see each step's state live; diagnose a failed step (its gate, its input, its output,
      its error, and the step before it); export a run as files; and every RAID decision taken during a run added to the run as a step, as it
      happens. Backend, then route, then command row, then UI (the Automation tab), in the same phase.
    proof: "a pipeline paused mid-run, resumed and finished; a failed step retried after a fix; a dry run that changes nothing; a failed step diagnosed in one view; a run exported and re-imported; a run whose RAID decisions appear as steps; each shown in the Automation tab through Clear Glass"
    # ── 2026-11-10, slice a BUILT 0.60.481 — his "do it. build it." ──
    # - Each step's delta: the engine (lib/automation/pipeline.js) keeps a step's startedAt, finishedAt and waitMs (the delta after the steps it
    #   waits on), beside its ms.
    # - The baseline in Emerge: cos/pipeline/baseline.eg gives a step's mean, its sigma from three runs (his "Three = an invariant"), its latest
    #   delta and its z, and the wait's own baseline. It is served at GET /api/cos/pipeline/baseline (the manager's contract), with the command
    #   row `cos pipeline-baseline`.
    # - RAID's decisions as steps: _dispatchAgent hands RAID's choice back with the answer (asked, chose, command, why, at; RAID down said). The
    #   agent step and runStep pass it on; the run keeps it as run.decisions and on its task, and streams automation.pipeline.decision as it
    #   happens.
    # - The Automation tab: each step has a bar against its baseline, the baseline and wait in words, "slower/faster than usual" past 2 sigma, and
    #   RAID's decisions under the step they were taken in.
    # - Two execFile calls in cos/pipeline/index.js got windowsHide (SC16).
    # Next slices: pause, resume and retry; the dry run; the diagnosis view; export of a run.
    slice_a_built: "0.60.481"
    expanded_2026_12_01_the_pipeline_ledger: >-
      James, 2026-12-01: "the pipeline needs a ledger for each run, for each pipeline. with what work, what model, what was learned, what
      contraints, what problems it solved, need a field to track trajectoru". Asked what trajectory tracks (three meanings in Nexus: WARP 2's
      TJ, the failure-mode field, Versionium's changes over time), his answer: "warp 2 will be a layer above the drawbridge. almost like a
      translation layer. or like discernent. the interaction point or relationfield. i need though to know the pipelines history. I have no
      idea what is has actually done. and that way copilot can track and query the history of the pipeline. and keep me updated. behavior
      drift engine needs to be wired in also to track drift from original intent or end state for the pipeline. for when it branches."
      Slice d, the pipeline's ledger. It is not slice c: c is the event ledger of ONE run (step, job, response lines; still open). d is one
      ledger per PIPELINE, one entry per run, the run's account. It is built on what exists: the run record and each step's event ledger
      (0.60.538), the grown branches (PC26), the ladder's agent (IF22), RAID's decisions (slice a), HN7's constraints, the BDA (lib/bda, named
      for branches by PC40's (4)).
        - backend: cos/automation/pipeline.js appends one JSON line per run to <pipelines>/ledgers/<pipeline id>.ledger when the run ends (an
          interrupted run too), never rewritten; the entry is Emerge's (cos/automation/run-ledger.eg): work, models, learned, constraints,
          solved, trajectory. Trajectory = his "history" (the path, every event of every step and attempt, in order) + his drift: each branch's
          alignment with the intent (description), the end state (endState.says) and the planned steps, its depth, drifted below a third, and
          the BDA's pendulum over the series (regime, trend, prediction, confidence); since_last against the line before. WARP 2 above it is
          his next layer, not this slice.
        - each failed attempt's error is now an event on its step, so a retry's solved problem can be named.
        - route GET /api/cos/automation/pipeline-ledger?pipelineId=&run=&q=&limit= (q: every word, for Co-pilot); command cos pipeline-ledger;
          UI: the canvas's RUNS tab opens each run to its entry. The event automation.pipeline.ledger is emitted for Co-pilot's "keep me
          updated" (its listener is open).
      Axioms: his 2026-11-14 persistence law (a node file, appended as it happens), §2.3 state observable, §3.4 his order (backend, route,
      command, UI), §8.6 reuse (run record, step ledger, BDA), §17.13 Emerge for the new logic, §1.2 (a run with no line, an interrupted run,
      a short BDA series are each said, never silent), do not guess (trajectory asked, his reading taken).
    proof_slice_d: "tests/modules/test-pipeline-ledger.test.js (a run that fails, branches and recovers is one line with every field; a second run appended, the first untouched; the reader and the route; the command row) and cos/automation/test/run-ledger.test.eg pass; one real run on COS's engine leaves its line; the live COS's ledgers fill from its next start; the RUNS tab seen in Clear Glass"
    slice_d_built: "0.60.667"
    corrected_2026_12_01_history_in_the_node: >-
      James, 2026-12-01: "Look in Claude.md. Each node, step, gate, needs to have its history contained within its respective node. Like the ui should be the visual ledger. Do not change anything until you decompose the canvas ui. No monolith. Needs to be broken down by page and elements. You keep changing something I don't want you to change in past conversations."
      Slice d as built (0.60.667) writes the run's account into a separate per-pipeline file (<pipelines>/ledgers/<id>.ledger). By §10.2
      (projections are derived, not written) and §10.3 (competing truth layers are a failure) that file is a second record beside the step
      nodes. The history moves into each node (PC43, expanded_2026_12_01); the pipeline's ledger becomes a projection read from its nodes by
      the same route (GET /api/cos/automation/pipeline-ledger), and the per-pipeline file stops being written once PC43's node history is built.
      The entry's builder (run-ledger.eg) is kept: it becomes the projection. The RUNS-tab view added to canvas.js in 0.60.667 was undone the same
      day (72ad187b9): the canvas changes only at his word.
  PC9_the_desktop_driver:
    status: OPEN   # slice a BUILT 0.60.483 (the driver, its routes and command, the Desktop tab); the Windows backend proved on his PC next
    james: '"I’m saying for you. Like look at clearglass. Nexus nerve, cleardriver injecting coordinates into the dom."'
    depends_on: [PC_D14_a_desktop_driver_for_agents]
    files: [cos/remote-desktop/desktop-driver.js, cos/remote-desktop/input-injector.js, cos/manager/server.js, cos/manager/contract.json, idearium/cli/route-commands.js, cos/ui/automation/engine.js, tests/modules/test-cos-desktop-driver.test.js]
    requires: [node, "Windows: PowerShell (always there); Linux: xdotool and ImageMagick's import, when present"]
    prerequisites: ["his arm in COS, each time, for a set time"]
    reuse: >-
      cos/remote-desktop/input-injector.js (one interface, a rate limiter, a view-only lock; its native backend was an optional nut-js, never
      installed) and ClearDriver's verbs (clear-glass/src/driver/index.js: screenshot, click at x,y, type, pressKey, scroll).
    does: >-
      COS drives the desktop the way ClearDriver drives a page: screen (a PNG of the whole screen and its size), move, click at x,y, type, key,
      scroll. Backends: on Windows, PowerShell with user32 and System.Drawing, nothing to install, started hidden; on Linux, xdotool and import
      when present; otherwise it refuses, naming what is missing. It is off until he arms it in COS for a set time (view-only allows the screen
      only). One kill switch. Every act is logged (who, what, where, why) and streamed. Served on localhost only: POST /api/cos/desktop/<verb>,
      and `cos desktop <verb>` for the coder (through his Remote Control link) and for agents. Backend, then route, then command, then UI.
    proof: "a stand-in backend: every verb refused unarmed, the screen alone under view-only, every verb under armed, the arm expiring by itself, the kill switch; every act in the log; the commands; the Arm control in COS through Clear Glass. The real PowerShell backend is proved on his PC, through his link."

  PC10_our_own_remote_control:
    status: OPEN   # mapped and specced 2026-11-11; built after the pipeline works and COS is optimised (his PC_D13: "Can't get distracted")
    james: '"Can you spec our own remote-control. From nexus nerve, interaction field, cleardriver and injecting code into the dom to see it. Like look at clearglass" · "Just map it. Maybe spec it. Then back to the high leverage."'
    spec: cos/spec/remote-control.spec
    depends_on: [PC9_the_desktop_driver]
    files: [cos/remote-desktop/desktop-field.js, cos/remote-desktop/overlay.ps1, cos/remote-desktop/remote-control.js, lib/nerve/index.js, cos/manager/server.js, cos/manager/contract.json, idearium/cli/route-commands.js, cos/ui/automation/engine.js, tests/modules/test-cos-remote-control.test.js]
    reuse: >-
      clear-glass/src/page/field.js (the field: numbered targets with x, y, z; at; spotlight; describe), ClearDriver's pointer, page/state-diff.js,
      Nerve (lib/nerve), cos/remote-desktop's WebRTC host and viewer, PC9's driver and its arming.
    does: >-
      Nexus's own remote control. See: the desktop as an interaction field (Windows UI Automation read through PowerShell, the desktop's DOM),
      the same target shape as a Clear Glass page. Show: badges, grid and a spotlight drawn over the screen in a click-through window, as Clear
      Glass injects them into a page. Act: by number, routed to Clear Glass (a page) or PC9's driver (the desktop), then verified by reading
      again; a click that changed nothing is said. Nerve: his focus and what changed, streamed, so an agent reads less. Watch: the Desktop tab
      and his phone through the remote-desktop viewer, with Disarm. Slices: (a) the desktop field and describe; (b) act by number with verify;
      (c) the overlay; (d) Nerve's focus; (e) the viewer.
    proof: "a stand-in UI Automation tree gives page/field.js's shape; unarmed refused; a stale number refused; a no-op click said; the tab through Clear Glass; the Windows path on his PC."
    decided: 'RC_R1, his, 2026-11-11: "Yes. Stand in until we build a full application from looking glass. To replace electron." The UI Automation tree and the overlay window are a stand-in until a Looking Glass application (clear-glass/spec/sources/glass-engine-working-spec-v0.1-draft.md) replaces Electron.'

  PC11_nothing_sent_teaches_nothing:
    status: OPEN
    depends_on: []
    james: '"yes. then the highest leverage. ollama can can now run the pipeline" (2026-11-13) · found 2026-11-11 (0.60.493): "an attempt where nothing was sent should not count against the agent. Its own phase, to map."'
    files: [lib/pipeline-routing.js, tests/modules/test-pipeline-routing.test.js, tests/modules/test-contract-adapters.test.js]
    does: >-
      A build attempt that never reached its agent (nothing was sent, the tab signed out, the provider down, Copilot's door unreachable)
      is a transient failure: it does not put the agent on the brick's skip list (.exclude), does not lower the agent in the door's
      learned order, and does not teach a size lesson. Today lib/pipeline-routing.js classify() does not know "nothing was sent",
      "no-answer", "provider-down" (with its hyphen) or Copilot's door unreachable as the agent being away: they read "unknown", which contract-gates.js classifyFailure turns
      into capability, so one night with the browser agents asleep left a contract saying "failed it before, skipped: gemini, chatgpt,
      claude" and every later build of that phase gave up in about 35 s (run phrun-mwbvr9la, 2026-11-11). An agent that answered and
      fell short (any other error text) stays capability, as GT-02 holds.
    proof: "PR-05b: each of those texts classifies as provider-down, not unknown (a signed-out tab is left as it is: login never falls through, his rule); GT-01b: an attempt failing 'nothing was sent to gemini' is retried, nothing excluded, nothing learned; GT-02 unchanged"
    axioms: "§1.2 (a failure is said as what it is), do not guess (a guess filed as capability taught the route a falsehood), §8.6 (the transient class and its rules exist; the classifier learns four phrases)"

  PC12_every_pipeline_in_cos:
    status: OPEN
    depends_on: [PC8_operate_a_pipeline]
    james: '"both. each step of any pipeline. thats the point. i want all pipelines managable, orchastratred, and programmable in cos. all of them." (2026-11-13) · "clearglass pipelines, raid pipelines, idearium, all of them in cos."'
    files: [cortex/core/raid/contract-v2-door.js, cos/pipeline/contract.eg, cos/pipeline/test/contract.test.eg, cos/pipeline/cli.eg, cos/pipeline/index.js, cos/pipeline/registry.json, tests/modules/test-cos-pipeline.test.js]
    does: >-
      Every sequence of steps Nexus runs is a pipeline in COS's Automation tab: each step seen with its state, run or re-run from COS, and
      changed there (through its owner's route: the owner keeps the truth, §5.15). The census (read 2026-11-13), and where each stands:
      in COS already — Idearium's pipelines (by route, 0.60.517), Clear Glass's pipelines, workflows and macros (by route; Fiverr's among
      them), COS's own (the framework trial, 0.60.521), procedures and frameworks as steps (PC2). Not in COS — RAID's contracts v2 (each a
      gated sequence of bricks, Cortex's), RAID's execution sequence (lib/execution-pipeline.js: isolate, verify, compare, commit), the build
      loop (lib/build-pipeline.js), chains (lib/chains.js), the intent flow (lib/intent-flow.js), the chunk build's agent switching
      (lib/chunk-build-orchestrator.js), a repo's replayable procedures (lib/repo-procedures.js), the phase build's ladder (Idearium).
      Slices, one owner at a time:
        a. RAID's contracts as pipelines: Cortex lists them (GET /api/raid/contracts/v2) and its view carries each gate's depends_on, kind and
           file; COS turns a contract into a .pipeline (cos/pipeline/contract.eg, Emerge), each gate a step that checks that gate on Cortex's
           route; the sync imports them. Running it in COS checks each gate in order; a failed gate's reasons are the step's.
        b. RAID's execution sequence as a pipeline: each stage served by its owner's route first (what exists read before), then one .pipeline.
        c. the rest of the census, each: a .pipeline its owner serves, or retired into one that exists (said which).
        d. programmable both ways: a pipeline changed in COS is written back through its owner's route and validated there; the owner refuses
           what breaks it, and COS shows why.
    proof: "per slice: the census shows it in COS; its steps run from COS and their states read back from the owner; for (a) a fixture contract's gates become steps in order, a passed gate's step is met, a failed one carries RAID's reasons"
    axioms: "§5.15 (the owner keeps the truth, COS reaches it by route), §8.6 (the sync, the box shape and RAID's check route are used), §1.2 (a step's failure is the owner's words), USER_AUTONOMY (his: all of them, step by step)"
  PC13_his_request_built_by_the_pipeline:
    status: OPEN
    depends_on: [PC8_operate_a_pipeline, PC11_nothing_sent_teaches_nothing]
    james: '"put a pin in the can be moved anywhere. need the pipeline building all of my requests." (2026-11-13) · "like the pipeline can build all of this if we get ollama working with emerge and the pipeline"'
    files: [idearium/pipelines/his-request.pipeline, docs/2026-11-13-his-requests-phasemap.spec, cos/manager/cli.js, tests/modules/test-cos-pipeline.test.js]
    does: >-
      One pipeline from his words to the work built, every step a route that exists: (1) the intent (Idearium's POST /api/repos/:uuid/intent,
      lib/intent-flow.js: the context needed, the DAG, what was found, the gaps); a gap holds the run and is asked of him, his answer goes
      in and the run goes on; (2) a phase written from his words into his requests' map (POST …/phases/add, docs/2026-11-13-his-requests-
      phasemap.spec, ids HR<n>), his words kept verbatim as its origin; (3) the phase built by Idearium's own build pipeline, run as a step
      (idearium-build: covered, mapped, DAG, graph, build on the Ollama ladder first, landed, evidence holding for his yes). Typed where he is:
      `request <his words>` in COS's console, or run from the Automation tab with vars.words.
      Said: mapping a phase's files from words is the build's own agent step (SL8, the first rung, Ollama), so what Ollama can write decides
      how far a request gets alone (EMB2's benchmarks measure it); a request it cannot finish holds with the step's own reason.
    proof: "a stand-in Idearium answering intent, add and the build pipeline's routes: words in, a phase HR1 written, the build pipeline run with phase HR1; a gap holds the run with the gap's words"
    axioms: "§8.6 (every step is a route that exists), his order (the pipeline builds his requests), USER_AUTONOMY (gaps and the final yes are his)"
    expanded_2026_11_24_nexus_builds_itself: >-
      His words (2026-11-24): "okay expand the pipeline to get nexus building itself" · "the pipeline is the end state" · "get the system
      repairing itself. less it needs you the better." · "why a watcher? why not events per gate with the ledger per pipeline? ... state
      detection emits a heartbeat pulse, using negative reasoning can detect its absence." Where it stands (measured 2026-11-24): COS pipeline
      "Build a phase (self-repairing)" builds one phase on the 3b alone, round by round from its gap files, 46 of 57 pieces of EMB3 passing; no
      module has passed end to end; his words do not yet reach it (steps 1 and 2 above are open). The slices, in order, each its own proof:
      SB1 the proof: EMB3 passes end to end on the 3b (EMB9: a passed piece is re-checked, never re-coded; what a piece is built from is read
        by Nexus from the code; a bigger model only at a wall, each wall a row). Proof: the module's test passes in scratch, then landed on his yes.
      SB2 events per gate into the pipeline's ledger, and a pulse: every gate emits asked / answered / passed / refused / broken-down / climbed
        into the run's ledger (one per pipeline); every running thing (an Ollama job, a build, a step) emits a heartbeat while it works; a
        missing pulse is the event (negative reasoning: what should be there and is not), and the pipeline repairs or holds on it. No poller,
        no watcher (PR6, heartbeat not polling). Depends on SB1's rows.
      SB3 the canvas grows gap by gap: each gate event of SB2 draws a box (a gap, a helper broken down, a climb, a branch for each choice,
        deviation, iteration, version) on the pipeline's canvas in COS's own UI, live; the console preview becomes that screen, its CLI
        Co-pilot's, its Run real. Depends on SB2.
      SB4 parallel 3bs: the pieces that do not depend on each other are asked at once (OLLAMA_MAX_CONCURRENT, 3 set by him 2026-11-24).
        Depends on SB1.
      SB5 Nexus before the model: before a piece is asked, Pillar and the node index are asked for one that exists (reuse, §8.6), and RAID
        gives the gate its context by id (RL_D10, context_by_id): the 3b's memory and reasoning held by Nexus. Depends on SB1.
      SB6 his words in: step 1 and 2 of this phase (intent, a phase HR<n> written from his words, his yes on its examples), then SB1's build;
        RAID drafts the DAG of a request (L2), each node a phase this pipeline builds. Depends on SB1, SB5.
      SB7 beyond Emerge files: a request that touches COS's UI (JS, CSS, HTML) is checked the same way (a test written first, each piece gated),
        or the UI moves to Emerge (his "no new JS unless it replaces JS"); his to choose. Depends on SB6.
      Found 2026-11-24 (for SB2): a running Ollama job cannot be stopped (the bridge's DELETE /api/jobs/:id takes only queued jobs); an
        orphaned build's 16b job held 11 GB of 16 and the next run's 3b job waited behind it. SB2's pulse needs a stop: a job whose run is gone
        is stopped, and its model freed.
      SB8 the walls, fixed by the pipeline: each wall (a climb, a held piece, a missing capability) becomes a request of SB6, so Nexus builds
        what stopped it. Depends on SB6. — PC9 slice a: the desktop driver for agents (his PC_D14) ──────────────────────────────────────────────
# James, 2026-11-11: "I’m saying for you. Like look at clearglass. Nexus nerve, cleardriver injecting coordinates into the dom."
# Built: cos/remote-desktop/desktop-driver.js (screen, move, click, type, key, scroll; backends: Windows PowerShell user32/System.Drawing,
# Linux xdotool/import, else refused, named). Off until he arms it (1–60 min; view-only = the screen only; only a person arms; Disarm the kill
# switch; expiry by itself). Every act logged (desktop/log.jsonl) and streamed (cos.desktop.act); typed text as its length only. Localhost
# only: /api/cos/desktop/<verb> (declared in cos/manager/contract.json), `cos desktop <verb>`, the Automation › Desktop tab (heard on the
# event stream, not polled). Proof: test-cos-desktop-driver 9/9 (stand-in backend; DD-09 in Clear Glass). Open: the Windows backend run on
# his PC through his Remote Control link. The coder's: a move bypasses the injector (it applies moves later, unconfirmed).

# ── ADDENDUM 2026-11-11 (0.60.484) — PC8 slice b: a run managed — pause, continue, retry ─────────────────────────────────────────────────
# James, 2026-11-10: "execute, or manage the pipeline. thats what its for." · 2026-11-11: "But yes the high leverage. Need that done"
# Built: Pause (the running step finishes, nothing new starts), Continue, Retry of a failed run from its request's files (met steps not run
# again; from a step, it and every step after it: cos/pipeline/runs.eg retry_of). Routes, events (automation.pipeline.paused|continued),
# commands (cos automation pause|continue, cos pipeline-retry), buttons. Fixed: a waited failed run answered "Invalid status code: failed".
# Proof: OA-12, CP-20, HB-08, runs.test.eg 7/7. Next slices: a dry run; the diagnosis view; export of a run.

# ── ADDENDUM 2026-11-12 (0.60.485) — PC8: the run form (his "the pipeline says no phase selected") ──────────────────────────────────────
# James, 2026-11-12: "it says phase not selected in the piplelube vital. its the next walll" · "i need you to release this time also"
# Found: the tab asked for what a run needs (Idearium's build pipeline: its phase) with a browser prompt, which COS's app window never shows.
# Fixed: asked in the page; a phase chosen from those that can be built now (GET /api/cos/pipeline/ready). Proof: HB-09, CP-20.

# ── ADDENDUM 2026-11-10 (0.60.489) — PC8: the run form had no phases because COS read a cut answer as an empty one ──
# James, 2026-11-10: "your supposed to be getting the pipeline working" · 2026-11-12: "it says phase not selected in the piplelube vital. its the next walll"
# Found on his running COS: GET /api/cos/pipeline/ready answered { ok: true, phases: [] } while Idearium's GET /api/phases/next answered a queue.
# Cause: cos/manager/server.js _systemCall kept 4,096 characters of any answer (right for a gate, wrong for a list); the queue is about 38,000;
# cos/pipeline/index.js ideariumRoute swallowed the parse failure and went on with {}. HB-09 and CP-20 passed because the stand-in's answer was
# 60 characters. Fixed: the caller says how much it takes (Idearium's routes: whole); a cut answer is marked; an answer that cannot be read is
# said (§1.2, §0.0). The stand-in in test-cos-pipeline now answers at real size, so the old code fails that test.
# Second cause, in Idearium (SL0, raid/spec/2026-10-23-self-building-loop-phasemap.spec addendum of the same date): the census, 7 to 13 s per call.
# Proof: test-cos-pipeline 20/21 (CP-13 expects Clear Glass down; it was running). Live: the pipeline's five reading steps (ready, covered, map,
# dag, graph) each answered 200 through POST /api/cos/automation/step for IN0_baseline; ready in 876 ms after the fix (7,327 ms before).
# Not done: COS's manager not restarted (his), so the chooser on his screen is still empty until then; build, evidence and ledger steps not run.

# ── ADDENDUM 2026-11-11 (0.60.490) — PC8: the build pipeline run whole, four times; the wall is Idearium's heap in the build step ──
# James, 2026-11-10: "your supposed to be getting the pipeline working" · 2026-11-11, asked whether to run the whole build pipeline on IN0_baseline: "Yes, run it"
# Runs, through COS, phase IN0_baseline (docs/2026-10-19-infrastructure-spine-phasemap.spec), run ids c1162190, 259f2faa, 29c5bf85, 7f4d4ea9:
#   1. ready · covered · map · dag · graph met (10 s). build: HTTP 409 "nexus/core has no repo yet — sync the nexus repo first".
#      Cause: no system repo existed. The background sync has waited since boot: lib/prevention.js holds heavy work for 30% free memory after a
#      critical reading, and his machine (7.7 GB) sat at 10 to 12%. Core was synced alone (POST /api/nexus-self/sync { only: [core] }): 156 s,
#      5,365 files, Idearium's /health slowest 6.6 s (the yielding snapshot of 0.60.487 in use: 4.1 s of the 156), lowest free memory 10.5%.
#   2–4. the same five steps met; build: the connection dropped after 22 to 28 s. Idearium had ended, exit 134, "Reached heap limit", at the
#      512 MB of 0.60.482. Reproduced on a fresh process twice.
# Made visible (§2.3, §16.2): _heapNote in idearium/api/index.js says the heap at each stage of a build. Run 4: asked 195 MB · before the
# snapshot 210 · after the snapshot and the repair 402 · before the agent starts 407 · out of heap 4 s later (limit 512 old space).
# Not traced further: which reads inside the snapshot keep 190 MB, and what the agent's start loads (the repo's indexes are cards.json 31 MB,
# search.json 28 MB, glyphs 11, chunks 11, graph 10).
# His to decide (a cost on his machine): (a) a larger heap for Idearium (idearium/compartment.json maxOldSpaceMB, 512 since 0.60.482; 1,024
# before): quickest way to the next wall, up to 512 MB more on a machine at 11% free; (b) the build made to fit in 512 MB: its own phase,
# size unknown until the two stages are traced. The coder's recommendation: (a) now, to reach the next wall, then (b) mapped.
# Also found: the pipeline has no step that makes sure the owning system's repo is synced before build; a phase in any unsynced system stops
# at the same 409. Cost of this session, said: Idearium was ended by the heap limit three times and restarted by COS each time.

# ── ADDENDUM 2026-11-11 (0.60.491) — PC8: Idearium's heap back to 1,024 MB (his); the build step met; three walls after it ──
# James, 2026-11-11, told Idearium ran out of its 512 MB heap in the build step: "Yeah what is up with that. It wasn’t like that before. It was in idearium. Can’t you raise it"
# "It was in idearium" is read by the coder as: the build ran from Idearium before, and worked there. To confirm. The routes are the same
# ones; what changed is the heap: 0.60.482 set 512 MB from idle use, and a build in core peaks at 538 MB.
# Done: idearium/compartment.json maxOldSpaceMB 1024; COS's setting for Idearium 1,024 (from: his), read back. (docs/2026-10-24-cos-manager-
# phasemap.spec's 0.60.482 expansion is corrected by this: a limit is set from the heaviest thing a system does, not its idle, §17.11.)
# Run 5 (855786f3): six steps met, build included (20 s; heap 196 · 210 · 538 · 398 MB of 1,216). Lowest free memory 7.6%.
# Walls found, in order, not fixed:
#   1. evidence timed out (30 s). Idearium's POST /api/repos/:uuid/phases/evidence takes { map, limit, apply }, not the { phase } the step
#      sends: it runs the tests of up to 10 open phases, whichever they are.
#   2. the build step is met when the build has only started ("state":"building"); the pipeline goes on to evidence while it runs. Nothing
#      waits for the run to end.
#   3. the build itself ended contract-incomplete after 44 s: "gate b1.tree-census.js.1 is FAILED; gate b1.tree-census.js.2 is FAILED". Its
#      ladder said: no Ollama ("ollama bridge unreachable … ECONNREFUSED 127.0.0.1:3749": the bridge is on demand and was asleep), so the
#      chain's agents (gemini, chatgpt, claude, deepseek) through Clear Glass, which COS read as degraded. Why each gate failed: not traced.

# ── ADDENDUM 2026-11-11 (0.60.492) — PC8: a build wakes the systems it needs; handoff ──
# James, 2026-11-11: "Just get it working"
# Wall 3 of 0.60.491 traced: the build's coder call goes through Copilot (:3750) and its ladder asks the Ollama bridge (:3749); both on demand
# since 0.60.482, neither woken (lib/repo-agent.js raw HTTP; nexus-client touching 'ollama' where COS's name is 'ollama-bridge'). Fixed in
# lib/repo-agent.js (_post) and lib/nexus-client.js (_waker, wake). Not proved by a build.
# handoff_2026_11_11 (the session ended at his usage limit). Next, in order:
#   1. run the pipeline again (POST /api/cos/automation/pipelines/<id>/run, vars repo nexus, phase IN0_baseline) and read the build's row
#      (GET nexus://idearium/api/repos/nexus/phases/runs): does a coder answer now. Clear Glass read as degraded; the agents go through it.
#   2. the client's wake waits 6 s; COS holds a start 15 s under its 10% memory floor: lengthen the wait (lib/nexus-client.js call).
#   3. a step that waits for the build to end: designed, not written: a long-poll route in Idearium (the latest run of the phase, ended and
#      landed by lib/flight-data.js flight), under 5 min per request (fetch's header limit), a task with retries in idearium-build.pipeline.
#   4. evidence: Idearium's route takes the phase (filter in case 'repo.phases.evidence'), and says no when that phase did not close. It judges
#      files in the live tree, and a Nexus build lands in the system's repo first: the pipeline needs his approval step between.
#   5. COS's manager restarted (0.60.489's chooser); the other 16 system repos unsynced; a sync step before build.

# ── ADDENDUM 2026-11-11 (0.60.493) — PC8: the first build lands through the pipeline; the wait step; evidence for one phase ──
# James, 2026-11-11: "Just get it working" · "continue. get  it working"
# Runs after 0.60.492, each read from Idearium's own record (GET /api/repos/nexus/flight/<run>):
#   phrun-mwbvr9la, phrun-mwbvtg3v: 0 agent calls, contract-incomplete in about 35 s. Cause: the phase's contract file, kept from the first
#     failed run, carried "failed it before, skipped: gemini, chatgpt, claude" (cortex/core/raid/contract-adapters.js, the .exclude evidence)
#     though that failure was Copilot asleep. Archived beside itself, not deleted (§0.3). NOT fixed in code: an attempt where nothing was sent
#     ("no-answer … nothing was sent to") should not count against the agent. Its own phase, to map (RAID's contract engine, Cortex's).
#   phrun-mwbvx7hu: LANDED, 17 min. gemini provider-down · chatgpt "reply appears: no reply element found after 180s" (selector drift, Clear
#     Glass's) · claude wrote scripts/tree-census.js. Copilot had been stopped idle again and was not up within the wait: the Emerge rung fell
#     back to the JavaScript ladder.
# Built (JavaScript changed in place; no new file):
#   - Idearium: GET /api/repos/:uuid/phases/landed?phase=&waitMs= (held up to 270 s; ended and landed decided by lib/flight-data.js); command
#     row `repo landed <repo> <phase>` (agents and copilot through nexus.command).
#   - Idearium: POST …/phases/evidence { phase } judges that phase alone; 409 with the reason when it does not close.
#   - idearium/pipelines/idearium-build.pipeline: task `landed` (retries 5) between build and evidence; evidence applies for its phase.
#   - lib/nexus-client.js: a woken system is waited for 30 s (was 6).
# Proof, live: run 5047dbb3 of the nine-step pipeline: ready · covered · map · dag · graph · build · landed met in 54 s (the build resumed its
# kept contract, landed clean, 0 calls); evidence 409 "IN0_baseline is not closed on evidence: 1 of its files do not exist:
# scripts/tree-census.js". The file is inject 35cf0043 in nexus/core, status proposed: a Nexus system's change waits for his approval (his,
# 2026-10-24: "yes do it." to B, Nexus stays review). The coder did not approve it.
# No test file added (his rule; the routes were proved on his running system, said here). test suites not re-run after this change.
# Open: (1) his approval of the proposal, then the run retried from evidence; (2) a step in the pipeline that says "waits for your yes"
# instead of evidence refusing; (3) the stale-contract cause; (4) COS restarted: the pipeline is in COS twice until then ("(imported)", id
# 9dbc9c8f, the nine-step one; the eight-step original updates at COS's next sync); (5) 16 system repos unsynced; (6) chatgpt's reply
# selector and gemini's sign-in, Clear Glass's.

# ── ADDENDUM 2026-11-11 (0.60.494) — PC8: the DOM mutator on the tab's own "no reply element"; his approval applied; evidence needs a test ──
# James, 2026-11-11, asked to approve scripts/tree-census.js and told ChatGPT's reply was not found on its page: "Yeah. Why is it not hooked to the dom mutator"
# His question, answered from the code: the DOM mutator's stream was a fallback on two roads (guardian/lib/dispatcher.js, his 2026-10-21
# "use those as fallback routes. node anchor, dom mutator." · "look in clearglass download manager"): the completion watch running out, and
# before a re-send. The tab's own GUARDIAN_ERROR (gate watch: "no reply element found after 180s … selector drift, not a missing answer")
# went through guardian/lib/ncp-handler.js to the retry (answerFirst: the job, its .response, a settled transcript) and never to the ledger.
# Hooked: that road reads ledgerReplyFor first (guardian/server.js passes answerFromLedger and completeWith to the handler). Guardian's code;
# recorded here because the build pipeline found it. Its own map (the 0.60.191/0.60.192 phase) is to be addended when found: not searched.
# Not proved on a live job. Why ChatGPT's selectors drifted, and gemini's "provider down", are untouched.
# His approval ("Yeah."): POST …/injects/35cf0043…/apply, approvedBy him. scripts/tree-census.js is in the live tree.
# Run 78d4cc5a: build timed out at the api step's default 30 s (Idearium was still snapshotting). The pipeline file gives build 240 s.
# Run aaa327d9 (pipeline 33f6dc5e): seven steps met in 36 s; evidence 409 "IN0_baseline is not closed on evidence: no test can check it (its
# files are shared by more than 3 open phases, or no test reaches them)". The phase names no test; test-first was skipped (no planner ready:
# "no Ollama model on the ladder to code the plan"; qwen2.5:0.5b is under the ladder's 3b floor).
# His, by GV_D2 (2026-10-26, "the gate doesn't wait for me to accept it or not before it fails"): accept or reject a phase nothing can check.
# Open: the pipeline's evidence step should hold for his verdict when there is no test, not fail; COS now holds three copies of this pipeline
# (the 8-step original; two "(imported)", 9dbc9c8f without the build limit and 33f6dc5e with it): the coder's imports, to tidy with him.

# ── ADDENDUM 2026-11-11 (after 0.60.494) — IN0_baseline accepted by him; what the live stream held; two things said ──
# James, 2026-11-11: "Yes, accept it" · "also the .response. dom mutator is supposed to stream live."
# Accepted: the verdict route refused (the run was not held for a verdict: it had landed on file checks), the close route said "proven on
# file checks only: nothing ran", so his acceptance went through the status writer (POST …/phases/status, complete, his words as the reason;
# apply apply-mwbxsmbd-353cc2). The map reads DONE 2026-11-11. The pipeline's own evidence and ledger steps did not do it: a phase with no
# test has no road through them yet.
# Said: IN0_baseline had been shelved by him on 2026-11-07 ("Those are all top of my head ideas"). Idearium's ready queue listed it first, the
# coder ran it without reading its status, and the build moved it to IN PROGRESS. The queue offering a shelved phase is a fault to map.
# His second sentence, checked against Clear Glass's chat ledger (lib/chat-ledger-client.js), not answered from memory:
#   - gemini: 1 chat, updated 09:10:57, the user turn "Your task (step 1, attempt 13): Write ONE file: scripts/tree-…" and an assistant turn of
#     8,473 characters. The DOM mutator did stream Gemini's reply live. The run's record says gemini was "provider-down" and credits claude,
#     whose tab was on its sign-in page with no account. Which agent's text became the file is NOT settled: to trace before it is claimed.
#   - chatgpt: 0 chats in the ledger. The stream held nothing for it, so 0.60.494's hook would not have saved that job.
#   - by design (0.39.278, his "guardian is polling, but it shouldn't be, live streams the dom mutation live to the download manager") the
#     ledger is the live layer and a .response is written per settled version. A job's own completion still comes from the userscript's
#     watch (findResponseEl, 180 s), with the stream as a fallback. Making the stream the job's first source is not built: its own phase,
#     Guardian's and Clear Glass's, to map with him.

# ── ADDENDUM 2026-11-11 (0.60.495) — the live stream is the first source of a job's answer (his) ──
# James, 2026-11-11: "also the .response. dom mutator is supposed to stream live." · asked whether to make the live stream the first source of a job's reply: "Yes, build it"
# Side by side: (a) Guardian listens to Clear Glass's ledger for each job (a new listener between two systems, and the ledger has no event
# stream today: it would be a poll); (b) the stream the page's observer already sends Guardian per job (GUARDIAN_CHUNK, source transcript,
# generating) completes the job. (b) taken, by his axioms: §8.6 what exists is used, §16.4, §5.10 no new crossing; and it is not a poll.
# Built in guardian/lib/ncp-handler.js: settle 8 s (GUARDIAN_STREAM_SETTLE_MS); the job keeps streamFull, streamGenerating; the tab's "no
# reply element" completes from the stream first, then the ledger (0.60.494), then fails as before. Proof: NCP-020, NCP-021, NCP-022; 10/10.
# Guardian's code, recorded here because the build pipeline found it; its own map (0.39.278's phase) to be addended when found.
# Not proved on a live job. Open, from his screenshots: ChatGPT's tab signed out though labelled "as ChatGPT 1" (31 cookies restored); its
# reply was a tool call ({"name":"idearium.code_map.tool",…}) that nothing read; Google's "Couldn't sign you in — This browser or app may
# not be secure" inside Clear Glass: his sign-ins are his, and the coder does not work around a provider's sign-in check.
# Also open: Clear Glass re-injects Claude's userscript every minute while its tab is on the sign-in page (15 times in 15 minutes, seen).

# ── ADDENDUM 2026-11-11 (0.60.496) — PC8 expanded: a step that holds for him, instead of failing (mapped before code) ──
# James, 2026-11-11, asked what now and shown the order (commit; the pipeline holds for his verdict; the proof on Gemini; COS restarted; the stale contract): "Do it"
# The gap, from runs aaa327d9 and 5047dbb3: seven steps met, then `evidence` failed the whole run on a phase nothing can check. His rule of
# 2026-10-26 (GV_D2): "the gate doesn't wait for me to accept it or not before it fails."
# What exists, read first (§8.6): the engine's pause and continue (PC8 slice b, 0.60.484: POST …/pipeline-runs/:id/pause|continue, `cos pipeline
# continue`, the tab's Continue button); a task's onFail (stop | continue); Idearium's verdict route (GV2) for a run RAID held.
# Side by side: (a) a new step type or route that waits on Idearium for his verdict (a long request held for hours, or a poll); (b) the
# task's own onFail gains `hold`: a step that cannot pass pauses the run with its reason, stays waiting, and is asked again when he
# continues. (b) taken, by his axioms: §8.6 (pause and continue are used, nothing new beside them), §5.10 (no new crossing: COS's engine
# learns nothing of Idearium), §1.2 (the reason is said on the run), USER_AUTONOMY (the verdict stays his; the engine only waits).
# To build, JavaScript changed in place (the engine stays JavaScript until CIE13):
#   - lib/automation/pipeline.js: onFail `hold`; the run is paused by the pipeline, naming the step and why; continue asks the step again.
#   - idearium/api/index.js: POST …/phases/evidence { phase } answers ok for a phase already done (his acceptance closed it), saying so.
#   - idearium/pipelines/idearium-build.pipeline: `evidence` holds.
#   - cos/ui/automation/engine.js: a held run shows which step waits and why, beside Continue.
# Limit, said: a held run lives in COS's process; COS restarted, the hold is gone and the run is retried from its step (slice b's retry).
# Built 0.60.496 as mapped above. Proof: tests/modules/test-pipelines.test.js PL-03b; 6 of 7 (PL-06 "Clear Glass host exited", not looked into).
# NOT proved live: the running COS holds the old engine (its restart is his); Idearium, restarted by the coder for the evidence answer, was
# held by COS at waiting-memory (6 to 9% free, floor 10%) and was down when this was written. No pipeline run was made on 0.60.496.
# Open: his acceptance is still two acts (accept the phase in Idearium, then Continue): one act that carries his words to the verdict is his
# to ask for. A held run does not outlive a COS restart.
# After, the same day: James, "Firefox Closed." Free memory 11.3%, COS started Idearium by itself. The evidence answer is proved live
# (IN0_baseline: already true, done, nothing left to judge). The hold is still not live: COS is not restarted.
# ── ADDENDUM 2026-11-13 — his: the pipeline systematizes; make it visual, editable, debuggable, optimizable (PC4 and PC8 expanded; preview first) ──
# James, 2026-11-13: "pipeline is meant to systematize things. make a visual aspect for pipelines. debugging, workflow optimization and automation,
# coding chunk by chunk, like making it all visual, editable, debuggable, optimizable" · earlier the same day: "can't you use the pipeline recursively?
# like each step to break down ideariums processes? like litterally the pipeline can be used for way too much i feel like? would that optimize
# performance?" · "then we should use .chunks as steps" (a step is a .chunk: docs/2026-10-20-substrate-...-phasemap.spec addendum 2026-11-13).
# Read the same day: COS's Pipelines page (cos/ui/pipelines, PC1 0.60.454) draws a pipeline's boxes by its DAG, read-only. PC4 (the canvas) is
# OPEN; the canvas is ERAVOS's (PC_D10, his), not a copy in Nexus; his 2026-11-08 order: the canvas PREVIEW shown to him before any UI.
# The four views he names, as the coder reads them onto the phases that own them (to confirm with the preview):
#   - visual + editable: the canvas (PC4) — boxes, wires into hooks, a box opens into its own canvas (recursion, PC2); editing writes the
#     .pipeline node first (cos/pipeline from_erv), the canvas never holds the truth.
#   - debuggable: each box shows its last run — status, its error as written, its input and output, the gate's verdict and the gap it found
#     (PC_D3); a failed box can be retried from there (PC8 slice b, built).
#   - optimizable: each box's delta against its baseline (PC8 slice a, built: a delta and a baseline per step), the slowest box marked; a box
#     reused by hash shown as reused (the chunk-as-step reading: exact reuse, crystals by count).
#   - coding chunk by chunk: a build box opens into its chunks (the .chunk nodes of the phase it builds), each chunk a box with its rung
#     (derive, template, model: CIE-EG deterministic_first) and its tests.
# First real run to show: SW7a's build request (2026-11-13): context met, dag met after Idearium's snapshot was refreshed, build failed twice
# (Idearium out of its 1 GB heap at 09:15; then the request timed out while the build was started anyway and went stuck at 10:22).

# ── ADDENDUM 2026-11-13 (0.60.517) — PC8: every pipeline in Nexus reaches the Automation tab ──
# James, 2026-11-13: "also all pipelines in nexus need to be here." His tab showed 0 after an import that said "imported".
# Found on a real COS and Idearium (sandbox): COS's call cut a system's answer at 4,096 bytes, Idearium's pipeline is 5,704, its JSON broke
# and the sync skipped it silently; the sync ran once, before the systems answered; the tab read its list once. Built: read whole (4 MB),
# a skipped pipeline named; the sync also on a source system's spawn, resume or beat in COS's ledger (PR6: heard, not polled) and on his ask;
# the tab's Sync, what the last sync read, the list re-read from the stream; `pipeline-sync` in COS's console. Proof: test-cos-hub HB-10 in
# Clear Glass; the sandbox run (the sync followed Idearium's first beat, 9 steps imported). Clear Glass's pipelines not proved live.
# By the axioms: §8.6 (the sync and the sources existed; nothing new beside them), §1.2 (a skip is said), PR6 (no polling).

# ── ADDENDUM 2026-11-13 (0.60.520) — PC11 built: an attempt that never reached its agent teaches nothing ──
# James, 2026-11-13: "yes. then the highest leverage. ollama can can now run the pipeline". The 11-11 open item (3), the stale contract's cause:
# lib/pipeline-routing.js classify() now reads "nothing was sent", "no-answer", "provider-down" and Copilot's door unreachable as provider-down
# (transient), not unknown (which contract-gates.js filed as capability). Proof: PR-05b, GT-01b; the suites around it green. Contracts already
# carrying such a skip list keep it (the 11-11 one was archived by hand).

# ── ADDENDUM 2026-11-13 (0.60.521) — PC8: the framework trial as a COS pipeline, on Ollama, with a benchmark ──
# James, 2026-11-13: "we have ollama now. lets leverage that. test, benchmark, run the trial in the docs folder. clearglass pipelines, raid
# pipelines, idearium, all of them in cos." cos/pipeline/pipelines/framework-trial.pipeline (shipped; imported by the sync): api steps on the
# trial screen's routes, one problem per step through Ollama, a hold for his blind scores (onFail hold, 0.60.496), score, benchmark. trial.js
# fixed in place (Windows-safe answer names; blind read Ollama answers), --problem and bench.jsonl added. Proof: run whole in COS against a
# stand-in Ollama; test-framework-trial-deploy 5/5 (A6). Clear Glass's pipeline routes checked against the sync's shape. "raid pipelines":
# RAID has no .pipeline files or pipeline route; its readings asked (his).

# ── ADDENDUM 2026-11-13 (0.60.522) — PC12 mapped; slice a built: RAID's contracts are pipelines in COS ──
# James, 2026-11-13: "both. each step of any pipeline. thats the point. i want all pipelines managable, orchastratred, and programmable in cos.
# all of them." · "i want raid to be the hub that all systems run througj". Built: Cortex's list route and each gate's depends_on in its view;
# cos/pipeline/contract.eg (a contract → a pipeline, each gate a step asking RAID to check it); the sync's convert; a gate's reasonAt. Proof:
# a stand-in Cortex with Cortex's real door, run from COS, held with RAID's own reason, done after evidence and Continue.
# Open: slices b-d; his "raid to be the hub": readings asked (RAID decides every system's work · every call between systems passes
# through RAID · RAID moves into COS).

# ── ADDENDUM 2026-11-13 (0.60.526) — PC13 built: his request, built by the pipeline ──
# James, 2026-11-13: "need the pipeline building all of my requests." his-request.pipeline (intent → a phase HR<n> → idearium-build as a step →
# told); `request <words>` and `request answer <run> <gap> <answer>` in COS's console; Continue carries values; a gate names the open gaps.
# Proof: real Idearium to the intent step; a stand-in for the whole chain; PL-03c. Not proved: a real Ollama build (his machine).
# (Merged 2026-11-14 from claude/exciting-noether-lo55tr: its phases PC11–PC14 renumbered PC15–PC18, because main had built different PC11, PC12 and PC13 meanwhile.)
# ── ADDENDUM 2026-11-13 (map, after 0.60.514) — RAID the hub of every interaction (AE_D8 confirmed); every intervention a COS proposal; Ollama first (his) ──
# James, 2026-11-13: "And then we need to focus on the pipeline." · "Also, the proposals should run through the COS UI proposal system, like
# anything that needs intervention, not just in the supervisor, but in Iderium or RAID. And also, let's hook in RAID finally as the hub for all
# the interactions. Everything routes through RAID." · "let's find a Olama model, preferably abolished or obliterated [abliterated] ... And then
# we'll let's start using Olama instead. And then use Guardian if we have to."
# Census, read by the coder the same day (what waits for a person today, and where; none reaches COS's proposals, cos/manager/proposals.js):
#   - RAID, contract gates: a gate with awaitsPerson waits as `awaiting` (cortex/core/raid/contract-gates.js 625-697), answered nowhere in COS.
#   - RAID, officiator: a drop is parked after MAX_ATTEMPTS, tried once a day (cortex/core/raid/officiator.js parked()), read by hand.
#   - Idearium: a phase run held `awaiting-verdict` (idearium/api/index.js 2112; POST /api/repos/:uuid/phases/verdict), seen only in Idearium.
#   - Guardian: a job classified `needs-you` (login, captcha, rate limit, refusal; guardian/lib/job-retry.js 65), said in its own toast.
#   - The pipeline: a step `blocked` by a failed dependency (lib/automation/pipeline.js 284) and a held run (PC8 slice b: pause, continue, retry).
#   - COS itself: the supervisor's and the rules' held acts — the only kind that is a proposal now (MG18, SC4, 0.60.497 restart COS).
# RAID as the hub: AE_D8 (2026-11-09, "TO CONFIRM") and its 2026-11-10 words ("Raid the supervisor, load balancer, compartment router, agent router,
# the contract hub") are confirmed by "Everything routes through RAID." Built toward it: each COS request books one RAID contract (0.60.474);
# not built (named in AE_D8's addendum): a contract per compartment, RAID as the agent router (lib/agent-router is its own), the ladder's
# Ollama-first order chosen by RAID.
# The model: the abliterated catalog (ollama/abliterated-catalog.js) lists nothing past 9B because it sizes dense models; a mixture-of-experts
# model (DeepSeek-Coder-V2-Lite: 16B, 2.4B active) runs from RAM at a small model's speed, so the catalog's rule leaves out the best fit for his
# machine. Ollama's library has deepseek-coder-v2:16b (Q4_0, ~8.9 GB); no huihui_ai abliterated build of it was found on 2026-11-13; one on
# Hugging Face (gated, not huihui_ai) reports refusals 94/100 → 12/100, unverified. Which model is his, on his machine.

decisions_2026_11_13:
  PC_D15_raid_the_hub_of_every_interaction:
    status: "DECIDED 2026-11-13 by James (confirms AE_D8)"
    james: '"let''s hook in RAID finally as the hub for all the interactions. Everything routes through RAID."'
    chosen: >-
      Every interaction (a request, an agent's call, a held act, a verdict) is booked with RAID by its route (Cortex's, §5.15) before it runs, and
      RAID routes it: which agent (Ollama first), which compartment, whether it waits for a person. COS stays the front door and the glue (his,
      2026-11-10); RAID decides what and whether, COS does how and where.
    axioms: ["§5.2 everything routes through RAID", "§5.15 each system reached by its routes, swappable", "§9.1 RAID the one write authority for contracts"]
    still_his: "whether 'all the interactions' includes his own clicks in the UIs (booked as a person's act) or only agents' and systems' (the coder reads: all, a person's booked as by: person; to confirm)"
  PC_D16_ollama_first_guardian_if_needed:
    status: "DECIDED 2026-11-13 by James"
    james: '"let''s start using Olama instead. And then use Guardian if we have to." · "preferably abolished or obliterated" (abliterated)'
    chosen: "the ladder starts on a local Ollama model on his machine; Guardian's browser agents only when Ollama cannot (refused, too small, down); the model is his pick, abliterated preferred"
    axioms: ["§1.2 a fallback says why", "local and free first (his, 2026-10-19: \"ollama first\")"]

expanded_2026_11_13_hub:
  PC15_every_intervention_a_cos_proposal:
    status: OPEN
    layer: integration
    james: '"the proposals should run through the COS UI proposal system, like anything that needs intervention, not just in the supervisor, but in Iderium or RAID."'
    depends_on: [PC_D15_raid_the_hub_of_every_interaction]
    files: [cos/manager/proposals.js, cos/manager/server.js, cortex/core/raid/contract-gates.js, cortex/core/raid/officiator.js, idearium/api/index.js, guardian/lib/job-retry.js, lib/automation/pipeline.js, cos/ui/proposals/page.js, idearium/cli/route-commands.js]
    reuse: "cos/manager/proposals.js kinds (register verb with check and run, SC4); POST /api/cos/proposals; the census above"
    does: >-
      Each place that waits for a person holds a COS proposal by COS's route (by: system:<name>), with a kind COS registers whose run answers the
      owner by its own route: RAID's awaiting gate (verdict), RAID's parked drop (try now or drop), Idearium's awaiting-verdict (accept or
      refuse, his words carried), Guardian's needs-you (opened in its tab), a blocked pipeline step (retry or skip). The owner keeps its state;
      the proposal is the one place he answers. Slices: (a) RAID's two, (b) Idearium's verdict, (c) Guardian and the pipeline.
    proof: "a stand-in of each owner: its wait becomes one open proposal; take runs the owner's route and closes it; drop says why; the owner down is said, the proposal kept"
  PC16_raid_routes_every_interaction:
    expanded_2026_11_17_per_compartment: >-
      James, 2026-11-17, with his screenshot of Idearium's settings console listing every repo/compartment with its agent chips (nexus, ollama):
      "all of those settings should be in each compartments settings not in the global settings". A compartment's own agent and routing
      settings (who answers, its Ollama model, its route overrides, today Idearium's per-repo Agent tab and the console's repo list) belong on
      that compartment's own page in COS (the system's Configuration tab, cos/manager/system-config.js, beside Start at boot, Start on demand,
      Boot phase), each written to RAID per compartment; the global screen keeps only what is truly global (RAID's default policy). Slice b
      moves them there whole (migrate, not link: NX_D5).
    slice_a_built_2026_11_17: >-
      James, 2026-11-17: "i need ideariums settings to work better. this is meant to be in raid. all of the routing. so much of idearium is meant to be in the automation engine and raid." · "yes build it, then merge and push. then what gets this all moving. i need this working today." BUILT 0.60.555, slice a, RAID owns routing.*: cortex/core/raid/routing.js (the policy in Cortex's own data, cortex/data/raid/routing.json,
      every change a line in routing.ledger.jsonl); Cortex GET/POST /api/raid/routing and POST /api/raid/routing/import; Idearium's config
      (idearium/lib/config.js) lays RAID's copy (its mirror, idearium/data/raid/routing.mirror.json) over its three layers for routing.* as a
      fourth, 'raid', and sends every routing write to RAID through the outbox; Idearium hands RAID its current values once when RAID has none,
      then reads RAID's every minute. Idearium's Settings → Routing & fallback screen works as before, now on RAID's values. Cortex down: the
      mirror stands. Proof: test-raid-routing RR-01..04; test-pipeline-routing 20/20, test-settings-console 5/5, idearium-agent-routing 10/10,
      test-mcof-config-gate 14/14 (test-model-door MD-04 and test-config-governance 7 fail before and after, said). Not in slice a, said: the
      learned outcomes still kept by copilot's door; copilot's door still reads the policy its caller hands it (now RAID's); the 0.60.552
      officiator options not yet folded into routing.*; the screen not yet in COS (slice b).
    expanded_2026_11_17_copilot_is_a_hat: >-
      James, 2026-11-17, asked whether RAID should be in charge of routing and intent routing, after copilot (idle-stopped) took the route to
      Ollama down with it: "copilot is meant to be a hat that any agent casn wear". Corrects the coder's "copilot goes back to being an agent"
      (said the same turn, kept §0.3). Today copilot is a whole system (copilot/server.js :3750): it routes (lib/model-door.js /api/route),
      delivers (its Ollama backend, /api/prompt), runs the tool loop and holds the chat. His model splits it by owner:
        - the persona: a .hat in the hat forge (lib/hat-forge.js; lib/hat-seed.js seeds six today, no copilot), worn by whichever agent RAID
          picks (a local Ollama model or a browser agent), like the_officiator;
        - intent and route: RAID's (PC_D15, RL_D1), the model door's policy, breakers and learned order moved into it, not rebuilt;
        - delivery: RAID's one door (the Ollama bridge through lib/ollama-port.js, guardian's NCP for browser agents);
        - the chat surfaces (the TV shell's copilot button, the floating menu): an input to RAID with the copilot hat asked for.
      So no single system's outage takes the route down (§5.15.3), and "copilot" works with any agent. Where the tool loop (the agent runtime
      a hatted agent runs in) lives is his to say: the coder's reading is RAID's delivery, run in the request's compartment (to confirm).
    expanded_2026_11_17_ui: >-
      James, 2026-11-17: "no. i dont do cli. im not trying to remember all that. idearium already has the ui for this, which needs to migrate to cos automation pipeline and workflow canvas." Who answers (ollama, copilot, a guardian agent, claude-code) and the Ollama model are set today per repo in
      Idearium's Agent tab (idearium/ui/js/agent-options.js, POST /api/repos/:uuid/agent/settings, lib/repo-agent.js). With RAID the bridge,
      they become RAID's preferences per intent (its tunables) and their screen moves to COS's Automation tab, beside the pipeline and on the
      workflow canvas (cos/ui/automation/): set where the work runs, for every pipeline's agent steps. Idearium's Agent tab reads the same
      settings by RAID's route until it is retired (§0.3, archived not deleted).
    expanded_2026_11_17_routing: >-
      James, 2026-11-17: "look at idearium, it has all of this. also in clearglass the element engine." Read: Idearium already has the full
      routing and fallback options in one screen, Settings → Routing & fallback (idearium/ui/settings.html renderRouting, GET /api/routing,
      POST /api/config routing.*): which agent plans and which codes each chunk, the fallback chain, the breakers, the accounts per provider
      in order, the Ollama models, the learned ladder, Emerge first. That screen and its routing.* keys are what PC16 moves to RAID and COS
      Automation, whole (reuse, §8.6); RAID's officiator tunables of 0.60.552 (officiatorAgents, officiatorFallback) fold into the same keys
      rather than standing beside them (§10.3, one truth). The per-repo Agent tab stays the override for one repo.
    files_2026_11_17_ui: [cos/ui/automation/page.js, cos/ui/automation/engine.js, cos/ui/automation/canvas.js, idearium/ui/js/agent-options.js, lib/repo-agent.js]
    expanded_2026_11_17_lifecycle: >-
      James, 2026-11-17, giving the request lifecycle whole ("input into nexus goes to raid … raid decides what to do with each request … WE need a huge document for all of this, a map keep it all logged and referencable.").
      And before it: "wouldn't raid be the bridge?" · "yes but look at the nodes." (RL_D1 of raid/spec/2026-11-17-raid-request-lifecycle-phasemap.spec). RAID decides AND delivers: one door knows each
      agent's kind (lib/agent-reach.js KIND: the local bridge for ollama/mistral, guardian's NCP for browser agents); his preferences and the fallback per intent
      are RAID's tunables; callers stop choosing. The officiator's 0.60.552 switch and officiatorAgents move into RAID (replaced, not duplicated); copilot/lifeline.js
      _tryOllama/_tryGuardian become RAID's delivery, not a caller's. First in the lifecycle's build order (L9).
    status: OPEN
    layer: integration
    james: '"Everything routes through RAID."'
    depends_on: [PC_D15_raid_the_hub_of_every_interaction, PC_D16_ollama_first_guardian_if_needed]
    files: [cortex/core/raid/contract-v2-door.js, cortex/core/raid/index.js, lib/agent-router.js, lib/pipeline-routing.js, cos/pipeline/index.js, cos/manager/server.js, idearium/api/index.js]
    reuse: "AE_D8's built half (one RAID contract per COS request, 0.60.474); lib/pipeline-routing.js ladder (Ollama smallest first, then the chain); RAID's packet, split and budget"
    does: >-
      RAID answers 'who does this' for every agent call: the ladder (Ollama first, PC_D16) moves behind RAID's route, so Idearium, COS's pipeline
      and copilot ask RAID instead of choosing; each call is booked on its contract, with the agent RAID picked and why. A census of every
      agent call that bypasses RAID comes first (slice a), then each caller moves (one slice per system).
    proof: "the census as a test (a call outside RAID fails it); a stand-in Ollama refused moves to Guardian, said, on the contract"
  PC17_the_model_fits_by_what_it_runs:
    status: OPEN
    layer: backend
    james: '"If we can squeeze enough, I could do a DeepSeek V2 16B quantisized ... 4K context, since Nexus is holding most of the context" · "the quanticized one is what I''m talking about."'
    depends_on: [PC_D16_ollama_first_guardian_if_needed]
    files: [lib/resource-monitor.js, ollama/abliterated-catalog.js, tests/modules/test-model-fit-ladder.test.js]
    does: >-
      fitsModel counts what the GPU holds (the card's free memory) and not only free RAM; the catalog sizes a mixture-of-experts model by its
      file (memory) and its active parameters (speed), so a 16B with 2.4B active is listed for his machine.
    proof: "MF tests: an 8.9 GB model on 4 GB VRAM and 9 GB free RAM fits; the same with 5 GB free RAM does not, saying both numbers"

# ── ADDENDUM 2026-11-13 (map) — Ollama baked into COS: COS runs the server, Ollama's own app retired (his) ──
# James, 2026-11-13: "Can we just replace the fucking Olama default application and just bake fucking Olama into cos? I'm fucking sick of the
# Olama. Have it use any that's on my pc. Fallback to any other?"
# Read first: Nexus's ollama system is a bridge only (ollama/server.js, :3749, compartment.json runtime.process "ollama-bridge"); the server it
# talks to (:11434) is started by Ollama's own Windows app (its tray and its Startup entry), outside COS. COS's supervisor already runs a second
# process per system (runtime.processes, MG15a) and picks a binary from cmdCandidates, but appends .cmd on Windows (made for electron), so
# ollama.exe needs its own lookup. Nothing in COS starts, adopts or stops `ollama serve` today.
expanded_2026_11_13_ollama:
  PC18_cos_runs_the_model_server:
    status: OPEN
    layer: backend
    james: '"replace the fucking Olama default application and just bake fucking Olama into cos" · "Have it use any that''s on my pc. Fallback to any other?"'
    depends_on: [PC_D16_ollama_first_guardian_if_needed]
    files: [ollama/compartment.json, lib/cli/compartments.js, cos/manager/supervisor.js, ollama/lib/model-inventory.js, cos/manager/proposals.js, idearium/cli/route-commands.js, tests/modules/test-cos-model-server.test.js]
    reuse: "runtime.processes (a system's second process, MG15a); the supervisor's start, restart and circuit; MG35b's adopt-what-already-answers; COS proposals for acts on his machine (PC15)"
    slice_a_2026_11_14: >-
      James, 2026-11-14: "We need the highest leverage, that gets me closer to cutting depende on you and using it the pipeline to build nexus.
      Vital. The pipeline. Focus on that." His own words for this slice, 2026-11-13: "Have it use any that's on my pc. Fallback to any other?"
      Found: the build's ladder leaves an Ollama rung off when its model is not installed (lib/pipeline-routing.js present, §HP3), and the
      bridge calls the default qwen2.5-coder:7b, which his PC's log of 2026-11-14 shows missing. So the pipeline's Ollama rung never runs on his
      PC and the build climbs to the paid agents. Slice a: (1) present() puts the best installed model in place of a missing one (a coder
      model first, then the order Ollama lists), said on the run as swapped, and skips only when nothing is installed; (2) the bridge's one
      door (ollama/lib/ollama-client.js callOllamaRaw) does the same for every caller (copilot, the chunk builds), said in its log. Changes
      existing JS, no new file (§17.13).
      files: [lib/pipeline-routing.js, idearium/api/index.js, ollama/lib/ollama-client.js, tests/modules/test-ollama-uses-what-is-installed.test.js]
      proof: "a ladder naming a missing model runs on an installed one and says which; with nothing installed it is skipped as before; the bridge's call for a missing model goes to an installed one"
    does: >-
      The ollama system declares a second process, the model server: `ollama serve`, the binary found on his PC (PATH, %LOCALAPPDATA%\Programs\
      Ollama, Program Files; the first that exists, named), with his models where they already are (OLLAMA_MODELS unset = his ~/.ollama). COS
      starts it with the ollama system, restarts it on a crash, and stops it with COS. A server already answering on :11434 is adopted, never a
      second one started. Retiring Ollama's own app (its tray process and its Startup entry) is a proposal he takes, never done silently.
      Fallback, as read (to confirm): no Ollama binary → another local server that answers (LM Studio :1234, llama.cpp :8080, both
      OpenAI-shaped) → Guardian's browser agents, each fallback said.
    proof: "a stand-in binary: found and started; an answering :11434 adopted, nothing started; a crash restarted; no binary refused and the fallback named; the app's retirement only as a proposal"

# Answered the same day (his, to three questions):
#   - the fallback: "Other local, then Guardian" — no Ollama → another local server that answers (LM Studio, llama.cpp) → Guardian, each said.
#   - the language: "Emerge only" — the lookup and the start are written in Emerge, not JavaScript (his 2026-11-07 rule, applied).
#   - Ollama's own app: "No. Let’s build our own with emerge. Completely ours." — two readings, his to choose (PC_D17).
    expanded_2026_11_24_scaling_by_the_queue: >-
      His words (2026-11-24): "its dumb you cant set that per model, but we could right? like if we need the 16b, change the setting back to 1
      or 2 depending on the queue then back when its the 3b, like dynamically scaling?" · "lets do it. you think raid?" · "integrating and
      creating out own backend for ollama out of emerge would be nice if it ran smoother, and we had more control over it like with the rewind
      engine or flight recorder like idearium". Found that day: the 16b (11 GB of 16) and the 3b loaded together froze his PC; a running job
      could not be stopped. Ollama reads OLLAMA_NUM_PARALLEL and OLLAMA_MAX_LOADED_MODELS only at its start.
      Owners (§5.9-§5.16): the Ollama system reports its queue (by model) and what is loaded, through its own routes; RAID decides the mode
      (routing is RAID's, PC16); COS applies it, restarting the model server with that mode's settings (COS supervises processes; an act on his
      machine is a proposal until he allows it, PC15).
      Modes are settings, additive (his rule 2026-11-24: settings for the dynamic and additive): "3b swarm" (NUM_PARALLEL 3, MAX_LOADED 1),
      "16b solo" (NUM_PARALLEL 1, MAX_LOADED 1), more as he adds them, each with the free memory it needs. Slices: a) the bridge: a big model is
      asked with keep_alive 0 and free memory is checked before it loads (no restart); b) the queue by model and the jobs grouped, so the walls
      of one model run together (his "batch and inject a bunch in one go"); c) RAID's choice of mode from the queue and the memory; d) COS
      restarts the model server in that mode, after the running jobs finish; e) the backend in Emerge (PC_D17) with its flight recorder and
      rewind for every model call (ollama/lib/tape.js replays calls today).
      His words: "we could dynamically scale that up also couldn't we? hooked into the resource manager? not polling unless its to scale?" The
      trigger is COS's resource manager (Resources, /api/cos/usage): memory pressure and the queue changing are events, and the mode changes on
      them; nothing polls while it runs; only a switch checks, to confirm the memory is back before the next model loads. Slice a, built
      2026-11-24: the bridge reads each model's size from Ollama (details.parameter_size), not only its tag, so a big model with no size in its
      tag is unloaded when it answers (the 16b's tag had none: kept 30 min, his PC froze).
      Proof: with the 16b needed by a wall, the PC does not freeze (free memory stays above the mode's floor), the 16b group runs, and the 3b
      swarm comes back by itself.
decisions_2026_11_13_model_server:
  PC_D17_our_own_model_server_in_emerge:
    status: "DECIDED 2026-11-13 by James: reading a, widened to an inference supervisor in Emerge, Ollama its first backend (see the addendum after)"
    james: '"No. Let’s build our own with emerge. Completely ours." · "Emerge only" · "Other local, then Guardian"'
    readings:
      a_the_manager: >-
        Ours replaces Ollama's APP: finding models on his PC, starting, adopting and stopping the server, loading and unloading, serving
        Nexus's ladder, in Emerge, in COS. The inference itself stays a binary that is already on his PC (ollama or llama.cpp), run as a
        process. Weeks, not months; lands on PC18 as written.
      b_the_engine: >-
        Ours replaces Ollama ENTIRELY: an inference engine written in Emerge that reads a GGUF file and runs the model (quantized matrix
        multiply, attention, mixture-of-experts routing, the tokenizer). Emerge compiles to x86 by syscalls with no libc and has no GPU access,
        so it runs on the 3700X alone: a 2.4B-active model is feasible on CPU only with SIMD kernels Emerge does not have yet. Months; a project
        of its own (its own map), and the GTX 1650 unused until Emerge reaches the GPU.
    coder_recommends: "a first (it is what makes Ollama's app unnecessary now); b mapped as its own project after, if he wants it"

# ── ADDENDUM 2026-11-13 (map) — PC_D17 decided: an inference supervisor defined in Emerge, Ollama its first backend (his) ──
# James, 2026-11-13, choosing between "our own manager" and "our own engine": "YES. You’re talking about building the supervisor itself in Emerge,
# not JavaScript. That is a substantially different proposition. And potentially a better fit for Nexus. ... you define the supervisor in Emerge as
# a system of processes, conditions, constraints, routes and executable operations. ... * Detect whether Ollama is running. * Inspect available
# models. * Receive inference requests. * Evaluate resource availability. * Queue or dispatch requests. * Monitor execution. * Recover from
# failures. Each operation becomes an Emerge-defined process. ... Ollama becomes just one backend implementation. You could eventually build the
# same supervisor around llama.cpp, another local inference runtime or even a remote inference service. Emerge defines the management logic. The
# backend performs inference. One important caveat: Emerge still needs mechanisms to interact with the operating system, HTTP interfaces and
# native executables. ... I would investigate building this as a complete Emerge-defined inference supervisor, with Ollama as its first backend,
# rather than making an Ollama-specific controller. That would test Emerge’s ability to build an actual reusable infrastructure system."
# PC_D17: DECIDED, reading a (the manager, not the engine), widened by him to a backend-agnostic inference supervisor. Inference stays a backend's.
# What Emerge has for it, read the same day (emerge/emerge/lang/runtime.js, native/rt.eg): proc_start, proc_wait, proc_wait_ms, proc_signal,
# proc_run; read_file, write_file, path_exists, is_dir, list_dir, make_dir, move_path, remove_path. Not there: an HTTP client or server, sockets,
# environment variables, the platform's name. Native emerge.exe is Linux (syscalls); on his Windows machine Emerge runs interpreted (eg.js on
# node), and a Windows PE is a milestone only (native/milestone.eg). So, his caveat in the tree: the OS, HTTP and native executables.
# The other angle, before calling HTTP a blocker (his rule, 2026-11-07): Ollama's own CLI answers detect, inventory and load without HTTP
# (`ollama ps`, `ollama list`, `ollama run --keepalive`), all by proc_run; HTTP is needed only to serve requests and to stream a reply. Slices
# a-c use the CLI; d needs the door; the gaps go to CIE14 (gaps found while coding).
    decided_2026_11_24_its_home_and_engine: >-
      DECIDED 2026-11-24 by James. Asked: its home (a system of its own / inside the Orchestrator / inside COS) and its engine (llama.cpp's
      llama-server directly / Ollama underneath). His words: "lets get ollama replaced? into the orchastrator? like i want it to be ours." · "yes
      yes yes/ like i want as much control over ollama as possible, hook into the rewind engine." · "its making me want to say no so we can be
      soverein but the per model control is making me want to say fuck yes." Read as: a system of its own (supervised by COS, RAID routes to
      it, the Orchestrator and Co-pilot call its routes), driving llama-server directly. Sovereignty kept by the axioms: an external dependency
      is a plugin (the core emits a gate, one plugin speaks to the outside engine). Ours, in Emerge: the supervisor (models, modes, memory, the
      queue, stopping a running job), its routes, its ledger, and the flight recorder and rewind of every call (Idearium's rewind engine and
      flight recorder, hooked in). Backends as plugins: llama-server first (one server per model: its own parallel slots, context and memory,
      the model files already on his PC), Ollama second, an engine of our own later. Ollama's app is no longer needed once the first plugin runs.
      After SB1 (the proof), his order. His word the same day: "do it."
    settings_2026_11_24: >-
      His words (2026-11-24): "I want cos to have full extensive settings for all of this. Then we can hook it into the gates. Way too much we can
      do with this." · his rule the same day: "hardcoded earns its place. settings are for the dynamic and additive ... anything that i would
      have to manually change in code that should be mapped to a setting, or option." Owner: the inference system's own settings (its data, its
      routes, §5.9), shown in COS under Systems > inference (SC29: each system's own settings, read from its contract). A gate reads them by
      reference, never copies them. Preview first (his rule), then built. The settings, by group:
      Engines: the backend plugins in order (llama-server, Ollama, more as added), each engine's path candidates, the model stores to read.
      Models (one card per model found): on or off; port; slots (requests at once); context; GPU layers; threads; stays loaded or freed after
      answering; the memory it may take; the intents it serves (generating/coding, speccing/mapping, complex reasoning, debugger/adversarial,
      copilot/orchestrator: his intent map, a drop-down of every installed model).
      Modes (additive): a name, the models and their slots, when it is chosen (the queue, a wall, his pick), the free memory it needs.
      Memory: the floor never crossed, what to do near it (hold the job, free a model, switch the mode), events from COS's resource manager.
      Queue: timeouts (first token, whole answer), retries, a job whose run is gone is stopped, batch size (pieces sent in one call).
      Ladder and walls: per intent, the models smallest first; what counts as a wall (the breakdown exhausted); temperature per try.
      Recorder and rewind: every call recorded (prompt, tokens as they come, timing, the model's settings); how long kept; the engine's slot
      save for rewind; replay without a model.
      Gates: per gate kind, its intent, mode, limits and brief size, so a gate is set from COS, not from code.
      Corrected 2026-11-24 (his: "Remeber no coupling", with ChatGPT's read of cos/manager/resources.js, checked in the code): COS already
      has the resource manager (per compartment, three layers: defaults, the system's declaration, his overrides; heap at spawn; priority
      lowered and restored under pressure, RAID-approved through lib/raid-port.js, fail-closed; a learned memory baseline; RSS watched, CPU
      share not enforced, both said). So the Memory group is NOT a second manager: inference/ declares its needs in its compartment.json and
      COS's resource manager accounts for it like every compartment, extended with what it lacks: VRAM (none today), a model's memory budget,
      admission (a job waits when its model would not fit), per-inference telemetry. The manager samples on a timer (sampleMs); by his rule
      pressure becomes an event (SB2's pulse), the timer the fallback. No coupling: inference/ never requires COS; COS supervises it by its
      declaration; RAID approves through its port; gates reach it by its routes; the engine is a plugin. Before Ollama is retired (g), ours is
      benchmarked against the Ollama path on the same pieces (time, passes, memory), and passes.
    slices_2026_11_24: >-
      The system is inference/ (a name of the coder's: his to rename). a) BUILT 2026-11-24: inference/models/models.eg reads the models on his PC from
      Ollama's store (manifests to GGUF blobs: name, file, bytes) and finds the engine (llama-server, the first candidate that exists);
      inference/test/models.test.eg 4/4 on a fixture store; on his PC it found the 3b (1.9 GB), the 16b (10.4 GB), the 30b (18.6 GB) and
      Ollama's llama-server.exe (llama.cpp's options: -m, --port, -np slots, -c context, -ngl GPU layers, --slot-save-path). b) start and stop one
      llama-server per model, its slots, context and GPU layers as settings per model, free memory checked before it starts; c) its routes (the
      OpenAI-shaped chat and completion the bridge speaks, models, load, unload, stop a request), a compartment.json so COS supervises it; d) every
      call in its ledger and flight recorder (prompt, tokens as they come, timing, the model's settings) and rewind (replay from the record;
      the engine's own slot save and restore); e) RAID routes to it, the bridge's ladder asks it first, Ollama the second backend plugin; f) the
      modes (3b swarm, 16b solo) on the resource manager's events (PC18's scaling); g) Ollama's app retired, a COS proposal.
expanded_2026_11_13_inference_supervisor:
  PC18_cos_runs_the_model_server:
    status: OPEN
    expanded: "2026-11-13, PC_D17 (his): an inference supervisor defined in Emerge, Ollama its first backend; replaces Ollama's app"
    files_added: [cos/inference/supervisor.eg, cos/inference/backend.eg, cos/inference/backends/ollama.eg, cos/inference/backends/llamacpp.eg, cos/inference/test/supervisor.test.eg, cos/manager/inference-door.js]
    slices:
      a_the_backend_contract: "backend.eg: what a backend is — detect, models, load, unload, infer, health, stop — as Emerge records and processes; a stand-in backend passes it"
      b_ollama_detected_and_started: "backends/ollama.eg: the binary found (candidates by path_exists), a running server adopted (`ollama ps` answers), else `ollama serve` started by proc_start, kept by pid; needs env and platform (CIE14 gap, said)"
      c_models_and_fit: "inventory by `ollama list`; fit by memory (PC17's rule in Emerge: RAM, the card, active parameters)"
      d_requests: "receive, queue and dispatch inference requests with constraints (one model loaded at a time on a 4 GB card; a request over budget waits or falls back); served through COS's door (the JS host as cos/pipeline already is, until Emerge has sockets)"
      e_monitor_and_recover: "a crash restarted with backoff; a hung request timed out and said; a server that stops answering adopted again or restarted"
      f_fallback_backends: "llama.cpp's server and any OpenAI-shaped local server, then Guardian (remote), each fallback said (his: Other local, then Guardian)"
      g_ollamas_app_retired: "a COS proposal (PC15) to stop Ollama's tray app and remove its Startup entry, once b runs on his machine"
    proof_added: "supervisor.test.eg on a stand-in backend: detect, adopt, start, crash and restart, over budget waits, fallback said; then his machine, Ollama's app closed, Nexus's ladder answered by COS"

# ── PINNED 2026-11-13 (his idea; not mapped, not built) — a model of our own: a base model trained on Emerge and his framework, as Nexus's copilot ──
# James, 2026-11-13: "Also huge idea to put a pin in. What if we load a base model for emerge and the framework to train completely for nexus as
# the copilot"
# Context, the coder's, for when it is unpinned: the inference supervisor (PC18) would serve it as one more backend. What there is to train on:
# Emerge's own sources, examples and tests (lang/, cie/), every .phase and map, his framework (docs/innovation-toolkit*.md, FRAMEWORK-THREADS),
# his words (docs/his-words). Small for training a model from nothing; a fit for adapting a small base model (LoRA). On his machine a 4 GB GTX 1650
# can adapt a model up to about 3B, slowly; a rented GPU for hours is the other way. Open, his: "base model" as a pretrained small model adapted
# (the coder's reading) or a model trained from nothing; and what "completely for nexus" excludes. A prediction goes in FRAMEWORK-THREADS before any run.
pinned_2026_11_13:
  - "a base model trained on Emerge and his framework, completely for Nexus, as the copilot (his, 2026-11-13); after PC18, unmapped"

# ── ADDENDUM 2026-11-13 (map only, merged 2026-11-14) — his: the remote control as a COS module, and an assistant that navigates with him ──
# James, 2026-11-13: "like can we decompose the claude application for windows and make a remote control module for cos? also cos needs a
# completely ai assistant that can navigate with the user, look at the remote control spec that comes from the nexus nerve, interaction field,
# tv ui, etc."
# Read the same day: cos/spec/remote-control.spec (PC10, specced 2026-11-11 from his Nerve, interaction field, ClearDriver) is that module's
# spec; of its five modules only PC9's desktop-driver.js exists (desktop-field.js, overlay.ps1, remote-control.js are not written). PC10 is held
# behind his PC_D13 ("so pipeline working needs to happen. then cos optimized." · 2026-11-11: "Just map it. Maybe spec it. Then back to the high
# leverage. Can't get distracted"). Whether today's ask moves PC10 ahead of that order is his (RCA1_R2).
# "decompose the claude application": not done by the coder. Claude for Windows is Anthropic's program, not his or the coder's to unpack and
# copy; what it does that he wants (a session on one device seen and steered from another, acts approved by the person) is taken as behaviour
# to match, from what it shows on screen and its public documentation, and built from his own parts (PC10's spec). Said, not hidden (§1.2).
phases_addendum_2026_11_13_rca:
  RCA1_cos_assistant_navigates_with_him:
    status: "OPEN — mapped 2026-11-13; his readings first (do not guess)"
    origin: 'James, 2026-11-13: "also cos needs a completely ai assistant that can navigate with the user, look at the remote control spec that comes from the nexus nerve, interaction field, tv ui, etc."'
    depends_on: [PC10_our_own_remote_control]
    spec: cos/spec/remote-control.spec
    files: [cos/spec/remote-control.spec]
    requires: ["PC10's see, show, act, verify (the field and the overlay)", "a local model through Ollama (his 2026-11-13: \"now we can use ollama for the pipeline\"); measured on his PC the same day: huihui_ai/qwen2.5-coder-abliterate:3b, 61.66 tokens/s generating on one short run (44 tokens), 100% GPU"]
    does: >-
      An assistant inside COS that works on the screen with him: it reads the interaction field (numbered targets, not pixels), knows from Nerve
      where he is looking and what just changed, shows what it means on the overlay (the spotlight and its label), and speaks in COS's Console.
      It reaches every system's commands through each system's own door (SC10), never their files (§5.15). Nothing acts until he arms it (PC9).
    readings_to_confirm:
      - id: RCA1_R1
        question: '"navigate with the user"'
        reading_a: "it guides: it spotlights where to go and says why, and he clicks"
        reading_b: "it drives: it acts by number itself while he watches and can stop it"
        reading_c: "both, a switch per session: guide by default, drive when he arms it"
      - id: RCA1_R2
        question: "does this move PC10 ahead of PC_D13's order (the pipeline operable, then COS optimised)?"
        reading_a: "no: mapped now, built after PC8 and the canvas (his 2026-11-11 order stands)"
        reading_b: "yes: PC10 and this assistant are built next"

# ── ADDENDUM 2026-11-15 — PC4 expanded: the canvas imported into Nexus, blank (his); PC_D10 superseded in part ──
# James, 2026-11-14: "i want you to pull the canvas from the eravos canvas repo and remove the tools. make just the tools for nexus and the build
# pipeline" · asked where it lives, the three places side by side: "importing eravos' canvas. isolated from the repo and start blank and make the
# tools for nexus." This supersedes PC_D10's "I don't need a copy" (2026-11-08) for the canvas itself: Nexus now holds its own copy, by his word.
# Done (not released): cos/ui/canvas/ — ERAVOS's canvas/ at 0ace521 (3.48.3) unchanged, its tool-free core and dataflow folders, its schemas;
# tools/index.js loads core, dataflow, nexus; served by COS's cockpit server at /canvas/canvas/. Boots blank, no errors (Clear Glass's driver).
# Open: Nexus's tools (tools/nexus/): the Step box (ERAVOS's eravos.agents.step, the id COS's box.eg already writes into a .erv) and a Pipeline
# tool (COS's pipelines listed, one opened as boxes, run, each step's state live), shown to him first (PC4's prerequisite, his 2026-11-08).
# The older template copy, cos/archetype/eravos-canvas, is left as it is.

# ── ADDENDUM 2026-11-17 (0.60.559) — PC8: a busy Idearium no longer leaves Ollama off the ladder ──
# James, 2026-11-15: "need the pipeline working. like this is priority." (his standing priority; the RQ0 build of 2026-11-17 failed and was diagnosed on his machine)
# First error of build phrun-mwl8cat2-u6vu (21:55:35 UTC): the ladder left Ollama off, "ollama bridge unreachable: … GET /api/models timed out
# after 4000ms". Ollama's server.log answered /api/tags in 8 ms at that second; Idearium had missed its pulses (no beat for 20 s from 21:54:45):
# its own thread was busy and the expired 4 s timer ran before the reply. Everything after came from it: no plan, no test writer, a stall at
# verify-first (10 min, no agent calls), the watchdog's retry stalled the same way, contract-incomplete, retries used up, landed misreading the
# auto-retry note (fixed 2026-11-15 in his tree, not in main).
# Built: idearium/api/index.js _ollamaModels asks a timed-out probe once more (15 s); a refusal is unreachable at once. Proof: test-log-fixes
# LF-07 (fails on the old code). By the axioms: §1.2 (a skip says its true cause: a slow caller is not an absent Ollama), §8.6 (the probe kept,
# asked again), deterministic first (the local coder is not dropped on a timing artefact).

# ── ADDENDUM 2026-11-17 (0.60.560) — PC8: the 2026-11-15 fixes, kept (they were lost once) ──
# James, 2026-11-17: "finish it. need nexus building itself"
# The record of 2026-11-15 (runs 16982fd6, 4a2f6d25, 26d77925, 87c80e17, a23053bf, 41297178, a14609e8 of the Idearium build pipeline, phase
# CS12), written that day as addenda in his tree and lost with them when the branch moved, restated: Versionium hung on a partial clone's
# lazy blob fetch (git log -p in execFileSync, three times); the snapshot failed on a woken Versionium's timeout; landed 404'd (system repo)
# and later read Idearium's auto-retry note as the build; the agents' code was lost to Nexus's own "which file?" follow-up, whose one-line
# answer replaced the reply; the test writer stopped at the first agent that did not answer; ChatGPT's token was dead at OpenAI (his
# sign-in), DeepSeek signed out, Gemini's page unresponsive, Claude at its usage limit once.
# Built in 0.60.560 (the code of that day, carried from his tree, the index.js parts re-made on main): lib/flight-data.js latestBuild and the
# landed route (FD-10); versionium nexus-releases/release-notes GIT_NO_LAZY_FETCH, the worker may fetch (RB-03); idearium/repo/snapshot.js
# retries "timed out" (SO-01b); lib/repo-inject.js expectAsking with every one-file dispatch and the test writer (LF-05b); lib/phase-plan.js
# brief inline; guardian/userscript-claude.js reply from the conversation; the test writer's hand-over, Ollama last (not independent).
# Lesson, said: a fix on his machine is not kept until it is committed; these were lost once and cost his RQ0 run.

# ── ADDENDUM 2026-11-17 (0.60.561) — PC8: the phase chosen carries its phasemap ──
# James, 2026-11-17: "finish it. need nexus building itself"
# His N1 run (11ac8139): dag timed out at 30 s on a cold Idearium; warm, "no phase N1 in this repo's DAG": N1 is in two phasemaps and the
# run form (0.60.558) sent the bare id. Every route already took a map; nothing passed one. Built: the form's options carry their map and
# Run sends vars.map (no box to type it); the build pipeline passes map to dag, graph, build, landed, evidence; landed's latestBuild filters
# on it; ready, map, dag, graph wait 120 s. Proof: test-cos-console CC-12, test-flight-data FD-10. By the axioms: §1.2 (an ambiguous id is
# said, never guessed: the route refused, and now it is told which), §8.6 (the routes' own map parameter used, nothing new beside it).

# ── 2026-11-17 — his: the pipeline stays agnostic; outputs live on the work surface; Idearium's compartments loaded per tab (asked, recorded) ──
# James, 2026-11-17, with a screenshot of COS's canvas (Idearium build pipeline: "The build landed" running 12 min, Outputs "null", Ledger
# attempts 1–4): "the pipeline staying agnostic right? the work surface needs to be used for the outputs, like how idearium streams the dom
# mutator. also should we seperate the compartments in idearium, like all of the systems compartements into their own seperate ones, that way
# we only need to load what we need? each tab loads what it needs?" · "remember i need you feedback. also record to the proof of compenency doc
# when applicable."
# - Agnostic (checked against the engine, the coder's answer): COS's engine knows step types (api at a nexus:// address, pipeline, notify,
#   procedure) and gates; the build is Idearium's, reached only by its routes. Nothing of Idearium is in lib/automation/pipeline.js.
# - Outputs: today a step's Outputs pane shows its result only when the step ends ("null" for 12 min while the build runs); the build's own
#   rows (planning, test-first, each rung) exist in Idearium's flight record. His ask, as the coder reads it (to confirm): a running step streams
#   what it is doing into the canvas's Outputs (the work surface), live, as Idearium's work surface streams the DOM mutator. PC8's "debuggable"
#   view (2026-11-13 addendum) is where it belongs. Not built.
# - Compartments per tab: recorded as his question; the coder's view given in the session (0.60.54x already loads Idearium's repos only when
#   opened; memory is the binding limit). Not decided, not built.

# ── 2026-11-18 — run 74f98418 (N1) recorded as what it proved: orchestration, not implementation ──
# He pasted a review by ChatGPT (no words of his own): "Don't let a successful pipeline run accidentally become a successful implementation
# claim. Those are different gates." Acted on as the review asked; the coder agreed and had said the same (0.60.562's changelog).
#   - pipeline route: DEMONSTRATED (ready → … → landed clean in 2 agent calls, 12 min; held at evidence for his verdict, by GV_D2).
#   - agent orchestration: DEMONSTRATED (route ollama:…3b > gemini > claude; Gemini planned; Claude wrote the test only after Gemini's page
#     was blocked; Ollama's brick passed its gate).
#   - new implementation: NOT demonstrated (Ollama's lib/semantic-variant.js equals the file built 2026-11-04: 0 lines differ).
#   - test integrity: REVIEWED — tests/n1.test.js's 30 tests map to N1's own description (protect/restore 9, validate 8, jsVariant 3,
#     similarity 3, the per-agent novelty store of 50 7); 30/30 against today's tree; caveat: never seen failing first (the code existed),
#     so it proves less than PE6 asks. Proposal 53eb1cbc still open.
#   - the two rewrites of tests/modules/test-guardian-retry-novelty-installs.js (307 → 246 / 244 lines, dropping its header with his
#     0.39.265 words): REJECTED pending review (cb3df74b, e526dd33; kept, re-appliable).
#   - Emerge-first for existing JS: UNRESOLVED (his to decide; kept apart from this run's scope).
# N1 itself stays paused at evidence: accepting the phase is his.

## ADDENDUM 2026-11-18 — PC8 expanded: a run that stopped is noticed (mapped before code)
# James, 2026-11-18 (NM1's dag step timed out while Idearium re-indexed after a restart; the request stayed active and nothing moved until he asked
# "what is going one"): "okay, needs to detect when it's not running"
# PC8 slice stall: when the engine says a run ended (automation.pipeline.done) and its request is not met, COS reads the request and Emerge decides
# (cos/pipeline/stall.eg): a step failed for a transient reason (timed out, ECONNREFUSED, ECONNRESET, 503, not answering) and resumed fewer than 3
# times → resume after a wait (30 s, then 60, then 120), said; anything else → stalled, held for him, said. Each decision a console line and an event
# (pipeline.request.retried | pipeline.request.stalled). Event-driven: no poll. A run that hangs without ending is not covered here (IF3 slice e).
# files: [cos/pipeline/stall.eg, cos/pipeline/cli.eg, cos/pipeline/index.js, cos/pipeline/test/stall.test.eg]. depends_on: [PC8]. Built next.

## ADDENDUM 2026-11-18 (later) — the pipeline tab becomes a flight map on the canvas; COS or Idearium (his, with the coder's recommendation)
# James, 2026-11-18: "need this working. okay, system states saved as a node file, crash reverts them back to the most recent one. good? need to
# upgrade the pipeline ui in cos ui, and the canvas. can you keep making sure the canvas for the pipeline are tools compatable with eravos. can you
# continue pipeline ui and canvas, i hate the pipline tab. like it shouldn't be a list, it should be visual in the canvas with each system in the
# canvas also showing from where to where, like a flight map. like each pipeline, in realtime, to what system, where, and recent ones fade over a
# span over a couple of days. can edit, change, manipulate and diagnose. then could use the flight recorder for each pipeline. migrate ideariums
# pipeline tools into cos, or integrate cos and idearium. having a hard time deciding."
# (a) "system states saved as a node file, crash reverts them back to the most recent one": MG15 slice a's running table is a .node file per state
#     change (the most recent kept as current, the last ones kept), and a crash of COS's manager comes back to the most recent one (adopted, or started).
# (b) PC_flight (to write as a phase, after MG15): the Pipelines tab replaced by the canvas: each system a node placed on it, each pipeline run an arc
#     from the system it starts in to the systems its steps call (nexus://<system>), live as the steps run, fading over two days; a run opens its
#     flight recorder (the engine's saved runs, step by step: input, output, gate, time); edit, change, re-run and diagnose from the arc. Its tools
#     stay ERAVOS-compatible (the .pipeline and .erv shapes, PC's ERAVOS round-trip).
# (c) COS or Idearium, the coder's recommendation, his to decide: COS owns pipelines (the engine, the runs, the canvas, the flight recorder; it
#     already is the engine, PC and IF2 say so); Idearium becomes a client that asks COS to run its builds, and its pipeline tools move into COS one
#     at a time while each keeps working (the strangler pattern IF2 names). Integrating both as peers would keep two places that run pipelines.

## ADDENDUM 2026-11-18 (later) — the cockpit: three canvases on Nexus's own sources; Loom on its way out (his)
# James, 2026-11-18: "i like it so far. but temporal playback. pause, rewind and replay the map, a timeline to move backwards and forewards, see wires
# break, tension increase, system increase regime, trace the cause to the effect. i cant zoom in. systems need way more info. also interconnected. three
# entirely different layers. all a canvas like eravos. ... the pipeline ui needs immense unpgrades. needs to use the component registry per system, have
# quick tools, to control the system, open it, diagnose it," · "Also the lineage map. The map shows compartments with a pulse. That way it works with
# genesis. ... You're bad at interconnecting." · "Log in a ledger so far." · "Nope. Look needs to be on its way out. Each component Registry for each
# system is its own structural authority, that or architect in idearium. Or merge architect and loom. Loom was a mistake. So was architect system."
# Decided (his, and §5.16): each system's own component registry is the structural authority for that system; Loom is not, and is on its way out;
# Architect too. Open (his): merge Loom and Architect, or Architect into Idearium.
# Principles (the coder's, from his corrections): the map consumes Nexus, it is not a second Nexus — nothing hardcoded; every connection carries its
# provenance (declared in a manifest, observed at runtime, inferred) and when it was last seen; a measurement not read is said, never 0 (§1.2);
# replay is event replay + state reconstruction (Versionium) + causal trace; one id per system, component, run and agent call, shared by the canvases
# so a selection in one lights the same id in the others; the lineage map: genesis seed (the logged idea) → RAID request → contract → spec → components
# → hooks → code → tests → versions, with each compartment pulsing on its heartbeat.
# Canvases: wiring harness (per-system registries, wires, CFR/RFR2), pipelines (runs, files, gates, editable), agents (models, calls, resources);
# plus the lineage view and a shared timeline. COS's controls (start, stop, restart, pause, diagnose, logs) are buttons, through COS's own routes.
# Order: real data first (COS systems and pulses, each system's registry, declared wires), then provenance, controls, Versionium replay, RAID
# decision playback, lineage.

## ADDENDUM 2026-11-18 (later) — the canvases are separate, never one clump; and an idea logged: the associative lattice (his)
# His words, 2026-11-18, on the first live-data preview (three planes stacked in one picture): "Where are the other layers? I said distinct.
# Seperate. No monoliths. No clumping things." · "Never build without a preview."
# Decision (his): each canvas is its own canvas, with its own layout fit to what it shows, its own pan and zoom; they connect only by the shared id
# (a selection in one lights the same id in the others). No canvas draws another's content. A build follows only a preview he has approved.
# Idea logged (his, not yet mapped to a phase): "Like a constellation of interconnected nodes in a 3d axis. That I can navigate around. Associative
# lattice. Like neurons running synapsid through them as data or live events, passes through."
# Coder's reading, for him to correct: a fourth, navigable 3D view — nodes are the same ids (systems, components, runs, agent calls), edges their
# associations, and live events travel the edges as pulses. Open questions for him: what places a node in 3D (lineage depth, system, time, or
# learned association), and whether it replaces the lineage view or sits beside it.

## ADDENDUM 2026-11-18 (later) — the cockpit previews PINNED (his); his verdict and direction kept for when they resume
# His words on the three-canvas preview: "oh my god, fuck no. cluttered. overhwelming. hell no. going backwards. where is the flight map? this is
# way worst by far." · "also enterprise grade. worlds leading expert level. no noise, redundancy, side panels, excessive buttons over drop down
# menus. also utilize context menu for options. increments of zoom. what about each system is a world in a world map, of interconnected
# systems(nodes) in a non linear map of synapsis lighting up pathways between nodes? give me a bunch of previews." Then: "pin in this actually.
# get the pipeline built and upgraded. log all of the progress and notes."
# State when pinned: cos/ui/cockpit-preview/ (server.js on :47124, live data: COS systems/usage/engine, each registry, compartment dependsOn,
# COS ledger, Ollama metrics) holds the three-canvas version he rejected. The flight map (v3, cos/ui/flight-map-previews.html) is the one he liked.
# To resume: several previews, flight map first; no side panels; options in a context menu (right-click) and drop-downs, not button rows; zoom in
# fixed increments; systems as worlds on a non-linear map, synapses lighting the paths events take; the associative lattice (3D) as one option.
# Coder's lesson: each step after the flight map added surface instead of taking it away. Start from the flight map and subtract.

## ADDENDUM 2026-11-18 (later) — the UI is disposable, per system (his)
# His words, 2026-11-18, while the previews are pinned: "this is why the ui is meant to be disposable for each system. so we can make many,
# combine them interchange them custom make them etc."
# Coder's reading, for him to correct: a view owns no data and no logic; it reads only what the systems' own routes and registries serve
# (§5.9–5.16), so any number of views can be made, combined, swapped or made to measure without touching a system. The cockpit is therefore
# not one UI to get right but a set of disposable views over the same sources — the flight map, the worlds, the lattice, the lanes are each
# one; a rejected one is thrown away at no cost to Nexus. Consequence for the build: the data layer (cos/ui/cockpit-preview/server.js /data,
# read-only, from each system's routes) is the part kept; views are plugged on top and chosen by him.

## ADDENDUM 2026-11-18 (0.60.589) — built: gates open for a run (the whole pipeline debugged at once); Open UI in a Clear Glass compartment
# James, 2026-11-18: "Okay build it." (the Open button) · "Wouldn't it be better if we can set gates to open instead of pass, so we can have the whole pipeline debugged at once?" · "I need to be able to open idearium. I can't without opening Firefox"
# Open UI, and gates open: (1) a system that declares its UI (runtime.process.ui { kind: html, path }) is opened in its own Clear Glass compartment (window.open, agentId compartment:<name>): route POST /api/cos/systems/:name/open-ui, command `open <system>`, then the Open UI button on its card in COS Overview; Idearium declares its UI first. When Clear Glass does not answer, that is said with what to do. (2) A run with gates open (`pipeline-run <id> open`, `pipeline-resume <run> [redo] open`, body { gates: "open" }) records each failing step as the verdict it would have been ("gate open — would stop here: …") and runs the steps after it; it ends "debugged", never ok; a resume keeps its gates; the steps see {{vars.gates}}. Idearium's build takes { gates: "open" }: its test-first gate records that it would have stopped and goes on to the coders. test-pipeline-waits-for-a-system 8/8 (PW-08 new); test-plan-code-run-attention 48/48; test-cos-console 11/12 and test-cos-console-tab 3/4: CC-09 and CT1-04 (driven in Clear Glass) fail the same with the committed code (checked), the machine's, not this change's.

## ADDENDUM 2026-11-18 (0.60.590) — built: edit a gate's conditions; a debug setting per gate, decided in Emerge
# James, 2026-11-18: "Just add the ability to edit gates conditions. Not whole runs. Maybe even a debug gate type or setting? Emerge. Please stop using js. Unless it's cheaper"
# a gate's conditions edited in place, and a debug setting per gate: (1) `pipeline-gate <pipeline> <task> debug | enforce | key=value | -key` in COS's console, PATCH /api/cos/automation/pipelines/:id/tasks/:task/gate { set, unset, gate }; a typed gate's conditions go into its with; saved through the pipeline's own validation. (2) debug: true on a gate: a typed gate is decided in Emerge as always (cos/pipeline/gate.eg), its verdict kept (context, history, streak), and it answers open with would = what it decided and why "debug: would be closed — …"; a keys gate, or a step that fails outright, under a debug gate is recorded the same way and the steps after it run. Any run with such a record ends "debugged", never ok. The decision is Emerge's; the JS added is the edit route and command (HTTP plumbing) and one condition on the engine's failure path, cheaper than a call to Emerge per failure. gate.test.eg 11/11 (the debug test new), stall 2/2, runs 7/7, box 14/14, profile 2/2; test-pipeline-waits-for-a-system 9/9 (PW-09 new); test-cos-pipeline 19/21 (CP-00, CP-01 failed before).

## ADDENDUM 2026-11-19 (0.60.594) — built: a step whose gate passed is not run again (the step node stands)
# James, 2026-11-19: "Wait pipeline. Yaml file. Each block a step in the pipeline? Then any gate that has passed. Doesn't need to be run again. Reuses the same step. Like each step is a node in an associative lattice, or linear. Like the node for the step holds all the context, like a block in the yaml file or a compartment. Keep getting the pipeline built."
# a step whose gate passed is not run again: the pipeline was already a YAML node (.pipeline, each task block a step) and every step run already its own .process_step node with its whole output; now each step's inputs are a fingerprint (its step, its gate, the run's vars, what it takes from the steps before), and a step whose gate passed with the same fingerprint in an earlier run is reused: that node stands, its output read back, the step marked reused (from which run). Only a gated step is reused (a step with no gate, as NM1's build, always runs); new inputs, a failed or debug pass, reuse: false on the step, or redo run it again. The decision is Emerge's (cos/automation/reuse.eg, compiled to eg-build/reuse.js, run in the engine); the index of passed steps sits beside the runs (reuse-index.json). reuse.test.eg 2/2; test-pipeline-waits-for-a-system 10/10 (PW-10 new); test-cos-pipeline 19/21 with CP-16 intermittent (failed once, passed once, as before this change).

## ADDENDUM 2026-11-19 (later) — back to the gates; views as styles; the radial web from one origin (his; preview first)
# James, 2026-11-19, on the flight map that the Pipelines tab opened: "The fuck is this. This needs to go back to the gates. Have different
# styles. I liked the branching gates because they are agnostic. One starting point. or even the center is where it begins, and propogates
# outward like an associative web of interconnected nodes, like the lattice. like meaning making. the relationship between things. like
# components in anything. the structure of nexus, meaning making webs. also the data structure of my own mind." · "continue with the pipeline
# and emerge. i need this done asap. i figure build the smallest representable unit and expand outward."
# Done (0.60.599 in the ui): the Pipelines tab opens the gates again; the map is one click away, never the default.
# Mapped, a preview first (his "Never build without a preview"): the gate canvas has styles, chosen per view, over the same step nodes:
#  (1) branching gates (as now, agnostic, the default); (2) radial: one origin at the centre (the request, RAID's lineage root) and each
#  step and gate one ring further out by its depth, branches spreading as a web, live events travelling the edges (the lattice of
#  2026-11-18, the associative web his mind keeps). One structure, many styles: the views are disposable, the step nodes are the data.
# And the same principle for the build: the smallest representable unit first, expanded outward (NM1a, lib/file-identity.js, before NM1).

# ── ADDENDUM 2026-11-20 (0.60.614) — PC2 expanded: a method per step and per gate (built) ──
# James, 2026-11-20: "Like you can set the method or framework per gate or step. Remember the pipeline and gates are agnostic." · "framework per
# step. or pipeline. like i want it to use my framework." PC2 made a .framework a step; this lets any step and any gate carry a method without
# being one: a task's `method:` (a framework, its named steps, a text, or one per gate of the step) is resolved by COS in Emerge
# (cos/automation/method.eg) from its frameworks folder; the step reads {{vars.method}}, a typed gate with.method. Decided by his axioms: §5.8
# (composability over configuration: a field on any task, not a mode of one engine), §5.14 (the step's runner uses the text; nothing is bound
# to one framework or one system), §1.2 (a method naming what does not exist fails the task, said). First user: Idearium's build pipeline
# names his framework for the Emerge rung's gates (diagnose: Sections 3 and 4; test: Section 10), the coder's reading, to confirm with him.

# ── IDEA 2026-11-20 (his, recorded; not mapped yet) — context and intent shape the gate's function ──
# James, 2026-11-20: "Random thought. What if context and intent shaped the gates functions?" Said the same hour as "Make snapshots optional for
# gates, and maybe disable them for developer or debug gates." (built as 0.60.628, a gate's snapshot setting). The coder's reading, to confirm:
# a gate's checks are chosen by the request's intent and the context it carries, the pipeline staying the same — a debug intent gets loose gates
# (no snapshot), a release intent strict ones; it extends PC5 (a gate holds context across runs) and 0.60.614 (a step carries its method).
# Then, 2026-11-21: "Like gates are constraint fields". The coder's reading, to confirm: his Section 3's constraint field ("probabilistic
# probability, built on top of deterministic probability ... deterministic variables, invariants, principles, or primitives as a boundary") as
# the gate: its boundary the invariants (the compiler, the contract, no contradiction: hard, always); inside it a space that context and intent
# widen or narrow (debug: no snapshot; release: snapshot and every test); an output inside the field passes, and how far outside is a measured
# tension (sigma, delta: CF1). Joins WARP 2 and the constraint relational field (his order, item 3; EM2, RF1, CF1). 0.60.628's snapshot setting
# and 0.60.614's method per gate are its first, crude form.

## ADDENDUM 0.60.630 (2026-11-21) — PC8: a pipeline opens at once
# James, 2026-11-21: "Slow to open. A pipeline's details wait about 10 seconds on the step-timing data before anything draws. Optional data is holding up the main screen, which is a bug."
# cos/ui/automation/engine.js open(): the steps draw first (124 ms), the baseline (~10 s) is fetched after and fills the bars. The route's own
# speed is still open (cos/pipeline/index.js baseline()).

## ADDENDUM 2026-11-21 — PC_D15 a pipeline has a type (his); any box is anything (his); the preview of both
# James, 2026-11-21: "i need to be able to change the type of pipeline, like from state dependant linear stepwise, to stateless associative
# lattice and node based gates" · asked what each type does when it runs: "One the constraint relation field map. Another one that starts from
# the center and propagates outward. Then we have the normal branching one that can be used for a million things like we have logged to phase."
# · on box kinds: "Anything. All of them. Node files. Programmable steps. Instructions. Look at all the phases" · on variables: "I don't know
# what they even are" (so they are shown as the pipeline's Inputs, said in plain words, inside the Pipeline panel).
# Decided (his): three types, kept on the pipeline as `kind`: branching (stepwise; what COS's engine runs today), radial (from the origin
# outward, ring by ring), field (the constraint relational field: gates are the nodes, each relating the step it reads to the steps it admits).
# Previewed in cos/ui/run-console-preview (drawn and edited; saved with the pipeline). OPEN, the coder's reading to confirm with him: the run order
# of radial (a ring runs when the ring inside it passed) and of the field (a step runs when every gate around it holds) in the engine
# (cos/automation/pipeline.js); a box can be a catalogue step, a system, another pipeline (opens in place: PC4's recursion), a phase (built by
# the build pipeline for that phase) or a component (from its system's own registry).

# ── ADDENDUM 2026-11-24 (map; nothing built by it) — PC18 expanded: the model server downloads, wears hats, routes, shows a bar per request ──
# James, 2026-11-24, after uninstalling Ollama's app: "though we just replace ollama with our own. i uninstalled ollama aplpicatino" · "It's the
# server in cos. Model server" · "i want the timeline working, with the steps and gates hooked into the new model server. rewind engine,
# snapshots, flight recorder" · "a timeline for each timeline, contract." · "Need to have a download manager for that. The engines. And models.
# Now that we aren't using ollama. We need to have the model server integrated with hats; agent tools, etc. What ever we can have the 3b do. We
# can have progress bars for each request. With green chunks for compiled. Grey for gaps, and red for error, bug or missing. That way we can
# have non linear pipeline generation. What ever model can handle the request handles the request." · asked where each lives: "model server.
# lib folder and cos automation engine and pipelin" (read as: downloads → the model server; hats → lib/; the bars → COS's automation engine and
# pipeline canvas; to confirm, PC_D18).
# Found, the coder's (checked 2026-11-24 on his PC): the model server is inference/ (Emerge: models.eg, settings.eg, server.eg, inference.eg),
# one llama-server per model on 9931 + i, reached by COS's /api/cos/systems/inference/hook/<hook>. Removing Ollama's app took its engine
# (AppData/Local/Programs/Ollama/lib/ollama/llama-server.exe, gone) and the model files (~/.ollama/models is 40 KB: the manifests, no blobs);
# no llama-server and no .gguf anywhere on D: or his user folder (6 deep). COS says "no system \"inference\" is declared (its compartment.json
# has no runtime.process)". settings.eg already names the recorder (record, keep_days 30, slot_save, replay, hook: "Idearium rewind engine and
# flight recorder"); nothing reads it yet. So nothing local answers today, and the order below starts with getting an engine and a model back.
# Said: PC18's correction asked that ours be benchmarked against the Ollama path before Ollama's app was retired. The app is gone, so that
# benchmark cannot run as written; the comparison left is against the runs already recorded on the Ollama path (EMB8's logged runs).
# Drift, said: PC18's files_added named cos/inference/*; what was built is inference/ at the root, its own system (§5.9). Kept as built.
# Axioms: §3.3 (map before build), §8.6 (reuse: everything below names what it stands on), §5.9–§5.16 (each system's own data and hooks; the
# model server reached only through its drawbridge), §17.13 (Emerge, no new JS but where JS is replaced), §1.2 (each gap and fallback said).
phases_addendum_2026_11_24_model_server:
  PC19_the_model_server_downloads_its_engines_and_models:
    status: OPEN
    layer: backend
    james: '"Need to have a download manager for that. The engines. And models. Now that we aren''t using ollama." · "model server."'
    depends_on: [PC18_cos_runs_the_model_server]
    files: [inference/catalog.eg, inference/downloads.eg, inference/drawbridge/drawbridge.eg, inference/models/models.eg, inference/test/downloads.test.eg]
    reuse: "clear-glass/src/downloads/store.js's shape (a list of downloads, each with state), read not imported (§5.9); models.eg's GGUF reading; lib/versionium-record.js for each file landed"
    does: >-
      The model server owns its downloads. A catalog (catalog.eg: engines, llama.cpp's server for this PC's card — CUDA on the GTX 1650, else CPU;
      models, GGUF files by name, size and checksum, smallest first: a 3b coder before a 7b before deepseek-coder-v2:16b) and a downloader
      (downloads.eg): each download is a node file (inference/data/downloads/<id>.download: source, bytes done, bytes total, checksum, state) so a
      download in flight resumes from disk after a restart (his 2026-11-14 persistence law), resumes by byte range, is checked by sha256 before
      use, and lands in the model server's own store. New in hooks: catalog, download, progress, cancel. models.eg finds the store and the
      engine there first, Ollama's old folders last.
    gap: "Emerge needs a fetch to a file with a byte range and a sha256 (a runtime capability, built into Emerge per §17.13, said if missing)"
    proof: "downloads.test.eg on a stand-in server: a download stopped halfway resumes from its .download file; a wrong checksum refuses the file; then his PC: the engine and one 3b model downloaded, models() lists it"
  PC20_cos_runs_the_inference_system:
    status: OPEN
    layer: backend
    depends_on: [PC19_the_model_server_downloads_its_engines_and_models]
    files: [inference/compartment.json, inference/server/server.eg, inference/test/server.test.eg]
    reuse: "the supervisor's start, restart and circuit (PC18); runtime.process, as every system declares it"
    does: "inference/compartment.json declares its process, so COS starts the model server, starts each model that is on (settings: on, port, slots), restarts one that crashes, and stops them with COS"
    proof: "COS's /api/cos/systems/inference answers; the 3b's llama-server answers /health on its port; a killed one is restarted"
  PC21_hats_and_agent_tools_on_the_model_server:
    status: OPEN
    layer: backend
    james: '"We need to have the model server integrated with hats; agent tools, etc. What ever we can have the 3b do." · "lib folder"'
    depends_on: [PC20_cos_runs_the_inference_system]
    files: [inference/drawbridge/drawbridge.eg, lib/hat-forge.js, lib/agent-tools/tool-catalog.js, lib/agent-tool-call.js, inference/test/infer.test.eg]
    reuse: "lib/hat-forge.js (a hat: base agent + scoped tools + persona); lib/agent-tools' catalog; lib/agent-tool-call.js's parser; ollama/lib/dispatch.js's job lifecycle, moved to the model server where it is the model server's"
    does: >-
      A new in hook, infer { hat, request, tools }: the hat composed by the hat forge, its scoped tools offered to the local model, a tool call in
      its reply parsed and run through the tool's own door, the answer leaving by the one out hook. Any hat on any local model.
    proof: "a hat with one tool, on the 3b: it asks for the tool, the tool runs, the answer comes back with the tool's result in it"
  PC22_each_request_to_the_smallest_model_that_can:
    status: OPEN
    layer: backend
    james: '"What ever model can handle the request handles the request."'
    depends_on: [PC21_hats_and_agent_tools_on_the_model_server]
    files: [lib/model-door.js, lib/agent-capability-profile.js, cos/automation/ladder.eg]
    reuse: "lib/model-door.js (the one door for which model); lib/agent-capability-profile.js (what each model has really done, measured); cos/automation/ladder.eg (the rungs); PC17's fit by memory; COS's resource manager (cos/manager/resources.js) extended with VRAM and admission, as PC18's correction of 2026-11-24 decided, never a second manager"
    does: "a request goes to the smallest local model whose measured record says it can do that kind of request, then up the ladder (a bigger local model, Guardian, Claude last), each climb said with why"
    proof: "a request the 3b has passed before stays on the 3b; one it has failed goes up one rung, said"
  PC23_a_request_a_bar_of_chunks:
    status: "OPEN — preview first (his rule: never build UI without a live-data preview and his yes)"
    expanded_2026_11_29_a_pipeline_builder_in_human_terms: >-
      His words, 2026-11-29 (later; mapped, not built): "i feel like we need a pipeline builder ui for adding a new pipeline. like setting the
      end state. using something similar to spacial void. where you enter you idea or request, and it maps to conditions for the end state or
      something. that can be later but i need to be able to use the pipeline myself, in human terms." A builder like Idearium's spatial void:
      he types the idea or request, Nexus maps it to the end state's conditions (RAID's .input → contract template, RQ slice b), and he runs
      the pipeline himself in plain words. Preview first.
    expanded_2026_11_29_where_the_model_is: >-
      His words, 2026-11-29: "it would be nice to show a little indicator of where the model is at. also each dependancy should be nodes on the
      top layer of the canvas? not one node inbetween the end state and the request." A small indicator of where the model is in its work
      (which step, which try); and on the canvas each dependency is its own node on the top layer, between the request and the end state,
      not folded into one. Preview first. Mapped, not built.
    layer: ui
    james: '"progress bars for each request. With green chunks for compiled. Grey for gaps, and red for error, bug or missing. That way we can have non linear pipeline generation." · "cos automation engine and pipelin"'
    depends_on: [PC22_each_request_to_the_smallest_model_that_can]
    files: [cos/ui/request-bars-preview/index.html, cos/pipeline/box.eg, cos/pipeline/gate.eg, cos/ui/automation/engine.js]
    reuse: "the request files and RAID's contract per request (0.60.464–476); a gate's PASS/FAILED; the canvas's bars (0.60.630); PC_D15's field and radial kinds; the run canvas preview (cos/ui/run-canvas-preview, branch cg-profiles, 98a6348ee: each gate a node, the timeline, his 'it needs to be the visual canvas. not a eye sore of a list') and the flight map (3f3e6b5aa); RL_D10 (a red chunk, a gap or bug, becomes an end state of its own, decomposed the same way)"
    does: >-
      Each request is a bar of chunks: green compiled (its gate passed), grey a gap (not done), red an error, a bug or something missing. A free
      model takes any grey chunk it fits (PC22), in any order; a red chunk goes back as a gap with its why. The bar fills wherever work lands:
      non-linear generation. Shown in COS's automation engine and on the pipeline canvas.
    proof: "the preview on a real request's chunks, shown to him; then the bars live on a run where two models fill different chunks"
  PC24_every_request_a_timeline:
    status: "OPEN — which timeline is his (PC_D18 b)"
    layer: backend
    james: '"i want the timeline working, with the steps and gates hooked into the new model server. rewind engine, snapshots, flight recorder" · "a timeline for each timeline, contract."'
    depends_on: [PC23_a_request_a_bar_of_chunks, PC20_cos_runs_the_inference_system]
    files: [inference/recorder.eg, cos/pipeline/contract.eg, cos/foundation/snapshot.js, ollama/lib/tape.js]
    decided_by: "PC18's decided_2026_11_24_its_home_and_engine (his): the flight recorder and rewind of every call are ours, Idearium's hooked in"
    reuse: "settings.eg's recorder block; ollama/lib/tape.js (every model call a frame, a run replayed without the model), moved to the model server; llama-server's --slot-save-path (the model's own state, the rewind hook); cos/foundation/snapshot.js SnapshotEngine; GS1's checkpoint at each gate PASS; clear-glass/src/rewind/engine.js; Versionium; the flight recorder (/api/repos/<uuid>/flight/<run>)"
    does: >-
      Every chunk that changes colour is an event on its timeline, kept as files (no second store): the model call's frame, the gate's verdict, a
      snapshot at each PASS (a gate's snapshot setting, 0.60.628, still holds), the model's slot saved. Rewind goes back to any gate's last good
      state; replay runs a recorded request again without the model. Timelines are kept by day.
    proof: "a request run, rewound to its second gate, replayed from the tape to the same bar"
  PC25_the_bridge_moves_into_the_model_server:
    expanded_2026_12_06_copilot_a_module_of_raid:
      james: >-
        "we need to hook the adversarial system into copilot. anything without a source. low confidence. gaps. like it keeps making shit up. it
        needs to acknowledge what its uncertain of and ambiguity. copilot should always present evidence. the lower the confidence the less
        confident the claim. i want it to give answers back piece by piece so i can generate more, at a time in chunks. using a database as
        working memory and the compartment as a workarea" · "emerge is emerge. move inference to raid right? do not do anything without
        checking. like don't guess. dont assume" · asked where Copilot goes: "okay so where should we move it? it is the mind of the system" ·
        "okay im trusting my intuition. move it to an module to raid. don't couple it. wire into the drawbdriveokay but inference should be in
        the supervisor. raid is the reasoning." · asked whether inference stays its own system run by COS: "yes its down system" (read: its own
        system) · "luke a subprocess" (read: like a subprocess) (2026-12-06)
      supersedes_in_part: >-
        expanded_2026_12_02's "Co-pilot ... as a hat served by inference rather than a system of its own" and 0.60.734's MEMBERS (inference
        carrying Co-pilot's process): newer wins (§8.8). Kept (§0.3). His 2026-12-05 answer on inference and RAID stands: neither moves into
        the other ("decouple from that choice ... the drawbridge for inference and raid").
      does: >-
        (a) the move: inference/copilot → raid/copilot by the refactor tool (RF1 plan, RF2 apply, its id COPILOT1), every path that names it
        rewritten, its tests run, undone whole if one fails. (b) RAID declares Co-pilot as its subprocess (raid.cos runtime.processes, beside
        Idearium's), COS's supervisor runs it; inference stops carrying it (MEMBERS empty) and stays its own system run by COS (his "inference
        should be in the supervisor"). (c) not coupled: Co-pilot reaches RAID, inference and every other system only by their routes (its
        drawbridge), and none of them requires its files; today 162 files outside it name its folder (the census for the decoupling, said, not
        hidden). Then (d), his request that opened this: the adversarial check on every answer (the belief-loop map's PV1, EW1, CF1, AV1, open):
        each piece a claim with its sources, its confidence from them, unsourced said, gaps and ambiguity said; answered piece by piece, the next
        piece on his ask; a store as working memory and the compartment as the work area. Coded in Emerge; the store's form is his to say.
      not_yet: everything in this expansion; (d) waits on (a)–(c) and on Co-pilot's tool loop through the door (evidence needs its reads)
    expanded_2026_12_06_the_door_in_emerge:
      james: >-
        "get inference working. get copilot up and running, i need inference working. not a cheap little patch and dont fucking lie to me about
        having it build if it is not a system built running, able to be opened in cos automatically from its heartbeat. full emerge. foolow axioms
        in the docs. every choice use those axioms or the framework." (2026-12-06) · earlier the same day: "this shouldn't be showing ollama brige.
        systems anounce themselves" · "Stop announcing it" · on RAID and COS: "through cos is fine if we have control over it. do you think? raid is
        the orchatrator though. getting messy and fragmented. i don't like this."
      context: >-
        Found: Co-pilot answered nothing because every model call it makes goes to :3749 (the node bridge's /api/jobs), and the bridge asked an
        Ollama that is not installed; inference's own engines (llama-server per model) were never asked by it. The bridge had also crashed six
        times in five minutes behind a wall still naming the old ollama/ folder, and 0.60.734 stopped announcing it.
      does: >-
        inference's door, in Emerge, run as door.exe built by emerge.exe (no node process): inference/_archive/door.eg (the loop: requests, jobs, the beat),
        route.eg (a call to another system's route, AXIOMS §5.9), engine.eg (a model's engine: up, woken through COS's touch, asked
        /v1/chat/completions), beat.eg (its heartbeat to COS, §5.17), jobs.eg (each job an .eg box on disk, emerge/kinds/job.eg; his persistence
        law). It answers on the bridge's port in the shapes its callers send (POST /api/jobs and GET /api/jobs/:id for Co-pilot, Ollama's
        /api/generate, /api/chat, /api/tags), so no caller changes. The model is the asker's when inference has it, else the hat's first in
        inference's own intent routing (the copilot hat's default: his own 2026-08-23 choice, huihui_ai/qwen2.5-coder-abliterate:3b). The roles,
        by the axioms (the coder's reading of his RAID question, to confirm): RAID decides (books a step's model, PG4, not built), COS runs the
        processes (wakes an engine: a restoring act, done and reported, PG5), inference serves every model call through one door. inference.eg
        declares the door ("inference", heartbeat "inference", always on) and builds door.exe itself when its sources changed.
      files_added: [inference/_archive/door.eg, inference/route/route.eg, inference/engine/engine.eg, inference/beat/beat.eg, inference/jobs/jobs.eg, emerge/kinds/job.eg, inference/test/door.test.eg, inference/drawbridge/drawbridge.eg, inference/cli/cli.eg, inference/settings/settings.eg]
      measured: >-
        On his PC, 2026-12-06: a Co-pilot-shaped job answered by the qwen 3b in 717 ms (engine already up; woken through COS before in 30 s); the
        Ollama shapes answered held; a restart read its jobs back from their .eg files; door.exe 10.3 MB, 10.7 MB after 600 requests (the node
        bridge was allowed 384 MB); door tests DR-01..06 6/6; inference's settings, models, server tests 5/5, 4/4, 3/3.
      not_yet: >-
        The bridge's tool loop (POST /api/jobs/tools answers 501 naming it; Co-pilot's tool intents fall through to its plain ask), a job's
        partial text while it writes, a wall for an exe (COS walls node processes with --require). Gap found in Emerge: the interpreter's
        proc_wait reads Linux's /proc, so on Windows it knows no process (inference.eg waits for the built exe instead; CIE11 retires the
        interpreter).
    expanded_2026_12_03_decoupled_not_moved: >-
      His 2026-12-03, while the coder was fixing the bridge's lost jobs: "dont need the bridge decouple otr" (read as "decouple it"; to confirm).
      The build asks each model's own engine (COS system model-<slug>, llama-server, its port from COS's system registry, woken by COS's touch;
      /v1/chat/completions) instead of the bridge's /api/jobs (cos/build/emerge-build.js askEngine, wakeEngine; --via bridge keeps the old path,
      §0.3). Measured: the 3b engine woke in 9 s and answered in 1.2 s; it has 8,192 tokens a request (its /props), where the bridge's gate assumed
      4,096. Not moved: the bridge's tool loop (agent tools), its tape, and other callers (Idearium's brick route, Copilot) still use it.
    status: OPEN
    layer: backend
    james: '"migrate the bridge into the model server/" (2026-11-24, after "Yes move to the model" for hats, and with the coder''s split asked of him)'
    depends_on: [PC19_the_model_server_downloads_its_engines_and_models]
    files: [inference/compartment.json, inference/bridge/server.js, inference/bridge/config.js, inference/bridge/lib/ollama-client.js, inference/bridge/ollama-runtime.js, inference/bridge/lib/model-inventory.js, inference/bridge/routes/ollama-compat.js, cos/build/emerge-build.js, clear-glass/src/copilot/bridge.js, guardian/lib/dispatcher.js, idearium/agent-suite/index.js, lib/cli/nexus-repl.js, lib/cli/nexus.js, lib/hat-seed-ollama-personalities.js, lib/vector-memory.js, orchestrator/lib/autonomous-loop.js]
    reuse: "the whole Ollama bridge (3,756 lines: jobs, dispatch, the one line of turns, the tape, idle unload, streaming, the Ollama-shaped routes), moved not rewritten; inference/server/server.eg start/stop for each model's llama-server; models.eg's list"
    why: >-
      Found 2026-11-24: Nexus's build step (cos/build/build-phase.js → emerge-build.js) reaches every model through the bridge (:3749 /api/jobs),
      and the bridge speaks Ollama's API to :11434. With Ollama's app gone nothing answers, so the pipeline cannot ask any model anything.
      149 files name the bridge; the move is staged so every caller keeps working at each step.
    slices:
      a_the_move: >-
        ollama/ moves to inference/bridge/ (git mv, its history kept); inference/compartment.json declares its process (the bridge's server.js,
        port 3749, health, heartbeat), ollama/compartment.json retired with it. Callers that reach the bridge by route are unchanged (same port,
        same routes). The 12 non-test files and the tests that require its files by path are pointed at the new path (a path change, nothing
        else); each one is a sovereignty breach named for slice c.
      b_the_engine_swap: >-
        The bridge's one door to a model (lib/ollama-client.js: generate, chat with tools, tags, ps) speaks llama-server: /completion and
        /v1/chat/completions on the model's own port from the model server's settings, the model started by server.eg when it is asked for and
        not running, /api/tags answered from models.eg. Ollama stays as a second backend plugin (PC_D17) when its server answers. The /ollama
        compatibility route keeps Ollama's shape for clients pointed at it.
      c_callers_on_routes: >-
        Each system that requires the bridge's files (Clear Glass's copilot bridge, Guardian's dispatcher, Idearium's agent suite, the CLI,
        lib/vector-memory, the Orchestrator's loop) reaches it through its routes instead, one system at a time (§5.9–§5.16); "ollama-bridge"
        renamed where it names the model server's process.
    proof: "a: the bridge's own tests pass from inference/bridge/, COS starts it from inference/compartment.json, :3749/health answers; b: a job on the 3b through :3749/api/jobs answers from llama-server, and one build round of build-phase.js runs on it; c: per system, its tests pass with no require of inference/bridge/"
    expanded_2026_12_02: >-
      His words, 2026-12-02, asked how Co-pilot starts with the service: "yes but it should be inference, just like ollama should be migrated. and guardian as a engine. idearium agent tools into inference also." Grows this phase from the bridge alone to the three that talk to models: the Ollama bridge (slices a, b as written), Co-pilot's
      server (copilot/, :3750, its chat) as a hat served by inference rather than a system of its own (TN6's hats), and Guardian as one engine
      among inference's engines (its agents a backend the way llama-server and Ollama are, PC_D17), so COS starts, stops and settles all of them
      as one service (the Start at boot setting then applies to inference, not to each). Order to keep every caller working: the bridge (a, b),
      then Co-pilot, then Guardian. Not yet read: Guardian's own map and atlas, for what an engine of inference must keep of its routes.
    files_expanded: [copilot/server.js, copilot/chat/server.js, guardian/, inference/compartment.json, inference/plugins.eg]
    expanded_2026_12_03_agent_tools_census: >-
      His words, 2026-12-03: "idearium pipeline features need to copy to automation engine, agent tools and features to inference". Read the same
      day: slice a has not started (ollama/ is still at ollama/, no inference/bridge/; inference/ holds inference.eg, models.eg, server.eg,
      settings.eg and their tests). The agent tools are lib/agent-tools (the catalog, tool-catalog.js and index.js, 829 lines; 25 tool groups,
      the largest query 18, clear-glass 17, execution 11, governance 10, coordination 10, sandbox 9, diagnostic 7) and idearium/agent-suite. Copied
      into inference as its tool door: the catalog first (what each tool is, its schema, its owner system), served by inference's drawbridge; each
      tool still runs in the system that owns it and is reached by its route (§5.16), so inference lists and lends tools, never holds another
      system's code. A gate asks inference for only the tools its piece needs (EMB8: the tool list cut to the piece). Order unchanged: the bridge
      (a, b) first, because the build cannot ask any model without it; then the tool catalog; then Co-pilot; then Guardian.
    expanded_2026_12_05_capabilities_and_hats: >-
      His words, 2026-12-05, after the cockpit's inference page said "No system is declared" (its 7 processes are all under system inference, none
      named inference): "what about raid being copilot floating above raid. the model always runs, orchastrator." · "okay well system is worthless
      without copilot for me to talk to" · "no bridgfe" · "like a hat maybe" · "like migrate everything to inference as capabilies and make the
      copilot hat for raid." · "yes hats are linked to the intent routing, building, copilot, etc." · and, asked whether Guardian becomes an engine:
      "yes to guardian. its not even working well anyways since the dom mutator isnt listening correcly."
      Where it already lives (found, not new): hats are lib/hat-forge.js and docs/2026-09-27-agent-hat-memory-download-manager-phasemap.spec;
      intent routing is inference/settings/settings.eg's intents (coding, spec, reason, debug, copilot: first, wall, then), shown in COS › Settings ›
      Model server › Intent routing. The coder's reading, his to confirm: everything that talks to models moves into inference as a capability
      (Co-pilot, the bridge's jobs, the agent tools, Guardian as an engine); a hat is an intent of inference's routing (copilot, building, coding,
      …) worn by a model; Co-pilot is the hat RAID wears to talk with him and orchestrate, its model always running. "no bridgfe" settled by
      his next words, 2026-12-05: "ollama needs to be migrated as capabilites also rememeber?" — Ollama's bridge (ollama/, ollama-bridge :3749)
      is not kept as a process of its own: what it does moves into inference as capabilities, like Co-pilot's. This supersedes slices a and b's
      "the bridge moves to inference/bridge/" (kept, §0.3). Guardian's DOM listener is the failure to fix in its move, not carry. Not built.
  PC26_lineage_is_the_canvas:
    status: OPEN
    expanded_2026_12_09_every_deviation_a_branch: >-
      His words (2026-12-09): "and the canvas will record each contract. the lineage, the decisions. each constraint is either solved which
      would continue linearly, or worked around which would branch. anything that deviates from the original path, is a branch. that keeps it
      agnostic. emerge already has what ifs, compartments, if thens for counterfactuals. compartments for mental simulations." · then: "pipeline
      and automation workflow. workflow are the steps. the pipeline is the direction or vector right? and emerge has branches." (the same as
      his 2026-12-06 decision, PC49: the pipeline end to end, the direction; the workflow the steps with intelligent gates).
      So the canvas records, per contract: its lineage and each decision. Each constraint met on the way is either solved (the path continues
      straight on) or worked around (a branch). Anything that leaves the original path is a branch, whatever the end state's kind (agnostic,
      his same day: "ideas. systems. outcomes. problem solving. strategy, planning, risk assessment, possible paths. anything."). Emerge's own
      parts carry it, nothing new: whatif forks (each test already runs in one) and if-thens for the counterfactuals, compartments for the
      mental simulations (a branch tried in its own compartment before it is taken). raid/pipeline/branches.eg already draws a run's what-ifs
      and if-thens for the canvas; it records them, not yet as the run's branches off the original path. Found: its header names a spec,
      raid/pipeline/spec/branches.spec (MOD-RAID-BRANCHES), that does not exist.    expanded_2026_12_06_a_builds_lineage_eg_aware: >-
      His words (2026-12-06): "it has lineage already but yes/ like the open canvas feature. yes make it eg aware" · "like the canvas is to
      remove as much need for code as possible . make it as simple as possible to code, debug, edit, cause effect chains. track lineage, etc./"
      Built 0.60.749 (emerge.adaptive.spec AD15e): the canvas opens what Emerge draws. More menu (and the canvas's right-click menu) › Open a
      build's lineage (Emerge): the node screen lists every lineage the compiler wrote and shows the one chosen, drawn by Emerge
      (lineage_view.eg, bin/lineage-view.exe) and served by /api/cos/view/eg/lineages and /eg/view (run-console-preview/server.js). The one
      JavaScript change he allowed ("yes make it eg aware"): the canvas lists and frames; it draws nothing. Next through the same door: node
      kinds read from .eg (a listener's if-then, a gate's iterate; idea hub, 2026-12-06), so each new thing is a kind, not canvas code.
    expanded_2026_11_29_the_canvas_builds_with_him: >-
      His words, 2026-11-29 (ideas, mapped, not built; his order the same message: "keep decoupling"): "remember that each ui for each system
      uses the interaction contract. maybe add the template first. like include it in the end state. like as a condition for completing the
      request. like i want the chat to be able to be aware of nexus when typing an end state. i want to be able to tell it anything and have it
      figure it out like you do, mostly. like each gate holds the intelligence, automation workslow and pipeline options. like can you expand
      the pipeline? like it should be capable of more. the automation engine can do much more i feel like. the canvas isn;t the full story, but
      adding these fields, or options is nice, especially the ability to add more options to gates using the canvas, imagine being on the canvas
      with the flaoting ui, and the chat, and i tell it some ideas i have and it begins to build it, create a preview of the ui using looking
      glass, like im trying to make each aspect of projects easier for users and the llms. like the idearium pipeline mapping for instance."
      Where each lives: (1) the template in the end state, a condition for the request to be complete: the contract template (RQ slice b,
      docs/2026-10-13-projects-raid-and-gates-phasemap.spec) gains a template condition, read by RF0c (idearium/refactor/shape.eg) and the
      pipeline's template (OC9). (2) the chat aware of Nexus while the end state is typed: RQ10 (its tools every system's registry).
      (3) each gate holds the intelligence, automation workflow and pipeline options, and more options are added to a gate on the canvas: here,
      with the automation engine's whole capability offered, not a subset. (4) on the canvas with the floating UI and the chat, ideas told
      become a build, previewed as Looking Glass screens (data, his no-JS rule). (5) every system's UI goes through its interaction contract
      (CS12, the drawbridge). Goal his: each aspect of a project easier for people and for models, Idearium's pipeline mapping first.
    layer: ui
    expanded_2026_11_29_the_canvas_shows_the_work: >-
      His words (2026-11-29): "it needs to show what the agent is doing, with what system, what tool, for what intent. Like it's supposed to be
      like tasker, or automate. The pipeline is for workflow automation, reasoning, systematizing, pipelines, like evrything nexus does. Each step
      builds another node, step, of the entire process of completing the request/end state. Like emergence, or my framework. The conditions
      leading to an end state. The cause to the effect. I want warp 2 built. Like I want the pipeline to actually show each node in relation to
      what's being built. It's too jargon. I want user friendly. I want each step shown. I need to be able to edit the nodes. Like this is to make
      nexus configurable, editable" · "I want the settings for the canvas. Like anything I can adjust I would prefer having options for." · "I
      have all the solutions. Just need them built, wired or integrated" · "that is stupid. each should be running nonlinear."
      Each node says, in plain words: what is being done, by which agent or model, in which system, with which tool, for which intent, and
      what it moves the request towards (its place between the cause and the end state). Every step adds its node as it happens (a gate opened,
      a piece broken down, a tool called, a wall); nothing is drawn ahead and frozen. The end state sits at the end; each node's wire says
      what it causes. Any node can be opened and edited (its intent, its model, its tool, its conditions), and the edit is the pipeline's, kept.
      Plain words on the canvas; the technical record one click deeper. The links are WARP 2's (his, his own): each node a link caused by its
      contract (emerge-field-memory map, CAUSAL), so the canvas is WARP 2 drawn; WARP 2 to be built where it is not. Canvas settings, as the
      model server's (every option his): layout, what a node shows, grouping, colours, what grows and how far, follow the work or stay put.
      Non-linear: a phase's independent pieces run at once (PC23, SB4). Preview first (his rule), in the approved console preview, then COS.
    expanded_2026_11_26_every_next_step_a_node: >-
      His 2026-11-26: "No matter what it is. A new node for any next step. Then we can have a timeline to replay and reuse the pipeline. Then use
      them to learn and optimize. It's the idearium pipeline, the idea pipeline." Every next step, whatever it is (a model call, a retry, a climb,
      a failure filed, a way tried, a phase written, his choice), is a new node grown from the one before, never a change to an old one; so a
      run is a timeline of nodes that can be replayed from any node (PC8 retry from a step) and reused whole (PC7: a met contract becomes a
      replayable pipeline), and runs compared are what the pipeline learns and optimises from (baseline, sigma, delta; PC7 measure). It is
      Idearium's idea pipeline: an idea, its spec, its phases, its phase nodes, each a node that breaks down the same way (UD1, expanded the same
      day).
    james: '"looking better so far. it is supposed to show choices as branches, like lineage is meant to be a part of the canvas like branching into new steps, new paths, parrell processes" (2026-11-25, on the EMB10 run with three adversaries)'
    depends_on: [PC8_operate_a_pipeline]
    files: [cos/ui/run-console-preview/server.js, cos/ui/automation/index.html]
    reuse: "the build record (cos/data/build/cbuild-*.jsonl: each piece, its tries, the model of each, its helpers, its verdicts), the gap tree the canvas already draws (served_by → contains_key_in_obj → contains_key), the Lineage panel's routes (/api/cos/view/lineage); no new store"
    does: >-
      Lineage drawn on the canvas itself, not in a side panel: from each step, its choices branch. A try refused is a branch that ends (its
      verdict on it, red); the next try grows beside it, its model named; a piece split into helpers is a new path down; the adversary's three
      readers and parallel steps are side by side, joined where they merge; the path that passed is the trunk, lit. The panel keeps the
      ledger history and repo lineage as text.
    order: "backend first (the record's tries and helpers as a tree from /api/cos/view), then a live-data preview shown to him, built only on his yes (preview before build)"
    proof: "the EMB10 run e1968c61 drawn: served_by's 60 tries as branches by model, its helpers as paths, contains_key's adversary readers in parallel; each branch opens its try (prompt, body, verdict)"
    expanded_2026_11_25: >-
      James, the same day: "like this will show the entire process for the llms, direction of each pipeline, learning process, to name some, i
      want this to be agnostic still. think of that this could do. entire thought processes, reasoning behind desicion, frameworks, problems
      solving processes, problem docomposition, iteration, cross domain synthesis using parrallel pipelinelines, to match identicle primitives,
      principles, patterns, or invariants. the overlap. like my mind, my framework., look at it". His framework already names it (innovation
      toolkit addendum, "The direction of thought"): "Vectors are the yarn of cognition, linking ideas, systems, subsystems, domains, and
      experiences" · "Yarn Mapping: Visualize vectors as threads connecting nodes of meaning across systems". So the canvas draws his yarn,
      agnostic of what made it: one record of nodes (a thought, a step, a try, a decision, a primitive) and vectors between them, each vector one
      of his kinds. Divergence = exploration (choices, tries, branches). Convergence = synthesis (merges; a helper joining its parent). Oscillation
      = flow (iteration, create and critique, his "Iterate & Integrate" feeding back to the root). Colliding = tension (the adversary's readers
      disagreeing, his Part 4 "Tension as Fuel"). Parallel = amplification (parallel processes). Perpendicular = contrast (another domain).
      Each node carries why it was chosen (the reasoning behind the decision). Sources plug in, none special: the build record (the LLMs), a
      pipeline run, RAID's decisions, Idearium's ideas, a framework trial, his notebook. The overlap: parallel pipelines, one per domain (his
      meta domains), each decompose the same problem; nodes whose primitive, principle, pattern or invariant is identical across them are
      drawn joined, and counted by his own rule (Part 3): one an anomaly, two a coincidence, three an invariant; the deviation between them in
      sigmas, the gap in deltas (T4).
    slices:
      a_the_yarn_record: "the agnostic record (nodes, vectors with his six kinds, why) as an Emerge contract; the build record read into it first (tries diverge, helpers converge, the adversary collides); /api/cos/view/yarn"
      b_drawn_on_the_canvas: "the yarn drawn on the canvas, each kind its own line; the trunk (the path that passed) lit; a node opens its content and its why. Preview first, on e1968c61"
      c_more_sources: "pipeline runs, RAID's decisions, Idearium's ideas, a framework trial: each a plugin writing the same record"
      not_eravos_2026_11_25: >-
        His, the same day, shown a live-data preview of the canvas (the EMB10 run as boxes and threads, with lenses and add-a-step) after the
        coder suggested ERAVOS's canvas as its home: "Not eravos". The canvas is COS's own, in its Automation tab (PC8); ERAVOS stays apart.
      grows_from_the_gates_2026_11_25: >-
        His, after the coder drew a separate preview: "No. We have the canvas. What is hard to understand. Anything starts as the first step.
        Then everything branches from that one, one by one from the gates." So no new view: COS's canvas (PC8) is the lineage. A run starts as
        one step; each gate's decision adds the next step(s) to the running run as branches (a refusal adds a retry beside it, a split adds
        its helpers below, the adversary adds its readers in parallel, a pass joins back), and the canvas draws them as it draws any step.
        Found the same day: today a pipeline's steps are all declared before it runs, and a gate only takes or skips a branch already there
        ("when", "onFail"); the build hides its branching (18 pieces, 110 tries, the helpers, the adversary) inside one script step, so the
        canvas shows one box. The slices this makes: (1) a gate may add steps to its own running run (pipeline.js, saved to the run's file,
        each with depends_on its parent: persistence); (2) the build reports each piece, try and helper as such a step instead of hiding them;
        (3) the canvas draws added steps live. Backend first; nothing new to build in the UI if the canvas already draws any step.
        Then, his: "Like a tree of branches. Like each event, step, decision, action, like nothing in nexus wouldn't be explicit". So the rule:
        every event, step, decision and action in Nexus is a node with its parent, on one tree from the first step (a model call, a gate's
        verdict, RAID's yes or no, the supervisor's act, a failure mode); nothing happens that is not on it. PC28's cause and effect is this
        tree's edges; PG5's RAID decisions and reports are its decision nodes.
        Then, his: "Everything is. Macros. Frameworks. All of it. Look at all the phases." The coder's census of all 261 maps (1,379 phases),
        2026-11-25: 95 phases name a macro, framework, event, ledger, lineage, tree, trace, timeline, snapshot or record; 93 are not built. He
        has said this before: L15 (2026-11-17) "Using the pipeline as a dicision tree. Like dynamic, like a lineage. A visual canvas ... like
        the pipeline is everything", and L16's contract ledger "from the moment the compartment gets created". The open phases are pieces of
        this one tree, by family:
          the tree itself: L15, L16, KT1 (one semantic tree, observations at any node), FR7 (the causal record: phase → run → attempt →
            change → test → version), PC24 (every request a timeline), TL3 (one timeline per work, a projection, never a second record)
          events as nodes: SW3 (an event per call in each system's own ledger), VC1 (a change per event; shelved), CE5, MR2, MR9, OL9
          macros and frameworks as steps: CM1 (the pipeline absorbs macros and automation), PC2 (procedures and frameworks as steps), Q2,
            SF2, KB4, PL8, MR6, MG7, UM1, SN1, CM3, BM1
          rewind, snapshot and branch: CP5a, CP5c, CP5d (rewind and branch a compartment), GW7, GW11, TL4, CV3, DBG5, IF4, OL8, L12, DK7, F2
          decisions and provenance: PV1, EW1, RA1 (root cause through provenance), APV0, APV4, GW3, SE2, FI8, PS1
          ledgers: PF0, JL1, MK1, MK2, GC6, SL11, IN2, CIE3, EQ2, EQ5, PIC2, OL10, FR1, FR6, CN11, VE1, VE4, VE6, GD5c, FX1, PD2, MT1, MT6, AC9
        The rule that joins them, his and TL3's: one tree, every node a file with its parent (persistence), each system writing its own
        nodes (sovereignty, AXIOMS §5.16), the canvas and every timeline a view of it, never a second record. Each family's phases are
        expanded into this tree, not written again (phase-ledger covers).
      d_the_overlap: "parallel pipelines per domain on one problem; identical primitives, principles, patterns or invariants matched and joined; counted anomaly, coincidence, invariant; sigma and delta shown. Its proof is registered in FRAMEWORK-THREADS before it runs"
  PC27_each_output_measured_by_his_equations:
    status: OPEN
    layer: backend
    james: '"I was thinking, we need metrics for each output. so then we could mathmatically quantify each output. thats simple to understand if its incorrect, as long as we have the math, and the variables for the equations correct in relation to the metrics. look at the intelligence system and my framework. some expiremental equations, i have worked on a bit" (2026-11-25)'
    depends_on: [PC26_lineage_is_the_canvas]
    files: [intelligence/equations.eg, intelligence/test/equations.test.eg, cos/ui/run-console-preview/server.js]
    reuse: "his equations (innovation toolkit addendum Parts 2, 3, 5, 6 and Section 6); the intelligence system's measures (rfr2 delta and sigma, baseline.js, the crystallizer's three-and-lift, snr.js fidelity, adversarial.js, friction.js); the build record and the adversary gate's verdicts as the data; no new store"
    does: >-
      Every output (a node of the yarn, PC26) carries its metrics, each variable of his equations defined as one measurement, so a wrong output
      and a wrong equation can both be seen. For a piece the pipeline builds: Fidelity = the share of its contract's examples and the adversary's
      agreed cases it passes; Alignment = its parent passes with it (it serves the sentence it was written for); Expansion = the new cases it
      added to its contract, and the pieces that reuse it; Signal = Alignment + Fidelity + Expansion (his Part 5). Tension = the readers'
      disagreement, tensions over cases (his Part 4). Slope = the change in Fidelity from one try to the next (the learning gradient). Flow =
      Expansion × Contraction × Balance (Part 2): distinct bodies tried, refusals acted on, and how even the two are. Weighting = Urgency ×
      Importance × Fidelity × Slope and Leverage = Tension × Weight × f(Slope) (Part 6, Section 6) rank which gap is worked next. Cost beside
      them: tokens, seconds, the model's size (his "the smallest model to complete the task"). The equations live in Emerge, one function each.
    rule: >-
      An equation is a claim: it is tested, not trusted. Each is registered in FRAMEWORK-THREADS with a prediction before it is used to decide
      anything (for example: pieces with higher Signal are refused less by the adversary afterwards), measured on real runs, and marked held or
      failed. A failed one is kept and its variables re-examined (his: "as long as we have the math, and the variables for the equations correct").
      Known mismatch to settle first: friction.js's slope only amplifies, his f(Slope) inverts past a threshold (toolkit × intelligence, row 34).
    proof: "EMB10 run e1968c61's pieces each with Fidelity, Alignment, Expansion, Signal, Tension, Slope and cost; the prediction registered before, and its result on the next run"
    decided_2026_11_25: >-
      Asked which reading of Priority (÷ Urgency, or Weighting's × Urgency, or a typo) and of Signal (sum as written, Fidelity as a gate, or a
      product) he meant, he answered: "we can test these. nexus is my mind externalized. the entire project is a projection" · "we are figuring
      these out. i can give you the original framework". So no reading is chosen: each is a competing form, all computed side by side on the same
      outputs, and the data decides which predicts best (which ranks the gaps that pass first; which scores the outputs the adversary later
      refuses lowest). Every form and its prediction is registered in FRAMEWORK-THREADS before the run. His original framework, when he gives it,
      is the source the forms are checked against.
    his_original_2026_11_25: >-
      He gave it the same day, with: "None of this is an undeniable fact that can't be scrutinized, in fact, I welcome the opportunity to adjust
      my models" · "These are consistent patterns, invariants, and methods that I have tested" · "truth and epistemology are what expand
      humanity". The repo copy (docs/innovation-toolkit-addendum.md) matched it but for two lines, added there. Only the framework went into
      the repo; what he shared of his life stays his.
    equations: >-
      Each of his, its variables as measurements on a pipeline output, and the claim that tests it (registered before use; the coder's reading
      of each variable is marked as the coder's and is itself under test).
      (1) Signal = Alignment + Fidelity + Expansion (Part 5): Alignment = its parent passes with it; Fidelity = examples and agreed adversary
      cases passed / all; Expansion = cases it added + pieces reusing it. Claim: higher Signal, fewer later refusals. Forms: sum, Fidelity × (A+E), product.
      (2) Flow = Expansion × Contraction × Balance (Part 2): distinct bodies tried; refusals acted on (the next try changes what was refused);
      1 − |E − C| / (E + C). Claim: higher Flow, fewer tries to pass.
      (3) Gap counting (Part 3): a failure mode seen once an anomaly, twice a coincidence, three times an invariant, its deviation in sigmas, the
      gap in deltas. Claim: an invariant failure mode, once fixed, removes more later failures than an anomaly fixed. Already code: the crystallizer.
      (4) Idea Vector = Direction × Magnitude = Tension × Emergence: per try, Direction = toward or away from passing (Fidelity's sign of change),
      Magnitude = its size; Tension = readers' disagreement; Emergence = new cases. Leverage of a Node = Σ(vector contributions × f(slope) × weight):
      a piece's leverage over the tries and pieces that touch it. Claim: high-leverage nodes are the ones whose fix unblocks most.
      (5) Priority = (Efficiency + Effectiveness) / Urgency and Weighting = Urgency × Importance × Fidelity × Slope (Part 6): Efficiency = pieces
      unblocked per token; Effectiveness = pieces downstream of it; Urgency = its depth on the critical path; Importance = what depends on it;
      Slope = Fidelity's change per try. Claim: ordering gaps by it finishes a phase in fewer tries than the order today. Both forms, side by side.
      (6) Leverage = Tension × Weight × f(Slope), f rising then inverting past a threshold (Section 6); Novel Leverage = that − tolerance; slope
      tolerance = certainty + structure. Claim: the threshold is findable: tries past it stop gaining. friction.js is checked against it.
      (7) Data leverage gradient = Discomfort + epistemic questioning (Section 10): the adversary's refusals and tensions per output. Claim:
      outputs that drew more of them and then passed break less later.
      (8) Creativity space = slopes + gaps/free space (Part 1) and Meaning = T × effort = E1 × G × E2 × C2 (Section 6): not measured until he
      says what E1, G, E2 and C2 are.
  PC28_the_pipeline_observes_itself:
    status: OPEN
    layer: backend
    james: '"just getting the pipeline built. we can have everhing in the pipleline. the resource monitor. events in the event ledger, failure mode reports. cause and effect from the event." (2026-11-25) · before it: "not duel boot. also we can use qumu in cos for the development."'
    depends_on: [PC8_operate_a_pipeline]
    files: [cos/automation/pipeline.js, cos/manager/resources.js, cortex/boot.js]
    reuse: "each step's own event ledger (runs/<run>/<step>.process_step, 0.60.538, his 'need an event ledger per step'); resources.js's per-compartment samples with baseline and sigma; Cortex's failure-mode intake (POST /api/failure-modes); the automation.pipeline.task events already emitted"
    does: >-
      Everything a run does is in its own record. Each step's ledger also carries the resources while it ran (RAM, VRAM, CPU, each model
      engine's, from resources.js) and every model call (model, tokens, seconds, verdict). A failed step files its failure mode with Cortex,
      with the step's ledger as its evidence, and Cortex's count (anomaly, coincidence, invariant) comes back onto the step. Cause and effect:
      each event names the event that caused it (a refusal names the try, the next try names the refusal it answers, a slow call names the
      memory pressure it ran under), so any outcome can be walked back to its causes; the canvas draws these as PC26's threads.
    later: >-
      His: a QEMU virtual machine as a COS compartment, a small Linux to develop COS-as-OS in (cgroups, freeze and thaw, its own swap), no dual
      boot. Recorded, not started: after the pipeline builds itself.
    proof: "an EMB10 run whose steps each hold their resource samples and model calls; a refused piece walked back through its causes to the event that started it; one failure mode filed by the run itself and counted by Cortex"
  PC29_copilot_orchestrates_nexus:
    status: OPEN
    layer: backend
    james: '"Need copilot to orchastrate nexus." (2026-11-25); asked which, he chose "Nexus''s Copilot" (the service on :3750, his, the pane in Clear Glass). Before it: "everything goes to the pipeline. each request." · "This is meant to be autonoius"'
    depends_on: [PC26_lineage_is_the_canvas]
    files: [copilot/tool-runtime.js, copilot/server.js, copilot/intents.js]
    reuse: "COS's pipeline door (/api/cos/automation/pipelines, /pipeline-runs, run, continue, cancel), its event stream (/api/cos/events), RAID (every act with proof), the growing run (PC26 slices 1, 1b), Copilot's own intents and tool runtime; Copilot reaches COS only by route (§5.9-§5.16)"
    does: >-
      Copilot orchestrates Nexus through the pipeline. a) Its tools: list pipelines, run one (with its input), read a run as its tree (each
      step, its parent, why, verdict), continue, cancel: COS's own routes, each act Copilot's, said as "agent:copilot". b) A request is a run:
      what he asks Copilot (build a phase, fix a failure, "build EMB10") starts the matching pipeline in COS, the request its first step.
      c) It watches: on COS's events, a run that failed and was not recovered is Copilot's to look at; it reads the tree, decides the next
      branch (a different model, a diagnosis, a smaller piece) and asks RAID with the run's evidence before starting it; what it cannot
      decide goes to him, with the readings.
    proof: "a: from Copilot, list pipelines and read EMB10's last run as its tree; b: asking Copilot \"build EMB10\" starts the EMB10 pipeline in COS; c: an unrecovered failure seen and a next branch proposed through RAID, with its evidence"
    expanded_2026_11_26: >-
      His, after slice b: "No \"build emb10.\" I'm not remebering that. Copilot needs to be able to search nexus. When I ask about a phase,
      performance, debugging. Like needs to be able to figure out what I need from nexus and build what nexus cant do currently. Like I do
      with you." Measured the same night: asked "where is EMB10 at? is it built yet and what is it stuck on?", Copilot answered from its
      general context ("No specific details are provided about what EMB10 is stuck on", recent events, "Ollama: Not running") while the
      answer was on disk (EMB10's ledger and map, its build record: 13 of 18 pieces, served_by held at 110 tries; its run; its failure modes).
      d) Copilot looks before it answers: a question naming a phase, a run, a system, performance or a failure gathers Nexus's own records
         first, deterministically (the phase's map entry and ledger, its last build record and pipeline run as a tree, its failure modes, the
         benchmarks, the resources), and the model answers from them, naming where each fact came from; commands are never his to remember.
      e) What Nexus cannot do goes to Idearium's His request pipeline (his words → intent → phase → build), the gap named, and Copilot says
         what was started; the coder's interventions are its first inputs (UD9).
  PC_D18_what_he_meant_2026_11_24:
    status: "OPEN — his"
    readings:
      a_where_hats_live: "(a) lib/ as he said, where hat-forge.js is today; (b) the model server's own folder. §5.9 says lib/ is not a home for what a system uses; his word and the axiom differ, so it is his"
      b_which_timeline: "(a) one per pipeline and one per contract; (b) one per contract only, written to fulfilled; (c) timelines inside timelines: a Nexus-wide one by day holding each pipeline's and contract's own"
      c_what_a_chunk_is: "(a) a step; (b) a file the request writes; (c) a gate check"
      d_the_engine_download: "llama.cpp's own release (GitHub, the CUDA build for the GTX 1650), confirmed by him before the first download"
    decided_2026_11_24:
      a_where_hats_live: 'DECIDED (his): the model server''s own folder. "Yes move to the model." (§5.9: lib/ is not a home for what one system uses)'
      d_the_engine_download: >-
        DECIDED (his): llama.cpp b12716, CUDA 12.4 (llama-b12716-bin-win-cuda-12.4-x64.zip 358.6 MB and cudart-llama-bin-win-cuda-12.4-x64.zip
        391.4 MB), sha256 checked against the release; unpacked first into inference/data/engines/llama.cpp/b12716-cuda-12.4/, then moved by his word into the old Ollama folder,
        C:/Users/horri/AppData/Local/Programs/Ollama/lib/ollama/ ("It should be in the old ollama folder"), where models.eg already looks; the
        model server's models hook, through COS, names it there. The zips stay in the first folder. His words: "Download CUDA 12.4.
        Not Vulkan. And don't download both yet." · "I'd keep the backend swappable: CUDA 12.4 = primary NVIDIA backend. Vulkan = fallback and
        benchmark candidate. CPU = fallback when GPU execution isn't viable. Then COS can measure actual throughput, latency, GPU utilization and
        memory pressure rather than assuming CUDA wins." · "Your GTX 1650 has only 4 GB VRAM ... You'll likely need partial GPU offloading."
        (gpu_layers per model, settings.eg). The coder's error, said: the engine was first put at "about 30 MB"; the CUDA build is 750 MB.
    recommended_2026_11_24_not_yet_his: >-
      The coder's split, asked of him and not yet answered: Ollama's system (model list, dispatch, idle unload, the tape) moves into the model
      server, Ollama itself an engine plugin; Copilot stays its own system (a client of the model server, its hat kept there); Idearium's
      pipeline tools move to COS (his 2026-11-17 rule); agent tools go to the systems they act on, each a hook in that system's component
      registry, the model server keeping only which hooks each hat may use (§5.16).

# ── ADDENDUM 0.60.648 (2026-11-24) — PC25 b built: the bridge's model calls go to our own model server ──
# James, 2026-11-24: "migrate the bridge into the model server/" · "i just want to get back to the pipeline". ollama/lib/ollama-client.js (changed, no
# new file, §17.13): a model the model server holds (its models hook, through COS's drawbridge, §5.16) runs on that model's llama-server, started
# detached from the launch hook's plan (inference.eg launch: engine, server.eg args_for from the model's own settings, port) when it does not
# answer; Ollama is the second backend (PC_D17). models.eg names "ollama.com/…" by the ladder's short name. Proof: the 3b answered through the
# bridge's door on the GTX 1650 (61 tokens/s warm; the first request ~100 s while the engine warms); inference tests 10/10; the bridge's two failing
# tests (reply continuation, OA-003) fail the same on main. Open: chat with tools still goes to Ollama's /api/chat; the slot split (-np divides -c:
# the 3b's 4096 over 3 slots is 1,365 tokens a request) to set with him in COS › Settings › Model server; a full build round on the 3b.

# ── ADDENDUM 0.60.649 (2026-11-24) — PC25 b: a model keeps its port; the bridge checks who answers ──
# James, 2026-11-24: "if its repairing itself. why is it stopping?" Found on the first end-to-end run on the model server: ports by place in the
# list moved the 3b when DeepSeek arrived, and DeepSeek's port kept answering with the 3b, so every wall climbed back to the 3b and the repair
# loop retried the same model until a round gained nothing. settings.eg port_of: a port from the model's name (sha256, 9931 + n mod 1000, the next
# free on a clash); the bridge uses an answering engine only when its /v1/models names that model's file. Proof: settings test (a model keeps its
# port when another is added); 11/11 inference tests; bridge tests pass.

# ── ADDENDUM 0.60.650 (2026-11-24) — PC20 built: COS's supervisor owns the model engines ──
# James, 2026-11-24: "can you hook that into cos superviser?" (after two leftover 3b engines held 3.8 GB and only COS's account could end them).
# inference.eg declare(): one process per model that is on (cmd the engine, args server.eg args_for, healthUrl its port, onDemand) written to
# inference/inference.cos (this PC's paths, gitignored), on each launch; supervisor.js rescan() + POST /api/cos/systems/rescan declare a new
# process live (never a running one, nothing started); the bridge rescans and touches the engine's process instead of spawning it. Reuse: the
# supervisor's declare (SC4), touch and idle reaper (on demand), restart and circuit. Proof: SV-09 (rescan adds live, starts nothing), SV-08 counts
# the engines apart; SV-04 flaky before this (1 in 3). Open: COS's restart (his act) to run it; files_added named cos/inference/*, built as inference/.

# ── ADDENDUM 0.60.651 (2026-11-24) — PC8 slice d built: the run console is COS's Automation tab ──
# James, 2026-11-24: "build the tab. i need to be able to use the pipeline alos" · "now the preview can strip it, no ui should have what the backend
# doesn't. ui should float on top". cos/ui/automation/console.html, made from the preview: every read and act a COS route (automation pipelines,
# pipeline-runs, run/pause/continue/cancel, systems, usage, lab, console, cli, catalogue); what COS has no route for is stripped (model calls, lineage,
# baseline, retry, model change, the phase/component/command/framework/template pickers). The Automation page opens on it (Console tab); the Lab
# is its last tab and off the rail (contract.json nav none). Decided by his words and §5.16 (the UI reaches only COS's door). Not checked in Clear
# Glass: its driver cannot open a window on this PC (said); checked in the built-in browser instead.

# ── ADDENDUM 0.60.652 (2026-11-24) — PC8 slice d: the Automation tab is the console itself ──
# James, 2026-11-24: "Nope the whole tab." · "Fuck iframes. Build the automation tab better." cos/ui/automation/index.html is the console (a COS page:
# core.js, COS.page); the old engine page is engine.html, from More, until workflows, the desktop driver and supervision are console panels (next).
# Under the canvas, the build as a bar of its pieces (green passed, grey waiting, red held or failed) from /api/cos/lab: the first form of PC23's
# bars, on data COS already has. The Lab is a console panel.

# ── ADDENDUM 2026-11-25 — PC8 slice d, what he wants, so it is not lost (his words; the coder's mistake said) ──
# James, 2026-11-25, after 0.60.651-652: "okay but i didn't ask you to strip it. it was critisized thoroughly. it was almost exactly how i want it" ·
# "im saying the preview from the console preview was the exact one i wanted. not a version but identicle as possibel" · "i want the automation build
# the same. not stripped. but built" · "like dont let it get lossed."
# DECIDED (his): COS's Automation tab IS cos/ui/run-console-preview, identical as possible: every part it shows works, nothing removed or greyed
# out. 0.60.651-652 got this wrong: the coder read "no ui should have what the backend doesn't" as strip, and removed model calls, lineage, the
# baseline, retry, model change and the phase/component/command/framework/template pickers; that read is withdrawn. The rule stands the other way:
# the BACKEND gets what the preview shows. What each part needs (the coder's census, 2026-11-25): COS has pipelines, runs, systems, the terminal and
# run/pause/continue/cancel; COS's engine has save, new, duplicate, retry (resume with redo), ERAVOS (from-erv) and the baseline, unlisted in its
# contract; the bridge has model calls (/api/jobs); Idearium has phases, lineage and the build's gate tree; each system has its components and
# commands; frameworks and templates have no owner route yet. So the work is COS reaching each owner's own routes (the drawbridge, §5.16).
# OPEN, his: the language of that COS piece (COS is JavaScript today; his "Stop using ... Js" of 2026-11-24; Looking Glass and Emerge the lasting
# form, his 2026-11-25). Until he answers, the live tab is 0.60.652's (stripped) and nothing more is changed.

# ── ADDENDUM 2026-11-25 — what stops the pipeline fixing itself, found on the end-to-end runs (his order: "the pipeline is the end-game") ──
# James, 2026-11-25: "like it should get to a point where it can build itself, and fix itself when it cant, the pipeline is the end-game" ·
# "keep working on the pipeline, so it can fix itself. build nexus, contineu". Found, the coder's, each with its evidence:
# - F1 a hung round has no limit and says nothing: EMB10 runs cd9b8b7a and 22c0efc7 stopped writing rows after their pieces passed (09:15:53,
#   09:34:56) and sat; the same build in a worktree finished in seconds (examples-failed). Likely a wait with no time limit on another system
#   (COS froze at the same time). Needs a per-round quiet limit: no new row for N minutes ends the round, said, and the pipeline retries.
#   Interim, data only: the EMB10 step stops after 45 min and retries twice (was 6 h, no retry); the pieces are on disk, so a retry resumes.
# - F2 Cancel does not stop a running script step: POST pipeline-runs/:id/cancel answered ok, the run stayed running (22c0efc7).
# - F3 COS freezes while an Emerge hook runs: COS runs <system>/cli.eg with a blocking call, the bridge asks the model server's hooks about
#   once a minute, and COS did not answer its own health for over 15 s (09:45).
# - F4 a piece passes alone and the module fails: all 5 EMB10 pieces compiled, the module failed its 14 examples; each piece's brief carries
#   the whole phase's does-text, not its own example lines (EMB8's per-function contract did not reach these pieces).
# Order, the coder's reading, his to change: F1 and F2 first (a pipeline that cannot stop a hung step cannot heal), then F4, then F3. Each fix
# in Emerge or data where it can be (his "no js"); where only JavaScript can carry it, asked first.

# ── ADDENDUM 0.60.653 (2026-11-25) — PC8 slice d: the Automation tab is the preview, the same, built ──
# James, 2026-11-25: "okay fix the automation tab. then continue the pipeline. the pipeline and emerge are vital". cos/ui/automation/index.html is
# cos/ui/run-console-preview/index.html with 49 lines changed: its reads to /api/cos/view/* (the preview's own server.js, its handler exported and
# mounted in COS's manager: moved, not rewritten), and its later actions joined to COS's routes (run, pause, continue, cancel, retry from a step,
# save, duplicate, export). Change model and Open on ERAVOS stay later (no backend). The JavaScript, said: the moved server is the preview's own; the
# manager gained one line to mount it; the page gained one helper for its acts. Needs COS's restart.

# ── ADDENDUM 0.60.654 (2026-11-25) — F1's cause found and fixed: the sandbox copied every data folder ──
# James, 2026-11-25: "okay pipeline". The hung rounds (F1) were not waiting: profiled, the build spent 98%% of its time in fs.cpSync under
# lib/proposal-evidence.js shadow(), copying every folder named data in Nexus for the expectation test, onto C: (872 MB left). A shadow now copies a
# data folder only when it is under 2 MB; a bigger one is an empty folder (a test still cannot write into real data). 0.7 s and 1.1 MB in COS's
# folder. F5, found the same hour: COS resumed every interrupted run at each restart, so two copies of one build ran on the same pieces.

# ── ADDENDUM 2026-11-25 — the build is a reusable procedure of maps, phases and specs (his words) ──
# James, 2026-11-25, looking at the EMB10 step ("Run your script: build-phase.js"): ".phases, specs. like we have maps for this, why a js file?" ·
# "also like i want the idearium build pipeline to be a reasuable procedure. like if i have an idea that i give copilt, then it uses the build
# pipeline in idearium. like the entire pipeline in the canvas, editable, programmable, accessable." · "also a .spec file would be something it needs
# to build like idearium does."
# DECIDED (his): (a) a pipeline's steps are Nexus's own nodes (a map, a .phase, a .spec), not a script file: the step names what to build and the
# pipeline knows how; (b) Idearium's build pipeline is one reusable procedure, every stage a step on the canvas (edit, program, open any stage);
# (c) an idea he gives Copilot becomes a request that runs that procedure; (d) a .spec is an input it builds from, as Idearium builds from a spec.
# Reuse, the coder's census: PC_D15 (a box can be a phase, built by the build pipeline for that phase), DB1-DB5 (the build's stages moved into
# COS through the drawbridge, the Code tab first), PC13 (his request built by the pipeline), RAID's request lifecycle (an idea as a request).
# Open, his: the order against F2-F5 (the pipeline healing itself).

# ── ADDENDUM 0.60.655 (2026-11-25) — F2 and the orphans: COS stops what it starts ──
# James, 2026-11-25: "you need to fix it so cos can shut it down. like that needs to be solved." · "this is meant to be autonomous." Found: after COS's
# restarts the model engines ran with no process held by COS (state declared, pid null: DeepSeek on 10809, the 3b on 9942, an old 3b on 9931), so
# only Task Manager could end them, and DeepSeek's memory starved the PC (0.1 GB free); cancel only flagged a run. Built: supervisor _claim (a
# declared process answering on its port is adopted, on touch and each minute), _sweepStrays (a declared program running unheld is ended, ledger
# stray-ended), scripts.js stop(owner) and _endTree (taskkill /T) on cancel and on the time limit. Proof owed: the supervisor tests read the PC's
# real free memory and failed alike on old and new code at 0.4 GB free; rerun when memory is free.

# ── ADDENDUM 2026-11-25 — the proof is Nexus running on what the pipeline built: a feedback loop (his) ──
# James, 2026-11-25: "Your having it build something real right? Useless examples build useful files. Capability proves competency, not tests
# passing." · on the answer (land the 3b's EMB10, the bridge's engine decisions run on it, the JavaScript it replaces deleted): "you know why I love
# this idea? Because it's a feedback loop." DECIDED (his): a piece the pipeline builds is proven only when Nexus runs on it. The loop: the model
# writes code, Nexus runs on it, a break in real use becomes a gap with its lesson (RL_D10), the pipeline rebuilds it, Nexus runs on the better one.
# Tests and capability become one; each failure leaves a lesson, a hint or a sharper spec, so the next build starts better (his "intelligent gates
# that compound"); piece by piece (the engine decisions, then Idearium's Code tab tools, then the rest) Nexus is written by its own smallest model
# and kept running by its own pipeline: the end-game he named (PC13), reached by repetition. Proof log entries need this: his words, the piece, the
# code it replaced, and a run anyone can repeat.

# ADDENDUM 2026-11-25 — the pipeline is the mind (his)
# James, 2026-11-25: "everything goes to the pipeline. each request. the pipeline will be everything for thinking, reasoning, memory, choices,
# the pipeline will be the mind. think of that." Before it, the same day: "everything should be routing through raid" · "the pipeline is the
# end-goal". Read with his framework: a request is a node; its steps are the thought (PC26's yarn: diverge, converge, oscillate, collide);
# RAID's yes with proof is the choice (PG5, the build's wake); the run's own record is the memory (PC28: every event, its cause); the
# equations measure each output (PC27); the failures feed back to the root (his "Iterate & Integrate"). The direction for every door that
# takes a request (the bridge's jobs, Copilot, Idearium's Code tab, RAID's queue): it becomes a pipeline run, so nothing is thought outside it.
# Not built: today only builds run as pipelines; the other doors are named for their own phases. Cost, said: the pipeline becomes the one
# path, so its speed and its uptime become everything's (a request that waited a second waits a run's start).

  PC30_the_library_of_pipelines_renamable_not_a_drop_do:
    status: pending
    depends_on: [PC8]
    does: >
      His 2026-11-26: "the pipelines need to be renamable. a library not a drop down." The Automation tab opens on its Library (built, hidden today): every pipeline as a card with its name (renamed in place), its origin, its end state, its last run and its schedule; the drop-down goes. Preview first (his rule).

  PC31_origin_first_end_state_last_on_every_pipeline:
    status: pending
    depends_on: [PC26, PC30]
    does: >
      His 2026-11-26: "the raid compartment created with the request, needs to be the beginning of each pipeline. where it originates from, and the end state need to be shown on each. like it needs to all be explicit." Every pipeline's first node is the RAID request it came from (its .input, its compartment, who asked and why) and its last node is the contract (the end state and its conditions, RAID's verdict); the canvas draws both, and a run's tree hangs between them.
    expanded_2026_11_29_the_work_surface: >-
      His 2026-11-29: "the first node needs to be the compartment thats being used as the workarea. like the one that raid creates. like all of
      the files and context, contract, dag, pre-req, all of the pipelines outputs? like everything the pipeline has produced? or should it be
      per gate? like each step is a node that is also the work area or work surface, which could also be a model for the learning?"
      The coder's reading, his to confirm: both, in layers, not one or the other. (1) The first node is the request's RAID compartment, the
      work surface of the whole request: its files, context, contract, DAG, prerequisites, and every output the pipeline has produced, each
      named by id (RQ2's ledger). (2) Each gate holds the slice of that surface its node needs and leases it (his tool contracts, 2026-11-26:
      granted in the gate, expiring when the gate passes, PC5); when it passes, the gate snapshots what it read and what it produced. (3) Those
      snapshots, in order, are the run's timeline (PC38: snapshot_at, changes) and the learning model's examples: what a node had, what it did,
      what came of it. One surface, sliced per gate, recorded per step. Why not only per gate: the contract, the DAG and the end state belong to
      the request, not to one step; why not only one surface: a node that sees everything cannot be replayed or learned from on its own.
    expanded_2026_12_03_context_first_each_gate_a_checklist:
      james: >-
        "see this. not at all what it should be doing. all the context first. then each gate holds it. each node and gate have a corosponding id
        for the context to distribute to the relevant gate. can you get that working? like each gate is a check list. like have it break each node
        and gate down as much as possible. each gate has what it needs. everything is mapped first, specced, phased, chunked per gate in relation
        to the dag," (2026-12-03, shown the RQ2 build stopped at its Build gate) · then: "do the highest leverage steps possible to get the
        pipeline coding, problem solving."
      found: >-
        The context step's answer never reached Build: the engine hands a step only the outputs of the steps it waits on
        (cos/automation/pipeline.js scope), Build waited on the DAG step alone, and its takes: [context] was a label.
      slice_a_built: >-
        cos/pipeline/workarea.eg (index: every piece of context an id <request>/ctx/<n>; distribute: each gate's checklist rows answered by the ids
        that hold them, a row nothing answers a gap, what no gate takes said as unplaced; check; prepare), its test 5/5. cos/pipeline/plan.eg: every
        gate mapped before the run as a checklist of rows ({ id, need, from: context | gate:<id> | him, required }); one context step first for
        everything (what the phase does, its proof, its files); a work area step (POST nexus://cos/api/cos/pipeline/workarea, cli.eg workarea,
        index.js workarea) that answers 409 naming the required rows nothing answers; every later step waits on it and carries its own slice to
        its system as "gate". nexus://cos resolves to COS itself (server.js). runmap.test.eg 7/7 (the waves: context, workarea, dag, builds); the
        planned pipeline passes the engine's validate; its bodies render to valid JSON through the engine's template.js.
      open: >-
        (1) COS must restart to serve the route (his). (2) Idearium's build does not read "gate" yet: it still finds its own context; making the
        build take the gate's slice (and the 3b's prompt take only it, cos/build/context.eg fit) is the next lever. (3) Relevance is word overlap
        (context.eg); the gap field or RAID's SNR replaces it (his to choose). (4) Each row as a row of the request's DAG table in its compartment
        (the lifecycle map L2 expanded_2026_12_03) is the table this checklist becomes.

  PC32_axioms_conditions_triggers_schedule_and_retries_:
    expanded_2026_12_03_retry_per_gate_type_request_contract: >-
      His 2026-12-03: "get the pipeline working. gates hold the context. each contract to an agent needs to be fullfulled. retry logic for each
      gate. each request or contract has its own retry logic gate tpyes have their own." Built (slice a): cos/pipeline/gate.eg retry_policy and
      next_try (Emerge, gate.test.eg 13/13): a policy { max, wait_ms, factor, cap_ms, change } from the gate type, then the request (the run's input
      retry, or the task's own retries), then the contract (its failure.retry_limit), key by key, each key saying where it came from. Each gate type
      carries its own (build-pieces, build-plan, emerge, check, verify, node). The automation engine (cos/automation/pipeline.js) sets a typed
      gate's tries and the wait between them from it, the next try's change said on the step; the build (cos/build/emerge-build.js) gives each piece
      1 + max tries from build-pieces, a request's --retry over it; build-phase's rounds take a request's retry.rounds. CP-04 and CP-08 now set
      their requests' own retry (max 0): typed gates used to get one try per request whatever their type said.
    status: pending
    depends_on: [PC30]
    does: >
      His 2026-11-26: "we need axioms per node, pipeline, conditions, triggers, and a ability to schedule. edit retry logic." Each node and each pipeline carries its axioms (constraints checked before it runs: WARP 2's link through the field's constraints), its conditions (when), its triggers and schedule (the engine's own, the Schedule page made visible), and its retry logic (how many, how long between, what changes on each try: a bigger model, a smaller piece), all editable on the canvas and saved in the pipeline's node file.
    expanded_2026_11_29_the_gate_holds_the_intelligence: >-
      His 2026-11-29: "Regression gate should be cheap right? Like the gates should hold all of the intelligence. Retry logic. Type of gate.
      Conditions to pass the gate or to start the next step. Schedule. Event. Then decouple the systems." Each gate is the one place that
      holds, as data: its type (contract, compile, regression, adversary, Section 0, human), its conditions to pass and to start the next
      step, its retry logic (with EMB14's regression gate as a type: a try kept only if it drops nothing the best held and holds more; a
      plateau changes method), its schedule and the event that wakes it. EMB14 is built in the rung today (idearium/lib/regress.eg); moving
      the rung's other checks into gate types is this phase.

  PC33_the_pipeline_moves_idearium_s_pipeline_features_:
    status: pending
    depends_on: [PC30_the_library_of_pipelines_renamable_not_a_drop_do]
    does: >
      His 2026-11-26: "can we have it work on moving the idearium pipeline features and agent components and stuff to automation engine and the pipeline" (DB1; UD13: Idearium hands its tools to COS and calls COS). A pipeline whose nodes are the migration: a census node lists each Idearium pipeline feature and agent component; each becomes a node that moves one, proven by its own tests before the old one is retired. Said plainly: the pipeline cannot yet move JavaScript or UI by itself (it builds Emerge pieces); the nodes it cannot do are filed as needed-the-coder, each the next capability to give.
    expanded_2026_11_29: 'His 2026-11-29: "we need to migrate the pipeline tools to the automation engine i feel like. like each pipeline could have its own hat also" (the hat is TN6; the talking line TN1).'
    expanded_2026_12_03_the_census:
      james: >-
        "this kkeps bothering me but the pipeline is more important. but if idearium has any pipeline or code tools the automatino engine or
        pipeline could use or need, grab them. or spec out emerge alternatives. but first the remote accesd" · "idearium pipeline features need to
        copy to automation engine, agent tools and features to inference" (2026-12-03)
      found: >-
        COS's build already depends on Idearium's files, not its routes (§5.9 crossings): cos/build/emerge-build.js requires
        idearium/lib/emerge-rung.cjs (lines 594, 608, 628) and writes the gap files into idearium/data/tasks; cos/build/backplan.eg and names.eg
        follow rules whose code lives in idearium/lib (gaps.eg needs, autocorrect.eg). The pipeline's coding core is Idearium's today.
      census: >-
        Each Idearium piece the pipeline needs, where it goes in COS, and its Emerge form (§17.13). Copied, the original left serving Idearium
        until its callers move (his "copy"; §0.3 nothing lost). Order: what the build already crosses for first, then decomposition, then mapping.
        (1) the coding core, crossed today: idearium/lib/gaps.eg (302, the gap chain: order, struggle, link, guard, lesson), autocorrect.eg (263),
        hints.eg (66), regress.eg (72, EMB14) → cos/build/, already Emerge, copied with their tests; emerge-rung.cjs (762, the rung: skeleton, one
        gap per function, the ladder, agreed examples) → cos/build/rung: its decisions to .eg beside gaps.eg, its model calls a thin door to
        inference until Emerge has sockets (CIE10), the gap files kept in COS's data (cos/data/build/tasks) not Idearium's.
        (2) decomposition (UD13): spec-engine/chunk-dispatch.js (354, retry ladder and verifier) → a COS step kind on cos/automation/ladder.eg,
        which already exists; compiler-t0.js (321, structure emission) and blocks.yaml/templates.js (322) → a decompose step kind in .eg;
        lib/chunk-nodes.js (331, a .chunk node per chunk) → the pipeline's node writer (nodes.js) by schema.
        (3) mapping (RL_D7, IF_D1): spec-engine/phase-specs.cjs (295, each phase specced with its DAG and files) and phase-ledger.cjs (137) →
        COS step kinds in .eg (read_file, parse); lib/autobuild.js (104, build the next phase when the last closed) → COS's build-next, which
        exists (POST /api/cos/pipeline/build-next): retire, do not copy; lib/primitive-tests.cjs (124, a project's tests one by one) → an
        evidence step kind; lib/step-defaults.js (48, what a skip fills) → the work area's row defaults (workarea.eg).
        (4) pipelines: idearium/pipelines/idearium-build.pipeline and his-request.pipeline are already imported by COS's sync (from-idearium);
        they move to COS's own nodes when their steps stop calling Idearium.
        Not moved (Idearium's own): workshop.js, spec-container.cjs, the spec compiler index.js (2,218), which serve Idearium's screens.
      first_slice: >-
        (1): copy gaps.eg, autocorrect.eg, hints.eg, regress.eg and their tests into cos/build/, point cos/build at them, tests green in both
        places; then the rung's decisions into .eg. Graph and phase ledger first (§3.3, DG2).
      slice_1_built_2026_12_03: >-
        His: "no back to idearium migration." · earlier "migrate into cos. hook into drawbridge and point idearium towards cos' drawbridge'".
        gaps.eg, autocorrect.eg, hints.eg, regress.eg copied into cos/build/ (Idearium's copies kept: its rung still loads them); tests
        cos/build/test/gaps.test.eg 21/21 and core.test.eg 9/9 (autocorrect.test.js's cases carried into Emerge). cos/build/core.eg is COS's
        component cos.build.core with 10 in hooks (autocorrect, hints, regress, plateau, order, needs, struggle, lesson, guard, fix_for);
        cos/cli.eg is COS's drawbridge for its Emerge components, served live by the existing route POST /api/cos/systems/cos/hook/<name>
        (RAID asked on each call, ~0.33 s a call). CP-21 in test-cos-pipeline. Not done, said: Idearium's rung (emerge-rung.cjs) calls the
        core synchronously inside its brief and try loops; pointing those at COS means rewriting the rung, which this census already moves
        to COS (slice 2). So the pointing lands with slice 2: Idearium's _emergeBrick asks COS's rung, and Idearium's copies retire.
      slice_2_built_2026_12_03: >-
        His: "Yes. Then get the pipeline buildin". The rung is COS's: cos/build/rung.cjs (from idearium/lib/emerge-rung.cjs; its core loaded
        from cos/build/*.eg built standalone into cos/build/eg-build/rung/, never emerge/emerge, ER-05), its gaps in cos/data/build/tasks (Idearium's
        678 gap files copied and indexed in COS's node store, the originals kept) and its index in COS's store. COS's build (emerge-build.js,
        build-phase.js) and COS's two preview screens read COS's own. POST /api/cos/build/brick builds one brick with COS's rung: the models
        through the Ollama system's job door, the caller's expectation run with the repo's files it sends. Idearium's ▶ build asks it for an
        Ollama build (ladder or ollama backend) and, when COS cannot take it (unreachable, or a COS not yet restarted onto the route), builds
        with its own rung, said in its run's rows. tests/modules/test-cos-rung.test.js 14/14 (registered). Left, said: Idearium's own agents
        (not Ollama) still use Idearium's rung; its copy retires when that path has a COS door too. The route loads on COS's next restart.
      ui_2026_12_03: >-
        His: "i want the resective ui elements from idearium in relation to whats been migrated". Census of Idearium's screens for what moved:
        Idearium has no screen of the rung's own (its gap files, tries, lessons per piece); its Code tab, Plan panel, Files and background tasks
        (code-surface.js, code-tab-panels.js, plan-panel.js, file-manage.js, repo-tasks.js) show the ▶ build's run rows (/phases/runs), which stay
        Idearium's while its ▶ build is Idearium's (each now says "asked COS" when COS builds the brick). The rung's story is already COS's UI:
        the automation screen (cos/ui/automation/index.html, node screen and side panel, PC26/PC7) and the run console preview, both reading
        /api/cos/view/gap and /progress (cos/ui/run-console-preview/server.js, gap-tries.eg), now over COS's own gaps (cos/data/build/tasks). Added:
        a reopened piece's reason (gap-tries.eg reopened, 2 tests; both panels). Idearium's repo lessons (RL4) and its Emerge tab (emerge.*) are
        Idearium's and Emerge's, not moved.
      pieces_2026_12_06: >-
        His: "PC33's own design has the pipeline build its own migration, one piece per step. ... plan PC33's remaining pieces as a pipeline and
        have the 3bs build them. That's Nexus building Nexus." · "do not diverge." Each remaining piece is its own phase below (PC33c<n>), with its
        files, its examples and no dependency, so the pipeline plans it and the 3b ladder builds it. Done by hand the same day, said: phase, deps,
        next, add-phase on RAID's drawbridge (raid/pipeline/cli.eg), ledger-log.eg, plan.eg and the Idearium build pipeline on them.

  PC33c1_covers_in_emerge:
    status: OPEN
    depends_on: []
    files: [raid/pipeline/covers.eg, raid/pipeline/test/covers.test.eg]
    does: >-
      Idearium's phase-ledger.cjs covers, in Emerge: does a phase already cover a request. shared(want, files) is the files of want that are also
      in files, in want's order. intent(a, b) is how alike two texts are: the words of each (lowercased, split on spaces, only words of 3 letters
      or more), the count of words in both divided by the count of words in either, rounded to 2 places; 0 when either has no words.
    examples:
      - 'shared(["a.eg", "b.eg"], ["b.eg", "c.eg"]) == ["b.eg"]'
      - 'shared([], ["x.eg"]) == []'
      - 'intent("build the ledger", "the ledger build") == 1'
      - 'intent("build ledger", "read queue") == 0'
      - 'intent("build ledger now", "build queue") == 0.25'
    proof: "its examples pass; the pipeline's covered step asks it instead of Idearium"

  PC33c2_step_defaults_in_emerge:
    status: OPEN
    depends_on: []
    files: [raid/pipeline/defaults.eg, raid/pipeline/test/defaults.test.eg]
    does: >-
      Idearium's step-defaults.js, in Emerge: what a skipped section is filled with. slug(t) lowercases t, turns every run of characters that are
      not a-z or 0-9 into one "_", and trims "_" from both ends. section_default(title) is "(default) " + title + ": " + the line for slug(title)
      from this table, else "what this section holds, in a line — keep it or write over it.". The table: purpose "what this is for, in one
      sentence, and who it serves."; goal "the end state: what is true when this is done."; scope "what is in, and what is out."; constraints
      "the rules it must keep (the axioms that apply)."; acceptance "how a stranger checks it works: a test or a command and what it shows.";
      tests "one test per acceptance line."; build_order "foundation first: config, then the server, then components, then the UI.".
    examples:
      - 'slug("Build Order!") == "build_order"'
      - 'slug("  Goal ") == "goal"'
      - 'section_default("Goal") == "(default) Goal: the end state: what is true when this is done."'
      - 'section_default("Notes") == "(default) Notes: what this section holds, in a line — keep it or write over it."'
    proof: "its examples pass; the work area fills a skipped row from it"

  PC34_every_agent_s_work_is_a_pipeline_shown_on_the_te:
    status: pending
    depends_on: [PC26]
    does: >
      His 2026-11-26: "can you have the agents build me a ui preview. i need to be able to test all of this myself." · "everything that the agents are doing should be in that bench. like everything should be using the pipleine". Each agent session (a coder agent, a Guardian agent, a local model working a phase) is a request kept as node files under cos/data/agents/<id>/ (session.json: who, the ask it started from, state; steps/<n>.step: each tool or model call, its input in short, its outcome); its end state is its report. COS records it through POST /api/cos/agents/activity (record only: it starts no workflow, so an agent may send it) and reads it through GET /api/cos/agents/sessions[/<id>]. The coder's sessions reach it through one plugin (a Claude Code hook, per the external-dependency-is-a-plugin rule), never by coupling. The test bench preview (cos/ui/test-bench-preview/) opens on an Agents tab: origin, then each step, then the end state. Slice b: each step goes through RAID before it runs, not only recorded after (UD25).

  PC35_mental_simulations_a_tab_in_the_pipeline_canvas_:
    status: pending
    depends_on: [PC26, PC34]
    expanded_2026_12_09_play_what_if_good_up_bad_down: >-
      His words (2026-12-09, after versions side by side were built, PC47 slice a): "using my framework. emerge. cos. also. each step. another
      task. versionium. like i want to play/expirament. expand, list edge cases. test. record data. what if what if, negative impact branches
      down, and good branches up, like good outcome, bad outcome." (Idearium was down when he said it: kept in the session ledger, to log.)
      An experiment is a tree of what-ifs grown from one: each what-if asked, by his framework (the toolkit's what-ifs and if-thens, generate.eg,
      branches.eg), for its good outcomes and its bad outcomes; good branches go up, bad (negative impact) branches go down; each child is a
      what-if again ("what if what if"), to a depth he sets. Each node lists its edge cases and has a test; each node is another task
      (emerge/kinds/task.eg, tasks.eg); every node's result is recorded as it comes (a hash-chained ledger, Emerge's ledger_file.eg) and the
      experiment versioned (Versionium). Emerge carries it (each node a branch, branch.eg; whatif compartments for the simulation itself, the
      next slice); COS runs it as a pipeline like any other. Files: raid/pipeline/experiment.eg, its test.
    expanded_2026_11_26_a_node_is_a_compartment: >-
      His 2026-11-26: "Okay but the nodes can be compartments also. Entire mental simulations. Can also be one zoomed out node." · "Sure" (to the
      framework trial across domains: problem sets per domain, three agreeing readers scoring, his blind scores on a sample, predictions first).
      A node can hold a whole compartment: a mental simulation is a node seen from above (one node, zoomed out) and a world inside it when opened
      (the canvas's layers, recursive). The framework trial runs as simulations: one problem per node, each arm a branch, the trial a node of
      its own on the timeline.
    does: >
      His 2026-11-26: "i said playground. like i want to play with the agents, have worlds/compartments for anything i want to do with agents. look at the templates. labs. torture chambers. like for doing what i want with the models." · "call it mental simulations. have it a tab in the pipeline canvas. everything needs to run through the canvas. i want to give it a problem and have it solve it, and iterate it over and over." · "nexus is domain agnostic, system agnostic, agent agnostic." A tab beside Canvas and Runs in COS's Automation (the pipeline canvas). He types a problem; it becomes the origin node, its end state is asked for or proposed (cos/pipeline/backward.eg plans the DAG from it), and the run is drawn on the canvas as the tree it grows. Each simulation is a world: a compartment from cos/playgrounds (isolated, mirrored, synthetic), started from a template (Lab: cos/playground/llm-lab.js hypothesis, conditions, head-to-head, feedback loops; Torture chamber: cos/spec/torture-chamber.spec stations in parallel branches; Head to head; Blank), with any agents and models in it (the model server first, Guardian last). Iterate: each pass is measured (gaps from the intelligence system's liminal detectors, sigma and delta from emerge/field/causal.eg) and the next pass is a branch from the last one (cos/playground/branch.js, compare.js), until the end state is met or he stops it; fork, compare, keep or discard (his miniworlds, CP_D2). No domain, system or agent is assumed. Every step through RAID, every part a node file. Preview inside COS first (his rule).

  PC36_the_pipeline_writes_specs_never_md_any_plan_read:
    status: pending
    depends_on: [PC26]
    does: >
      His 2026-11-26: "so have it build looking glass. i want to be able to have the pipeline build specs. no .md i told you that." A pipeline step turns a plan held as .md (a PHASEMAP.md, a ROADMAP.md, a phased SPEC.md) into a .spec phasemap through Idearium's roadmap import (idearium/repo/roadmap-import.js), for Nexus's own docs as well as an imported project's, so the queue can see its phases. First use: docs/looking-glass/PHASEMAP.md (his Looking Glass, phases 0-12) into docs/looking-glass/looking-glass-phasemap.spec. The import's gaps found on it: it refused Nexus's own repo, and it read only `## Phase N` headings (Looking Glass uses `### Phase N`).

  PC37_the_chain_in_emerge:
    status: OPEN
    depends_on: []
    james: '"yes only emerge. never js." (2026-11-26, his yes to a build drawn as its causal chain, the preview made from the real build records) · "this just helped me discover how i contingincy plan. what we juts talked about. thats how nexus has fallbacks for everything."'
    files: [cos/pipeline/chain.eg, cos/pipeline/test/chain.test.eg]
    does: >-
      The reading of a build as its causal chain, pure, in Emerge, for the canvas to draw (PC26): helpers(pieces) gives, for each piece a
      helper serves, the names of its helpers (a piece's blocks field names the piece it serves); counts(pieces) gives how many passed,
      how many in all, and how many are helpers; ending(state) reads a build's last state as "built" (examples-passed, landed), "stopped"
      (examples-failed, refused, heal-failed) or "running" (anything else). pieces is a list of maps with name, status and maybe blocks.
    examples:
      - 'helpers([{ name: "a" }, { name: "b", blocks: "a" }, { name: "c", blocks: "a" }]) == { a: ["b", "c"] }'
      - 'helpers([{ name: "a" }]) == {}'
      - 'counts([{ name: "a", status: "passed" }, { name: "b", status: "held", blocks: "a" }]) == { passed: 1, total: 2, helpers: 1 }'
      - 'counts([]) == { passed: 0, total: 0, helpers: 0 }'
      - 'ending("examples-passed") == "built"'
      - 'ending("landed") == "built"'
      - 'ending("examples-failed") == "stopped"'
      - 'ending("refused") == "stopped"'
      - 'ending("gap-asked") == "running"'
    proof: "its test from these examples passes, built by the pipeline on the 3b; the canvas draws a build's chain from it"

  PC38_the_timeline_in_emerge:
    status: OPEN
    depends_on: []
    james: '"the timeline doesn''t do anything so far ... each gate snapshotted. then imagine, could rewind the pipeline with more understanding." · "yes." (2026-11-27, to the pipeline building the timeline''s logic in Emerge)'
    files: [cos/pipeline/timeline.eg, cos/pipeline/test/timeline.test.eg]
    does: >-
      The timeline's reading, pure, in Emerge, for the canvas to draw and rewind: snapshot_at(events, t) gives each task's last status at
      or before time t (events are maps with task, status and at); changes(before, after) gives, in order, the tasks whose status differs
      between two snapshots (a task new in after counts).
    examples:
      - 'snapshot_at([{ task: "a", status: "running", at: 1 }, { task: "a", status: "done", at: 5 }], 3) == { a: "running" }'
      - 'snapshot_at([{ task: "a", status: "running", at: 1 }, { task: "a", status: "done", at: 5 }], 6) == { a: "done" }'
      - 'snapshot_at([], 1) == {}'
      - 'changes({ a: "running", b: "waiting" }, { a: "done", b: "waiting" }) == ["a"]'
      - 'changes({}, { a: "done" }) == ["a"]'
    proof: "its test from these examples passes, built by the pipeline on the 3b; the canvas rewinds a run to any time from it"

  PC39_constraints_in_failure_reports:
    status: OPEN
    expanded_2026_11_29_every_attempt_logged: >-
      His words, 2026-11-29: "we need each attempt to be logged in the failure mode report to prevent regression and redundancy. like it needs
      to understand why it failed, can figure out how to approach, use the tools nexus has to understand if it needs to." Seen the same day in
      the model server's log: tool calls failing on "Context size has been exceeded" (3.9-5.5k chars into a 4096 window), 60 s timeouts then
      "socket hang up", Guardian jobs at attempt 252 and 289. Each attempt a failure-mode record (Cortex's failure modes) with why; the next
      attempt reads them first, chooses its approach from them, and may use Nexus's tools to find out. Mapped, not built.
    depends_on: []
    james: '"can you add that in the failure mode reports? like constraints, reveal capability gaps, or oppurtunities." (2026-11-27)'
    files: [cos/pipeline/constraint.eg, cos/pipeline/test/constraint.test.eg]
    does: >-
      Every failure report names the constraint it met and what that reveals. constraint_of(reason) reads a failure's own words: the
      context size ("context size", "tokens") and memory ("memory", "out of memory") and time ("timed out", "timeout") are limits to work
      around, reveals "opportunity"; the sovereignty wall ("boundary", "cannot load"), a reserved word ("expected a parameter name", "expected
      a variable name"), a missing engine or tool ("no engine", "not found", "unknown tool") are capabilities missing, reveals "gap"; anything
      else is { constraint: "unknown", reveals: "question" }.
    examples:
      - 'constraint_of("request (4400 tokens) exceeds the available context size (4096 tokens)") == { constraint: "context", reveals: "opportunity" }'
      - 'constraint_of("COS boundary: nexus-self-ollama cannot load cortex/memory/jaa-db.js") == { constraint: "wall", reveals: "gap" }'
      - 'constraint_of("main.eg:12:11: error: expected a parameter name, found state") == { constraint: "reserved word", reveals: "gap" }'
      - 'constraint_of("the model server has no engine for the 7b") == { constraint: "engine", reveals: "gap" }'
      - 'constraint_of("the Ollama job timed out") == { constraint: "time", reveals: "opportunity" }'
      - 'constraint_of("something else went wrong") == { constraint: "unknown", reveals: "question" }'
    proof: "its test passes, built by the pipeline on the 3b; each failure filed with Cortex carries its constraint and what it reveals"

  PC43_every_step_a_node:
    status: OPEN
    depends_on: [PC40a_branch_fix_and_return]
    files: [cos/build/build-phase.js, cos/build/emerge-build.js, cos/automation, cos/ui/automation/index.html]
    james: '"where are all tthe nodes? like one node isn''t a pipeline. every single step, needs a node. where are they?" (2026-11-29)'
    does: >-
      Found 2026-11-29: COS's "Build one phase (you pick it)" pipeline (ea631a8f) has ONE task, "Build {{vars.phase}}"; build-phase.js does
      every piece, helper, try, gate and climb inside it, so the canvas draws one node. Instead, picking a phase makes a pipeline of nodes:
      one task per piece of the phase's skeleton (emerge-build --only <piece>, which exists), wired by the phase's own dependency graph
      (phase-specs.cjs), then the module's test as the last node; a helper a piece breaks into, a branch (PC40a) and a retry each become a
      node as they happen, on the top layer (PC23: "each dependancy should be nodes on the top layer"). The engine already runs tasks with
      dependsOn; nothing new is drawn by hand: the canvas draws the pipeline's real tasks.
    proof: "a phase picked: the canvas shows one node per piece, wired by its dependencies, each lit as it runs; a helper or branch appears as its own node"
    expanded_2026_12_01_history_in_the_node: >-
      James, 2026-12-01: "Look in Claude.md. Each node, step, gate, needs to have its history contained within its respective node. Like the ui should be the visual ledger. Do not change anything until you decompose the canvas ui. No monolith. Needs to be broken down by page and elements. You keep changing something I don't want you to change in past conversations."
      Today (read 2026-12-01): a step's history is split across its runs (runs/<run>/<step>.process_step, one file per step per run, 0.60.538);
      no node holds its own history across runs; a typed gate keeps its context across runs (cos/pipeline/gate.eg); the pipeline's account is
      a separate file (PC8 slice d, corrected the same day).
      To build, backend only (§3.4 raw → library → API → CLI → UI; §5.12 the UI is disposable):
        - each step and each gate is its own node file in the pipeline's folder, holding its definition and its whole history, appended as it
          happens (§2.1, §2.2, the 2026-11-14 law): every run, every attempt, the model or agent, the gate's verdict and why, what it learned,
          its constraints, what it solved, the branch it grew and the gate it returned to. One writer: COS's engine (§10.1, §5.15).
        - the run, the pipeline's ledger and the canvas are projections read from those nodes, never written beside them (§10.2, §10.3); PC8
          slice d's route answers from the nodes.
        - each node change is an event on COS's drawbridge (its component registry, which is its event bus and interaction contract, §5.16, his
          2026-11-03 words), so any UI or Co-pilot subscribes instead of polling (PR6).
      Axioms: §2.1, §2.2, §2.3, §5.12, §5.16, §8.5 (foundation first, components wired through the hook and event bus, UI last via the
      interaction contract), §10.1, §10.2, §10.3, §10.4 (the node type registered in the taxonomy first), §16.2 (systems explain themselves).
    proof_2026_12_01: "a step's node file holds every run and attempt of that step; deleting the run records changes nothing the node says; GET /api/cos/automation/pipeline-ledger answers the same from the nodes; an event per node change on COS's drawbridge"

  PC42_where_it_is_light_and_in_pages:
    status: OPEN
    depends_on: []
    files: [cos/ui/automation/canvas.js, cos/ui/automation/index.html, cos/ui/automation]
    james: '"can you make it easier to understand where it''s at? maybe like button, like maps have where you zoom in on exactly where its at. like a location button, but a symbol? its laggy, can you make sure the cos ui and canvas float above the interaction contract? and also that they are seperate pages? not a monolith" (2026-11-29)'
    does: >-
      (1) A locate button (a symbol, like a map's my-location): the canvas pans and zooms to the node working now, its gate lit. (2) Lag,
      measured 2026-11-29: canvas.js redraws every 1 s while a run is open and re-fetches the whole run every 1.5 s, comparing it as JSON;
      draw only when something changed, and take changes as COS's events (GET /api/cos/events, the stream it already serves) instead of
      polling (PR6, heartbeat not polling). (3) Floats above the interaction contract (DB7): every read and act is a route in
      cos/manager/contract.json, nothing else. (4) Separate pages: cos/ui/automation/index.html is one 200 KB file; each part (canvas, a
      node's screen, runs, console, settings) its own page or component file, per genesis's one-component-one-file and its own UI files.
      Preview on live data first (his rule).
    proof: "the locate button centres the running node; the canvas draws only on change (CPU idle with a run open); every call is a contract route; the page is split into files, each under 30 KB"
    expanded_2026_11_30_channels_and_isolated_elements: >-
      James, 2026-11-30, after changes he had not asked for spread through the one canvas file: "the canvas, right, needs to be broken up. It
      needs to be broken up into pages, because I'm sick of you changing shit that I didn't ask for you to change. … Each menu needs to be its
      own page. The canvas needs to be its own page. Each tab needs to be its own page." · "I'm not asking you to move components. There should
      not be components." · "should it be a tab? or like a floating menu button channel? like with looking glass. i want to have a dynamic ui for
      any ui in nexus, have it dynamically adapt to the system. … like tv ui. like if we click on idearium, it rearranges into the ui, instead of
      needing a entire built ui for each system. like then we could talk to copilot. have him pull up the canvas ui. or any system. have the page
      dynamically adapt to the request. like eravos cavas does with field, or workshop" · "yes. like each ui element would need to be isolated
      from each other. each gate. every different element."
      Read (the coder's, to confirm on the preview): one shell with no system's UI built into it; every page a channel (the TV UI's channel model:
      a channel list he edits, each channel its own page), brought up by one floating channel button, not tabs: the canvas, runs and progress,
      the chat, the node menu, each menu, each panel; then each system (Idearium, COS, Clear Glass, …) is a channel too. Every UI element is
      isolated from every other (each gate, each node, each menu its own page or frame), so a change to one cannot reach another. Copilot
      switches channels through RAID ("pull up the canvas"), and a channel opens on what the request names (this pipeline, this node, this
      phase), the way ERAVOS's canvas rearranges into field or workshop. Looking Glass does it natively later (UI as data); the pages move there
      without being redesigned. Behaviour identical; preview on live data before his screen changes.
    expanded_2026_12_01_decomposed_by_page_and_element: >-
      James, 2026-12-01: "Look in Claude.md. Each node, step, gate, needs to have its history contained within its respective node. Like the ui should be the visual ledger. Do not change anything until you decompose the canvas ui. No monolith. Needs to be broken down by page and elements. You keep changing something I don't want you to change in past conversations." · then: "Yes. Organized neatly and in relation to its modules or components? The more broken down the better it will run. Like the pipeline is doing things but what? Is it useful and why red? It should be branching off to fix anything red before moving on. Like errors or problems or constraints, should be fixed before progressing. Everything should be backend first ui is disposable. The component registry in the drawbridge the event bus. This makes ui dynamic. That's what looking glass is for. Fluid ui that's dynamic. Should we wait for it? I just don't know what the pipeline is doing. Look at the axioms in the docs. Those are law. Reference them before doing anything."
      The census, read 2026-12-01, nothing moved. The canvas is cos/ui/automation/index.html, one 207 KB file (1,377 lines: style 9-266, script
      276-1375). A second, older canvas is the Automation tab (engine.html + canvas.js + engine.js); canvas.js was put back at his word
      (d9362e32c) and stays frozen. Each page or element below becomes its own file, each beside the backend module and route it reads
      (none owns logic, §5.12, §5.13; each reads only by contract routes and COS's events, §5.10, §8.5):
        shell (no system's UI in it)   topbar, side, rail, palette, menu, dropdown          reads: nothing but the channel list
        canvas page                    layout, canvasOf, svgOf, fit, zoom, bindCanvas,     reads: the pipeline node (cos/automation/pipeline.js,
                                       withGrown, growsFrom                                  GET /api/cos/automation/pipelines/<id>), its step nodes
        node screen page (one per node) openNode, showNode, nodeHtml, gateTree, triesFor,   reads: that node's own file and history (PC43): the
                                       progOf, openStepScreen                                visual ledger of that node
        gate element (one per gate)    the gate drawn on a wire, its verdict                 reads: the gate's node (gate.eg's context, PC43)
        runs page                      timelineView, fullRun, evOf, player                   reads: the ledger projection (PC8 slice d's route)
        chat page                      placeChat, the chat panel                             reads: the chat's own route (RAID)
        console page                   consoleHtml, bindConsole, loadLogs, runCli            reads: COS's logs and the CLI server
        library and each picker        libraryView, moreView; Phases, Parts, Conditions,      reads: each owner's registry (Idearium, each system's
                                       Schedule, Commands, Frameworks, Templates             component registry, the step catalogue)
        each side panel its own page   Inspector, Steps, Variables, Pipeline, Activity,      reads: the node or run it names
                                       Context, Build, Outputs, Terminal, Lineage, Changes,
                                       System
        node menu (right-click)        ACTIONS, menu                                          frozen exactly (b9af55f37), moved whole, never edited
        step form element              field, forms from the catalogue                        reads: the step catalogue (GET /api/cos/automation/catalogue)
        not UI                         state S, draft, edit, savePipe, tick, cos()            moves behind COS's routes and events: no state in a page
      Each piece is a page or element file, never a shared component another page edits (his 2026-11-30: "There should not be components");
      a change to one cannot reach another. The more broken down, the better it runs (his): each page loads only what it reads.
      Order, his: backend first. The node history (PC43), red fixed before moving on (PC40) and the drawbridge events come before any page
      moves; the pages are split only after, behaviour identical, preview on live data before his screen changes.
      Looking Glass (docs/looking-glass/roadmap-phasemap.spec, 3 of 13 phases done on 2026-12-01) is the fluid UI he names; the coder's
      reading, his call: do not wait for it for the backend, which both need. The pages read the same routes and events Looking Glass will,
      so they move there without being redesigned (as written 2026-11-30). Whether the split pages are built now or Looking Glass renders
      them first is his to decide.

  PC40a_branch_fix_and_return:
    status: OPEN
    expanded_2026_12_09_what_ifs_are_branches: >-
      His words (2026-12-09): "what ifs are branches. like in the emerge code. ideas. solutions. problems that need to be fixed before
      proceeding, branch to another branch, to solve then when its solved move back to the original path. think this solves the drift issue.
      for ai and me lol. planning. working. coding. problem solving. expiraments." (logged in Idearium, 3b8cc0ee). The same law as 2026-11-29,
      widened: every kind of work, not only a build's constraints (agnostic, his same day). A what-if, an idea, a solution and a problem in the
      way are each a branch off the path, with the gate it left noted; a branch may branch again; when a branch is met the work goes back to
      the gate it left, never on from where the branch ended (that is the drift it stops). Emerge already forks the world (whatif) and
      branches.eg already lists a run's what-ifs and if-thens; this is the path they leave and return to. The pipeline moved into RAID
      (RAID4), so the files are RAID's: raid/pipeline/branch.eg, its test, and RAID's run (run.eg) opening a branch at a held gate and
      returning to it. Drift measured by the BDA (PC40 (4)) stays the next slice.
    depends_on: []
    files: [raid/pipeline/branch.eg, raid/pipeline/test/branch.test.eg, raid/pipeline/run.eg]
    james: '"like it needs to fix the constraints, not just list them." · "it should be fixing those constraints automataclly, like taking note of the current gate, branching fixing, then going back to the original gate. does not persist without finding the solution, no repitition." (2026-11-29)'
    does: >-
      The pure core of PC40's branch-and-return, in Emerge, no model: a constraint on a node becomes a branch with the gate it left noted;
      the next move is the first open branch whose way was not tried before (never the same way twice); a met branch returns to the gate it
      left. The builder (cos/build/emerge-build.js) calls it before each try (a later slice).
    examples:
      - 'branch_of("constraint_of", "compile", "reserved word: constraint") == { parent: "constraint_of", gate: "compile", why: "reserved word: constraint", end_state: "met: reserved word: constraint", status: "open" }'
      - 'tried_before([{ way: "rename constraint" }, { way: "split it" }], "split it") == true'
      - 'tried_before([{ way: "rename constraint" }], "split it") == false'
      - 'next_branch([{ why: "a", status: "met" }, { why: "b", status: "open" }, { why: "c", status: "open" }]) == { why: "b", status: "open" }'
      - 'next_branch([{ why: "a", status: "met" }]) == null'
      - 'return_gate({ parent: "constraint_of", gate: "compile", status: "met" }) == { node: "constraint_of", gate: "compile" }'
      - 'return_gate({ parent: "constraint_of", gate: "compile", status: "open" }) == null'
    proof: "eg test cos/build/test/branch.test.eg passes, built by the pipeline (cos/build/build-phase.js), not by hand"

  PC40_section_0_before_every_branch:
    status: OPEN
    expanded_2026_11_29_branch_and_circle_back: >-
      His words, 2026-11-29: "yes anything that is needed, gaps, problems, breaking something down, any next step beyond the original node,
      needs to branch off to work on. so it can circle back without drifting. what avout the bda, behaviorial drift engine. that would solve
      the drift, right. like it can move from gate to gate, remember what gate it was on before branching?" · before it: "like it knows all of
      this but doesn't fix them, why? those should become a branching end state, also it says yours to take but i can't do anything with them."
      To build (his yes): (1) every gap, problem, constraint, breakdown or next step beyond the node becomes a branch node with its own end
      state, written to disk (.branch: parent node, parent gate, why, its end state), so the work returns to the gate it left when the branch
      is met (persistence, his 2026-11-14 law). (2) the builder (cos/build/emerge-build.js) reads the node's constraints and open branches
      before every try (today only the screen does: cos/ui/run-console-preview/progress.eg, gap-tries.eg, open-loop.eg). (3) taking a branch is
      a route and a command first, then the button. (4) drift: the BDA (lib/bda/: signals, pendulum regimes STABLE → COLLAPSING, gap patterns,
      a hash-linked ledger) reads each try's way against the parent's end state; a branch that drifts from it is said and brought back. The
      coder's reading of (4), to confirm with him: BDA measures drift in behavior; the gate the work returns to is the branch node's parent,
      kept on disk, not something the BDA remembers.
    depends_on: []
    james: '"section 0 would, like index what you already have, question weakest load bearing assumption, reframe, check if its a problem, or an assumption. ask what the downstream effects of the solution look like. the emergent properties, zoom out and see the process (pipeline)." (2026-11-29; his framework, Section 0: "Is this even a framework problem?" and Section 4''s questions)'
    files: [raid/pipeline/section0.eg, raid/pipeline/test/section0.test.eg, raid/pipeline/run.eg, raid/pipeline/branch.eg]
    does: >-
      His Section 0 as the gate before any branch, in his order: index what Nexus already has (phases, pieces, tools, earlier fixes);
      question the weakest load-bearing assumption; reframe; is it a problem or an assumption; the downstream effects of the solution; the
      emergent properties; zoom out to the process (the pipeline, chain.eg). The findings are a map; verdict(findings) decides, first that
      applies: already_have (a non-empty string naming what exists) gives "reuse"; problem false gives "close"; assumption true gives "test";
      mechanical true gives "rule"; anything else gives "branch" (his framework generates the branches). questions() gives his seven, in order.
    examples:
      - 'verdict({ already_have: "EMB13 fits.eg" }) == "reuse"'
      - 'verdict({ already_have: "", problem: false }) == "close"'
      - 'verdict({ problem: true, assumption: true }) == "test"'
      - 'verdict({ problem: true, mechanical: true }) == "rule"'
      - 'verdict({ problem: true }) == "branch"'
      - 'verdict({}) == "branch"'
    proof: "its test passes, built by the pipeline on the 3b; a failure goes through section0 before any branch, and its verdict is a row on the canvas"
    expanded_2026_12_01_red_before_moving_on: >-
      James, 2026-12-01: "Like the pipeline is doing things but what? Is it useful and why red? It should be branching off to fix anything red
      before moving on. Like errors or problems or constraints, should be fixed before progressing."
      What the pipeline did, read from COS's run records 2026-12-01: every run that day is "Nexus builds itself (bottom up)", every 15 minutes.
      The long runs (16 to 52 steps) were each cut off by a restart with 3 to 14 red steps; the last four failed at their first step (queue:
      "build-phase.js exited with 1: no error text"). Run b7e62e1c (52 steps, 14 red), why each was red:
        1. a build step exits 1 with no error text (RQ1:move, RQ2:lineage): the cause is never seen, so each branch (attempt-2, -3, -4, a
           smaller model) repeats the same blind try. It branches but does not fix: the same way twice (§17.7 never fix the symptom twice; PC40a
           "never the same way twice"; §1.2 nothing silently fails).
        2. a check is red because the file the build should have written does not exist ("no file cortex/core/raid/id-ledger.eg"): a
           consequence of 1, counted as its own red.
        3. "waits for room: 1 other builds running" is counted as a failure: contention, not an error (§13.3 every fault class named).
        4. CGE1's check went red with no branch at all, and the run moved on past it: what he says must not happen (§16.3 never violate a
           contract to keep going).
        5. restarts cut runs off about hourly (interrupted, resumed).
      The rule (his): a red step, error, problem or constraint becomes a branch that fixes it, and nothing after it starts until it is met;
      the branch first names the cause (the diagnose rung of PC8's stuck ladder; Section 0, this phase), never repeats a way already tried
      (PC40a), and returns to the gate it left. A red with no cause text is itself the first thing fixed (the step must say why).
      Axioms: §1.2, §13.3, §16.1 close the nearest gap, §16.2, §16.3, §17.7, §15.1, §15.2.

  PC41_leverage_with_his_slope:
    status: OPEN
    depends_on: []
    james: '"so warp? need the slope, most effective with the elast amount of token" (2026-11-29) · his framework, Section 6: "Leverage = Tension × Weight × f(Slope)", "f(slope) = slope amplifies leverage up to a threshold, then inverts it. optimal slope is just below critical instability, not maximum"'
    files: [cos/pipeline/leverage.eg, cos/pipeline/test/leverage.test.eg]
    does: >-
      His leverage, pure, so the pipeline ranks its own next move with no model: f_slope(slope, threshold) is 1 + slope while slope is at
      or below threshold, and past it falls back by as much as it went over, 1 + threshold - (slope - threshold), never below 0;
      leverage(tension, weight, slope, threshold) is tension × weight × f_slope(slope, threshold). The threshold is his to set (a setting;
      the 1 in the examples is a placeholder, not his number). Replaces friction.js's slope, which only amplifies (the cross-reference's
      mismatch, 2026-11-04).
    examples:
      - 'f_slope(0, 1) == 1'
      - 'f_slope(0.5, 1) == 1.5'
      - 'f_slope(1, 1) == 2'
      - 'f_slope(1.5, 1) == 1.5'
      - 'f_slope(5, 1) == 0'
      - 'leverage(2, 3, 0.5, 1) == 9'
      - 'leverage(2, 3, 5, 1) == 0'
    proof: "its test passes, built by the pipeline on the 3b; the pipeline orders its failures and branches by it"

# ADDENDUM 2026-11-26 (later) — PC31 expanded, his words on the canvas (the build's pieces drawn loose under its step)
# James: "what are they for? or in the nodes. also nodes need all the info inside of them. the first node should be deterministic and shows the
# raid compartment created with each request. the worksurface for the pipeline. then the last node is the end state. each end state needs to
# work backwards and make a dag from it, like a check list. for everything it might need to solve the problem or fulfill the request. all
# context is held in each gate for the respective node. every step should be the next node, like an entire timeline, desicion tree, idea or
# request lineage, thought process, agnostic, my framework the agent tools, macros and commansd with intent should be included per node, as a
# process that can be used. like the automation engine, gates, all of it should be expanded. nodes, gates, endpoints, etc. replayable,
# reversable, debuggable. get it working"
# What Nexus already has for each (the coder's census, read before building, his "always use what nexus has"):
#   first node, the request's RAID compartment: runs.eg (run.run, its .contract booked with RAID) · planPhase/request (cos/pipeline/index.js)
#   last node and the DAG backward as a checklist: plan.eg (endState first) · backward.eg (UD24: start, propose, open_of, ready_of, as_contract_dag)
#   context held in each gate: gate.eg (a .gate holds its context across runs; checks, asks, on open|closed|gap)
#   every step the next node, lineage: PC26 (grown steps on the canvas), steps/<t>.step per node (runs.eg)
#   replay, reverse, debug: PC3 (verified alone, resumed by recheck), FX1a resume, the flight recorder
# The gap: the "Build one phase" pipeline is one script box; the build's pieces are drawn as a loose list (gateTree), not as nodes. The work:
# a build runs as the planned .pipeline (plan.eg), its pieces grown as nodes between the RAID-request node and the end-state node, each node's
# file holding its context, gate, tools and intent. Preview on live data first (his rule), then built.

handoff_2026_11_29_a_canvas_he_can_use: >-
  James, 2026-11-29: "Okay. Need the pipeline canvas to be expanded a lot. Also terminal needs to be the chat or console for the pipeline." ·
  "Like I can't do much with it. I need to be able to actually use the canvas. Phase. Talk to it. Edit, manage all of it."
  Where it stands (the coder's, 2026-11-29): the canvas SHOWS a lot now (every piece with its progress, a node's own screen with its tries
  as branches by way, its Section 0 branches, its ledger; Runs with each phase's progress; the regression gate and the plateau branch in the
  rung) but he can DO little from it. In this order, each phase already mapped, each a preview on live data first, then built:
  1. PHASE: pick a phase map or phases on the canvas and build them in order (W1 in docs/2026-11-29-warp-2-constraint-relational-field-
     phasemap.spec: the build queue already takes input.map; the canvas control is missing). Plus: open any phase's node file from its node.
  2. TALK TO IT: RQ10 (RAID hands his message to Co-pilot, which answers with any model through the model server's tool door) first, then
     TN1: the Terminal panel becomes that chat (chat-preview's shape), the console one click away, each answer from the run (the node, its
     tries, its constraints), wearing the pipeline's hat (TN6). Without RQ10 a chat would take his words and stay silent: Co-pilot has no
     chat route today (checked 2026-11-29).
  3. EDIT: PC32 on the canvas: a gate's type, its conditions to pass and to start the next step, retries (EMB14's regression gate a type),
     schedule and event, each editable on the node and saved in the pipeline's node file; add, branch, remove and reorder nodes by hand.
  4. MANAGE: PC8 (operate a pipeline: run, pause, resume, redo a node, retry from a step, stop) from the node and the node's screen, not only
     from the list; a node's actions (rebuild this piece, change its model, change its method: EMB16) on its own screen.
  Not to repeat: the canvas server runs inside COS's manager; nothing there may read files synchronously or throw out of a route (COS
  crash-looped 09:33-09:42 on 2026-11-29; Cortex failure mode event-loop-stall, filed with its rule). Check COS's boot and stall rows after
  every deploy to cos/.

# ADDENDUM 2026-12-01 — PC8 slice d, the pipeline's ledger (0.60.667)
# James: "the pipeline needs a ledger for each run, for each pipeline. with what work, what model, what was learned, what contraints, what
# problems it solved, need a field to track trajectoru" · "i need though to know the pipelines history. I have no idea what is has actually
# done. and that way copilot can track and query the history of the pipeline. and keep me updated. behavior drift engine needs to be wired in
# also to track drift from original intent or end state for the pipeline. for when it branches."
# Built: every run of every pipeline appends one entry to <pipelines>/ledgers/<id>.ledger (cos/automation/run-ledger.eg builds it; the BDA's
# pendulum reads the drift); GET /api/cos/automation/pipeline-ledger; cos pipeline-ledger; the canvas's RUNS tab.
# Measured: one real run on COS's engine (script steps, a real retry, a real branch): 3 of 3, its line with every field, the branch 62.5% on
# course, the BDA "UNGROUNDED" at 15% confidence on three points (said as such, not trusted).
# Open: the live COS was down (:7799), so its own ledgers start at its next start; the tab not yet seen in Clear Glass; Co-pilot's "keep me
# updated" listens for automation.pipeline.ledger (not built); the alignment is word overlap, a first measure his WARP 2 layer may replace.

# ADDENDUM 2026-12-02 — the pipeline remade from the end state, no build script; every zoom a table; the gates as fields (his)
# James: "should we purge the pipeline? and remake it. no build.js it uses a contract or phase, or map, or typed end state, no code file.. why not
# use syntax, autcorrect, or everything emerge can, cie-eg, emerge already defines boundaries, like the smallest primitive per table entry. even
# primitives into one entry each, broken down until it can't be anymore. nexus learns how to define edges over time. each table has each increment
# of zoom. of each end-state. analyzed and broken down into each incremement of zoom.each fractal a new table. then each node is a table entry
# each? synthesis and analysis, pattern recognition. rfr2, to map the relationship between things, the gates can be fields also. ledger records
# the code in order as its generated. checked for asymetry, compiler errors, syntax error, etc." · "gates need to be extended massively ... every
# menu tht is needs to be per node, with more captured, and controls for it." · "i feel like it needs to break it down more for the models. yes
# and synthesis"
# Seen on his screen that day: lineage blocked after 2,129 tries with 53 helpers (29 met); find_in_list answered "for e in" (8 chars); the model
# server's "Context size has been exceeded" written into the body (main.eg:403 "found exceeded"; guarded in emerge-build.js the same day).
# The remake, mapped to what carries it: the pipeline's input is a contract, phase, map or typed end state, never a script (PC43, UD24 backward.eg);
# the end state broken down by zoom, each zoom a table and each node one entry, down to the smallest primitive Emerge defines (CIE-EG's
# boundaries, its syntax, the autocorrect, UD15); synthesis back up (UD6); the relations between entries by RFR2 (causal, declared); the gates as
# fields over the entries (PC5, the constraint field); the code ledger: each line as it is generated, in order, checked for asymmetry, compile and
# syntax errors (EMB3's autocorrect, EMB8's gates); every menu per node, more captured, with its controls (PC42, PC43).

# ADDENDUM 2026-12-03 — a click opens a node's menu; a stuck node grows a new node (his)
# James: "it needs to open the menu when i click on any node. unless it is sufck on one node, needs to create a new node". Built: a left click on a
# step or a gate opens the same node menu the right click does (a piece already opens its own screen). The run side: a node stuck on one red
# grows a new node rather than retrying it (deps.eg for open dependencies, 8ac8afd71; the ways past a gap, EMB8).

# ADDENDUM 2026-12-03 — every pipeline has a type; gates can be fields (his)
# James: "like pipelines are for running things through. like each pipeline should be a type. like build pipeline, reasoning pipeline, mapping
# pipepine, exploration or expirament pipeline, causal pipeline, agnostic pipelines. gates can be fields".
# A pipeline's type is data on its .pipeline (kind:), what runs through it decides its steps and gates; the canvas draws it by type. Each type
# to what already carries it (the coder's map, to check):
#   build      — a phase built (plan.eg planPhase, the builder, the build-* gate types; RQ2 building RQ1 on its own, 2026-12-03)
#   mapping    — words or a spec into phases (UD4's question table, Idearium's intent and phases/add; PC13 "His request")
#   reasoning  — a question worked through (RAID's reasoning half, his framework's steps as ways, Section 0, PC40)
#   experiment — exploration and trials (OS8 experiments and trials, framework-trial.pipeline)
#   causal     — cause and effect of what ran (RFR2, the event ledgers, PC28 the pipeline observes itself, the failure modes)
#   agnostic   — any step kind, no type's own gates (the engine as it is)
# Gates as fields: a gate decides over a field of the entries it sees (the constraint field, WARP 2), not only one step's output (PC5, the
# remake of 2026-12-02).

# ADDENDUM 2026-12-03 — each pipeline mapped to an intent, with its procedures, frameworks, macros and workflows (his)
# James: "what if each pipeline is mapped to a intent also with different proceedures, frameworks, reusable macros and workflows". An intent is a
# node (Idearium's intent flow: the context, the DAG, the gaps of a request); each pipeline names the intent it serves (its .pipeline envelope's
# intent, today only its description) beside its domain and kind; the intent chooses its steps from what exists and reuses them: procedures and
# .frameworks as steps (PC2, framework.eg), macros and workflows (the engine's step kinds), each reused by id, never written again (§8.6).
# His, the same day: "yes then we can expirament with them also." The experiment domain (cos/pipeline/domains/experiment.domain) runs one intent
# several ways (its procedures, frameworks, macros or workflows swapped), each measured, the prediction written before the result, the better way
# kept on the intent.

# ADDENDUM 2026-12-03 — domain and kind are fields, not constraints; deterministic or blind toward the end state (his)
# James: "agnostic" · "fields not constraints? like they can be deterministic or work towards the end state blind if its never been done".
# A pipeline's domain and kind describe it and group it; neither limits what steps or gates it may run (agnostic). How it runs is a field too:
#   deterministic — the way is known (done before): the path that worked is replayed (the gates' solutions, the pieces already built, reuse §8.6);
#   blind         — never done: it works backwards from the end state (UD24 backward.eg), each node asked what must be true first, until met.
# A blind run that meets its end state keeps its path, so the next run of the same intent is deterministic (the experiential memory, Cortex).

# ADDENDUM 2026-12-03 — a pipeline runs on frameworks; when the solution cannot be innovated, the method is (his)
# James: "yeah it should be a framework. pipeline can use different frameworks. if you cann't innovate the solution, innovate the method".
# The procedure a pipeline follows is a .framework (compiled to steps by framework.eg, PC2); its checks stay Emerge (.eg). Each domain names its
# frameworks (cos/pipeline/domains/*.domain frameworks:): reasoning → innovation-toolkit; mapping, build, experiment, causal, semantic have none yet
# (gaps, each to be written as a .framework). A pipeline may name any framework. When every way of its framework fails (the gate's ways past a
# gap, EMB8), the next way is another framework: the method changes (EMB16 change method), never the same method twice.
# ADDENDUM 2026-12-03 (0.60.678) — the Runs list by domain, then kind (his: "need to update the canvas" · "remove them and organize them correcly")
# The flat list is gone: the Runs tab groups pipelines by domain, then kind; a missing one is "not given" (a gap). COS's view feed carries domain,
# kind and intent. Open: set domain, kind, intent and framework from New pipeline and Rename.
# ADDENDUM 2026-12-03 (0.60.679) — New pipeline and Rename set domain, kind, framework, intent (his: "continue. yes")
# One form on the card; choices from COS (GET automation/pipeline-types for domains and kinds, GET frameworks for frameworks). Empty = "not given".
# ADDENDUM 2026-12-03 (0.60.680) — a pipeline is a contract as its end state (his: "like a pipeline is a contract as the end state")
# The Runs list is Contracts: each card leads with its end state (or the gap), then the pipeline it runs through. Open: RAID's queued contracts
# run through COS's pipelines by domain (his 2026-12-02: "raid uses the pipeline to run the request"); nothing links them yet.
# ADDENDUM 2026-12-03 (0.60.681) — the canvas layout is its own field (his: "why does it look like that?")
# `kind` is the pipeline's kind (linear, nonlinear, associative, agnostic); the canvas's layout (branching, radial, field) is `layout`.
# The coder's mistake, kept as data: one field carried two meanings and the canvas fell to the field layout.
# ADDENDUM 2026-12-03 (0.60.682) — kinds drawn as themselves; the contract node opens and is configured (his)
# "linear needs to be linear. non linear needs to be non linear." · "need to be able to change and configure the contract. also all of the nodes need
# to open" · "the drop menu needs to be updated with a contraint field and radial being added. like the canvas could be used to design memory
# architecture, reasoning, frameworks, etc." The Type menu is the kind (six); the request and end state open the contract screen; domains memory and
# framework added. Open: the engine's own run order for radial and field; the contract form seen working after a COS restart.

# ── ADDENDUM 2026-12-04 — his: everything flows through a pipeline; RAID's own process editable by hand, no new code ──────────────────────
# James, 2026-12-04: "im talking ideas for copilot, raid and the pipeline. that why i want to be able to change the methods, frameworks,
# pipelines, in the pipeline. like everything flow through a pipeline. like raids process, so i can edit it manually without writing new code."
# What exists (the coder's reading): pipelines are node files (.pipeline, lib/node-schemas/schema.pipeline; idearium/pipelines/his-request.pipeline,
# idearium-build.pipeline, cos/pipeline/pipelines/framework-trial.pipeline); a .framework runs as a procedure step (PC_D2, PC2); a method or
# framework is set per step or gate (PC2 expanded 2026-11-20); gate types are programmable (PC5); each run is mapped before it runs (PC7 slice a).
# The gap: RAID's own lifecycle (raid/spec/2026-11-17-raid-request-lifecycle-phasemap.spec, L0–L14) is code across cortex, not a .pipeline he can
# open and edit. PC_D13 already says RAID's decisions are recorded as steps; no phase yet makes RAID's process itself a pipeline. Mapped here,
# not built; to be written as an expansion of PC_D13 / L9, on his word.

# ── ADDENDUM 2026-12-04 (later still) — his: the pipeline's edge cases; RAID as the agnostic engine on every level ──
# James, 2026-12-04, verbatim: "its just the pipeline is an unbelievable amount of edge cases. like i was thinking of raid. since it can be used
# by each system, on every level, agents for any process, or framework. its agnostic and can make anything visual, and potentially an immense
# amount programmable/customizable, you know what i mean?" Earlier the same day: "should the pipeline be emerge? like the pipeline is way bigger
# than i though it would be." Recorded, not built; with RAID's process as a .pipeline he edits (ADDENDUM 2026-12-04 above), step 2 of his order.
# The coder's reading, to confirm: the edge cases are not coded one by one; they are branches (if/then, what-if) in an Emerge pipeline file,
# and RAID is what runs any pipeline for any system at any level, with the agent, method or framework set per step.

# ── ADDENDUM 2026-12-04 (0.60.703) — a step that called a sleeping system wakes it; his asks of the same hour, mapped ──
# James, 2026-12-04, verbatim: "if that helps understand perfomance issues? we need to get the pipeline working" · asked whether a step that calls
# a sleeping system should wake it (Emerge in deps.eg, one JavaScript line in pipeline.js): "yes. we can also use the pipeline to track
# trajectory. and using the deviation system in the canvas. like the canvas can be fucking anything, each system at least." · "can you add the
# counterfactuals to the framework also." · "i thought raid does that?" · "inference should be on the list of systems i feel like. it is a
# system isn't ir?" · "like i want a place to edit all of this that the pipeline does. the methods." · "like can you run the loop yourself. as a
# build agent. from within nexus and try it end to end"
# Found (the pipeline ledger, 14 runs of "build: RQ2_one_ledger_by_id" today): 4 failed because a step called nexus://idearium while Idearium
# slept ("fetch failed"); 10 were cut off by COS restarting itself (rule:code-moved, the day's edits) and resumed from their last finished step.
# The wake (deps.eg wake_branches, 2026-12-03) only fired when another system's answer named the sleeping one; a step that called it directly
# got no answer, so nothing named it.
# Built (PC8, operate a pipeline): deps.eg silent_system — a step with no answer at all (fetch failed, refused, timed out) whose own address is
# nexus://<system>/… names that system; wake_branches then wakes it through COS (POST /api/cos/systems/<system>/start) and runs the step
# again, never the same system twice in a run. pipeline.js, one line (his "yes."): a step that left only its error has the error read too.
# Proof: deps.eg 3/3 (the new test: idearium named from a step's own address; a plain refusal and an http:// address name nothing).
# Pipeline tests run with and without the change: the same failures both ways, already there (CP-01, PL-03b, RC-14, RC-17, AF-06, the
# gates test's Clear Glass host, BD-04), none from this change.
# His asks, where each already lives (the coder's reading; nothing below is built in this version):
#   - trajectory: built 2026-12-01 as slice d of PC8 (each pipeline's ledger: trajectory = the path + drift from intent and end state, the
#     BDA's pendulum; cos/automation/run-ledger.eg). The deviation system in the canvas (sigma against each run's own baseline, §11.5) is
#     not drawn yet: to expand PC28 (the pipeline observes itself), on his word.
#   - "the canvas can be anything, each system at least": PC_D13 / the 2026-12-04 addenda above (RAID's process a .pipeline he edits).
#   - counterfactuals: his framework (docs/innovation-toolkit.framework) has what-ifs (Sections 7 and 8) but no counterfactual step; his
#     compartment map (docs/2026-11-01-the-compartment-phasemap.spec) says a counterfactual is a forked miniworld run beside its original;
#     RAID's simulation engine (docs/raid-simulation-engine.spec: a sandbox compartment scored by sigma and delta before RAID commits) is
#     status proposed, with no code in cortex/core/raid. Asked of him: which he meant.
#   - inference on the systems list: inference/ is a system (its own Emerge files, settings and data); COS lists only its five model
#     engines (inference/inference.cos). Its own routes and a compartment so COS supervises it as one system are PC18 slice c (OPEN), not built.
#   - a place to edit the methods: methods are set per step or gate as data (cos/automation/method.eg, PC2 expanded 2026-11-20); one screen
#     that lists and edits every method, framework and pipeline the pipeline uses is the 2026-12-04 gap above (RAID's process as a .pipeline).
# Later the same hour, James, verbatim: "why is it waking idearium? also need the tests in each cos system. we need a diagnostic tab also. with
# looking glass. the goal is one adaptive ui. you click on it and it rearranges into what ever you need. like clicking on diagnostic changes to
# the diagnostic ui. what if only the primitives of cos restart"
# Where each lives (the coder's reading, nothing built here):
#   - why Idearium: RQ2's build step is POST nexus://idearium/api/repos/nexus/phases/build; the phase build still runs inside Idearium's process.
#     DB5 (docs/2026-11-20-pipeline-components-to-pillar-phasemap.spec, OPEN) moves the build into COS's engine, Idearium keeping only its data
#     behind its routes. Until DB5, a build wakes Idearium.
#   - the tests in each COS system: decided 2026-10-17 (IM0c, D6 in docs/2026-10-17-infrastructure-migration-phasemap.spec: each system's tests
#     with their system as it migrates); a Tests view per system in COS is not mapped yet.
#   - a diagnostic tab, with Looking Glass (EmergentGraphics), one adaptive UI: expanded_2026_11_30_channels_and_isolated_elements (PC above):
#     one shell, every system a channel, the page rearranges into what is clicked; Looking Glass does it natively later.
#   - "only the primitives of cos restart": answers the reading left open in docs/2026-11-02-cos-enterprise-phasemap.spec (CE, readings_to_confirm:
#     "restarting a single module inside a running system (a hot reload) is not built: to confirm whether he meant it"). Today COS's
#     rule:code-moved restarts all of COS when any of its files changes (ten RQ2 runs cut off today); his: only the changed primitive restarts.

# ── ADDENDUM 2026-12-04 — Idearium's Code tab on the canvas; Eravos the final canvas; one visual canvas for everything (his) ──
# James, 2026-12-04: "i love the code tab in idearium, need that in the canvas. especially eravos is going to be the final canvas i feel like.
# since l it can already break down tools into components on the canvas. we can eventually have a visual coding, debugging, pipeline and
# everything canvas." Expands PC8 (the side rail carries Idearium's repo tabs, 2026-11-21; "the Code tab first", this map's 2026-11-26 entry)
# and confirms OC_D2 (the canvas is ERAVOS). The Code tab (idearium/ui/js/code-surface.js, code-tab-panels.js, plan-panel.js, file-manage.js,
# the work surface) is the first tab moved, by the drawbridge, never stripped. "eventually" read as: after the pipeline codes reliably (his
# order of 2026-12-04), not now. The visual coding, debugging and pipeline canvas is the end state for ERAVOS's own map, to write when he starts it.

# ── ADDENDUM 2026-12-04 — PC13 expanded: idea → spec → phases → build, each step a page he fills and a button (his) ──
# James, 2026-12-04, verbatim: "like i want to tell copilot an idea. we brain storm. uses templates like genesis as the template for the
# deterministic foundation to build from, or cos templates or creates new blueprint. like all of idearium was to make this as simple as possible.
# idea to spec to phases to build. like each step can be add in the pipeline by step by step macro or something. like i type an idea, then click
# a button, next step in the pipeline, loads the page for me, i type what ever and click button, next step in the pipeline. thats what i mean by
# pipeline. that way it can be edited, debugged, removed or managed." · "like everything raid does could to that, like each choice, each step etc"
# What he means by pipeline, in his words: a run of steps where a step can be a page that waits for him. The pipeline opens the page, he types,
# he clicks, the run goes on to the next step. Because each step is a step, it can be edited, debugged, removed or managed like any other.
# What exists (the coder's census, reused, not rebuilt):
#   - his-request.pipeline (idearium/pipelines/, PC13): a gap holds the run with its question; his answer goes in vars.answers; Continue goes on.
#     That is the wait, without the page: today he answers in a field, not on the step's own screen.
#   - the steps' pages: Idearium's screens (Ideas and the workbench for the brainstorm with Copilot's assist; Build → Spec Builder; Phases;
#     the Code tab), each already a route; the pipeline step names the page to open and what it waits for.
#   - the templates he names: genesis (idearium/spec-engine/templates/genesis.spec, cos/archetype/genesis-catalog.js), COS's templates
#     (cos/archetype/: nexus-system, components, eravos-*), and a new blueprint (Architect's blueprint forge,
#     docs/2026-09-19-architect-blueprint-forge-idearium-phasemap.spec). Each template lives in its own system (his "the respective system").
#   - the compiler the spec step hands to: docs/2026-12-04-spec-compiler-in-emerge-phasemap.spec (SE1 blocks from the template, SE10 the build).
# The gap, named: a step kind that opens a page and waits for his click (the page, what it waits for, what it passes on), recorded in the run
# ledger like any step. With it, the pipeline he describes is: (1) idea, page: Ideas; (2) brainstorm with Copilot, page: the workbench;
# (3) template, page: a choice of genesis, a COS template, or a new blueprint; (4) spec, page: Spec Builder, its blocks filled or synthesized;
# (5) phases, page: Phases; (6) build, page: the Code tab, the run console. Each step his to reorder, remove or replace on the canvas.
# The coder's readings, to confirm: "step by step macro" read as recorded steps (Clear Glass's macros are the recorder he has) that become the
# pipeline's steps; the page step is the one new step kind, everything else exists.

# ── ADDENDUM 2026-12-04 — PC12 slice a was the coder's reading, not his; his correction (supersedes slice a's conversion, kept §0.3) ──
# James, 2026-12-04, told that 1,326 RAID contracts are converted to pipelines on every sync, none ever run, and that it freezes COS: "i absolutely
# didn't mean convert contracts. is that the only contexr" · "file should be copied to the respective systems input folder with a handoff contract."
# The context on record (all of it): his 2026-11-13 "clearglass pipelines, raid pipelines, idearium, all of them in cos." (0.60.521's addendum
# says "RAID has no .pipeline files or pipeline route; its readings asked"), then "both. each step of any pipeline. thats the point. i want all
# pipelines managable, orchastratred, and programmable in cos. all of them." and "i want raid to be the hub that all systems run througj". The
# coder built "RAID's contracts as pipelines" (0.60.522) from those words; which readings his "both" answered is not in the map, and converting
# contracts was never confirmed with him. A reading built without his yes: the mistake his 2026-11-03 rule names.
# His way, already mapped (reuse, not new): a file moves between systems by being copied into the receiving system's input folder with a handoff
# contract (the drawbridge's file form, docs/2026-10-17-system-drawbridge-phasemap.spec: "the drawbridge moves a handoff's files into the
# receiving system's input folder, which holds them as its queue"; genesis's lib/handoff.js input/ processing/ done/ failed/; F3_the_door,
# docs/2026-10-30-foundation-up-phasemap.spec: "each system's server.js ingests its input folder one packet at a time"). So a system's pipeline
# reaches COS as a file in COS's input folder with its handoff contract, sent by its owner (announced, §5.17), not fetched and converted by COS.
# Done the same hour, his "doesn't matter. delete that pipeline.": the pipeline "RAID contract: (not given: a gap)" archived in COS (COS keeps no
# delete for a pipeline: archive hides it, the file stays, §0.3); RAID's contracts moved out of the sync's sources into pipelineSources.retired
# (cos/pipeline/registry.json, read fresh by every sync); the 1,326 converted files moved to <COS data>/pipeline/_archive/2026-12-04-raid-contracts-
# converted/. The Automation tab lists 6 pipelines.

# ── ADDENDUM 2026-12-04 — PC18 expanded: Copilot and the Ollama system move to the model server (his) ──
# James, 2026-12-04: "copilot has been flashing. it and ollama need to migrate to the model server." The model server is inference/ (PC18, found
# 2026-11-24: Emerge models.eg, settings.eg, server.eg, inference.eg; COS still says it declares no process). Today Copilot reaches models through
# the Ollama system's door (copilot/lifeline.js _tryOllama → ollama/lib/ollama-client.js), and the ollama-bridge runs on with no Ollama app (his,
# 2026-11-24: "i uninstalled ollama aplpicatino"). PC18 grows: Copilot's model calls and the ollama-bridge's callers go to the model server's
# drawbridge (COS's /api/cos/systems/inference/hook/<hook>), the ollama-bridge retired once nothing calls it (§0.3, archived). Found the same hour
# (COS's ledger and Copilot's own logs since 22:04 UTC): no Copilot restart loop in COS's ledger; Copilot's resource monitor went to critical
# (7.7% memory free); its RAID self-registration timed out; its boundary wall logs 13 refusals at each boot (audit mode). What "flashing" is
# (its window on screen, or its state in COS) is asked of him, not guessed.

# ── ADDENDUM 2026-12-04 — his correction: it is Inference, a real system in COS; no Copilot server, no Ollama server (PC18 expanded) ──
# James, 2026-12-04: "like no copilot server. no ollama server. inference is what its called, also needs to be a real system in cos and not 'model
# server' like needs a compartment with all the settings" · "no model server... you mean inference?" Yes: every "model server" in this map since
# 2026-11-24 means Inference (inference/); the name was the coder's paraphrase of his "Model server" (2026-11-24) and is superseded by his name
# (§16.8, his names only). Kept as written above (§0.3); read "Inference" wherever it says "the model server".
# Found (COS's /api/cos/systems, 23:20 UTC): Inference is not one system in COS. It shows as five processes, one per model ("model-huihui-ai-
# qwen2-5-coder-abliterate-3b" and four more, system "inference"), from inference/inference.cos, which inference.eg writes from its settings; it
# has no compartment of its own and no process of its own beside the models. Copilot (:3750) and ollama-bridge (:3749) run as their own systems.
# PC18 grows: Inference is one system in COS, its own compartment carrying all its settings (models, engines, ports, intents, the recorder:
# inference/settings/settings.eg), its own process with its drawbridge, its models its children; Copilot's model calls and the Ollama system's callers go to
# it; the Ollama system's server is retired (archived, §0.3). Whether "no copilot server" means Copilot's whole server ends (its chat, scheduler,
# triggers and agents moving into Inference) or only that Copilot stops calling models itself: asked of him.
# ── ADDENDUM 2026-12-04 — compartment.json goes; PC20 corrected (his) ──────────────────────────────────────────────────────────────
# James, 2026-12-04, shown COS's "No system "inference" is declared … when its compartment.json declares a process (runtime.process)":
# "also. compartment.json. please tell me thats a joke. compartment.eg." · then: "im saying that json file better be gone. never use json
# again. so lazy bullshit that pretended to work. thats why it hasn't been getting optimized correctly i feel liuke"
# Found, against his earlier law: his 2026-11-01 "no .json files. only nodes. use .cos" (docs/2026-11-02-cos-disk-phasemap.spec). COS's
# supervisor still falls back to compartment.json; 12 systems carry one (architect, clear-glass, copilot, cortex, diagnostic, guardian,
# idearium, intelligence, loom, ollama, orchestrator, versionium); cos/manager add-system.js, resources.js, supervisor.js, system-config.js,
# walls.js and contract.json read or name it. PC20 above named inference/compartment.json in its files: that was the coder's, against his
# 11-01 law; it is superseded here (kept, §0.3). PC20's file is inference/compartment.eg (his name, §16.8; the newer request wins over
# 11-01's ".cos" and 11-13's ".spec", §8.8). Inference has no compartment file today, which is why COS shows its 5 processes and not one system.
# The 3b today: llama-server.exe and llama-server-impl.dll in Ollama's install folder (a llama.cpp build, Nov 25), the model from
# ~/.ollama/models/blobs, port 9942, because inference.eg base() falls back to those; Inference's own engine (inference/data/engines/
# llama.cpp/b12716-cuda-12.4) is two zips never unpacked, its own models (inference/data/models, 3.9 GB) unused for it.
# Open, his: the reach of "never use json again" (asked with the readings side by side, 2026-12-04).
# His answer, 2026-12-04, asked "(a) compartments only, or (b) all JSON in Nexus?": "yes adaptive eg files". The coder's reading, to
# confirm: (b), every JSON file Nexus owns becomes an adaptive .eg file (emerge.adaptive.spec), the compartments first; files a foreign tool
# demands in JSON (package.json) named as the exception. Not mapped further until confirmed.
# James, 2026-12-04, on why it has not been used well: "that would be why we haven't be able to utilize it well right?" · "im saying the
# "model server". like it was meant to be inference. like orchastrated and manged". Found: COS's boot at 23:11 UTC adopted
# "model-huihui-ai-qwen2-5-coder-abliterate-3b" as a system of its own beside copilot and ollama-bridge; Inference has no compartment, so COS
# cannot start, stop, restart, route or tune it as one system, and the 3b runs from Ollama's folder, not Inference's engine. PC20 is the fix.
# ── ADDENDUM 2026-12-04 — PC7 expanded: everything mapped when RAID creates the pipeline, not a route call per step (his) ──────────────
# James, 2026-12-04, told no Automation run had ever finished (15 runs of "build: RQ2_one_ledger_by_id", Dec 3–4, each failed or cut off; the
# build's Versionium snapshot waited on a Versionium that took 1,203 s to answer): "why? and also not api calls. garbage and ineffecient. all
# context is gathered first, dag. all of what nexus has and whats needed mapped. not each step. when the pipeline is created by raid."
# Measured against his 2026-12-02 words in PC7 above ("supposed to map before the pipeline even runs"), the newer request wins (§8.8) and
# sharpens it. Found: cos/pipeline/plan.eg makes context, the DAG and each build an Idearium route the step calls while it runs, so every run
# needs Idearium and Versionium awake at that moment, gathers its context mid-run, and a restart cuts it (the 15 runs above). PC7 grows: when
# RAID creates the pipeline (OS2), all context is gathered first into the DAG: what Nexus has (its maps, registries, schemas, Pillar, crystals)
# and what is needed, the gaps named; the steps then run from that map on disk, not by calling a route each. Not built; how a step that must
# act on another system does so without a route (sovereignty §5.9 says routes) is the open question to put to him with the readings.
# James, 2026-12-04, the same hour, on what the pipeline is (his words whole): "like it maps uncertainty or gaps, look at the phases dude. like
# idearium had so much of this in the code tab. settings. like look at all of idearium. what about consolidating the pipeline, automation engine
# and idearim into one? im sick of the idearium pipeline split." · "im sick of this. i have told you everything about the pipeline. end state
# first reasoning. working backwards from the end state. not a pipeline of deterministic shape. each step is mapped bidirectionally, from the
# end-state, each condition/file/dependancy/step needed in order to reach the end state. analyze it. the contract. each end state. and have it
# figure out all of the gates and the steps, each dependancy. look at raid pipeline/" · and before: "this needs to stop being so dependant on
# everthing." Analysis follows in the census below; nothing built.
# Census, 2026-12-04 (read from the code, for his "analyze it … look at raid pipeline"). End-state-first planning exists in pieces, in three
# places, and the pipeline that runs does not use them:
#   - lib/intent-flow.js (FA11, 0.60.287, his "reverse end state reasoning" · "Bidirectional causal changing"): back from the end state through
#     what each node uses, forward from the change; the meeting set is the causal path; a precondition nothing reaches is a gap; no meeting is
#     said, never a contract. Called by Idearium's route only.
#   - RAID (cortex/core/raid, 6,158 lines): the input becomes a node (L0 built); the contract is the end state (L3 built); contract-template.js
#     makes each DAG node a gate; contract-gates.js gates each block. The DAG is handed in, RAID does not draft it (L2 gap, his "the dag is
#     conditions needed in order to complete the request").
#   - Idearium (repo 9,626 · spec-engine 4,879 · api 12,756 · lib 6,609 · ui 14,404 lines): gaps.eg (each gap a pillar:gap, filled from the
#     DAG), the phase ledger and covers, the code tab (code-surface, code-tab-panels, code-tab-flight, phase-graph-view), repo settings, the
#     autobuild loop (SL4), idearium/pipelines/idearium-build.pipeline (9 route steps, a gate after each).
#   - COS (automation 5,150 · pipeline 3,010 lines): the engine runs any .pipeline; deps.eg grows branches for an open dependency; plan.eg
#     plans a phase into a FIXED shape (endState, context, workarea, framework, dag, build, evidence, ledger), each a route call while it runs.
#     That fixed shape is the "pipeline of deterministic shape" he rejects; it calls none of FA11, L2 or gaps.eg.
# The gap, in his terms: the contract's end state analysed backward, each condition, file, dependency and step needed derived (FA11 over the
# whole of Nexus, L2), each gate and step figured from that, the gaps named, all before the run; three systems each hold a part.
# Measured 2026-12-04 (~23:40 UTC): Versionium woken through COS's touch (as a pipeline wakes it) did not answer its health in 809 s; its process
# held 1,235 MB while loading data/cortex/memory (1.1 GB, Cortex's store, read by versionium/lib/migrate-legacy-data.js at every boot, flagged
# by COS's wall: "nexus-self-versionium would refuse … cortex/memory/jaa-db.js"). Every build's snapshot waits on it.
# James, 2026-12-04, answering (a) into COS or (b) into Idearium: "im saying idearium and the pipeline as one. is the automation engine the
# pipeline". Recorded: Idearium and the pipeline become one (his). Read from the code for his question: three layers, not one.
# cos/automation/engine.js is the automation engine (born clear-glass/src/mesh/automation-engine.js, moved to the Orchestrator, then COS
# 2026-11-08): it runs ONE step of its catalogue (macro, workflow, agent, Nexus command, browser action, web request), on triggers and
# schedules. cos/automation/pipeline.js (PL1, 0.60.284) is the pipeline: tasks in a DAG, each task one engine step, gated, kept as a checklist;
# it runs nothing itself (PL_D1). cos/pipeline/ is the module around it: gates, each request kept as files, plan.eg, contract.eg, sync.
# Whether the engine joins Idearium and the pipeline, or stays COS's: asked.
# James, 2026-12-04, asked whether the automation engine joins: "thats what i mean. consolidate all of that" · "yes. merge." Decided (his):
# Idearium, the pipeline (cos/automation/pipeline.js), the pipeline module (cos/pipeline/) and the automation engine (cos/automation/) become
# one. Mapped in docs/2026-12-04-idearium-and-the-pipeline-as-one-phasemap.spec before any move.
# James, 2026-12-04, during the merge census: "with the orchastrator also? how much calls does the orchastrator have left?" · "i mean this is an
# orchastration system with no orchastrator...". Found: orchestrator/ still holds 27 files, 10,355 lines (orchestrator.js 3,716; lib: pulse,
# request-handler, mcp-server, contract-poller, hot-loader, sigma-writer, versionium-auto-commit, …); COS starts it on demand only, and it was
# not running (Versionium: "orchestrator unreachable at 127.0.0.1:9000 — ECONNREFUSED"). Calls into it remain across the systems (counted in
# the reply; most in lib/, then clear-glass, idearium, copilot, guardian, cos); the routes most called: /health, /api/register, /api/index,
# /api/ledger, /api/prompt, /api/events, /api/heartbeat, /api/raid/queue and /decide, /cfr/field. His 2026-11-08 "orchastrator as the engine,
# which need to be cos now": the engine moved, the rest did not. Whether the Orchestrator joins the merge: asked.
# James, 2026-12-04: "loom needs to be retired. are those useful? it hasn't run in a while." Found: the Orchestrator last ran 2026-12-03 (pid
# 19428, its last beat 20:13 UTC); its question was already answered by him, 2026-11-06 (docs/2026-11-03-registry-per-system-phasemap.spec,
# AE_D3): "Cos I feel like. Have cos be the orchastrator complelelt." The coder asked it again today; that was the coder's miss. Each of its 23
# files judged by who still uses it (the coder's reading, from each file's head and its users, not run):
#   worth keeping, moved to its owner: mcp-stdio, mcp-server, mcp-tools-tokensave (the nexus MCP tools; .mcp.json starts
#     orchestrator/lib/mcp-stdio.js directly); the /cfr/* routes (Intelligence's CFR ledger; Versionium's sigma auto-commit reads /cfr/field);
#     spec-drift (5 users), sigma-writer (6 users).
#   already done elsewhere: pulse (a 5-line stub, moved to lib/pulse.js), request-handler's RAID queue/decide (RAID is Cortex's), changelog
#     (Versionium's), versionium-auto-commit (Versionium's engine has its own), hot-loader (COS's code-moved reload), autonomous-loop
#     (Idearium's loop, the pipeline), contract-poller and contract-handshake (RAID's contracts), file-push (the drawbridge's handoff), quick-notes
#     (lib/repo-notes.js).
#   used by nothing outside: peer-relay, ui-registry, intent-map, grammar-misfire-tracker, mutation-contract.
# Loom: his 2026-11-03 "Loom is going to be removed" is decided, no phase retires it; loom/ still holds 69 files and 33 files outside it require
# it. Both retirements are to be mapped (archived, §0.3; each caller moved first).
# James, 2026-12-04: "inference, ollama, and guardian into one." PC18 grows: Inference (the local engine and models, inference/), the Ollama
# system (its bridge, ollama/) and Guardian (the web model providers through its userscripts, guardian/) become one system. Its name, and
# whether the Ollama system's server is retired rather than merged (his earlier "no ollama server"), are his; asked.
# James, 2026-12-04, answering the name and the shape: "its called inference. guardian becomes an engine. inference becomes our model server
# with llama as an engine like it says in the spec.s" Decided (his): the system is Inference, Nexus's model server; its engines are llama
# (llama.cpp's llama-server, as inference/settings/settings.eg already lists: engines [{ id: "llama-server", use: "every model" }, …]) and Guardian
# (the web model providers, through its userscripts), Guardian no longer a system of its own. Found: settings.eg also lists an "ollama" engine
# (http://127.0.0.1:11434, "when plugin 1 cannot run the model"); with his "no ollama server", whether that engine stays: asked. The coder's
# reading to confirm: "model server" here is his description of what Inference is, not a name (the COS screen's label stays "Inference").
# James, 2026-12-04, asked whether the Ollama engine goes: "what does it have?" Found (ollama/, ~2,600 lines): a job queue and its dispatcher
# (jobs, streams), the client to Ollama's daemon (514), model inventory, idle-unload (a model nobody uses frees memory, 0.60.123), model-turns
# (one line per model call, OL5b), the tape (every call a frame, a run replayed without a model; named in his 2026-11-20 focus), the
# abliterated catalog (Ollama model names that fit), the command index. Engine-agnostic and worth keeping in Inference (the coder's reading):
# the queue, idle-unload, inventory, model-turns, the tape. Ollama-only: the daemon client, ollama-runtime, the abliterated catalog.
# James, 2026-12-04, pasting back the five "keep" rows (the queue and dispatcher, idle-unload, the inventory, model-turns, the tape): taken as
# his yes to moving them into Inference (the coder's reading of a paste with no other words). Then: "what models are we using then? like how
# will we use the 3bs?" Found: Inference runs each model's GGUF file with llama-server itself; Ollama's daemon is not used. Five models, two
# stores in its settings: C:/Users/horri/.ollama/models (qwen2.5-coder-abliterate 3b 1.9 GB, running on :9942; qwen2.5-coder-abliterate 7b
# 4.7 GB; DeepSeek-Coder-V2-Lite Q4_K_M 10.4 GB) and inference/data/models (llama3.2-abliterate 3b, smallthinker-abliterated 3b, 4.2 GB).
# "Ollama" is left only as that folder layout (manifests and blobs), which models.eg reads, and the llama-server.exe in Ollama's install folder.
# James, 2026-12-04: "Yes, own engine only". Decided (his): Inference runs only its own engine (inference/data/engines/llama.cpp, the
# b12716 CUDA 12.4 build it downloaded) and only its own store (inference/data/models); the three models in C:/Users/horri/.ollama/models
# are copied into it (the originals left in place until he says, §0.3); Ollama's install folder and store are no longer candidates. PC19.
# PC19, done 2026-12-04 on his "Yes, own engine only": inference/data/engines/llama.cpp/b12716-cuda-12.4 unpacked from its two zips (56 files;
# llama-server.exe --version: build 12716, commit bb692efaa, the same build that sat in Ollama's install folder); inference/drawbridge/drawbridge.eg base()
# looks only in inference/data/engines/llama.cpp/<build>/ for the engine and inference/data/models for the store (Ollama's install folder and
# ~/.ollama no longer candidates); inference tests 12/12 (models 4, server 3, settings 5). The three ~/.ollama models copied into
# inference/data/models with robocopy (originals left, §0.3); his settings' stores then set to Inference's own store only, through its own
# save command (inference/cli/cli.eg save). The running 3b keeps its old paths until COS starts it again: that restart is his.
# PC19, finished 2026-12-04 (~01:15 UTC Dec 5): the copy landed (inference/data/models: 5 models, 19.7 GB: DeepSeek-Coder-V2-Lite Q4_K_M,
# llama3.2-abliterate 3b, qwen2.5-coder-abliterate 3b and 7b, smallthinker-abliterated 3b); his settings saved through inference/cli/cli.eg save:
# stores = [inference/data/models] only, engines = [llama-server at inference/data/engines/llama.cpp/b12716-cuda-12.4/llama-server.exe] only
# (the "ollama" engine entry no longer in them; the file before: kept in the coder's scratch). `models` lists all five from the own store;
# `settings` names the own engine. inference/inference.cos still names Ollama's llama-server.exe until the next launch rewrites it (declare());
# that launch restarts the running 3b, so it is his.
# James, 2026-12-04: "Yes, relaunch". Done: inference/cli/cli.eg launch rewrote inference/inference.cos (cmd: Inference's own llama-server.exe);
# COS restarted model-huihui-ai-qwen2-5-coder-abliterate-3b with his words as by; COS's ledger: spawn ".../inference/data/engines/llama.cpp/
# b12716-cuda-12.4/llama-server.exe -m .../inference/data/models/blobs/sha256-938ca13d…"; /health 200 after ~35 s; a chat call answered "OK".
# Found: COS marks it degraded ("no health within 30s of spawn", cos/manager/supervisor.js:398) and, for a spawned process with no pulse, never
# moves it back to up when its health later passes (only a pulse, line 119, or an adopted process's wait, line 218, does). A JS fix (wait for
# its health after the 30 s, as adopted ones do), his word first.
# James, 2026-12-04: "Yes, fix it". Done: cos/manager/supervisor.js, the spawn's health watch: after "no health within 30s of spawn" a process is
# watched on every 5 s and moved to up when it answers, said in the ledger ("answers after N s: up"), as an adopted one already was. node --check
# ok; test-cos-supervisor 12/12, test-cos-heartbeat 7/7 (no test yet drives a spawn slower than the gate: to add). Takes effect when COS loads
# its code again. Found in passing, said: COS's code-moved rule restarted the 3b at 01:14 UTC when inference/drawbridge/drawbridge.eg was edited (before his
# "Yes, relaunch"), on the old Ollama paths, because its declaration had not been rewritten yet; the relaunch at 01:22 UTC put it on its own.

  # ── ADDENDUM 2026-12-04 — PC42 slice (4): the canvas page in pages (0.60.703) ──────────────────────────────────────────────────────
  # James, 2026-12-04: "can you decompose the ui into pages?" · after the node menu had no Open and a flawed refactor plan showed green: "okay
  # nexus should have fixed that though" · "also it was green. should not have been. yes both while breaking down the ui".
  # cos/ui/automation/index.html (1,458 lines, ~210 KB) is now a 39-line shell; its styles are pages/shell.css and its script 18 page files
  # in cos/ui/automation/pages/, each cut at its seam (PC42's 2026-12-01 census) and loaded in the order written, so behaviour is identical:
  # state, menu, pickers, topbar, canvas-page, node-screen, canvas-draw, console-page, work-area, step-form, library-page, runs-page,
  # list-page, panel-fields, chat-page, panels, dock, boot. Each under 30 KB (largest node-screen, 27 KB). The original is kept in
  # data/refactor/UI1/before. Proof: each file parses; the page loads on the cockpit (7797) with no console error; right-click a step → Open
  # opens its screen. Not yet (PC42's other parts): the pages still share one state (S) and globals, not isolated frames; no state moved
  # behind COS's routes; the locate button and the lag work are open.
  # The two checks he asked for, built with it: idearium/refactor/unused.eg (each top-level function no file names again; on the page as it
  # was before today it finds exactly openStepScreen, the missing Open; on the 18 pages, none); and the refactor tool's verdict is its exit
  # code: a plan is green only when it refuses nothing, has no stray edit (PL.stray: an edit the move does not need) and leaves no code line
  # for a person (comments and /api/ routes do not count).

  # ── ADDENDUM 2026-12-05 — PC18 grows: Guardian an engine of inference; every request through RAID's drawbridge, then inference's ─────────
  # James, 2026-12-05, on COS → Settings → Model server → Engines (only llama-server listed): "guardian is supposed to be an engine" ·
  # asked whether inference moves into RAID or stays its own with RAID its one caller: "decouple from that choice. everything should be
  # routing to raid anyways. the drawbridge for inference and raid". Earlier, his (2026-12-04): "its called inference. guardian becomes an
  # engine. inference becomes our model server with llama as an engine". And the same day: "nothing pretends to work": an engine is listed only
  # when a request can really reach it (a row that cannot answer says why, never shown as working).
  # Read (the coder's): the two systems stay sovereign (§5.9–§5.16): neither moves into the other. Every caller asks RAID (its drawbridge, an in
  # hook "ask" through COS: POST /api/cos/systems/raid/hook/ask); RAID files it and asks inference through inference's drawbridge (POST
  # /api/cos/systems/inference/hook/ask); inference picks the engine from its own settings (engines, in order, each with "used": llama-server
  # for its models, guardian for the web agents) and answers through its one out hook, answer. Today: inference's hooks are settings, save,
  # models, launch; the asking goes around them (the bridge's /api/jobs on :3749, Co-pilot's /api/prompt with backend guardian, RAID's
  # /api/raid/inputs/:id/answer), and Guardian is a system of its own.
phases_addendum_2026_12_05_one_door:
  PC18a_guardian_an_engine_of_inference:
    expanded_2026_12_06_not_a_system:
      james: '"Guardian should not be a system it should be an engine inside the model server. It''s not even useful right now" (2026-12-06)'
      read: >-
        Restates 2026-12-04/05 ("guardian becomes an engine"), now with: not a system. Found the same day, running the whole system: guardian
        starts as its own system (:7820, 12/12 boot checks), registers with the retired orchestrator, and its on-demand provider start fails
        (ECONNREFUSED :7702) on every job. To do, by the same road Co-pilot took into RAID: its process declared by inference, not by
        guardian/; then its folder moved under inference by the refactor tool (its wall, its 489 files waiting for rewiring said). Not built.
    status: OPEN
    layer: backend
    james: '"guardian is supposed to be an engine" (2026-12-05) · "guardian becomes an engine" (2026-12-04)'
    depends_on: []
    files: [inference/settings/settings.eg, inference/drawbridge/drawbridge.eg, inference/engines/guardian.eg (new), inference/test/settings.test.eg, cos/ui/models/page.js]
    reuse: "settings.eg's engines list and its merge; Guardian's own route for a job (guardian/ask.js, reached through Guardian's routes, never required, §5.9)"
    does: >-
      engines gains { id: "guardian", system: "guardian", agents: [chatgpt, claude, gemini], use: "the web agents" }: in the defaults, and in his
      saved settings by id (an engine of the defaults that his list lacks is added, his values kept). The Model server page lists it as plugin 2
      with whether Guardian answers now (its health through COS); a row that cannot reach it says so.
    proof: "settings.test.eg: his saved list without guardian gains it, his llama path kept; the page shows guardian with its state"
  PC18b_inference_answers_through_its_drawbridge:
    status: OPEN
    layer: backend
    depends_on: [PC18a_guardian_an_engine_of_inference]
    files: [inference/drawbridge/drawbridge.eg, inference/engines/llama.eg (new), inference/engines/guardian.eg, inference/test/ask.test.eg (new)]
    reuse: "the queue and dispatcher kept from ollama/ (the bridge's /api/jobs); Guardian's job route; the out hook answer"
    does: "in hook ask { prompt, model or agent, intent, by }: the engine chosen from settings (a model name → llama-server through the queue; an agent → guardian), the answer through out answer, a refusal or a gap said (P2), never a made-up reply"
    proof: "ask.test.eg on stand-ins for both engines; then his PC: one ask answered by the 3b, one by ChatGPT through Guardian, both through COS's hook"
  PC18c_every_caller_through_raid:
    status: OPEN
    layer: backend
    depends_on: [PC18b_inference_answers_through_its_drawbridge]
    files: [raid/raid.eg or RAID's drawbridge file, inference/copilot/chat/server.js, inference/copilot/lifeline.js, raid/reasoning/front-door.js]
    reuse: "RAID's inputs (.input → .response) and its queue; COS's hook route"
    does: "RAID's in hook ask files the request and asks inference's ask; the chat and Co-pilot's lifeline ask RAID only (one caller at a time, each keeping working); the direct calls to :3749 and to Guardian leave them"
    proof: "the chat answers with the bridge's /api/jobs and Guardian's route not called by it (read in COS's ledger: raid → inference → engine)"
  PC18d_its_settings_in_cos_and_raid:
    status: OPEN
    layer: ui
    depends_on: [PC18c_every_caller_through_raid]
    files: [cos/ui/models/page.js, RAID's system settings section]
    james: '"i want full control over it in the settings of cos settings and the raid system settings" (2026-12-05)'
    does: "COS Settings → Model server shows the engines and which is used; RAID's system settings show the chat's model, keep it loaded (Ollama-free: llama-server's own keep), Co-pilot always on"
    proof: "each setting changed from its screen, read back, and the next ask uses it"
    expanded_2026_12_05_into_inference: >-
      His words, 2026-12-05, later the same day: "okay and the model server setting in the cos ui settings need to migrage to inference".
      Measured against "in the settings of cos settings" above (§8.8, the newer wins; the earlier kept, §0.3): COS Settings › Model server
      (Engines, Models, Intent routing, Modes, Memory, Queue, Ladder and walls, Recorder and rewind, Gates; cos/ui/models/page.js, reading
      inference/settings/settings.eg) moves to inference's own page in COS (its cockpit, 0.60.720), the system that owns it (§5.9). COS's Settings keeps
      no Model server tab. RAID's system settings (the chat's model, kept loaded, Co-pilot always on) stand. Not built.

# ── ADDENDUM 2026-12-05 (0.60.725) — PC18a expanded: architect's capabilities, Guardian and Loom into inference ──
# James, 2026-12-05: "alspo migrate architects capabilites and guardiam into an inference engine in inference and loom migrated and
# capabilities". PC18a had Guardian only (an engine in inference/settings/settings.eg's list). Expanded, the coder's reading to confirm with him:
#   (a) Guardian (its web agents) becomes an engine of inference, as PC18a says;
#   (b) architect's capabilities (what architect can do, from its own registry) become engines or capabilities of inference too, and architect's
#       process retires once each one answers from inference;
#   (c) Loom is migrated into inference with its capabilities.
# The census first (every route and capability of architect, Guardian and Loom, each caller), then one capability at a time through inference's
# drawbridge (PC18b), each caller moved through RAID (PC18c), so none breaks. Not started.

# ── ADDENDUM 2026-12-06 (0.60.743) — PC49 written: the pipeline's node in Emerge (run, if then, what if); PC48 expanded (his) ──────────────
# James, 2026-12-06, verbatim: "like with the pipeline we should rebuild it in emerge since it has the branching and primitives we need that work
# better than js. we need per node like:
# run <could be a command for a system, script, eg file, exe, url, copilot prompt, api call to a website or data sent to a route for a system or
# url, the point is its completely changable and editable. none of it hard coded,
# if then: could be for passing, branching, failing, running in parrallel, snapshotting, recieving a command or api call, time, or anything thats
# the point, like conditions for anything for running, failing. passing, anything.
# what if: branching versions, ideas, compartments, testing, expiraments, tests, parrallel etc. so much potential."
# The same day, next message: "need the pipeline done. i feel like it could have done that but its fine. need to test egx with the 3bs and see if
# they can build a ui with it. like i want to be able to with copilot and have it show the file created with the location, and i can give him
# feedback so it can be changed and revised or iterated."
# Measured against the previous (§8.8): his 2026-12-04 words already held it ("also what ifs can be useful in emerge for tons of things. also if
# thens ... branching in the pipeline. holy shit that is it", emerge/emerge/spec/emerge.adaptive.spec). Found, not new: Emerge's whatif
# (lang/cie/world.eg whatif_begin/end/abort), causal.eg, field.eg; PC47 (branches, = what if across a run); PC48 (the page step, = his feedback
# loop). Not yet in Emerge: the engine itself, raid/automation/engine.js 1,453 lines, steps.js 421 (the step kinds hard-coded there).
# The coder's pushback, said to him: rewriting the engine whole before one loop runs repeats RQ2 (a workflow with retries bolted on). The first
# slice is the one he can see: PC48's page step carrying his EGX test (a 3b writes one EGX file, Copilot shows its path, he answers, it revises).
  PC49_the_node_in_emerge:
    status: "OPEN (written 2026-12-06; nothing built)"
    depends_on: [PC47_branches_as_alternative_timelines, PC48_the_page_step]
    axioms: ["§17.13 Emerge only", "§3.5 smallest unit first, its own file", "§16.8 his names only: run, if then, what if", "§5.18 the gate is the file",
             "hardcoded has to earn its place (his, 2026-10-05)"]
    files:
      - "raid/automation/node.eg (new): a node's three parts as data: run (what it runs: a system's command, a script, an .eg, an exe, a url, a Copilot prompt, a call to a site or a route), if then (conditions on anything: pass, fail, branch, parallel, snapshot, a command or call received, time), what if (a fork: versions, ideas, compartments, experiments, tests, in parallel)"
      - "raid/automation/tests/node.eg (new)"
      - raid/automation/engine.js
      - raid/automation/steps.js
    does: >-
      Every pipeline node declares run, if then and what if in its own file; nothing about what it runs is hard-coded in the engine. what if opens
      a fork through Emerge's whatif (the real run untouched) and PC47 keeps each fork as a branch. The JS engine's step kinds move into node.eg one
      at a time, each with its test, until engine.js is gone.
    proof: "one pipeline whose nodes are only node files: a run, an if then that branches on its result, a what if that forks and is compared"

  # PC48 expanded 2026-12-06 with his words above: its first carrier is his EGX test. A 3b model writes one EGX UI file; the page step shows
  # him the file and where it was written; what he types goes back as the next step's input, and the file is revised, each revision a version.

# ── ADDENDUM 2026-12-06 (0.60.746) — PC49 expanded: a step, not a pipeline; what if = a proposal branched off and tried; a model at a wall thinks
# of a tool (his) ──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
# James, 2026-12-06, verbatim, in order: "Want the models when they hit a wall thinking of a tools." · "Okay then add that to the pipeline. Like
# send: job to: clearglass. Or something. Like not hardcoded and make sure it's agnostic. But simple to use." · and, after the coder made a whole
# pipeline (Send a job) for it: "pipelines are step by step. i dont want it filled with garbage. we just have a step with the set paramaters. not a
# whole pipeline, if we need a pipeline we can have it branch off during the one it is running" · "the calls need to state the uuid? like it
# proposed a solution but never branched off to attempt the fix, thats the what if im talking."
# Measured against the previous (§8.8): the coder's "Send a job" pipeline (0.60.746, cb552b28) is superseded by his words, archived in COS and its
# file kept at _archive/pipelines-2026-12-06/send-job.pipeline (§0.3).
# What stands (found, not new):
#   - send: job to: <system> is ONE step: the api step, its parameters set: url nexus://<system>[.<surface>]/<door>, method POST, body the job.
#     The address is RAID's (cortex /api/raid/resolve: what the system declares; clear-glass.cmd → its bridge). Checked live 2026-12-06: the step
#     reached ClearDriver, and its gate (matches '"body":{"ok":true', reasonAt body.why) held the run with ClearDriver's own why.
#   - a pipeline from inside a running one: the step kind 'pipeline' exists (engine.js; a chain refuses a loop, MAX_DEPTH 5).
#   - the coder's gate fault, said: '"ok":true' also matched the HTTP reply's own ok, so a refusal passed once; the gate reads the body now.
# What PC49 now holds (not built):
#   - what if: when a step's answer proposes a fix, the run branches off a what if (PC47's branch, Emerge's whatif) that attempts it, the real
#     run untouched, and the two compared; today a proposal is only text and nothing tries it.
#   - every model call states the uuid of the run and the step that asked (today a call carries its own job uuid and its asker's name only:
#     the Ollama bridge's /api/jobs), and a branch states its parent run's uuid, so the timeline of a request is read from the calls.
#   - a model at a wall (a gate failed again, a gap it cannot close) proposes the tool it lacks; that proposal is a what if too: built in a branch,
#     tested, kept if it passes (his 2026-11-06 "lack of capability is an opportunity to build it", §17.13).

# ── ADDENDUM 2026-12-06 (0.60.747) — PC49 expanded: what a pipeline is, what a workflow is (his, decided) ─────────────────────────────────────
# Asked whether pipelines are what data or requests pass through and workflows the step-by-step, James, 2026-12-06, verbatim: "the pipelines should
# be what data or requests passthrough right? the workflows are the step by step workflows right? like workflows are events, pipeline is the
# process. like the direction like where its piping data, commmands, tasks to right?" · then, after the coder's answer (the workflow is the process,
# the pipeline the direction): "yeahs pipelines are end to end but they shouldn't be static. from request(raid compartment) to end state would be
# end to end. thats the issue. workflow is the steps yes. step by step with intelligent gates. but each system could use them for events themselves,
# like we could use it to debug or program the systems. even like each command, like the relationships or corralation like commands and what they do
# and the events that fire in the system or ledger or toast. using the nodes. which would remove the need for so much code. we could use eg files
# with each kind as the node types." · "yes then we can have pipelines as steps. make resuable like i want warp comlpetel"
# Decided (his):
#   - a pipeline is end to end: from the request (RAID's compartment) to its end state, and never static: it grows as it runs, each step built on
#     the last, so its lineage shows what went wrong at each attempt;
#   - a workflow is the steps, with intelligent gates; every system can run its own for its events (to debug or program it): a command, what it
#     does, the events it fires, the ledger and the toast, as nodes; the event gate is CRF-CIE-EG's (lang/cie/event_gate.eg, AD20);
#   - nodes are .eg files, each kind a node type;
#   - pipelines usable as steps, reusable (his "make resuable like i want warp comlpetel": the coder's reading, to confirm, is WARP 2 completed as
#     the reusable layer).
# Found against it: what COS calls a pipeline today is a workflow (tasks, gates, holds, retries; no data passed stage to stage), and a retry is
# given the same inputs, never what went wrong (raid/automation/pipeline.js, the attempt's vars). Renaming in COS waits for the node in Emerge.

# ── ADDENDUM 2026-12-06 (after 0.60.750) — the canvas is for him to change everything without code (his) ─────────────────────────────────────
# James, 2026-12-06, verbatim: "systems need to be soverien. like why would they need to be online for that?" · "like need this building
# something like now." · "no it doens't. the worst way you could of made that. that add a way to ask raid for context. the point of the canvas
# is to give me the ability to change all of this without needing you. like in a user friendly way but you made it all jargon filled and
# worthless side tabs. like you did great with idearium but the canvas you dropped the ball hard and you need to fix that at somepoint. make
# identicle tabs that deserve the space they take up. help me actually be able to fix this without code. when you can."
# What it asks, read against the canvas as it is: (1) on the canvas, a way to ask RAID for context (the request's compartment, gathered once),
# not a step that calls a system; (2) a workflow's build, evidence and ledger steps should not need another system up: the evidence and the
# ledger are files the workflow can write in its own compartment (sovereignty, §5.9), a system called only for a capability it alone has;
# (3) the canvas's tabs made identical to Idearium's (the look he approved), each earning its space, in plain words, no jargon; (4) every
# fix he would ask the coder for doable on the canvas without code. The coder's own assessment, his words: the canvas "dropped the ball hard".
# To map into phases with him before building (map before build), after the RQ2 build he asked for now.

# ── ADDENDUM 2026-12-06 (0.60.751) — the merge, phased out. His words: "phase out the entire merge. right now" · "get idearium and make the
# pipeline and workflow a module. like idearium was able to do a lot before without emerge." · "raid is a gate and decision making engine. the
# models use the agent tools like idearium has all built and ready." · "FUCKIGN STOP COUPLING!!!!!" · "each condition has is broken down into
# dependancies. and worked on one by one." · "there isn't a failed, its trying again until i get it fucking right." · "the intelligence gates
# expanded. with the ability to run commans, agent tools, hold context, everything phased." PC33's pieces (PC33c1, PC33c2) are kept as written.
  PC50_idearium_is_the_pipeline_and_workflow_module:
    status: "OPEN (written 2026-12-06)"
    depends_on: []
    files: [raid/idearium/, raid/automation/pipeline.js, raid/automation/engine.js]
    does: >-
      The pipeline and the workflow become Idearium's modules (corrected the same day, his: "nope, they are ideariums module. not the other
      way around."). Idearium is the host; its tools as they already work (search, the code tab, build, the phase tools, the agent tools)
      serve them as they are: no Emerge rewrite of a tool that works is made to merge it.
  PC51_raid_gates_and_decides_only:
    status: "OPEN (part done 2026-12-06: RAID's step answers the next unit; the steps done with it come from the asker's own each)"
    depends_on: []
    files: [raid/pipeline/cli.eg, raid/pipeline/gate.eg]
    does: >-
      RAID is the gate and the decision: what is next, pass, try again, done. It never writes another module's steps nor names its scripts;
      what is done with a decision is the asker's own. No coupling.
  PC52_the_end_state_worked_backwards_from_the_maps:
    status: "OPEN (part done 2026-12-06: raid/pipeline/grow.eg; a worded end-state is matched by word rarity, to move to Idearium's search)"
    depends_on: [PC50_idearium_is_the_pipeline_and_workflow_module, PC51_raid_gates_and_decides_only, V8_the_void_sets_the_end_state, UD24_the_dag_from_the_end_state_backwards, FA11_bidirectional_causal_chain]
    files: [raid/pipeline/grow.eg, raid/pipeline/backward.eg, raid/idearium/lib/void.js, raid/idearium/ui/void.html, lib/intent-flow.js, lib/end-state.js]
    does: >-
      He gives the end-state. Its conditions come from Nexus's own phase maps (a phase he names outright; else the phases found by Idearium's
      search), each phase's conditions its depends_on, a phase met when its map or the ledger says built.
    expanded_2026_12_06_the_prerequisites_of_each_condition: >-
      His words, 2026-12-06: "dag needs to map all the conditions for the end state then the pre-requisits of each condition. like files, file
      names, directory, field type, primitives, like type like module, what context it needs," · "like we can use spacial void for this, using
      a framework to extract what is needed to understand the end state." The DAG is mapped whole before anything is built: first every
      condition of the end-state, then for each condition its prerequisites, each a field of the node: the files (their names and directory),
      the field types, the primitives, its type (a module, a component, a schema …), and the context it needs. Extracted through the spatial
      void, which already sets the end-state (V8, his VOID_D1): its voices, EROSMANCER first (void.js kind 'reverse': the end-state walked back),
      ask with his framework (Section 2: set the end-state, determine invariants, replicate conditions; Section 7: what conditions must exist
      for it to happen) what each condition needs; FA11 (lib/intent-flow.js, built) names the files backward from the end-state and forward
      from the change. What is not known is a gap on the node, asked, never guessed (2026-12-02).
    proof: "one end-state mapped whole: every condition a node, each with its files, directory, field types, primitives, type and context filled or marked a gap, before any build"
  PC53_one_by_one_tried_again_never_failed:
    status: "OPEN (written 2026-12-06)"
    depends_on: [PC51_raid_gates_and_decides_only, PC52_the_end_state_worked_backwards_from_the_maps]
    files: [raid/idearium/pipelines/end-state.pipeline, raid/automation/pipeline.js]
    does: >-
      The pipeline works the units one by one: each unit's steps grow the next ask. A unit that does not pass is tried again with what the
      last try taught; no run ends as failed, it waits on him only for what it cannot decide.
  PC54_gates_that_hold_context_and_act:
    status: "OPEN (written 2026-12-06)"
    depends_on: [PC50_idearium_is_the_pipeline_and_workflow_module, PC51_raid_gates_and_decides_only]
    files: [raid/pipeline/gate.eg, raid/automation/pipeline.js]
    does: >-
      The intelligent gates expanded: a gate runs commands, calls the agent tools, holds its context across tries, and carries its own method.
  PC55_the_models_use_the_agent_tools:
    status: "OPEN (written 2026-12-06)"
    depends_on: [PC50_idearium_is_the_pipeline_and_workflow_module, PC54_gates_that_hold_context_and_act]
    files: [cos/build/build-phase.js, raid/idearium/]
    does: >-
      The models building a unit use Idearium's agent tools (search, read, the code tab, the phase tools) as they are, the gate judging each.
  PC56_the_form_says_end_state_and_intent:
    status: "OPEN (written 2026-12-06)"
    depends_on: [PC52_the_end_state_worked_backwards_from_the_maps]
    files: [raid/idearium/ui/index.html]
    does: >-
      The request form asks for the end-state and the intent, in those words; Name, Domain, Kind and Framework are gone from it.

# ── ADDENDUM 2026-12-09 (0.60.793) — the work itself is a pipeline on his canvas: stay on task, branch, pull back (his) ──
# James, 2026-12-09: "What if you used the automation and workflow engine. That way we can stay on task, branch when we change course. So we
# can pull back?" · "You know the visual canvas for all of this. That's kind of the point. It's my cognition. My abandonment issues, trying to
# predict outcomes." First built step of the 2026-12-04 gap above (RAID's process as a .pipeline he edits), on what the engine already has, no
# new code: raid/pipeline/pipelines/the-work.pipeline (synced into COS's Automation › Pipelines). Each release done is a log step naming its
# commit; each decision of his holds at a gate (onFail: hold) until its var is set and he presses Continue; each slice of the coder's holds
# until its var names the release that did it (the coder sets it in the file with each release); each change of course is a branch from the
# task where it came up, held until taken (vars.take_*), so nothing is dropped and any branch can be pulled back to. Phase: PC7 (iterate to the
# end state), expanded. Not done, said: COS refuses a sync from outside its own pages ("a write from no origin is refused"), so the first
# import is his Sync button; the run's look on the canvas is unverified until then.

# ── ADDENDUM 2026-12-09 — RAID's reasoning and Emerge's coding run through the pipeline, explicit on the canvas (his) ──
# James, 2026-12-09, after the work itself became a pipeline (0.60.793): "raid should run through it for its reasoning, choices and lineage. same
# with emerge with its coding. like ther canvas can make all of this explicit". Expands PC16 (RAID routes every interaction) from routing to
# reasoning: each decision RAID makes (a request's reading, a regime, a threshold proposal, its replay, the apply) is a run of a pipeline, each
# choice a step with what it read, the options, what it chose and why, each step caused by the one before (lineage), drawn by the canvas as it
# happens. The same for Emerge's coding (EMB2 in docs/2026-10-17-pieces-not-order-phasemap.spec; the rung, PC33): each piece written, each
# attempt, its gate and its verdict, a step of a run on the canvas. The coder's reading of how, to confirm: the engine's own runs are the
# record (no second ledger), and RAID's side of RQ7 (the next slice of the work) is the first thing built this way. In the work pipeline:
# raid-side now reads "run as a pipeline"; emerge-coding added. His to order: where Emerge's coding through the pipeline sits in his order.

# ── ADDENDUM 2026-12-09 — the canvas is where everything not yet done is kept, with the pipeline's AI behind it (his) ──
# James, 2026-12-09, after the work became six end states (0.60.795): "the cavnas is the visual canvas for all of nexus. that waywe keep track of
# everything. ideas. tasks. projects. decisions. development cycles. could also eventaully be for appointment tracking, responsbilities,
# anything thats not completed yet. with full ai assistance using the pipeline". Confirms and widens PC_D10 (one canvas, the visual surface)
# and the 2026-12-04 "one visual canvas for everything". What the canvas draws, each from the store that owns it (sovereignty: the canvas
# reads, the owner writes): ideas and their end states with checklists (Idearium, IH1/IH6, lib/end-state.js); tasks and gaps (the work
# pipeline, lib/intent-flow.js); projects (Idearium's repos); decisions (repo notes kind decision, the maps' decisions:); development cycles
# (releases, the phase ledger, Versionium); later appointments and responsibilities (Open Loops' commitment.upcoming, IH10). One rule for all:
# anything not completed is an open loop on the canvas until its end state's conditions hold. AI assistance is the pipeline: each open loop
# can be run (RAID reasons, the agents work, each step on the canvas, PC16 ADDENDUM 2026-12-09). Mapped, not built; "eventaully" read as
# after his order of 2026-12-09 (RAID/WARP/Intelligence, CRF-CIE-EG, boundaries) unless he places it sooner. The work's E6 is its first slice.

# ── ADDENDUM 2026-12-09 (after 0.60.813) — PC2 expanded: RAID runs different frameworks for its own reasoning (his) ──
# James, 2026-12-09 (while 0.60.813 was being built): "crf-cie-eg is what the drawbridge was. i want raid to be able to run different frameworks for its reasoning. the relational field is what exists between nodes. the constraint field is what defines the boundary. optional flags or features per project. imagine how valuable that is. it fixes major problems with coding today and slm would have way less complexity to manage. sigmas to compare pillar components to a new request." · "hardcoding has to each its place. emerge is modular and fluid by nature. adaptive."
# PC2 (a method per step and per gate, built 0.60.614: raid/automation/method.eg) set per step. Expanded: RAID's own reasoning (its
# routing, decisions and contract reading, raid/reasoning, today JavaScript) runs the framework chosen for the request, from the same
# methods, so the reasoning is swappable like any step. Reading to confirm: chosen per request, per project, or both.

  # ── ADDENDUM 2026-12-09 (after 0.60.816) — PC2 expanded: RAID's reasoning by framework, per intent, per domain, with Copilot's keywords ──
  # James, 2026-12-09: "like i want as much of raid modular also. frameworks to change its reasoning. like fully editable configurable, for
  # each intent, for each domain, with its respective keywords for copilot." (with, the same day: "i want raid to be able to run different
  # frameworks for its reasoning.")
  # What exists (read, not rebuilt): raid/pipeline/intents.eg (each intent: name, kind, words, fields; his "edit freely"); raid/pipeline/
  # domains/*.domain (8 domains, each naming its default frameworks: "any other .framework may be named instead"); raid/pipeline/framework.eg
  # (a .framework with steps compiles to a pipeline, nested at any depth) and frameworks/. The gap: an intent names no domain and no
  # framework; a domain names no keywords; Copilot's own intents are seven, in JavaScript (raid/copilot/intents.js), not read from intents.eg;
  # the .domain files are JSON (his rule for Emerge: "no .json files. only nodes").
  # PC2, expanded: every intent box in intents.eg names its domain and its framework (editable, one field each); every domain is a box with
  # its keywords and frameworks; Copilot reads its intents and keywords from those boxes, so adding an intent, a domain or a framework is a
  # new box, a new file, with no code changed; RAID runs the framework the request's intent and domain name.

  # ── ADDENDUM 2026-12-09 (after 0.60.816) — the pipeline's canvas moves to the new canvas (drawbridge map DB32), Emerge only ──
  # James, 2026-12-09: "the canvas is going to replace the cos one for the pipeline. so we can run workflows through it, debug with it, code
  # with it, combine and synthesize new components like you can in eravos." · "emerge only. no js." · "this is going to also be eravos v2."
  # PC4 (the box kinds on the canvas) and PC8 (operate a pipeline) are met on the new canvas, Eravos v2 in Emerge (DB32), not on COS's
  # JavaScript canvas; this map's pipeline semantics (dag, steps, gates, node files) stay and are what the new canvas runs.

# ── ADDENDUM 2026-12-09 — the 2026-12-04 gap ("RAID's own process editable by hand") taken up on his word: L9 expanded ──
# James, 2026-12-09: "each step in the pipeline should be a editable workflow. each step in the framework." Mapped as L9's expansion in
# raid/spec/2026-11-17-raid-request-lifecycle-phasemap.spec (same day); the canvas that edits each workflow is EmergentGraphics/canvas.spec.

# ── ADDENDUM 2026-12-09 (0.60.822) — PC40a built: what-ifs are branches, back to the gate left (his) ──
# James, 2026-12-09: "what ifs are branches. like in the emerge code. ideas. solutions. problems that need to be fixed before proceeding, branch to
# another branch, to solve then when its solved move back to the original path. think this solves the drift issue. for ai and me lol. planning.
# working. coding. problem solving. expiraments." Found: PC40a mapped (his yes, 2026-11-29), never built; its files were COS's, now RAID's (RAID4).
# Built: raid/pipeline/branch.eg (PC40a's pure core exactly as its examples, plus one file per branch, a branch off a branch, path back);
# raid/pipeline/run.eg _step: held → a branch at that gate (held again: a way tried on it); passed → its branches met, run.returned.
# Proof: raid/pipeline/test/branch.test.eg 4/4. By hand, not by the pipeline (PC40a's proof asked the pipeline): said.
# Decisions: §5.18 the gate is the file; his 2026-11-14 persistence (each branch a file); §3.5 its own module.
# Open: the fix chosen on the branch (Section 0 first, PC40); the BDA's drift against the end state (PC40 (4)); branches.eg's what-ifs opened
# as branches; the canvas draws them (PC26, PC47).

# ── ADDENDUM 2026-12-09 (0.60.823) — PC40 built: Section 0 before every branch (his) ──
# James, 2026-12-09: "sure" (asked: build Section 0, so the run picks a fix before it branches?). Files now RAID's (RAID4).
# Built: raid/pipeline/section0.eg — questions() his seven in his order; verdict() exactly the map's examples; findings() answered from Nexus's
# own records, no model (an earlier met branch in any run → reuse; contention → close; a passing reason (stall.eg's transient) → test; a thing
# not where named → rule); every question the records cannot answer stays open on the branch. RAID's run.eg runs it as each branch opens;
# branch.eg note() keeps the verdict on the branch file. Proof: raid/pipeline/test/section0.test.eg 5/5. By hand, not the 3b: said.
# Coder's reading, to confirm with him: a timeout read as an assumption ("is it broken?"), so its verdict is test; a missing path read as
# mechanical (one known fix), so rule.
# Open: act on the verdict (test → retry after a wait; rule → the fix; branch → his framework's ways); the open questions to a model, then him;
# "what Nexus already has" from the phase maps, pieces and tools too; drift (PC40 (4), the BDA).

# ── ADDENDUM 2026-12-09 (0.60.824) — the run acts on the verdict; PC47 expanded (his) ──
# James, 2026-12-09: "like we can branch for alternate timelines. different versions. measure deviations. find anomolies. benchmark. yes like
# mental simulations. counterfactuals. choices. miniworlds, projects that stem from another, potential avenue. immense amount branches can do"
# PC47 expanded (see expanded_2026_12_09_an_immense_amount_branches_can_do). Built (PC40, acting on its verdict): raid/pipeline/run.eg act():
# test → the same gate again after 30 s, 60 s, 120 s (stall.eg's waits), then held for him; close → the branch met as closed; reuse, rule,
# branch → the run stops and run.branch.next says what. Proof: section0.test.eg 7/7.
# Open, the coder's order to confirm: reuse and rule applied; two branches of one piece side by side, the deviation measured (PC47); the
# whatif compartment for simulations and counterfactuals (PC35).

# ── ADDENDUM 2026-12-09 (0.60.825) — PC47 slice a built: versions side by side, deviation measured (his) ──
# James, 2026-12-09: "yes. think of the amount of things you can do with that. how much problems that could solve."
# Built: raid/pipeline/timelines.eg — fork (a branch per way, kind timeline), run (runner, judge; all kept), measure/compare (wave.eg's sigma
# and delta against the line's own values; an anomaly a delta past the band; below three values no baseline, said), keep (his pick the line,
# the others aside). Proof (the phase's): raid/pipeline/test/timelines.test.eg 5/5, one real: two versions of the tally counter's number
# through egx-check.exe, both passed, both kept. Not the canvas yet (the phase's "the canvas shows which passed").
# Decisions: §11.5 every measure against its own baseline; his "Three = an invariant"; §5.18 the gate is the file; nothing deleted (§0.3).
# Open: the run opens versions itself at a held step; the canvas draws them; PC35's whatif compartment.

# ── ADDENDUM 2026-12-09 (0.60.826) — PC35 slice a built: play, what if what if, good up, bad down (his) ──
# James, 2026-12-09: "using my framework. emerge. cos. also. each step. another task. versionium. like i want to play/expirament. expand, list
# edge cases. test. record data. what if what if, negative impact branches down, and good branches up, like good outcome, bad outcome."
# Built: raid/pipeline/experiment.eg (start, grow by any asker, judge by any check, tree with levels, each node a branch and a task, a
# hash-chained record by ledger.eg; asker() his toolkit's steps through a model). Proof: raid/pipeline/test/experiment.test.eg 4/4. Live (3b,
# 7 s): 3 good, 0 bad; "RAID" read as disk RAID; edge cases not edge cases: the asker lacks Nexus's context. Kept in raid/data/experiments.
# Open: the asker given Nexus's context and held to both sides; Versionium snapshots; COS runs it as a pipeline; whatif compartments; the canvas.

# ── ADDENDUM 2026-12-09 (0.60.828) — PC35: his names; any framework; the end state a phase; genesis (his) ──
# James, 2026-12-09: "i dread to think what an asker is" · "instead of way, i mean, momentum." Built: framework (says what a what-if leads to,
# any .framework of his), check (tests a node), momentum (carries a way out). "inner-critic" said the same hour: its place asked.
# His, the same day, mapped here for the next slice: "like the end state can be a phase. a spec, something in nexus that needs to be fixed." —
# experiment.start takes a .phase, a .spec or a found fault as its end state and grows backward from it (the end state agnostic, CLAUDE.md).
# "get the models to code genesis. its able to use the autocomplete to predict right?" — found: genesis.spec (raid/pipeline/idearium/spec-
# engine/templates/genesis.spec, 1214 lines) is the end goal of 2026-11-20 (MG2). The autocomplete (emerge/emerge/lang/ide.js) lists the
# language's own words (keywords, types, builtins and their arities); it does not predict what comes next. The WARP 2 autocomplete of
# 2026-12-09 (encoder.eg) is said, not built. Which prediction he means is asked.

# ── ADDENDUM 2026-12-09 — PC54 expanded: each gate a link in WARP 2's cause and effect chain (his) ──
# James, 2026-12-09: "remember the intelligent gates, mental models, gates as working memory," · "like each gate can do way more than it can
# now. a chain in the cause and effect chain using warp 2" · "like basically, can't isn't an answer. it fixes and solves the issue, branches." ·
# "like using the autocomplete also. like no reason it can't figure it out."
# PC54 gains, on WARP 2's ground (emerge/emerge/field/causal.eg, narrow.eg, wave.eg; nothing new where those already answer):
#   - every gate is a node in the run's field; a gate's input from the gate before is a cause, typed when it is made (explicit), never a
#     time-order guess (CF1's flaw)
#   - a gate that fails is traced back along chain(): the branch fixes the first cause that did not hold, not the symptom (his "fixes and
#     solves the issue, branches"); a cycle or diamond is refused and named, as causal.eg does
#   - the gate is its working memory (EMB8): its tries, what each met, its best, its mental model (the what-if in its own compartment,
#     PC35) are kept in its node and read by its next try, including the core loop's (raid/pipeline/code-piece.eg: autocomplete first)
#   - its ways ranked by narrow.eg (U×I×F×S): one, few, or a named gap; a gap is a question to him, never "can't"
#   - each gate measured against its own baseline (sigma, wave.eg): a deviation is an anomaly filed, and gates that hold compound
# The coder's reading, his to correct: what PC54 already said (commands, the agent tools, context across tries, its own method) stands; this
# adds where the gate sits (the causal chain) and how it fails (traced, branched, fixed at the cause).
#   - CRF-CIE-EG (his, 2026-12-09: "like hook in crf-cie-eg"): each gate's node and memory (its tries, what each met, its best, its causes)
#     kept in Emerge's own encoding (emerge/emerge/lang/cie/form_crf.eg), the way the autocomplete already keeps what it knows
#     (emerge/data/autocomplete/known.crf, lang/core/autocomplete.eg save/load); UTF-8 only at the edge (crf-cie-eg.spec ADDENDUM 2026-12-09)

# ── ADDENDUM 2026-12-09 (0.60.839) — PC54: the gate's working memory, built: <name>.ledger.eg ──
# James, 2026-12-09: "The autocomplete isn't in the build yet. Before it goes in, it has to read and write each gate's memory first." (quoting
# the coder) · "just ledger.eg" · "no reason to name things so messy." · "use the uuid if you have to. or the cores name, as the name. like
# coresname.ledge.eg" · "so crf-cie-eg should be capturing all of it."
# Built: lang/core/coding.eg tries() takes o.ledger, the gate's own <name>.ledger.eg (an .eg ledger, lang/cie/ledger_eg.eg, hash-chained). Read
# first: what passed for the same ask is checked again (parser, his examples) and answered with no try and no model; the last failed try and
# why are told to the first try. Every try is written (kind try or passed: ask, text, check, words by the autocomplete and by the model, ms).
# raid/pipeline/code-piece.eg names it for the function (raid/data/gates/slug.ledger.eg), its uuid when the name is not a plain word.
# raid/pipeline/build/rung.cjs: a piece's first try on the smallest model is the core loop (EMERGE_RUNG_CORE=0 turns it off); what it writes
# still goes through every check after it. Proven: coding.test 7/7 (two new: remembered with no model; a failed try kept on the chain),
# code-piece 5/5. Not yet proven: the core loop writing a real piece; see the release's changelog for the slug runs.

# ## ADDENDUM 2026-12-16 — the canvas in three layers; a run for .tasks; intents per step with a model and a method; ideas into tasks
# His words, 2026-12-16 (verbatim): "can we have this in the canvas using the automation engine. the canvas being the top layer, the pipeline
# being the bottom layer. the automation engine is the center layer. the ability to add a run for .tasks, with a add method for .frameworks,
# .macros, .pipelines, then a section for lenses. intent per task. intent for(each with a model to select, and method, including let raid or
# the model choose.): analyzing, hostile attacking, mapping/speccing, compiling, gap finding. like each step they should executable, are one
# step each" · and: "it would be nice if copilot could import my ideas after being analyzed, one by one, using the database tables, that feed
# into each other, one .task each, then fed into the spec compiler. just the quickest path to it coding. nothing more right now."
# The coder's reading, his to correct:
#   layers: canvas (top: what he sees and edits) · automation engine (centre: runs) · pipeline (bottom: the .pipeline/.task files on disk)
#   a run: added to any .task; a method added from a .framework, a .macro or a .pipeline; a lenses section on each step
#   intent per task, one executable step each: analyzing · hostile attacking · mapping/speccing · compiling · gap finding; each step names a
#     model (or "let RAID choose" / "let the model choose") and a method
#   ideas in: Copilot takes Idearium's ideas one by one, analysed, each written as one .task through the database's tables (each table feeding
#     the next), then given to the spec compiler (emerge/kinds/spec/compile.eg) — the quickest path to coding comes first
# Done the same night: the keystone is on his PC (raid/pipeline/idearium/lib/emerge-rung.cjs 1.6.0: the 3b writes JavaScript, from_js turns
#   it into Emerge; checked: a JS reply comes back as Emerge). Nothing of the three layers is built yet; this records the design in his order.

# ## ADDENDUM 2026-12-16 (b) — the spec first, the file tree from it; Idearium already has it; the intent map; held for his keep/remove rebuild
# His words, 2026-12-16, in order (verbatim), after the handoff (D:\Emergence\HANDOFF-2026-12-16.md) moved the work to Claude Code:
#   "ask questions in relation to what the spec needs." · "use my framework for it." · "yes. but it needs tspec from today says. then
#   everything builds from that. so the file tree. fucking idearium has this already" · "i needs this doing something of use today. also
#   idearium has a hell of a lot more than that, look at its atlas, tabs, all of it. this needs to be useful. idearium does way too much. hook
#   them together. like the chunking idearium does, all the graphs, all of it. it is a coding envirement, its huge and was the best part of
#   nexus at one poiint." · "what about intent map, which has a drop down on the left insside of the input for copilot for its intention, which
#   maps to a model and a command ,tool or .framework" · "idearium has all of this also. idearium. i will make a rebuild in my head of what  to
#   keep and what needs to be removed. im sick of this. it should be offline." · "add the addendum first"
# His order, as said: the spec first; everything builds from it; the spec gives the file tree; Idearium already does this, so it is hooked in,
#   never rebuilt beside (his 2026-11-29 law: "Never build what exists").
# What exists, read from the code this session (evidence, not memory):
#   - Spec → file tree, first (his §FILE-TREE-FIRST, 2026-09-21: "the file tree needs to be generated first with the list of files, the kernel,
#     engine and runtime"): lib/file-tree-plan.js plans every real file in a layer (kernel → engine → runtime → test) with its purpose, from a COS
#     template plus the agent; raid/pipeline/idearium/spec-engine/index.js createFileTreeSpec (line 698) makes one chunk per real file, each
#     waiting only on the files it needs, built bottom-up; a template's files and placeholders cost no model call.
#   - Idearium as a coding environment (docs/atlases/idearium-atlas.md): repo tabs Home, Idea, Files, Code (chunk cards, search by meaning or
#     text), Architect, Spec, Phases, Intelligence (L0–L8 verification, graph), Agent, Debug, Versionium, Sync & CI, Settings; import runs
#     MAPPING → CHUNKING → VERIFYING → INDEXING → GRAPHING; one chunk's build reuses before it spends (component store, prior sections, hat,
#     memory, WARP cache, then a model).
#   - Intent, in at least five places today: raid/pipeline/intents.eg (words → an Emerge kind and its fields, read by kind-build.eg);
#     raid/copilot/chat/build.intent (the words that start a build, read by chat/server.js); the front door's intents in chat/server.js
#     (recall, explain, ask, act); Idearium's ui/js/repo-intent.js (+ .eg) and ui/js/upload-intent.js; phases IR0_intent_routing_for_reasoning
#     and AC1_intents_and_what_they_touched (both OPEN). And the "who answers" picker (model or agent) already sits under Copilot's input.
# Why decompose over-asks (read from raid/pipeline/decompose.eg, not yet measured): every node is framed by three questions, then broken down,
#   and each pieces/percent/prerequisites answer is checked for evidence, counter evidence and two attacks, over up to 24 nodes (decompose_max):
#   about ten calls or more per node. Reading, his to correct: with the spec's file tree as the breakdown, the 3b is given one planned file at a
#   time and his questions run only where the tree leaves a gap.
# The intent map (his idea, this day): a drop-down on the left inside Copilot's input; the intention picked maps to a model and to a command, a
#   tool or a .framework. NOT built: the coder began to design it beside the intent pieces above and stopped on his "idearium has all of this
#   also". It is placed on his keep/remove rebuild, not before it.
# Held (his): he is working out what of Idearium to keep and what to remove. Nothing is built, moved or removed until he gives that list.
# Open, his to answer (asked, not guessed): "it should be offline" — read as (a) the models and pipeline run with no internet, local only, or
#   (b) Idearium taken offline while he decides what stays. And "the spec from today": this file's ADDENDUM 2026-12-16 above, or the genesis
#   template's per-component block (emerge/kinds/spec/genesis.template.eg: interface, identity, file_tree, primitives, axioms).
# Framework thread (docs/FRAMEWORK-THREADS.md, conceptual, not run): his toolkit's sections 2–10 used to frame the spec questions. Prediction,
#   registered before any result: decompose runs about 10 calls per node today; with the file tree as the breakdown, 3 or fewer per node.
# Nothing changed in code this session; this addendum is the only write.

# ## ADDENDUM 2026-12-16 (c) — the new canvas: three layers, each the bundle of the one under it; a canvas a 3B can use (PL1 to PL8)
# His words, 2026-12-16, in order (verbatim): "no js. then move the canvas from cos to the pipeline, automation workflow, and build the new canvvas for
#   the workflow and auotamation engine. find the canvas space. use the new core spec. break it up as much as possible, and use egx for all ui scenes
#   and faces, etc. the sdk using my framework to reduce down to first principles. then copy all you can from idearium to the pipeline as modile" ·
#   "no js at all." · "one core." · "one file, a bundle of layer before it. each layer building on the last. pipeline should the bottom, automation the
#   center and the canvas the top layer we could build a new canvas that the 3bs can understand, would that help? like what could w e do to bridge?"
# This is his go-ahead for what ADDENDUM (b) held ("copy all you can from idearium"): copied, nothing of Idearium removed.
# Core: D:/Emergence/Projects/1-Active/Emerge/emerge/spec/core.spec.eg. Every folder here is that one shape; no JS, no port, no server.
#   PL1 the layers .... raid/pipeline/canvas/ (top) holds automation/ (centre), which holds pipeline/ (bottom). Each has one file, the bundle of what is in it.
#   PL2 reduced ....... (first principles) a pipeline is steps. A step says what it does, what it needs and what it gives. Nothing else is a thing: a wire
#                  is a name one step gives and another needs; the order is what is ready; a gap is a name needed that nothing gives.
#   PL3 pipeline ...... component Flow: want, have, put, change, move, take_out, read (a .pipeline in JSON, a folder of .task, or its own .flow.eg), keep (written
#                  as .flow.eg). Refused: a circle; a step with no name. gaps is its one measure, its band 0.
#   PL4 automation .... component Run: next (one step, never two: his c6e97852), look (has it ended), go (a held step let on), again (a step and all that
#                  came of it, to be done over). How a step is done is its kind, a file each: say, hold, program, ask (a model through the door).
#   PL5 canvas ........ component View: what is picked, where the eye is. The face is an Emergence zip; every picture of it an EGX scene file.
#   PL6 idearium ...... a component in pipeline/, its working Emerge modules under it: ideas, hub, refactor, autocorrect, hints, regress, events. An idea is
#                  brought in as a want, its words kept exact.
#   PL7 a 3B's hand ... raid/pipeline/small.eg, a program outside the core, as a person's hand is. It is given one gap and the names there are, held to a
#                  grammar, asked a few times; the core tries each answer (whatif, emerge.spec BR1 to BR5) and keeps the best, or none.
#   PL8 the old one ... cos/ui/automation stays and works until this does all it does; then it is archived, by his word.
# Proof before it is called built: the core's own tests; a run of real steps; a real .pipeline read; a real 3B closing real gaps, counted.
# BUILT 2026-12-16, PL1 to PL7 (PL8 waits for his word). Measured the same day:
#   PL3 read: 2 of the 5 real .pipeline files (written as JSON; the 3 in YAML are refused by name: nothing native reads YAML yet) and the 26 .task of the Studio.
#   PL4 done: programs, a model through the door, steps held for a person. Emergence listen/song.flow.eg: 7 steps, 6 notes to 28.7 s of sound, kept as Ripple.
#   PL6 copied and working: ideas, origins, refactor (plan, apply, undo, unused, shape), autocorrect, hints, the regression gate. Not copied: hub/import and hub/cli
#                  (they speak to the old server), spec/idearium-on-egx (its parts are stubs over the old one), and the 172 files turned by machine from JS, which
#                  do not compile. Idearium itself is untouched and goes on.
#   PL7 llama3.2 3B, 23 real gaps of the Studio's plan: writing the step freely, 10 read and 6 closed the gap; through the canvas, 23 read and 23 closed it. The names
#                  it chose were the real step's own 3 of 6 times freely and 4 of 20 held: the canvas makes what it writes right in form, not in judgement.
#   open ......... a step that needs judgement still needs a check of its own (a gate on what came); triggers, retries and time limits of the old engine are not here
#                  yet; a core that is asked hundreds of times grows (919 MB after the trial): what an ask made is not let go (Emerge, the running core).
# ## ADDENDUM 2026-12-16 (d) — the judge that is already here, put on the small hand (PL9)
# His words: "We have judgment checks. I mean this is the second thing we made with emerge". PL7's open point (the names a 3B picks) asked for a new check; none
#   is built. PL9 uses decompose.eg attack (his hostile questions, HOLDS or FAILS, a FAILS only on what is shown) in the wording calibrate.eg found each model
#   judges best by. One model writes, the one calibrated higher judges. Measured first, on PL7's own 23 gaps, every name that could have been chosen: how often
#   a name the real step needs holds, and one it does not. Only if it tells them apart is it put between the 3B and the core.
#   PL9 MEASURED 2026-12-16: the judge does not tell them apart, so it is NOT put between the 3B and the core for this. qwen2.5-coder 3B (16 of the 23 gaps, the
#     run's time limit): held 2 of 16 names really needed, kept 0 of the 2 right picks. llama3.2 3B (14 gaps): held 3 of 13, kept 1 of 2 right and 6 of 10 wrong.
#     The question was unfair to a model: what it was shown does not say what a step needs. Each judged name was put as "X must be there before Y can be started".
#     Changed so it runs natively at all: decompose.eg takes overlap from overlap.eg; work.eg say_held writes its ask as plain bytes.
#   PL10 (his words: "Lifeline. And clearglass. That's wha the spec compiler is for"): what a step needs is looked up in the spec, never asked of a 3B. Emerge's spec
#     compiler (Emerge kinds/spec/compile.eg) compiled natively, no model: studio.spec.eg compiled, order and prerequisites given, 2.5 s. Of PL7's 23 gaps, 12 are
#     in the spec and all 12 are answered; 11 the same as the plan, 1 (ideas or inputs) without the plan's extra need of core. The other 11 (canvas, census,
#     components, core, eravos-field, night-fast, registry, settings, spec-browser, spec-projects, workflow) are tasks no part of studio.spec.eg states.
#     The plan's studio.* tasks share the spec's names, so agreement there shows the answer is stated, not that it was worked out afresh.
#     OPEN: those 11 as parts in the spec; the canvas reading the compiler's order; a hole that fails its check going to Lifeline, then Clear Glass, natively
#     (raid/copilot/lifeline.js and clear-glass/lite are JavaScript today; Guardian's port 7820 was not answering).
# ## ADDENDUM 2026-12-16 (e) — each site its own review, auto or off, kept by the model server, obeyed by the workflow (PL11)
# His words: "Clear glass light in copilot chat. Could use deepseek. Gemini. ChatGPT. In clearglass. Guardian. Cc. Accept using per site settings." · "yes look at
#   how idearium code tab works." · "yes like i want it integrated with the pipeline and workflow. right/"
# Taken from Idearium's code tab (agent-options.js injectMode: review, auto, off), per site instead of per repo. Every ask of a web login passes the model server, so it
#   is held there once, for the chat, the pipeline and the workflow alike; nothing of it in Clear Glass Lite.
#   sites   inference settings web.sites = { <provider>: "review" | "auto" | "off" }; a site not named, or named wrongly, is off. inference/sites.eg, pure.
#   off     the ask is refused before anything is typed on the site, with the way to switch it on.    review   asked; its answer says accept: review.    auto   says auto.
#   ask     a workflow's ask step whose answer says review is held with the answer in it until a person, or what drives the canvas, says go; go with no words keeps it.
#   set     only by the CLI there already is (inference/cli/cli.eg save { change: { web: { sites: { <provider>: "review" } } } }), never over the port: a web page open on this PC can post to a local port. Read over it: GET /api/web/sites.
# Every site starts off: switched on by him after reading that site's terms (cleardriver.eg's own rule). No JavaScript. Tested with a stand-in for Lite, no account used.
#   PL11 BUILT 2026-12-16: inference/sites.eg (pure, 5 tests), settings.eg refuses a wrong word, web-call.eg provider_of, door.eg holds each web ask to its site and
#     puts accept on every answer; canvas run/doing/ask.eg holds a review answer, run.eg go with no words keeps it. Checked through a stand-in for Lite on another
#     port, the model server and canvas.exe both real: nothing set, off and not signed in refused and nothing sent; review held, the next step not begun until go;
#     auto used at once. No real account, no real site. OPEN: the running model server is the build before this (it takes a restart); DeepSeek is in no list of
#     Lite's (clear-glass/lite/providers.js and infer/page.js, JavaScript); the chat's own switch for it (its settings page is JavaScript); Claude Code as a step.
# ## ADDENDUM 2026-12-16 (f) — every per-site setting in one place (PL12)
# His words: "create settings for it. the  per site settings. all of the element engine settings, macros, automation, autofill, bookmarks and cookies, the settings."
#   Nothing is kept twice: Clear Glass holds a site's settings (src/site-settings, its key table says what each is), the model server holds a site's answers (PL11).
#   sites.exe    clear-glass/sites, Emerge: asked by one file, it answers one: the sites, and for one site its rows. A row is { id, part, name, does, kind, of, says,
#                value, from, may, why } whatever it is of, so what draws it knows nothing of Clear Glass. Read over 127.0.0.1 (Clear Glass 7702, model server 3749).
#   parts        Answers (review, auto, off) · Elements (picked fields, targets, keys, gates) · Autofill · Macros (each one: runs when a page opens) · Automation ·
#                Bookmarks · Accounts and cookies · Agents · Page (permissions, zoom, blocking, downloads, route); a feature not yet known gets a part of its own name.
#   his alone    driver.allowed, mesh.enabled, guardian.listen, guardian.capture, network.via: shown, not changed here; Clear Glass says only its own window may.
#   never        a cookie's value or a password. Cookies have no route outside Clear Glass's window: which accounts sign in is shown, and that gap is said on the screen.
#   checked here permission, zoom and blocking are checked before they are sent: the route they go by checks nothing.
# ## ADDENDUM 2026-12-16 (g) — each site's word is RAID's decision, changed in Idearium or Clear Glass (PL13)
# His words, 2026-12-16 (to "Whether a site may answer on review or auto is a decision, and decisions are RAID's"): "raid but i can change it at anytime in either
#   idearium or clearglass." · "opposite of that, inference maybe a module or raid? then it 't need to ba online. just like idearium doesn't." · "im saying no longer
#   servers that need to run all the time until we make the core for each new system."
# This reverses PL11's keeper (the model server's settings, web.sites) and keeps PL11's rule (a site not named, or named wrongly, is off; every site starts off).
#   keeper   RAID: raid/data/sites.txt, one line a site: <provider> <word>. Plain words, no JSON (his, 2026-12-10: "no json! least amount of tokens."). Not committed (data).
#   reader   raid/sites/sites.eg, pure but for read/keep: the same mode, verdict, any_on, shown, problems as PL11's, over RAID's lines.
#   changer  raid/sites/site.eg (moved from inference/site.eg): site.exe <provider> <word> keeps one word; site.exe says them all. A file's change, never a port's.
#   obeyer   the model server (inference/_archive/door.eg) asks RAID's reader just before a web ask is sent: inference is to be a module of RAID (architecture-spec ADDENDUM
#            2026-12-16), so it reads RAID's file as RAID's own. inference/settings/settings.eg no longer holds or checks web.sites.
#   screens  Idearium (its code tab already has review/auto/off per repo: ui/js/agent-options.js) and Clear Glass (src/site-settings) both change the same
#            file. Both screens are JavaScript today: OPEN, his call, against "no js at all" (2026-12-16) — each a row that runs site.exe, or each screen's Emerge port.
#   PL13 BUILT 2026-12-16 (reader, changer, obeyer, tests). OPEN: the two screens.
# ## ADDENDUM 2026-12-16 (h) — a task run is a .task file in RAID's tasks core: cancelled, tried again, talked about (PL14)
# His words, 2026-12-16: "also needs to be actual .task files that i can cancel, retry, talk to the model about." · "look at the new core. how powerful it is."
#   · (asked: build the rest on the new core, or carry on in today's JavaScript Idearium) "Build on the core". · earlier the same day: ".tasks should from raid"
#   (Studio S-053) · "use .tasks. like raid down or copilot. then havea a tasks side panel." · "no js".
# Why: Idearium's Tasks panel shows runs that are entries in a JavaScript log (GET /api/repos/:id/tasks, fromLog), not files: nothing to cancel or try again by
#   hand, nothing to talk about. The .task files RAID has (raid/pipeline/tasks/<framework>/*.task) are definitions — a step, what it takes and gives — not runs.
#   tasks    raid/tasks/: a core in Emerge's default shape (Emerge core.spec.eg, made by core.exe new), kind module: run alone it is the tasks system, and it nests
#            in RAID as its module once RAID itself is a core of that shape (raid/raid.eg is today the older core file, a field with a drawbridge; the same name
#            in the new shape is the collision that waits for that). No port: asked as tasks.exe Run.<hook> <ask file>; asked while it runs, the running one answers.
#   a run    raid/tasks/runs/<id>.task: a field file of kind task, one line a field: does, status (waiting, running, done, failed, cancelled), tries, retry_of,
#            provider, cause, and said_<n> for each thing said about it. The file is the run; the core's tables hold its events, each naming its cause.
#   hooks    Run.start (a run, waiting) · Run.cancel (waiting or running → cancelled; an ended run is refused and nothing is written) · Run.retry (an ended run →
#            a new run, retry_of the old, tries one more; a run not ended is refused) · Run.talk (what is said kept in the run's file, in order).
#   OPEN     the model's answer to what is said: the model is asked through inference, which is to be RAID's module (architecture-spec ADDENDUM 2026-12-16)
#            and is today a server; until then what is said is kept and the answer is a named gap. The 60 runs in the old log, taken into files. The Tasks
#            side panel drawn from runs/ (EGX, no JavaScript). The coder's names (Run, task, runs/) are his to rename.
#   Test     raid/tasks/test/tasks.test.eg, native, on a folder of its own.
#   PL14 BUILT 2026-12-16: raid/tasks/ made by core.exe new (Emerge's default core), its component run/run.eg (Run: start, cancel, retry, talk) a bundle of one
#            primitive, run/task/ (home, path, read, write, start, cancel, retry, talk: a function a file). core.exe build → raid/tasks/tasks.exe. A refusal is
#            the core's own: its why names the law that did not hold (an_ended_run_is_not_cancelled, only_an_ended_run_is_tried_again, a_run_is_there,
#            something_is_said). Test: 12 of 12 natively (build/t-raid-tasks.exe). Not committed: runs/, tasks.database/, .pulse/ (data).
# ── ADDENDUM 2026-12-16 (i) — tasks made into pipelines on the canvas; tool calls that failed (his) ──
#   His words: "its missing its agent tools. need to be able to cikc on tasks and expand. see details. retry if it failed." · "this should use the
#   automation and worflow pipeline and canvas. like created from the tasks."
#   Found (measured): the chat "fhjtf" of 14:22:45 made 4 tool calls; 3 failed (code_search, code_map, code_search). COS's ledger: at 14:22:58 COS
#   restarted Copilot (rule:code-moved, "restarting as asked"), and it gave no beat for 30 s, so the agent's tools went away mid-chat. Called by
#   hand at 14:35, the same tools answer (code/search 0.14 s, code/overview 0.1 s, the tool list 134). repo-activity.js end() keeps only each
#   call's name and ok; the error is dropped, so the panel cannot say why.
#   PL15 a task is a pipeline: each request given to Copilot or an agent becomes a .pipeline file (one step per tool call, its args, its result or
#        error), drawn on the pipeline canvas; clicking a task opens it there. Retry runs the failed steps again from that file, the rest kept.
#        Builds on PL14 (raid/tasks, Run.start/retry) and PC2/PC3 (the canvas). Files: raid/tasks/, lib/repo-activity.js (end() keeps the error).
#   PL16 a restart for moved code waits for the system's running tasks to end (COS; cos/manager/supervisor.js is another session's, held).
# ── ADDENDUM 2026-12-16 (j) — PC25: the agents and their tools in the model server (his) ──
#   His words (2026-12-16, after the chat "fhjtf" lost 3 of 4 tool calls when COS restarted Copilot mid-chat, ADDENDUM (i)): "agent tools should
#   go through the model server. copilot is meant ot be in inference. all of the agents are."
#   Maps to PC25 (the bridge moves into the model server): its tool loop never reached inference's door. door.eg answers POST /api/jobs/tools with
#   501 "not in inference's door yet: the bridge's tool loop (inference/ollama/lib/ollama-client.js dispatchWithTools) has not moved into Emerge".
#   So the agent's tools ride on Copilot's process (raid/copilot), and go when it restarts.
#   Newer than, and measured against (§8.8): 2026-12-05 "migrate everything to inference as capabilies and make the copilot hat for raid";
#   2026-12-06 (expanded_2026_12_06_copilot_a_module_of_raid) "move it to an module to raid"; 2026-12-11 "copilot is in raid". Kept (§0.3).
#   PC25 e (to build) the tool loop in the door, in Emerge: /api/jobs/tools runs the model and each tool call in inference's own process; a tool
#        call that fails is retried there and kept in the job's .eg box with its error (feeds PL15's task pipeline).
#   PC25 f (his reading to give) where the agents live: whole into inference (their folders moved by the refactor tool, RAID keeps the hats that
#        route to them), or their running in inference and Copilot's chat and hat staying RAID's module as of 2026-12-06.
#   PC25 f answered (his, 2026-12-16): "All into inference" (reading A): every agent, Copilot included, moves into inference by the refactor
#        tool (one plan per agent, undone whole if a test fails); RAID keeps the hats that route to them. Supersedes 2026-12-06's "move it to an
#        module to raid" and 2026-12-11's "copilot is in raid" (§8.8; kept, §0.3).
#   PC25 f DONE (2026-12-16): raid/copilot moved to inference/copilot by the refactor tool (COPILOT2: 176 files edited, 1 folder moved, 0 encodings
#        flipped, 83 lines left for a person: history kept as written; the tests' data paths, Copilot's wall and RAID's two declarations edited by
#        hand). inference.eg MEMBERS = ["inference/copilot/compartment.json"]; raid.cos and raid/compartment.eg declare no process. inference.cos
#        written by inference/_archive/declare-now.eg (the declare hook is asked by send, not native yet). Tests: working 12/0, chat 9/0, RAID home 3/0;
#        cos/declaration tests stop at versionium/compartment.json, deleted in 0.60.842 (before this). Copilot answers on 3750 from inference.
#        Broke and put back: the native write_file wrote inference.cos in CRF-CIE-EG; COS's rescan could not read it and dropped inference's door
#        and models for about a minute; rewritten as plain bytes, rescanned, all back. Its cause: COS reads plain JSON; write_file in a declaration
#        writer must be write_bytes (the same as the refactor tool's keep_kind, this morning). Open: declare-now.eg to use write_bytes.
#        Found: the 14:19 path edits in Copilot's files were the coder's (the RAID spec moves); COS restarted Copilot for them mid-chat (ADDENDUM (i)).
# ── ADDENDUM 2026-12-16 (k) — no door; intents in an index; the toolbox; the personality; repo settings in the repo (his) ──
#   His words: "no door. hook directorly to the service. i want to be able to add an intent to the index , with a method, and lens, with a hat.
#   toolbox builder. fully detailed personality." · "repo specific settings need to be in the repo."
#   Maps to: PG6 (the hat index, inference/data/hats) and PG7 (the personality editor: every behaviour of a hat) in
#   docs/2026-11-25-cos-pages-the-models-phasemap.spec, both pending; inference/settings/settings.eg intents (coding, spec, reason, debug: first, wall,
#   then); his lenses (raid/pipeline/lenses/*.lens); Copilot's tool compartments (inference/copilot/compartments/tools/<tool>/).
#   PC25 g the intent index: one entry per intent, each with its method, its lens and its hat; added from the screen. PC25 h the toolbox builder:
#        a hat's tools chosen and made there. PC25 i the personality in full (PG7). PC25 j the agents hook into the model server's core directly,
#        no HTTP door between them (which "service" is his to say: inference's core, or COS's service).
#   PC25 k repo settings in the repo: today a repo's agent settings are rows of Idearium's table repo_agent_settings (lib/repo-inject.js:66),
#        not in the repo; they move into a file in the repo itself.
#   PC25 j answered (his, 2026-12-16): "Model server's core" (reading A): the agents call inference's core (inference/drawbridge/drawbridge.eg, its hooks)
#        directly, with no HTTP door between them; COS's service is not the reading.
#   PC25 j measured and ordered (2026-12-16): inference's core (inference.eg) has hooks for settings, save, declare, models, launch, chats and
#        the web logins, but none to ask a model: asking, the engines, the 60 s stall reload and the reroute live only in door.eg's HTTP loop.
#        Every job is already a .eg box on disk (inference/jobs/jobs.eg, inference/data/jobs/, 50 now), read back only at the door's start.
#        Callers of :3749 today: 37 files (Copilot's server.js, lifeline.js and analysis.js; lib 6; cos/ui/pipeline-editor 5; raid 9; guardian 4...).
#        The order: (1) the core gets hooks ask (writes a waiting job box, answers its id), job (its state and answer) and cancel; inference made
#        a core by core.exe (new, bundle, build), as raid/tasks was, since send is not native yet; (2) the running inference process (door.eg's
#        loop, its HTTP part kept only while callers remain) takes new waiting boxes from disk each turn, so a job asked through the core runs on
#        the same engines, stall reload and reroute; (3) Copilot's three callers ask the core (inference.exe Inference.ask <askfile>) instead of
#        :3749; (4) the tool loop in the core (PC25 e), each tool call kept on the job with its error (PL15's details and retry); (5) the other 34
#        callers moved one system at a time; (6) the door's HTTP removed when none remain.
#   Correction to ADDENDUM (i), 2026-12-16: the chat's own tool-call records (raid/pipeline/idearium/data/nodes/tool_call/tc~83eac0a0-…~0..3)
#        say ok: true with result: null for all four, while the task marks three ✗; neither keeps an error. The Copilot restart (14:22:58) falls
#        inside the chat but is not proven its cause. Older records in the same store fail with "idearium did not answer in time". So PL15's
#        first step (keep each call's result and error) is also what tells the cause next time.
# ── ADDENDUM 2026-12-16 (l) — our own engine and a base model trained (his; unpins PINNED 2026-11-13) ──
#   His words: "how long do you think. until we successfully build your replacement for my needs" · "can we make our own llmama.exe. and use a
#   base model to train" · "spec compiler. idearium. pipeline and workflow. intelligrence gates. raid aind integrating with the intelligence system"
#   Measured, this PC: GTX 1650 (4 GB), 16 GB memory (4.9 GB free at the time), Ryzen 7 3700X (8 cores). The pinned reading (2026-11-13) stands:
#   a small pretrained model adapted (LoRA) up to about 3B on the 1650, slowly; from nothing is out of reach here.
#   ENG1 our engine (llama.exe, his name to give): a model file read and run in Emerge, a tiny model first, its answers equal to llama-server's
#        token for token; speed needs the compiler's unboxed numbers and the GPU door (Ripple AN13 asks for the same door).
#   ENG2 the training set: the verified attempts (OL10), each refused try with its refusal, its fix and the right body (pieces-not-order map).
#   ENG3 the adapter: a base model adapted on ENG2 on the 1650, measured against the unadapted one on held-out tasks (a prediction kept first,
#        docs/FRAMEWORK-THREADS.md).
#   His list of what it must do, the five domains: the spec compiler, Idearium, the pipeline and workflow, the intelligence gates, RAID with the
#   intelligence system. Read by the coder as the tasks the trained model is measured on (his to confirm).
#   ENG2 measured (2026-12-16): OL10 (inference/ollama/phases/2026-11-18-ollama-local-agent/OL10_training_ledger.phase) is OPEN; its files
#        (ollama/training/ledger.eg, export.eg) were never written, so no training ledger exists. ENG2 starts by building OL10: every attempt
#        kept as it happens (try, refusal, fix, right body), from now on. Earlier tries exist only as scattered records (281 counted 2026-10-17).
# ── ADDENDUM 2026-12-16 (m) — the compiler that debugs and corrects itself, in RAID, trained in Emerge; after the OS (his) ──
#   His words: "wait the compiler debugs. autocorrect. using my framework. the lenses. build it into raid. and train it in emerge." · "should
#   wait for the os. then it could be the copilot for the entire system;."
#   ENG4 the compiler debugs and autocorrects through his framework and lenses (raid/pipeline/lenses, lens.eg; the autocorrect of the
#        pieces-not-order map, EMB3; components/nexus-idearium.idearium.lib.autocorrect/1.0.0/autocorrect.eg), built into RAID; what it learns
#        trained in Emerge (ENG2's ledger, OL10), not in a borrowed trainer.
#   Order, his: WAITS for the OS (COS, Compartment OS: stable and optimised, his order of 2026-12-04). Then it becomes the copilot for the whole
#   system. ENG1-ENG3 and ENG4 are held behind it; OL10 (keeping every attempt) is the coder's to raise with him as the one piece that loses
#   data while it waits.
#   His words, after (m): "look at emerges compiler. also the framework and lenses would be the model. youve used many times,"
#   Read in Emerge's compiler (2026-12-16): lang/core/coding.eg already is the loop he describes, with no model required: (1) the autocomplete
#   writes a word it is sure of; (2) "the model" is a function handed in, held(words, grammar, heat), held to a grammar of what has followed what
#   in checked Emerge; (3) the autocorrect (lang/core/autocorrect.eg, keywords from front.eg), Emerge's own parser, his expectations run natively;
#   (4) it learns: a try that passed is read in, a failed one counted against its links, saved in CRF-CIE-EG; (5) each gate's own ledger
#   (<name>.ledger.eg). lang/learn/learn.eg breaks lessons down with no model. intelligence/equations.eg holds his leverage equation;
#   raid/pipeline/build/question-gate.eg asks his questions. His framework has been run 30 times on record (docs/FRAMEWORK-THREADS.md T1-T30),
#   and by hand today (cross-domain Ripple, the owner rule D′).
#   ENG5 (replaces ENG1-ENG3 as the first way; they are kept, §0.3): the model held is his framework and lenses, run as Emerge: each step and
#        each lens a set of questions whose answers are held to a grammar and measured (leverage equation), not an LLM's prose. Today lens.eg
#        hands each lens to a local model through the door; that is the gap. The 30 recorded uses (each problem, the steps, the answer, what held
#        under hostile verification) are its first lessons, learnt by coding.eg's step 4. Waits for the OS like ENG4 (his).
#   Corrected (his, 2026-12-16): "imsaying we train it using my framework, have it use the lnses for gaps. have it completely tranined for me
#   and nexus". ENG5 does NOT replace ENG1-ENG3: the model is trained (a base model, ENG3), his framework is how it is trained (its curriculum:
#   each problem taken through his steps to an answer that held under hostile verification), the lenses are what it uses on its own gaps (a gap
#   found, read through each lens, the reading trained on), and it is trained completely for him and Nexus. Trained in Emerge (his, (m)): ENG1's
#   engine plus the training math in Emerge. Size, measured: on the 1650 (4 GB) a model to about 3B adapted, slowly; a small one from nothing.
#   Still waits for the OS (his, (m)).
#   His, 2026-12-16: "you mean like the confidence score and adversarial system. like look at copilot. trained in epistemic humilityt"
#   ENG6 what training rewards: the confidence score against the adversarial system. A claim's stated confidence is compared with whether it held
#        under attack (his Section 10, Copilot's adversarial faculty, PC25 d): confident and wrong costs most, unsourced said as sure costs, "not
#        known" said where it was not known is rewarded. That is the loss for epistemic humility; the leverage equation weighs the lessons.
#        Read today: inference/copilot/adversarial.js attacks intuition and analysis (a contradiction is a gap); chat/server.js attacks each claim
#        and keeps each step's evidence; confidence is mostly a fixed number (adversarial.js:114 sets 0.7), not measured: the gap to close first.
#   ENG6 corrected (his, 2026-12-16: "im saying copilot has that"): it does. The coder read one file (adversarial.js:114, a fixed 0.7) and
#        called confidence unmeasured; wrong. inference/copilot/working/plan.eg close_judged: each step's evidence (tool results) and counter
#        (failed calls), attacked with his framework's attack questions (D.attack), confidence = D.confidence(evidence, counter, holds, fails,
#        attacks), capped by the judge's measured accuracy across its runs (C.cap, 0.60.808); a FAILS leaves the step unverified at 0.1, never done.
#        So the training signal exists and is measured: confidence against what held under attack, with the judge calibrated. ENG6 is to train on
#        these records, not to build them.
#   His, 2026-12-16: "coding slms need to find problems and fix problems. my framework does both"
#   ENG7 the two halves of each lesson, both his framework's: FIND (Section 3 finding the gaps, Section 17 failure mode detection, the lenses on
#        each gap) and FIX (Section 6 rebuild, Section 10 hostile verification on the fix). A coding lesson = the broken code, the problem found
#        and named through the framework, the fix, and the attack the fix survived. The records already shaped this way: each refused try with its
#        refusal and its fix (pieces-not-order map, 281 counted 2026-10-17; OL10 to keep them from now on), and Copilot's plan steps with their
#        evidence, attacks and confidence (plan.eg). The small model is measured on both halves apart: problems found, and fixes that held.
# ── ADDENDUM 2026-12-16 (n) — a lab for experiments and play (his) ──
#   His words: "i want like a lab for running expiraments. play. i guess that would be the model server ui. all of the agent features.
#   compartments for mental simulations. using the pipelin efor is reasoning, and logi,c thinking."
#   His framework, Section 8 (Creative Sandbox Principle): "Any ideas can be expanded using what ifs." · Section 4 (compartmentalization for
#   counterfactuals and mental simulations).
#   What exists: COS's Lab page (cos/ui/lab, EMB4, 0.60.644; read-only: RAID's requests, each build, its pieces and graded issues);
#   COS › Settings › Model server (cos/ui/models, PC18: the model server's settings and save through its drawbridge hooks); raid/experiments/
#   (band-edge.eg, relationship.eg, p1-forced-words.eg: experiments run on real records, by hand); COS compartments (a request's own folder,
#   Copilot's per-request and per-chat compartments, inference/copilot/working); the pipeline's decompose and attack (raid/pipeline/decompose.eg).
#   LAB1 an experiment is a compartment: a what-if or an if-then, its inputs copied in, the original untouched (the core's branch, Emerge K9).
#   LAB2 its reasoning runs as a pipeline: decompose, his questions, the attack, the confidence, each step a node on the canvas.
#   LAB3 every agent feature at hand there: the models, the hats (PG6), the personality (PG7), the tools, the intents with method and lens.
#   LAB4 kept or thrown away: a result kept only with its measure against a baseline (his §11.5), the rest discarded with the compartment.
#   Where it lives is his to say (he said "i guess"): COS's Lab grown from read-only, the model server's page, or an Emergence surface.
#   His, 2026-12-16: "yeah we could have ever compiled code output back into the slm. yes branching. what fis. end state problem solving.
#   anything i want"
#   LAB5 every compile's output goes back into the small model: what compiled, what was refused and why, what its tests said: each a lesson
#        (ENG7's find and fix). lang/core/coding.eg step 4 already learns this way for the grammar and links; the model's own training is ENG3.
#   LAB6 branching: a what-if or an if-then opens a branch (Emerge K9), the original untouched, a way back; the branches compared by measure.
#   LAB7 the end state is anything he gives (his 2026-12-09: "ideas. systems. outcomes. problem solving. strategy, planning, risk assessment,
#        possible paths. anything."): the lab works backward from it the same way for code or not code.
#   His, 2026-12-16: "rename that spec to inference. also a hypothosis engine, and reflection engin"
#   LAB8 the hypothesis engine: each experiment states its hypothesis and its prediction before it runs (his FRAMEWORK-THREADS rule: predictions
#        registered before results), and the result is judged against it. Exists only as words: the reflection map's "hypothosis" (his), and
#        intelligence/adversarial.js's reconciled_hypothesis; no engine.
#   LAB9 the reflection engine: after each run, what happened scored against what was expected, kept as a lesson. Exists in JavaScript:
#        lib/reflection.js (Phase 11, fills each decision's satisfaction slot from feedback; UNRESOLVED kept as honest uncertainty). To be in Emerge.
#   "rename that spec to inference": which spec is his to say (asked).
#   His, 2026-12-16: "also the tokenizer. also the adaptive brain mental model spec"
#   ENG8 the tokenizer: ours, in Emerge, for ENG1's engine and ENG3's training. None exists: his words alone (lang/core/coding.eg's header,
#        2026-12-04: "use a predictive algorithm and tokenizer? Wouldn't it only have to use my grammer of words."). Read with that: the words
#        are his grammar's (Emerge's keywords from front.eg, the kind links coding.eg learns), not a borrowed vocabulary (his rule, Emerge is his).
#   "the adaptive brain mental model spec": not found by that name (searched Nexus docs, raid, intelligence, cortex, pillar, Emerge's specs).
#        Near it: Emerge's emerge.adaptive.spec (adaptive .eg files), docs/2026-12-03-the-brain-phase-of-nexus.md (his side map), Ripple's AN
#        section ("a small brain of different memory architecturess"), coding.eg's gate memory ("mental models, gates as working memory"). Asked.
#   ENG9 (his, 2026-12-16: "no i meant just the base model we train. have it trained to utilie it from the start"): the base model is trained
#        from the start to use the graphs, agent memories, mental models, lessons, the pattern engine and memory (each called by its mini id),
#        answering from what they return; inference/spec/adaptive-brain-mental-model.spec AB6.
# ── ADDENDUM 2026-12-16 (o) — OL10 moved ahead of the OS (his: "Move OL10 ahead") ──
#   OL10 (keeping every attempt) no longer waits for the OS; the rest of (m)'s order stands. Its slices a-f, with the flight recorder and the
#   rewind engine (his), are in docs/2026-11-18-ollama-local-agent-phasemap.spec ADDENDUM 2026-12-16.
#   Corrected: (l) said the earlier tries exist "only as scattered records (281 counted 2026-10-17)". Counted 2026-12-16: 30,719 calls on the old
#   bridge's tape (no verdicts), 678 .gap files with attempts, 47 attempts.eg. And inference deletes every finished job past the newest 50.

# ── ADDENDUM 2026-12-16 (p) — Idearium runs through the pipeline and the automation engine; each piece a .task (his) ──
# James Brooks, 2026-12-16, verbatim: "idearium needs to run through the pipelie and automation engine, each piece is a .task for the automation
#   workflow and canvas."
# This is CLAUDE.md order #1 (automation with COS as the engine, then the pipeline canvas) reaching Idearium itself: Idearium's own work (a chat, a
#   phase build, a review, a repair — today lib/repo-activity.js tasks) stops being its own code path and becomes pieces run THROUGH the pipeline and
#   the automation engine, each piece a .task node on the automation workflow and the canvas (persistence is non-negotiable: each .task a node on
#   disk, §7.8). The coder's reading, his to correct: the repo-activity "task" and the automation ".task" become one — what Idearium does is authored
#   and watched on the same canvas as every other automation, not in a panel of its own. Lands on the pipeline-in-COS work (PC8, PC_D13) and the
#   automation engine move (docs/2026-10-25-automation-engine-to-orchestrator-phasemap.spec). MAPPED as direction, not built; the hat store (PG6a) and
#   clear-done (DK4) built today are steps under it, not the whole.

# ── ADDENDUM 2026-12-16 (q) — inference is a core, inference.eg; Copilot moves into it as features, no port (his) ──
# James Brooks, 2026-12-16, verbatim, in order: "all of copilot needs to move to inference. as afeatures" · "inference should now be a core.
#   copilot should migrate into inference without a port." · "not .exe" · "should be inference.eg"
# Supersedes for inference: PC25 j's "(1) inference made a core by core.exe (new, bundle, build)" and "(3) Copilot's three callers ask the core
#   (inference.exe Inference.ask <askfile>)" — no inference.exe; the core is inference.eg. Also departs, for inference, from
#   emerge/spec/core.spec.eg's "<name>.exe the core, running" (his, 2026-12-16): a departure of his, kept (§0.3), named here so it is not lost.
# The coder's reading, his to correct: inference/ takes Emerge's default core shape (Projects/1-Active/Emerge core/, made by core.exe new, used
#   only as the maker): inference.eg is the core (what it is, every number it goes by, the bundle of its components); inference.database.eg and
#   inference.database/; crf-cie-eg/ (it is the core that runs); each Copilot capability one component folder <feature>/<feature>.eg, a bundle
#   of its primitives. No port between Copilot and inference: a feature is a hook of inference.eg, asked by name, never over HTTP (:3750 and the
#   member inference/copilot/compartment.json retire when the last feature lands; :3749 stays only while the 37 outside callers remain, PC25 j 5-6).
# Copilot today (measured 2026-12-16): 46 .js files, 13,809 lines in inference/copilot; 3,404 more outside (clear-glass/src/copilot/*,
#   clear-glass/renderer/copilot-cli.js, lib/hooks/copilot.hooks.js, lib/ui/copilot/*, lib/cli/copilot-window.js) and Nexus/copilot/data.
# The features, from its files (each built in Emerge, its JS archived — not deleted — only when its feature passes its tests):
#   CF0 core      inference/ in the default core shape; inference.eg keeps every hook it has (settings, save, declare, models, launch, chats,
#                 web_*, hats). Proof: the existing inference tests pass; door.exe still builds from inference.eg; COS still sees inference.
#   CF1 ask       hooks ask (a waiting job box, its id), job (state, answer), cancel — PC25 j (1)-(2). First: every feature below asks a model.
#   CF2 tools     tool-runtime, registry-components, capability-extend, compartments/tools, clear-glass tools + verbs — the tool loop in the
#                 core (PC25 e), each call kept on its job with its result and error (PL15).
#   CF3 intents   intents, lib/grammar-router, lib/intent-learning, lib/reword, lib/autonomy-router — the intent index (PC25 g).
#   CF4 judge     adversarial, intuition, analysis, axiom-manager — the confidence and epistemic humility (ENG6); measured against
#                 inference/brain/judge before either is kept.
#   CF5 diagnose  diagnostics, diagnostic-sweep, recursive-diagnose, repair-on-prompt, system-status, optimizer.
#   CF6 memory    lib/self-model, lib/user-model, routes/person-model, lib/activity-recall, lib/workset, lib/copilot-context, lib/nexus-awareness,
#                 lib/expectation-watcher, lib/descriptor-projector, movement-map, routes/opportunity.
#   CF7 build     module-builder, adaptive-fulfillment, assist-loop.
#   CF8 lifeline  lifeline, lib/lifeline-contracts.
#   CF9 chat      server.js, chat/server.js, cli, stream-digest, event-taxonomy, config, lib/inject-config, schemas, lib/capabilities,
#                 lib/nexus-ask, the clear-glass bridge/chat-store/context-need/wake-relay and the UI files. Last: the :3750 process ends here.
#   Hats stay RAID's (PC25 f). Nexus/copilot/data moves to inference/copilot's data by the refactor tool (DL2: each system its own data).
# Order: CF0, CF1, then CF2-CF8 one at a time, CF9 last. Each: spec line → build → its tests → proof appended here.
# His, 2026-12-16, after the above: "copilot should merge or it needs a copilot.eg core" — asked which; answered: "copilot.eg module".
#   So: inference/copilot/ is a module core in inference (core.spec.eg: "<module>/ a core in it, the same shape, with its own database and no
#   encoder"): inference/copilot/copilot.eg, copilot.database.eg + copilot.database/, no crf-cie-eg/ (inference's binds it). CF1-CF9 are
#   copilot's components (inference/copilot/<feature>/<feature>.eg), not inference's; inference.eg bundles the module. Still no port, no exe.
#   The folder moves whole (the core's "moved" expectation).
# His, 2026-12-16: "it should integrate automatically" — read: nothing wired by hand. inference.eg's "in it" is written by the core maker's
#   bundle from the folder (core.exe bundle), as brain.eg's is; a module folder put in inference/ (copilot/, brain/) joins on the next bundle,
#   and a feature folder put in copilot/ joins copilot.eg the same way. Proof: a new folder is bundled with no file edited by hand.
# His, 2026-12-16: "there no more door.exe. i deleted it. it uses the core now or nothing" — door.exe is gone (deleted by him); inference runs as
#   its core, inference.eg, or not at all. Supersedes CF0's "door.exe still builds from inference.eg" and PC25 j (2) and (6): no door loop kept for
#   callers; the 37 :3749 callers are unanswered until each asks the core. build_door/DOOR_* in the old inference.eg retire with it.
# His, 2026-12-16 (asked how inference runs with no door.exe and no inference.exe): "from the service" — read: COS's service runs inference.eg
#   itself; no program of inference's own. (PC25 j had named "COS's service" as the other reading of "hook directly to the service".)
# CF0 measured 2026-12-16, before building (so nothing is wired by hand and nothing is littered):
#   - "from the service" already has its road: COS's manager answers POST /api/systems/<sys>/hook/<name> by running <sys>/cli.eg (cos/manager/
#     server.js:434-441). So inference is asked through COS's service by hook name, no port of its own; inference/cli/cli.eg stays its drawbridge.
#   - Emerge's core maker (lang/cie/core/make.eg) only builds a core into <name>.exe (build, live); his "not .exe" means inference uses only
#     core new (the core file and crf-cie-eg/) and core bundle (the automatic joining), never build or live.
#   - core bundle walks every folder under the core and writes <folder>/<folder>.eg in each folder holding loose .eg files. Run on inference/ as it
#     is, it would write data/jobs/jobs.eg over the 50 job boxes, test/test.eg, chats/chats.eg, training/training.eg, ollama's and copilot's
#     (56 .eg) folders, and change hats/hats.eg. So inference takes the core shape first, then bundle runs:
#       data/ → inference.database/ (bundle and find skip *.database); the 16 loose root files (answer beat cli compartment declare-now door engine
#       inference jobs models route server settings stop web-call web) each into a component folder (the old inference.eg → drawbridge/; door.eg,
#       route.eg, stop.eg retire with door.exe); copilot/ gets copilot.eg (core new, kind module, no encoder) and its data/ → copilot.database/.
#     Each move by the refactor tool, its uses rewritten, undone whole if a test fails.
# ── After (q), this session builds inference's core (his, 2026-12-16: "fix it so it uses the core." · "inference core." · "connected to the
#   compartment which connects to cos ui and the superviser. then the core connects to the service als?" · "okay. it needs to be the main core" ·
#   "compile the js in the compiler"). The Copilot inference migration session moved to the llama replacement (PG14) and stays out of inference/.
#   CF0 the main core: inference made from Emerge's default core (Projects/1-Active/Emerge/core/, core.exe new … core), no .exe (his).
#   CF10 the links, measured: inference/compartment.eg already names core = "inference/drawbridge/drawbridge.eg" (COS's UI and supervisor read it); COS's
#        service asks a hook by name (cos/manager/server.js ~434, POST /api/cos/systems/<sys>/hook/<name>) but runs <sys>/cli.eg through the
#        JavaScript interpreter (emerge/emerge/lang/eg.js): the service must ask the core natively.
#   CF11 the JavaScript compiled by Emerge's compiler: lang/cie/from_js.eg (js/lex, parse, emit; his 2026-12-09 "parse and re-encode js into
#        ours") turns each Copilot feature's .js into Emerge, every refused piece named; replaces the hand rewrite the brain spec's H2 feared. The
#        north star's keystone (D:/Emergence/NORTH-STAR.md). Each converted file kept only when its tests pass; its .js archived, not deleted.
#   CF0 measured on a copy (2026-12-16, scratch): core.exe new refuses a folder that is not empty (safe); made in an empty folder it writes
#        inference.eg (the core, from the main core) and crf-cie-eg/; core bundle then joined each component folder into inference.eg's "in it"
#        by itself (answer, beat, chats, engine, jobs, models, server, settings, web, web-call) and left root files (cli.eg, compartment.eg) out,
#        so cli.eg stays where COS's service runs it. The moves, one refactor plan (INFCORE1), undone whole if a test fails:
#          each root component X.eg → X/X.eg (answer beat engine jobs models route server settings web web-call); the old component
#          inference.eg → drawbridge/drawbridge.eg (his word for the registry, hooks and contract; the reading the other session proposed);
#          door.eg, stop.eg, declare-now.eg → _archive/ (door.exe deleted, his; kept §0.3); data/ → inference.database/ (the core's own data,
#          skipped by bundle; .gitignore follows). Then the core file and crf-cie-eg/ from core new, then core bundle. No core build: no .exe.
#   CF0 built in part, 2026-12-16 (refactor INFCORE1, data/refactor/INFCORE1; 53 files edited, 15 moved, 2 lines left that are other
#        folders' own models.eg and cli.eg): answer beat engine jobs models route server settings web web-call each in its folder; the old
#        inference.eg → drawbridge/drawbridge.eg; cli.eg → cli/cli.eg, nested (his: "cli.eg hooks into the core as a nested component");
#        door.eg, stop.eg, declare-now.eg → _archive/. Proof: every moved file and the 7 inference tests build natively; cli/cli.eg answers
#        registry, settings and models as COS runs it. COS's hook route finds <sys>/cli/cli.eg first (cos/manager/server.js, CF10), in force
#        when COS restarts. HELD: data/ → inference.database/ (INFCORE2): move_path is refused for that folder (23 GB) by something holding
#        it, not a locked file (none is); every planned edit was undone. Until it moves, core bundle is not run (it would write into data/).
#        Also to follow it: inference.database/settings.json and inference.cos hold absolute paths into data/ (data, not code).
#   His, 2026-12-16, while CF0 was built: "a core is a bundle of its components, each component a bundle of its primitives, pritimves a bundle
#        of its funcations." The shape CF0 is held to, and what core bundle writes (tree/bundle.eg): inference.eg bundles each component folder;
#        each component's <name>.eg bundles the primitive files in it; a primitive file holds its functions. So inference's components today
#        (one .eg file each, functions in it) are each one primitive; breaking a component into its primitives is the next layer (§3.5), file by
#        file, bundled automatically, nothing wired by hand.
#   CF0 DONE 2026-12-16: data/ → inference.database/ (INFCORE2; the hold was an Explorer window on data/bin, not COS); inference/_archive →
#        _archive/retired-2026-12-16/inference (INFCORE4: an archive is not in a live core); inference.eg made from the main core (core.exe new)
#        with its crf-cie-eg/, then core bundle: 16 components joined, 62 programs and tests left out and named, cli/cli.eg nested (it reaches
#        in). Emerge's bundler gained the rule (Emerge spec/core.spec.eg addendum 2026-12-16). inference.eg compiles; models 4/4, settings 5/5,
#        server 3/3; cli/cli.eg answers models from inference.database. No exe in inference (his "not .exe"). compartment.eg re-encoded after
#        the path edit broke its proof (seen by the other session). Next: CF1 (ask, job, cancel hooks); the brain's loop (architecture-spec).
#   CF0 CORRECTED 2026-12-16 (his: "the database is meant to map the relationships. not a bundler" · "AXIOM: DO NOT FRAGMENT MY SYSTEM",
#        AXIOMS §5.19): the bundle step above is undone. Emerge's tree/bundle.eg and core.exe restored; the files bundle wrote in inference
#        removed (chats.eg, copilot.eg, copilot/working/working.eg, training.eg; drawbridge.eg's block); inference.eg back to what core new made.
#        Kept: the component folders, cli/cli.eg nested, inference.database, the archive moved out. Inference's relationships are mapped by the
#        core itself into its database (Emerge core.eg _tell_all: cores, components, primitives, functions, hooks, constraints, lineage) when
#        the core runs; not yet run for inference. Fragments still standing, named: cos/manager/server.js looks in two places for a system's cli
#        (cli/cli.eg, then cli.eg) until every system's cli is nested; inference's CF phases are written here, not in inference/spec/.

# ADDENDUM 2026-12-16 — PL17, Idearium builds from the bottom to the UI. James Brooks, 2026-12-16: "How about if it can build from bottom to the ui" · "It
# shouldn't have any reason for not being able to." · "Everything should be mapped. Tasks. If there is a gap, they need to solve it. A constrain. Innovate.
# Problem, solutions" · "The slms use my framework for each task" · "Use the brain." · "Core"
# Nothing new beside what is here: the map is Flow, the doing is Run, the small model is reached through its door, its JavaScript becomes Emerge by from_js, the
# questions are his (frameworks/decompose.framework.eg) and his lenses, the lessons are the brain's, what comes out is an Emergence zip.
#   A  Idearium's component Build (pipeline/idearium/build). app: what is to be built, one field file: what is typed, and what is worked out from it, each with
#      its words and examples that are right. Every piece is put on the map (Flow.put) as a task, kind "make": one a worked value, then the values joined in
#      order, then the face (an EGX scene), then the piece (the zip), which is opened with no window and checked. Lower layers first, because they are needed.
#   B  A worked value is one small function by the 3b. It is shown every example but the last; Emerge runs it on all. A failure is tried again with what was wrong.
#   C  A task that fails is a gap, and the gap is a task: Build puts "solve <task>" on the map and has the failed one need it. In it the 3b is asked his questions
#      one at a time (what makes this impossible? the smallest piece? what if?) and what it answers is a new way the failed task is tried with. Three ways, then it
#      is held for a person with what is wrong, never passed.
#   D  Before building, the brain is asked what it knows of it (Reach.open) and that is given with each task. What solved a gap is taught to it (Know.teach).
#   OPEN: writing the app file itself from a sentence; pieces that hold lists or keep records.
#   MEASURED 2026-12-16 (qwen2.5-coder 3b): a job quote, 5 rules, to a working Emergence piece in 41 s, every rule right the first time. One rule of five parts in
#      one piece: never (4 to 5 of 7 examples, three ways). The same rule said as three smaller values: each right the first time. The 3b asked to split it itself:
#      0 of 5. So E: a task still wrong after three ways is held, and what is asked for is the split, in words; the 3b codes the pieces.
#   F  Each rule is asked by its parts, a line of code under each part's own words: best 5 of 7 against 4, 3.0 on average against 1.9 (8 tries each).
#   G  The best try is kept by Idearium's Gate and mended; every second try begins again without it, so a mistake it repeats is got away from.
#   CF12 (written 2026-12-17) Idearium's "who answers", its model list and its Models page from inference, as options, not hardwired.
#        His, 2026-12-17: "can you fix idearium. any where it says ollama bridge needs to be pointed to inference" · "not repo agent. or
#        connection to ollama bridge. in the repo settings. this should all be settings. as little hardwired as possible" · "clearglass is
#        missing. clearglass lite especially." · "just need all of this settings. options."
#        Found: Idearium reaches every model over HTTP to 'ollama' (lib/nexus-client.js → 127.0.0.1:3749, the door he deleted: "it uses the core
#        now or nothing"), 4 calls in raid/pipeline/idearium/api/index.js (models, check, jobs, the bare ask); "who answers" is hardwired in
#        inference/agent-system/agent-providers.js all() = copilot, ollama, guardian's agents (Guardian retired, raid/core/systems.eg), and
#        'ollama' is named in app.js (12), settings.html (2), agent-providers.js (10), lib/repo-agent.js (24). Inference already holds both
#        lists: local models (hook models) and each Clear Glass Lite login as a model web:<account> (hook web_models; inference/web/web.eg).
#        The one list: every model inference has, local and web, read from inference's drawbridge (inference/cli/cli.eg), shown as the options;
#        what is chosen is kept in the repo's settings; "ollama" said nowhere. Blocks, named: (a) no ask reaches a model with no door until CF1
#        (ask, job, cancel hooks on the core); (b) cli/cli.eg runs only in the interpreter ("send to an instance's hook is not in the native
#        subset yet"), and web_models needs sockets, native only ("net_open: sockets are native only"): the web logins cannot be listed until
#        cli is native (Emerge's native subset gains send). Order: CF1 and native send, then CF12. depends_on: [CF1]
#   CF12 corrected the same day (his: "wouldn't it just use raid?" · "also like this should all be i nthe configuatoin settings"): Idearium does
#        not reach inference itself. It is a module of the pipeline, the pipeline of RAID (his, 2026-12-09); RAID is the hub that routes each
#        request ("raid is the reasoning, routing, decision making system ... the translator for each request"), so Idearium asks RAID and RAID
#        asks inference's core through its drawbridge. The options (every model inference has, local and Clear Glass Lite) and what is chosen
#        are configuration: shown in the configuration settings, not in a list written into Idearium.
#   His, 2026-12-17: "idearium should be a module of raid. it belongs in both. idearium is vital." Idearium is a module of RAID and of the
#        pipeline both: one folder, raid/pipeline/idearium, already among raid's modules in raid/core/systems.eg (his words added there). So
#        Idearium's asks go through RAID, its own system. Nothing moved, nothing copied (AXIOMS §5.19).
#   CF1 built 2026-12-17 (his: "use my framework to reduce tokens, and the lenses for gaps" · "Sync and continue" · "yes but it cant ever get
#        coupled" · "its an sdk"). (1) Emerge's release received into Nexus's Emerge SDK by copy (Emerge 3d8dc73..68c6603, emerge/ only: 192
#        added, 48 changed, 33 removed, 16 renamed; the compiler byte-identical), nothing in Nexus names Emerge's folder; inference's crf-cie-eg/
#        written again by core encoder; inference.eg builds with Nexus's own compiler. (2) The hooks ask, job, cancel touch only job files
#        (inference.database/jobs), so cli/cli.eg serves them even in the interpreter: no native send needed for CF1. jobs/jobs.eg (the store)
#        gains new_job and finished from the archived door; the drawbridge gains ask, job, cancel (using only the store). (3) The job engine (pick,
#        fail, reroute, reload, advance, pruned; the door's, its HTTP replies dropped: the caller reads the job hook) is a second primitive in
#        jobs/, run by the core; it cannot live in jobs.eg (training/ledger.eg uses jobs, the engine uses training). Its file's name is his.
#   CF12 built 2026-12-17 (his, with the Models page showing "ollama bridge not reached … 127.0.0.1:3749": "get it done"). Idearium's four
#        calls to the deleted bridge (_askOllamaBare's job and its poll, the planner's unload, the installed models) go through one function,
#        _models(hook, q): COS's hook route POST /api/cos/systems/<models.system>/hook/<hook>, which RAID approves; models.system is Idearium's
#        setting, inference unless changed. The Models page's reach line says inference. unload is asked and answers plainly that inference has
#        no such hook. Open: who answers (agent-providers.js 'ollama'), Clear Glass Lite in the options, the job engine's turn (CF1 step 3).
#        His, the same day, on the engine: "yes it can align with idearium, and raid. .tasks. cross system executable" · "in raid".
#   CF1 (3)-(4) built 2026-12-17 (his: "we dont have ollama dude. we have the model server. its not fixed" · "just get it connectred" ·
#        "settings for all of this rememebr" · "no in idearium"). The job engine is inference/tasks/tasks.eg (its own folder: a folder's files
#        are one component, so it cannot sit in jobs/ and use jobs.eg); its Tasks component takes the core's turn on every beat. Proven: a
#        queued ask was resumed, its engine woken through COS, and answered by llama3.2-abliterate:3b. inference.eg keeps jobs, models and
#        tasks in it (off apart). Copilot's lifeline asks through inference's ask and job hooks (COS's hook route), not :3749. COS's
#        supervisor starts a core file (.eg) by building it into its own folder; the drawbridge declares inference's core (inference.cos).
#        Idearium's setting models.system names the model server (Idearium › settings). A stray copy (build/test-raid-tasks, the same uuid as
#        raid/tasks) moved out of Nexus to D:/Emergence/_retired/2026-12-17. Open: the core's folder walk sees clear-glass twice
#        ("./clear-glass" and "clear-glass") when run from Nexus's root; RAID's .tasks (his: "should be a raid thing").
# ADDENDUM 2026-12-17 — PL19, every project starts with the slotted core and a spec. James Brooks, 2026-12-17: "i need idearium coding end to end. every project
# starts with the slotted core and spec." Found: Build (PL17) wrote a loose folder (rules/, values.eg, scenes/, the zip's own file); the slotted core
# (emerge/core/default, SL1) with its gaps idea, spec and ui was used by the systems and by no project; Idearium's new project was a repo with neither.
#   A  A project is one folder and one core: <name>/<name>.eg (made by core.exe from the default one, never written here), idea/ (his words), spec/ (what must hold
#      of it and how that is proven: the app file of PL17), worked/ (its part: what is typed, what is worked out; worked/rules/ the 3b's functions), ui/ (its face).
#      It is still one Emergence zip: the manifest names the files, each there once.
#   B  Build's first task is the core, with the idea and the spec in their slots; every rule needs it. After the values comes the part: the core is built, asked
#      the whole example through its own program, and must answer it. Only then the face, and the zip opened and checked as before.
#   C  Idearium's new project makes the same folder, and its repo is that folder, not a copy. Where projects are is a setting of Idearium (projects.dir).
#   D  The spec is drafted from his words by the local model in the app file's own form, read by Build's own reader before it is kept, and is his to change. A
#      draft whose examples do not read is not kept: the spec slot stays open and says so.
#   E  A tool run from a repo's Tools panel is handed that repo (found: "no repo", the panel gave the folder and not the repo's id).
#   Proof: a project new from a sentence, its core, its rules by the 3b, the core's own answer, the zip opened and typed into; the job quote built again this way.
#   F  (his, 2026-12-17: "you write nothing" · "integrate the automation, and pipeline workflow") Nothing in a project is written by a person's assistant. Idearium's
#      component Project (pipeline/idearium/project) begins one: begin { dir, name, words, door } lays the core and the idea, and puts "spec.<name>" on the map;
#      automation's Run holds it out like any task; the local model drafts the spec; Build takes it from there. One run, one map, from the words to the zip.
#   G  A drafted example is not one model's guess: each worked value is coded five times apart from its words alone, each is run on the same numbers, and what at least
#      three give alike is the example (agreed = "n of 5", kept in the spec). Fewer, and the draft is not kept: it is drafted again, three times, then held.
#   H  Idearium asks the cores by COS's own program (cos.exe <component.hook> <ask>), as his: "everything connects through the core". A project's Build button runs
#      automation's next until nothing is ready or something is held, and the repo's page shows each task as it lands.
#   I  (his, 2026-12-17: "step by step. means they can revisit a step, iterate, improve, or finish incomplete steps, or wrong steps. tasks" · "everything can be steps
#      using my framework for first principles. lenses for gaps. my framework for constraints") Steps: the spec's worked values are the steps of the working-out, each the
#      smallest the model wrote. Gaps: a gap is asked his two questions and one lens, another lens each time it comes back; so is a draft that does not hold.
#      Constraints: his question "what constraint or problem would make this impossible?" gives each typed value its least and most (two of three apart say it); they
#      are hard constraints of the project's core, and each is broken once in its proof, to see it refused.
#      Revisit: Run.again <task> opens a task and all that needs it. Begun again (or its spec changed), a project keeps each rule that is still right on every example
#      of the spec as it is now, and does only the rest; a finished rule asked for again is written again. Project.redraft drafts the spec anew, the old one put by.
#   MEASURED 2026-12-17: "Split a restaurant bill between friends, with a tip ...", one sentence: spec, core, 3 rules, part, face and zip by qwen2.5-coder 3b in about a
#      minute; 5 of 5 ways alike; opened in Emergence with no window, 301 at 46% between 13 shows 33.80. The first draft form (a list of lines) copied its own sample's
#      shape and was wrong; asked as code, a step a line, it was right the first time.
#   RUN BY the canvas core's program (raid/canvas/canvas.exe), not cos.exe: cos.exe opens inference's database while inference's own program writes it (found: one
#      entry twice in its ledger; whole again at its next snapshot). A core that runs by itself must be asked, not opened: open, in Emerge's core.

PL20_build_from_the_page:
  status: built 2026-12-17
# His, 2026-12-17: "i just want it working end to end. pipeline. workflow." A project's Home has one box for his words and one button. The server (repo/build-plan.js)
# asks the canvas core for Project.begin and then Run.next until none is ready, one project at a time, and keeps every task, step and reason. Its files go into the
# repo, chunked like any code. The finished zip and its picture are on the same card. "write the spec again" is Project.redraft.
#   MEASURED: "What a device costs to run ..." typed into the page: spec, core, 3 rules, values, part, face, zip, in one minute, no step refused.
#   FOUND: the model was put to sleep by COS in the middle of a build (COS does not see a program talk to a model's port): an ask to start what runs now counts as a use.
#   FOUND: watts times a price for a kilowatt hour, 3 of 5 ways alike and wrong: the spec step now has a step of its own where two units of one thing meet.
PL21_the_canvas_of_it:
  status: built 2026-12-17
# His: "the visual part of seeing the agent typing and working. the canvas" · "using egx". The model is read as it writes (build/work/ask.eg, stream) and its words are kept
# as they come. Emergence's zips-src/flow/watch.eg draws the tasks, their wires and the words with EGX, without a window, and the page shows its frames: first one in
# 0.28 s. The task being worked on opens; each thought is under the one before; a finished task keeps its thoughts, opened by a press.
PL22_systems_from_a_spec:
  status: open
# His: "im a builder of tools." "systems are." "build and expand nexus so that the 3bs can code any of those specs" · "this is all 3bs coding. thats the point of the steps.
# breaking things down. agent tools. intelligent crwf fields inbetween steps". Build makes one kind, a sum. His specs are systems: a purpose, rules that can never
# break, what is kept, the events, the order (Projects/2-Products/Open Loops/OPEN-LOOPS-SPEC.md is the first one to be built).
#   A  A tool, not a model, breaks the spec down: it reads what is written. A block "Name { field: type }" is a part that keeps those. An event "`noun.verb`, what it does"
#      is one way in. A line that says never, only, must, always or no is a rule, kept word for word. What it cannot place is said, never dropped in silence.
#   B  The parts are the slotted core's own: state, in, out, constraint. The tools write the component round the slots; the 3b writes only what one event does to one
#      record: a function of a few lines, given the record's fields, the event's words and the rules that name them, and nothing else.
#   C  Each piece is proven before the next: written apart several times, what most do alike on the same records is kept; a rule is broken once to see it refused.
#   D  Between two steps is a field (CRWF): what the step before gave, the rules that still hold, and how far what came is from what was asked. Past its band the step
#      is done again with a lens, never passed on.
PL23_one_tasks_system_wide:
  status: mapped 2026-12-17
  depends_on: [PL20_build_from_the_page]   # and PL14 (ADDENDUM 2026-12-16 (h), built: raid/tasks)
  files: [raid/tasks/, raid/canvas/automation/run/, raid/pipeline/tasks.eg, inference/tasks/tasks.eg, inference/jobs/jobs.eg, raid/pipeline/idearium/api/index.js]
# His, 2026-12-17: "get idearium to work, with the 3m. .tasks+" · (asked what .tasks+ was) "system wide" · "One tasks system-wide". Earlier, 2026-12-16: ".tasks should from raid."
# FOUND (read from the code and run, 2026-12-17): Idearium asks the 3b by COS's hook route, inference.ask then inference.job (api/index.js _models). The ask is taken
#   ("queued") and stays queued: COS holds inference in circuit-open ("6 crashes in 5 min"), because inference's core will not open: its ledger now
#   (inference.database/ledger.now.eg) holds two chains from entry 21461, written line by line by two programs at once (21462 to 21475 and on by the one, 21462 again and on by
#   the other, each link whole). PL20's RUN BY note had found it: a program opens a running core's database instead of asking it. Nothing answers a model ask today.
# FOUND: four things keep tasks, each its own way:
#   raid/tasks            Run.start, cancel, retry, talk: a run is raid/tasks/runs/<id>.task (PL14)
#   raid/canvas/automation  Project.begin, Run.next: a project's pieces as tasks with needs and gives, worked until none is ready (PL20)
#   raid/pipeline/tasks.eg  .task and .condition nodes and the graph between them, ready and layers: data only, it runs nothing
#   inference/tasks + jobs  every model ask a job (queued, waking, running, complete, failed), kept in inference.database/jobs, worked on inference's beat, stalls reloaded
# ONE: raid/tasks is the tasks of the whole system ("tasks should from raid"). Every task anywhere is one .task file in raid/tasks/runs, worked by raid/tasks' one program.
#   a task      does, kind, needs, gives, status, tries, retry_of, cause, said_<n>; its kind says who does it: "ask" (a model, by inference), "step" (a piece of a project,
#               by the canvas), "phase" (a phase of a map), and any kind a system names. A kind is a row, not code: who answers it and by which hook.
#   order       ready and layers are raid/pipeline/tasks.eg's own, read over runs/: any task whose needs are all given can run, side by side with any other.
#   who works   a task is handed to its kind's system through that system's drawbridge, one at a time, and what it gives is written in the task. The system keeps no queue.
#               inference answers one ask (its engines, stall, reload, reroute stay inference's, they are about the engine); its jobs folder and queue go.
#               the canvas does one step; Run.next becomes the tasks' ready.
#   one writer  only raid/tasks' own program writes its database. Everyone else asks it (Run.start, Run.read, Run.cancel, Run.retry, Run.talk), never opens it.
#               The same law for every core (Emerge core.spec.eg, PL20 RUN BY: "a core that runs by itself must be asked, not opened"): it is what broke inference.
#   seen        cancel, retry, talk work on every task of every kind, from Idearium's Tasks panel and the canvas, because there is one place.
# SLICES, one at a time, each used before the next:
#   1  model asks: Idearium's _models("ask") becomes Run.start { kind: "ask" }, "job" becomes Run.read; raid/tasks hands it to inference's answer-one hook.
#      Test: in Idearium, a 3b ask answered; cancelled; retried; the .task file read.
#   2  the canvas' steps as tasks of kind "step" (Run.next is ready()); PL20's page builds as before.
#   3  .task/.condition needs from raid/pipeline/tasks.eg drive ready() for every kind.
#   4  inference/tasks and inference/jobs moved to _archive by the refactor tool; nothing asks them.
# OPEN (his): inference's ledger with two chains in it. Its core will not open until it holds one, whatever tasks becomes, and it still holds inference's engines
#   and settings. The readings: keep the first program's chain as the ledger and the other's whole in a file beside it (nothing deleted), or another way of his.
# ADDENDUM 2026-12-17 (PL23, after his framework was run on it: docs/FRAMEWORK-THREADS.md T32). His: "using my framework innovatoin toolkit, to find problem, contraints, gaps then
#   feed those into the framework". What it changes here: before slice 1, two things beneath it, in his order of leverage:
#   L1 (Emerge default core, core.spec.eg ADDENDUM to write) one appender per ledger, its owner marked in its own folder by process id, a second refused by name; and no wait inside
#      a beat: a slow thing is a step begun on one beat and looked at on the next. Without it raid/tasks can fork as inference did.
#   L2 inference's ledger one chain again, the other kept whole beside it (his call).
#   L3 an ask that nothing will work is refused by name at once, never left "queued".
#   Then slices 1 to 4 as above; then idle beats not written (232 of 476 entries were), and lens.eg by the hook route so his lenses run on the 3b.
# ADDENDUM 2026-12-17 (PL23, his: "and did you see the tasks?" · "raid"). RAID already keeps a request's tasks as .task and .condition files in the request's own compartment
#   (raid/data/requests/<request>/tasks, written by raid/pipeline/tasks.eg: needs, gives, status, check), while raid/tasks/runs (PL14) is empty. The one tasks is that shape:
#   a task lives in the compartment of the request it serves, and raid/tasks is the program that works them. To confirm (his): the request's tasks/ as the place, raid/tasks/runs
#   folded into it. The step was also put through his decompose framework (FRAMEWORK-THREADS T32): its 1% is reading COS's ledger at about 11:00, no model and no change.
PL24_his_words_are_the_map:
  status: built 2026-12-18
  depends_on: [PL20_build_from_the_page]
  files: [raid/canvas/automation/pipeline/idearium/project/made/told.eg, raid/canvas/automation/pipeline/idearium/project/made/draft.eg]
# His, 2026-12-18: "i want to be able to code using it. like i need that asap" · "like i want it to build itself". And 2026-12-17: "mapping needs to be as
# deterministic and semantic as possible. gaps get filled in on the spec, the ai only filles in gaps, thats it."
#   FOUND: "What a gig really pays me for each hour. I type the fee, what I spent on travel, and how many hours it took ..." pressed through Build: done in 163 s, no step
#     refused, and wrong. The 3b read "the fee" as an hourly rate, so the app gave back the number typed in (61 in, 61 out). Five tries agreeing did not see it: the
#     misreading is before them, and all five are given it. "No hours means zero for each hour" was never tried: no set of numbers holds a zero.
#   A  What is typed is read from his words by a rule, not by the model: after "I type" (or enter, put in, give), up to where it tells him something, one thing to each
#      comma or "and". Its label is his own words; its name is made from them. The model fills one gap only: a usual number for each. No such words: as before.
#   B  An answer that only gives back one typed number, in every set, is not a working-out: that try is not counted.
#   C  "No <thing> means ..." is a set of numbers of its own, with that thing at zero; where he says it means zero or nothing, the answer there must be 0.
#   PROOF: six ideas, old step and new, same model and door. Right is judged against sums written down before the runs, on numbers the step never saw.
#   LIMIT: a thing whose own name has "and" or a comma in it is cut in two. The words read are English and a short list.
PL25_it_asks_and_keeps_the_answer:
  status: mapped 2026-12-18, not built
  depends_on: [PL24_his_words_are_the_map]
# His, 2026-12-18: "like it learns. asks for feedback. like i do with you. we build from each other." · "this can work for anything. top down, bottom up, sideway,
# the process, the event, backwards, forwards, convergence, divergence, its agnostic by design."
#   A  A build that is done shows one worked example in his own words ("fee 300, travel 60, 4 hours: 240 left, 60 for each hour") and asks one thing: is that right?
#   B  Not right: he says what is off in his words, or types the number it should have been. That is kept in the project's spec as an example that must hold, and it is
#      built again from there. What he said is a rule of that spec from then on.
#   C  What he corrected is kept where the next idea can find it, beside the words it came from. A like phrase in a new idea starts from it, and says so.
#   D  Unsure is asked before it is built, one question, never a guess: five tries that split (PL20's agreed) are two readings, shown with their numbers side by side.
#   PROOF: the same idea, corrected once, is right when built again; a second idea with a like phrase is right at first. Until both are seen it is not said to learn.
# ADDENDUM 2026-12-18 (PL24, after it was run): six ideas twice each, old step and new. Old: 9 finished of 12, 6 of them what was asked (an hourly rate typed in place of the fee
#   once, the 30 days made a thing to type twice). New: 8 finished of 12, 8 of them right, none wrong. One of the old's 3 not finished was the model not answering.
#   FOUND in the gig idea, 0 of 3 by the new: the 3b has the working-out right in most tries and falls on "No hours means zero", his own rule, already read by C.
#   D  So the tool writes that rule, not the model: a step that divides by the thing (or by what was worked out of it) gives 0 when it is 0. Only where his words say zero.
#   E  A limit that is the usual number itself is the model saying its own example back ("travel at least 20"): it is not kept.
# ADDENDUM 2026-12-18 (PL24 BUILT and measured; PL25 is not). With D and E, six ideas twice: 10 of 12 finished, all 10 right. All the new step's runs since its reader was
#   mended: 18 of 24 finished, 18 right, none wrong; what did not finish said so. Judged by the coder, who also wrote the ideas and the rule: five of them were known to it, two not.
#   In Idearium by its own button: the gig idea right, no hours gives 0; a new one, what to charge for a beat, right at first (hours times rate, and the samples), in more steps
#   than it needs. canvas.exe rebuilt on the merged core. Before: build/before-words-2026-12-18. Seen, not mended: a limit of 1 on what may be 0 (travel); a spec's later
#   examples are worked from rounded ones. Whole systems: docs/2026-12-17-the-field-and-em-phasemap.spec, 11.

## ADDENDUM 2026-12-18  PL26, the Repos screen works again
James Brooks, 2026-12-18: "its all the repos section" · "this is what you should be fixing." (the nexus repo's Home) · "well use emergence once we can build reliable from idearium." · "do not make
anything new" · "fix it." · "if the ui doesn't show it. you doing it wrong"

FOUND     every system repo's row names the folder Nexus was in before it moved (D:/Backups/Downloads/nexus-0.60.356): the folder is gone, so Architect says NO_INDEX, no atlas is read
          ("no system synced yet"), and the specs are empty. The files and indexes themselves moved with Nexus. The list of systems still says idearium/ and still names three he retired.
FIX 1     repo/index.js _load: a row whose folder is gone is looked for at the same place under the data folder Idearium has now; kept only when it is there. Nothing named in code.
FIX 2     lib/nexus-self/systems.js: idearium is raid/pipeline/idearium; a file's owner is the longest folder that holds it; orchestrator ("orchastrator is retired."), loom and architect
          ("loom gets retiredd and deleted. same with architect system") leave the list, as ollama-bridge and copilot did. Worktrees (copies of the whole tree) are not part of the base.
PROOF     on the screen: the systems synced, symbols counted, every tab of a system opening.
FOUND 2   COS cannot restart Idearium: at boot the Windows service (LocalSystem) started it, the COS now holding :7799 runs as the person, and Windows refuses ("Access is denied"). COS asks a
          system to stop itself first (supervisor.js _askStopHook); Idearium had no answer to it.
FIX 3     Idearium answers POST /stop: its tables written to disk, then it ends itself and COS starts it again. The one already running still has to be ended once by him.
FOUND 3   every step of RAID's run asked :3749 (the bridge, gone) on /api/generate (the bridge's own route).
FIX 4     wake.eg engine(model): COS wakes the model's own system and says its port; work.eg _send is the one place a model is asked, on the engine's route. Measured: the 3b answers.
OPEN      the 3b's first try at a piece in Emerge itself is poor (count_words: 0 of 2, it repeats "return 0 ; iflower"); PL24's way (it writes JS, from_js turns it to Emerge) did 18 of 18.

# ═══ ADDENDUM 2026-12-19 (GN): the genesis set, every kind of application, the highest-leverage path. SPEC, nothing built. ═══
# James Brooks, 2026-12-19: "CAN YOU try something complex end to end. we could have the 3bs making the highest leverage cores/components. like genesis. like the
#   most cross domain components. like for each layer. ui shapes/ what ifs, and if thens." · then: "look at every platform, service, reddit thread, find all ways to
#   spec every kind of application. everything each would need and break it down from the end state and get it so 3bs can code anything piece by piece. like i want
#   to be able to code anything from what i want. like compare what nexus can do now with others. find the most valuable things about mine. find the highest leverage
#   path." Both kept in Idearium, his words (ideas 8dbe17a6, 2657c4d3). Genesis is his (genesis.spec, the ontology of a valid system); CJ1 is his: "a core grows from
#   a seed, the smallest unit of its primitives". The research below is the coder's, from the web on 2026-12-19; every number in it is a source's, not measured here.
# FRAMEWORK
#   end state   he says what he wants; Idearium builds it piece by piece on the 3b, any kind of application, each piece checked by its core; he sees it on his screen.
#   have        Build's roads, chosen by rule, no model (project/made/road.eg): numbers (typed -> worked: late-bill, loan-payoff) and things (a system that keeps
#               records: gig-book, client-jobs); "there" and "spec" take a spec already written. Every core: state, constraints (if-thens, hard ones refused),
#               on-handlers, whatif (each ask tried in the world and put back; the best asked for real: core.eg), a hash-chained ledger of every file from the idea
#               (EMB24), slots idea/spec/ui, pulse between cores. RAID's Flow (steps that need and give; gaps = needed, not given). EGX faces from fields and shapes.
#               part.eg checks a piece by asking the built core the whole example and breaking each constraint once. experiment.eg grows what-ifs through a model.
#   gap         knowledge (which blocks every kind of application needs) and capability (roads for the blocks not built). Before both: the ground (below).
#   before      MEASURED today: COS stopped serving for over 40 minutes: two COS.exe (the Windows service and the one run as him) write cos/data/supervisor/*.state at
#               once, "cannot write ... cortex.state" again and again, nothing listens on :7799 (FOUND 2 above, the same two). Every model step goes through COS.
#               MEASURED 2026-12-18 (above): the 3b writing Emerge got 0 of 2; writing JavaScript that from_js turns into Emerge, 18 of 18.
#   downstream  each block built once serves every kind that needs it; each new road is a kind of application Nexus can build without him.
#   slope       a block that exists in the core already becomes a road; the 3b fills values with examples, never structure; the core checks it.
#   smallest    one road that uses parts already here: steps (RAID's Flow), with his if-thens as its moves and whatif as its tries.
# WHAT OTHERS DO (sources' words, 2026; not measured here)
#   Lovable, Bolt, v0, Replit Agent: a frontier model writes a whole app in the cloud; Lovable a prototype in 9 min, Bolt 12, Replit 28 (one test, May 2026);
#     Bolt Node only, Lovable Supabase only, v0 UI only, Replit 50+ languages; paid credits.
#   Spec Kit (GitHub), Kiro (AWS), Tessl, BMAD: spec -> plan -> tasks -> code. Kiro writes acceptance as WHEN ... SHALL (EARS, a borrowed standard: said so);
#     Tessl regenerates the code from the spec. Practitioners: models skip parts of a spec unless they can check themselves against it; specs become ceremony.
#   Small local models: they work only when each step has few decisions and a deterministic check accepts or rejects it (SmallCode, little-coder, app.build:
#     "a single-shot build on a local laptop model is a gamble"); 3b tool calls are weak; whole apps from a 3b: no evidence found.
#   Research 2025-26 (iEcoreGen, Busch TU Dortmund, Cabot): templates or models for the structure, the LLM only for what the spec leaves open.
# WHAT IS HIS, and others do not have (the coder's reading of the above against what is here)
#   1 the check is the core: it refuses what breaks a constraint, is asked the whole example, has each constraint broken once. The model never grades itself.
#   2 every project carries its own line, hash-chained, from his first words to its last event. Others keep git or markdown.
#   3 AI fills gaps only: the hybrid the research is reaching for, here already, with a deterministic spec compiler and roads chosen by rule.
#   4 a 3b, on his machine, offline, no credits.
#   5 whatif in every core: counterfactuals built in, not a feature.
#   6 one shape for everything, the core, nested, so a block made once is a block everywhere.
# THE BLOCKS, a layer each, counted by his rule (Part 3: one an anomaly, two a coincidence, three an invariant) over ten kinds: web, mobile, desktop, game, tool/CLI,
#   service/API, data pipeline, automation/agent, device, calculator. The count is the coder's reading of what each kind needs.
#   face    shape: what a person sees and touches (EGX fields and shapes)            8 of 10   HAVE (ui slot, EGX)
#   logic   numbers: typed -> worked, if-thens hold it                                 7          HAVE (road numbers)
#   logic   what-if: tries put back, the best taken                                    4          HAVE in every core, no road
#   data    things: records kept, changed, listed, found                              8          HAVE (road things)
#   data    history: every change chained, rewind                                     10         HAVE (every core)
#   process steps: states and moves, who does what next (if-then moves)               7          HAVE as RAID's Flow, no road
#   process time: when (due, every, tick, remind)                                     6          MISSING
#   edge    exchange: in and out (files, another core, a service)                     8          PART (pulse between cores)
#   edge    who: people, roles, what each may do                                       4          MISSING (OA1 owner mark is a start)
#   data    find: filter, sort, rank, match                                           6          PART (unmeasured in road things)
#   Every block reaches three: each is an invariant, so each is a genesis core.
# THE SPEC OF ANY APPLICATION, from the end state: what a person sees, does and gets; what must always be true (if-thens); what may be tried (what-ifs); what is kept;
#   when; with whom; in and out. The road rule reads it into blocks; each block's empty slots are the gaps; the 3b fills a value with its example; the block's core
#   checks it (whole example, each constraint broken once, a whatif for each try). A kind of application is a set of blocks, never its own road.
# THE PATH, highest leverage first
#   GN0  the ground: one COS. Which one stays is his (the service or his own). Nothing below runs a model without it.
#   GN1  the keystone already named (NORTH-STAR): the 3b writes JavaScript, from_js makes it Emerge (18 of 18 against 0 of 2), in every road.
#   GN2  road steps: a project of states and moves (RAID's Flow, if-thens as moves, whatif as tries). Proof: one project of each, built by the 3b, on his screen.
#   GN3  road time, then exchange, then who, then find: each the same way, one at a time, each proven on his screen before the next.
#   GN4  a project names more than one block (things + steps + time: a booking system); the road rule lays a core per block, nested (CA14), joined by pulse.
#   GN5  the same ten briefs, one per kind, through Idearium: built or not, minutes, where it stopped. That is the comparison, measured, not read.
# Attack: the counts are a reading, not a measure, until GN5. A block with no road is not a capability, however much of it the core has. The 3b may not
#   manage a block's values even with examples (the 0 of 2): GN1 comes first for that reason.
# Sources: github.com/github/spec-kit (via its reviews) · martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html · dev.to/techsifted/best-ai-app-builders-in-2026-i-tested-
#   v0-boltnew-lovable-and-replit-agent-45f4 · github.com/Zireael/smallcode · neon.com/blog/app-build-supports-open-source-models-locally · arxiv.org/abs/2512.05498 ·
#   arxiv.org/html/2604.10645 · oreilly.com/radar/how-to-write-a-good-spec-for-ai-agents · endorlabs.com/learn/spec-driven-development
