# docs/2026-10-17-pieces-not-order-phasemap.spec
# The point first, then pieces in any order, like a torrent. A piece is a stateless node with one purpose, its own subcontract
# and its own check; order lives in the graph, context lives in Nexus, the whole is checked when it is assembled.
# MAPPED 2026-10-17, nothing built (docs/CLAUDE.md rule 1). Registered in docs/SPEC-REGISTRY.spec.
# Extends: docs/2026-10-15-gate-held-work-phasemap.spec (GW0 a brick is a chunk, GW2 the run follows the brick, GW24 the
# budgeted slice, GW26 everything declares what it needs); docs/2026-10-16-durable-work-timeline-phasemap.spec (TL2 resume);
# raid/spec/2026-10-16-code-tab-rebuild-phasemap.spec addendum_c (procedures, 0.60.118).

origin:
  date: 2026-10-17
  james:
    - >-
      "What do you think about seperating chunks by purpose? Chunks become subcontracts, at every increment. That way we can
      have different procedures for different things. Like I want control over my projects when I choose to. Reducing
      intelligence needed for the agents by offloading as much context as possible, tools and reusable procedures and
      macros, like the spec workshop. Do you get what i mean? Like each chunk is a node that's stateless. They don't need to
      understand context or the order. Does that make sense?"
    - >-
      "The point is first. That's the point. It's not linear. Like a torrent downloads."
  context: >-
    The coder had answered the first message: chunks typed by purpose, each a pure node (inputs as pointers, an output shape,
    a check, a procedure), order in the graph and context in Nexus; and named where it breaks (cross-cutting changes need a
    parent with an integration check; a stateless piece with wrong inputs is confidently wrong; the intelligence moves to
    the cut). His second message answered with the model.
  his_decisions:
    - "Chunks are separated by purpose; each is a subcontract, at every increment."
    - "A chunk is a stateless node: it does not need to know the context or the order."
    - "The point comes first (the end state is defined before any piece), and the work is not linear: pieces fill in any order, like a torrent."
    - "Different procedures for different kinds of piece; control over his projects when he chooses."
  reading: >-
    The coder's reading, to confirm. A torrent works because the .torrent file comes first: it names every piece and how to
    check it before a byte is fetched; then any peer supplies any piece in any order, each is verified alone against its
    hash, a restart re-checks what is on disk and fetches only what is missing, and the file is whole when every piece
    checks. Here: the POINT is that manifest (the end state and its pieces, each with its purpose, the interface it
    provides, the interfaces it uses, its inputs and its check); the peers are the agents and the procedures; a piece's
    check is known up front even though its content is not (unlike a torrent hash), and the content hash is recorded when it
    passes. What makes any order possible is that a piece depends on the INTERFACES the manifest declares (names and
    signatures), not on another piece's code.

found:
  # §8.6, read 2026-10-17 from source: most of the machinery exists
  - "the point, partly: lib/phase-plan.js parsePlan — a plan names files, each with exports { name, signature, does }, imports, steps; conditions (the phase's proof). It is per file, not per purpose."
  - "pieces as gates: cortex/core/raid/contract-adapters.js fromPhasePlan — a brick per planned file, the plan's imports as depends_on, a parent 'phase' gate that passes only on its integration."
  - "any order already, partly: independent bricks run at once (routing.contract_concurrency) through the contract scheduler."
  - "verified alone + kept: contract-gates checkpoints { gate, at, hashes, agent, commit } per passed brick; openCheckpoint resumes passed bricks and re-runs STALE ones (inputs changed). Since 0.60.79 the plan persists on the contract, so a restart no longer re-cuts the pieces."
  - "the slice: lib/phase-plan.js contextNote (GW24) ranks a brick's context — definitions it needs first, then signatures — and cuts it to the agent's budget."
  - "procedures: lib/repo-procedures.js (0.60.118) — tool calls kept and replayed; not yet chosen by a piece's kind."
  - "the gap: a brick waits on the bricks whose FILES it imports (depends_on by file), so the order is still a chain; and a brick has no kind beyond its file extension (build:file.js)."

