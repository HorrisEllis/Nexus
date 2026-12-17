# docs/2026-11-15-the-factory-phasemap.spec — the factory: what Idearium built that runs moves into COS's pipeline, and the pipeline builds Nexus
# (itself included). The ideas and the calls are James's; the census, the reading and the cut into phases are the coder's, said where they are.

origin:
  date: 2026-11-15
  james: >-
    "like continue the pipleline. i want idearium to use the pipeline for the agents. i feel a lot of idearium got what cos should have, both the
    compartment aspects rewind engines, gates, everything cos, and the pipeline should. also the substrate specs. like this has so much more than
    it does, like the pipeline should be a full factory at this point. like building itself."
  stands_on: >-
    His architecture of 2026-11-14 (docs/architecture-spec/architecture-spec.spec ADDENDUM 2026-11-14 §6, his words): "the compartments in idearium
    need to be synced with the cos ui compartments, should be the same compartment with a different lens" · "gates between each layer. the
    drawbridge … then pipeline can be each layers components also" · "what about reusing the gate? gate.eg if its identicle?" · "I want that to be
    the way idearium builds." Layers named there: runtime (COS), build (Idearium), data. And his 2026-11-13 "then we should use .chunks as steps"
    (the substrate map's addendum), PC13 (his request built by the pipeline, 0.60.526), PC12 (every pipeline in COS), CS11 (RAID moves into COS).

status: MAPPED 2026-11-15. Nothing built by this map yet.

census_2026_11_15: >-
  Read from the code (the coder's). idearium/api/index.js is 12,106 lines with 113 helper functions. What in it RUNS work, and so is the
  factory's: _phaseBuild (one function, 1,082 lines: snapshot, file mapping by an agent (SL8), plan, test written first, chunks, the Emerge rung,
  the agent ladder per chunk, landing, proof), _provePhase 76, _phaseVerdict 43, _landByRule 18, _agentAsk 43, _routingPolicy and _ollamaModels
  16, _ensureCompartment 41; and its timers: _loopTick 19, _autoRetry 23, _watchRuns 30, _startBuildQueuePoller 136. Beside it:
  idearium/repo/snapshot.js 500 and snapshot-restore.js 150 (the rewind), proof-run.js 410, build-plan.js 223, idearium/lib/emerge-rung.cjs 120,
  autobuild.js 104, spec-engine/chunk-dispatch.js 354 (agents for spec chunks). What COS's pipeline already has: the engine (steps, gates, holds,
  pause and continue, retry from a step, runs as files), gate.eg with programmable gate types (PC5), box.eg, contract.eg (RAID's contracts as
  pipelines), the agent step (RAID decides, Guardian runs), requests (his-request.pipeline), the sync of every system's pipelines. What Idearium
  should keep (the coder's reading, IF_R1): the documents — specs, maps, ideas, the idea hub — and its views of code and phases.

decisions:
  IF_D1_the_factory_is_cos:
    status: DECIDED 2026-11-15 (his)
    chosen: >-
      What Idearium built that runs work (its compartments, its rewind, its gates, its build loop and the agents it calls) is COS's; the pipeline
      is the factory, and the factory builds Nexus, itself included. Idearium uses the pipeline for its agents.
    by: "his, 2026-11-15 (origin above); his architecture of 2026-11-14 §6"

readings_to_confirm:
  IF_R1_what_idearium_keeps: >-
    (a) the coder's: Idearium keeps the documents (specs, phasemaps, ideas, the idea hub, the spec workshop) and its views of code, phases and
    runs; every run, gate, rewind and agent call is COS's pipeline, which Idearium asks by route. (b) Idearium becomes a page of COS only, its
    documents moving too. (c) another split he names.

phases:
  IF0_the_census:
    status: DONE 2026-11-15
    depends_on: []
    files: [docs/2026-11-15-the-factory-phasemap.spec]
    does: "what in Idearium runs work and what COS's pipeline already has (census_2026_11_15)"
    proof: "the counts in census_2026_11_15, each read from the tree"
  IF1_idearium_asks_agents_through_the_pipeline:
    status: OPEN
    depends_on: [IF0_the_census, PC16_raid_routes_every_interaction]   # PC16 added 2026-11-17 (raid/spec/2026-11-17-nexus-codes-itself-phasemap.spec T5): the agents are asked through RAID, which delivers
    files: [idearium/api/index.js, idearium/spec-engine/chunk-dispatch.js, idearium/lib/page-agents.js, cos/manager/automation-door.js, cos/pipeline/pipelines]
    does: >-
      His first words: "i want idearium to use the pipeline for the agents". Every agent call Idearium makes (_agentAsk, the ladder's dispatch in
      _phaseBuild, chunk-dispatch, page agents) becomes a run of one small pipeline in COS ("ask an agent": RAID decides who, the Ollama ladder
      first, Guardian or ollama-bridge runs it, the reply is the step's output), asked by Idearium through COS's route. Every agent call is then a
      run in COS's Automation tab, with its decision, time and failure class (PC11) — seen, retried, measured.
    proof: "a stand-in agent: a phase build's chunk answered through the pipeline; the run shows in COS with RAID's decision; Idearium holds no dispatch code path of its own"
  IF2_the_build_as_a_pipeline:
    status: OPEN
    depends_on: [IF1_idearium_asks_agents_through_the_pipeline]
    files: [idearium/api/index.js, idearium/repo/build-plan.js, idearium/repo/proof-run.js, idearium/lib/emerge-rung.cjs, cos/pipeline/pipelines/phase-build.pipeline]
    does: >-
      _phaseBuild's stages, read from its 1,082 lines, each a step of cos/pipeline/pipelines/phase-build.pipeline on a route: snapshot, map the
      files, plan, test first, chunks, the Emerge rung, the ladder per chunk, land, prove, verdict, ledger. A stage is first served by Idearium's
      route where its code is today, then moved home one at a time (the strangler pattern), so nothing stops building between. Each stage a
      .chunk (his "use .chunks as steps"); a failed stage holds with its own reason and is retried from there.
    proof: "a fixture phase built by phase-build.pipeline end to end; each stage's output on the run; _phaseBuild reduced to calling the pipeline, then gone"
  IF3_one_gate:
    status: OPEN
    depends_on: [IF2_the_build_as_a_pipeline]
    files: [cos/pipeline/gate.eg, cos/pipeline/types, idearium/api/index.js]
    does: >-
      His "what about reusing the gate? gate.eg if its identicle?": Idearium's checks (DG1 dependencies, DG2 graph, DG3 DAG, the proof, the
      landing rule, the verdict's hold, RAID's gate before a build) become gate types in gate.eg's registry (PC5), its strength set by config per
      layer, never `if level == X`.
    proof: "each of Idearium's checks run as a gate type in a pipeline; the same refusal, the same words"
  IF4_rewind_in_the_compartment:
    status: OPEN
    depends_on: [IF2_the_build_as_a_pipeline]
    files: [idearium/repo/snapshot.js, idearium/repo/snapshot-restore.js, cos/manager, docs/2026-11-01-the-compartment-phasemap.spec]
    does: "the snapshot before a build and the rewind after a failed step are the compartment's (CP5 states, rewind, versions), steps the pipeline calls; Idearium's 650 lines move home"
    proof: "a failed step rewound by the compartment; the same files back as before"
  IF5_one_compartment:
    status: OPEN
    depends_on: [IF0_the_census]
    files: [idearium/api/index.js, cos/manager/supervisor.js]
    does: "his §6: one identity per system (compartment.json's root id); Idearium's _ensureCompartment asks COS instead of keeping its own; runtime, build and data are lenses on it"
    proof: "every layer names the same root id, measured on all 14 systems"
  IF6_the_loop_is_cos:
    status: OPEN
    depends_on: [IF2_the_build_as_a_pipeline]
    files: [idearium/api/index.js]
    does: "_loopTick, _autoRetry, _watchRuns and _startBuildQueuePoller (about 200 lines of timers) become the pipeline engine's own: triggers, holds, retry from a step, the next ready phase; no polling (PR6)"
    proof: "with Idearium's timers off, the next ready phase is built, a failure retried and a run watched, by COS"
  IF7_the_factory_builds_itself:
    status: OPEN
    depends_on: [IF1_idearium_asks_agents_through_the_pipeline, IF2_the_build_as_a_pipeline]
    files: [cos/pipeline/pipelines, idearium/pipelines/his-request.pipeline]
    does: >-
      His "like building itself": the slices of this map (and every OPEN phase that is ready) are requests the factory takes one at a time, built
      on Ollama first; a run that holds is a gap, said where it stopped, never guessed past. The coder fixes what blocks the factory, not the work
      the factory can do.
    proof: "a slice of this map built by the factory on his machine; its run, its proof"
  IF8_the_substrate_under_it:
    status: OPEN
    depends_on: [IF2_the_build_as_a_pipeline]
    files: [docs/substrate.spec, pillar/graph/graph.eg]
    does: "the factory's runs, stages, gates and chunks as the substrate's one graph (GR1's blocks and edges; his §3: process kinds), so the intelligence system reads its friction and gaps (his §7)"
    proof: "a run's stages and gates as blocks and edges, with evidence"

  IF9_everything_raid_does_through_the_pipeline:
    status: OPEN
    depends_on: [IF1_idearium_asks_agents_through_the_pipeline]
    james: '"then anything we can use the pipeline for, like tool forge, copilot automation tasks and jobs, everything that raid does at least." (2026-11-15)'
    files: [lib/tool-forge.js, lib/hat-forge.js, copilot, cortex/core/raid, cos/pipeline/pipelines]
    does: >-
      After the pipeline runs fully, every kind of work Nexus does runs as a pipeline, each its own tool for its own job: the tool forge (a tool
      made, tested, registered), copilot's automation tasks and jobs, and at least everything RAID does (contracts, routing, gates, intake, the
      worker and officiator's work). One census first: each kind of work, where it runs today, and its pipeline.
    proof: "per kind: a run of its pipeline in COS doing the work it did before, the same result"
  IF10_the_map_of_nexus_on_the_canvas:
    status: OPEN
    depends_on: [IF2_the_build_as_a_pipeline, PC4_the_box_kinds_on_the_canvas]
    james: '"i want a visual map with each system on it using the compartment, each with the wires to each system visually, all the pipelines step by step, and visual animation of actual data moving from system to system like a flight recorder. the canvas, look at the canvas." (2026-11-15)'
    files: [cos/ui/canvas, cos/manager/server.js, lib/flight-data.js]
    does: >-
      On Nexus's canvas (cos/ui/canvas, imported 2026-11-15): each system a compartment box; the wires between systems as they really are (their
      routes, from each system's own map, SW1); every pipeline step by step; and the actual data moving along the wires, animated from what was
      recorded (each call between systems, COS's stream and the runs' files), replayable like a flight recorder (lib/flight-data.js, FR6). Nothing
      drawn that did not happen. Shown to him as a preview first (PC4's prerequisite).
    proof: "a recorded run replayed on the canvas: each call drawn on its wire in order, with what it carried and how long it took"
  IF11_agents_deployed_per_system_by_hat:
    status: OPEN
    depends_on: [IF1_idearium_asks_agents_through_the_pipeline, IF10_the_map_of_nexus_on_the_canvas]
    james: '"having agents deployable per system using the hat, like a pin or location marker on a map showing where each agent is by hat?" (2026-11-15)'
    files: [lib/hat-forge.js, lib/intent-hat-router.js, cos/manager, cos/ui/canvas]
    does: >-
      An agent is deployed to a system by its hat (hat-forge's hats; OC4a's deployments in COS), and on the canvas map it is a pin on that
      system's compartment, named by its hat, moving as it moves, showing what it is doing now (its current pipeline step).
    proof: "two agents deployed by hat to two systems: two pins in the right places; one moved: its pin moves"
  IF12_nexus_builds_itself_autonomously:
    status: OPEN
    depends_on: [IF7_the_factory_builds_itself, IF9_everything_raid_does_through_the_pipeline, IF11_agents_deployed_per_system_by_hat]
    james: '"we need the pipeline building nexus, for all of this, different tools for different jobs, to build step by step, so we can get this building autonomously" (2026-11-15)'
    files: [cos/pipeline/pipelines]
    does: "the factory takes the open phases of every map, the ready ones first, each with the tool for its job, deployed agents by hat doing the work, step by step, on its own; what holds is a gap said where it stopped"
    proof: "a day of the factory on his machine: phases built, each with its run and proof, the holds listed"
  # ── EXPANDED 2026-11-18 (his) — Ollama writes the code; Nexus does the planning and the review, deterministically ──
  # James, 2026-11-18: "this needs to use deepseek before guardian. this needs to use ollama. could have it use the console to run tests? like
  # if it executes. the pipeline could have a visual debugger." · "pipeline and emerge, once nexus can use the pipeline to code, js is fine if it
  # cant use emerge. but ollama should be enforced. all of nexus is made to improve small llm capability, and outsource complexity and memory to
  # nexus. its cybernetics, for me and for the agents. its like a second brain with me the mind or copilot the mind." · asked (a local DeepSeek
  # in Ollama before Guardian; Ollama writes all code, agents only plan and review; Ollama enforcement before Clear Glass's accounts): "yes.
  # though nexus should be able to do a lot of the heavy lifting for planning review. the intelligence system, cos test envirement, all the agent
  # tools, emerge to make nexus code with a language it can understand and makes it architecturally consistent, using cie-eg, idearium has so much
  # of this. outside of idearium. schemas, specs, templates, nodes, contracts, component store, and everything else, to make coding more
  # deterministic. like all of this needs to be mapped. nexus makes systems using deterministic code and resuable primitives. its how i've
  # learned to navigate the world."
  # census_2026_11_18 (read from the tree, what each phase below stands on; §8.6):
  #   plan     lib/phase-plan.js (493: the plan's files, exports, signatures, steps; parsePlan checks it) · idearium/spec-engine/phase-specs.cjs
  #            and its 18 templates (.phase, .graph per phase) · lib/component-store.js (347: decomposed components, deps resolved) ·
  #            lib/code-intel (cards, decls, search) · lib/context-atlas.js (specs, notes, nodes) · lib/phase-graph.js, phase-dag.js,
  #            phase-map-auto.js (the files a phase changes, who uses them) · 206 schema files in 11 systems' schemas/ · emerge's
  #            crf-cie-eg.spec (1,735 lines) and lang/cie (10)
  #   code     the ladder (lib/pipeline-routing.js: ollama 3b > ollama deepseek-coder-v2:16b > agents, Claude last) · Emerge-first for a new
  #            file (routing.emerge_first, EMB1) · lib/extract-code.js · lib/semantic-variant.js
  #   review   lib/verify-first.js (an existing file checked before it is rewritten) · lib/test-first.js (a test before the code) ·
  #            checkChunk (exports per plan) · node --check · emerge/emerge/lang/checker.js (575) · lib/phase-close.js + lib/test-map.js (done by
  #            evidence) · cortex/core/raid/contract-gates.js + contract-adapters.js (bricks, gates, retries) · intelligence's sigma/delta/cfr
  #            (deviation and gaps) · lib/agent-record.js (what each agent has done, per kind of file)
  #   run      cos/testenv (detect, environment, run-target: what a repo needs to be tested, any repo) · cos/playground · COS's console
  #   tools    lib/agent-tools (122 files: every agent's tools) · idearium/cli/route-commands.js (2,092: the one command table)
  #   memory   lib/node-export.js (605, the node envelope), lib/node-registry.js, Versionium, Cortex's ledgers
  # Already existing phases these stand on (phase-ledger covers, 2026-11-18): GW24 (the gate holds, the agent gets a projection), PC1-PC3 of
  # the pieces map, SL2 (done by evidence), DBG4, IN7, AD2, HL10. Each phase below expands them in the build's own path; none rewrites them.
  IF13_ollama_writes_the_code:
    status: OPEN
    depends_on: [IH3_routers_read_the_chain]
    james: '"ollama should be enforced" · "this needs to use deepseek before guardian" (2026-11-18), and "yes" to: only Ollama writes files'
    files: [lib/pipeline-routing.js, idearium/api/index.js, idearium/pipelines/idearium-build.pipeline]
    does: >-
      Only the Ollama rungs (3b, then deepseek-coder-v2:16b) write a file. Browser agents (through Guardian) are planners and reviewers, never
      coders: they may propose a plan, a test or a review, not a file. A step Ollama cannot pass is decomposed (smaller step, one file, one
      export: T11), then retried on Ollama; still failing, the run holds for him with the gap said. A routing setting, his to turn off.
    proof: "a phase built end to end where every written file's provider is ollama:*; a failing step shows decomposition, then a hold — never a browser agent's file"
  IF14_nexus_plans_deterministically:
    status: OPEN
    depends_on: [IF13_ollama_writes_the_code, IN7_every_phase_and_spec_on_the_spine]
    james: '"nexus should be able to do a lot of the heavy lifting for planning" (2026-11-18)'
    files: [lib/phase-plan.js, idearium/spec-engine/phase-specs.cjs, lib/component-store.js, lib/code-intel/index.js, lib/context-atlas.js, lib/phase-map-auto.js]
    does: >-
      The plan is drawn by Nexus first, from what it already holds: the phase's spec module (exports, signatures, behavioural contracts), its
      .phase and .graph, the component store, code-intel's cards, the schemas and templates. A model is asked only for what that cannot fill,
      and its answer is checked by parsePlan. Each brief to Ollama is one file, its exact exports and imports, and the existing code it touches.
    proof: "for a phase with a spec module, the plan comes back with no model call; for one without, the model's share is counted (calls and tokens per phase, AG1)"
  IF15_nexus_reviews_deterministically:
    status: OPEN
    depends_on: [IF13_ollama_writes_the_code, SL2_done_by_evidence, GW24_the_gate_holds_the_agent_gets_a_projection]
    james: '"nexus should be able to do a lot of the heavy lifting for planning review" (2026-11-18); his rule of 2026-10-13: "A reasoning agent only plans, and reviews or repairs only after a cheap check has failed."'
    files: [lib/verify-first.js, lib/test-first.js, lib/phase-close.js, lib/test-map.js, cortex/core/raid/contract-gates.js, emerge/emerge/lang/checker.js]
    does: >-
      Every file Ollama writes passes Nexus's checks in order, cheapest first: syntax (node --check, Emerge's checker for .eg), the plan's
      exports (checkChunk), verify-first against the existing file, the phase's own test (test-first, test-map linked), the contract's gate,
      the intelligence system's deviation (sigma) and gap (delta) readings. A browser agent reviews only when a check failed and the failure
      is not mechanical; its review is a note, never a file.
    proof: "a run's rows show each check per file with its verdict; agent reviews counted and each tied to a failed check"
  IF16_tests_run_in_the_test_environment:
    status: OPEN
    depends_on: [IF15_nexus_reviews_deterministically]
    james: '"could have it use the console to run tests? like if it executes." (2026-11-18)'
    files: [cos/testenv/run-target.js, cos/testenv/detect.js, cos/automation/steps.js, idearium/pipelines/idearium-build.pipeline]
    does: >-
      A pipeline step runs the phase's tests where COS runs things (cos/testenv: detect what the repo needs, run the target), the output
      streamed to the step and kept; the step's gate is the tests passing. It is the evidence step's source, not a second opinion beside it.
    proof: "a build run with a test step whose output is the test file's own lines, passing and failing as the code does"
  IF17_emerge_first_js_when_it_cannot:
    status: OPEN
    depends_on: [IF13_ollama_writes_the_code]
    james: '"js is fine if it cant use emerge" (2026-11-18); "emerge to make nexus code with a language it can understand and makes it architecturally consistent, using cie-eg"'
    files: [lib/pipeline-routing.js, idearium/api/index.js, emerge/emerge/lang/checker.js]
    does: >-
      A new file is tried in Emerge first (CIE-EG, compiler-checked: EMB1), by Ollama; when Emerge cannot express it (a gap said, a phase for
      the gap), the same step writes JavaScript. An existing JavaScript file stays JavaScript unless a phase moves it. Every run says which.
    proof: "a run's rows name the language of each file and, for each JS file of a new phase, the Emerge gap that sent it to JS"
  IF18_the_visual_debugger:
    status: OPEN
    depends_on: [IF16_tests_run_in_the_test_environment, IF10_the_map_of_nexus_on_the_canvas, PC8_operate_a_pipeline]
    james: '"the pipeline could have a visual debugger." (2026-11-18) · "the work surface needs to be used for the outputs, like how idearium streams the dom mutator" (2026-11-17)'
    files: [cos/ui/automation/engine.js, cos/ui/canvas]
    does: >-
      On the canvas, a running step shows what it is doing live (its output streamed into Outputs, the work surface), each check of IF15 with
      its verdict, the tests' output of IF16, and its attempts as branches (the pinned development tree, after Emerge). A step can be
      paused, stepped and retried from there.
    proof: "a live run watched on the canvas: each step's output appears while it runs; a failed check opens on its own line"
  # ── WRITTEN 2026-11-18 (his readings confirmed) — rate every primitive; skip and hold as gaps; fill them like a torrent ──
  # James, 2026-11-18, to the readings (step = one primitive; stubs held as gaps with tension; load × (1 − confidence) first; confidence as the
  # weakest link and as the product, both): "Yeah. We need a structural metric for rating primitives. Yes but we can skip steps and mark them as
  # gaps rated with tension. And have system focus on them after like pieces of a torrent, filling piece by piece." · asked weakest link,
  # product, or both: both, shown apart (the coder's recommendation, his yes).
  IF19_a_structural_rating_for_every_primitive:
    status: OPEN
    depends_on: [IF15_nexus_reviews_deterministically]
    james: '"We need a structural metric for rating primitives." (2026-11-18)'
    files: [pillar/contracts/contracts.eg, pillar/spec/pillar.spec, lib/component-store.js, lib/phase-graph.js, lib/agent-record.js]
    does: >-
      Every primitive (one function with its contract) carries a rating Nexus computes, never a model: load (how many primitives and
      components rest on it: fan-in from the component store and the phase graphs), verification (none · compiles · its own test passes ·
      tests reaching it pass · attacked and held), confidence two ways shown apart — the weakest link (no higher than its least-verified
      load-bearing dependency) and the compounded product along its chain — and tension = load × (1 − confidence). Kept on the primitive's
      contract in Pillar (Emerge), read by the build, the canvas and the intelligence system. The metrics per system and per agent come from
      the same records (agent-record's outcomes, the run rows).
    proof: "a fixture graph of primitives gives each its load, verification, both confidences and tension, by hand-checkable numbers; the heaviest least-verified one ranks first"
    expanded_2026_12_08_ranked_by_his_leverage_equation:
      his: >-
        "Need slope for load bearing assumptions. Each output ranked by a series of variables also look at gap hunter and liminal space reader.
        Look at all of the intelligence system" · "No just look at all of the intelligence system. Not just those. Rfr2 also. You can also read
        the specs in the docs folder and in the intelligence folder. I mean the primitives are load bearing. Look at the leverage equation.
        Impact." · "Yes, build it" (2026-12-08; OL_D2 answered, docs/2026-11-18-ollama-local-agent-phasemap.spec)
      does: >-
        Built in Emerge, in Intelligence (it means; the others measure), one file each: intelligence/equations.eg his equations as pure
        functions (Section 6: Leverage = Tension × Weight × f(Slope), f amplifying up to a threshold then inverting, PC41's reading with its
        placeholder threshold 1, his to set; Intent × impact = Leverage; the weakest link and the product); intelligence/primitives/graph.eg
        what rests on what, read from the code's own use lines; intelligence/primitives/rating.eg the rating; intelligence/primitives/cli.eg
        rate a folder, each run kept so a slope is read across runs. Per primitive: load (direct fan-in), impact (how far its failure reaches:
        everything that rests on it, transitively), verification (none 0 · a test reaches it 0.5 · that test passes 0.75 · attacked and held 1),
        confidence both ways shown apart (the weakest link over what it rests on; the product along it), IF19's tension = impact × (1 −
        confidence) (his Section 6 read as Tension = 1 − confidence, the contrast with fully verified, × Weight = impact), slope = the change
        of its confidence across runs, leverage = tension × f(|slope|). Ranked by leverage, the heaviest least-verified first (IF21 attacks in
        that order).
      coders_readings_to_confirm: >-
        A primitive is a module of primitives in this first slice (one .eg file), not yet each function: the use lines are what the code
        declares; a function-level graph needs calls read. Tension and Weight as above; |slope| as the steepness (his "the closer you get to
        unstable, the steeper the slope"); the threshold 1. Urgency, stakes, discomfort and Novel Leverage's tolerance (certainty + structure)
        are not measured yet: said on every rating, never filled in. RFR2's causal descendants and the compound engine's hop energy measure
        the impact of events, not of code; joined when a primitive's failures are events (IF21).
      files: [intelligence/equations.eg, intelligence/primitives/graph.eg, intelligence/primitives/rating.eg, intelligence/primitives/cli.eg, intelligence/test/equations.test.eg, intelligence/test/rating.test.eg]
      depends_on: [IF15_nexus_reviews_deterministically]
      expanded_2026_12_08_tension_builds_from_weight_and_the_compound:
        his: '"Compound and ripple. Also wouldn''t t build from w? So squared or a bit less" (2026-12-08, to 0.60.785''s rating)'
        does: >-
          (1) Tension builds from Weight: Tension = Weight × (1 − confidence) (IF19's load × (1 − confidence)), so Leverage = Tension × Weight
          × f(Slope) = Weight^k × (1 − confidence) × f, k = 2 by default: his "squared"; "or a bit less" read two ways, both kept: (1 −
          confidence) and f already bring it under W², and k is a setting (between 1 and 2) to be tested on the data, his to set (the coder's
          readings, to confirm). 0.60.785 had Tension = 1 − confidence and counted Weight once. (2) Compound and ripple: a primitive's failure
          read the way Intelligence's compound engine reads an event's (intelligence/causal/compound.js): its spread hop by hop (how many it
          takes down at one hop, two, …: the observed branching, magnitude × branching^N), its depth, the systems it reaches (the first folder
          of each path), and its class by the engine's own thresholds (THRESHOLDS: tidal at a spread of 6 or more, wave at 2 or more, ripple
          below), copied with the source named, since Emerge cannot require JavaScript and Intelligence's route is down.
        files: [intelligence/equations.eg, intelligence/primitives/rating.eg, intelligence/test/equations.test.eg, intelligence/test/rating.test.eg]
        depends_on: [IF19_a_structural_rating_for_every_primitive]
  IF20_gaps_filled_like_a_torrent:
    status: OPEN
    depends_on: [IF19_a_structural_rating_for_every_primitive, IF13_ollama_writes_the_code]
    james: '"we can skip steps and mark them as gaps rated with tension. And have system focus on them after like pieces of a torrent, filling piece by piece." (2026-11-18)'
    files: [idearium/api/index.js, cortex/core/raid/contract-gates.js, idearium/pipelines/idearium-build.pipeline]
    does: >-
      A step that cannot pass now (Ollama failed after its decomposition, no test yet, a dependency missing) is not forced and not faked: it
      is skipped and recorded as a gap — Emerge's gap with its pressure = the primitive's tension (IF19) — and the run goes on with the
      steps that can pass. A stub may stand in for it, marked as the gap, never counted as landed (GQ1's placeholder, 2026-11-18). Afterwards
      Nexus fills the open gaps piece by piece, highest tension first (the torrent's rarest piece first), each its own small run; a phase is
      done when its last gap closes. The open gaps and their tension are what the canvas and the intelligence system show as open loops.
    proof: "a phase with one primitive Ollama cannot pass: the run ends with the rest landed and one gap at its tension; a later fill run closes it; the phase closes only then"
  IF21_attack_the_most_load_bearing_first:
    status: OPEN
    depends_on: [IF19_a_structural_rating_for_every_primitive]
    james: '"Like attacking the most load bearing pillar first." · "We can use bidirectional causal chaining and cross domain verification as ways to test also." (2026-11-18)'
    files: [copilot/adversarial.js, lib/meta/adversary-suite.js, intelligence/cfr/graph.js]
    does: >-
      The adversarial system attacks code, not only Copilot's reasoning: its attacks go to the primitive with the highest tension first
      (IF19). Attacks: known-bad inputs for the contract, bidirectional causal chaining (the code from the spec and the spec from the code
      must agree: his IF-05), cross-domain verification (the same contract met in another domain's terms). A primitive that holds rises in
      verification; one that breaks opens a gap (IF20). The intelligence system reads the results as sigma (deviation) and delta (gap).
    proof: "the heaviest primitive is attacked first; a planted contract break is caught and opens a gap with its tension"
    expanded_2026_12_08_highest_leverage_lowest_confidence_first:
      his: >-
        "This is all intuition and a dude who failed prealgebra. The highest leverage, yes. Highest leverage primitive first. If the highest
        leverage primitive with the lowest metric of confidence first." (2026-12-08, asked which power on Weight and whether the attack goes to
        the highest-leverage primitive first)
      does: >-
        The order is his: the highest leverage first, and among equal leverage the lowest confidence first (rating.eg). k stays 2, his
        "squared"; he did not choose another. intelligence/primitives/attack.eg attacks in that order, the first tier deterministic (IF15:
        a check before any model): a primitive no test exercises is not taken as sound, it opens a gap with its tension and leverage (IF20's
        torrent fills it); one whose tests fail breaks, a gap naming the failing test; one whose tests pass is kept as passing, and stays at
        0.75 until a hostile attack holds. The hostile attack by a model (his framework's attack questions, the calibrated judge of 0.60.784)
        is RAID's (raid/pipeline/decompose.eg): Intelligence reaches it by RAID's route or CLI, not its files (§5.9), and none exists yet:
        said, the next slice. Each attack kept (intelligence/data/primitive-attacks/), so a gap is not lost and the rating can read "held".
      files: [intelligence/primitives/rating.eg, intelligence/primitives/attack.eg, intelligence/primitives/cli.eg, intelligence/test/attack.test.eg, intelligence/test/rating.test.eg]
      depends_on: [IF19_a_structural_rating_for_every_primitive]
  IF22_every_step_tries_another_agent:
    status: OPEN
    depends_on: []
    james: '"each step or gate needs to be able to try another agent, and i need to be able to change that also. but we have to get this working with ollama before anything." · "okay. lets do it." (2026-11-19)'
    axioms: "§5.9 sovereignty (the ladder is COS's pipeline data; the agent is named, Idearium/RAID resolve it), §0.3 nothing lost (every attempt and its agent recorded on the step)"
    files: [cos/automation/ladder.eg, cos/automation/test/ladder.test.eg, cos/automation/pipeline.js, cos/automation/routes.js, cos/manager/cli.js]
    does: >-
      A step (and the gate that judges it) carries an ordered agent ladder, agents: [..], Ollama first. Each attempt takes its agent from the
      ladder, decided in Emerge (ladder.eg pick: attempt n → rung n, the last rung held), given to the step as {{vars.agent}} and to a typed
      gate as with.agent; the step's attempts are at least the ladder's length. The agent of each attempt is recorded on the step's events.
      He changes the ladder: PATCH /api/cos/automation/pipelines/:id/tasks/:task/agents, CLI cos pipeline-agents. No UI before a preview.
    proof: "a step whose first agent fails passes on the second, the run names both; the ladder edited by the route is the one the next run uses"
order_2026_11_18_his: >-
  His, 2026-11-18: Ollama enforcement first (before Clear Glass's one cookie jar, AC2). So: IF13 → IF15 → IF14 → IF16 → IF17 → IF18.
  Then the same night: IF19 (the rating) before IF20 (the torrent) and IF21 (the attack), both standing on it.
order_2026_11_15_his: >-
  His order of 2026-11-15: "pipeline needs to run fully. then anything we can use the pipeline for … like i want a visual map …" So: first the
  pipeline runs fully, end to end (idearium-build and his-request, the real routes, agents on the Ollama ladder); then IF1 and IF9 (everything
  through the pipeline); IF10 and IF11 (the map, the flight recorder, the pins) shown to him first; IF12 last, standing on all of them.

order: >-
  IF0 → IF1 (agents through the pipeline: his first words, the smallest seam, and every later stage reuses it) → IF2 (the build, stage by
  stage) → IF3 and IF4 beside each other → IF6 → IF5 → IF7 from the first stage that can be built by the factory; IF8 with GR1.
# ── 2026-11-18 — first Ollama-only run (IF13 slice a, a setting): what it proved, and the two gaps it found for IF15 ──
# routing.escalation set to [ollama 3b, ollama deepseek-coder-v2:16b] (his "what ever gets nexus coding … without guardian preferably").
# Run 40b9a698, GQ1_quality_stream: ready → graph met; build "landed clean", 0 agent calls, 131 s. The contract: "written in Emerge, checked
# by its compiler and passed its expectation on try 1", agent emerge:ollama:…3b, "landed 13 file(s)" (components/nexus-core.lib.quality-stream:
# quality-stream.eg 8 lines, its JS wrapper 4). No Guardian, no browser agent: Ollama wrote Emerge, Emerge's compiler checked it.
# But the code is a PLACEHOLDER ("// Placeholder for quality check logic" · "return true; // Example: always true"), nothing of GQ1's
# does (one gate per check kind onto a SISO stream, check.result with provenance). Why it passed: with no planner (no browser agent on the
# ladder) test-first never ran, so GQ1's proof test (tests/gq1-quality-stream.test.js) was never written, and a generic expectation passed
# a stub. Evidence then timed out (Idearium busy) and the run held: GQ1 is NOT closed. Gaps, both IF15's (Nexus reviews):
#   (1) test-first runs without a planner: Ollama (deepseek 16b) writes the phase's proof test before the code;
#   (2) placeholder refusal: a brick whose code says placeholder / TODO / "always true" / an empty body is refused, cheapest check first.
# Recorded as orchestration and route proved for Ollama + Emerge with no Guardian; implementation NOT proved (his review of 2026-11-18).
# ── 2026-11-18 — his: the smallest irreducible step; stubs as open loops with tension; the most load-bearing primitive attacked first ──
# James, 2026-11-18 (after GQ1 landed a placeholder): "Should we migrate the component store to pillar? I want each step decomposed. Each file
# is its own step maybe? Or each primitive? The smallest irreducible size per step. Maybe stubs at first, which remain gaps/open loops causing
# tension. We have the adversarial system, confidence score. I feel we need metrics and statistics for performance, for the each of the
# systems, each agent, etc. make the most load bearing pillar create more tension? Like attacking the most load bearing pillar first. Using
# the most load bearing primitives from the dependencies as the highest level of confidence by the least verified load bearing primitive like
# a slope and look at the intelligence system and compounding. We can use bidirectional causal chaining and cross domain verification as ways
# to test also."
# Read the same night: pillar/pillar.eg is "the one kernel of primitives: each primitive's contract, defined once" (his EAS_D8: "it's supposed
# to be the component registry"); lib/component-store.js resolves components' dependencies but records no confidence; copilot/adversarial.js
# attacks Copilot's reasoning, not code; nothing ranks a component by how much rests on it. Emerge already has `gap … pressure …`.
# The coder's readings, to confirm before any phase is written (§0.0 do not guess):
#   - step = one primitive (one function and its contract and test), the irreducible unit; a file is a composition step over primitives.
#   - a stub is allowed but never "landed": it is a gap (Emerge's gap, pressure = how much rests on it) that stays open and raises tension
#     until its test passes — today's GQ1 placeholder, counted as done, is exactly what this forbids.
#   - load = fan-in from the dependency graph (component store + phase-graph's "who uses it"); work and adversarial attack go to
#     load × (1 − confidence), the heaviest, least-proven primitive first.
#   - confidence of a composite ≤ its least-verified load-bearing dependency (the slope); compounding = the product along a chain (the
#     intelligence system's sigma/delta and CFR coherence as inputs). Which of min and product is his to choose (or both, said).
#   - tests also from bidirectional causal chaining (spec → code and code → spec agree; his IF-05) and cross-domain verification.
#   - the component store's primitives move into Pillar's contracts (his "one kernel"); system components stay in each system's own
#     registry (§5.16). Pillar is Emerge: after Emerge is done (his order), or as the first Emerge-native piece.

# ── ADDENDUM 2026-11-18 — his next asks, mapped onto the phases that own them (mapped only; nothing built) ──
# James, 2026-11-18 (1): "The tree can be shown in the pipeline canvas. Dependancies, and branching to each components, like the Provence. Like a
# family tree for each contract? Imagine that. Show the end state at the end. Then the beginning, what if each gate was the raid compartment for
# the contract, then each disicion is a branch, like showing the entire lineage or tree. Like I want projects to be able to have progress. Like
# chunks are the progress bar for each and it persists. Also needs to check for files already created in the pipeline. Can use liminal space
# reader. I feel like the intelligence system needs commands per module and we need emerge, the pipeline, and oLlama working. Then we can
# autonomously build nexus. Like hook the autonomous mode that copilot has into the build loops and modes. No matter what I say. Pipeline,
# emerge, and ollama. Gates just need to be much smarter."
# James, 2026-11-18 (2): "can you make that an option in cos ui. with the raid options and model settings. anything that can help get nexus
# coding. once emerge, ollama and the pipeline can build. each gate only holds the relevant context, for the next step, plus maybe the previous
# chunk/brick/piece/step then the agent can query and find context, sythnesize using the primitives as a boundary or constraint field, and then
# each block a chunk, dynamically decomposed if needed, like even each word in relation to the next, or each line feeding into the next gate and
# injected into the agent using a .inject node. also the option to load clearglass ui on boot. would that save memory? have a open button in the
# near the start button for the compartment. then can you see if the system can identify any bottlenecks or memory leaks, polling that can be
# switched for heartbeat emission, decoupling the systems so they don't need to run with the rest. what about changing the heap or priority
# based on the request or contract. like using the metrics to determine how much resources, tokens, memory, CPU utilization or time it will
# take. then dynamically load balance resources based on the metrics, and past runs. like establishing a baseline overtime, and the complexity
# of requests. a ledger. We need emerge and the pipeline, and with ollama. prioritize gemini since it isn;t against the terms to use browser
# automation, and we can inject way more context just need to inject intent, the test, and conditions into the chat for each step. like
# dynamic gating and decomposition per gate, and agent, like have that retry logic escalation"
#
# His order, binding over everything below: the pipeline, Emerge and Ollama building; gates much smarter. The rest waits on that unless he says.
#
# Where each ask lands (the coder's reading; phases expand, none written again where one covers it):
#   A. Smarter gates (his "gates just need to be much smarter"): each gate holds only the context for its next step plus the previous chunk;
#      the agent queries for more; the primitives are the constraint field; a block that is too big decomposes further (down to a line feeding
#      the next gate); what goes to the agent is a .inject node; per gate: intent, its test, its conditions, retry and escalation per agent.
#      -> IF3_one_gate (expanded) and IF13_ollama_writes_the_code (the injected context is what makes a small model able to write it).
#   B. Gemini first among the browser agents (his reading of the providers' terms, his call): RAID's routing chain and escalation.
#      -> PC16_raid_routes_every_interaction (a routing value, set in RAID; no code).
#   C. COS UI: the RAID routing options and the model settings on one page, with anything that helps Nexus code.
#      -> PC16 (its screen; RAID already serves GET/POST /api/raid/routing) and PC17/PC18 (the model fits, COS runs the model server).
#   D. Clear Glass on boot as an option, and an Open button beside Start for a compartment. Whether it saves memory is to be measured, not
#      claimed. -> no phase covers it: proposed CN-BOOT in the COS console map (to write after his order allows).
#   E. Bottlenecks and memory leaks found by the system; polling replaced by heartbeat; systems decoupled so each runs alone.
#      -> PR6_cos_listens_never_polls (announce-pulse-repair map; slice a built 2026-11-13) and PR4_deviation_raises_the_bpm; CP6 for the leaks.
#   F. Heap and priority per request or contract, from metrics (tokens, memory, CPU, time) and past runs; load balancing on a baseline that
#      grows; a ledger. -> CP6a_caps_priority_accounting and CP6f_raid_balances_load (the compartment map).
#   G. The canvas: each contract's lineage as a family tree (end state, then the beginning), each gate a RAID compartment, each decision a
#      branch, provenance down to each component; chunks as a project's progress bar that persists. -> IF10_the_map_of_nexus_on_the_canvas and
#      IF18_the_visual_debugger.
#   H. The pipeline checks for files already created (the liminal space reader). -> IF14_nexus_plans_deterministically (verify-first exists:
#      lib/verify-first.js; the reader to be found before it is named).
#   I. Intelligence: commands per module. -> no phase covers it: proposed in Intelligence's own map (its registry, §5.16).
#   J. Copilot's autonomous mode hooked into the build loops and modes. -> IF12_nexus_builds_itself_autonomously.
#
# To confirm with him (do not guess):
#   1. "Show the end state at the end. Then the beginning": the tree read from the finished contract back to its start (the goal first), or
#      both ends pinned with the work filling between?
#   2. "each gate was the raid compartment for the contract": one compartment per gate, or one per contract with its gates inside?
#
# Facts that bear on it, from 2026-11-17/18 on his machine: N1 went through the whole pipeline (Gemini planned, Ollama's 3b coded, closed on
# its test); GQ1 landed and waits for his verdict; deepseek-coder-v2:16b loads (9.6 GB, ~20 tokens/s) but leaves 3-5% RAM free, under COS's
# floor, so COS refused to start ollama-bridge; C: was full (0 GB) and the builds after it were cut by COS restarts.

# ── ADDENDUM 2026-11-18 (later) — his answer to reading 1; his question on what comes first ──
# James, 2026-11-18: "i mean the the request to raid or the contract is the beginning of the tree, or the .spec file and how it expands overtime,
# each disccion and direction branching and versioned, idearium can also use it for versioning and branching versions. like the pipeline is
# unbelievably high leverage." · "what ever gets us coding faster. smarter gates probably, that should help reduce load to the llm.
# intelligence, failure mode and fault detection, diagnostic system, and copilot or agent tools. what do you think?"
# Decided (his): the tree's root is the request to RAID, the contract or the .spec; it grows over time; each decision and direction is a
# versioned branch; Idearium can use the same tree for its versions and branches (IF10, IF18; Framework thread T13). Reading 2 (one RAID
# compartment per gate, or one per contract with its gates inside) is still open.
# First to build (his "smarter gates probably"; the coder's recommendation, said as the coder's): IF3 smarter gates, fed by what Nexus already
# knows, before any new system work: the failure-mode record (Cortex), the diagnostic and intelligence systems, read by the gate, so the
# model is asked less. Copilot's and the agents' tools after.

# ── ADDENDUM 2026-11-18 — IF3 expanded: smarter gates, slice a (mapped before code) ──
# James, 2026-11-18, asked what comes first: "Yes, gates first" (after "smarter gates probably, that should help reduce load to the llm").
# IF3_one_gate expanded_2026_11_18:
#   slice_a_the_gate_asks_before_the_model:
#     does: >-
#       A step that would ask a model is preceded by a gate that asks Nexus first, so no build starts into a machine that cannot carry it.
#       (1) COS's usage reading gains the disk: free space of the system drive (where the temp folder is) and of the Nexus folder's drive
#       (cos/manager/usage.js, host.disk; node's statfs, no process). (2) gate.eg gains a check kind, number: a value read by its path from an
#       ask's answer or the step's output, held to atLeast / atMost; a value that is not there is said. (3) a shipped gate type, ready
#       (cos/pipeline/types/ready.gatetype): asks COS for its usage and holds the run with the reason when free memory or free disk is under
#       the step's minimum (with: minFreeMemPct, minDiskMB); the same reason twice is a gap. (4) idearium-build.pipeline: a step "room" before
#       build, gated by ready.
#     why: >-
#       Read from his runs of 2026-11-17/18, not guessed: C: at 0 GB stopped every command and COS restarted under it; DeepSeek loaded left
#       3-5% RAM and COS refused ollama-bridge; RQ0 ran with no local coder; each of these spent agent calls before failing. A gate that asks
#       first holds the run with the reason instead.
#     files: [cos/manager/usage.js, cos/pipeline/gate.eg, cos/pipeline/types/ready.gatetype, cos/pipeline/test/gate.test.eg,
#             idearium/pipelines/idearium-build.pipeline]
#     depends_on: [PC5_programmable_gate_types]
#     proof: "gate.test.eg: number holds and fails by path, on an answer and on the output, and says a missing value; the ready type holds on low disk and opens with room; a build run on his machine shows the room step's verdict"
#     axioms: §8.6 (gate.eg's asks and checks reused; one check kind added, not a new system), §1.2 (a hold says its reason), §5.10 (COS's
#       own route, no new crossing), §17.13 (the decision in Emerge; the disk reading is COS's existing JavaScript, changed in place).
#   slice_b_the_gate_injects_only_the_slice: OPEN (mapped 2026-11-18 above: intent, test, conditions, the previous chunk, one .inject)
#   slice_c_decompose_before_climbing: OPEN (T11; PC8 expanded_2026_11_14)
#   slice_d_the_gate_reads_the_failure_record: OPEN (Cortex /api/failure-modes for the step's class before it is asked again)

# ── ADDENDUM 2026-11-18 (later) — the seed of the lineage tree (his) ──
# James, 2026-11-18: "also ven the idea being logged becomes a seed for the entire lineage tree. like in idearium or from an input"
# Decided (his): the tree begins earlier than the contract. The idea as it is logged (an Idearium idea, or any input: his words in the Console,
# a request, a note) is the seed; the request to RAID, the contract and the .spec grow from it; every decision and direction after is a
# versioned branch (IF10, IF18; thread T13). Reading 2 (one RAID compartment per gate, or per contract) is still open.
# ── 2026-11-18 — his, recorded (not yet phases): the contract's family tree on the canvas; progress that persists; Nexus building itself ──
# James, 2026-11-18: "The tree can be shown in the pipeline canvas. Dependancies, and branching to each components, like the Provence. Like a
# family tree for each contract? Imagine that. Show the end state at the end. Then the beginning, what if each gate was the raid compartment for
# the contract, then each disicion is a branch, like showing the entire lineage or tree. Like I want projects to be able to have progress. Like
# chunks are the progress bar for each and it persists. Also needs to check for files already created in the pipeline. Can use liminal space
# reader. I feel like the intelligence system needs commands per module and we need emerge, the pipeline, and oLlama working. Then we can
# autonomously build nexus. Like hook the autonomous mode that copilot has into the build loops and modes." · "No matter what I say. Pipeline,
# emerge, and ollama. Gates just need to be much smarter."
# Where each lands (the coder's reading, to confirm when it is reached; his order stands: pipeline, Emerge, Ollama; gates smarter first):
#   - the contract's family tree (end state at the end, the beginning at the start, each gate a RAID compartment, each decision a branch,
#     the whole lineage, provenance): IF18 (the visual debugger) with the pinned development tree (CIE map, after Emerge) and IF10.
#   - progress that persists: a project's chunks are its progress bar (done / gap / open, IF20's gaps with their tension), kept on disk.
#   - the pipeline checks for files already created: verify-first runs per brick (lib/verify-first.js); a pipeline-level step before the
#     build (IF15/IF16), with the liminal space reader (intelligence/liminal-space) as one of its sources.
#   - the intelligence system's commands per module: rows in its own command table (intelligence/commands), each module reachable.
#   - Copilot's autonomous mode (copilot/lib/autonomy-router.js) hooked into the build loops and modes: IF12, once the pipeline, Emerge and
#     Ollama work.
# ── 2026-11-18 — his: RAID is the interface; every gate a RAID compartment with rewind; Copilot thinks (recorded, not built) ──
# James, 2026-11-18: "we also need to use raid for all decisions, each gate uses raid? raid has the rewind engine per gate like idearium, like
# snapshot each gate, work surface which would be what the agents are generating or writing, or from the dom mutator in clearglass, idearium
# already does this. and work area is the compartment that raid created from the request initially, for all of the context, files, and anything
# else needed for the contract/end-state to be fulfilled. reflection engine, raid has so much to it. we need raid to be the interface. uses
# copilot to think, which copilot is a agent agnostic hat." · "i don't want any js created." · "that needs to be .eg using cie-eg."
# Lands on IF3 (one gate), IF4 (rewind in the compartment), IF9 (everything RAID does through the pipeline); readings to confirm when reached.
# Done the same turn, as data only (no JS, his rule): lib/step-gates/code.write.step_gate gained "placeholder for ", "placeholder logic",
# "example: always true", "stub until" — the existing no_placeholder check now refuses GQ1's stub ("a placeholder, not the work — line 3").
# Tried and reverted (his "i don't want any js created"): a JS placeholderIn(), an Ollama-only planMode branch, a test-writer start line.

handoff_2026_11_18: >-
  For the next session. His rules now: pipeline, Emerge and Ollama, nothing else ("No matter what I say"); no JS created (new logic in .eg via
  CIE-EG, or in gate/node data); deterministic first, then Ollama, Claude last ("use ollama for anything that can save you tokens"); short.
  State (main 0.60.566): Claude replies end from their settled .response; Claude is last on every ladder; Gemini's backdrop cleared; N1 closed on
  its own test (route proved, no new code); GQ1 is OPEN — Ollama wrote an Emerge placeholder that landed; the code.write gate now refuses it.
  Live settings on his PC (not in git): Idearium routing.escalation = [ollama 3b, ollama deepseek-coder-v2:16b] (Ollama only, no Guardian);
  Guardian's Claude account chain (Account 2, then Default); Ollama has the 3b and deepseek-coder-v2:16b (8.3 GB). 16 GB RAM, GTX 1650 4 GB,
  C: SSD ~85 GB free.
  Next, in order: (1) GQ1's gap — with no reasoning agent on the ladder, planMode says "built as before", so test-first never runs: make Nexus
  plan it (derivePlan exists) and Ollama write the test, written in .eg or as data, not JS (his rule; the JS version was reverted). (2) Ollama
  tuned for this machine (flash attention, q8_0 KV cache, one model loaded, num_ctx per job, mmap from the SSD; a MoE coder that fits) —
  researched, applied, measured on a rerun of GQ1. (3) IF13 → IF15 → IF14 … per order_2026_11_18_his; IF19–21 after.

# ── ADDENDUM 2026-11-18 — his method, end state first; a framework node for each step's method (his; supersedes the coder's toolbox reading) ──
# James, 2026-11-18: "frame it or reframe it. its for stategy, problem solving, alchemy, its end state first reasoning and condition mapping using
# bidirectional reasoning or causal chaining or manipulation, or emergence you could say. end state is the goal is the scope, conditions are what it
# takes to get their and whats a stopping point for good enough, so you dont iterate endlessly, if you can't innovate the solution, innovate the
# method, create new methods to decompose. gap or problem or request or input becomes the end-state. decompose the problem using the canvas and
# branching into chunks/bricks. then any chunks that get broken down again, each represented on the canvas, like a skill tree or fibinachi sequence.
# combine the overlap for the highest leverage synthesis, or synthesize gaps for high leverage gaps, when chunks are skipped, synthesize the novel or
# valuable pieces and discard what's not load bearing, create a dag from each piece thats left, first principles or a constraint field, down to the
# primitive or structure, anything that changes the shape of the structure is load bearing, that establishes the core or foundation, the
# deterministic foundation, or the pillars. adversarial agent and failure modes. like i want to be able to program all of this myself each step like
# instrcutions, or something similar. so maybe each step can have a framework or pipeline node for the method? it is immensely good for gaps or
# ambiguity. finding leverage in the weaknesses, like perfectionism can be good for quality control and constructive feedback. for instance.
# reframing. like for bugs. like i want to be able to create frameworks using the pipeline. program copilot,"
# His method, as the steps it names (the coder's cut; his words above are the source):
#   1 end state: the gap, problem, request or input becomes the end state (the goal and the scope)
#   2 conditions: what it takes to get there (bidirectional / causal chaining), and the stopping point for good enough
#   3 decompose on the canvas: branch into chunks/bricks; a chunk broken down again is drawn under it (a skill tree)
#   4 synthesize: combine the overlap; synthesize gaps; keep the novel or valuable from skipped chunks; discard what is not load bearing
#   5 a DAG of what is left, down to the primitives (a constraint field); what changes the structure's shape is load bearing: the pillars
#   6 adversarial agent and failure modes (weaknesses as leverage: perfectionism as quality control)
#   7 if the solution cannot be innovated, innovate the method: a new way to decompose
# Built already: a pipeline step can be a framework (cos/pipeline/framework.eg; PC slice b, 0.60.470) or a sub-pipeline (step type pipeline).
# Open: (a) his method written as the first .framework, each step a node he can edit; (b) any step of any pipeline may name a method (a framework
# or pipeline node); (c) frameworks made and edited on the canvas by him, and Copilot programmed the same way.

# ── ADDENDUM 2026-11-18 (later) — every failure and every decision through RAID; each gate (his) ──
# James, 2026-11-18: "anytime something fails or needs a decision, should use raid. each gate?"
# What is there (read): COS books each pipeline request as a RAID contract and RAID's verdict says met or not (cos/pipeline/index.js book);
# Idearium's build gates are RAID contract gates (cortex/core/raid/contract-gates.js); RAID decides a local model's fit (0.60.574, OL4a).
# What is not: a gate's own outcome (closed or gap → retry, escalate, split, hold) is decided by its gate type alone (gate.eg's on:), RAID never asked.
# The coder's reading, to build next as IF3 slice e: a gate that closes or finds a gap asks RAID what now (POST /api/raid/route/next with the gate's
# why, its history and the run), RAID answers from its policy (retry on the same rung, escalate, split, hold for him) and says the decision aloud;
# the gate type's own on: stays the answer when RAID does not answer, said.

# ── ADDENDUM 2026-11-18 (later) — decided (his): COS owns the pipeline; Idearium's reusable parts move into the automation engine ──
# James, 2026-11-18: "Cos own the pipeline. I want more of idearium moved to the automation engine. The automation engine isn't just for repos.
# Anything from idearium that can be used for other things should be migrated or copied. Continue pipeline. Need this working" · "No the pipeline.
# Just map the other stuff" · "get the pipeline working today."
# Decided: COS owns pipelines (engine, runs, gates, canvas, flight recorder); Idearium is a client that asks COS to run its builds.
# Inventory, the coder's (read across today's work; each to become a step type or gate type of COS's engine, general, not repo-only; copied first,
# the Idearium copy retired once the engine's passes the same tests — IF2's strangler pattern):
#   - the model ladder: climb, passes per model, fit by RAID (lib/pipeline-routing.js; OL5a, OL4a) → step type "ask a model" with a ladder
#   - retry and escalation; the watchdog's stall retry ("start over, smaller steps") → the engine's retry policy per step (PC8 stall, IF3 slice e)
#   - decomposition (contract-gates _splitDeeper; PC8 expanded_2026_11_14) → step type "decompose": a step that fails becomes a sub-pipeline
#   - verify-first (lib/verify-first.js): a step skipped when its result already holds → gate type "already met"
#   - test-first (lib/test-first.js): the test written before the work → step type "test first", any output, not only code
#   - the brief (lib/coder-brief.js): only what the step needs → the .inject node (IF3 slice b)
#   - snapshot and rewind (idearium/repo/snapshot*.js) → gate actions checkpoint / rewind (IF4, OL8)
#   - plan-learning (lib/plan-learning.js): which model did what well → the engine's learned order per step type
#   - the phase-run ledger rows → the engine's run records (the flight recorder reads them)
# Mapped only for now (his order: the pipeline working first): the flight-map canvas (PC addendum), nexus:// names over ports (MG15 addendum),
# the 3b as RAID's orchestrator, RAM/swap, retry in a fresh conversation (OL addendum).

# ── ADDENDUM 2026-11-18 (later) — RAID's intake gaps are computed from the input, not a fixed list (his; mapped, not built) ──
# James, 2026-11-18, pasting COS's Console: a line that is not a COS verb ("pl[lfp[ef") went to RAID, which kept it as an input and asked the same
# four gaps it asks of every input (which system owns it; a capability or a command; the end state; what must come first). His words: "this is
# determinstic, gaps aren't static."
# The coder's reading: RAID's intake decides first, deterministically, what the line is: a typo of a COS verb (edit distance → "did you mean …",
# not an input); noise (no word Nexus knows, no intent: said, not kept as a contract); or work. For work, each of the four is filled when it can be
# derived (a system named, a route or command matched, an end state stated) and asked only when it cannot: the gaps left are the real ones, each with
# what was tried. The 3b may rank the candidates the rules allow (OL addendum), never decide one.
# To map as a phase in RAID's intake (cortex/core/raid/contract-intake.js) after the pipeline works (his order).

# ── ADDENDUM 2026-11-18 (later) — Idearium the project manager, COS the system manager; lineage from RAID; commands → routes → door (his) ──
# James, 2026-11-18, verbatim: "look at the 17 files. idearium is beautiful. also agent isnt good enough. agent ollama isn't helpful. what if we
# fork idearium? then remove redundancy?" · "like ideaos, and the ideas as seeds, tracking the lineage using the branching from the canvas, each
# disicion," · "like raid creates the beginning of each lineage. each decision, retry, branch, different approach, or versions." · "I want to move
# whats in the coding tab to the automation engine and pipeline is each linear process, macro, framework, step by step process, event, word or
# token traversal in emerge, in cos, migrate orchastrator and autopilot into the superviser." · "idearium the project manager, cos the system
# manager. together they cocreate together." · "i want the automation and pipeline built. commands, first, api routes, then the door/drawbridge
# to expand the ui." · "Can nexus replace claude?" · and: "this is why the ui is meant to be disposable for each system."
#
# Decided (his): Idearium is the project manager (ideas, seeds, specs, phases, lineage); COS is the system manager (processes, pipelines, the
# automation engine, the supervisor). A pipeline is any linear process: a macro, a framework, a step-by-step method, an event chain, a word or token
# traversal in Emerge. Orchestrator and Autopilot move into COS's supervisor. Order of delivery (his, = CLAUDE.md): commands, then API routes,
# then the door (the drawbridge: the component registry, event bus and interaction contract of each system) that the disposable UIs plug into.
#
# Coder's readings, for him to correct (not decided):
#  - "fork Idearium, then remove redundancy": copy Idearium whole as the project manager, then delete what COS's engine now does (runs, retries,
#    ladders, watchdog) from the copy, rather than migrate piece by piece; the old Idearium retired when the fork passes its tests. Asked.
#  - "the 17 files": not identified (17 system repos in Idearium's nexus-self? Loom's 17 systems? 17 files of the coding tab?). Asked.
#  - "agent ollama isn't helpful": measured today — DeepSeek 16b 6 calls, 67% ok, 132 s avg; the 3b 34 calls, 100% ok, 8.6 s avg, used for
#    analysis/escalation, not code. No NM1 build has yet reached a merged change by a local model.
#
# Lineage (mapped, not built): RAID's request is the root node of a lineage (.lineage node file, persistence law); every decision, retry, branch,
# different approach and version is a child node with its parent, why and who; the canvas branches are views of those nodes (disposable UI).
#
# Proposed phases (mapped only; ids FX*, graphs before code; COS-side; each command first, then its route, then the door):
#   FX1 pipeline editing from the console: step add / set / remove / move / connect on a pipeline (today only whole-pipeline PUT exists)
#   FX2 diagnose a run: `diagnose <run>` — the failed step, its error, its system's state at that time (COS ledger), RAID's reading
#   FX3 lineage: `lineage <id>`, `branch <run> <step> "why"`; routes /automation/lineage, /pipeline-runs/:id/branch; .lineage node files
#   FX4 the coding tab's parts into the engine: inventory of Idearium's coding tab (files, routes) → step types; strangler, copy then retire
#   FX5 Orchestrator and Autopilot into the supervisor: inventory of what each does that COS does not; their pulses/CFR into COS's heartbeat
#   FX6 the door: per system, its registry served as the contract the UIs bind to (§5.16); a UI is any client of the door
# Today's measured state (docs/2026-11-18-session-log-and-stability.md): 0 of the last 60 runs succeeded, each lost to Idearium down/restarting;
# 0.60.579 and 0.60.580 fix the two causes found in COS's supervisor. The build step's limit raised from 30 s to 60 min (a build takes minutes).

# ── ADDENDUM 2026-11-18 (0.60.581) — FX1a built: a failed run resumed (command, then route) ──
# James, 2026-11-18: "i want the automation and pipeline built. commands, first, api routes, then the door/drawbridge to expand the ui."
# FX1a, a failed run resumed: `pipeline-resume <run> [redo,steps]` in COS's console, then POST /api/cos/automation/pipeline-runs/:id/resume. What the run finished is met from its step nodes, the rest run; named steps run again. Found running NM1: the build was still going in Idearium when the run failed after it, and a fresh run would have started a second DeepSeek build. Also, data not code: the NM1 pipeline gained its missing "landed" step (waits for the build to end) and step limits of 10 min (build 60 min) in place of 30 s. test-pipeline-waits-for-a-system 7/7 (PW-07 new). test-cos-pipeline 19/21: CP-00 and CP-01 fail in cos/pipeline/ (not touched here; last changed in 0.60.575): open, not checked against the release before.

# ── ADDENDUM 2026-11-18 (later) — hats for every step a model steps into; Idearium's learning used (his; mapped, reuse first) ──
# James, 2026-11-18: "Smaller model won't code better. Also hats or agent model modes for anything we want the llm to be able to step into.
# Utilize the learning in idearium." · earlier the same hour: "The gates and steps. Are more intelligent. Compartments. Raid gates. Also make
# sure to use emerge"
# Decided (his): the coder stays DeepSeek 16b; no smaller model is tried for coding.
# Reuse, already built (lib/): hat-forge.js (a named hat = base agent + scoped tools + persona), intent-hat-router.js (intent → hat, automatic),
# hat-seed-ollama-personalities.js ("a model per model"), plan-learning.js (what planned builds teach the next plan and coder ladder),
# agent-build-learning.js (which agent succeeds at which build), cg-learning.js; NM1's brief already carried "lessons (went wrong before)".
# Coder's reading of the gap (mapped, not built): every step type and gate type of COS's engine names its hat (planner, test writer, coder,
# reviewer, decomposer, RAID gate, diagnose…); the step wears it when a model is asked (hat-forge), the router picks among a step's hats by the
# input, and the hat's brief carries plan-learning's lessons for that step type. The choice of hat, model and fit is a RAID gate per step and
# per compartment, its rules in Emerge (.eg), not JS: memory judged per compartment, the GPU's share counted apart from RAM (found today: the
# coding step's own strict check refused DeepSeek that RAID admitted, 0.60.586).

# ── ADDENDUM 2026-11-18 (0.60.587) — built: the build profile, a RAID gate per compartment, in Emerge ──
# James, 2026-11-18: "make it happen. everything that can help improve ollama and the pipeline" · "The gates and steps. Are more intelligent. Compartments. Raid gates. Also make sure to use emerge"
# the build profile, a RAID gate per compartment, decided in Emerge: when a run whose steps build a phase starts and memory is tight (within 10 points of the machine's own line, lib/prevention.js), cos/pipeline/profile.eg names the running compartments the build does not call; COS asks to pause each as rule:build-profile, which RAID approves or refuses (CP5b, fails closed: refused, it stays running, said); when the run ends COS resumes exactly those. Kept always: what a build reaches by request, even rarely (cos, cortex, ollama, copilot, idearium, emerge, clear-glass, guardian, orchestrator), what it calls, the critical and the stopped: a paused process holds a request rather than refusing it. Measured that day: DeepSeek's load took free memory from 7.1 GB to 0.6 GB in a minute. profile.test.eg 2/2; stall 2/2, gate 10/10, runs 7/7, box 14/14; test-cos-pipeline 19/21 (CP-00, CP-01 failed before this change; CP-16 passed on a second run).

# ── ADDENDUM 2026-11-19 (0.60.595) — the build profile's RAID gate gets its proof ──
# James, 2026-11-19: "Keep getting the pipeline built." · 2026-11-18: "The gates and steps. Are more intelligent. Compartments. Raid gates."
# the build profile's pauses carry their proof to RAID: found in NM1's run at 07:56–08:06 that the profile (cos/pipeline/profile.eg) decided right (pause intelligence and versionium, about 638 MB, at 8% free against a 20% line) and RAID refused every pause, "proof required, none supplied for 'pause'": COS's pause route never passed a proof on. Now a rule's pause carries its evidence (kind measured, decided by profile.eg, free %, the line, what the build calls, why) and the route hands it to RAID, which decides; checked against RAID itself: with the proof, approved; without, refused. Meanwhile, measured: DeepSeek reached the coders, and at 0.4–0.8 GB free a 10-minute call hit its limit and a reload failed at Ollama's 5-minute load limit (HTTP 500); COS froze (31.7 s, 9.5 s, 6.5 s, no slow call) and the service killed it at 08:05; the run resumed itself. test-cos-service 11/11.

# ── ADDENDUM 2026-11-19 (0.60.597) — built: lean build mode ──
# James, 2026-11-19: "Lean build mode" (asked: lean build mode, or more RAM)
# lean build mode: a paused process keeps its memory, so pausing (the build profile) freed none; lean stops what the build does not reach and unloads every Ollama model it does not use, at the start of every build of a lean pipeline, tight or not; everything stopped is started again when the run ends. Decided in Emerge (cos/pipeline/profile.eg: lean → { stop, unload }, the build's own model kept from RAID's routing); each stop is RAID's to approve with its measured proof, as a pause is (COS's stop and start by a rule now go through RAID too; checked: approved with proof). `pipeline-lean <pipeline> on|off` in COS's console sets it (settings.lean), or a run's var lean=on. profile.test.eg 3/3 (lean new), gate 11/11, stall 2/2; test-cos-service 11/11.

# ── ADDENDUM 2026-11-19 (later) — pipelines from contracts; a gate between every step; steps of steps, expanding on events; identical steps
#    linked across pipelines; gates through systems and pipelines; gates as nodes (his) ──
# James, 2026-11-19, verbatim: "Pipelines need to come from contracts. Like from raid. Like each step needs to be editable. Can also be phases.
# Each step can have steps, can have steps. Dynamically expanding event driven gates. That's why every step must have a gate between it. I want
# the ability to have gates branch or expand to other steps if they are identical, like cross domain synthesis, like the relationship between
# things and the overlap. Gates can run through systems or other pipelines. They can be nodes also. Like synapsis runs through neurons, the data
# moving the pipeline, or to other systems."
# Where each stands (measured that day):
#  - from contracts: each request books a RAID .contract v2 (CP-14), but pipelines are planned from the phasemap (plan.eg); the contract →
#    pipeline direction (RAID's contract is the source, the pipeline its projection) is not built.
#  - editable: steps (PATCH), gates' conditions (0.60.590 pipeline-gate) — yes. A step that is a phase: the build steps are phases — yes.
#  - steps of steps: a framework step compiles to a child pipeline, linked both ways (CP-11, CP-12); expanding on an event at run time (a step
#    that fails or grows becomes its own sub-pipeline, the "decompose" step type of the inventory) — mapped, not built.
#  - a gate between every step: gates are optional today — not built (every step gets one; the default gate is "it finished, its node holds").
#  - identical steps linked across pipelines (his cross-domain synthesis): 0.60.594 reuses a passed step within one pipeline by its input
#    fingerprint — the next unit, built next (0.60.600): the same fingerprint anywhere, any pipeline, links to the node that already passed.
#  - gates through systems: a gate type asks a system's route (test, verify) — yes; through another pipeline — not built.
#  - gates and steps as nodes (.gate, .process_step), the data moving through them — yes; their lattice view — mapped (the radial style).

# ── ADDENDUM 2026-11-19 (0.60.600) — built: identical steps linked across pipelines ──
# James, 2026-11-19: "I want the ability to have gates branch or expand to other steps if they are identical, like cross domain synthesis, like the relationship between things and the overlap." · "The fuck is this. This needs to go back to the gates."
# identical steps linked across pipelines, and the gates back (with 0.60.599): (1) a step whose fingerprint (its step, its gate, its inputs, the run's vars) already passed its gate in ANY pipeline links to that node instead of running: the reuse index keeps each passed step by its fingerprint too, and the step is marked reused with the pipeline and step it came from (0.60.594 matched only within one pipeline). The decision stays Emerge's (reuse.eg). (2) 0.60.599: COS's Pipelines tab opens the gate canvas again; the flight map is one click away (◂ Map), never the default. Recorded the same hour: his model of pipelines (from RAID contracts, a gate between every step, steps of steps expanding on events, gates through systems and pipelines, gates as nodes), inventoried in the factory map. test-pipeline-waits-for-a-system 11/11 (PW-11 new).

# ── ADDENDUM 2026-11-19 — his direction: Ollama above RAID, the orchestrator below, every step can try another agent (not built) ──
# James, 2026-11-19: "I was thinking we bake ollama into raid, like above it, the orchastrator below my of course when intervention is
# absolutely necassary, condisering its meant to be autonomous." · "each step or gate needs to be able to try another agent, and i need to be
# able to change that also. but we have to get this working with ollama before anything." · "steps are also meant to break down the code as
# much as possible, so is emerge, the decomposition tool, and agent tool. like nexus does as much of the work as possible, the orchastrator
# pulls the strings through raid. the pipeline is the contract being fulfilled." · "need to focus on getting my reliance on you cut down".
# Cost said plainly: "also just spend $20 i don't have at all. like almost $300 in dept." Guardian stopped by him the same day.
# To map: a per-step and per-gate agent ladder (Ollama first, editable), RAID's routing policy as its default; Claude last, by his intervention.

# ── ADDENDUM 2026-11-19 (0.60.602) — built: IF22 every step tries another agent ──
# James, 2026-11-19: "each step or gate needs to be able to try another agent, and i need to be able to change that also. but we have to get this working with ollama before anything." · "okay. lets do it."
# every step tries another agent (IF22): a step carries an ordered agent ladder (agents: [..], Ollama first); each attempt takes its rung, decided in Emerge (cos/automation/ladder.eg pick and tries), given to the step as {{vars.agent}} and to a typed gate as with.agent; the step gets at least one attempt per rung; each attempt's agent is recorded on the step's events. He changes it: PATCH /api/cos/automation/pipelines/:id/tasks/:task/agents, CLI cos automation pipeline-agents <pipeline> <task> a,b|-. No UI (preview first). ladder.test.eg 2/2; test-pipeline-waits-for-a-system 12/12 (PW-12 new).

# ── ADDENDUM 2026-11-19 (0.60.603) — fixed: the build snapshot waits for Versionium ──
# James, 2026-11-19: "yes, only what needs to run." · "Help me get nexus building asap."
# the build's Versionium snapshot gets 120 s: NM1a run 2813375c was refused NO_SNAPSHOT because Idearium's four snapshot commits used the client's 8 s default, and a whole-repo snapshot with DeepSeek holding 10.5 GB took longer. A fix, nothing added.

# ── ADDENDUM 2026-11-19 (0.60.604) — fixed: the build snapshot off the main thread ──
# James, 2026-11-19: "it is meant to chunk all of that, look at the import pipeline." · "no nexus chunks, look at  the import pipeline for idearium. like for importing projects"
# the snapshot before a build off Idearium's main thread, the import pipeline's own way (SW1, a worker thread): NM1a's build read and hashed the repo twice on the main thread, keeping every file's bytes, and Idearium answered nothing for 11 minutes (phrun-mwo6egoh-vxh3). Now the record and the file pass run in idearium/repo/snapshot-worker.js; no bytes are kept, only the files Versionium needs are read again; the re-index before a build uses runImportPipelineOffThread. Measured on NM1a's repo (5,466 files): 239 s off the thread, the main thread's longest pause 201 ms, its heap 9 MB. Not yet: chunk size by the resource monitor and a COS setting (his "maybe dynamically in relation to the resource manager and the memory heap allocation"); a boot job still holds Idearium about 4 minutes after start, not yet found. The snapshot tests import by a D: path, which Node on Windows refuses (pre-existing).

# ── ADDENDUM 2026-11-19 — his direction, held ("not important right now"): compartments hook into the kernel, the UI set from COS ──
# James, 2026-11-19: "we could have compartments hook into the kernal or engine, then into the ui. like settings and options for these when
# creating a new compartment depending on the dependencies." · "have cos connect to the drawbridge and have the ui set in the options with the
# option to pick the file." · "i love the idearium ui but cos is meant to be the automation workflow and pipline. authority. not important right now."
# Also asked, same message, for the snapshot: "maybe dynamically in relation to the resource manager and the memory heap allocation, maybe even
# an option for the in cos and the config" — 0.60.604 took it off the main thread; chunk size by the monitor and the COS option are not built.

# ── ADDENDUM 2026-11-19 (0.60.605) — fixed: the planner gets only what the phase needs ──
# James, 2026-11-19: "suppposed to give it the smallest amount of context per gate. so only what it needs but the tools to reference the map and query nexus."
# the planner gets only the components the phase touches: NM1a's planner prompt (Ollama blob 45a161f4) was 44,003 characters; 19,485 were the component registry (160 rows) for a phase writing one new file, and DeepSeek, mostly on the CPU, had read none of it after 300 s (three calls ended 500 at 5m0s, empty replies). registryText now lists the phase's own files and their folders' components, the rest only under LIMITS.registryChars (2,000), and names the tools that read what is left (code_map, code_search, loom.find). Measured on a 300-row registry: 2,118 characters. Still in the prompt, not cut: the project-agent persona (6,885) and the context search (4,972). Tests: context-budget 6/6, expectation-tests 7/7, plan-code-run-attention 48/48, run-ready 10/10.

# ── ADDENDUM 2026-11-19 — his, recorded, not built: a queue in Idearium's Tasks tab; Emerge to reduce the work ──
# James, 2026-11-19: "yes also need a queue for background or pending tasks in the tasks tab in idearium." · "isn't emerge supposed to reduce
# as much of the work as possible". Reading (coder's): NM1a's three functions (idOf, pathOf, rename over a registry) are pure and fully named by
# the phase's proof; Emerge or a deterministic template could write the skeleton and the test from the plan, leaving the model only the bodies.
# The Tasks queue is UI: a preview first (his rule).

# ── ADDENDUM 2026-11-19 (0.60.606) — fixed: the planner's registry, the folder budgeted too ──
# James, 2026-11-19: "suppposed to give it the smallest amount of context per gate. so only what it needs but the tools to reference the map and query nexus."
# the planner's registry: the phase's own files only, every neighbour budgeted: 0.60.605 always listed a phase file's whole folder, and NM1a's file is in lib/ (160 components), so its 16:52 planner prompt was still 44,112 characters (19,549 of registry) and timed out at 5 minutes. Now only the phase's own files are always listed; the folder and the rest share LIMITS.registryChars (2,000). Measured: 300 components in lib/ → 2,049 characters. Seen the same hour: DeepSeek reads about 53 prompt tokens a second here (2,788 tokens in 52 s); a 9,354-character prompt is answered in about 2 minutes. Tests: context-budget 6/6, plan-code-run-attention 48/48, run-ready 10/10, expectation-tests 7/7.

# ── ADDENDUM 2026-11-19 — his vision, in his words; and the gates as COS compartments ──
# James, 2026-11-19: "yes we could have the skeleton gaps, it needs to fill. using the dependancy graph." · "the gates need to be compartments
# from cos. like imagine we have a pipeline step load into a compartment." · "an example but not limited to loading code into compiler, then
# something like looking glass to build an application using emerge as the framework for applications to compete with photoshop and ableton.
# that is my vision. using my architecural systems thinking, from the bottom up, from os to software, all of it using emerge could actually beat
# them, with my creativity especially. nexus complete will be the foundation for everything, that comes next. eravos convas, is proof of my
# resuable architure." · "this is my vision."
# Evidence the same hour (scratchpad pile, coder's runs): DeepSeek 16b writing a whole Emerge function was refused by the compiler twice (it kept
# "!" after the error was fed back); given a skeleton written by Nexus with one gap, it filled the gap (e.id == id) in 2 s and passed 2/2.

# ── ADDENDUM 2026-11-19 — his, recorded, not built: Ollama embodies Copilot; Pillar is the reusable component store; Idearium's tabs; commands ──
# James, 2026-11-19: "ollama needs to be able to embody copilot." · "pillar is the resuable component store." · "can you also expand the tabs in
# idearium?" · "also I need commands for this." Reading (coder's): Copilot's role (reasoning, planning, the agent loop) runs on a local Ollama
# model as its first rung; Pillar's contracts become the store every reusable component is kept and found in (today lib/component-store.js holds
# them); the tabs are UI, so a preview first (his rule); commands come before UI (backend → route → command → UI).