decisions:
  PC0a_what_a_piece_depends_on:
    asked: "may a piece be built before the pieces it uses exist?"
    coder_recommends: >-
      yes, against their declared interface (the manifest's signatures): its brief carries those signatures, never their code.
      A piece waits only when it needs a real value another piece produces (data, a generated file), and that edge is named
      in the manifest. To confirm.
    status: "DECIDED 2026-10-17 by his axioms (applied by the coder) — D8: yes, against declared interfaces (§5.10, §5.14, §3.1) — his answer was \"[No preference]\"; see docs/2026-10-17-decisions-by-the-axioms.spec"
  PC0b_first_kinds:
    asked: "which purposes are the first piece kinds?"
    coder_recommends: "spec_section, function, test, wire (registry/loom), doc. The spec workshop already cuts by section. To confirm."
    status: "DECIDED 2026-10-17 by his axioms (applied by the coder) — D9: spec_section, function, test, wire, doc (§16.4, §0.5) — his answer was \"[No preference]\"; see docs/2026-10-17-decisions-by-the-axioms.spec"
  PC0c_who_cuts:
    asked: "who writes the point (the manifest)?"
    coder_recommends: "Nexus without a model where the phase maps (phase-map-auto, derivePlan), a reasoning agent only where it cannot, and James when he chooses (his control). To confirm."
    status: OPEN

phases:
  PC1_the_point_first:
    status: OPEN
    systems: [core, cortex]
    files: [lib/phase-plan.js, cortex/core/raid/contract-adapters.js, lib/node-schemas/schema.contract]
    depends_on: [PC0b_first_kinds, PC0c_who_cuts]
    does: >-
      The manifest: a contract's end state and every piece, each { id, kind (purpose), provides (interface: names +
      signatures), uses (interfaces it calls, by name), inputs (pointers + hashes), check (by kind), procedure }. Written
      before any piece runs, kept on the .contract (it persists, 0.60.79). parsePlan's per-file plan becomes pieces by
      purpose: a file's functions, its tests and its wiring are separate pieces.
    proof: "a phase's manifest lists pieces of at least three kinds, each with a check, before any agent call"
  PC2_any_order:
    status: OPEN
    systems: [cortex, core]
    files: [cortex/core/raid/contract-adapters.js, cortex/core/raid/contract-gates.js, lib/phase-plan.js]
    depends_on: [PC1_the_point_first, PC0a_what_a_piece_depends_on]
    does: >-
      depends_on by interface, not by file: a piece is ready as soon as the interfaces it uses are DECLARED; its brief carries
      their signatures (GW24's contextNote, signatures only). Only a named data edge makes a piece wait. The scheduler picks
      ready pieces by value: the most-used interfaces first (the torrent's rarest-first, inverted: the pieces most others
      lean on), in parallel up to routing.contract_concurrency.
    proof: "a test piece and the function it tests are built in the reverse order and both pass; a chain of four imports runs as four parallel pieces"
  PC3_verified_alone_resumed_by_recheck:
    status: OPEN
    systems: [cortex, core]
    files: [cortex/core/raid/contract-gates.js, cortex/core/raid/contract-adapters.js]
    depends_on: [PC1_the_point_first]
    does: >-
      Each piece passes its own check (by kind: parses + exports its declared interface; a test runs; a wire resolves in
      loom; a spec section reads in the compiler) and its content hash is recorded on its checkpoint. At a restart or a
      Clear Glass close, Nexus re-checks the pieces on disk against their hashes (the torrent's recheck) and queues only what
      is missing or changed. This is TL2 for builds.
    proof: "kill a build after 3 of 7 pieces; on restart the 3 are re-checked, not rebuilt, and the 4 others run"
  PC4_a_procedure_per_kind:
    status: OPEN
    systems: [core, idearium]
    files: [lib/repo-procedures.js, lib/pipeline-routing.js, lib/step-gates/]
    depends_on: [PC1_the_point_first]
    does: >-
      A piece kind names its procedure: the deterministic steps first (template, compiler, wire from the registry), a model
      tier only for what is left (a local model for a function body against its signature), and its check. Kinds with no
      model step make no model call. Procedures are .procedure files he can edit.
    proof: "a 'wire' piece and a 'doc' piece complete with zero model calls; a 'function' piece goes to a local model with a brief under its budget"
  PC5_control_when_he_chooses:
    status: OPEN
    systems: [idearium]
    files: [lib/repo-inject.js, idearium/api/index.js, idearium/ui/js/code-dock.js]
    depends_on: [PC1_the_point_first]
    does: >-
      Per project and per piece kind: auto (lands when its check passes), review (a proposal for him), manual (he writes it;
      the check still runs). The manifest is editable before it runs. Shown in the dock's Tools panel and the Plan.
    proof: "with 'function: review' and 'doc: auto', a build lands the docs and leaves the functions as proposals"
  EMB1_emerge_writes_the_brick:
    status: "BUILT 0.60.421 — test-emerge-rung 6/6 (the retry tests fail when the failure is not carried); with a real model on his machine, unmeasured"
    origin: >-
      James, 2026-11-06: "emerge, we need to get it coding remember. thats why emerge is important, also the test env, using the test file
      for expectation, the primitive also, then emerge can also verify itself with the compiler." · told most of the loop already exists in
      Idearium (test first TF2, the expectation test TF1, the shadow test env, the failure carried into the retry, verify-first), and asked
      whether Emerge is every brick's language or a rung tried first that falls back to JavaScript (the coder's recommendation): "yes
      basically nexus holds as much complexity as possible, agent tools, context per gate, component registry as the spine so components can
      be dumb. also the retry engine for emerge." Read as the rung first (his "yes" to the recommendation), to confirm.
    depends_on: [VF1_verify_first, EAS2_the_language_through_the_door, CS0_projects_decomposed_into_components]
    files: [idearium/lib/emerge-rung.cjs, idearium/api/index.js, lib/pipeline-routing.js, idearium/ui/settings.html, idearium/cli/route-commands.js, tests/modules/test-emerge-rung.test.js, tests/modules/run-all.js]
    file_roles: "route: idearium/api/index.js; config: lib/pipeline-routing.js (routing.emerge_first); ui: settings.html; command: route-commands.js (system routing emerge_first)"
    does: >-
      Before the agent ladder writes a planned JS file in JavaScript, the Emerge rung tries it in Emerge: the brick's brief (its planned
      exports, its expectation test, the gate's context — Nexus holds the complexity) asks the first rung's agent for Emerge; Emerge's own
      compiler checks it through Emerge's door (node emerge/emerge/cli.js lang-check: line, column and why); a compile error goes into the next
      try word for word (the retry engine for Emerge, bounded); a clean one is built to JavaScript (lang-build --standalone) and the planned
      file becomes a three-line adapter over it (Emerge's runtime, plain exports); the brick's own expectation test (TF1) judges it in the
      shadow, and its failure goes into the next try too. Passing: the .eg source, the built module, the runtime and the adapter land as
      proposals, and the brick is stored as a verified primitive (component-store markTested). Not passing after its tries: said on the run,
      and the JavaScript ladder builds it as before (nothing that works today breaks). routing.emerge_first: prefer (default) | off.
    proof: "test-emerge-rung: a compile error carried into the next try and fixed; a test failure carried; a passing brick's adapter required by its expectation test; off and fallback leave the ladder unchanged; Emerge reached only through its command line"

  EMB2_ollama_writes_emerge_for_the_pipeline:
    status: OPEN
    depends_on: [EMB1_emerge_writes_the_brick]
    james: '"like the pipeline can build all of this if we get ollama working with emerge and the pipeline" (2026-11-13) · "we have ollama now. lets leverage that. test, benchmark"'
    files: [idearium/lib/emerge-rung.cjs, idearium/api/index.js, emerge/emerge/lang/cie/self.eg, emerge/bench/bench.js, emerge/bench/chunks.js, tests/modules/test-emerge-rung.test.js]
    does: >-
      So the pipeline, on his Ollama, builds the phases that are now written in Emerge. Found 2026-11-13: (1) the Emerge rung (EMB1) fires only
      for a NEW planned .js file; the phases plan .eg files directly now (cos/census/graph.eg, cos/pipeline/contract.eg), and a planned .eg file
      goes to the plain ladder: written by an agent as text, never checked by Emerge's compiler or run by its own .test.eg. (2) The card that
      teaches a model Emerge (CARD in emerge-rung.cjs) predates use, on/wire, and the file, folder and process primitives, and says "No
      imports": a model cannot write today's .eg from it. (3) Emerge's benchmark asks Ollama already (bench.js llm, chunks.js llm) and no real
      model has run it. Slices:
        a. measure first: Emerge's two benchmarks on his installed Ollama models, reported per model (which can write Emerge, at what chunk
           size); his run (the sandbox cannot reach Ollama). The numbers decide the rung's first model and chunking.
        b. the card generated from Emerge's own map of itself (self.eg observe: every primitive, its arity), so it cannot fall behind the
           language again; the syntax lines kept, "No imports" replaced by `use`.
        c. the rung for a planned .eg file: written in Emerge, checked by its compiler (lang-check), retried with what failed, its planned
           .test.eg run (eg test); only the .eg lands (no JS adapter).
        d. the remaining CS11 groups (B-F) and PC12 slices (b-d) filed as pipeline requests, one per slice, built by the pipeline.
    proof: "a: a table per model from the real runs; b: the card names every primitive self.eg finds; c: a fixture phase planning one .eg with a .test.eg is built by a stand-in model through the rung (a wrong try's compiler error goes into the next try) and lands only the .eg; d: a slice built by the pipeline"
    axioms: "§17.13 (a missing capability is built into Emerge: the card from Emerge's own map), §8.6 (the rung, the benchmark and self.eg exist), his order (the pipeline builds the rest)"
  EMB4_torrent_pieces:
    status: OPEN
    depends_on: [EMB3_the_autocorrect, EMB6_the_end_state_first]
    james: '"I''m not selling a model. It was supposed to be this way. Like torrents in a magnet link. The pieces always save. the torrent style way of generating. Like litterally can''t be broken own enough, is how each word in relation to its next rate you know the compiler works. It''s fine component in relation to its next. The traversal. Every step can be broken down using end state first and a dag. Like nothing too small as long as it''s persistent. Using my framework. Dynamically expanding and contracting." (2026-11-23)'
    files: [idearium/lib/emerge-rung.cjs, idearium/lib/gaps.eg, idearium/lib/eg-build/gaps, idearium/lib/test/gaps.test.eg, idearium/lib/autocorrect.eg, cos/build/emerge-build.js, tests/modules/test-emerge-rung.test.js]
    does: >-
      A build is a torrent of pieces. Each piece is a gap file on disk; a passed piece is never asked again: the next run takes it and makes only what is missing.
      Every answer is first repaired by autocorrect (EMB3, written by the 3b), so a habit with one known fix never costs a try. A piece that will not fill splits into smaller pieces (expanding); pieces that pass compose back into the one that asked for them (contracting). A repeated refusal splits, it does not climb to a bigger model.
      Slice a (now): reuse, repair, split on repeat. Slice b: a phase split from its end state into a DAG of pieces by Nexus, each with its own examples, his framework per gate, so no hand split is needed.
    proof: "a second run of a passed phase asks no model; a refused !x is repaired before the compiler; a repeated body links a smaller piece; slice b: a phase not split by hand builds on the 3b"
    axioms: "§0.3 nothing lost, persistence (his 2026-11-14), §8.6 reuse, §14.4 bounded"
    expanded_2026_12_03_a_kept_piece_passes_todays_gates:
      james: '"Yes. Then get the pipeline buildin" (2026-12-03, after the rung moved into COS, PC33 slice 2)'
      found: >-
        EMB3 in COS's build held at 74 of 92 pieces, 1,198 tries on fix_outside. Not the model: pieces kept from runs before today's gates were
        taken from disk as passed, "never asked again": helpers named join and push that call themselves (every join(...) overflowed the stack:
        "main.eg:200: stack overflow"), helpers that only rename their parent (fix_outside_helper, fix_code_helper), fix_code carrying its own
        example's texts (return replace_all(t, "x = y; x = z;", "x = y; x = z")). And 232 tries had the agent tools' own error ("[agent-tools]
        exceeded maxIterations without a final answer") taken as the body; 280 were empty.
      does: >-
        A piece taken from disk passes today's deterministic gates first (gaps.eg may_name, adds_meaning for helpers, copies_examples, the new
        hardcodes, self_defeating); one that does not is reopened, the reason written on its gap file (kept, every attempt with it), and made
        again (cos/build/rung.cjs _reopen). The tool loop's error is no answer, never a body. hardcodes (cos/build/gaps.eg) also gates every new
        try before it compiles. "Never asked again" now means: never asked again while it still passes the gates.
      files: [cos/build/rung.cjs, cos/build/gaps.eg, cos/build/eg-build/rung/gaps, cos/build/test/gaps.test.eg]
      proof: "gaps.test.eg 23/23 (hardcodes, may_name on join/push); test-cos-rung 14/14; EMB3 rebuilt in COS after the change (the run's rows)"
  EMB5_trials_start_at_raid:
    status: OPEN
    depends_on: [EMB4_torrent_pieces, AC13_intent_routes_to_ids]
    expands: [T13]
    james: '"where the trials run. like raid creates the beginning of the pipeline. like all inputs go to raid. the hub. the routes to each system dynamically, non linear." (2026-11-23) · "nexus is a way to test what i can. its a lab, like my mind is." (2026-11-23)'
    files: [cos/ui/lab, cos/manager/server.js, cos/manager/contract.json, cos/build/emerge-build.js, cortex/boot.js, cortex/core/raid, idearium/cli/route-commands.js]
    does: >-
      The Lab is where trials run, not only where they are seen. A trial (a phase to build, a prediction to test) is one input, and every input goes to RAID first: RAID opens the request, which is the root of its pipeline (T13), and routes each step to the system that does it (the COS builder, Idearium, the Ollama system), chosen per step, not in a fixed line. A step that fails or splits sends its new pieces back through RAID.
      Each step, its system, its model calls and its result are the trial's record, shown in the Lab as it happens, and every trial is graded in the proof (A to Failed). Nothing reaches a system except through its route.
    proof: "a trial started from the Lab appears as a RAID request, its steps land on at least two systems through their routes, and its result and grade show in the Lab without a command line"
    axioms: "§5.9-§5.16 sovereignty, routes only; §10.3 one hub; persistence (his 2026-11-14)"
  EMB6_the_end_state_first:
    status: OPEN
    depends_on: [EMB3_the_autocorrect]
    expanded_2026_11_23_frames: 'his: "Using schemas, templates, and schematics or specs. For reusable structure. That''s one thing nexus was supposed to be doing. Like anything deterministic, reusable, maintains the architecture and structure." A parameter with a schema (named beside it in its file, or a node type of its name) gets lib/node-schemas.js frame(type): the structure from the schema, holes for the 3b. Measured: 0 of 25 without, 2 of 2 first try with.'
    expanded_2026_11_23_record: 'his: "Yes, record from code". Where the file exists the 3b writes only the calls; the code answers; a refusal and the stuck function''s code (and the private helpers it calls) are the next try''s lesson.'
    expanded_2026_11_23_split: >-
      His words: "yes dynamic chunking. using the agent tools like decomposition. like idearium. just do everything you can to get the 3b capable
      of coding emerge, injecting things up stream, nexus has the tools". RAID's own splitter (cortex/core/raid/contract-gates.js shouldSplit:
      split after two failures, never into the same pieces, bounded depth) has no route COS may call, so its rule is applied in the COS builder:
      a function whose calls fail twice splits into its required parameters, one piece each, each a saved piece checked by running the code
      (a piece passes when the code answers something it has not answered before). The pieces compose back into one call, checked as any other.
      Upstream: a piece's prompt opens with the shape the code itself named in its refusal (for example "chain must be { id, steps:[...] }").
    james: '"Every step can be broken down using end state first and a dag." (2026-11-23) · asked who writes each phase''s end state (the 3b with his approval, or the coder), he chose: "The 3b, I approve" (2026-11-23)'
    found: "2026-11-23, measured before any splitter run: lib/build-queue.js gives 289 buildable phases and none has examples, so the COS builder (plan, then test from examples, then the rung) can take none of them. The missing rung is the first: the end state."
    files: [cos/build/emerge-build.js, lib/node-schemas.js, cos/manager/server.js, cos/manager/contract.json, cos/ui/lab, idearium/cli/route-commands.js]
    does: >-
      Before any code, a phase gets its end state: examples, each 'call(args) == expected', the form lib/test-first.js already turns into a test with no model.
      The 3b writes them from the phase's own words (does, proof) and the signatures its plan gives; nothing else is in its prompt. Every answer is saved first (a piece on disk), then checked by what Nexus already has: test-first's examplesFrom keeps only well-formed lines, each call must be a planned export, fromExamples must give a test that parses, and contradictions() refuses a call expected two ways.
      The checked examples wait for him in the Lab. He accepts or rejects each; only accepted examples are written into the phase's map, and only then can the builder take the phase. A model never grades its own end state: his yes does.
    proof: "on the first three phases of the build queue whose words give signatures (rule fixed before the run: GW1_the_baton, GWK1_the_walker_and_chain_schema, OS1_every_run_on_one_surface), the 3b alone, no hand edit, gives at least 3 checked examples for at least 2 of the 3; each answer and check is on disk; prediction registered 2026-11-23 before the run"
    axioms: "end state first (his framework); persistence (his 2026-11-14); §8.6 reuse; Claude last (his, Nexus is for small models)"
  EMB7_code_frames:
    status: OPEN
    depends_on: [EMB6_the_end_state_first]
    james: '"Using schemas, templates, and schematics or specs. For reusable structure. That''s one thing nexus was supposed to be doing. Like anything deterministic, reusable, maintains the architecture and structure." (2026-11-23) · "Make sure you follow the claude.md. Pipeline first. Once it can begin to build nexus, from the inside out." (2026-11-23)'
    found: "2026-11-23 (EMB6): the 3b fills structure well and invents it badly: 0 of 25 without a frame, 2 of 2 first try with one. The rung already gives the module's frame (its skeleton, 0.60.607); a body is still written free. CIE's synth.eg has rung 2, templates whose every hole is one expression, with one template (fail_fast_scan) and holes filled by hand. Emerge's lang-synth runs it, no model."
    files: [emerge/emerge/lang/cie/synth.eg, emerge/emerge/cli.js, idearium/lib/emerge-rung.cjs, tests/modules/test-emerge-rung.test.js]
    does: >-
      Before a gap's body is asked for free, the 3b is given CIE's templates: the common shapes of a body, written once in Emerge (map a list,
      keep some items, fold, find the first, change one item, refuse then compute, walk a text). It picks one and writes each hole as one
      expression. Emerge renders it (lang-synth, the same holes give the same bytes) and its compiler checks it, as any body. A template that
      does not fit, or does not compile, falls back to the free body, so nothing that worked before is lost. The chosen template and its holes are
      kept in the gap's file, a piece like any other. The CLI takes structured arguments as one --json flag, so a command's array argument
      (lang-synth's units) can be given from the command line.
    proof: "prediction registered 2026-11-23 before the run: EMB3 (autocorrect, 13 functions) rebuilt from nothing on the 3b alone, once with templates and once without, the same ladder (3b only) and tries; with templates it takes fewer model calls to pass every gap than without. Measured from each run's gap files."
    axioms: "§8.6 reuse (CIE's own rung 2, Emerge's own door); deterministic first; persistence (his 2026-11-14); Claude last"
  EMB8_the_contract_at_every_level:
    status: OPEN
    depends_on: [EMB6_the_end_state_first]
    expanded_2026_11_24_small_gates: >-
      His words: "why so long? aren't the gates for each function supposed to reduce that? like gates only hold what is absolutely needed, and
      then can use the agent and repo tools to reference the map, contract, raid compartment worksurface, context, etc." · "Also the test file
      needs to be made first, conditions, and dependencies, prerequisites, need to shape expectations I feel like. Bidirectional causal chaining."
      (2026-11-24). Measured: replace_all's brief was 4,519 to 6,390 characters; what it needs (its signature and its contract) is 169. Each gate's
      brief now holds only: the piece's own function and contract, the signatures (never the bodies) of the functions already in the module, the
      lines of the Emerge card its examples call for (chosen by what the examples hold: text, lists, maps), and the last refusal's reason. The map,
      the module, the RAID contract and the work surface stay where they are, by reference. Reading, the coder's, to confirm: bidirectional causal
      chaining is the test file first, its conditions flowing down to each piece (a caller's expectation says what each function it calls must
      return) and each piece's prerequisites flowing up (what it may call, what it needs first); the next slice derives a helper's examples from
      the module test, not only from existing code.
    james: '"component. like look at the component registry. like its all here. look at the architecture spec and genasis" · asked whether to apply THE_CONTRACT_JOINS_THEM (genesis 1.6.0, proposed 2026-11-14, mapped, never applied): "yes like constraints, need to be acknowledged also. my framework does all of this. at every level across any domain" · "the primitives are the boundaries for the structure. Anything that can''t be changed without changing the shape of the structure. The dag should create the expectations. Create the check list. Pre-req is for prerequisites for understanding requests before starting. Using my framework." · "Pipeline. Pipeline. Pipeline. As simple as possible." (2026-11-23)'
    found: "2026-11-23: the 3b fills a piece well when the piece carries its own end state and copies when it does not (EMB6, EMB7: add_kind, given only its name, copied the Emerge card in every try). The component is already the agnostic block, the same at every level (genesis: 'nexus is recursive ... the same architecture on every level'; BEHAVIOR_IS_THE_COMPONENT: same input, same output). Its schema says what it is for, its capabilities, hooks and consumers, but not what it returns: THE_CONTRACT_JOINS_THEM was the missing field."
    reading: "the coder's, to confirm: one contract block, the same on a system, a module, a component and a hook (one function, a direct in-hook): signature (the values it accepts), examples (input → output), constraints (each acknowledged: an invariant, the shape that cannot change; a boundary, a range; a rule; a resource), and its depends_on, read from the wires. A level whose contract is missing is the next thing to map; a leaf with a contract is what the 3b fills."
    files: [idearium/spec-engine/templates/system/schemas/schema.component, idearium/spec-engine/templates/system/schemas/schema.hook, idearium/spec-engine/templates/genesis.spec, cos/build/emerge-build.js, idearium/lib/emerge-rung.cjs, tests/modules/test-emerge-rung.test.js, cos/build/steps.eg, cos/build/eg-build/steps.js, cos/build/test/steps.test.eg, cos/automation/constraints.eg, cos/pipeline/types/build-read.gatetype, cos/pipeline/types/build-plan.gatetype, cos/pipeline/types/build-pieces.gatetype, cos/pipeline/types/build-defined.gatetype, cos/pipeline/types/build-constraints.gatetype, cos/pipeline/index.js, cos/manager/server.js, cos/manager/contract.json, idearium/cli/route-commands.js, cos/build/ways.eg, cos/build/eg-build/ways.js, cos/build/test/ways.test.eg, cos/build/build-phase.js, cos/automation/pipeline.js, cortex/self-heal/failure-intake.js, cortex/boot.js, cortex/registry-components.js]
    does: >-
      THE_CONTRACT_JOINS_THEM applied. The component and hook schemas gain one field, contract: { signature, examples, constraints }. The same
      block at every level, so the pipeline reads any system, module, component or function one way. The pipeline walks down until every piece
      has its contract, then the 3b fills the pieces, each brief carrying that piece's own examples and constraints, and passed pieces compose
      back up. Where code exists, a piece's examples are recorded by running it (EMB6); otherwise they are written when that level is mapped,
      and he approves them. First slice: the schema field; the builder records each function's examples against the built module (its Emerge
      twin when the planned file is only an adapter); the rung gives each gap its own examples and constraints.
    proof: "prediction registered 2026-11-23 before the run: add_kind (EMB3), the one piece the 3b could not fill from its name alone (14 refused tries, the Emerge card copied in every one), passes on the 3b once its brief carries its own recorded examples, with no hand-written description."
    expanded_2026_12_01_a_gate_after_each_step: >-
      James, 2026-12-01: "thats the point of the dag. idearium pipeline. like each step should be mapped out, phased, in steps, etc. like it
      shouldn't be bline" · "continue. yes, like it shouldn't contintinue without solving soft, constraints and hard ones when applicable.
      iterative action only" · the same day: "It should be branching off to fix anything red before moving on. Like errors or problems or
      constraints, should be fixed before progressing."
      Found: the builder checked its result only at the end (the examples test, then the landing gate, 0.60.666+), so a miss surfaced a whole
      ladder of models later: RQ1's reader saw 5 of 9 examples and every rung was refused "missing: view" 30 minutes on; the next rebuild
      tested a module whose move was blocked after 3,518 tries, three rounds a rung, the same way each time; and with no model reachable the
      rung reported "every gap passed" for a skeleton of four "return null" (§1.2, §1.3).
      Built (cos/build/steps.eg, Emerge, no model): a gate after each step, each a constraint in HN7's form, decided by HN7's own check
      (cos/automation/constraints.eg); a red gate stops the step there with its reason as a row, and where a function is to blame the round heals
      that function and goes again (iterative), never testing around it:
        1. read: the examples read equal the examples the phase lists (counted from the map's own lines; a comment between them is no end)
        2. plan: the plan holds every function the examples call and every one the phase requires
        4. pieces: every planned function has a piece that passed in the gap store (a skeleton's empty body is never a built function)
        3. defined: every name a function calls is written in the module, a parameter, or one of Emerge's builtins
        then the phase's own constraints, soft and hard, in HN7's form, before the landing gate; one written as words is said, not counted.
      Not done here: a red piece healed the same way again (move's 3,518 tries) is PC40a's "never the same way twice".
    proof_2026_12_01: "cos/build/test/steps.test.eg passes (11 with HN7's); on the real RQ1 map the builder rows read 9 of 9 and the plan with view; with no model reachable it stops at pieces naming all four functions never built, not at a test of four return null; on RQ1's real gap store the pieces gate says 'move (blocked)'"
    corrected_2026_12_01_gates_are_options: >-
      James, 2026-12-01, on 0.60.668: "that should be a gate condition option. not hardcoded. faults and failure modes are first priority data,
      have been from the start, raid is the reasoning system also, which the models should have access to or they can talk to copilot. need the
      pipeline capable of building itself. the gates are supposed to be the most intelligent part. also the goal is to get copilot as capable as
      nexus is. like the system works for copilot and copilot understands nexus."
      0.60.668 decided each step in the builder's own code. Now the builder only measures (cos/build/steps.eg); each step's gate is a COS gate
      type, data he edits or replaces (PC5, PC32): shipped build-read, build-plan, build-pieces, build-defined, build-constraints
      (cos/pipeline/types/), chosen per step (--gates, or the phase's own gates: map; "none" skips one, said). COS decides it for real through
      POST /api/cos/gates/decide (command cos gate-decide): closed files its fault with Cortex first (POST /api/failure-modes, a named fault
      class), the same reason twice is a gap that files again and holds, never healed the same way again (PC40a's way is next). A gate decided
      outside a request keeps its own node file (<COS data>/pipeline/gates/<pipeline>/<step>.gate: its context and every verdict), his
      2026-12-01 rule that each gate holds its own history (PC43).
      Open, mapped elsewhere, not done here: RAID reasoning on a closed gate (a gate's asks can name RAID's route; which route is RAID's to give),
      the models reaching RAID or Co-pilot (RQ10, PC29), Co-pilot as capable as Nexus (PC29).
    proof_2026_12_01_b: "the five types load in COS (GET /api/cos/gate-types); decided by COS's own door on the real types: read open, pieces closed with its fault filed in Cortex (200), the same red again a gap, filed again and held; the gate's node file holds both verdicts and streak 2; with the decide route not yet live, the builder stops at its first gate and says so"
    expanded_2026_12_02_ways_and_methods: >-
      James, 2026-12-02, asked whether a new way past a gap comes next: "yes and i want the method listed when they solve a problem with my
      framework methods, a agent tool or a system."
      The ways past a gap are data on the gate type (build-pieces.gatetype, build-defined.gatetype ways:, his to reorder): each of his framework's
      steps first (innovation-toolkit: priming, gap, constraints, reframe, leverage, outside-box, sandbox, outside-mind, hostile), then the
      models (strong-readers, fresh-plan, top-model). The next way not tried is Emerge's choice (cos/build/ways.eg next_way; PC40a's "never the
      same way twice"), read by build-phase.js from his own copy of the type in COS's data first. A framework way hands the build its method
      (--method <framework>:<step>, resolved by COS's method.eg): the step's text reaches the heal's diagnosis and every piece's context.
      What solved it is listed (ways.eg methods_of): the way (framework step, tool, system, model), the agent tools the models used (from the
      tool door's log), the systems, the models that wrote the passed pieces. A gate that opens after it was closed or a gap keeps the solution in
      its own node (the step's own words for the problem, the methods, when), and Cortex marks the fault solved with those methods
      (POST /api/failure-modes/solved, its one writer, a new route in its registry). The build's record gets a solved row when it lands.
      Not done: a system way that asks RAID to reason (RAID names no reasoning route today); the six test faults of 2026-12-01/02 in Cortex.
    proof_2026_12_02: "cos/build/test/ways.test.eg 3 of 3; COS's door: the pieces gate closed on move (fault filed, 200), then open with the reframe way → its node keeps 'problem: 1 of 4 planned functions not built: move (blocked); solved by framework innovation-toolkit:reframe, tool read_file, tool search_code, model …3b'; the builder on RQ1 takes --way and --method (the reframe text resolved), a method COS lacks refused by name; Cortex's solved route live after Cortex restarts"
    expanded_2026_12_02_where_the_failure_lies: >-
      James, 2026-12-02, asked why the faults go to Cortex: "yes, or where the failure lies. if a system is down and causes a failure mode, it
      needs to be included in the failuremode log. rfr2 is meant to track the cause and the effect, same with warp 2."
      Read as: Cortex keeps the books (his 2026-11-09 rule), and each failure says where it lies. A failure mode now carries its cause
      ({ system, kind: down | refused | error, why }: the system that was down, declared by the reporter from what it saw, RFR2's C-1, never
      inferred) and its effect ({ system, where }: where it showed), and liesIn: the cause's system, else the reporter's
      (cortex/self-heal/failure-intake.js, its one writer; the same failure again keeps each cause it had). A build gate's fault carries the
      cause its step saw (COS's door adds the effect: COS, the step); the builder declares the model server down when waking it fails; COS not
      deciding a gate is filed by the builder straight with Cortex, its cause COS.
      Open: each cause → effect as an RFR2 edge (Intelligence's kernel takes bus events with causedBy, and Intelligence is declared, not
      running); WARP 2's layer above (his); keeping each fault in the data of the system where it lies (IM6, Cortex keeping the catalog) is the
      reading to confirm with him.
    proof_2026_12_02_b: "after Cortex and COS restart: a gate fault from a build that saw the model server down lies in ollama-bridge, its effect the step in COS; a gate COS did not decide is filed by the builder with COS as its cause"
    expanded_2026_12_02_the_gate_is_the_context:
      james: '"okay so when it requests data should be injected into the gate not the model. then it can be used to as a external context storage. we can use the gap field to filter the data, or use raid signal to noise filter to use a mulidimential field to filter out irrevelant data from the context also, and use dynamic context allocation per gate. we have the tools for this. we can also break down the information, we can also have it parse the data piece by piece using analysis and have it build a mental model to learn the context  in relation to how it understands to reduce context limits" (2026-12-02)'
      found: >-
        RQ2's build, 2026-12-02 (cbuild-beef1671): every tool run asked of the 3b was 4,109 to 4,226 tokens against the model server's 4,096
        (set back from 12,288 on 2026-11-30 for memory), so each fell back to a plain ask: the 3b never had the tools. The tool loop runs inside
        the model server's job (POST /api/jobs/tools, discover mode): every tool's description and every tool result (up to 2,500 characters
        each) goes into the model's own prompt.
      does: >-
        The gate is the model's external context. What a model asks for (a tool's result, a file, the map, the contract, the work surface) is
        put into the gate's own node (its context, PC31's lease), never straight into the prompt; the gate chooses what enters the prompt within
        the model's budget (its context size, less room for the answer: dynamic allocation per gate), by relevance: the gap field (lib/gap-field.js)
        and RAID's signal-to-noise filter (cortex/core/raid/snr-filter.js; RQ3 to RQ5's multidimensional field) leave out what is irrelevant;
        only the tools the piece needs are described. What does not fit is broken down and read piece by piece (EMB9, the analysis), each piece
        folded into the gate's model of the context (what it has understood, short), which is what the next ask carries instead of the raw text.
      reuse: "PC31 (each gate holds its slice), EMB8 2026-11-24 (only what the piece needs, the rest by reference), EMB9 (break down by the gap field), RAID's SNR pre-gate, RQ3-RQ5, the gate nodes of 0.60.669 (COS data, pipeline/gates/)"
      first_slice: "the budget, pure Emerge (cos/build/context.eg): given the model's context size, the answer's room and the gate's items each with its size and relevance, choose what enters the prompt and keep the rest in the gate by reference; the tool list cut to the tools the piece needs. Then the tool loop's results land in the gate's node instead of the prompt."
      to_confirm: "the mental model's form (a running summary the gate keeps, or a node graph of what it understood); which filter decides first (the gap field or RAID's SNR)"
      why: >-
        James, 2026-12-02: "this is also so it can learn how the agent learns so nexus can learn to optimize and bridge. this is a non-linear
        adaptive agnostic system that builds linearly. this should greatly improve the capabiliy for neux" · then, correcting it: "i meant the
        modeszl'" (the models, not the agents: how each model learns). So the gate keeps, per ask: what the
        model asked for, what the gate gave it (and left out, and why), what the model understood (its model of the context), and whether the
        piece then passed. That record is how Nexus learns how each model learns: which context, filter and allocation let a small model pass,
        kept for the routing to optimize and for the bridge (OL10's training ledger: the verified attempts; §15.3 learning is cumulative, §14.5
        the ledger is the learning system). Non-linear and adaptive in what each gate chooses, linear in how the build proceeds: one gate after
        another, each met before the next.
      settled_2026_12_02: >-
        James, 2026-12-02, asked whether "a model per node" means a session record per node or a model loaded per node, answered "Yes" to the
        recommended reading (a session per node: each node's record, keyed by its uuid and node id, holds its context window, its persistent
        memory, the analysis pieces that landed in it, its tasks and its work surface; any model takes the node up by reading it, none holds it),
        with the architecture he agrees with: the context compiler (deduplication, conflict detection, token budgeting, context assembly) between
        the memory and the model, progressive retrieval ("start with a small amount of relevant information, let the model identify what else it
        needs, retrieve that information and continue"), and memory write-back (new observations, decisions, results, provenance, state changes).
        The design question he keeps: "Can the system preserve the full structure of a task across arbitrarily many interactions while only
        exposing the portion necessary for each inference?" Built so far toward it: the budget (cos/build/context.eg) and the gate's tools fitted
        to it (2026-12-02). Next: the tool loop run by the gate so each answer is written back to the node, not the prompt.
    axioms: "THE_CONTRACT_JOINS_THEM, BEHAVIOR_IS_THE_COMPONENT (genesis 1.6.0, his); §8.6 reuse; deterministic first; persistence (his 2026-11-14)"
  EMB9_break_down_before_climbing:
    status: OPEN
    depends_on: [EMB8_the_contract_at_every_level]
    files: [idearium/lib/emerge-rung.cjs, idearium/lib/gaps.eg, lib/gap-field.js]
    origin: >-
      His words (2026-11-24): "yeah always break it down. i told you that. as retry logic before escalating." · "don't try a new model until its
      been broken down as much as possible. this is going to be agnostic, so think of how huge that is." · "maybe multidimential field, that has
      to be met. like the gap field. like before it loses its meaning. or one function per gate."
    does: >-
      A gap that fails is broken down on the same model before any other model is tried, as far as it can go. Slice a (built 2026-11-24): the
      bound counts the helpers a module has linked in, not its own functions (a 13-function module was held at 8 and climbed the ladder without
      breaking anything down), and a gap may go 4 deep, not 2. Slice b (open): the stop is a field, not a number: a piece is broken down while
      every dimension of the field still holds for each part (it keeps its meaning: its contract, its examples, its place in the DAG), and stops at
      one function per gate or where a further split would lose the meaning. The field is the gap field's (lib/gap-field.js), made agnostic: the
      same test for any model, any provider, any kind of piece.
    expanded_2026_11_24_the_3b_alone: >-
      His words: "3b needs to do it's pices use nexus' systems and agent tools to outsource the reasoning, memory, and intelligence. if the 3b
      fails, need to fix it. no escalation until we know its possible or not." · "i dont see any reason why breaking it down would hit a limit.
      there isn't really an end to increments. or layers of fractals." Built: no count stops a breakdown (it stops where no new smaller piece can
      be named, or it loops); the 3b is asked again, told the names already taken, before a piece is given up; the build runs as COS pipeline
      "Build a phase (self-repairing)" (script build-phase.js in COS's scripts folder) on the 3b alone, each round resuming from the gap files
      until the module passes or a round makes no progress. Open: the 3b's reasoning, memory and intelligence outsourced to Nexus (RAID's
      context by id, the node index of gaps unstuck before, Pillar's components, the intelligence system's lessons), each a tool its gate can
      ask; a 3b failure is a fault of the system to fix, not a reason to climb.
    proof: "a function that failed on the 3b and climbed to the 16b in run cbuild-mwv6i9p5 (fix_equal) is broken down on the 3b first, each break shown in its .gap record, before any other model is asked"
    axioms: "§14.4 bounded (the bound kept, counted on what is added); deterministic and cheapest first (RL_D3, his economy); persistence (each break a node on disk)"
    expanded_2026_12_03_a_helper_needs_a_contract: >-
      His 2026-12-03: "Build #2 now" (rank 2 of thread T22, Leverage 15.3: "a helper is a gap only with a signature and an example (a name
      from a failing try re-asks the parent instead)"). Found in the last 60 builds: 82 of 88 holds were two helpers, is_even (46) and
      find_in_list (36), named by a failing try of fix_outside with no parameters and no examples (signature is_even()); is_even then "passed"
      on compile alone with its parent's body. The rule, in Emerge (cos/build/gaps.eg may_open): a helper becomes a gap only with a parameter,
      a sentence of three words or more, and an example that calls it (name(args) == value). A name a failing try called is no longer linked
      by itself: it goes to the namer's question as the name the try wanted, and the answer must carry its example; one without is refused
      (stage 'contract') and the gap takes the next way. The example becomes the helper's contract, so it is run, not only compiled. A helper
      kept on disk from before with no example is reopened (_reopen).
    files_2026_12_03: [cos/build/gaps.eg, cos/build/test/gaps.test.eg, cos/build/rung.cjs, cos/build/eg-build/rung/gaps/]
  EMB3_the_autocorrect:
    expanded_2026_11_29_aware_of_emerge: >-
      His 2026-11-29: "Could use the autocorrect. Like the system could be aware of the emerge. Like the traversal of each primitive to the
      next. Could also use my framework. Multidimential field, oh warp 2 right?" Done the same day: de_rust (the 3b wrote Rust on PC38's
      changes: let mut, List::new(), &mut, .clone() read back as Emerge, the fix said as foreign:rust). Mapped, not built, the coder's
      reading for him to confirm: Emerge's grammar as a graph of its primitives (emerge/emerge/lang/MAP.md), each with what may follow it; a
      body is a walk through that graph, and the first step off it is where the fix goes. With WARP 2, each body is a point in a field whose
      dimensions are those primitives and the examples it holds, and the distance from the nearest body that passes says which fix to try
      first.
    # roadmap edit 2026-11-20: OPEN -> IN PROGRESS 2026-11-20.
    # 2026-11-23: IN PROGRESS -> BUILT 0.60.642 (the 3b in small pieces; its 10 examples pass; see the addenda below)
    status_previous: "IN PROGRESS 2026-11-20."
    status: "BUILT 0.60.642"
    depends_on: [EMB1_emerge_writes_the_brick]   # the rung it is built through (BUILT); corrected 2026-11-20 from EMB2, which is open and which the module does not need
    james: '"like autocorrect" (2026-11-20) · "do it. prove it" (2026-11-20, the first real phase built by the local-model ladder through the ▶ build)'
    files: [idearium/lib/autocorrect.js, idearium/lib/test/autocorrect.test.js]
    does: >-
      A pure module: autocorrect(body: string) -> { body: string, fixes: list } rewrites, in a body a small model wrote, the JavaScript habits Emerge's
      compiler refuses and that have exactly one known fix: "!x" becomes "not x" (but "!=" stays), "&&" becomes "and", "||" becomes "or", "===" becomes
      "==", "!==" becomes "!=", and a semicolon at the end of a line is removed. Text inside double quotes is left as it is. fixes names each rewrite
      made, once per kind, in the order met. A body with none of them comes back unchanged with fixes empty. Built by the pipeline: the ▶ build,
      the planner on Ollama, the Emerge rung's ladder (3b, DeepSeek 16b, 30b), nothing outside his PC.
    proof: "its test, planned first: each rewrite, a string left alone, != left alone, an unchanged body with no fixes; built by the ▶ build with every file written by an Ollama model"
    # 0.60.624 — the exact behaviour, so the test is written from it with no model (his "deterministic first"; the 2026-11-20 runs: each model
    # invented its own fixes format and DeepSeek's test contradicted itself). fixes are the kinds, each once, in the order met: "!", "&&", "||",
    # "===", "!==", ";".
    examples:
      - 'autocorrect("let x = 1") == { body: "let x = 1", fixes: [] }'
      - 'autocorrect("if !x { y }") == { body: "if not x { y }", fixes: ["!"] }'
      - 'autocorrect("a != b") == { body: "a != b", fixes: [] }'
      - 'autocorrect("a && b") == { body: "a and b", fixes: ["&&"] }'
      - 'autocorrect("a || b") == { body: "a or b", fixes: ["||"] }'
      - 'autocorrect("a === b") == { body: "a == b", fixes: ["==="] }'
      - 'autocorrect("a !== b") == { body: "a != b", fixes: ["!=="] }'
      - 'autocorrect("let x = 1;") == { body: "let x = 1", fixes: [";"] }'
      - 'autocorrect("a && !b;") == { body: "a and not b", fixes: ["&&", "!", ";"] }'
      - 'autocorrect("say \"a && b\"") == { body: "say \"a && b\"", fixes: [] }'
    axioms: "§17.13 (in Emerge, through the rung), deterministic first (his 2026-10-13 order: a parser before any model), §8.6 (the HINTS table in gaps.eg names these refusals)"
  EMB10_the_engine_decisions_in_emerge:
    status: OPEN
    depends_on: [EMB3_the_autocorrect]   # built through the same rung, the same way
    james: '"i want everything written in emerge." · "no js" · "use the pipeline to replace it" (2026-11-24, of the JavaScript the coder added in 0.60.648-650)'
    files: [inference/lib/engine-plan.js, inference/lib/test/engine-plan.test.js]
    does: >-
      A pure module, the decisions the bridge's JavaScript made about the model server's engines (0.60.648-650), so they live in Emerge and
      the JavaScript that made them can be removed: served_by(models: string, file: string) -> bool is true when the engine's model list
      (its /v1/models text, read as text: never parsed) contains the file's name anywhere in it, or is empty; next_act(s: map) -> string takes { healthy, serves, asked }
      and says "use" (healthy and serving this model), "refuse" (healthy but another model), "start" (not healthy, COS not yet asked) or
      "wait" (not healthy, asked); new_names(known: list, fresh: list) -> list is the names in fresh that known lacks, in fresh's order;
      sse_text(line: string) -> map reads one line of an engine's stream: "data: [DONE]" is { text: "", done: true }; "data: {json}" gives the
      content of choices[0].delta (empty when none) and done false; any other line is { text: "", done: false }.
      Built by the pipeline (COS › Automation, "Build a phase (self-repairing)"), on the local models. The network calls that use these are
      the next phase: Emerge has no HTTP yet (a capability to build into Emerge, said 2026-11-24).
    proof: "its test, from these examples, planned first with no model; built by the pipeline with every Emerge line written by a local model"
    examples:
      - 'served_by("{\"data\":[{\"id\":\"C:/m/blobs/sha256-938ca13d\"}]}", "sha256-938ca13d") == true'
      - 'served_by("{\"data\":[{\"id\":\"C:/m/blobs/sha256-938ca13d\"}]}", "sha256-84d55217") == false'
      - 'served_by("", "sha256-84d55217") == true'
      - 'next_act({ healthy: true, serves: true, asked: false }) == "use"'
      - 'next_act({ healthy: true, serves: false, asked: false }) == "refuse"'
      - 'next_act({ healthy: false, serves: false, asked: false }) == "start"'
      - 'next_act({ healthy: false, serves: false, asked: true }) == "wait"'
      - 'new_names(["a", "b"], ["b", "c", "d"]) == ["c", "d"]'
      - 'new_names([], ["x"]) == ["x"]'
      - 'new_names(["x"], ["x"]) == []'
      - 'sse_text("data: [DONE]") == { text: "", done: true }'
      - 'sse_text("data: {\"choices\":[{\"delta\":{\"content\":\"hi\"}}]}") == { text: "hi", done: false }'
      - 'sse_text("data: {\"choices\":[{\"delta\":{}}]}") == { text: "", done: false }'
      - 'sse_text(": ping") == { text: "", done: false }'
    axioms: "§17.13 (in Emerge, through the rung; his 2026-11-24 'no js'), deterministic first (the examples are the test, no model), §8.6 (EMB3's rung and pipeline reused)"
  EMB11_autocorrect_learns_method_words:
    expanded_2026_12_03_the_stream_upstream:
      james: >-
        "why not create a continious data stream upstream from the outputs. that way it propogates downward. that should fix two of those
        also" · "im saying it will have better downstream effects. good idea?" (2026-12-03, after the coder named the build's constraints: the
        3b's same few syntax mistakes on every piece, pieces planned with no sentence, helpers named with a hollow one). Asked which stream: "Both"
        (outputs up to the rules and the plan, and a live gate mid-answer); which description: "Both" (this spec, and the missing sentences).
      found: >-
        Every piece pays for the same mistakes alone. EMB10/EMB11's census (2026-11-25): 162 of 281 refused tries were not Emerge, about 90 with one
        mechanical fix. EMB3's run daa09a89 (2026-12-03): fix_bang 25 asks, its refusals a brace read as a map (7), a single quote (6), "&" (2);
        replace_with_with_condition 17 asks, "then" for "{"; replace_with_map "for [a, b] in". Nothing a piece learns reaches the next piece.
        The 2026-11-23 test of the mid-answer form (a comment written into the answer) did not change what the 3b wrote next.
      does: >-
        (a) The stream up. Every output of a build is a line on one stream, as it happens (cos/data/build/upstream.stream, append-only, one
        record a line, kept across builds and phases: the mistakes are the model's, not the phase's): a refusal (the piece, the compiler's
        words, the line it named), a repair (a refused body and the later body of the same piece that compiled: the one line that changed, before
        and after), a pass (the piece, its signature, its sentence, its examples held). (b) Only the verified goes up (his three-gap rule: one is
        an anomaly, two a coincidence, three an invariant): a repair becomes a rule at the top when the same before-to-after change made three
        refused bodies compile, each counted; a rule that later breaks a body that compiled is demoted, said. The rules live with the autocorrect
        (cos/data/build/rewrites.stream, read by cos/build/stream.eg). (c) Down. Before the compiler sees a body, the autocorrect applies the
        promoted rules (stream.eg apply); each brief carries the build's top mistakes as "write X, never Y" (at most 5, by count) and the
        sentences of the pieces that passed beside it, within the gate's room (EMB8). (d) Mid-answer (his "Both"): the engine's answer is read as
        it streams; the first line that matches a promoted rule's "before" stops it, and the answer is asked again with everything up to that
        line, the line corrected, given as the start of the answer (a prefix the model continues), not as a comment. Said each time it fires.
        (e) Feedback into both streams (his 2026-12-03: "what about feedback loops into both streams for iterate improement"): every use of a
        rule, before the compiler or mid-answer, is itself an output on the stream with what came of it (the body compiled or not, its examples
        held or not), and that result is the rule's count: made rises when it helped, broke when it hurt, so a rule is promoted, kept or demoted
        by its own results, never once and for all. Each build also writes, per refusal kind, how many tries it cost against the build before;
        a kind that does not fall after its rule is promoted is said, and its rule is reviewed. The two streams feed each other: a mid-answer stop
        that ended in code that compiled counts for its rule the same as a repair.
      files_2026_12_03: [cos/build/stream.eg, cos/build/test/stream.test.eg, cos/build/emerge-build.js, cos/build/rung.cjs, cos/data/build/upstream.stream, cos/data/build/rewrites.stream]
      examples_2026_12_03:
        - 'learn_line("x = a && b", "x = a and b") == { before: "&&", after: "and" }'
        - 'learn_line("let s = ''a''", "let s = \"a\"") == { before: "''", after: "\"" }'
        - 'learn_line("same", "same") == null'
        - 'promoted([{ before: "&&", after: "and", made: 3, broke: 0 }]) has 1 rule; with made: 2 it has none; with broke: 1 it has none'
        - 'apply_rules("if a && b \{ x \}", [{ before: "&&", after: "and" }]) == "if a and b \{ x \}"'
        - 'apply_rules("say \"a && b\"", rules) leaves text inside double quotes as it is'
      proof: >-
        On the next EMB3 build: the repeated refusal kinds of daa09a89 (brace as a map, single quote, &, then) fall (counted against daa09a89
        from the same rows); each promoted rule shows the three bodies it made compile; a mid-answer stop is said on the run with the line it
        corrected. Predictions in docs/FRAMEWORK-THREADS.md T23 before the run.
      axioms: "§17.13 (the rules in Emerge), §0.1 (a rule only from counted evidence), his three-gap rule, §1.2 (every stop and demotion said), §8.6 (EMB3's autocorrect extended, EMB8's gate room, EMB14's regression gate: nothing up that breaks what held)"
    status: OPEN
    depends_on: [EMB3_the_autocorrect]   # it extends the module the 3b built first; the feedback loop (his 2026-11-25)
    james: '"you know why I love this idea? Because it''s a feedback loop." · "Compiler is supposed to debug its own code." (2026-11-25)'
    files: [idearium/lib/method-words.js, idearium/lib/test/method-words.test.js]
    does: >-
      A pure module the autocorrect calls before the compiler sees a body. Found 2026-11-25: asked directly, the 3b wrote served_by's logic right
      (models.contains(file) || models.is_empty()) but as method calls; Emerge writes these as words between two values. fix_methods(t: string)
      -> string rewrites, in text outside double quotes, each method-call habit with one known Emerge form: a.contains(b) becomes a contains b,
      a.starts_with(b) becomes a starts_with b, a.ends_with(b) becomes a ends_with b, and a.is_empty() becomes a == "". The value before the
      dot is the word made of letters, digits, underscores and dots just before it; the argument is everything up to the matching closing
      parenthesis. Text inside double quotes, and any other method, is left as it is. A text with none comes back unchanged.
    proof: "its test from these examples, planned first with no model; built by the pipeline on the 3b alone; then the autocorrect calls it, and EMB10's served_by is rebuilt through it (the feedback loop: the 3b's own work fixes the 3b's own output)"
    examples:
      - 'fix_methods("return models.contains(file)") == "return models contains file"'
      - 'fix_methods("models.contains(file) || models.is_empty()") == "models contains file || models == \"\""'
      - 'fix_methods("if line.starts_with(\"data: \") { x }") == "if line starts_with \"data: \" { x }"'
      - 'fix_methods("name.ends_with(\".js\")") == "name ends_with \".js\""'
      - 'fix_methods("a.b.contains(c)") == "a.b contains c"'
      - 'fix_methods("say \"x.contains(y)\"") == "say \"x.contains(y)\""'
      - 'fix_methods("xs.push(1)") == "xs.push(1)"'
      - 'fix_methods("let n = 1") == "let n = 1"'
    axioms: "§17.13 (in Emerge, through the rung), §8.6 (EMB3's autocorrect extended, not replaced), his feedback loop (the 3b's own module repairs the 3b's output)"
  EMB12_the_adversary_gate:
    status: OPEN
    depends_on: [EMB8_the_contract_at_every_level]   # the contract gate it follows; RAID's adversary-suite it extends
    james: '"what about using the intelligence system to debug. using it to find tension. like running the adversarial system. like another compiler. like the other one treats success as a problem. the adversarial. could even use another 3b" · "I''m not paying for tokens. more tokens wasted on unstable code than doing the work of critisizing it. thats the point of the adversarial system in raid" (2026-11-25)'
    files: [idearium/lib/emerge-rung.cjs, idearium/lib/gaps.eg, idearium/lib/eg-build/gaps/main.js, idearium/lib/test/gaps.test.eg, lib/meta/adversary-suite.js]
    reuse: >-
      RAID's adversary (lib/meta/adversary-suite.js: six attack classes, syntax, logic, edge-case, state, cross-domain, stress; wired into
      RAID's QA/QC by cortex/core/raid/contract-intake.js, whose own note says "There is no LLM-generated-code sandbox to attack yet"); the
      rung's contract gate and its Emerge sandbox (lang-run, EMB8); Intelligence's tension (sigma, delta: how far outside the boundary, CF1);
      gaps.eg for the lessons; the 3b's spare slots (3 per engine) for the adversary, no second engine.
    does: >-
      A second compiler that treats success as a problem. After a piece passes its own examples, an adversary (a second 3b, asked from the
      piece's sentence, never its code) writes new cases in each of the suite's classes that fit it (edge cases first: empty, one, many, the
      thing at the start, the middle, the end), each as "fn(args) == expected". Emerge runs the piece on them. A second adversary answers the
      same cases blind. Where the two adversaries agree and the piece differs: the piece is refused with the case ("gave X, the sentence says
      Y", an adversary's case) and the case joins its examples. Where the adversaries disagree: the sentence is ambiguous, a tension recorded
      for him (the spec, not the piece). Where all agree: the case is kept as evidence. Every tension is measured (how many cases broke, of how
      many) and recorded with RAID's verdict. The arbitration (agree, disagree, keep) is Emerge, in gaps.eg; the rung only asks and runs.
      A helper is attacked the same way from its own sentence, so a body like "return method" cannot pass (F8).
    proof: "on EMB10's pieces: a wrong served_by that passes its three examples is broken by an adversary's case; a right one survives every case; a helper whose body is 'return method' is refused; two adversaries reading the sentence differently flag the spec. Then EMB10 built through it, and Nexus runs on it (PC13's rule)."
    axioms: "§8.6 (RAID's adversary-suite and the contract gate reused), his dialectic (thesis: the builder; antithesis: the adversary; Emerge judges; Intelligence measures the tension), §17.13 (the arbitration in Emerge)"
  EMB14_the_regression_gate:
    status: OPEN
    depends_on: []
    james: '"should we have a regression gate? to make sure its additive or iterative, or recursive? that way it can iterate each attempt, that would make it impossible for a model not to be able to get it completled i feel like. worst case it iterates to the end?" · "like has a ledger per node, kept until it''s complete? that could also double as a regression gate. also using the pipeline as one also?" (2026-11-29)'
    seen: "the Progress view and the node screen, 2026-11-29: every stuck piece asked again and again from nothing (lineage 132 tries, changes 149, move 2,879), each try thrown away, no try building on the one before."
    files: [idearium/lib/regress.eg, idearium/lib/emerge-rung.cjs]   # 2026-11-29: in Idearium beside the rung that judges tries (cos/build would cross the wall)
    does: >-
      A try is kept only if it holds every example the best try so far held, and at least as many (never fewer: no regression); then it is the
      new best, and the next ask starts from the best body with only its failing examples, so each try adds to the last instead of starting
      over. The node's ledger (its .gap, kept until the node is met) holds the best and its score, so it is the gate's memory across runs. The
      same gate on the pipeline: a run is kept only when its end state's needs met do not go down (PC7's have never falls).
      Said plainly, the coder's part: the gate stops a node going backwards; it does not by itself guarantee the end. A model can plateau,
      the best stuck at the same score; after a set number of tries with no new best, the node changes method (another model, the sentence
      asked again, the piece split, or a question to him) instead of iterating to the end.
    examples:
      - 'keep({ held: ["a", "b"], score: 2 }, { held: ["a", "b", "c"], score: 3 }) == true'
      - 'keep({ held: ["a", "b"], score: 2 }, { held: ["a", "c", "d"], score: 3 }) == false'
      - 'keep({ held: [], score: 0 }, { held: ["a"], score: 1 }) == true'
      - 'plateau([3, 3, 3, 3, 3], 5) == true'
      - 'plateau([1, 2, 3, 3], 5) == false'
    proof: "a piece whose tries each hold more of its examples than the last until it passes; a try that drops an example the best held is refused, said with the example it dropped"

  EMB13_fits_the_sentence_in_emerge:
    status: OPEN
    depends_on: []
    james: '"i was saying continue but stop writing js, only emerge." · "can we start migrating?" (2026-11-26). The first migration: the check the coder wrote in JavaScript that day (cos/build/emerge-build.js expect), moved into Emerge by the pipeline, then the JavaScript removed.'
    files: [cos/build/fits.eg, cos/build/test/fits.test.eg]
    does: >-
      A pure module that says whether a function body fits its examples instead of its sentence. overfit(body, example_values, sentence)
      returns the first value the body compares an input to (in an == "..." test) that is one of the example values and that the sentence
      never names, or "" when there is none. example_values is a list of strings; sentence is a string.
    examples:
      - 'overfit("if a.id == \"r1\" { return 1 }", ["r1", "queued"], "where it stands: queued, met") == "r1"'
      - 'overfit("if r.state == \"queued\" { return r }", ["r1", "queued"], "where it stands: queued, met") == ""'
      - 'overfit("return a", ["r1"], "anything") == ""'
      - 'overfit("if x == \"b\" and y == \"r1\" { }", ["r1", "b"], "") == "b"'
    proof: "its test from these examples passes, built by the pipeline on the 3b; then emerge-build.js's expect asks fits.eg and its own JavaScript check is removed"
    expanded_2026_11_26: >-
      His "its saving those pieces right? so also it is worthless": a saved piece that passed before a check existed is reused forever
      (RQ1's move.gap was saved as passed with `a.id == "r1"`, and every run since failed its examples on it; re-marked held by hand that
      day). Every saved passed piece is re-judged by fits.eg before it is reused; one that fails is held, with the reason, kept as evidence.
  PC6_assembled_and_checked_whole:
    status: OPEN
    systems: [cortex]
    files: [cortex/core/raid/contract-gates.js]
    depends_on: [PC2_any_order, PC3_verified_alone_resumed_by_recheck]
    does: >-
      The parent passes only on its integration check (it already does: the phase gate). A failure there names the pieces
      whose interfaces disagree, and only those re-run: the cross-cutting cases the pieces cannot see alone.
    proof: "a piece that changes a declared signature fails integration and names the pieces that use it"

build_order: [PC1, PC3, PC2, PC4, PC6, PC5]
first_slice: "PC1 + PC3: the manifest first, and pieces verified alone and re-checked at a restart (the persistence he asked for, for builds)."

failure_modes:
  - "Interfaces declared wrong up front: every piece passes alone and the whole fails. PC6 names the disagreeing pieces; the manifest is revised, not the pieces patched one by one."
  - "Too fine a cut: many pieces, each cheap, the total costlier than one request. The manifest says its piece count and estimated calls before it runs; he can merge pieces."
  - "A piece kind with a weak check (a doc) passes anything. Checks by kind are listed in the catalogue (cos/spec/check-catalogue.spec) and a kind without one is review by default."

related:
  looking_glass: >-
    docs/looking-glass/ (his spec, uploaded 2026-10-17, v0.3, kept verbatim): the same principles on the UI side — UI as typed
    data, layers as a runtime operation, isolation through an event bus with per-layer contracts, element + target + action.
    His layered editor ask (2026-10-17: editor > foreground > background UI > plumbing) is Looking Glass's convention stack
    (meta > interaction > app content > runtime > renderer > plumbing). Not mapped into Nexus here; see the coder's note in
    the chat of 2026-10-17 and docs/2026-10-10-design-surface-phasemap.spec DS1/DS2/DS8.

# ## ADDENDUM 2026-10-17 (a) — tests first, structure first, nothing wasted (TF1-TF4)
# James: "This is meant to be nonlinear. Using synthesis. Learning, compressing, creating higher leverage especially from gaps.
# Need to get the chunking working. Intent mapping. It's working significantly better but the code it's outputting is terrible,
# and it needs to learn. Nothing is wasted from failure or fault. Tests need to be first. Maybe prioritize nodes or chunks that
# improve the expectations each file. Like focus on structure and architecture, bottom up."
# His decisions, recorded as his: tests come first; every failure is kept and learned from; the pieces that improve a file's
# expectations come first, structure and architecture bottom up; chunking and intent mapping are the work now.
# Found (read 2026-10-17): a brick's only check is lib/phase-plan.js checkChunk, a regex for the planned export NAMES. A file
# that does not load, requires what does not exist, or exports a non-function under a function's name passes it. Tests-first
# is mapped as docs/2026-10-16-proposal-evidence-phasemap.spec PE6, not built. lib/proposal-evidence.js already runs a test in a
# shadow copy of a tree with any files overlaid (shadow(root, overlays)), so a brick can be tested before anything is written.
# Lessons are per phase only (raid/spec/2026-10-16-reject-learn-retry-phasemap.spec open item).
#   TF1_the_expectation_first (BUILT 0.60.119; held on the branch while he questioned the direction, released with RA1): from the held plan, before any code, Nexus writes each JS file's expectation test
#     without a model: the module loads, every planned export exists, a planned function is a function and takes no more
#     arguments than its signature. The brick passes only when that test passes in a shadow of the repo with the phase's files
#     so far overlaid; its failing lines go back with the retry. An existing file's expectation is run before the build (seen
#     failing first, or said to pass already). The text lives on the contract's evidence; nothing is written to the repo.
#   TF2_behaviour_tests_by_another_hat (OPEN, = PE6): a different hat than the builder writes behaviour tests from each export's
#     signature and does:, seen failing first; the builder gets them with its brief.
#   TF3_lessons_across_phases (OPEN): every expectation failure is a fault keyed by layer and kind (not only by phase), so the
#     next brick of that kind in any phase starts with what failed before (lib/phase-faults.js precedent widened).
#   TF4_structure_first (OPEN, with PC2): pieces that fix expectations come first (schemas, signatures, the registry wiring, the
#     expectation and behaviour tests), then the implementations, bottom up by layer.
# ## ADDENDUM 2026-10-17 (b) — his pushback, recorded
# James: "Don't just agree. I have no competence in coding. I'm just following my intuition"
# The coder's answer, kept here so the next session sees it: his instincts match known practice (tests first = TDD; pieces checked
# alone and resumed = Bazel/Nix-style builds; pure steps = SISO), but (1) a stateless piece still needs context, moved into the
# brief, not removed; (2) any order moves the hard part to designing interfaces up front; (3) expectation tests catch shallow
# faults only, not bad code; (4) the cause of "terrible code" is not known: no bad output has been read. Next step agreed as the
# coder's proposal, his to confirm: read 3-5 real bad outputs from his machine, classify why each is bad, pick one fix, measure
# retry success; no new maps until something works end to end. TF1 stays on the branch, unreleased, until then.
# ## ADDENDUM 2026-10-17 (c) — his decision after his mentor's review: stateless dropped; Nexus holds the complexity
# James: "I talked to my mentor. He told me the good, bad and ugly. Too personal, too big. But very impressive that it runs at
# 400000 lines. And the ideas are solid. Stateless was an idea but I don't understand it, lignore it. Need nexus to hold as
# much of the complexity as possible, and let the right agent for the job, be in charge."
# His decisions, recorded as his: (1) "stateless" is dropped as a goal (this map's stateless framing is superseded; the pieces,
# their checks and the restart re-check stay as mapped, they do not depend on it); (2) Nexus holds as much of the complexity
# as possible (the gate keeps the context, the plan, the checks, the history: GW1/GW2/GW24, the run state, the contract);
# (3) the right agent for the job is in charge of the job (routing: RAID chooses, docs/2026-10-09-one-model-engine-phasemap.spec
# ME5, one chooser). His mentor's review, as he reported it: too personal, too big; impressive that it runs at ~400,000 lines
# (the Code tab's index counted 400,954 lines in his screenshot of 2026-10-16); the ideas are solid.
# ## ADDENDUM 2026-10-17 (d) — the next phase: RA1, the right agent for each kind of brick (his rule from (c), first slice)
# James: "Using the crystallization memory? Let's just continue where we were, integrate anything new into the work we were
# doing and start the next phase"
# Where we were: TF1 (a brick passes only when its expectation test passes; the retry carries the failing lines), on the branch.
# What is new: his rule "let the right agent for the job, be in charge" (c). The coder's answer on crystallization memory, said
# plainly: Nexus has two. WARP's crystallizer keeps verified outputs by digest; builds run it in gate mode (kept, never served
# back, since a build's work is the files it writes, 0.60.73), so it cannot pick an agent. Intelligence's pattern
# crystallisation finds patterns in events; nothing reads it for routing. The record that can pick an agent is the run log
# itself (idearium_phase_runs: who built which file and how it ended), already read by lib/agent-record.js. One record, no
# second store (§7.6). To confirm whether he meant one of the two crystal stores specifically.
# Found: the ladder is ordered once per phase by request SIZE (lib/agent-record.js orderLadder: small/medium/large); every
# brick of a contract then climbs the same order, whatever the file. A test file and an engine file get the same agent first.
# The contract's own persisted feedback (contract-gates: `<brick>.feedback`, written when a brick fails) never reached
# Idearium's dispatch, so TF1's retry carry was in memory only.
#   RA1_the_right_agent_per_kind (BUILT 0.60.119): each attempt row carries its brick's kind (code.js, test.js, code.mjs ...); the
#     agent record scores every agent per kind (landed, proven, undone, and now a failed expectation test count against it);
#     each brick's ladder is ordered by that kind's record when there is enough of it (else by size, else as configured),
#     and the order and its reason go on the brick's evidence. A person's pick is never reordered. The contract's persisted
#     feedback seeds the retry carry, so the failing lines survive a restart.
#   Next after RA1, unchanged from the coder's list: his bad outputs read and classified; ME5 (one chooser) for the rest of
#     Nexus's routing.
#
# ADDENDUM 2026-10-17 (b) — his answers on PC0a–PC0c, and the deps gate (DG1, 0.60.125)
# The context: PC1_the_point_first had been built anyway, by ▶ build on his PC (0.60.122). The run reached attempt 12
# across five agents and ended contract-incomplete. Gemini left lib/phase-manifest.js, which requires a module that is
# not there (./schema.contract), and a spec/phase-manifest.spec. He pasted that proposal. The coder recommended rejecting
# both. The coder named the cause: PC1 depends on PC0a, PC0b and PC0c, which are still OPEN, and ▶ build did not check
# depends_on. Four questions were asked; his answers, verbatim:
# - PC0a (may a piece be built before the pieces it uses exist?): "[No preference]". It stays OPEN.
# - PC0b (which purposes are the first piece kinds?): "[No preference]". It stays OPEN.
# - PC0c (who writes the point, the manifest?): "thats what the agent proposed. do not impliment. thats on me".
#   - Coder's reading, to confirm: the manifest, and the PC1 proposal Gemini made, are his to write and to decide. The
#     coder does not implement PC1 or the manifest, and does not apply or reject that proposal for him.
#   - PC0c stays OPEN until he says otherwise.
# - Should a phase build be refused while its depends_on are still open (an open decision or an unfinished phase)?
#   - His answer: "Refuse, say why (Recommended)". The recommendation was the coder's; the choice is his.
#   - Built as DG1:
#     - lib/phase-deps-gate.js is the gate;
#     - idearium _phaseBuild refuses with 409 DEPS_OPEN, naming each open decision by its question;
#     - anyway: true is the override, and it is recorded on the run as depsOverride;
#     - `repo phase <repo> <phase> build --anyway` gives agents the same override;
#     - plan-panel.js phaseBuildPost is the one door every ▶ build uses; it shows what waits and asks before building
#       anyway.
#   - With this, PC1 is refused until PC0b and PC0c are decided.
#
# ## ADDENDUM 2026-10-17 (e) — every chunk a contract, shown; nothing fulfilled until approved (PC7, PC8)
# James: "with the progress screen, i want each chunk shown as a empty dependancy, then red for rejected and green for approved,
# red needs to be rerun, route to another model, or agent, until it can get approved. each chunk is also a contract, nothing is
# fullfilled until its approved."
# His decisions, recorded as his: each chunk is a contract; the progress screen shows every chunk from the start (empty, a
# dependency not built yet), red when rejected, green when approved; a red chunk is rerun on another model or agent until it is
# approved; nothing is fulfilled until it is approved.
# Found (read 2026-10-17): a phase's contract already has a brick per chunk with its dependencies, and GT1 already skips an agent
# that failed a brick (`<brick>.exclude`). Three gaps: (1) in review mode a contract went 'contract-complete' while its proposals
# still waited for him (his screenshot of 2026-10-16: a placeholder marked contract-complete); (2) a rejection retried the phase,
# but since 0.60.79 keeps the saved plan the rejected brick's PASSED checkpoint was kept, so it would NOT have been rebuilt (the
# coder's own regression, found here, not seen live); (3) the progress card shows phases, not chunks.
#   PC7_rejected_is_rerun_elsewhere (OPEN — mapped, not built yet): a rejection re-opens exactly the rejected file's brick on the contract
#     (READY, a fresh budget, the old attempts kept in its history), with his reason and the failure modes as its feedback, and
#     the agent that built it excluded, so the retry builds that brick again on another agent. Passed bricks stay passed.
#   PC8_every_chunk_shown_fulfilled_only_when_approved (OPEN — mapped, not built yet): GET .../phases/contract returns each brick's approval:
#     empty (not built yet, waiting on its dependencies), building, built (waiting for him), approved, rejected, failed; the
#     contract is fulfilled only when every brick is approved (review mode: its proposal applied; auto mode: its checks passed
#     and it landed). The Plan's Progress card draws the current phase's chunks as cells in that colour.
# Note 2026-10-17, read after merging main: 0.60.123 PP1–PP4 (another session) already draws the Plan's bar as its pieces, one per
# chunk and dependency. PC8 is therefore an extension of PP1 (the approval colours, and "fulfilled only when approved"), not a second
# card. Before PC8 is built, read PP1's code and extend it (rule 2, reuse before build). The version is open; 0.60.123 is taken.
#
# ADDENDUM 2026-10-17 (c2) — TF2: the test is written first, and it shapes the expectations and the conditions
# James (2026-10-17), after PC1's twelve-attempt run and the depends_on gate: "needs to build a test first then use that to
# shape expectation and conditions."
# His direction, as his: a phase build writes its test before any code, and that test becomes what the code is held to: the
# expectations (what each file must provide) and the conditions (what proves the phase). It confirms TF2 (OPEN since addendum
# a) and docs/2026-10-16-proposal-evidence-phasemap.spec PE6 (MAPPED), and narrows them to one slice built now.
# Stands on, by the axioms (§8.6 reuse):
#   - lib/expectation-tests.js (TF1): the structural checks, and the way it runs a test in a shadow of the repo;
#   - lib/proposal-evidence.js shadow + runOne: run a test with any files overlaid, nothing written to the repo;
#   - the plan's conditions (kind tests): the proof run already proves against the proposed code with the proposals overlaid;
#   - repo-inject propose: the test lands as a proposal like any agent's file, so he sees it, and the proof uses it.
# Phases (decided by his axioms where his words leave the how open; what comes to him is a problem):
#   TF2a_test_first (lib/test-first.js, pure + run):
#     brief: the test writer gets the phase (does, proof), the plan's files with their exports and signatures, and the rules:
#       one runnable node file, node:assert only, require each planned module by its path, call the planned exports
#       as their signatures say, assert the phase's proof, no network, no services.
#     validate: the test is run in a shadow with NO implementation (only the test overlaid). It must fail for the missing
#       behaviour (the planned module not found, a planned export missing or not a function, an assertion), never for
#       itself (a syntax error, a name it never defined, a module neither planned nor present). A test that already passes
#       proves nothing for new behaviour: refused. Invalid → the writer is asked once more with what was wrong.
#     shape: what the test requires and calls becomes the expectation. A name it calls on a planned module that the plan
#       does not export is added to that file's exports (the test is the authority). The test's run becomes the FIRST
#       condition ("<test> passes"). Each code brick's brief carries the test text.
#   TF2b_wired: idearium _phaseBuild, after the plan holds and before the contract: test written by the planner (the agent
#     that plans, never the coder that implements: independence, PE6), validated, proposed (repo-inject), plan shaped,
#     then the contract runs on the shaped plan. No planner ready → skipped, said, and TF1's expectations still hold.
#     Every step is a run row (state test-first: written, invalid, refused, shaped), so the Plan's run log shows it.
#   Limits, said: the test is as good as its writer (PE6 rule: the writer never declares its own test sufficient; the person
#   sees it as a proposal); one test file per phase in this slice; the phase passes only when that test passes in the proof.
#
# ## ADDENDUM 2026-10-18 (f) — a dependency graph before every phase (DG2, 0.60.147)
# James, 2026-10-18: "each phase, has to have a dependany graph before executing."
# His rule, recorded as his. Context: the night before, IM1 had run ten attempts on four agents without one. The coder had also
# shipped FR6 without one, and the boundary ratchet caught the crossing it added. DG1 (0.60.125) checked only that a phase's
# depends_on were closed. Nothing required the phase to have a graph: idearium's build used the mapping as context when there
# was one, and "the request is sent as before" when there was none.
# Built as DG2:
#   - lib/phase-graph.js graphFor() assembles the graph from what exists:
#       - MP1's mapping: changes, uses, used-by and specs, plus phases inferred through shared files;
#       - DG1's depends_on;
#       - the boundary census: the system of each file by its own rule (boundarySystemOf); crossings marked as already in the
#         baseline, or new.
#   - idearium _phaseBuild refuses a phase with no graph: 409 NO_GRAPH, with the remedy.
#       - `anyway` does not pass it. That is the coder's reading of "has to have". To confirm.
#   - The graph is written before the build, to <idearium data>/phase-graphs/<repo>/<phase>-<hash>.json. Its hash and file go
#     on every row of the run.
#   - GET /api/repos/:uuid/phases/graph; `repo phase-graph <repo> <phase>`.
#   - The Phases tab's detail pane shows the graph (idearium/ui/js/phase-graph-view.js, css/phase-graph-view.css).
#   - plan-panel phaseBuildPost holds NO_GRAPH with its remedy and never offers "anyway" for it.
# The coder's own rule: docs/CLAUDE.md "A dependency graph before every phase".
# Proof: test-phase-graph 5/5 (PG-03 through the real router; PG-05 in Clear Glass). DG1's own suite stays 3/3. Every suite that
# builds a phase shows the same result as on 0.60.142.

# ── ADDENDUM 2026-11-19 (0.60.607) — EMB1 expanded: skeleton first, one body per gap (built) ──
# James, 2026-11-19: "yes we could have the skeleton gaps, it needs to fill. using the dependancy graph." · "everything, should be as deterministic
# as possible, and the llm only when strictly necessary. primitive per primitive, word by word, component by component, all increment." · "focus
# on emerge and the pipleline ... look at cie-eg, and the gates per primitive" · "get it working, built, expanded, dont forget pillar".
# Built: when every export has a signature, Nexus writes the module's skeleton (each fn, its parameters, a body to fill); the agent fills one
# body at a time in the order the plan's own words give (idearium/lib/gaps.eg: needs, order), each gated by Emerge's compiler through its
# command line (lang-check) with the refusal fed back; each gap is a pillar:gap (gaps.eg as_gap: missingVariable, affectedConstraint). The
# filled module is built and judged by its expectation as before; a gap that will not fill, or a failed expectation, falls back to the
# whole-module loop with what failed. gaps.eg is built standalone by Emerge (eg-build/gaps/, its own runtime: ER-05's rule, never emerge/emerge).
# Files: idearium/lib/emerge-rung.cjs, idearium/lib/gaps.eg, idearium/lib/test/gaps.test.eg, idearium/lib/eg-build/gaps/, tests/modules/test-emerge-rung.test.js (ER-07).
# Measured with DeepSeek 16b the same hour (scratchpad, two gaps): idOf filled first try on both runs; rename refused 3 times on each (throw, a
# loop variable changed, then a parameter changed). The card now says no throw and that loop variables are read-only (the first two refusals).
# Not yet: a body too big for the model split into smaller gaps from the plan's steps (his "primitive per primitive"); the agent ladder per gap.

# ── ADDENDUM 2026-11-19 (0.60.611) — EMB2 expanded: each gap its own file in its task's folder; each try a fresh chat told the lesson (built) ──
# James, 2026-11-19: "Each gap it's own file right? like each primitive should be its own file, chunked and referenced. like the way idearium
# chunks?" · "gates need to inject the lesson, and failure mode from the previous attempt, and try again, like it needs to understand the problem
# before trying again, like it needs to start a new chat and inject the context, and lesson fix again" · "all the relenavnt files per task need to
# be bundled in athe same folder. not fragmented. stored in a folder, maybe with the contract id or task id? so it needs to be indexed in the node
# index database for the server.js". Asked which id names the folder (contract, phase + file, run), he chose the contract id.
# Built: each skeleton gap is a .gap node file (lib/node-export.js, the known type gap) in idearium/data/tasks/<contract>/ (<repo>/<map>.<phase>),
# every attempt written as it happens; each indexed into Idearium's own node database (lib/node-registry.js storeFor('idearium')), read by the
# existing `system nodes idearium gap` route and command; every try a fresh chat told gaps.eg lesson(). lib/node-registry.js's boot scan keeps a
# node whose file is in a task folder. Decided by his axioms: §2.1 and his 2026-11-14 rule (no work only in memory), §5.15 (the rung is
# Idearium's, so its gaps are in Idearium's data), §10.3 (no second gap store: the node index is the one way to find them), §8.6 (node-export,
# node-index, node-registry and the system.nodes route reused; nothing new beside them).
# Files: idearium/lib/emerge-rung.cjs, idearium/lib/gaps.eg, idearium/lib/eg-build/gaps/main.js, idearium/lib/test/gaps.test.eg,
# lib/node-registry.js, tests/modules/test-emerge-rung.test.js (ER-08).
# Measured (docs/BENCHMARKS.md, thread T14): DeepSeek 16b with the earlier runs' lessons on disk got rename past its first refusal; from a fresh
# folder it repeated it 3 of 3. rename is still held (it changes the registry passed in).
# Open, his to settle: his 2026-11-19 "or raid? since it should be the contract hub? but maybe both, as a recipe, maybe raid is working memory,
# idearium is the long term" against his P12 (2026-09-11, "working memory is meant for immediate data for the contract which we should create a
# compartment for") and his 2026-09-02 "long-term lives in cortex". Not yet: a held gap split into smaller gaps.

# ── ADDENDUM 2026-11-20 (0.60.612) — EMB2 expanded: the gap chain (built) ──
# James, 2026-11-20: "if it can't fill a gap, it needs to understand why it's struggling, and add it to the learning memory, like anything that
# gets in the way towards filling the gap, becomes a gap in between the current step and the gap it couldn't fill" · "so each problem with filling
# the gap becomes the next gap, in the link." · "as each gap passes, gets logged or tagged in the gate as passed and compiled." This answers the
# split question put to him on 2026-11-19 (the model names helpers, or a line-by-line printer): his design, a third reading, is what was built.
# Built: gaps.eg struggle/link/guard; emerge-rung.cjs blockerFor (its own try's missing call first, then the learning memory from the node index,
# then one question to the model); the gate tag; a held gap stays an open loop (IF20). Decided by his axioms: §14.4 (the chain is bounded), §1.2
# (held is said, never forced), §2.1 (every link on disk), §8.6 (the node index is the learning memory; nothing new beside it).
# Measured: DeepSeek 16b named findEntryById for the held rename; both passed the compiler; the module's test then failed (a change through an
# alias of a parameter, which Emerge's checker lets through). Next, his ideas the same day: a failed test becomes a gap ("test per gap"); Emerge's
# checker refuses the alias change (CIE14); a 3b fills the smallest gaps, bigger models only for held ones; his framework per step or pipeline
# ("framework per step. or pipeline. like i want it to use my framework."); rewind and the intelligence system per gate (TL4, PC2/PD4, GW6).

## ADDENDUM 0.60.631 (2026-11-21) — a pinned Ollama model builds through the Emerge rung
# James, 2026-11-21: "okay. get it to code from end to end. we need that proof that its working."
# a build pinned to ollama:<model> made no rung, so its bricks skipped the Emerge rung and its gaps and went to the agent climb, which refused the pin as an unknown provider (run phrun-mwqlfi0m-j17s); the pin is now one rung, and paramsOf reads ollama:<model> like the planner does

## ADDENDUM 0.60.632 (2026-11-21) — the Emerge rung reads the three faults of run 15
# James, 2026-11-21: "yes. do it, end to end."
# gaps.eg (Emerge): a name inside a string's braces gets the brace fix (Emerge reads { } in a string as code); only a CALLED name becomes a missing piece; a body that compares its input with the examples' literal texts is refused before it is compiled; the brief says both
# ADDENDUM 2026-11-23 — EMB3, measured on the 3b alone. James: "nexus is meant to make coding with small llms possible." So a pass that needs the 30b proves the wrong thing, and climbing the ladder is not the goal.
# Before: one function for the phase, prompts up to 8,207 characters, 146 recorded tries, 39 different bodies, no pass. 59 refusals were one "!", 61 of 72 tries at the main function used regex and methods.
# Measured (emerge/bench/build-data/small-proof.js, not Nexus code): the same phase split into 11 pieces, each a fresh prompt under 1,500 characters. Best run: 9 of 11 pieces in 53 s and 18 calls on the 3b, 4 mechanical repairs, 1 line taken from the plan with no model. Held at fixes_in; the phase has NOT passed. Runs varied (2 to 9 pieces).
# What moved it, in order: (1) mechanical errors repaired by Nexus, not asked again; (2) only the shape a piece needs (walk a text, change its parts); (3) a line the plan already states is written with no model; (4) smaller pieces; (5) an edge case as an example.
# Bias, named: the coder wrote these 11 pieces and their wording while watching the failures, on this one phase. It shows the 3b can write the pieces. It does not show Nexus can split a phase by itself, which is the next thing to build and to test on a phase not tuned by hand.
# The uncommitted repeat guard in emerge-rung.cjs hands a repeated body to a bigger model. It is held back: the small-model path should shrink the gap instead.
# ADDENDUM 2026-11-23 — his idea, measured: "can't we just use a continuous data stream to inject what we need into the model upstream?"
# Test (emerge/bench/build-data/stream-gate.js, not Nexus code): the 3b on 4 pieces, 6 seeds each. A live gate read the token stream, cut a line that turned into something Emerge refuses, wrote one correcting comment into the answer and let it continue. Result: 8 of 24 with the gate, 8 of 24 without, 13 injections, 2.8 s against 1.9 s each. The same pieces passed and failed.
# Read from the errors: the model writes Go and Python shapes too (:=, for i, line := range, x[:n]). A hand list of bad patterns misses them, and a comment does not change what it writes next. This tests one crude form of his idea, after the token is chosen. It does not test the stronger form: a grammar of Emerge applied while each token is chosen, so a token Emerge cannot accept can never be produced. Ollama 0.40.17 exposes this only as a JSON schema; llama.cpp takes a full grammar and runs the same GGUF files. Not tried.
# ADDENDUM 2026-11-23 (0.60.642) — EMB3 BUILT, by the 3b alone. James, 2026-11-23: "nexus is meant to make coding with small llms possible." · "We need to get this coding for what it is. Nexus has everything, either right now or planned." · "each step builds upon the last"
# idearium/lib/autocorrect.eg: 13 functions. 11 bodies written by huihui_ai/qwen2.5-coder-abliterate:3b through the Ollama system's job route; 2 lines (fix_code, autocorrect) taken from the plan with no model. Passed pieces were kept on disk and each run started from them. Then the COS builder (--pieces) ran them through the rung's own compile, build and expectation, and the phase's 10-example test, and landed them (--land).
# Named, so it is not read as more than it is: the coder split the phase into these pieces and wrote their wording, the walking and list shapes, and the loop frame of fixes_in, while watching the failures. A harness repaired mechanical errors before compiling (parameters reassigned, &&, ;). It shows the 3b can write Emerge when the gaps are this small. Nexus splitting a phase by itself, on a phase not tuned by hand, is still to show.
# The 3b's model is under the Qwen research license; this is evaluation, not a model to sell. The built runtime lands at the repo's _emerge/, where the rung's adapter points.
# ADDENDUM 2026-11-23 (0.60.643) — EMB4 slice a built. James, 2026-11-23: "Like torrents in a magnet link. The pieces always save." · "Every step can be broken down using end state first and a dag. Like nothing too small as long as it's persistent."
# The torrent: every piece passed on disk in a phase's folder is taken as it is, helpers included, with its own shape (params, signature), so an export planned by name only still gets its skeleton. Proof: EMB3 rebuilt with Ollama unreachable on purpose: 13 pieces taken from disk, 0 model calls, its 10 examples passed.
# The repair: an answer the compiler refuses goes to autocorrect (EMB3, written by the 3b); the repair is kept only if it compiles, or if only a parameter is left to copy, which Nexus then copies. Proof: "if !x { return 0 } / return x + 1;" passed with no second model call. Found while building: autocorrect breaks text holding an escaped quote ("\""), which its examples never covered, so it repairs only after a refusal.
# A repeat splits: a body refused again is not asked again; the piece goes to the split (a smaller gap linked in), and only when nothing smaller can be named does it climb. Slice b, the phase split from its end state by Nexus, is still to build.
# The coder's own fault, kept: an inline comment swallowed the rest of the pass line (the gate) until the rung's tests caught it.
# ADDENDUM 2026-11-23 (0.60.644) — EMB4, the Lab in COS. James, 2026-11-23: "I have no way to look at any of this" · "i need to see pipeline. yes." · "just need this building. not losing the meaning. i have bpd and forget sometimes."
# After his yes on the live preview: COS page "Lab" (cos/ui/lab) over one route, GET /api/cos/lab: RAID's requests, each build with its model calls and its pieces (the COS builder now keeps each piece's outcome in its own build rows, so COS never reads Idearium's files), the issues graded in the proof, and the systems. Command row cos.lab.
# Checked: the route on a throwaway COS server; the page in the browser on every tab, and at 375 px wide with no sideways scroll. Not checked: the page inside the live COS app.
# Said, not fixed: a piece rebuilt from disk shows "the passed pieces" as its model, not the 3b that wrote it.
# ADDENDUM 2026-11-23 (0.60.645) — EMB6, the end state first. James, 2026-11-23: "Every step can be broken down using end state first and a dag." · "The 3b, I approve" · "Yes, record from code" · "yes dynamic chunking ... injecting things up stream, nexus has the tools" · "Using schemas, templates, and schematics or specs. For reusable structure. That's one thing nexus was supposed to be doing."
# Found: none of the 289 buildable phases had examples, so the COS builder could take none. Built: --end-state in cos/build/emerge-build.js. The 3b writes a phase's calls; where the file exists the code answers them (recorded, run twice); every answer and piece is saved before it is checked; a call that fails twice splits into its parameters (RAID's rule); a parameter with a schema gets lib/node-schemas.js frame(type), and the 3b fills only its holes. Kept lines wait for his yes; nothing enters a map yet.
# Measured (docs/FRAMEWORK-THREADS.md, T15/EMB6): guessed answers 0 of 25 agree with the code; recorded, 1 of 3 phases; with frames, 2 of 3 (GW1 11, GWK1 3, OS1 none: no functions). GWK1: 0 of 25 without a frame, 2 of 2 first try with.
# Not done: the Lab screen to approve lines; frames before the first try; frames for Emerge code. Two schema-store tests failed before this change and still fail (a count of 31 types; one failure record's fields).

# ── ADDENDUM 0.60.657 (2026-11-25) — EMB10: a piece passes only on its own examples (his "Passed but useful?") ──
# James, 2026-11-25: "Okay you need to be checking. And then it needs to be checking its own work. Compiler is supposed to debug its own code."
# The 3b-alone run (6ee7d3c8): 5 of 5 pieces "passed" on the compiler alone; served_by rewritten 16 times, wrong each time; the module failed its
# examples. EMB8's contract gate existed but had no examples for EMB10 (it read only the end-state record). Now emerge-build gives each piece its
# phase's own example lines, and the gate writes Emerge literals (braces escaped, maps and lists Emerge's). Proof: the gate replayed, 14/14 on a
# correct module, served_by refused with its two wrong cases; test-emerge-rung 14/14, test-contract-gates 20/20.

# ── ADDENDUM 2026-11-25 — EMB10: served_by's sentence made exact (the coder's spec was vague) ──
# James, 2026-11-25: "Useless examples build useful files. Capability proves competency, not tests passing." Found on run 4668559a: with its
# sentence in its brief, the 3b still parsed the JSON and compared each id to the file with ==; but the id is a path (C:/m/blobs/sha256-...) and
# the file a name (sha256-...), so even a perfect parser fails the examples. "names the model's file" was the coder's vague wording; it now says
# what the examples hold: the text, never parsed, contains the file's name anywhere, or is empty. The behaviour, not the code (no expression given).

# ── ADDENDUM 2026-11-25 (late) — what the 3b alone did on EMB10 and EMB11, from the records (proof owed, not given) ──
# His rule (PC13): proven only when Nexus runs on it. Neither phase is built: EMB10 held on served_by, EMB11 on fix_methods, every run stopped by
# itself on no progress (the planned functions that hold: 0). What the runs showed, each from its record:
# - Asked directly, the 3b wrote served_by's logic right (models.contains(file) || models.is_empty()) in Rust; in the pipeline it built JSON parsers.
# - Census of 281 refused tries across 8 EMB10/EMB11 piece folders: 119 compiled but broke their examples; 162 were not Emerge, about 90 of
#   them with one mechanical fix: contains as a call or a name 39, a let reassigned 24, a parameter's name reused 14, a brace in a string 14.
# - F7: helpers made for a piece that never passed stay in its brief and anchor the model (it reused its own dead JSON helpers).
# - F8: a helper has no examples of its own, so it passes on compile alone (replace_method_call_result: return method); it should read
#   compiles, not passed, until the piece that needed it passes.
# Next, the coder's reading, his to order: (1) the mechanical fixes above in the autocorrect, ranked by this census; (2) F8; (3) his pinned
# base model trained on Emerge, from these records (each refused try, its refusal, its fix, the right body).

# ADDENDUM 0.60.664 (2026-11-25) — EMB12 on real work, EMB10 with three adversaries (T17)
# James: "test the pipeline while testing them, while building the pipeline ... So why are you wasting it on garbage?". Two EMB10 runs with
# the adversary on qwen2.5-coder, llama3.2 and smallthinker (abliterated 3b). The adversary caught nothing; two wrong helpers passed
# ("if key == key"): their sentence was the type word "bool" and the readers' answers were misread. Fixed: gaps.eg self_defeating (the
# compiler side, no model: it refused one on the next run), a helper's sentence never a type word, numbered cases with raw replies kept, the
# bridge woken through RAID with proof, a step that did not build its phase fails. 13 of 18 pieces; served_by held at 110 tries: the 3b
# parses JSON where its sentence says read as text. T17 judged in docs/FRAMEWORK-THREADS.md.

## ADDENDUM 2026-11-29 — a passed piece crystallises into Pillar
# James, 2026-11-29: "should be writting to pillar when it passes or crystalizes." Earlier the same week: "should be able to compile, test,
# verify to use crystalization memory and save to pillar."

addendum_2026_11_29_pillar:
  phases:
    EMB15_a_passed_piece_crystallises_into_pillar:
      depends_on: [EMB14_the_regression_gate]
      files: [pillar/pillar.eg, idearium/lib/emerge-rung.cjs]
      does: >-
        A piece that passes its examples (and a module that lands) is written to Pillar as a component: its body, its examples, its sentence,
        its id and the run that made it. The next build that needs the same function finds it there first (Section 0: index what you already
        have) instead of asking a model again. Through Pillar's in hooks, never a write into its folder.
      examples:
        - 'crystal({ name: "has_key", body: "return contains(keys(m), k)", examples: 2, run: "r1" }) == { kind: "component", name: "has_key", examples: 2, from: "r1" }'
      proof: "has_key passes in one phase; the next phase that needs has_key takes it from Pillar with no model call, said on its node"

## ADDENDUM 2026-11-29 — the method ladder: if the solution cannot be found, change the method
# James, 2026-11-29: "the timeline needs to show the pieces, rewind, each gate updates the status of the pipeline progress? like each gate, can
# have the ability to deny moving past it, like if it doesn't pass needs to keep retrying, iterating, solving, like it has to understand why it
# failed each retry and form a new strategy, if you can't innovate the solution, innovate the method. decomposition method, solution generation
# methods you have the list of mine, solution implimentation, and iteration if needed, reframe the solution, try a different angle or
# perspective. like my framework. thats what i want to be able to do in the lab. like give nexus a problem, and keep having it iterate methods
# and solutions until it finds it or knows it can't. think like i say find a cure for cancer adnd it tries everything. also can help iterate my
# framework. nexus is as much a research tool as anything."

addendum_2026_11_29_method_ladder:
  stands_on: >-
    Built today: EMB14's regression gate (a try kept only if it adds) and the plateau branch (no new best in 6 tries changes the model);
    open-loop.eg (his Section 0's seven questions asked of a node's evidence). Mapped: EMB5 (trials start at RAID and run in the Lab), PC7
    (iterate to the end state), PC38 (the timeline: snapshot_at, changes), PC40 (Section 0 before every branch), and the research end states
    (docs/2026-10-02-emerge-field-memory-build-phasemap.spec: CLAIM, DATA, CONSISTENCY, REVIEW conditions). His framework's methods, in
    docs/innovation-toolkit.framework: Section 3 (find the gap, frame the problem, decompose), 4 (constraints and deconstruct), 5 (reframe,
    horizontal contamination), 6 (map the leverage), 7 (outside the box), 9 (outside-the-mind innovation), 10 (hostile verification), 14
    (cross-domain systems thinking), 16 (iterate and integrate).
  phases:
    EMB16_the_method_ladder:
      depends_on: [EMB14_the_regression_gate, PC40_section_0_before_every_branch]
      files: [idearium/lib/methods.eg, idearium/lib/emerge-rung.cjs]
      does: >-
        A gate denies passage until its condition is met. Each retry first says why the last one failed (its error, gap or constraint, from its
        record) and the strategy it takes next; the strategy is new or it is not taken. When the solutions plateau (EMB14), the method changes,
        in his framework's order: decompose (Section 3), find the constraint and deconstruct (4), reframe (5), map the leverage (6), outside the
        box (7), outside the mind: another model or source (9), hostile verification of the best so far (10), cross-domain: the same shape
        solved elsewhere (14), integrate and iterate (16). A problem ends in one of two ways only: met, or every method tried, with what each
        method found and why it could not finish, said plainly, never a silent stop. Every method and every try is a node on the timeline,
        each gate's verdict updates the pipeline's progress, and any point can be rewound to and tried again another way. The same loop runs
        code, research (claims checked at their sources through Clear Glass) and his framework itself: a method that keeps failing is a finding
        about the framework, kept for him.
      examples:
        - 'next_method([], "plateau") == "decompose"'
        - 'next_method(["decompose", "constraints"], "plateau") == "reframe"'
        - 'next_method(["decompose", "constraints", "reframe", "leverage", "outside_box", "outside_mind", "hostile", "cross_domain", "integrate"], "plateau") == "exhausted"'
      proof: "a piece that plateaus changes method in his order, each method a node with its finding; a piece no method solves ends 'exhausted' with every method's finding, not a silent stop"

# ADDENDUM 2026-12-02 — the end state, and the quickest and cheapest path to it on the 3b (his)
# James: "We need to map out the end state. We need the quickest and cheapest path towards the pipeline building stable and reliable code.
# Using the 3b. One idea, get guardian" · "Variables: Memory shortage. Is llama even optimized fully? like using the pagefile? optimized the
# settings and backend as much as possible. gpu offloading, cpu offloading, pagefile, everything else you can find, maybe increase the context
# window if possible. like a 40gb pagefile."
# END STATE: a phase with examples goes in; the pipeline lands a module whose examples pass, on the 3b alone, unattended; it survives restarts;
# every red step is named, its fault filed with its cause, and what solved it recorded; measured as phases landed out of phases tried.
# Measured 2026-12-02: 15.9 GB RAM (5.2 free), GTX 1650 4 GB VRAM (3.6 GB used, 100% busy: the 3bs already run on it), 34 GB pagefile on C:
# (hand set, peak 6.2 GB), Ryzen 7 3700X 8 cores / 16 threads, llama.cpp build 12716 (flash attention, KV cache types, --cache-ram, speculative
# decoding all available). Per-model settings in use: only ctx 4096 (llama3.2) and a repetition penalty (smallthinker); nothing tuned for the GPU.
# Found: the downloaded engine zip (inference/data/engines/llama.cpp/b12716-cuda-12.4/_zips) was never extracted; the build in use is the same.
# The path, cheapest first, each with its proof:
#   P1 memory: each 3b on the GPU whole (-ngl all), flash attention on, KV cache q8_0 (-ctk/-ctv q8_0: half the KV memory), the prompt cache
#      bounded (--cache-ram, found and bounded by another session the same day: servers grew to 5.9 and 8.6 GB), one 3b loaded at a time (the
#      others idle-stopped, as COS does after 600 s). Proof: free RAM stays above 4 GB through a build; the model server does not go down.
#   P2 context: with q8_0 KV a 3b at 8,192 tokens fits the 4 GB card (about 2 GB weights, 0.45 GB KV, buffers); the gate's budget follows the
#      model's own context (gate type context.size). Proof: tool asks fit; none fall back for size.
#   P3 no cut runs: no code is moved during a proving run (COS restarts a system whose code moved; RQ2 was cut off 11 times on 2026-12-02);
#      the self-build schedule stays paused while proving (paused at his word, 2026-12-02).
#   P4 prove on one small phase: RQ2 (one function, 2 examples) through the gates of 0.60.668-0.60.675; then RQ1. Proof: landed.
#   P5 his idea, "get guardian" (to confirm what he meant): Guardian's agents as the strong reader or diagnosis when the 3bs are stuck, so a
#      stuck piece gets a better lesson at no model cost on his machine; the 3b still writes every piece.
#   P6 faster small models: speculative decoding (a 1b draft for the 3b) if the speed is the wall. Measured first.
#   P7 then the self-build resumes, bottom up.
# The pagefile: it keeps the machine from crashing when memory runs out; it does not make a model faster or its context usefully larger. A model
# or its KV cache paged to disk runs on the order of a hundred times slower. The context is bounded by the 4 GB card (and RAM for what spills),
# not by the pagefile. 34 GB on C: is already enough for that role; a larger one belongs on the fastest drive, only if crashes show it is short.

# ADDENDUM 2026-12-02 (later) — the context grows on demand; the three-layer memory; every tool result lands in the gate (his)
# James: "i wanted it to dynamically expand or even the agent can request a larger window if needed. then i want to use the mental model database
# for a three layer memory architecture." · "everything from the agent tools langs in the gate and or mental model"
#   - the context grows on demand: a model starts at the smallest context its ask needs; when a gate's ask (or the model, by a request) needs more,
#     its server is started again larger, within what the GPU and RAM hold (8,192 today, set at his "do it", 2ba0be3b6), and back down after.
#   - three layers (RQ_D3 memory types): working (the window the gate gives), persistent (the database: lessons, context, tasks, each a node),
#     retrieval and assembly (the gate's budget, context.eg).
#   - every agent tool result lands in the gate's node or the mental model, never only in the prompt (EMB8 the gate is the context).

# ── ADDENDUM 2026-12-04 — EMB3 asked again: the function bundle in the autocorrect (his) ──
# James Brooks, 2026-12-04, verbatim: "Think about that function bundle. Can't that be added to the autocorrect, also doesn't it understand the
# relation of each function?" Read the same day: no. idearium/lib/autocorrect.eg fixes text habits (=== to ==, && to and, foreign Rust); it
# does not know which function calls which, what each takes and gives, or which bundle each belongs to. His 2026-11-29 "the traversal of each
# primitive to the next" (above) is still mapped, not built. The coder's reading to confirm: with each function its own part in a bundle (his
# 2026-12-04 bundles, emerge/emerge/spec/emerge.adaptive.spec), each part declares what it takes and gives; the bundle is then the graph of its
# functions, and the autocorrect checks a new body against that graph (a call to a part that does not exist, a value of the wrong shape
# handed on) before the compiler does: a relation fixed, not only a spelling.
# His, the same hour, verbatim: "Yeah that's crap. Also the events per system need to be per capability. Each function, then each primitive,
# could be gated dynamically. That would give it immense ability to iterate as a fallback. Like trial and error. Even like a dictionary attack
# of random words from the grammer as a way to code. Wait... would that work?"
# The coder's answer (to weigh, nothing built): it is enumerative program synthesis. Pure random words do not scale (a 20-token body from a
# grammar of ~100 words is 100^20 tries). It works when every step is gated: the grammar says what may follow (EMB3's traversal), each
# partial body is checked as it grows (types, the part's declared takes/gives), so a wrong branch dies at its first wrong word, and the part's
# own tests are the last gate. Then small parts (a few lines) are found by search; and the strongest form is the small model's attempt
# mutated word by word near what it wrote, not random from nothing. Its risk: a body that passes the tests and is still wrong (tests as the
# only truth); hostile verification (his framework, Section 10) answers it. Place: the last rung of the ladder (IF22), after the models.
# Events per capability (his): each system's events keyed to the capability (each function, then each primitive) that made them, so each can
# be gated and its fallbacks tried on its own.
# His, next, verbatim: "I mean each word guess each gate. Like how could we get emerge to code without the alm as much as possible. Like use a
# predictive algorithm and tokenizer? Wouldn't it only have to use my grammer of words. Also need to add Reuses from pillar first. Add primitives
# and functions to pillar also. And emerge."
# The coder's reading (nothing built): yes. Emerge's words are few (its keywords and builtins, emerge/emerge/lang/MAP.md, 249 lines, plus the
# names in scope), against a model's ~100,000; and there are 52,105 lines of Emerge in Nexus to learn the order of words from. So a
# predictive table (which word follows which, counted from that code: an n-gram over Emerge's own tokens) proposes the next word, and each word
# is a gate (the grammar, the types, the part's declared takes and gives) before the next is guessed. The order per part: (1) reuse from Pillar
# first (a part with the same takes, gives and tests already exists: used, nothing written; cos/automation/reuse.eg is the pipeline's own reuse
# of passed steps, not yet Pillar's); (2) the predictive table and the gates; (3) only then a small model. Its limit, said: it continues what
# it has seen; it does not read intent from English. Intent comes as the part's signature and tests, from the spec compiler (his order, step 3).
# Pillar (his): every function and every primitive added to Pillar and to Emerge, each its own part, so reuse finds them.
# His, next, verbatim: "Also Feedback loops. And that would be cpu also." The coder's reading: every gate's answer feeds the table back (a word
# that passed its gate counts up, one refused counts down, a part that passed its tests strengthens its whole path), so each build makes the
# next guess better without training a model; and all of it is counting and lookup: CPU only, no GPU, small memory, beside the models, not
# waiting on them. The passed parts also go to Pillar (reuse first), the second loop.
# His, next, verbatim: "Including the graphs. Learning. Memory. Pattern engine." Asked what should include them, his answer: they feed the
# predictive table. Where each lives today (to read before building; the coder's list): the pattern engine (lib/emergence/components/
# pattern-engine), memory (lib/vector-memory.js, lib/agent-memory.js), learning (lib/plan-learning.js, lib/agent-build-learning.js), the graphs
# (intelligence/lattice: associative and node lattices; lib/phase-graph.js, lib/require-graph.js). Reading: the table's counts are the first
# loop; these are the wider ones: the pattern engine names recurring shapes (a run of words that keeps passing), memory recalls the nearest
# part that passed for a like signature, learning records which ways past a refusal worked, and the graphs say which parts call which (the
# relation the autocorrect lacks). Each feeds the table through the linking ledger, never by reading another's data (§5.9).

# ── ADDENDUM 2026-12-06 (0.60.765) — syntax enforced on the 3b (his) ──
# James: "always 3b. break it down into the smallest pieces. autocorrect. learniing" · "what about with autocorrect it blocks incorrect syntax. like two words that cant go together" · "im saying like how brute force works. like trying tons of combinations, of every primitive, using predictive odds, autocorrect, continue. like enforce syntax"
# EMB2 expanded: a grammar (GBNF) goes through inference to llama-server, which blocks every token that cannot follow; the plan (raid/pipeline/
# ui-build.eg) is the 3b's only, tried at each temperature, each try gated and kept in plan.tries for the learning. Proven: under a buttons-only
# grammar, asked for text, the 3b wrote buttons. His water run's plan: three 3b tries, all passed. Open: odds read from the model, the learning.

# ── ADDENDUM 2026-12-06 (0.60.767) — the kind of a request the map's words miss is picked by the 3b, under a grammar (his) ──
# James, 2026-12-06, on his build "lets build a browser engine. that uses a adaptive contraint field to hold the shape", which drew a
# note-taking screen: "yeah and it made a ui element not a browser." · "yes do that" (to: the 3b picks the kind under a grammar).
# Found: "browser" and "engine" are in no intent's words in raid/pipeline/intents.eg, and a request the map's words miss fell through to
# the screen path. EMB2 expanded: raid/pipeline/kind-build.eg kind_pick(dir, words, o): a match by words stands as before; with none, the
# 3b is asked which kind it is (what it is, not how it looks), with what is known of the request, and held by a grammar built from the
# map's own names (root ::= "screen" | "project" | …), so it can answer nothing else and a name added to the map is a choice at once.
# The pick is kept in <run>/kind.pick, so a resumed run does not ask again. run.eg calls kind_pick in place of kind_of.
# Checked (raid/pipeline/test/kind-pick.test.eg, 3 of 3): his browser engine run, copied, was picked as "project" by the 3b.
#
# modules:
#   - id: MOD-RAID-KIND-PICK
#     name: kind-pick-test
#     path: raid/pipeline/test/kind-pick.test.eg
#     phase: EMB2_ollama_writes_emerge_for_the_pipeline
#     depends_on: []
#     description: the grammar names every kind in the map and nothing else; a matched request is not asked; a browser engine is
#       picked by the 3b (needs the door at :3749 and a copy of a run at raid/data/requests/bmxcskw86-kt; skipped without them).

# ── ADDENDUM 2026-12-09 — EMB2: Emerge's coding runs through the pipeline, explicit on the canvas (his) ──
# James, 2026-12-09: "same with emerge with its coding. like ther canvas can make all of this explicit". Each piece, attempt, gate and verdict a
# step of a run on the canvas. Mapped with RAID's in docs/2026-11-08-pipeline-canvas-phasemap.spec ADDENDUM 2026-12-09.

# ── ADDENDUM 2026-12-18 — EMB15 widened: what compiles and passes goes to Pillar (his); NOT BUILT ──
# James, 2026-12-18: "what if any code that compiles copies to the pillar sdk. since emerge is supposed to learn, what ever that means. idearium also has learning, and raid. the pipeline,
# automation and canvas should have been one or at least integrated into idearium fully." · 2026-11-29: "should be writting to pillar when it passes or crystalizes."
# READ: EMB15 was mapped 2026-11-29 and never built: no code writes to Pillar (15 contracts, no component). Not only the 3b's pieces now: anything the compiler builds.
# MEASURED: raid/data/gates, the 3b writing Emerge itself one function at a time: 64 functions, 334 tries, 1 passed (format_string). The same day, writing JavaScript turned to Emerge, it was
#   right 24 of 24 on work it had failed (inference/spec/adaptive-brain-mental-model.spec (l)). So Pillar stayed empty for two causes: no writer, and almost nothing to write.
# The gate is the test, not the compile: "if" written as "while" compiled, and was wrong (36 times, the same day).
#   EMB15a  emerge.exe, after --test passes: each component or function with its test goes to Pillar through its in hook: the code, the test, its takes and gives (to_spec), its words, what made it.
#   EMB15b  one already there with the same takes and gives is not copied again: the two are tried on each other's tests; the one that holds both stays, the other is kept in its history.
#   EMB15c  before a piece is asked of a model, Pillar is asked by takes and gives: found, it is used, and no model is called.
#   LENSES  negative space: code with no test is not copied, and that is said, as a gap. inverse: a piece that only fits where it was born is noise there: what it uses from outside is named,
#           and one that uses its system's own files stays home. fractal: a component of passed pieces passes the same way.
# LEARNING is kept in five places that do not read each other: Emerge's autocomplete (lang/core/coding.eg), the gates (raid/data/gates), RAID (reasoning, calibration), Idearium (its gaps and
#   run states), the brain (lessons with their gain). One meaning for all: what passed is used again, what failed is not tried again the same way. The brain holds it; the others give to it.
#   MEASURED before building (raid/data/gates, the 64 asks read): more than 20 are one function under other names (two texts joined with "_" or "!_"), each asked of the model again.
#   EMB15d  the order in raid/pipeline/code-piece.eg, where every function of the pipeline is asked for: Pillar (no model) → the 3b in JavaScript, turned by from_js, tested by the native
#           compiler, told what failed → Emerge's own loop, as before. What the 3b is told beside his words is constraints, each with the mistake it stops (raid/pipeline/constraints.eg).
#   EMB15c  a piece under another name is taken only when it holds two examples or more, or the words asked are the same: one example can be met by chance.
#   PROOF   the same 64 asks, the new way: how many pass, how many come from Pillar with no model. Then pieces that are agnostic kept in Pillar itself.
#   FOUND (2026-12-18): 64 asks, 42 pass the new way (32 written by the 3b, 10 from the shelf with no model), 1 the old way. Of 12 agnostic pieces 7 pass at the first try; of the 5 that
#           did not, 3 were right in JavaScript and lost in the turning: from_js drops indexOf's second value without saying so, and lets substring and a Set's has/add through as they are.
#   EMB15e  from_js (emerge/emerge/lang/cie/js/emit.eg + js.eg): indexOf from a place, substring, substr, charAt, repeat, padStart, padEnd, trimStart, trimEnd, lastIndexOf; a name made
#           with new Set or new Map keeps has, add, set, get, delete, size. A method of a text or list that is known to be one and has no mapping is REFUSED, never let through.
#   EMB15f  a failed example is told with what came out, not only that it failed (by_js). A name Emerge keeps for itself is said before a model is asked.
#   BUILT (2026-12-18) EMB15a, c, d, e, f: pillar/components.eg (find, keep), raid/pipeline/constraints.eg, raid/pipeline/coding.eg by_js, raid/pipeline/code-piece.eg; from_js's methods with a
#           test of their own (js/test/text_methods.test.eg 5 of 5; the 18 failures of the older js tests are the same before and after). The same 64 asks: 46 pass (it was 1). Of the 18 that
#           do not, most are asked for what their own examples contradict (replace_char: "if char is in s, return s; otherwise, return s"): the splitting is at fault there, not the coding.
#   EMB15g  a program of a small model is stopped after 10 seconds (core/coding.eg run_for): count_of went round for ever and held the pipeline with it.
#   EMB15h  CORRECTED: "every function of the pipeline is asked for in code-piece.eg" was wrong. Idearium's Build button has a coding step of its own (raid/canvas/automation/pipeline/idearium/
#           build/work/rule.eg) and never passed there. Pillar is now looked in, and kept to, there as well. The two steps are still two: one road is open work.
#   LIMIT   examples that are too few let a wrong piece through: unquote and between passed theirs and failed ones they were not shown, so both were taken out of Pillar again
#           (build/emb15-pillar/known-wrong). A piece is as right as its examples. pillar.eg has no hook for components yet: the file is used straight.
#   EMB15i  (measured on job-take, a whole app from words, 2026-12-18: its spec was right and its first rule, "total cost of materials (spent_materials)", stopped it after four tries and the
#           framework's questions) a sum the spec says in brackets is tried as it is, on every example, before a model is asked: Pillar → what is said → the 3b. AI fills only the gap.
#   EMB15j  in a rule every value is a number, so += is Emerge's own +: right code was refused for leaning on js.add.

# ── ADDENDUM 2026-12-18 (b) — EMB16: the understanding is tasks too, mapped from the end, built from the start ──
# James, 2026-12-18: "each build needs a start and end point. to map towards. and build from. the middle expands as each step is mapped non-linearly. each core and its pre-requisits and dependancies for
# each part. like its all .tasks one by one. even the understanding, logic, building, coding, everything is a .task, each piece is built before the current one executes also." · "mapping from the top
# down layer by layer. build brick by brick from the bottom. noting all gaps."
# READ: the building was tasks already (build/work/tasks.eg: core, a rule each, values, part, face, piece). The understanding was one task (project/made/draft.eg): the whole working-out asked for at
#   once, five times, and of those that agreed the one in the most steps taken. MEASURED the same day: the same words agreed 5 of 5 once and 1 of 5 the next time (job-take, job-take-2), and a step that
#   nothing asked for came through (van-day-2, net_amount).
# FRAMEWORK  end state: an app from words, each thing it tells right on every example. start: what he says he types, read by a rule (told.eg). end: what he says it tells, read by a rule (ends.eg); the
#   model is asked only when his words do not say. Constraint: a value is there because he said it, or because one he said needs it. inverse: a step the end does not need is taken out.
#   EMB16a  typed.<app>: what is typed, with a usual number and its limits. ends.<app>: what it tells, each a name. Both before any working-out.
#   EMB16b  value.<app>.<name>: one thing it tells, worked out from what is known before it (what is typed, and what the tasks before it gave): five small answers, three alike, the fewest steps.
#   EMB16c  gap.<app>.<name>.<n>: a value that does not agree is a gap, a task before it: his questions first; the second time what must be known first is found and becomes a value, a task of its own.
#           So the middle grows only where it is needed.
#   EMB16d  spec.<app>: written from the values; then the building, as before. Each task leaves a file, spec/tasks/<id>.task: what it needs, what it gives, what came, its gap.
#   PROOF   three ideas from his kind of words, each built twice: the same values both times, none that nothing asked for; whole to a packed app; the gaps named where it stops.
# EMB16 AS BUILT, and what was measured on the way (2026-12-18, night). The lines above say what was planned; this is what stands.
#   James, the same night: "okay what ever questions you can get working. we had a lot of success with asking field based questions" · "need to map out each layer fully before moving onto the next, like a printer from
#   the top down." · "each new project. like the idea that creates the spec. not a repo per spec." · "stop and think, stop agreeing with everything i say"
#   TRIED AND TAKEN OUT: the 16 first questions of end-state.framework asked of the 3b, each with his own words as its evidence: 9 gaps, and of the 7 kept several were wrong (what it is for: "is the fee"). None fed a
#     step after it. They are questions for a person; the 3b cannot answer them for him. Taken out too: the whole working-out as one function (guard.eg, steps.eg), five times alike.
#   MEASURED, twelve sums asked 7 times each: in free words 26, 11, 45 and 24 of 84 (four ways); as one field under a grammar (two names that exist and + - * /) 67 of 84, 10 of 12 by the most said (counting one the
#     trial's own number was wrong for). With his words read first (left after, for each, the first 5 are free) and each thing counted once: 22 of 22 on eleven ideas, then 16 of 18 on nine ideas written after the rule.
#     Both misses are closed since (an hour, and a count times what already holds it); not measured again on a third set.
#   STANDS  project/made: first, start, ends, sum, before, does, written, task_file. start -> end -> each thing told as one sum, proven in Emerge before the next -> the whole map checked -> the spec -> the build.
#   LIMITS  a thing told is one sum of two things; what needs more must be told as two, or is found by the gap task. No dates, words or lists yet: an app of numbers.
#   EMB17  a project is a repo: Create repo in Idearium, the words in its Build, every task of the understanding on the same picture and in the log with what came of it (repo/build-plan.js _read).
#   NEXT, only when a measure asks for it: EMB18 each task's own .dag beside it · EMB19 the repo's code tools given to a task that has a gap · EMB20 what a task is told is what its relations carry · EMB21 the SDKs.
#   EMB22  Home is the atlas; Ideas is one tab. James, 2026-12-18: "home is meant to be the atlas for the project or the spec. ideas and notes tab were meant to merge to make a much better build area and idea tracker
#     for ideas and mapping it to the repo. like maybe that can also be the mapping tool. create new project or importing a spec or zip is what builds a new project. i dont know what the build tab is"
#     READ: Build in the top bar opened the Build card of Home and the workshop, both there already: a second door to one room.
#     a  Home: what it is in his words, what is typed, what it tells and how each is worked out, what is missing, its files. Read from the project, nothing written for it.
#     b  Ideas: the Build card, what he writes down (the notes, any of them given to Build with one press), and the idea's own lanes. The Notes tab and the Build menu leave the bars; old links to them land in Ideas.
#     c  New project: its name and its words; with words, it is created and Build starts. OPEN: an imported spec or zip starting the same Build (its spec has to be read into what is typed and what it tells).
#     BUILT AND SEEN 2026-12-18, on Idearium's own page: Job take (185 s), the same again from its words (160 s, the same two sums), Late bill (about 100 s of its own; three sums, the free days read from the words),
#     Loan payoff by New project with its words (99 s). Four builds of four whole, 8 of 8 sums right the first time, none that nothing asked for. EMB22 a, b, c stand; imported specs and zips are still OPEN.
#   EMB23  A project builds from a spec, or from an idea about things it keeps, and fills its own gaps. James, 2026-12-18: "this is meant to be autonomous. why does it need me to answer them?" · "in as small of units
#     as possible, using my framework, and raid if needed" · "were creating the conditions, look at raid first and copilot" · "each core is meant to be portable. im sick of having to refactor."
#     READ FIRST: RAID's run.framework and tasks.eg (a task takes conditions and gives them; whatever is ready runs) are the shape Build's tasks have already: nothing new runs them. Copilot's build was RAID's run shown in
#     a chat; what is left of it is inference's tools, in JavaScript: not used here. emerge/kinds/spec (written, meaning, slotted) takes a spec to a core with no model and was never joined to Idearium. A core that stops
#     folds with every core in it into one file (core/world/close.eg), so a project is portable as it is: built in its own folder, folded for its zip.
#     a  ROADS, told from the words by a rule: a spec (it reads as one that keeps things) · numbers (what is typed, what it tells: EMB16, unchanged) · things (an idea that keeps things). A spec already in the folder goes on.
#     b  THINGS: a task for what is kept, one for what is kept of each, then the spec, in Emerge's fields. The words first; the 3b only names a kind from three, or what the words leave out, and that is marked its own.
#     c  Then one road for both: read · one task for each gap · the whole · the core, built and folded in the project's own folder · its face (EGX's one face, coreface.eg) · the piece, opened and used by its own buttons.
#     d  A GAP is filled, in this order: the words (the compiler does that) · the 3b picking from the compiler's own choices, asked 7 times, kept at 4 alike · else the first choice, said as a default. Each is written in
#        the spec as an answer, with who gave it in its task. Nothing waits for him; anything can be changed after and built again.
#     e  PROOF: every way a person has of making and changing each thing is pressed, in Emergence, with no window, and the core must hold what was said; closed and opened, it is still there.
#     EMB23 BUILT AND SEEN 2026-12-18, by Idearium's own server and page: Gig book, one sentence (1 made, 5 changed, kept after closing) · Client jobs, two things, the second belonging to the first (2 made, 7 changed) ·
#     Open Loops, James's own spec, its words given whole, and again from a zip (8 things, 7 made, 5 changed) · Van log, written vague on purpose: 4 gaps, one of them found only when another was filled; 3 the local model's
#     (4 of 4 alike each), 1 the only one it could be · Loan payoff, numbers, written again and right. One to two minutes of its own each, no question asked of anyone. The spec compiler's tests fielded, written, slotted, turned pass.
#     BROKE ON THE WAY, all fixed: three task names shared with Build's · a check that waited for ever on a core it had started · the fold of the last build found as a second core · the check making a thing before
#     what it points at · two functions of one name in a bundle, the second hiding the first (nothing said so: Emerge could).
#     MEASURED: of 682 spec files read, 13 say what they keep in a shape the compiler reads. The rest tell it in prose.
#     OPEN: rules told in words are kept and NOT enforced (64 in Open Loops) · an app of things cannot add its numbers up yet (the two roads are not one) · a project whose words change is built beside the old one, and what
#     was kept in the old one is not carried over (from-spec's carry does this; not joined) · the side tabs, Ideas with specs and phasemaps in one, EGX building the face · RAID's framework questions are not asked in this road.
#   EMB24  One project, one core, one line from the idea to its last event. James, 2026-12-18: "look at idearium. the idea tab was meant to be built into something powerful but it was sloppaliy combined.
#     like it needs to connect and treck each project. like each new project uses a slotted core which also the default core. then the rest of the tabs can hook into the cores database. and build from it.
#     crf-cie-=eg. warp field. track the entire lineage from the idea to its last event"
#     READ FROM THE CODE, 2026-12-18 (the coder's reading): the Ideas tab (ui/index.html #repo-subtab-idea) is three boxes stacked, each its own store, joined only by the repo's uuid:
#       Build      repo/build-plan.js       data/pipeline-runs/<repo>.json (JSON, beside the core, not in it)
#       notes      lib/repo-notes.js        Cortex's jaa-db
#       the idea + improve/iterate/expand   api/index.js repo.idea.*   IdeaOS os.db.ideas, the iterations found by the tag repo:<uuid>
#       the lanes  lib/idea-workbench.js    its own table
#     "Lineage" today (repo/index.js lineage) is only which repo was forked from which. A compile writes <out>.lineage (emerge/lang/native/lineage.eg), the build only.
#     ideas.eg already has became(dir, uuid, what): what came from an idea, appended. Nothing calls it from Build, notes or the lanes.
#     HAVE: every project Build makes already holds the default core whole (zips-src/<name>/crf-cie-eg: core/database, field/warp.eg, cie/ledger_warp.eg). WARP 2's link(cause, effect, values) is the lineage:
#       nothing exists without its cause but a root marked as one. The core is made only when Build runs, so an idea, its notes and its lanes come before any core and never enter it.
#     FRAMEWORK: end state: open a project, one Ideas tab shows one line from his first words to the last thing that happened, each event caused by the one before, read from the project's own core ·
#       have: the core, its database, WARP link, became · gap: map (no step writes to the core before Build; four stores) · before the cause: the core is made too late · downstream: Home, Spec, Phases, Code
#       and Versionium read one database instead of five; EMB23's OPEN "what was kept in the old one is not carried over" closes, the next build is caused by the last · slope: make the core at New project.
#     LENSES: negative space: no event has a cause today · inverse: the tabs do not feed the core, the core feeds the tabs · interstitial: between "idea saved" and "Build pressed" nothing is recorded ·
#       tension: the core folder is load-bearing for every tab and is the last thing made.
#     a  NEW PROJECT MAKES THE CORE. Create repo / New project / import lay down the default core in the project's folder at once (the slots empty), the same one Build lays down now. Build finds it there.
#     b  THE IDEA IS THE ROOT. His first words are WARP link(null, "idea", { root: true, words, said_on }) in that core's field. The .idea file keeps its uuid; the core keeps the idea's uuid.
#     c  EVERY EVENT IS A LINK. A note, an improve/iterate/expand, a lane, a spec change, each Build task, each build, each release: link(cause, effect, values), cause the event it came from (a note
#        given to Build: the note; a build: the words or spec it read; the next build: the last build). Written by the tab that made it, into the core's database, through Emerge. ideas.eg became() is
#        called with the same, so the idea file says what came of it.
#     d  THE TABS READ THE CORE. The Ideas tab is one line: the root at the top, each link under its cause, newest last, any one opened to what it made. Home, Spec, Phases and Versionium read the same
#        database. The four old stores are read once into the core (kept, not thrown away) and then only written through it.
#     e  PROOF, on his screen with real data: a new project from words: the root; a note; the note given to Build; the build; a change of words and a second build. The line shows six events, each with its
#        cause, the second build caused by the first. Closed and opened, the same line. One project's core copied to an empty folder opens with its whole line.
#     SMALLEST FIRST: a (the core at New project) and b (the root). Attack: a core per project is ~ the default core's size on disk, each time (gig-book: crf-cie-eg copied whole); if that is too much,
#       the core holds a reference to the shared one and only its own database: decided by measuring, not guessed. OPEN until built.
#     EMB24 ADDENDUM 2026-12-18, later. James: "There is 800 ideas in idearium. I'm talking about the idea tab in the repos. That's what needs to build everything. Using a default core as the slotted core. Can you make sure
#       those are the same." · "The image is what I want architect to look like. This is what emerge would look like. Not flat though. This is my brain. Big nodes are systems, then the small ones are its cores." ·
#       "This is agnostic. Network, music file, os, mobile app ... Rearrange. Non linear. Each core shares its resources with the rest so it isn't limited to a single point or system. Once idearium can build any
#       project. Build from the spec compiler or imported zip, then I want to be build an os." (kept: Idearium ideas 6cc19574, 54b9889b with his drawing, data/ideas/54b9889b-...drawing.jpg)
#     MEASURED, the slotted core and the default core: ONE folder, emerge/core/default (SL1 2026-12-16 made the default a template with slots). Both roads of the repo's Ideas tab lay it: Build
#       (raid/canvas/automation/pipeline/idearium/build/work/core.eg: core.exe adopt emerge/core/default) and the spec compiler (kinds/spec/from-spec.eg: core.exe new emerge/core/default).
#       Laid projects against it, 95 files each: gig-book, client-jobs, loan-payoff, late-bill: 95 of 95 the same bytes. emerge/core/model: 95 of 95. raid/canvas: 95 + tree/bundle.eg.
#       open-loops (the zip, the older road): no crf-cie-eg folder, only its exe and world file. Emerge and Nexus copies of core/default and lang/cie: the same (Emerge has a core.database folder more).
#     DRIFT FOUND: the default core is behind the language it is carried from. Read as code (strings, comments and the carry's seal set aside): field 7 of 7, core 49 of 49, cie 25 of 28. Behind by today's
#       from_js work (ledger e17, lang/cie 21:32, the default carried 15:02): regex.eg split_by, js/js.eg index_from, js/emit.eg. So a project laid tonight converts JS with the older from_js.
#       The way they meet is Emerge's own: kinds/core/emerge.eg, carry.exe, the compiler and core.exe rebuilt (core.spec ADDENDUM 2026-12-17 g). NOT done: it rebuilds the compiler; his to say go.
#     f  ARCHITECT IS THE MAP OF CORES, as his drawing: a system a big node, its cores the small ones on it, a line where one core uses another's resource; in depth, not flat; read from the cores
#        (core.eg _tell_all writes each core's cores, made_of, hooks and lineage), rearranged by hand on the canvas. OPEN, after a to e.
#     g  THE END THIS SERVES (his): any project built from the repo's Ideas tab, by words, the spec compiler or a zip; then an OS. Every road lays core/default, so the OS is cores like any project.
#     EMB24 ADDENDUM 2026-12-19. James: "the spec and core should update each other, we have that feature. should we add all geometry principles to egx." · "what is needed to get this building systems
#       from the core? then the idea is ran through analsys, and slotted into what gaps it can fill. then ask the user with a list of ideas. using my framework if possible to give multiple ideas. no static
#       boxes or rigid garbage, open" (kept: Idearium idea, 2026-12-19)
#     READ: spec <-> core is MOD-SIGMA-DELTA (crf-cie-eg.spec ADDENDUM 2026-12-13, his "changing the spec is meant to change the core and vise versa"): drift is measured on every crossing; the core
#       changing the spec (W7) is written there as NOT YET. Spec -> core is the spec compiler (kinds/spec). So: half built.
#     READ: EGX geometry is GM1 (egx/core/geometry.eg, his "all geometry principles", 2026-12-18): flat shapes as a distance field. EGX has no depth (no 3D point, no projection) and no layout by forces.
#     HAVE for idea -> gaps -> ideas: the core's slots (lang/cie/core/tree/slots.eg: open while empty) · the spec compiler's gaps { id, ask, choices } (kinds/spec/slotted.eg) · every lens asked of one gap
#       (raid/pipeline/lenses/fill.eg, SE21) · one lens read freely of any end-state (lenses/lens.eg) · each core telling what it takes and gives (core.eg _tell_all) · ideas.eg became().
#     GAPS (the coder's reading, his to correct):
#       h1 fill.eg CONVERGES: each lens picks one of the compiler's fixed choices and more than half wins; the rest are thrown away. His ask DIVERGES: each lens gives its own idea, open, kept with
#          the lens that gave it; where lenses disagree is tension, shown. Not wired into Build either: Build fills gaps its own way (project/made/system.eg, asked 7 times).
#       h2 lenses/lens.eg still calls :3749 (retired); it must go through the inference door like fill.eg.
#       h3 nothing reads an idea against the open slots of every core there is (not only the new project's): which gap of which core it could fill. Deterministic, from _tell_all and the slots.
#       h4 the list on his screen: the repo's Ideas tab, each offer with its lens, the slot it fills, its tension; he takes one, several, or writes his own. What he takes is a WARP link (EMB24 c) and an
#          answer in the spec; the rest kept in Idearium (became), never lost.
#       h5 W7, the core writing back to its spec when drift says it moved.
#       TENSION, said: his "builds never stop to ask" against "ask the user with a list". Read as: the build never waits (it fills by the lenses' most-said and goes on); the list is offered beside it,
#          and what he takes later changes the spec, which changes the core (h5 and the spec compiler). OPEN until he says.
#     GEOMETRY, the coder's view: not "all" (no end to it); the three his drawing needs: depth (a point in 3D, turned and seen), links pulling and nodes pushing (so the map arranges itself, any shape, moved
#       by hand), and curved links. Anything else when a core asks for it, as a gap like any other.
#     EMB24 CORRECTION 2026-12-19. James: "egx is for building applications in emerge. like from scratch. look at synthwave scene." The coder's GEOMETRY line above read EGX as the face of Architect only:
#       wrong. EGX builds any application from scratch; its geometry is owned by EmergentGraphics ADDENDUM-2026-12-19.eg (GM5, GM6): the principles synthwave and the other components each make again
#       (wrap 6 times, mix 4, wave 3, isqrt 3, depth by hand) into one core of EGX. Architect's map (f) is one application of it.
#     EMB24 CORRECTION 2026-12-19 (second). James: "what. synthwave is a scene. use your head when im talking. follow the thread". The line above (GM5: one geometry core) was off the thread too.
#       The thread: what the repo's Ideas tab builds comes out today with one form face (Emergence coreface.eg) for every project. The synthwave scene (Emergence home/synthwave) is an application made
#       in EGX from scratch, edited on the element, sharing on the board. So: a built project's face is its own EGX scene in its bundle: EmergentGraphics ADDENDUM-2026-12-19.eg FS1 to FS3 (rewritten).
#     EMB24 CORRECTION 2026-12-19 (third). James: "a scene can be anything. egx makes anything. webpage. electron replacements. apk. desktop. unity competitor. makes it all from scratch. smallest peice.
#       that way tiny llms are capable, but optoinal. thats what it should be doing. fields and shapes." EGX's own Phase 11L (2026-12-05) holds it, mapped, not built. EmergentGraphics
#       ADDENDUM-2026-12-19.eg (rewritten): L1 kinds as data, fields and shapes the smallest · L2 one piece at a time, rule first, 3B optional · L3 what it is shown as a kind · L4 Build asks EGX.
#     EMB24 ADDENDUM 2026-12-19 (b), the tabs hook into the project's core. James: "let do the interconnection. look at the ideas in idearium. everything about emerge,
#       and the cores is meant to make all of coding easier. complexity reduces as much as possible." · "the fucking tabs in idearium!" (the coder had read the 800
#       ideas instead of the Repos tabs; corrected).
#     MEASURED (copies in Nexus build/emb24, made by Build in Emergence zips-src):
#       HAVE, more than a to e assumed: a project's core already chains every file in its folder. late-bill run: idea/idea.eg and spec/late-bill.spec.eg in its
#         lineage; its words changed and run again: event late-bill.27 "changed", file idea/idea.eg, versions idea/idea.eg@2 { was, hash, after: late-bill.27 }.
#         So a tab needs no store of its own: what it makes is a file in a slot of the project's core (idea/, spec/, ui/), and the core makes it a link of its chain.
#       FOUND: gig-book and client-jobs cannot run at all: "two cores with one uuid: gig-book and gig-book/core". Build's system road (project/made/system.eg _core)
#         writes the folded copy for the zip into <dir>/core/ (<name>.exe and <name>.world.eg); a folder that holds one world file and nothing else is a folded
#         core under any name (world/contract.eg contracted), so the copy is the project twice. late-bill and loan-payoff, made by the numbers road, have no core/.
#       FOUND: a project's folder is chosen only when Build is pressed (repo/build-plan.js _dirFor, zips-src/<name>); Create repo makes none (a, as said).
#     ORDER, smallest and deepest first:
#       i   the packed copy is not a core: system.eg writes beside it a line saying what it is (core/packed.txt), so the folder is not one world file alone and is
#           never taken for a core; the zip carries core/<name>.exe and core/<name>.world.eg as before. Proof: gig-book's copy, rebuilt, runs.
#       ii  a: Create repo / New project lays the core at once (work/core.eg laid and idea, the same as Build: core.exe adopt core/default, idea/idea.eg his words)
#           and keeps the folder on the repo; Build finds it there ("it was there").
#       iii c: each tab writes what it makes as a file in the core's slot (a note: idea/notes/<n>.eg with its cause; a Build task's piece where it is now), and
#           runs the project's core once after (tables), so the core chains it. A cause beyond "the folder": a file that says cause = "..." is chained with it
#           (core.eg _noticed), the core's change, Emerge first.
#       iv  d: the Ideas tab shows one line read from the core's events and versions: the idea at the top, each change under the one before.
#     Attack: running the project's core after each tab write is one process each time (late-bill: well under a second here); a tab that writes often may wait for
#       it. Measure it on ii before iii.
#     EMB24 (b) i BUILT 2026-12-19: project/made/system.eg writes core/packed.txt beside the packed copy; canvas.exe rebuilt. Proof: a copy of gig-book with the note runs
#       (tables ok; refused "two cores with one uuid" before). gig-book and client-jobs in zips-src given the same note (a file added, nothing else changed).
#     EMB24 (b) ii BUILT, NOT YET SHOWN 2026-12-19: Project.lay (project/project.eg), made.begun alone, the project being built untouched; work/core.eg idea() writes new
#       words over the old (a version in the core's chain). Idearium: repo/build-plan.js pipelineLay (its own ask file), called in the background by the create route
#       for a bare repo (api/index.js); pipelineBuild keeps a laid project's folder whatever words Build is given. MEASURED: Project.lay of tip-split into Nexus
#       build/emb24: ok, laid = 1, 10.5 s: crf-cie-eg, idea/idea.eg his words, tip-split.eg. NOT YET: Idearium restarted (COS, his), and Create repo on his screen.
#       The coder ran node --check on the two edited JavaScript files: a JavaScript tool, against his law; said.
#     EMB24 (b) ii SHOWN 2026-12-19 on his screen: Idearium restarted (his take of p-mxu83qa23); New project "tip-jar", no words: repo nexus-id-repo-a84b0285, its
#       folder zips-src/tip-jar laid within 20 s (crf-cie-eg, idea, tip-jar.eg), its Ideas tab's Build card says "laid". First press failed: the page waits 6 s for
#       the create and Idearium was still loading after the restart (ERR_ABORTED, no repo); second press made it. Its notes answered in 4.1 s (Cortex's store).
#     FOUND, fixed before he uses it: New project with words presses Build at once, while the lay runs; Build picked the folder again (the same one, or tip-jar-2)
#       and ran the pipeline beside the lay. Now: Build takes the folder being laid, and the queue waits for any lay to end before it runs a build. A lay that
#       begins while another project is building runs beside it; if it fails, Build lays it, as before (said in Idearium's log).
#       Built: repo/build-plan.js _laying (Build takes the folder being laid; _pump waits for every lay before a build); ui/js/app.js New project sends his words
#       with the create (the lay's idea holds them from its first version) and waits 30 s for it, not 6. NOT YET: Idearium restarted to load build-plan.js (his,
#       in COS); New project with words shown. Until then, the one that runs makes New project without words safe; with words it can still race.
#     NEXT (iii, iv): a laid core has no chain until it runs: Project.lay runs it once (tables), so the line starts at his words; the Ideas tab reads that line.
#     EMB24 (b) iv REBUILT AS ONE AREA 2026-12-19. James: "rebuild the idea tabs. make it fucking useful, stop being fucking lazy." · "not like a child from 1992. like a
#       competent ui designer. yeah it was lazilily stacked, instead of rebuilt. like it should be showing the idea, look at the pipeline, automation engine, and fucking canvas."
#     READ FROM THE CODE: the canvas core (raid/canvas/canvas.eg) holds automation (Run: one step at a time, doing/held/done/failed) and view (picked, eye); automation holds
#       pipeline: flow (Flow: steps with does/needs/gives; a wire is a name one gives and another needs; gaps = names needed that nothing gives) and idearium (Project, Build,
#       Ideas, Gate, Refactor, Words). Idearium's server asks canvas.exe (repo/build-plan.js _ask, Project.lay); a run's tasks, log and words are kept in pipeline-runs/<repo>.json.
#       NEXUS/CORE is every folder of Nexus no other system owns: raid/ and its six cores are in it.
#     THE TAB, one area, not three boxes: (1) the idea: his words (the root), state, counts read from the core; (2) the line: the core's events newest first, each with its
#       cause and file, the idea at the root (core line, Emerge core.spec LN1); (3) the pipeline: the run's tasks as the Flow lays them (columns by what each waits on), each
#       with what it gave, and the EGX-drawn canvas of it as before (PL21); (4) the cores: each core in the repo's folder, its slots open or filled, its files and versions;
#       (5) writing: a note, an idea, a decision or a todo kept, any given to Build; (6) for a system repo, its specs with plan + build, as before. Old functions kept, laid anew.
#     PROOF: on his screen, late-bill or a project like it, and NEXUS/CORE: the idea, the line with causes, the pipeline's tasks, the cores. Measured: how long the line takes.
#     EMB24 (b) iv BUILT AND SEEN 2026-12-19 (ledger e17): late-bill and NEXUS/CORE on Idearium's own page. Line read by core.exe line: 73 ms a project, 8.5 s for NEXUS/CORE's 20 cores, kept after.
#       OPEN: iii (notes and lanes as files in the core's idea slot); a system repo's words; a folded core shows no events until it runs.
#     EMB24 (b) iii, 2026-12-19, after iv (e17, another session). James: "Taken, go on". MEASURED on tip-jar (laid at New project): its line had 0 entries, a laid
#       core has no database until it runs; built once (core.exe build) 1.7 s and asked tables 0.14 s: 8 entries, idea/idea.eg at version 1, his words the
#       baseline; changes after it are events. Idearium's line (lineOf) saw it on the next ask.
#     iii, the smallest pieces: (1) Project.lay builds the laid core and asks it tables once (work/core.eg ran), so every project's line starts at his words.
#       (2) A note saved on a project with a core is written in its idea slot, idea/notes/<id>.eg, and the core is asked tables once after (in the background), so
#       the note is an event of its line ("came", cause "the folder"). The note list still reads lib/repo-notes.js (shared by the all-notes view and COS's
#       projects); it reads the core next. A cause beyond "the folder" (core.eg _noticed) is Emerge's change: later.
#     Attack: a project being built has its exe held; tables asked then may fail; nothing is lost, the core notices the file on its next run.
#     EMB24 (b) iii (1) BUILT AND MEASURED 2026-12-19: work/core.eg ran, project/made/started.eg (new, one function), Project.lay calls it; canvas.exe rebuilt (the first
#       build said "canvas did not build" with no reason; the second built: not understood, said). Project.lay of tip-split: ok in 9.5 s; its line 8 entries at once.
#     (2) BUILT, NOT YET LOADED: repo/build-plan.js chainInto; api/index.js notes route: a note added or changed on a project with a core is written to
#       idea/notes/<id>.eg (a field, as idea.eg is) and its core asked tables in the background. MEASURED by hand on tip-split: tables 132 ms, the note "came",
#       cause "the folder", 8 -> 12 entries; the core still builds with it. NOT YET: Idearium restarted (his), a note on tip-jar seen in its line on his screen.
#       node --check used again on two JavaScript files: against his law, said.
#     EMB24 (b) iii (2) SEEN 2026-12-19: Idearium run again by cos-core (see the COS map, FOUND LIVE 2026-12-19); a note written in tip-jar's Ideas tab became
#       idea/notes/note-12de469c18.eg in its core and an event ("came", cause "the folder"): 8 -> 12 entries. The Cores card showed 8 until its next read.
#       (1), a cause beyond the folder, taken by the session "GPU support for performance" (Emerge core.eg); the list reading the core: still open.
# EMB25  WHAT WAS SAID IS WHAT IS MADE, SPEC 2026-12-19. James: "act like you know nothing about code and create a new repo. see if you can get a full project from it". Before code.
#     SEEN: Cake orders, typed as a person would ("...keep track of my customers, their name and phone number. And their orders, what cake they want, the day they need it, the price, and if they paid me yet. An order can be
#     new, baked or picked up. I want to see how much money people still owe me."): 10 of 10 tasks, "built and checked", and it kept Customer, Name and Phone number, with fields the 3b made up; no order, no price, no paid.
#     End: what is kept is what was said, and what was asked and is not in it is said on the page. Cause: things.eg reads one list and stops at the first full stop; "their name" is taken for a thing. The check proves
#     that the buttons work, never that it is the app asked for. The 3b is asked for what the words do say, and it makes it up.
#     a. made/heard.eg, rules only, no model. A sentence that keeps, and the ones after it that go on ("And their orders, ..."), read an item at a time: "their <more than one>" is a thing that belongs to the one before it;
#        "their <one>", "the <one>", "what ...", "if ..." are kept of it. "An order can be new, baked or picked up" is its stage. What a thing belongs to is asked of the 3b only when the words do not say it.
#     b. a task, "heard": each sentence that asks for something, against what was made from it. One that nothing was made from is said word for word: not in it yet. Home and Ideas say "built, 1 thing you asked for is
#        not in it yet" instead of "built and checked".
#     c. a total over what is kept (how much they still owe) is the next piece: things and sums in one app, open since EMB23.
#     proof: the words of every project built so far read by the tests, and Cake orders again from the page: customers with name and phone number, orders of a customer with cake, day, price, paid and stage, and the total said as not in it.
# EMB25 d  THE CHECK IS HIS GAP, SPEC 2026-12-19. James: "really? look at the intelligence system." "look at liminal space, gap hunter, ase, and gap, and my framework, and the lenses. anything the intelligence system has." Before code.
#     READ: intelligence/gap/hunter.js and liminal/index.js, run on five ideas typed as a beginner would: 0 gaps in all five; their patterns are for conversation and for code. ASE is not in Nexus: Repos/Ideas/src/spatial-ase and
#       ase-persistent-scanner.html, a fingerprint of how a person writes. What fits is their form, not their word lists:
#       negative space (liminal 6, negative-space.lens): a thing approached whose expected part is absent. ASE: the value-enactment gap, what is stated against what is shown. gap/predicate.js: a gap has a check, and is
#       closed only when the check is false AND an artifact exists. liminal space L3/L0: a chain that ends nowhere hangs, and is said.
#     WRONG IN (b) AS BUILT: heard_left looked for "want", "remind" in the sentences it had not read, and never at what was made; it could say "all that was asked for is in it" with a thing missing.
#     d. heard_gaps(words, made): made is read from the spec that was written (its records, their fields and choices). An item said to be kept is closed only by a name in made that carries one of its words; an ask is open
#       until something is made from it. "All of it is in" is said only when none is open. One road: heard_left goes.
#     e. his lenses on an open gap (raid/pipeline/lenses/fill.eg, SE21) only after fill.trial.eg is run: SE21 says "first measured" and no measure is written there.
#     d SEEN 2026-12-19: Cake orders from the page: customers (name, phone number), orders of a customer (cake, day, price, paid, stage), used by its own buttons, kept after closing. But "Go on" takes the road "there", which had
#       no "heard": the page said "built and checked", 0 gaps, with the total not in it. So "heard" is on every road that starts from a person's words; words that are a spec themselves are read by the spec's own gaps.
#       Also seen: Idearium ended at 03:17 while building, in a shortage of memory, its cause not known; its page said so, and Go on went on from there.
#     d AS BUILT AND SEEN 2026-12-19: heard.eg heard_gaps(words, made), system.eg "heard" on every road but a spec's own; tests 3 of 3; canvas.exe rebuilt. Cake orders on its page: "Built, 1 thing you asked for not in it yet",
#       "not in it yet: I want to see how much money people still owe me." 6 of 6 tasks, 141 s. e: the trial was run, see SE21 MEASURED: the lenses are not joined here.
#     New project, from the page: "making it..." at once, the project open and building in 17 s (27 s of nothing and then lost, before).
#     Lent tools, a new project from the page, 2026-12-19: right on its first build, 10 of 10 tasks, 234 s: tools (name, cost, lent out), friends (name, phone number); "They must bring a tool back within 14 days." named as not in it.
#       WRONG: the 3b said a friend belongs to a tool. It is only asked whether a later thing belongs to an earlier one, never the other way round, so the right answer was not one of its choices. Open.
# EMB26  ANY KIND OF APP, SEEN WELL, ITS HISTORY KEPT, SPEC 2026-12-19. James: "It should show the build history. Like this needs to work for all projects. So fixed specific to cake app isn't useful. It has to build agnstically.
#     Using different domains, apps. Beautiful UIs. Like get it to make ui. All of emerge and egx. Like I want to be able to make anything fiverr needs. Look at the spec workshop." Before code. It is GN's path (the pipeline map, 2026-12-19).
#     MEASURED: 12 kinds of job in a person's words through road() and heard.eg: 11 of 12 wrong: booking, landing page, game, quiz, dashboard, timer, logo, converter, task board, portfolio and drum machine all go the numbers' way
#       with nothing typed; only a budget is read right. A build writes over the one before (pipeline-runs/<uuid>.json): no history. Every app has one look, coreface.eg 880 x 560, which uses no gradient, shadow, typeface or mood of EGX's.
#     FRAMEWORK. End: he says any job; a page for it is on his screen, looking made for it, with every build it had. Have: EGX (gradient, shadow, layouts, typefaces, mood, shapes as fields), one face for every core, the end-state
#       framework's look questions (lettering, background, words, accent, motion), the workshop's templates and parts, every core's rules and what-ifs. Gap: the kinds are not told apart (knowledge); the look is asked and goes nowhere
#       (capability); the runs are not kept (capability). Before the cause: Build knows two roads and the second takes whatever the first refuses. Downstream: every project, built or not. Slope: the one face and the one reader, not an app.
#     a. HISTORY: a run put by when the next begins, in the project's own run file: what was said, what was made, what was missing, how long. On Ideas and Home of every project. The last run of those built before is their first.
#     b. THE LOOK: coreface.eg, for every core: a typeface, depth, an accent and a ground taken from the words when they say one, else from the project's own name (the same each time); and a VIEW chosen by the shape of what is kept,
#       never by the app: stages are a board, a date a diary, words alone cards, numbers a list with its totals. He can change it on the thing.
#     c. THE KINDS: a block for each, GN's: things, numbers, page (what is only shown), steps (states and moves, time, score). Told by rules; asked of the 3b, as a choice, only when the rules say nothing. A kind with no block is said to have
#       none: it is never built as another.
#     proof: the same 12 jobs, and others not used while making it: told right, or said plainly as not yet; those that can be built, built from the page and seen.
#     b. AS BUILT 2026-12-19: coreface.eg. Colours from a colour the words say, else from the name; views board, list, cards and chart, the first by the shape of what is kept, the others a press away and kept; totals over what is
#       kept, worked out by rule; one open beside its list. A page drawn in 46 to 73 ms. The ten apps and tests that use it pass, nothing in them changed. Not done: a typeface each, a diary for dates.
#     c. MEASURED before building: the 3b alone, one choice asked the same way: 19 of 27, and sure of itself when wrong. A kind their words name is that kind; else the 3b, an example for each kind and the kinds in another order each
#       time: 26 of 27, and 13 of 14 not used while making it (the miss was a rule: "save" money read as keeping; the rule is gone).
# EMB26 d  A PAGE, the third block (GN4's page), before code. The road "page": its first task says the kind and who said so; "what is on it": the parts the words name, in their order (a headline, n of something, a picture, a
#       button, a passage), by rule, the 3b naming them only when the words do not; then one task a part, the 3b writing its words, held to a length. A FACT (a price, an address, a phone, hours, a date, a name) is never made up:
#       it stands as a place for the person to fill, and is named as a gap. Its face: pageface.eg, EGX, the colours coreface.eg works out, scrolled; each word changed on itself in edit mode.
#       Proven as the others are: packed, opened with no window, every part seen, its button pressed, put away and back.
#       A game, a picture and a sound have no block yet: their build stops at its first task and says so plainly.
#     attack: a page in Emergence is not a page on the web: a Fiverr job wants one a visitor can open. Said as open; not claimed.
# EMB26 e  FOUND by building four jobs from the page, 2026-12-19, before code:
#     the pipeline's core was started twice at once when a project was made while another was building; the build stopped and gave no reason. Each start now waits for the one before it (build-plan.js _runCore).
#     "what would a person fill it with: text, number, yes or no" was close to a guess: 15 of 40 at most over three runs. Asked as two small questions, is it a tick, is it only a number: 42 of 52, 12 of them kept back to the end.
#     a thing with nothing to call it by (a product with a price and a count) is given a name, first; said in what came of the step.
#     the numbers' face takes its colours from coreface.eg as the others do; its scene stays the app's own file, changed on itself.

EMB24 (b) iii FS — THE CORE SEES ITS BUILD, AS A STEP (2026-12-19)
  His words: "this should all be showing in the automation engine canvas pipeline, as steps." · "yes. fix it. do it right"
  READ: a build ends when every step is done (build-plan.js _read: tasks.every done). Every road's last step is the piece: the page road (made/page.eg page()), the
    system road (made/system.eg system(), whose system.core step builds the core before its face and piece are written) and the numbers road (build/work/tasks.eg).
    After the piece nothing builds or opens the project's core, so what the build wrote into its slots is not in its line: 17 of the built projects have files
    their core never saw (muddy-paws 12: spec/tasks/*.task, ui/page.eg, ui/muddy-paws.eg; its line empty, "2 files, 1/3 slots"). The one piece that builds a core
    and opens it, build/work/core.eg ran(), is used only when a project is laid (made/started.eg).
  FS1 every road ends with one more step, seen: "Its core, built again with all it was given, and opened: each file in its line". It needs what the piece gives
    and gives "core seen". It is a step like the others: on the map, in the Ideas tab's pipeline, in the canvas, with what came of it.
  FS2 one unit does it, build/work/seen.eg: ran() (core build, then <name> tables), then the core's own database read, as core line reads it: came = how many files
    it holds and how many entries its line has. A core that does not build or open is the step failed, with why.
  FS3 nothing else moves: the system road's system.core step stays (it folds the core for the zip); a run laid before this has no seen step until it is laid again.
  PREDICTION: a page project built again shows 11 steps, the last "seen" done, and its Ideas tab's core shows every file the build wrote (ui/, spec/tasks/) and a line
    with them as came events; canvas tests as before.

EMB24 (b) v — THE TABS FEED EACH OTHER (2026-12-19)
  His words: "need to be able to give feedback on any of it. also like in the code tab. the menu per file for history, maybe hook that into the database" ·
    "yes, the tabs inform each other. can you make it all integrated. then can you make the ideas and spec numbers accurate." · "ignore the: have the spec libraruy" ·
    "for now" · "but not the spec tab"
  READ (measured on his screen, 09:30): the header says ideas 693, specs 257. Of the 257 specs 233 are RAID's contracts, made automatically (their repos are kept apart
    in the library as "RAID contracts"); 24 are his projects'. Of the 693 ideas, 652 are said once and not made by a RAID run: 23 are "track how much water i drink"
    typed by test runs, 27 came from raid-run. A note is { body, title, kind, tags }: it cannot say what it is about. The Code tab's history is Idearium's commits
    (lib/repo-history.js), never the core's line; the core's line (core line, LN1) is read by the Ideas tab only.
  V1 the two numbers say what they count: ideas = his open ideas not yet a project, each said once, none made by a RAID run; specs = the specs his projects hold
    (RAID's contracts and Nexus's own left out). Each names that in its hover.
  V2 feedback on any of it: every step in the pipeline, every event in the line, the open file in the Code tab and the Spec tab's spec carry "say something about this".
    What is said is a note about that thing: the note keeps about (what it is: a step, a file, an event, the spec) and cause (the event it answers, when there is one).
    Its file in the core's idea slot says cause = "<that event>", so the line shows it with its cause (core.spec FC1), and the Ideas tab's Written down shows what it is about.
  V3 the Code tab's file history reads the core: beside the commits, the open file's own events in its core's line (came, changed, left, with cause) and the notes about it.
  PREDICTION: header 652 and 24; a word said on Muddy Paws's page.piece step shows in Written down "about page.piece" and in the line as came idea/notes/… ;
    one said on ui/page.eg in the Code tab shows in the line with cause the file's last event, and in that file's history.

EMB24 (b) vi — A CORE TAKES OVER ITS SYSTEM (2026-12-19): spec only, in Emerge's core.spec.eg ADDENDUM 2026-12-19 (MG), the same in Nexus's copy. His words there.
  The first piece: one bottom job of Idearium moved into its core end to end (MG1 seams, MG3 the compiler as the gate, MG4 the one line rewired). His call: which job.

# EMB27  NO HAND HOLDING: EVERY GAP LABELLED, LOGGED AND FILLED; THE TEST IS A SYSTEM ALREADY BUILT, SPEC 2026-12-19. Before code.
#   His words: "can you get idearium building larger and more complex system.s no hand holding. it needs to solve errors, constriants, fill gaps" · "or a spec of a system that has been built
#     already. also all gaps need to be labled and logged to the project ledger,"
#   MEASURED (the 20 run files, raid/pipeline/idearium/data/pipeline-runs, read 2026-12-19): 16 done, all one sentence and one kind: things (corner-shop 16 tasks), a page (muddy-paws 31), numbers
#     (loan-payoff 13). Every one that did not finish handed its problem to the person:
#     warm-or-cold ("Type in a temperature in celsius and it shows fahrenheit and kelvin."): 4 of 7, "\"Fahrenheit and kelvin\" is not clear: nothing that is known fits. Say in the words how it is
#       worked out" (made/does.eg, kind sum). Two causes under it: ends.eg cuts at ", and " and not at " and ", so two ends were read as one; and a sum is one known thing, an op and another
#       known thing (sum.eg), so 9 / 5 and 32 have nowhere to stand.
#     tool-test: "no draft held: of five ways it was worked out, only 0 came to the same numbers: say the words plainer".
#     star-catcher: canvas.exe Project.begin failed, the run's only words "Command failed".
#     the ceiling, said by the code itself (made/does.eg, kind): "Build cannot make one yet: so far it makes lists of things, calculators and pages". Also "add \"It tells me ...\"" (kind ends).
#   READ: a gap today is a string on a task (t.gap) in the run's json file and in a .task file; never an entry in the project's own core, so core line never shows one. Two vocabularies exist: the
#     kernel's eight (world.eg GAP_TYPES: logical, evidential, temporal, assumption, contradiction, structural, contextual, causal) and his six (core.spec CJ6: context, map, knowledge,
#     understanding, constraint, capability).
#   FRAMEWORK. End: a spec or sentence goes in; the build runs to its end with no word asked of him; every gap it met is in the project's ledger, labelled, with what filled it or why it is still
#     open. Have: the roads, the 3b as a field (EMB16b), first (the gap before), heard_gaps, the lenses, GL in core.spec (a gap closed by his formula), FC1 (a file's cause into the core's line),
#     core line. Gap: capability (a refusal ends the build), map (the gaps are not in the ledger). Before the cause: every road returns ok false with a sentence to the person. Downstream: every
#     project. Slope: the refusals, one place each, then the larger systems.
#   a. LABELLED AND LOGGED. Every gap the build meets is an entry of the project's own core (its folder's core, the one core line reads): { label: one of his six, kind: the kernel's type,
#     where: the task and file, seen_by: the rule, check, lens or test that saw it, cause: the step's event, pressure, whose: "system" or "person", state: open | filled | closed, came: what
#     filled it }. Written as the core writes any event: a gap file in the project's slot with cause = the step (core.spec FC1), or core.exe's own gap word if it has one (checked before
#     building, the simpler kept). The run file and the Ideas tab show the same rows, read from the core. Filled and closed are entries too, each with its cause.
#   b. NO STOP FOR WHAT THE SYSTEM CAN FILL. Each place that ends a build with a sentence to him opens a labelled gap instead, and the build goes on to fill it, by what exists: first (the gap
#     before), the 3b as a field held to names that are there, a rule, his lenses (GL). A FACT only the person knows (a price, an address, a phone: EMB26 d) is never made up: it is a gap whose is
#     "person", a place to fill on the thing, and the build does not stop for it. A build stops only when every way to fill a gap was tried and logged; it says "stopped, n gaps open", each by
#     its label, never "say it plainer".
#     b1 the sum road: a sum may hold a number as well as a known thing (9 / 5, 32), and ends.eg cuts at " and " between two things it tells.
#     b2 "no draft held": the five ways that disagree are a contradiction gap: each kept, what differs labelled, worked again from the gap before.
#     b3 "Command failed": the core's own words kept, never a bare exit; a capability gap.
#     b4 the ceiling: a kind with no block is a capability gap, logged, and (c) is how it is filled: by parts that have one.
#   c. THE TEST IS A SYSTEM ALREADY BUILT. The spec of a system that exists and runs is given to Build as its words. What is made is held to the real one: its spec's expectations, and the real
#     one's answers to the same asks. Each difference is a gap of (a), labelled. First warm-or-cold and tool-test again, zero asks; then a built system's spec, chosen by measuring which of the
#     specs from-spec reads whole and whose system answers asks today (his to change).
#   d. LARGER: a whole made of parts, each part built by a road that has a block, joined as cores through the pulse link (core.spec IC, measured working 2026-12-19) and a core for each layer (CJ).
#     After (a) to (c).
#   PROOF: warm-or-cold built with 0 asks (fahrenheit 77, kelvin 298.15 for 25); tool-test built or stopped with its gaps labelled; every gap of every run in the project's core line with its
#     label and cause; the built system's spec built, its differences listed as gaps; canvas tests as before.
#   PREDICTION: most first builds of a real system's spec stop with capability gaps named (kinds with no block), not with a sentence to him.
#   b1 AS BUILT AND MEASURED 2026-12-19: made/ends.eg cuts at " and " last; made/sum.eg _expr (a thing as known names and numbers, a grammar of those names, 7 asks, 4 alike) when no sum of two
#     known things fits or agrees; made/does.eg takes it (needs = what it uses). canvas.exe rebuilt (48 s). warm-or-cold built again from Idearium's own Build, its old tasks put by (kept): done,
#     0 asks, a zip. Ends "Fahrenheit, Kelvin" (two, right). Fahrenheit "(1.8 * temp_celsius) + 32", 77 for 25, 4 of 7 (right). KELVIN WRONG: "temperature in Celsius divided by fahrenheit",
#     0.32, 7 of 7 alike, by the old road of two known things (fahrenheit was known by then); check said "nothing missing". The proof proves a sum runs, never that it is true.
#     Also seen: Idearium was started again at 16:19 in the middle of the first try, its cause not found in COS's logs; Build was pressed again.
#   b5 NEXT, FOUND BY b1: TRUE, NOT ONLY RUNS. Each worked-out thing is held to a second reading that does not see the sum: the 3b asked for the value itself for the usual numbers, as a
#     number (grammar), several times; the sum's value against it. They disagree: a contradiction gap (a, labelled), the other road tried (names and numbers), and kept only where the two
#     readings meet. Agreement among the asks of one road is not truth (7 of 7 here was wrong).
#   c MEASURED 2026-12-19, the first built system: Open Loops. His words: "im talking like this." with OPEN-LOOPS-SPEC.md, the ADHD Toolbox that runs it (Projects/2-Products/Open Loops/
#     Rabbithole-main/toolbox) and Embodiment Alarm. Build had already taken that spec whole (run nexus-id-repo-d922141f, zips-src/open-loops-spec): "keeps Loop, MicroQuest, ExposureTier,
#     DischargeEvent, PatternSet, OpenLoopsSnapshot, Widget, Commitment. 6 things can happen, 64 rules, 0 gaps", a page for each thing, a button for each event, it opens.
#     THE REAL ONE (toolbox/kernel): 15 modules, 1,230 lines, 27 routes: the bait engine (curiosity, provocation, pattern), concepts, the outside vocabulary, rewind (snapshot, list, restore,
#     clear), widgets with toggle, commitments with upcoming and the alarm, tiers changed only by activate; 55 checks in its test.
#     WHAT BUILD MADE OF THE SAME: the 8 things, their fields, 6 events, and 5 checks of allowed values (solvability, status, mode, bait_mode, source). The behaviour, every one of the
#     64 rules, is kept as its sentence (spec r1 to r64) and done by nothing: no bait is made, "not_now costs nothing" is a comment above responded(), no tier rule, no dormancy, no rewind,
#     no widget toggle, no upcoming. And it said 0 gaps. A rule that is only words is the largest gap there is, and it was counted as none.
#   c1 FIRST, FROM THIS: a rule kept only as its sentence is a gap of (a): label capability, seen_by "the spec's rule, nothing does it", one for each, in the project's core. "0 gaps" is said
#     only when every rule is done by a part or checked by a test. Then each is filled as (b) says, the bait engine's three first (§6, 6b, 6c: rules with examples in the spec itself),
#     each proven against the real toolbox's answers for the same asks (its test/run.js checks are the expectations).
#   PREDICTION: Open Loops built again shows about 60 capability gaps, not 0, before any is filled.
#   c1 REVISED, his, before code. James Brooks, 2026-12-19: ".tasks and its corrasponding .idea". Each gap is a .task, and beside it the .idea it serves: the rule's own sentence, his words,
#     kept as Idearium keeps an idea (ideas/kept/ideas_kept.eg keep: a box file, an open loop until its contract is fulfilled), once for each rule (ref = project.rule id). READ: the spec reader
#     already marks every rule unbuilt (emerge/kinds/spec/written.eg units: a rule's unit has body false); nothing read it.
#     made/rule_gaps.eg, called by the system road's read step: each rule no part does is spec/tasks/<rule id>.task { does: the rule, is: "open", gap: "capability: the spec's rule, nothing
#     does it yet" } and idea/ideas/<uuid>.idea { text: the rule, by: James Brooks, source: the spec, ref, tags rule and capability }. Both are in the project's slots, so its core takes them
#     into its line at the seen step (FS1). The read step says "n rules nothing does yet", never 0 gaps when they are open. The coder's reading, his to correct: in the project's own idea slot,
#     not Idearium's ideas store, so his Ideas header is not filled with a spec's sentences. Filling them (the bait engine first) is the next piece; until then they stay open and said.
#   c2 HIS ORDER, before code: MAP THE GAPS FIRST. James Brooks, 2026-12-19, while c1's build ran: "map gaps first: .map contract. creates a .gap for each dependancy in the .dag
#     understand each one, .understand. .context contract? like each one is a open loop that doesn't close unless the contract is filled. reinjects into the agent until it figures it out
#     or is stoppe.d then fill them in one by one, idea?"
#     The order (his): (1) a .map contract: from the project's .dag (its tasks' needs and gives) a .gap for every dependency nothing gives yet; (2) each .gap worked through as a
#     .understand, under its .context contract (what the gap needs to be understood: the rule, what it touches, what is beside it); (3) each is an open loop that closes only when its
#     contract is met, else handed back to the agent with what failed, until met or stopped; (4) only then filled, one at a time, each from its .idea (c1: the rule's own sentence).
#     READ, what exists: .task (made/task_file.eg) and .idea (ideas/kept/ideas_kept.eg, an open loop until fulfilled) are kept; context is a gate type (raid/pipeline/types/context.gatetype,
#     holds what passed); .dag is a known code extension (refactor/planning/walk.eg) and a project's DAG is its tasks' needs/gives; ideas_kept loop() closes a loop fulfilled or deleted.
#     .map, .gap, .understand and .context as contract files are not defined anywhere: each needs its definition first (EQ5: what a file is, schema, owner, writer, reader, kind), then a
#     ledger line. c1 as built (a .task and .idea per unbuilt rule at the read step) is step (1)'s first half: kept, and moved under the .map contract when that is defined.
#     Open, his to settle: whether .gap is the .task itself (a task with is "open" and a gap) or a file beside it; the coder's reading is a file beside it, linked by id.
#   c3 HIS, before code. James Brooks, 2026-12-19, asked what the brain core is and whether .map, .gap, .understand, .context are new file types: "theyre node types. but each step, piece,
#     task is a contract that has to equate to a tangible file." With the same hour's: "spec. file tree is where all the gaps are. like we need a map beyond the spec for the agents to use.
#     brian core and compartment, table for tasks queue".
#     READ: a node type is already a field file's kind (field <name> : <kind> id ... uuid ...: task, idea, entry); so map, gap, understand, context, brain core and compartment are kinds,
#     not systems, and none is named by the coder beyond his words. The coder's reading of "brian" as brain, his to correct.
#     THE RULE (his): every step, piece and task is a contract, and its contract is met only by a tangible file: the file it names exists, and reads as what the contract says. Not "it ran",
#     not "the model agreed" (kelvin, 7 of 7, wrong): the file. A contract with no file named is itself a gap. This is the closing test c2 needed, with GL4's formula and b5 on the
#     value inside the file.
#     THE MAP BEYOND THE SPEC (his): the gaps come from the spec's file tree (an empty slot is a gap, CA14); the agents work from the brain core and its compartment, the queue a table
#     in the core's database (database/tables.eg, one rule over the task and gap entries), not loose files. MEASURED against c1 the same hour: Open Loops wrote 64 .task and 64 .idea
#     files, and its core's line had 0 events: the loose files never reached the core. The table is the fix.
#   c4 HIS, before code: THE QUEUE IS THE CORE'S OWN SLOTS; BROKEN DOWN ONE BY ONE, RECURSIVELY. James Brooks, 2026-12-19: "what ever one gets small models coding huge projects." ·
#     "yes and everything is broken down one by one, each component, recursivelt".
#     READ, what exists (so nothing is built beside it): every core's database already has a slots table, "each gap the core leaves for what is put into it: open, or the files that
#     fill it" (crf-cie-eg/core/database/tables.eg, core/tree/slots.eg: a slot is a folder named by its id, open while nothing is in it), and a gaps table from "gap" entries. A slot's id
#     may be a path, so slots nest: that is the recursion. Measured on Open Loops after c1: the 64 .idea files reached the core (its idea slot lists them), but as files filling a slot,
#     not as gaps; the slots table showed 3 slots, none open. The coder's earlier "the loose files never reached the core" (c3) was half wrong, corrected here.
#     THE PIECE: made/rule_gaps.eg, at the read step, puts one slot for each rule no part does into the project's own core file (slots: [...]): { id: "rules/<rule id>", holds: the rule's
#     own sentence }. Its folder is empty, so the core's slots table shows it open: the gap, in the project's own database, its contract the rule, met only by a file in its folder (c3).
#     No loose .task or .idea is written for it (the ones c1 wrote are moved out, kept): the queue is the slots table. Breaking a slot down is more slots under its path
#     (rules/rule_5/<piece>), until each piece is one file the 3b can write; that recursion is the next piece, after this one is measured.
#   PREDICTION: Open Loops built again: its slots table holds 67 slots, 64 of them open (rules/rule_1 .. rule_64), idea, spec and ui filled.
#   c5 HIS, before code: SEEN ON THE CANVAS. James Brooks, 2026-12-19: "okay getting it coding end to en" · "the point of the canvas also is seeing divergence, mapping, debugging".
#     READ, what exists: Idearium's Ideas tab (ui/js/repo-ideas.js) already lays the run's tasks in columns by what each waits on (as flow/order/laid.eg lays them), with a canvas view, the
#     steps, the cores and their line from each core's own database, and a gap count (tasks with a gap, cores not ok, what is left). It is the other session's tab work (Idearium tab
#     architecture refactor), so built with it, not beside it.
#     MISSING: (1) the core's slots table: each slot open or filled, with the file that fills it (c4: the queue); a slot open counts as a gap on the tab. (2) divergence: where the build
#     parts from the spec, each a gap shown where it is: a rule only in words (c1), a value the second reading disagrees with (b5, kelvin), a step that failed and its own words (b3).
#     (3) the end to end: each open slot filled by the 3b, one at a time, its file proven, the slot turning filled on the canvas as it happens.
#     BLOCKED 2026-12-19 16:52: Idearium does not start (index.js lines 71 and 259 still name ../../../intelligence after intelligence moved to raid/intelligence); the other session asked.
