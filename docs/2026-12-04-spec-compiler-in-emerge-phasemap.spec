spec:

  # docs/2026-12-04-spec-compiler-in-emerge-phasemap.spec — the spec compiler rebuilt ground up in Emerge: deterministic as the foundation,
  # the gaps filled by the build agents. MAPPED ONLY: nothing is generated until this map is whole and he has read it (his rule, below).
  # James Brooks, 2026-12-04, verbatim: "I mean if we map it all first, each primitive needed, axiom, everything else needed. Use emerge as the
  # reference for creating each spec. Dag and pre-req per gate including and in relation to the phases while breaking them down into all the
  # gaps inbetween the contract and the end state. Like map it all out before generating anything." · asked what it covers: "Like the idearium
  # spec compiler but rebuilt for emerge. Like as deterministic as possible as the foundation. The rest are gaps that need filled in by the build
  # agents."
  # His earlier words this builds on: 2026-11-07 (CIE_D7, docs/2026-11-06-cie-eg-build-phasemap.spec): "yeah move it, until we have something to
  # slot in the gap it will leave. then we could even invent something ground up, thats another point of emerge. build towards a world a bit
  # more me." · 2026-12-04 (his order, CLAUDE.md): "we need to upgrade the spec compiler to use the new primitives, to spec emerge code instead.
  # that way we can map first then each primitive be chunked like emerge does automatically." · 2026-12-04 (raid/spec/2026-11-14-idea-hub-phasemap.spec):
  # "like the system has a full spec of everything. identity(kind and file name) context (history and relationship if applicable) intent(what its
  # functions, capabilites, and purpose serve.) like the gap field primitives. as clean and ledgable as possible."
  # The idea and the calls are his. The census, the readings and the order of phases are the coder's, named as such, for him to correct.

  meta:
    name:        spec-compiler-in-emerge
    version:     0.0.1
    author:      james-brooks
    created_at:  2026-12-04T00:00:00Z
    status:      mapped (nothing built; his "map it all out before generating anything")
    language_stack: [emerge]
    purpose: >
      A spec, written as an Emerge file of kind spec, is compiled by Emerge itself: everything the spec fully states (identity, context,
      intent, the contract, the end state, every part's takes and gives, every gate, the DAG and its prerequisites, the tests, the wiring)
      is emitted deterministically, with no model; what it does not state is a named gap, each one between the contract and the end state,
      handed alone to the build agents (reuse from Pillar first, the graphs' predictive table next, a small model last).
    tagline: "Determined first. Only the gaps are guessed, one at a time, each behind its gate."

  # ── What exists, read 2026-12-04 (the coder's census) ──────────────────────────────────────────────────────────────────────────────────
  census:
    the_old_compiler: >-
      idearium/spec-engine/spec-compiler/ (moved from Emerge 2026-11-07, CIE_D7; about 10,000 lines of JavaScript with its tests). Its spec,
      SPEC_COMPILER.spec: tiers T0 and T1 emit with zero model tokens (CC-002), T2 and T3 one chunk per node (CC-003, CC-004); the build host
      asked before emitting (CC-001); every file recorded with its hash (CC-005). Engines: kg-builder (the knowledge graph), gap-field-engine,
      invariants-engine, tier-contract, target, emit-emerge (Emerge output), emerge-check, t2-gate, reply-engine, ring-buffer, baseline-tracker.
      Reads YAML specs. Its tests: idearium/spec-engine/spec-compiler/test/ (build-spec, gap-field, invariants, kg, propagation, reply-engine,
      target, tier-contract). The behaviour to keep: what T0/T1 determine; what to drop is his "old noise" (not yet named, asked below).
    the_place_in_emerge: >-
      emerge/emerge/spec/emerge.adaptive.spec: a file runs by its kind; "spec (compiled into phases)" is a kind (AD3, files
      emerge/kinds/spec/handler.eg; LATER, pinned on A_D0). Kinds are bundles (AD10, built 0.60.686: emerge/kinds/handler.eg, a kind = a box
      in the registry + its handler file). Boxes (box = field, his 2026-12-04) hold boxes (AD2). So the compiler is the spec kind's handler.
    the_primitives_to_use: >-
      Pillar's contracts (pillar/contracts/contracts.eg), each with takes, gives, fails, from: pillar:constraint (reduces valid future
      states), pillar:transition, pillar:observation, pillar:gap (missing information required to evaluate a constraint: missingVariable,
      affectedConstraint), pillar:lens, pillar:seed, pillar:history, pillar:level (each node at a level with parent and children; its hash its
      summary plus its children's), pillar:budget, pillar:field, pillar:identity (canonical form and hash), pillar:link (cause → effect),
      pillar:expectation (declared before: this must cause that within N ticks), pillar:event, pillar:gate. No new primitive is named here
      (§16.8: his names only); where one is missing it is said as a gap of this map, for him to name.
    emerge_pieces_to_reuse: >-
      emerge/kinds/open.eg and handler.eg (a box handed to its kind's handler); emerge/kinds/ledger.eg (each act an entry, §7.8);
      emerge/kinds/schema.eg (a box checked against its declared shape); emerge/kinds/test.eg (a test box); emerge/emerge/field/field.eg (RF1:
      a judge on every transition and relation, built 0.60.601); emerge/emerge/field/wave.eg (mid, swing, sigma, delta: each measure against
      its own baseline, §11.5); emerge/emerge/lang/MAP.md (the grammar's words); the native compiler and its checker (types, the first
      refusal with its line); idearium/spec-engine/phase-specs.cjs and phase-ledger.cjs (phases, their graphs and the phase ledger: reused,
      not rewritten, until the spec kind replaces them, his call).
    the_agents_side: >-
      cos/automation (the pipeline that runs the build: steps, gates, branches grown on refusal, deps.eg, the ladder IF22, the run ledger);
      cos/automation/reuse.eg (a passed step is not run again); GL1 (docs/2026-10-02-emerge-field-memory-build-phasemap.spec, expanded
      2026-12-04: the graphs' predictive table, each word a gate, feedback loops, CPU); the small models through inference/ (PC18).

  # ── What is determined, what is a gap (the coder's line, for him to move) ───────────────────────────────────────────────────────────
  determined_vs_gaps:
    determined_no_model:
      - "identity: kind and file name; its hash (pillar:identity)"
      - "context: history and relationships, read from the ledgers and the links already recorded (pillar:history, pillar:link)"
      - "intent: the functions, capabilities and purpose the spec declares, as written"
      - "the contract (what must hold) and the end state (what is true when done), as written"
      - "every part's takes and gives, its fails, its level (pillar:level: parent and children)"
      - "the gaps: every give the end state needs that no part, no Pillar entry and no existing file provides (pillar:gap, named with what is missing and which constraint it blocks)"
      - "the DAG: each gap and each part ordered by what it takes; a cycle refused with the cycle named"
      - "the gates: one per edge (§5.18), each a constraint (pillar:constraint) with its prerequisites; each gate built on the one before it"
      - "the expectations declared before any run (pillar:expectation): what each step must cause, within what"
      - "the tests a part's takes, gives and fails imply (the shape tests); the spec's own examples as tests"
      - "the emitted Emerge: each part's file with its signature, its box, its tests and its wiring; bodies only where the spec states them"
      - "reuse: a gap Pillar already fills (same takes, gives and tests) is closed with that entry, nothing generated"
    gaps_for_the_build_agents:
      - "a body the spec does not state: one gap, one brief (only its part, its takes, gives, tests and neighbours: CC-004), behind its gates"
      - "a test the spec cannot imply (behaviour beyond the shape): proposed by an agent, accepted only by him or by a stated axiom"
      - "a name the spec leaves open: never invented (§16.8); asked of him"

  decisions:
    SE_D1_map_before_generating:
      status: "DECIDED 2026-12-04 (his)"
      james: '"Like map it all out before generating anything."'
      text: >-
        For this work and for every spec it compiles: the whole map (each primitive needed, each axiom, each gate with its DAG and
        prerequisites, every gap between the contract and the end state, tied to the phases) exists before anything is generated. A spec
        whose map has an unnamed gap or an unordered gate emits nothing and says what is missing.
    SE_D2_deterministic_foundation_gaps_to_agents:
      status: "DECIDED 2026-12-04 (his)"
      james: '"as deterministic as possible as the foundation. The rest are gaps that need filled in by the build agents."'
      text: >-
        The compiler never calls a model. Everything it can determine it emits; everything else leaves it as a named gap (pillar:gap), and the
        build agents fill the gaps through the pipeline, one gap at a time, each filled body checked by the gates the compiler emitted.
    SE_D3_emerge_is_the_reference:
      status: "DECIDED 2026-12-04 (his)"
      james: '"Use emerge as the reference for creating each spec."'
      text: >-
        A spec is an Emerge file of kind spec (boxes, AD2), checked by Emerge's own checker, using Pillar's primitives as its vocabulary; the
        compiler is the spec kind's handler (AD3), not a separate program. YAML is not read.
    SE_D4_the_old_compiler_stays_until_replaced:
      status: "DECIDED 2026-12-11 (his): \"The old spec compiler. Comparing it against the new one and archiving it is your call. do it.\" (was PROPOSED, the coder's reading of his CIE_D7; acted on 0.60.887)"
      text: >-
        idearium/spec-engine/spec-compiler keeps serving Idearium until the Emerge compiler gives the same determined output on the specs
        that matter (SE10's proof); then it is archived (§0.3), not deleted.

  open_for_him:
    - "the old noise: which parts of the old compiler not to carry (asked 2026-12-04, not yet answered: raid/spec/2026-11-14-idea-hub-phasemap.spec)"
    - "the format: .eg boxes (kind spec) only, or node files too (asked 2026-12-04, open)"
    - "the axioms as gates: CRF1 (warp/spec/warp-2.spec) is HELD since 2026-11-06 on his 'I'm not confident about the axioms'; today's words ('axiom, everything else needed') may lift it"
    - "A_D0_lift_the_pin (emerge.adaptive.spec): the spec kind (AD3) waits on it"
    - "GL1's LATER (declutter 2026-10-09): the predictive table the agents use first, waiting on his word"
    - "which spec is the first one compiled (the coder proposes the spec compiler's own spec: the loop closes when it compiles itself)"

  # ── The phases: smallest unit first (§3.5), each its own file; depends_on is the DAG; gates say what each must pass before the next ──
  phases:
    SE0_the_census_and_the_old_noise:
      status: "DONE 0.60.877: the census below; drops settled on his laws (his 2026-12-11: 'i just need the core finished')"
      depends_on: []
      axioms: ["§8.6 reuse before build", "§3.3 map before build", "do not guess"]
      files: [docs/2026-12-04-spec-compiler-in-emerge-phasemap.spec]
      does: >-
        The old compiler read engine by engine against what this map determines: each engine marked keep (its behaviour becomes a phase
        below), drop (his "old noise"), or gap (behaviour no phase yet covers). Nothing is ported line by line.
      relationalfield_out: "every engine of the old compiler has a mark, and every 'drop' is his"
      proof: "the census table in this map, each engine with its mark and the phase that keeps it"
      # ── The census, 2026-12-11 (0.60.877; his: "get the compiler done. might be a branch with some work in ti"). No branch, worktree or
      #    stash in Nexus, Emerge, Emergence or EmergentGraphics holds Emerge-side work on this map: built so far is SE6's decompose.eg
      #    (0.60.774) and genesis.eg (map_idea). Read from each engine's own header and sections, raid/pipeline/idearium/spec-engine/.
      #    Marks: keep (its behaviour becomes the named phase), reuse (Emerge already has it, §8.6: nothing ported), drop (PROPOSED: his
      #    to confirm, the old noise), gap (behaviour no phase covers yet). Nothing is ported line by line.
      census:
        spec-compiler/compiler/kg-builder.js (615):        "keep → SE1, SE6: a spec read as a graph of modules, events, schemas; in Emerge the spec is a field and its graph WARP 2's (field/process.eg)"
        spec-compiler/compiler/invariants-engine.js (572): "keep → SE7: the graph's hard guarantees, read as the relational field on every edge; violations are named, never thrown"
        spec-compiler/compiler/gap-field-engine.js (656):  "keep → SE4: gaps derived from violations and the graph, never authored"
        spec-compiler/compiler/baseline-tracker.js (302):  "reuse → field/relationship.eg: every measure against its own baseline (§11.5) already lives there"
        spec-compiler/compiler/ring-buffer.js (446):       "reuse → WARP 2 links and the ledger (lang/cie/ledger_warp.eg): causal memory, every change from its cause"
        spec-compiler/compiler/pipeline.js (557):          "reuse → field/process.eg: the compiler as a stream of steps, each a WARP 2 link"
        spec-compiler/warp/index.js (132):                 "reuse → field/process.eg (the same, in JS)"
        spec-compiler/compiler/reply-engine.js (457):      "keep → SE10: what runs next, from the gaps (with cos/automation/deps.eg)"
        spec-compiler/compiler/tier-contract.js (321):     "keep → SE9, SE10: the line between what is determined (emitted, T0/T1) and what goes to an agent (T2)"
        spec-compiler/compiler/emit-emerge.js (178):       "keep → SE9: emit .eg and .test.eg for what is determined"
        spec-compiler/compiler/t2-gate.js (291):           "keep → SE10: a model fills what is not determined, checked before it lands"
        spec-compiler/compiler/model.js (89):              "keep → SE10: the model behind one interface (the ladder, smallest first)"
        spec-compiler/chunk/index.js (367):                "keep → SE10: the smallest brief a small model needs for one unit (briefs.eg)"
        spec-engine/chunk-dispatch.js (354):               "keep → SE10: a brief's retries and its verification on disk"
        spec-engine/compiler-t0.js (321):                  "keep → SE9: the file tree first, a build that writes nothing fails"
        spec-engine/templates.js (322):                    "keep → SE1: templates, genesis the one (his 2026-12-06: 'we have a genesis template')"
        spec-engine/warp-build-dispatch.js (232):          "reuse → field/process.eg"
        spec-compiler/build-spec.js (118):                 "keep → SE11: build any project from its spec, one command"
        spec-compiler/compiler/emit.js (739):              "drop (§17.13 Emerge only): TypeScript emitters (package.json, tsconfig, .ts); Emerge only (§17.13)"
        spec-compiler/compiler/index.js (734):             "drop (§17.13 Emerge only): the TypeScript T0/T1 compiler; its Emerge half is emit-emerge.js (kept)"
        spec-compiler/compiler/target.js (81):             "drop (§17.13) the language choice (Emerge only); keep → SE5 its 'what is already built'"
        spec-compiler/compiler/host.js (158):              "drop (sovereignty 2026-12-09, no servers between systems): a host to report to; replaced by each system's drawbridge, direct through its core"
        spec-compiler/lib/compiler.js (123):               "drop (sovereignty 2026-12-09): the HTTP door (POST /api/spec-compiler/*); no servers between systems (2026-12-09)"
        spec-compiler/compiler/emerge-check.js (68):       "drop (no command line in the background, his 2026-12-11; §17.13): shells out to Emerge's command line; in Emerge the check is native (<cie>/check.eg)"
        spec-compiler/events-compiler.js (84):             "drop (architecture 2026-12-10, input runs through WARP 2): a taxonomy of the JS stream's events; events are WARP 2 links now"
        spec-compiler/verify.js (280):                     "drop (no new JS, §17.13): a JS smoke test; each phase brings its .test.eg"
        spec-engine/guardian-extract.js (88):              "drop (SE1, a spec is an Emerge file): prose chunks to YAML for a bridge that is gone; a spec is an Emerge file (SE1)"
        spec-engine/index.js (2218), its sections:
          create, chunks, prompts, file tree first:      "keep → SE1 (a spec and its blocks), SE9 (file tree first), SE10 (a chunk's prompt is its brief)"
          next pending chunk, its dependency check:      "keep → SE6 (the DAG decides what is ready)"
          storage (JSON manifests, sidecars, Cortex mirror tables, caches, archive/expand, soft-delete): "drop (persistence is .eg node files, his 2026-11-14; no JSON, 2026-11-01): the manifests, sidecars, tables and archive"
          agent per chunk, the dispatch's return address: "keep → SE10"
          ingest a repo or zip into a spec, root hash:  "gap: the reverse direction, an artifact read back into its spec (his 2026-12-11 end state first: 'drop in any file and the canvas reverse engineers it'); no SE phase holds it"
        spec-engine/phase-specs.cjs, phase-ledger.cjs:   "not the compiler: the phase tools every map uses; out of this census"
      census_open:
        - "the drops, settled 2026-12-11 (his: \"i dont know . i just need the core finished\"): each rests on a law of his already written, cited on its line, not on the coder's taste"
        - "the one gap (ingest, the reverse direction) goes with EGX's end-state-first, after the core, his order (2026-12-11: \"this is way later. until the core is finished\")"

    SE1_a_spec_is_an_emerge_file:
      status: "DONE 0.60.880: slice a 0.60.877 (the spec kind's shape as data, shape.eg); b 0.60.878 (template.eg, block.eg: filled, synthesized or a gap); c 0.60.880 (genesis.template.eg, Emerge's genesis, the kind's default_schema for a new system; template.eg bound_default)"
      depends_on: [SE0_the_census_and_the_old_noise]
      axioms: ["§5.18 the gate is the file", "A_D1 the kind is declared", "§16.8 his names only"]
      files: [emerge/kinds/spec/spec.kind.eg, emerge/kinds/spec/shape.eg, emerge/kinds/spec/tests/shape.eg, emerge/kinds/spec/block.eg, emerge/kinds/spec/template.eg, "idearium/spec-engine/blocks.yaml (config, read by route)", "idearium/spec-engine/templates/ (config, read by route)"]
      does: >-
        The shape of a spec as boxes: identity (kind, file name), context (history, relationships), intent (functions, capabilities, purpose),
        contract, end state, parts (each with takes, gives, fails, level), axioms named. Read and checked by Emerge (schema kind), refused with
        its line when a box is missing.
      relationalfield_in: "SE0's marks"
      relationalfield_out: "a spec with every box passes; one missing box is refused naming it"
      proof: "shape tests: a whole spec passes; each box removed in turn is refused by name"
      expanded_2026_12_04_templates_and_schemas_as_blocks: >-
        James, 2026-12-04: "yes but uses templates and schemas to define boundaries for the spec. each as blocks to fill in or synthesize."
        The boundaries of a spec are not written by hand per spec: a template (which blocks a spec of this kind has) and a schema per block
        (what a filled block must hold) define them. Each block is either filled (the person or the spec states it) or synthesized (the
        compiler derives it from the others, or it becomes a gap). Reuse, not new (§8.6): Idearium's blocks.yaml (his 2026-09-03: "using a
        yaml with block ids for each block. each block is a slot for the chunks."; meta, purpose, axioms, schema, api, events, integration,
        failure_modes, build_order, tests), its templates (idearium/spec-engine/templates/: genesis.spec, architecture-spec, the system
        templates) and Emerge's schema kind (emerge/kinds/schema.eg). They are read through Idearium's door, never copied (§5.9); Emerge
        holds the block's kind and checks a block against its schema. Files added: emerge/kinds/spec/block.eg, emerge/kinds/spec/template.eg.

      expanded_2026_12_10_genesis_the_default_schema_specs_as_fields: >-
        James, 2026-12-10: "like specs should be fields i feel like." · "what about implimenting that structure in emerge. genesis as the
        default schema?" · "specs, schemas, templates, define the shape of the structure of the field. the field is what makes everything
        dynamic. like giving creativity a structure." · "okay. this would also make emerge immensely easier," Expanded (phases expand): first,
        genesis.spec (raid/pipeline/idearium/spec-engine/templates/genesis.spec) rewritten as an Emerge file of field boxes, the default schema:
        the shape every new system's spec is checked against, read by MOD-SPEC-GENESIS (emerge/kinds/spec/genesis.eg, built 0.60.755) from the
        .eg instead of the text. Then every spec a field file in that shape: each box filled by him or synthesized by the compiler, else a gap
        named. The coder's reading, to confirm when built: the .eg replaces the text file (one copy, §5.9), its version line and addenda kept
        as boxes; nothing named by the coder (§16.8). Architecture: docs/architecture-spec/architecture-spec.spec ADDENDUM 2026-12-10.
    SE2_identity_context_intent:
      status: "DONE 0.60.881: identity.eg 0.60.879 (canonical form, SHA-256, 3/3); context.eg (history, relationships, each named source opened, a gap when none is named or one cannot be read) and intent.eg (as declared) 0.60.881, 4/4"
      depends_on: [SE1_a_spec_is_an_emerge_file]
      axioms: ["§7.8 ledgers, not logs", "§5.17 systems announce themselves"]
      files: [emerge/kinds/spec/identity.eg, emerge/kinds/spec/context.eg, emerge/kinds/spec/intent.eg]
      does: >-
        Each determined: identity's canonical form and hash (pillar:identity); context from the ledgers and links already recorded
        (pillar:history, pillar:link), never re-read whole (the 2026-12-04 forensic audit); intent as the spec declares it.
      relationalfield_out: "the same spec gives the same identity hash every time; context names its sources"
      proof: "deterministic: compiled twice, byte-equal"

    SE3_contract_and_end_state:
      status: "DONE 0.60.881: chain.eg 0.60.879 (the bidirectional plan, 7/7); contract.eg (each thing that must hold, a constraint) and end_state.eg (each expectation and the gives it needs; one naming none is a gap) 0.60.881, 4/4"
      depends_on: [SE1_a_spec_is_an_emerge_file]
      axioms: ["§3.3 map before build", "EMB6 the end state first (docs/2026-10-17-pieces-not-order-phasemap.spec)"]
      files: [emerge/kinds/spec/contract.eg, emerge/kinds/spec/end_state.eg]
      does: >-
        The contract (each thing that must hold, as pillar:constraint) and the end state (each thing true when done, as pillar:expectation),
        read and checked: every end-state item names the gives it needs.
      relationalfield_out: "every end-state item is reachable in principle: it names at least one give"
      proof: "a spec whose end state names a give no part could supply is reported, not refused (that is a gap, SE4)"
      expanded_2026_12_04_bidirectional: >-
        James, 2026-12-04: "each contract should plan birectionally from the end state to the contract." His method, already built once:
        FA11_bidirectional_causal_chain (DONE 0.60.287, lib/intent-flow.js; docs/2026-10-29-finish-any-project-phasemap.spec), his
        2026-10-29 "Yes the same way I reason. Bidirectional causal changing.": backward from the end state (what each end-state item needs),
        forward from the contract (what each part gives); the meeting set is the DAG; a need with no giver, or a give nothing needs, is a gap
        or a side effect. Every contract the compiler reads is planned this way before any gap is handed on; the chain is reused, carried into
        Emerge (emerge/kinds/spec/chain.eg), not re-invented, and lib/intent-flow.js archived when it passes the same tests (IF-05 among them).

    SE4_the_gaps:
      status: "DONE 0.60.881: gaps.eg gathers every gap in pillar:gap's shape (missingVariable, affectedConstraint, source, level, tension), one per hole, most pressed first; 4/4. Shadow space and Intelligence's gap tools (the expansion) not yet joined: their census is open"
      depends_on: [SE2_identity_context_intent, SE3_contract_and_end_state]
      axioms: ["his 2026-12-04: all the gaps inbetween the contract and the end state", "§1.2 nothing silently fails"]
      files: [emerge/kinds/spec/gaps.eg, emerge/kinds/spec/tests/gaps.eg]
      does: >-
        Between the contract and the end state: every give the end state needs that no part, no Pillar entry and no existing file provides is a
        gap (pillar:gap: what is missing, which constraint it blocks, its source). Gaps at every level (pillar:level): a part's own missing body
        is a gap inside its parent's.
      relationalfield_out: "every gap names missingVariable and affectedConstraint (pillar:gap's own fails)"
      proof: "a fixture spec with three known holes yields exactly those three gaps, at their levels"
      expanded_2026_12_04_shadow_space_and_tension: >-
        James, 2026-12-04: "shadow space reasoning, by filling in gaps surrounding structure, look at intelligence system, immense gap tools
        same with my framework. my brain hates gaps but tension is how i create." A gap is read by its surroundings, not only its own record:
        the structure around it (its neighbours' takes and gives, its level's parent and children, the edges' constraint fields) bounds what
        can fill it. The tools that exist for this, to be reached by their owners' routes, never copied:
        his shadow and negative space reasoning (his 2026-09-29, 2026-10-01: "gates every step, with verification when needed, negative and
        shadow space reasoning"; lib/shadow-space.js SH1, 0.39.322: a change acts in a shadow first, every absence a gap);
        Intelligence's gap tools (intelligence/gap/: GapHunter v3's hunter, predicate, ledger; intelligence/liminal and liminal-space: the
        boundaries between; intelligence/synthesis; intelligence/spatial: the lattice and sigma);
        the gap field (idearium/spec-engine/spec-compiler/compiler/gap-field-engine, lib/gap-field);
        his framework (docs/innovation-toolkit*.md).
        Tension is kept as the signal, not cleared away: each gap carries its tension (how much structure presses on it), and the most
        pressed gaps are worked first. Which of Intelligence's tools serve which part is a census still to do (SE0).

    SE5_reuse_from_pillar_first:
      status: "DONE 0.60.882: reuse.eg asks the sources it is handed, in order (Pillar's through pillar/contracts/contracts.eg provides(gives)); a gap one fills is closed naming the entry and version, the rest stay open naming who was asked; 4/4. Open: schemas and the drawbridges as sources (the drawbridge his 'maybe', to confirm); every passed part added to Pillar after SE10"
      depends_on: [SE4_the_gaps]
      axioms: ["§8.6 reuse before build", "his 2026-12-04: Also need to add Reuses from pillar first"]
      files: [emerge/kinds/spec/reuse.eg, pillar/contracts/contracts.eg]
      does: >-
        Each gap looked up in Pillar by its takes, gives and tests: a match closes the gap with that entry (nothing generated), said in the
        ledger. Every passed part is added to Pillar afterwards (his: functions and primitives in Pillar and Emerge), so reuse grows.
      relationalfield_out: "a gap closed by reuse names the Pillar entry and its version"
      proof: "a fixture gap Pillar already fills is closed without a model; one it does not fill stays open"
      expanded_2026_12_04_nexus_first: >-
        James, 2026-12-04: "schemas or pillar, or checks the drawbridge also maybe like each component registy. from nexus first, then only
        generate if needed." · "basically map from nexus, then determine unknowns." The lookup is not Pillar alone. In order, each by its
        owner's route (§5.9, §5.16): the schemas (Emerge's schema kind, each system's own), Pillar's contracts and crystals, then each system's
        component registry through its drawbridge (the routes, commands, events and components it already offers). Only a gap none of them fills
        is generated, and it says which sources were asked (§1.2). The "maybe" in his words read by the coder as: the drawbridge is asked too,
        after Pillar; to confirm.

    SE6_the_dag_and_prerequisites:
      status: "DONE 0.60.882: dag.eg orders every part, end-state item and gap node by what it takes, each node's prerequisites; a cycle refused and named exactly; a phase whose depends_on contradicts its nodes reported; 4/4. The decomposer (raid/pipeline/decompose.eg) built 0.60.774"
      depends_on: [SE4_the_gaps]
      axioms: ["his 2026-12-04: Dag and pre-req per gate including and in relation to the phases", "§3.3"]
      files: [emerge/kinds/spec/dag.eg, emerge/kinds/spec/tests/dag.eg]
      does: >-
        Every part and every gap ordered by what it takes (a give before its taker); each node's prerequisites listed; tied to the phases
        (each node names its phase, and a phase's depends_on agrees with its nodes'); a cycle refused with the cycle named.
      relationalfield_out: "a topological order exists, or the cycle is named; every phase's depends_on agrees with its nodes"
      proof: "fixture: a cycle is named exactly; a phase whose depends_on contradicts its nodes is reported"
      expanded_2026_12_04_decompose_anything_with_edges: >-
        James, 2026-12-04: "like the decomposition can work on anything with defined edges, like using the contraint fielsd". The DAG and
        its decomposition are not about code: any whole whose parts have defined edges (a spec, a system, a pipeline, a process, a document)
        is broken down the same way, each edge a constraint field (§5.18; RF1, emerge/emerge/field/field.eg, a judge on every transition and
        relation), recursively until each piece fits who does it. Already his and mapped: the fractal decomposition (his 2026-10-02, "even
        chunking chunks recursively, or fractal decomposition recursively", docs/2026-10-02-fractal-graph-any-size-agent-phasemap.spec)
        and the rung's "a step that fails becomes smaller steps" (PC8). This phase reads edges, never kinds of content, so one decomposer
        serves all of them.
      expanded_2026_12_07_the_smallest_representable_piece:
        his: >-
          "thats why it needs to break down smaller steps. \"what is the smallest representable piece of this step?\"" · "yes but the
          compartment would have the map. the dag executable. the end state contract. each gate could be compartment,each gate builds the
          database or the index" (2026-12-07, after 0.60.772 gave Copilot compartments and the coder named a 3b getting steps wrong as the limit)
        does: >-
          His question is the decomposer's, word for word, asked of every node that is not yet the unit: "what is the smallest representable
          piece of this step?" Its answers are the node's children (backward.eg propose); asked again of each until one gate checks it and the
          smallest model fills it (UD24's unit, §3.5). The request's compartment holds the map, the executable DAG and the end-state contract
          (SE3); each gate is a compartment of its own, and what a gate finds builds the request's database or index (his 2026-12-02 law: the
          database is the working memory). Copilot's request compartments (0.60.772, raid/copilot/working/) are where it starts.
        status: "BUILT 0.60.774 (raid/pipeline/decompose.eg, 9/9; a step in run.eg); the live run against the 3b waits on inference's restart"
        the_backup_question:
          his: '"yes, that works at each level. back up question. What is even 1% of the solution or of the nexts end state or anything, then it could map out one percent at a time in thoery. also out of emerge right?" (2026-12-07)'
          does: >-
            When the first question gives nothing a gate can check, the decomposer asks his second, word for word: "What is even 1% of the
            solution or of the next end state?" The 1% is a node with its gate; once it passes, the question is asked again of what is left,
            so the whole is mapped one percent at a time, each percent on disk. Both questions at every level; written in Emerge, as the rest
            of the pipeline (§17.13).
        the_framing_questions:
          his: '"what constraint or problem would make this impossible? also: What would make this possible?" (2026-12-07)'
          does: >-
            Asked of every node once, before it is broken down. What would make it impossible is kept on the node as its constraints, each with
            how to check it is not in the way; they go into the contract as the gate's guards. What would make it possible becomes the steps the
            node needs first (his "pre-req is the onditinoss for the onditions"), broken down like any other. Built 0.60.775 (decompose.eg
            frame, 13/13).
        the_questions_as_a_framework:
          his: '"what do i need to know in order to begin this step" · "also like what is your evidence to support that claim. what is your counter evidence?> this can be frameworks. or per gate or what ever" (2026-12-07)'
          does: >-
            His questions are one framework, a field file he edits (raid/pipeline/frameworks/decompose.framework.eg), each question with a role:
            constraints, prerequisites and knowledge asked once per step first; pieces then percent break it down; claims (his evidence and
            counter-evidence questions) asked of every answer whose role is in claims_for. What must be known to begin is kept on the step with
            where to find it; an answer with no evidence is an unverified claim, said on the step, never taken as known (his 2026-12-02: "all
            unknown is gaps"). A step may name its own framework (per gate); another framework is another file in the folder. The contract's gates
            carry guards, knows and claims. Built 0.60.776 (14/14). The coder's reading, his to correct: the evidence questions are asked of the
            answers that change the DAG (pieces, the 1%, prerequisites), not of constraints or knowledge, to keep a 3b's calls per step down.
        the_framework_live_on_the_3b:
          his: '"what can it do. lets get some value and test this end to end." (2026-12-07)'
          does: >-
            Run live on the 3b three times (231 s broken format; 8.8 s the whole answered UNIT; 72 s a three-level tree, 22 open steps, 8
            unverified claims). Each answer is held to a grammar (his 2026-12-06 autocorrect); the whole is never offered UNIT; each question
            has its own example; run.eg asks through say_held. Built 0.60.777. Found: the checks are often the 3b's guesses, and evidence is
            always NONE because the model has no source; evidence must come from a tool (a search, a page through Clear Glass). Open.
        the_hostile_attack_and_the_confidence_score:
          his: '"thats what the evidence question and hostile attacks are for also the confidence score" (2026-12-07, said of the 3b''s guesses stated as facts)'
          uses: >-
            His hostile attack, already built for screens (raid/pipeline/redteam.eg, his 2026-12-06 "use the adversarial system to red team or
            hostile attack"; its skip check redteam.overlap reused), and his toolkit's Section 10 Hostile Verification questions, word for word
            (docs/innovation-toolkit-addendum.md: "What is the weakest assumption?" · "Where could this fail silently — the failure mode nobody
            sees coming?"). The confidence score is his toolkit's Fidelity (docs/innovation-toolkit.framework Part 6: "Fidelity = signal clarity
            (confidence the info reflects reality)" · "Fidelity is the filter").
          does: >-
            A new role in the framework, attack: each of its questions is asked of every claim after its evidence and counter evidence, held to
            a grammar of one line, HOLDS: <why it still stands> or FAILS: <how it breaks>. An answer that repeats the claim back is a skip, kept
            as no verdict. Each claim gets a confidence score from 0 to 1, worked out, never asked of the model: 0.2 for the model's word alone,
            +0.4 with evidence, -0.2 with counter evidence, +0.2 when every attack holds; any attack that FAILS caps it at 0.1 and leaves the claim
            unverified. The coder's reading of the weights and of which two of his ten Section 10 questions are the default is his to correct;
            the framework file lists the attack questions, so he adds the other eight by editing it.
          depends_on: [SE6_the_dag_and_prerequisites]
          files: [raid/pipeline/decompose.eg, raid/pipeline/frameworks/decompose.framework.eg, raid/pipeline/test/decompose.test.eg, raid/pipeline/redteam.eg]
        one_question_then_the_smallest_outcome:
          his: '"we can do one question at a time. then we can build the smallest minimal outcome. then we can expand it from there." · "that should work across domains. systems. etc." · "like that should cut down on ram." · "yes i want evidence. i want it coding, building uis. applications. solving problems, etc" (2026-12-07)'
          reading: >-
            The coder's reading, his to correct: (1) each model call carries one question about one step and nothing else, the rest read from
            disk, so the context stays small; (2) the first thing built is the smallest outcome that works end to end and is checked; (3) every
            expansion is the next question asked against that working outcome, so it grows from something proven. Across domains because the
            questions never name the domain; only the evidence does: code is run against its test (EMB2_ollama_writes_emerge_for_the_pipeline,
            docs/2026-10-17-pieces-not-order-phasemap.spec), a UI is read in Clear Glass, a problem's facts come from a search or a page.
            RAM: a small prompt needs a small context window, and the KV cache grows with it; a prediction, to be measured on the 3b (the
            same run at -c 8192 and at the smallest window that holds one question).
          status: OPEN
          depends_on: [SE6_the_dag_and_prerequisites]
        structural_borrowing_and_cross_domain_verification:
          his: '"also structural borring across domains, cross domain verificino" (2026-12-07, said while Copilot''s framework was being proven end to end)'
          reading: >-
            The coder's reading, his to correct: his cross-domain synthesis (docs/innovation-toolkit*.md; CLAUDE.md 2026-11-04: an idea carried from
            one field into another) as two framework roles. Borrow: "what already solves this same structure in another domain?" — the step's
            shape (inputs, the change, the check) matched to one proven elsewhere (in Nexus first: its crystals, its kinds, its tools' compartments),
            its pieces borrowed instead of guessed. Verify across domains: the borrowed structure's known failure modes and checks become the
            step's hostile attacks and its evidence to look for; a claim that holds in its own domain and in the one it was borrowed from scores
            higher than one checked once. Not built.
          status: OPEN
          depends_on: [SE6_the_dag_and_prerequisites]

    SE7_a_gate_on_every_edge:
      status: "DONE 0.60.883 as relational fields (his 2026-12-10: 'we stop using gates. we use relational fields'): emerge/kinds/spec/relationalfield.eg, not gates.eg; a field on every edge carrying what the taker takes, the giver's refusals and the spec's axioms, each building on the fields into its giver; a missing field and a weaker one reported; a body breaking a requirement stopped at its edge; each block's own field; written as an Emerge field file; 6/6. The edge tests as Emerge tests are SE9's emit"
      depends_on: [SE6_the_dag_and_prerequisites]
      axioms: ["§5.18 the gate is the file; every edge a constraint field", "his 2026-12-04: each gate builds upon the last", "RF1 (field.eg)"]
      files: [emerge/kinds/spec/gates.eg, emerge/kinds/spec/tests/gates.eg]
      does: >-
        One gate per edge of the DAG (pillar:gate over pillar:constraint): what the taker requires of the give (its type, its shape, its
        tests, the axioms the spec names), each gate built on the gates before it (a later gate assumes what the earlier ones proved). The gates
        are emitted as Emerge tests and as field judges (RF1), so the pipeline runs them.
      relationalfield_out: "every edge has a gate; no gate checks less than the one before it"
      proof: "fixture: removing an edge's gate is reported; a body that breaks a gate is refused at that edge, not at the end"
      expanded_2026_12_04_each_block_gated: >-
        James, 2026-12-04: "like each block can be gated, also." Every block gets its gate too, not only the edges: a block passes when it
        meets its schema (SE1) and the gates of the blocks it builds on; a filled block and a synthesized one pass the same gate. A block
        that fails its gate stops only what takes from it, and says which block and which rule (§1.2).

    SE8_the_axioms_as_gates:
      status: "DONE 0.60.883 for the axioms a spec names (emerge/kinds/spec/axioms.eg: each axiom's check written as data in the spec, refuses/requires/governs, or handed in by its owner; one with no check a named gap; 4/4). CRF1 stays HELD on his word: emerge/emerge/field/axioms.eg untouched"
      depends_on: [SE7_a_gate_on_every_edge]
      axioms: ["his 2026-12-04: axiom, everything else needed", "CRF1_the_axioms_as_constraints (warp/spec/warp-2.spec), HELD"]
      files: [emerge/kinds/spec/axioms.eg, emerge/emerge/field/axioms.eg]
      does: >-
        The axioms a spec names become gates on the edges they govern (editable design and build axioms, his 2026-12-04: design philosophy,
        quality checks, what enterprise grade means and how it is enforced). A spec naming an axiom with no check is a gap, said.
      relationalfield_out: "every axiom a spec names has a check or is a named gap"
      proof: "fixture: an axiom with a check refuses a body that breaks it; one without is listed as a gap"

    SE9_emit_what_is_determined:
      status: "DONE 0.60.884: emerge/kinds/spec/emit.eg out(): each part its own file (run(have), its body as stated or Emerge's own gap statement as the hole), a brief per hole, the bundle in DAG order, the relational fields as Emerge tests, the fields file, a manifest with each file's SHA-256; twice byte-equal; 6/6. Emitted and built: 2 pass, the hole's 3 fail; filled, 5/5. Open: map and terrain bridged (the 2026-12-10 expansion: a project change read back into its spec)"
      depends_on: [SE5_reuse_from_pillar_first, SE7_a_gate_on_every_edge]
      axioms: ["CC-002 (the old compiler's): zero model tokens", "§3.5 each part its own file", "his bundles (emerge.adaptive.spec, 2026-12-04)"]
      files: [emerge/kinds/spec/emit.eg, emerge/kinds/spec/tests/emit.eg]
      does: >-
        For each part: its own file with its signature, its box, its tests and its gates; bodies only where the spec states them; the bundle
        file that wires a component's parts; the phase map's entries. Each file recorded with its hash (CC-005, through the ledger). Every
        open gap left as a marked hole with its brief beside it.
      relationalfield_out: "everything emitted passes Emerge's checker; each hole names its gap"
      proof: "the same spec emitted twice is byte-equal; the emitted tests run and the holes fail as expected"

      expanded_2026_12_10_map_and_terrain_bridged: >-
        James, 2026-12-10: "think we could potentially have it so you change the spec and it changes the project. map and terrain bridged".
        Expanded: emitting is not once. A change to a spec's field is related to the project fields it constrains and emitted into them, and
        a change in the project is read back into its spec (as emerge/emerge/lang/cie/js/chunks.eg reads a file's parts and relationships;
        the check "spec matches code", CK-086), so the map and the terrain never drift; each crossing a WARP 2 link with its cause
        (warp-2.spec ADDENDUM 2026-12-10). To confirm: both ways, or the spec leading and the project reported back. Architecture:
        architecture-spec ADDENDUM 2026-12-10 (consolidated), part 6.
    SE10_the_gaps_to_the_agents:
      status: "DONE 0.60.884: emerge/kinds/spec/briefs.eg plan(): one step per hole, each waiting on the holes it takes from, its input only its brief, file and tests, then the whole spec's tests; a nexus-pipeline node envelope written to the owning system's folder; 5/5. Two holes emitted, 1 pass 4 fail; both filled, 5/5. The runner per step (raid/pipeline/code-piece.eg) is the coder's reading, to confirm. cos/automation/deps.eg not changed (it already grows branches)"
      depends_on: [SE9_emit_what_is_determined]
      axioms: ["his 2026-12-04: The rest are gaps that need filled in by the build agents", "CC-004 one node per chunk", "IF22 the ladder"]
      files: [emerge/kinds/spec/briefs.eg, cos/automation/deps.eg, raid/pipeline/code-piece.eg]
      does: >-
        Each open gap becomes one step of a pipeline in COS (a .pipeline the compiler writes), its brief only its part, takes, gives, tests
        and neighbours; the ladder per step: Pillar reuse, then the graphs' predictive table (GL1, word by word, each word a gate), then a small
        model; each filled body passes the gates SE7 emitted before it is kept; refused, the step grows its branches (deps.eg).
      relationalfield_out: "every gap is a step; no step's brief carries more than its part"
      proof: "a fixture spec with two holes compiles to a pipeline of two steps; filled and gated, the whole spec's tests pass"
      expanded_2026_12_04_cos_automates_systems: >-
        James, 2026-12-04: "the reason i chose cos as the pipeline, that way it can automate systems, also. not just code. like each system
        could have its own pipeline." The compiled pipeline is not only a build: a spec of a system's work (a backup, an update, a migration,
        a restart) compiles to that system's pipeline the same way, its steps the system's own commands by route, its gaps what nothing yet
        does. Each system keeps its own pipelines in its own folder and serves them; COS imports them by route and runs them (already built:
        cos/pipeline/index.js sync() with registry.json pipelineSources, Idearium and Clear Glass so far, docs/2026-10-25-automation-engine-
        to-orchestrator-phasemap.spec). The compiler writes the .pipeline into the owning system's folder, never COS's (§5.9).
      expanded_2026_12_11_engine_steps: >-
        James, 2026-12-11: "i want each pipeline to use the automation engine. like can you expand each steps." · "not step spec." · "the
        steps are agnostic." (0.60.886) Each hole is two steps the engine already has, and the spec is only in their arguments: <part>-fill,
        a script step running raid/pipeline/code-piece.eg (one function, any function: Emerge's core first, then the model the step's agent
        ladder hands each attempt as {{vars.agent}}, IF22; his examples built and run natively) on the hole's question <part>.ask.eg (an
        Emerge field: its name, does, examples (it gives each give), into: its body file), gate emerge; <part>-check, a script step running
        the emitted S.check.eg on the part's own edges, gate build-pieces (missing at most 0). whole runs S.check.eg on every field, gate
        check. A fill waits on the check of every hole it takes from. A step program for spec steps (raid/pipeline/spec-step.eg) was
        written and removed the same turn: his "not step spec".

    SE11_it_compiles_itself:
      status: "DONE 0.60.885: emerge/kinds/spec/spec-compiler.spec.eg compiled by emerge/kinds/spec/compile.eg: shape met, no cycle, 32 relational fields none missing or weaker, its gaps exactly the 17 bodies plus the two texts it is handed; every module uses only parts the DAG puts before it; its no-model axiom holds of every module; twice byte-equal; 6/6. Opening a spec compiles it (the spec kind runs, emerge/kinds/spec.eg's handler). Open, his: the old compiler compared on the specs that matter and archived (SE_D4)"
      depends_on: [SE10_the_gaps_to_the_agents]
      axioms: ["SPEC_COMPILER.spec's own bootstrap: 'When the compiler can compile this file and produce correct output, the loop is closed.'"]
      files: [emerge/kinds/spec/spec-compiler.spec.eg]
      does: >-
        This compiler's own spec, written as a kind spec file, compiled by it: the determined parts emitted equal to the hand-written ones, the
        gaps exactly the bodies not yet stated. Then the old compiler's outputs compared on the specs that matter (SE_D4).
      relationalfield_out: "it compiles itself; its gaps are listed and nothing else differs"
      proof: "byte-equal determined output; the gap list matches; the old compiler archived on his word"

  # ── ADDENDUM 2026-12-04 (later the same day) — his correction: it is Idearium's, it speaks his grammar, it is for people who don't code ──
  addendum_2026_12_04_his_grammar:
    james: >-
      "Or map agents. What do you think? Like trying to also make as stable and reliable as possible." · then: "I mean like the spec
      compiler that uses my systems thinking grammer. Like where all the specs came from in idearium. This is also meant to be able to make it
      easy for people who can't or don't know how to code and give an interface to use. Thad what idearium is."
    context: >-
      Said after the coder showed SE0–SE11, which placed the compiler in Emerge as the spec kind's handler (emerge/kinds/spec/) and read only
      Emerge's own words. That reading is superseded by his words above (§8.8, the newer request wins); SE0–SE11 are kept (§0.3), their
      files to move with his answer below.
    where_it_already_lives_in_nexus:
      - "the place: Idearium (docs/atlases/idearium-atlas.md: ideas → specs → repos). An idea grows in the workbench, becomes a spec in
         Build → Spec Builder (the wizard: questions, then a spec; idearium/ui/js/app.js, idearium/spec-engine/templates.js), and is built
         chunk by chunk, reuse first (the component store, prior sections), a model last."
      - "the spec's sections: idearium/spec-engine/blocks.yaml (meta, purpose, axioms, schema, api, events, integration, failure_modes,
         build_order, tests); the templates in idearium/spec-engine/templates/ (genesis.spec, architecture-spec.template.yaml)."
      - "his systems-thinking grammar: skills/james-brooks/SKILL.md 'James's Coding Language (grammar map)' (end-state first, topological,
         compartments, propagation, gate semantics, residue awareness, relational field, open loops as signal…) and 'Ground all spec documents
         in systems thinking. Map meaningful variables.'; emerge/emerge/lang/his-grammar.yaml (his list to edit, 2026-11-17, PARKED: his
         'this is not what i want to focus on'); GapHunter v3's gap taxonomy (same skill file)."
    readings_to_confirm:
      where:
        a: "the compiler is Idearium's (its spec-engine, its wizard as the interface); Emerge gives it the spec kind and the checker, reached
            through Emerge's own door (§5.9). SE1–SE11's files move from emerge/kinds/spec/ to idearium/spec-engine/."
        b: "two parts: the interface and the grammar are Idearium's; the deterministic compiler is Emerge's spec kind (AD3), which Idearium calls."
        coder_recommends: "a — sovereignty puts it with the system that owns specs and the person's screen (§5.9, §5.15); Emerge stays the reference and the checker"
      map_agents:
        a: "let agents do the mapping (read an idea, write the spec)"
        b: "map the agents too: which agent fills which gap, on which rung, with what context"
        coder_view: >-
          On (a): not as the foundation. An agent's map is different each run and cannot be replayed, so it is not stable (§11.5 has no
          baseline to measure it against). Agents fit at the two ends: at the front, helping a person who can't code answer the wizard in
          their own words (each answer recorded as a box, shown back, accepted by the person); at the back, filling the gaps. The mapping in
          the middle (grammar → spec → gaps → DAG → gates) stays deterministic. On (b): yes, and it belongs here, as part of SE10.
    the_interface:
      - "a person who cannot code meets the wizard's questions, written in his grammar's words, never Emerge's; each answer fills a box (identity,
         context, intent, contract, end state); the screen shows the spec, its gaps and its DAG as it fills; a gap is a question back to them,
         or a step for the build agents. To map as a phase: the Spec Builder upgraded (phase to write once (where) is answered)."

  # ── ADDENDUM 2026-12-04 (his answer) — it moves from Idearium to Emerge; it was mapped; the merge asked ──────────────────────────────────
  addendum_2026_12_04_it_moves_to_emerge:
    james: >-
      "no it needs to move from idearium to emerge, we had that mapped already." · "like look at all of idearium. like should emerge and
      idearium just merge? also the pipeline canvas ui needs all the side tabs from whats been copied from idearium."
    decided: >-
      readings_to_confirm.where above is answered: neither a nor b. The compiler is Emerge's, as first written in SE1–SE11 (files under
      emerge/kinds/spec/). The coder's "a" (Idearium's) is withdrawn, kept here (§0.3).
    where_it_was_mapped (the coder missed it, said):
      - "EAS_D7_the_spec_compiler_is_emerges (docs/2026-10-31-emerge-as-a-system-phasemap.spec), his 2026-11-05: 'A.' — the compiler is Emerge's heart; Idearium a user through Emerge's door"
      - "CIE_D7 (docs/2026-11-06-cie-eg-build-phasemap.spec), his 2026-11-07: 'yeah move it, until we have something to slot in the gap it will leave. then we could even invent something ground up' — the JS went to Idearium for now (CIE8, BUILT 0.60.480)"
      - "so SE0–SE11 are the ground-up thing CIE_D7 names, and CIE8 is expanded by this map (logged), not replaced; when SE11 passes, the JS in idearium/spec-engine/spec-compiler is archived and Idearium's callers (phase-specs, compiler-bridge, the routes /api/spec-compiler/*) ask Emerge's door"
    his_grammar_and_the_interface: >-
      Kept from the addendum above: the spec reads in his systems-thinking grammar (skills/james-brooks/SKILL.md grammar map,
      emerge/emerge/lang/his-grammar.yaml) and serves people who cannot code. Where the person's screen lives follows his answer on the merge.
    the_canvas_side_tabs (already mapped, pointed at, not written again):
      - "PC8_operate_a_pipeline, expanded 2026-11-21 (docs/2026-11-08-pipeline-canvas-phasemap.spec): the side rail carries Idearium's repo tabs (Home, Idea, Spec, Phases, Code, Architect, Debug, Finish, Git, Intelligence, Notes, Versionium, Settings) as COS tabs, each moved by its own phase through the drawbridge (DB1–DB7), never stripped; additive tabs proposed: Gaps, the ladder, the tape, the flight record, the ledger"
      - "PC33 ui_2026_12_03, his 'i want the resective ui elements from idearium in relation to whats been migrated': the census of what moved"
      - "the canvas split (each side panel its own page: Inspector, Steps, Variables, Pipeline, Activity, Context, Build, Outputs, Terminal, Lineage, Changes, System)"
    census_of_idearium_2026_12_04 (the coder's, lines of code without data, node_modules, _archive):
      ui: "20,808 lines, 81 files: the screens (repo tabs, Spec Builder wizard, ideas, workbench, work surface)"
      spec_engine: "14,350 lines, 79 files: the spec compiler (to Emerge, this map), phase-specs and phase-ledger, templates, blocks.yaml, chunk dispatch"
      api: "12,756 lines, 2 files"
      lib: "10,395 lines, 45 files: workbench, rung (copy; COS's is cos/build/rung.cjs), gaps.eg, events"
      repo: "9,626 lines, 34 files: repos, import pipeline, roadmap, code tools"
      cli_and_rest: "about 5,600 lines (cli, architecture-spec, agent-suite, copilot-adapter, refactor, schemas)"
      already_moving_out: "the pipeline and build to COS (PC33, DB1–DB7, DB5); the compiler to Emerge (here)"
    the_merge (OPEN, his: the direction):
      question: "should Emerge and Idearium merge?"
      evidence_for: "after the compiler goes to Emerge and the pipeline to COS, what is left of Idearium is the person's side: ideas, workbench, the spec wizard, repos, notes, the atlas; a spec written in Emerge would have its editor beside its language"
      evidence_against: "EAS (2026-10-31, his axioms applied): Emerge is a sovereign system because Guardian, Copilot and Cortex use it; inside Idearium, Idearium going down would take them with it (§5.15 rule 3). Idearium's 73,000 lines of JS inside Emerge would also undo CIE's work (Emerge's JS removal) and §17.13"
      coder_recommends: "no merge: Emerge the engine (language, spec kind, compiler), Idearium the interface he named ('Thad what idearium is'), each reaching the other through its door; the tabs move to COS by PC8/DB. His call."

  # ── ADDENDUM 2026-12-04 — the merge answered; templates, schemas, blocks, gates, systems, edges (his) ──
  addendum_2026_12_04_blocks_and_edges:
    the_merge: 'DECIDED (his "yes" to "Should Emerge and Idearium stay separate, with Emerge as the engine and Idearium as the interface?"): no merge.'
    james: >-
      "yes but uses templates and schemas to define boundaries for the spec. each as blocks to fill in or synthesize." · "the reason i chose cos
      as the pipeline, that way it can automate systems, also. not just code. like each system could have its own pipeline." · "like each block
      can be gated, also." · "like the decomposition can work on anything with defined edges, like using the contraint fielsd"
    expanded: "SE1 (templates and schemas as blocks), SE6 (decompose anything with edges), SE7 (each block gated), SE10 (COS automates systems; each system's own pipeline)"
    reading_to_confirm: >-
      "but uses templates and schemas" read by the coder as: Emerge compiles, and the templates and block schemas Idearium already keeps
      (blocks.yaml, templates/) are what bound a spec, read through Idearium's door. The other reading: the templates and schemas move into
      Emerge with the compiler. Asked.

  # ── ADDENDUM 2026-12-04 — templates belong to their system; Idearium's role; reliability (his) ──
  addendum_2026_12_04_respective_system:
    james: >-
      asked whether the templates and block schemas stay in Idearium or move into Emerge: "the respective system." · then: "no maybe not.
      maybe idearium is the idea tracking, speccing, planning and phasing tool." · "i want the pipeline to code reliably. mapping is the way to
      do that. what else is needed"
    decided: >-
      Neither a nor b: each template and block schema lives in the system it bounds (a spec of COS's work is bounded by COS's templates, in
      cos/; Emerge's by Emerge's), served by that system's route (§5.9, §5.16). SE1 reads them by route from the owning system; Idearium keeps
      only its own and the generic ones. The coder's reading of "the respective system" as "the system the spec is about", to confirm.
    idearium_s_role (his, "maybe"; recorded as his leaning, not a decision): "the idea tracking, speccing, planning and phasing tool"; Emerge
      compiles; COS runs; Eravos draws.

  # ── ADDENDUM 2026-12-06 — Emerge replaces YAML; a request's pipeline runs through this compiler (his) ──
  addendum_2026_12_06_emerge_replaces_yaml:
    james: >-
      asked whether a request's pipeline door should be a small JS twin of planPhase writing YAML (Emerge has no YAML writer, CIE14) or YAML
      in Emerge first: "no emerge replaces yaml. the clearglass one gets  it working with agents from clearglass. so that would add imense
      capability. it runs through the spec compiler which needs to be remade for the emerge primitives." Before it, the same day: "get the
      copilot chat to create a build pipeline from a request like the water one, have it specced in the spec compiler and the rest of the
      pipeline to get it chunked and sent to each gate. have the end state branching backwards towards each dependancy, then pre-reqs for each
      condition. then connected to the raid compartment."
    answers: >-
      open_for_him "the format": Emerge, not YAML. A spec, and the .pipeline made from it, are Emerge files; no YAML writer is built and no JS
      door writing YAML is added. "the old noise" stays open.
    consumer: >-
      The first thing this compiler compiles is a request from Copilot's chat: its end-state DAG (raid/pipeline/backward.eg, needs = the
      conditions before a node) specced, chunked one gate per node with each condition's prerequisites, and run by RAID's pipeline in the
      request's RAID compartment. The coder's reading of "the clearglass one" as the Clear Glass autofill target (handoff 2026-12-06), which he
      ranks as the capability that lets Clear Glass's agents work; to confirm which comes first.

  # ── ADDENDUM 2026-12-06 (0.60.754) — SE1 expanded: genesis as the template, hollow, around an empty core (his) ──
  se1_expanded_2026_12_06_genesis_hollow_shell:
    james: "like can you make the genesis spec into all the components without anything added. like a hollow shell awaiting a core kind? like everything waits for the idea and slots into the empty core."
    built: >-
      emerge/kinds/spec/template.eg (part template, emerge/kinds/spec/spec-compiler.spec.eg): genesis.spec read deterministically and laid out
      hollow (emerge/kinds/spec/genesis.shell.eg): an empty core, 14 roots, 33 laws, 17 domains (109 terms), 71 components, 6 baselines, each
      slot holding nothing. The idea slots into the core; then the components fill in genesis's own depends order (33 ready first).
    proof: "eg test emerge/kinds/spec/tests/template.eg: 3 passed; the written shell reads back equal (box-value differ \"\")"
    still_open: "SE0's old noise; what fills a slot (SE4, SE5, SE10); SE1's shape refusals per missing box"

  # ── ADDENDUM 2026-12-06 (0.60.755) — genesis is the one template; an idea takes only what it needs (his correction of 0.60.754) ──
  correction_2026_12_06_only_what_the_idea_needs:
    james: "we have a genesis template. i didnt ask for a new one." · "like the system has to map the idea onto a spec and integrate the relevant components. not every component gets copies only onces needed for the idea." · "dag from every layer from the relationship from each component" · "im saying the workshop . field workshop thats dynamic towards the spec compiler rebuild" · "we need to rebuild the specs i feel like. each use a eg" · "maybe kind system which has core, module core."
    superseded: "se1_expanded_2026_12_06_genesis_hollow_shell above (0.60.754): a hollow copy of every component. Kept here as written (§0.3); its file removed."
    built: "emerge/kinds/spec/genesis.eg (MOD-SPEC-GENESIS): needed, layers, edges, map_idea over genesis.spec as it is. SE6's DAG by layer for an idea's components."
    proof: "eg test emerge/kinds/spec/tests/genesis.eg: 3 passed; server.js takes 20 of 71 components in 5 layers"
    open_for_him: "the field workshop (the Spec Workshop made of fields, picking an idea's components); the specs rebuilt as .eg; a system kind with a core and a module core: readings to confirm before building"

  # ── ADDENDUM 2026-12-06 (0.60.756) — who picks an idea's components: RAID, in the request's compartment (his) ──
  raid_picks_2026_12_06:
    james: "raid does when it creates the initial compartment for the request. like its a cos compartment type maybe? like genesis.compartment.eg"
    built: "raid/pipeline/genesis-compartment.eg + genesis-picks.eg (editable): the filled genesis slots bring their components; genesis.eg takes what they depend on; <request>/genesis.compartment.eg (kind compartment). Called by request.eg open() and run.eg's gated compartment step."
    reading_to_confirm: "\"a cos compartment type maybe\": written as kind compartment (emerge/kinds/compartment.eg) with of: genesis; a kind of its own (genesis.compartment) is his call"

# ── ADDENDUM 2026-12-07 (after 0.60.770) — his end state mapped onto SE (nothing built) ──
# His, 2026-12-07: "I want the end state using the genesis comaprtment as the example and building the idea from that is the end state. dag is
# executable and independant. pre-req is the onditinoss for the onditions. recursively decompose until the modle can handle it.. those are the
# primitives kinds. the end state compartmnet needs to have the contract as the end state inside of it already. needs to know the os, the
# interface, also using warp. also having this wired into ideairum." · "What's missing is the decompose-until-a-3b-can-do-it step and the wiring
# between these four. <-- this" · "and everything else that gets the 3b coding any system. expanding the gates and steps also"
# Where each part already lives (read 2026-12-07):
#   - the genesis compartment: raid/pipeline/genesis-compartment.eg (0.60.758–760; the idea's components, its Pillar registry, the
#     interaction contract, the causal chain ledger), built on emerge/kinds/spec/genesis.eg (the idea mapped onto genesis, its DAG by layer).
#   - the run, gate by gate: raid/pipeline/run.eg (idea, intent, answer, compartment, approve, toolkit, output | plan, redteam, compose, output).
#   - the kinds: raid/pipeline/intents.eg (words to kinds); the primitives: Pillar (pillar/contracts/contracts.eg).
#   - the 3b writing Emerge: EMB2 (kind_pick, the grammar per temperature, 0.60.766–767); the door routes and reloads (PG4, 0.60.768).
#   - Idearium: IH6 (ideas to builds: Copilot logs to Idearium first).
# What his words add, by phase (each expands its phase; none is a new one):
#   - SE3_contract_and_end_state: the end-state contract written INTO the genesis compartment when it is made, not beside it.
#   - SE6_the_dag_and_prerequisites: the DAG executable on its own (each node runnable from its file, no caller needed); a node's
#     prerequisites are conditions, each itself a node with its own conditions ("pre-req is the conditions for the conditions"); decomposed
#     recursively by edges until a node fits the 3b (its size and kind within what the 3b has passed before: EMB2's ledger), the leaves
#     being kinds over Pillar primitives.
#   - SE7_a_gate_on_every_edge: the gates and steps expanded: each leaf's gate, and each join back up the tree.
#   - SE10_the_gaps_to_the_agents: each leaf handed to the 3b through the door, retried smaller on a fail (PC8's rung).
#   - SE2_identity_context_intent: the context the 3b gets names the OS, the interface (EGX's interaction field), and WARP (CF1).
# Order, from depends_on: SE3 and SE6 first (the compartment holds its end state; the tree under it), then SE7, then SE10.
# His, 2026-12-07 (later): "Optimally I'd like to talk to him through nexus so everything would get logged and tracked overrime. I really need
# Help me get money. That's one thing I wanted to put as the end state and the nexus does everything it can in its power to achieve the outcome"
# Read: the first real end state for SE3 is his income. Every run's contract names it; RAID ranks work by what moves it. Talking to ChatGPT
# through Nexus (logged) is Clear Glass's provider tabs with the chat's turns kept (data/chat/turns.jsonl), not a new road. Not built.

# ── ADDENDUM 2026-12-10 — Idearium and Emerge migrate: the spec compiler and its workshop rebuilt in Emerge, relational fields not gates ──
# James, 2026-12-10: "idea -> spec workshop in idearium rebuild for emerge entirely like what we just talked about." · "how does that sound to
# rebuild ideariums spec compiler?" · "this needs to be written down. this is huge." · "mirgrating ideariun and emerge." · "we stop using
# gates. we use relational fields". Written in full, with the workflow and the structure, in docs/architecture-spec/architecture-spec.spec
# ADDENDUM 2026-12-10 (consolidated); here, what it changes in this map (each expands its phase when built; none is new yet):
#   - SE1: the core is <projectname>.eg (to confirm, against compartment.eg); genesis the default schema of what a core must have.
#   - SE6: the layers nested: each layer a field, each new field a new block of the spec, a module; core → components → primitives →
#     functions, each a bundle of the next; a component that grows its own parts becomes a core of its own.
#   - SE7 and SE8: no gates. "a gate on every edge" and "the axioms as gates" become relational fields on every edge, relating each arrival
#     to the core's constraints and its baseline. The phase names keep their ids until renamed with him (§16.8).
#   - The workshop: Idearium's idea-to-spec workshop rebuilt here in Emerge, its screen in EmergentGraphics; the input runs through WARP 2,
#     every step a link in the warp chain and kept in the request's compartment. The 2026-10-05 workshop maps: superseded, to confirm.

# ── ADDENDUM 2026-12-11 (0.60.878) — SE1 slice b built: templates bound a spec, each block filled, synthesized or a gap ──
# James, 2026-12-11: "Yes, start SE1 b" (after the coder named it next). What it builds is his of 2026-12-04: "yes but uses templates and schemas to
# define boundaries for the spec. each as blocks to fill in or synthesize." · "the respective system." · "like each block can be gated, also."
#   - emerge/kinds/spec/template.eg (MOD-SPEC-TEMPLATE): a template is an Emerge file (field <name> : template, of, boxes, a schema box per block),
#     kept by the system it bounds; bound() lays it over the spec kind's shape. The kind is the floor: its blocks all stay; a template adds blocks
#     and narrows the kind's (needs joined, the higher at_least), and one that would change what a block holds is refused, naming it.
#   - emerge/kinds/spec/block.eg (MOD-SPEC-BLOCK): every block of a spec, in the shape's order, is filled (the spec states it whole), synthesized
#     (its synthesizer gives it whole) or a gap named with its line. A synthesized block passes the same schema as a filled one (shape.eg
#     check_box, one call for both). The synthesizers are the caller's, by block name (SE2 on, SE10); block.eg holds none.
#   - shape.eg gives both its one reader (schemas_from) and checker (check_box); behaviour unchanged, 7/7.
#   - Proof: tests/template.eg 5/5, tests/block.eg 7/7; two mutations caught (a synthesized block landing unchecked; a template's needs dropped).
#   - The coder's, decided by his axioms: the kind's shape as the floor a template cannot lower (§5.18 the gate is the file: a spec of kind spec
#     always meets the spec kind); the words filled, synthesized and gap are his and the map's (§16.8). The coder did not run the phase graph
#     before the code (CLAUDE.md 2026-10-18); it was regenerated after, with the map.
#   - Open, his to place: Idearium's blocks.yaml (the 11 blocks) is YAML; "emerge replaces yaml" with "the respective system" reads as a template
#     .eg kept by Idearium (the pipeline's module, under RAID), not written here. Slice c: genesis.spec as an Emerge file, the default schema.

# ── ADDENDUM 2026-12-11 (0.60.879) — the 2026-12-09–11 sessions' spec compiler merged in: SE2 identity, SE3 the bidirectional chain ──
# James, 2026-12-11, attaching "James Brooks - Everything 2026-12-11.zip" and, asked to keep the committed SE1 and bring in identity.eg and chain.eg
# with expectation/needs added to the spec kind: "Yes, merge it". The zip held spec compiler work from other sessions (12-09 to 12-11) made as a
# patch at 0.60.873 and never committed, which is why 0.60.877's search of every branch found none. It built SE1 its own way (a template
# alone, block present or missing); the committed SE1 (0.60.877–878: the kind's shape as the floor, templates over it, filled/synthesized/gap)
# was kept, and from the zip:
#   - emerge/kinds/spec/identity.eg (SE2): a spec's canonical form and SHA-256, as written there. tests/identity.eg 3/3.
#   - emerge/kinds/spec/chain.eg (SE3, his "each contract should plan birectionally from the end state to the contract"): backward from each
#     expectation's needs, forward from each part's gives; edges, build-order layers, gaps and side effects, reported not refused. Rewired to
#     read through shape.eg (read, block, items, added there); a takes, gives or needs written as one string counts as a list of one.
#     tests/chain.eg 7/7 (the zip's SE3 tests, their fixture given what the kind's shape asks); one mutation caught (backward pass removed, 3/7).
#   - spec.kind.eg: end_state holds expectation boxes, each naming its needs (the map's words, SE3: "pillar:expectation", "names the gives
#     it needs"), added on his yes.
#   - Found by the merge and fixed: shape.eg checked a block's inner fields by NAME (every part called part); box.eg's form is
#     field <name> : <kind>, and the chain needs distinct names for its nodes, so `each` is now checked by KIND. 0.60.877's stray-part test
#     changed with it (a part of the wrong kind refused, where it was a part of the wrong name). The coder's call by box.eg's own format (§16.8
#     not touched: no name added).
#   - Applied as they were: docs/origin/nexus-2026-02-15.html, JAMES-BROOKS.md 5e, PROOF-OF-COMPETENCY.md's entries, raid/experiments/p1-*,
#     emerge/emerge/lang/cie/js_survey.eg. The zip's own template.eg, shape.eg, se1.template.eg and compile.eg were not taken (superseded by
#     the committed SE1; kept in the zip, §0.3).

# ── ADDENDUM 2026-12-11 (0.60.880) — SE1 slice c: genesis in Emerge, the default schema; SE1 done ──
# James, 2026-12-11: "continue." Asked how Emerge's genesis relates to raid/pipeline/idearium/spec-engine/templates/genesis.spec (read by about
# ten readers): "just make a new emerge specific copy". Asked what it carries (v1.5.0's SISO spine and gates, or 1.7.0 and the 2026-12-10
# architecture): "replace it with all emerge". This settles expanded_2026_12_10's "to confirm": not a replacement of the text file; a new copy,
# Emerge's own.
#   - emerge/kinds/spec/genesis.template.eg: a template over the spec kind's shape. A new system's spec has a core (file, kind, primitives:
#     his "the system.eg file is meant to be the core" · "core would be defined by kind" · "the load brearing primitives"), a compartment
#     (file; "the compartment is for cos"), a drawbridge of hooks (does, needs; CRF_CIE_EG_IS_THE_CONTRACT), a database of indexes (tables;
#     "a database to manage the backend index' and tables for each index"), a ledger, and its axioms block stating each of 37 laws.
#   - The laws: genesis v1.5.0, 1.6.0 and 1.7.0's, carried unless SISO's (SPINE_IS_WARP, SCHEMA_IS_BASELINE, ONE_PRODUCER_PER_SIGNAL), machinery
#     Emerge replaced (FOUNDATION_IMMUTABLE, NODE_INDEX_IS_JAA, KERNEL_NEVER_CHUNKED) or the compiler's chunking (MANIFEST_BEFORE_CHUNK,
#     NO_UNDECLARED_RESIDUE, CONTEXT_IS_NEIGHBOURS_ONLY, NO_SILENT_SKIP, ROUTE_IS_PROVENANCE: SE9–SE10's). THE_CORE_IS_THE_COMPARTMENT is
#     superseded by his 2026-12-10 word (the core block). The rule is the coder's reading of "all emerge", to confirm; each dropped law is
#     named in the file so he can put one back.
#   - The default is data: spec.kind.eg names default_schema; template.eg bound_default reads it (no path in code).
#   - Proof: tests/genesis_template.eg 7/7 (a whole new system passes; a program's spec shows each genesis block as a gap; a hook without needs
#     and an unstated law are gaps naming them; no SISO primitive or dropped law asked); one mutation caught (the default ignored, 1/7).
#     Every spec suite: 39 tests green.

# ── ADDENDUM 2026-12-11 (0.60.881) — SE2, SE3 and SE4 done ──
# James, 2026-12-11: "just get the spec compiler completed." · "did you integrate the core logic into emerge?" (answered: not yet; the spec
# kind does not run and the modules are not in emerge.units.eg; wiring it in is SE9/SE11's) · "done with the zip?" (yes: the 03 patches are
# already in Nexus or superseded; 02, 04, 05 are not Nexus code).
#   - SE2: emerge/kinds/spec/context.eg (the context's history, relationships and named sources, each source opened; none named, or one
#     unreadable, is a gap) and intent.eg (as declared). tests/context_intent.eg 4/4.
#   - SE3: emerge/kinds/spec/contract.eg (each thing that must hold, a constraint) and end_state.eg (each expectation and its needs; one
#     naming no give is a gap: SE3's relationalfield_out). tests/contract_end_state.eg 4/4.
#   - SE4: emerge/kinds/spec/gaps.eg gathers the gaps every reader finds (shape, chain, context, intent, contract, end_state, and each part
#     whose body is not stated, one level inside it) in pillar:gap's shape, one per hole (a shape gap over a block is dropped when a reader names
#     the hole inside it), weighted by tension (what waits on it, transitively), the most pressed first. tests/gaps.eg 4/4: three known holes
#     give exactly three gaps at their levels (SE4's proof).
#   - Open in SE4's expansion: shadow space and Intelligence's gap tools read the structure around a gap; their census (which tool serves
#     which part) is not done, and they are reached by their owners' routes, never copied.

# ── ADDENDUM 2026-12-11 (0.60.882) — SE5 and SE6 done ──
# James, 2026-12-11: "just get the spec compiler completed."
#   - SE5: emerge/kinds/spec/reuse.eg knows no source: the places to ask are handed in, in order, each answered by its owner (§5.9, §5.16).
#     Pillar answers from its own file: pillar/contracts/contracts.eg provides(gives), the contracts giving all of a gap's gives (the map names
#     that file in SE5). A gap a source fills is closed naming the entry and version; one none fills stays open, saying every source asked
#     (§1.2). gaps.eg now carries each body and chain gap's takes and gives. tests/reuse.eg 4/4 (a fixture gap Pillar fills, pillar:gap, is
#     closed with no model; the rest stay open); Pillar's own contracts tests 5/5.
#   - SE6: emerge/kinds/spec/dag.eg orders every node (parts, end-state items, and a gap node before what wants a give nobody gives), lists
#     each node's prerequisites, refuses a cycle naming it exactly, and reports a phase whose depends_on contradicts its nodes (a node names
#     its phase; the phase deps are the caller's, read from the map). tests/dag.eg 4/4.
#   - Open: schemas and each system's drawbridge as reuse sources (the drawbridge his "maybe", to confirm); adding every passed part to
#     Pillar comes after SE10 passes parts.

# ── ADDENDUM 2026-12-11 (0.60.883) — SE7 and SE8 done ──
# James, 2026-12-11: "just get the spec compiler completed." · 2026-12-10: "we stop using gates. we use relational fields" · "relational fields
# replace gates, which would make them completely fluid and adaptive. not static boxes."
#   - SE7 is built as relational fields: emerge/kinds/spec/relationalfield.eg (the map named gates.eg; the file follows his 2026-12-10 word,
#     the phase id keeps its name until he renames it, §16.8). On every DAG edge a field holds what the taker requires of the give: the gives
#     it takes, the giver's own refusals ("not <fails>"), the axioms the spec names, and every requirement of the fields into the giver ("each
#     gate builds upon the last"). missing() names an edge with no field; weaker() names a field checking less than one it builds on; judge()
#     stops a body that breaks a requirement at that edge and names only what waits downstream of it; blocks() gives each block its own field
#     ("like each block can be gated, also"), parts short stopping only the end state; write() makes the fields an Emerge field file.
#     tests/relationalfield.eg 6/6; mutation (the building-on removed) caught 5/6.
#   - SE8 for the axioms a spec names only: emerge/kinds/spec/axioms.eg. An axiom field writes its own check as data (refuses, requires,
#     governs), editable, never coded; an owner may hand a check in; a named axiom nothing checks is a gap, said. judge() refuses a body at
#     the part the axiom governs. tests/axioms.eg 4/4; mutation (refuses ignored) caught 3/4. CRF1 (Emerge's own axioms as constraints) stays
#     HELD on his 2026-11-06 word; emerge/emerge/field/axioms.eg untouched.
#   - Coder's reading, to confirm: an axiom's check as text a body must not hold / must hold is the simplest data form; richer checks are
#     handed in by the system that owns them.

# ── ADDENDUM 2026-12-11 (0.60.884) — SE9 and SE10 done ──
# James, 2026-12-11: "just get the spec compiler completed." · 2026-12-04: "The rest are gaps that need filled in by the build agents."
#   - SE9: emerge/kinds/spec/emit.eg (its function is out(): emit is a keyword). For a spec S: <part>.eg per part (TAKES, GIVES, run(have) →
#     its gives; the body as stated, else Emerge's own `gap "<id>: …" pressure <p> type structural` as the hole), <part>.brief.eg per hole,
#     S.bundle.eg (the parts wired in DAG order: through(last, have)), S.test.eg (each relational field as tests: on each edge the giver gives
#     what the taker takes; a gap node fails at its edge; the end state's needs), S.relationalfields.eg, S.emitted.eg (each file's SHA-256, the
#     holes, the unmet needs). A spec short of its shape, or with a cycle, emits nothing. tests/emit.eg 6/6 (twice byte-equal); mutation (holes
#     not seen) caught 3/6. Proof run: the fixture with store and format stated, emitted, its S.test.eg built by emerge.exe: 2 passed, the
#     hole's 3 failed; reader filled by hand: 5/5.
#   - SE10: emerge/kinds/spec/briefs.eg. plan() makes one step per hole (fill-<part>), each waiting on the holes it takes from (through stated
#     parts too), its input only its brief, its file, its tests; a last step waits on every fill: the whole spec's tests. envelope() wraps it
#     in the node envelope every .pipeline is (JSON, which is YAML); write_to() puts it in the owning system's folder, which the caller names.
#     It imports nothing of RAID's or COS's (Emerge is the language). tests/briefs.eg 5/5; mutation (dependencies dropped) caught 4/5. Proof
#     run: two holes emitted, 1 passed 4 failed; both filled, 5/5.
#   - The coder's readings, to confirm: each step's runner is raid/pipeline/code-piece.eg (Emerge's core first, then the model ladder; a
#     refused try branches by attempt.eg and cos/automation/deps.eg); the gate on each step is its edge tests in S.test.eg.

# ── ADDENDUM 2026-12-11 (0.60.885) — SE11 done; the spec compiler wired into Emerge ──
# James, 2026-12-11: "just get the spec compiler completed. did you integrate the core logic into emerge?"
#   - emerge/kinds/spec/compile.eg joins every phase in order: compile(spec_text, shape, sources, checks, dir) → shape check, gaps, reuse (only
#     what no source fills goes on), DAG, relational fields (missing, weaker), axioms, the emitted files, the .pipeline of the open holes;
#     report() in lines a person reads; write() puts the files and the .pipeline where the caller says.
#   - SE11: emerge/kinds/spec/spec-compiler.spec.eg, the compiler's own spec (each part one module, its takes and gives), compiled by it.
#     tests/self.eg 6/6: it compiles (shape met, no cycle, 32 fields, none missing or weaker); its gaps are exactly the 17 bodies plus the two
#     texts it is handed (the kind's and the spec's: no part gives them, the caller does, and the spec kind has no field for "handed in": asked
#     of him); map and terrain agree (every module a part uses is a part before it; mutation: dag made to take spec, caught by name, "dag uses
#     chain, which the spec does not put before it"); it imports nothing of another system's; its no-model axiom holds of every module; twice
#     byte-equal. "Determined output equal to the hand-written" is read as: what the spec determines (its order and edges) agrees with the
#     hand-written modules' own imports; the modules are not signature files, so a byte comparison of bodies does not apply (coder's reading).
#   - Wired: the spec kind moved from emerge/kinds/spec/spec.kind.eg to emerge/kinds/spec.eg, where the kinds registry finds a kind (one
#     <kind>.eg in kinds_dir, AD14); runs = true; its handler (a code box in the kind's file) compiles the spec it opens, with --out <dir>
#     writing the emitted files and the .pipeline (--pipelines, --system). Run: open emerge/kinds/spec/spec-compiler.spec.eg --out <dir> wrote
#     39 files; the handler run alone printed its report ("spec spec_compiler: compiled", the order, 19 gaps by tension). Found: open's
#     child process does not pass the handler's printed lines to the console (the files are written, the exit is the handler's); open.eg's
#     own, not changed here.
#   - shape.eg: shape_in(kind_text, text_kinds), since the kind now carries its handler as a code box; shape_of(kind_text) reads with
#     ["code"] (the kinds schema's code_kind today); the handler reads code_kind from emerge/kinds/schema.eg.
#   - emerge/emerge/emerge.units.eg remade by raid/core/make_cores.eg: the 17 spec modules (and lang/cie/js_survey.eg) added, nothing
#     removed; the other systems' units it remade were restored (their drift is theirs).
#   - Every suite: shape 7, template 5, block 7, identity 3, chain 7, genesis_template 7, genesis 3, context_intent 4, contract_end_state 4,
#     gaps 4, reuse 4, dag 4, relationalfield 6, axioms 4, emit 6, briefs 5, self 6 = 92 passed, 0 failed.
#   - Open, his: the old compiler compared on the specs that matter and archived (SE_D4); "handed in" inputs as a spec field; whether each
#     .pipeline step's runner is raid/pipeline/code-piece.eg; drawbridges and schemas as reuse sources; map and terrain read back (SE9's expansion).

# ── ADDENDUM 2026-12-11 (0.60.886) — SE10 expanded: each hole two engine steps; a spec names what it is handed; SE_D4 his ──
# James, 2026-12-11: "i want each pipeline to use the automation engine. like can you expand each steps." · "not step spec." · "the steps
# are agnostic." · "yes?" (to: should a spec be able to name what it's handed from outside?) · "copilot is in raid" · on SE_D4: "The old spec
# compiler. Comparing it against the new one and archiving it is your call. do it." · "i told you to" (said when the coder parked it).
#   - SE10 expanded (see expanded_2026_12_11_engine_steps): per hole <part>-fill (script raid/pipeline/code-piece.eg on <part>.ask.eg,
#     gate emerge) and <part>-check (script S.check.eg <part>, gate build-pieces); whole (gate check). Validated by the engine; checks run
#     through its script runner before filling (format missing 1, reader 2, whole 1/5). OPEN: the fill by a model through the engine (the
#     3b took over 15 minutes on the first hole and was stopped to spare his usage); run it next, then the gates open or hold.
#   - chain.eg: parts' handed = [...]; a need named there is from outside, not a gap; emit hands it to every check (HANDED). The self-spec
#     names its two: its gaps are the 17 bodies.
#   - Emerge's core (lang/core/coding.eg): a model line with an unterminated string ended code-piece.eg's run; now it fails that try only.
#   - SE_D4 DECIDED (his). 0.60.887, next: the comparison harness is written (_archive/2026-12-11-old-spec-compiler/compare.js, not yet
#     run: it needs js-yaml resolved from the Nexus folder); then the move, with its live callers: Idearium's api/index.js (6554, 10372),
#     compiler-bridge.js 233, phase-specs.cjs 46 (specIds), the HTTP callers (guardian/server.js 3089, lib/build-pipeline.js 109,
#     lib/spec-collect.js 136, raid/copilot/module-builder.js 702), tests/modules/test-substrate-spec.test.js, tests/nexus-full-audit.js,
#     lib/cli/diagnose.js. Found reading it: kg-builder drops a dep whose id it does not know when it has no name (no edge, no BLACK).
#     Of the specs that matter, 18 have modules; cos-console.spec, cos-design-v1.7.0.spec and cos.spec are not YAML (neither compiler reads them).

    SE12_a_spec_as_he_writes_it:
      status: "IN PROGRESS 2026-12-17"
      # James Brooks, 2026-12-17: "thats the point of the spec compiler and prebuilt core so we know how break them down into tasks." · "in emerge. not idearium" ·
      # "build and expand nexus so that the 3bs can code any of those specs" · "just get this coding any size project" ·
      # "like each spec is broken down the same, bundles or each layer before it" · "each layer broken down into its smallest irreductable unit. using my framework"
      why: "the compiler takes a spec already written as fields; his specs (Projects/2-Products, Projects/4-Specs-Ideas) are written as text. Between the two there was nothing."
      build: "emerge/kinds/spec/written.eg: a spec as text read into what it states, no model. A block Name { field: type } is a record; Name.field: type adds to one; an event is
        a line that begins with its noun.verb, or NAME { fields }; a rule is a line that says never, only, must, always, cannot or no, or is numbered as a law, word for word.
        Then the same as a spec in fields, for compile.eg. What cannot be placed is listed, never dropped."
      layers: "the same for every spec, each a bundle that takes only from the layers before it: core, records, rules, events, flow, face. A layer a spec says nothing for
        is there, empty, and says so."
      units: "each layer down to what cannot be split, by his question (what is the smallest representable piece of this step?, raid/pipeline/decompose.eg). Where the words
        have edges the tool splits: a record to one field, a rule to one line, an event to what it makes of one field, the flow to one step. The small model is asked his
        question only for a piece with no such edge, and never to write one that still splits."
      size: "a larger spec is more units, never a larger unit: a unit is handed only the record and the rules that name it"
      proof: "Open Loops read, compiled, its units in build order, each with a brief; specs of other shapes read with what could not be placed said"
    SE13_one_compiler:
      status: "IN PROGRESS 2026-12-17"
      # James Brooks, 2026-12-17: "like we need to repalce the spec compiler in idearium with the emerge one"
      build: "Idearium's four routes (/api/spec-compiler/compile, build, run, check) and emerge.compile ask Emerge's compiler (emerge/kinds/spec/compile.eg); Idearium's own
        (raid/pipeline/idearium/spec-engine/spec-compiler) goes to the archive once nothing asks for it. The rest of spec-engine stores specs and stays."
      # SE12, MEASURED 2026-12-17: Open Loops read in 1.5 s and compiled in 7 s: 8 records, 6 events, 64 rules, 149 units, 278 relational fields, none missing. Its units given to
      #   qwen2.5-coder 3b, five ways each: "what does this field become", as code, 7 of 10; every miss still split (two cases in one, or a first value). One case, one word,
      #   with "same" among the words: 3 of 8, it does not see that nothing changes. So the smallest unit of an event is two questions: which one field does it change (4 of 5),
      #   then, only for that field, its value in one case (2 of 2). Every other field stays as it was, and no one is asked.
      # SE12, OPEN: the specs of other shapes are read in part (blocks of yaml, gates a -> b, tables, laws): each shape is added to written.eg, never a second reader.
    SE14_a_gap_never_stops_it:
      status: "IN PROGRESS 2026-12-17"
      # James Brooks, 2026-12-17: "okay. ideas, go into raid, analysis pipeline, what comes out either questions me, or uses the lenses to fill it in, prior context, clearglass,
      # chat history" · "like never stop moving, gap, fill it, problem solution ykwim?" · "maybe could come up with as much variety in applications as possible to improve the
      # mapping. like, apks, exe, msi"
      build: "a gap goes to its sources in order, the first that answers fills it and is named with the answer: the spec's own words; what he said before (RAID's memory, Clear
        Glass, the chats, on this machine only); his lenses, asked of the small model, kept when most ways agree; then him, as one short question. reuse.eg close(gaps, sources)
        already asks sources in order; these are more sources handed in, not another system."
      moving: "a question to him holds only the units that wait on it; every other unit goes on. His answer is a source like any other and opens those units again."
      variety: "the mapping is tried on specs of many kinds of application (phone, desktop, installer, service, tool, game), each read, compiled and its unplaced lines counted;
        what could not be placed is what the reader learns next"
      principle: "James Brooks, 2026-12-17: \"like mapping needs to be as deterministic and semantic as possible. gaps get filled in on the spec, the ai only fills in gaps, thats it.
        their operating principle\". So: reading, splitting, ordering and judging are never a model's. A gap's answer is written into the spec, in its place, with who gave it
        (his words, what he said before, a lens, him); the code is then made from the spec, and the same spec gives the same code. A model is handed one gap and nothing else."
      semantic: "a name is matched by what it means before a gap is called one: the same word in another form (close, closed, closure), a value held in another's name (desk in
        desk_closed), a field named by an event's own words (solvability tag is set). What meaning settles, no model is asked."
      built_from: "what is already here, found 2026-12-17 on his \"look in copilot, or raid, for the framework and end state first\", and not written again:
        raid/pipeline/frameworks/end-state.framework (his questions, each naming the slot its answer fills; a skip is a gap; its axioms E1-E5 and M1-M5 are this principle:
        'Deterministic first', 'Nexus's own records answer before anyone is asked', 'Never guess', 'Pick, don't invent', 'A model is given one question');
        raid/pipeline/questions.eg (asks them one at a time); raid/pipeline/backward.eg (the DAG from the end state, backwards); raid/pipeline/decompose.eg (his breakdown)."
      order: "the end state first: a spec's end_state is read or asked before any unit is made, and units are only what the end state needs. Today written.eg makes a unit for every
        record, event and rule, forward only; what no end state needs is to be said as that."
      measured: "his specs read 2026-12-17, 575 of 1076 distinct files before the time ran out, none failed: events in 161, rules in 525, records in 2, neither records nor events in 413.
        317 of those 413 hold yaml blocks, so that is the next shape written.eg learns (the Eravos tool specs: params, ports, modes, assembles)."
    SE15_the_slotted_core_filled:
      status: "IN PROGRESS 2026-12-17"
      # James Brooks, 2026-12-17: "file structure is meant to be the same for each system. uses the core from yesterday and the slotted one. with the gaps to fill in"
      build: "a spec read by written.eg goes into the slotted core (emerge/core/default), the same folders for every system: <name>.eg, idea/, spec/, ui/, and for each record a
        folder of its own: <record>/<record>.eg (what it keeps, what it allows, a way in for each event), <record>/happens/<event>.eg (one function: what that event does to it),
        <record>/kept/<field>.eg (what that field allows). Files slotted.eg (the folders) and meaning.eg (what an event changes, by what the words mean; no model)."
      meaning: "which field an event changes: named in its own words; a part of the field's name means what the event's verb means (offered, offered_at); a value the field
        allows does (closure, desk_closed); a rule that names the field says the verb. One field ahead of the rest is settled; none, or two level, is a gap with its choices."
      gaps: "a gap is in the spec (field gaps), its choices beside it; its answer is written there with who gave it, and the folder is made from the spec again"
      measured: "2026-12-17, Open Loops: 26 files in 8 record folders in the slotted core, 0 gaps, no model asked; built by core.exe; one loop walked through the spec's flow by the core's own
        program, 11 of 11: six asks taken (captured, classified, a quest added, offered, responded, discharged, its DischargeEvent made and linked), five refused, each for its own reason."
      found: "the core is laid first and filled after: folders already there when it is laid are set apart from it"
      open: "its face (ui/ is an open slot); the 64 rules are kept in the spec's contract and not yet proven one by one; bait, widgets, reminders and rewind are told in prose, not as
        records and events, so nothing is made of them yet and that is not said by the tool; six records no event makes are added by hand; a gap's answer is read by slotted.eg but nothing writes it
        into the spec yet; Build does not run this yet"
    SE16_every_system_has_its_idea_and_its_face:
      status: "IN PROGRESS 2026-12-17"
      # James Brooks, 2026-12-17: "the core can be anything. this was the end game. a core is a eg which can be anything." · "Do both" (the idea and the ui slot) · "i mean for all systems."
      build: "slotted.eg fills two more slots from the same spec, with no model: idea/idea.eg (the spec's own purpose) and ui/shape.eg (the things kept, their fields, what can happen to
        each). It writes spec/<name>.spec.eg itself too. The face is ONE, for every system: Emergence's coreface.eg, drawn by EGX, reads a shape and draws a page for each thing kept, its
        fields, and a button for each thing that can happen to it. Emerge knows nothing of it: it says the shape and no more."
      face: "it keeps no data. What is pressed is asked of the core's own program, one thing at a time, no port; what the core holds is what is drawn; why it refused is said at the foot"
      where: "a system is let go on Emergence as one zip: its face and, under it, its core folded to two files (<name>.exe, <name>.world.eg), the way flow.zip is"
      proof: "Open Loops and a second spec of another kind, each made into a zip, opened with no window, used by its own buttons, closed and opened again with what was kept still there"
      measured: "2026-12-17, two systems, one at a time, each from its zip by its own buttons: Open Loops 8 of 8 (closed and opened again, the loop still there); song sketches
        (tests/fixtures/song-sketches.spec.md, another subject) 6 of 6. No model asked by either."
      found: "the second spec showed what the first could not: an event whose words say a new one is there makes it (meaning.eg _new_one); the first words under Purpose are the purpose though
        they hold a rule (written.eg); a field typed Tier.id is a Tier's; a choice no event changes is asked when the thing is made"
      open: "a running core took about 173 MB with next to nothing in it, and it answers with everything it holds each time; the face shows all of a kind, with no search"
    SE17_the_second_shape_a_spec_in_blocks:
      status: "IN PROGRESS 2026-12-17"
      # James Brooks, 2026-12-17: "any type of file. any framework." · "use my leverage formula" (Leverage = Tension x Weight x f(Slope)) · "so lets do it" · "look at the other systems like
      #   raid, or inference for the database. core controls it all. as easy as possible. free from ai."
      why: "of 575 project specs read, 2 gave things to keep; 317 are written in blocks (identity, ports, params, modes, assembles, packs, behaviour, rules, acceptance), nearly all the same few"
      build: "blocks.eg reads those blocks into what written.eg gives, so everything after it is the same: a tool is one thing kept (its settings, saved by name), each setting a field with its
        range or its choices kept as a rule and one event that sets it; behaviour, rules and acceptance are rules; assembles are the parts it stands on; packs are presets named"
      gaps: "a block that says TO WRITE is a gap, and so is a setting with no range, choices or kind; it is read as words until the gap is answered, and the rest goes on"
      face: "a setting is changed on the setting itself: the value is pressed, not a button beside it (his: edit the thing itself)"
      not: "what a behaviour sounds or looks like is told in words: it is kept as a rule and counted as not yet written, never claimed"
      measured: "2026-12-17, the 317 block specs read in 11 s, no model: 157 have settings (545 in all), 15 of them with no gap; 87 more say what is still to write; 72 have neither; one
        failed on an empty piece, fixed after. Before: 2 of 575. Swarm Oscillator, his Eravos spec: 53 files, 24 settings starting where the spec says (def), 0 gaps, built, 8 of 8 by its own buttons."
      kind: "slotted.eg says what it made is: a tool (settings a person works) or a system (Emerge core.spec.eg 2026-12-17 (c): what a core is is a kind)"
      open: "what a tool does is in words, kept as rules and counted, not written: Swarm Oscillator has every setting and no sound; its parts (osc-va, filter-svf, lfo ...) are named and not yet
        joined, though Emerge's audio/ holds three of them; a gap's answer is not yet written into the spec; lines that run over two lines of a block are read one by one"
# SE18 ADDENDUM 2026-12-17 (a range in a record). James Brooks, 2026-12-17: "lets get this building from my specs. and this one" (his Eravos spec: "intensity (0–10)", "valence (-1 to +1)").
#   Found: a setting of a block spec keeps its range (SE17); a field of a record written in words ("intensity: int 0..10") lost it, so 50 was kept.
#   So: written.eg reads a range after a number's type with the same reader (blocks.eg _range). The person still gives the value: it never starts at the lowest by itself.
#   Proof: tests/written.eg, and a feeling with an intensity of 50 refused by the core made from the spec.
# SE19 ADDENDUM 2026-12-17 (an answer is in the spec). The field in Emergence (EMG80) is where a spec is written. written.eg reads "## Answers": a line "- <gap id>: <answer> (who)" is the answer
#   of that gap; meaning.eg takes it, also for what an event is about. A record, a field and an event say their line, so what shows them can change them in the text. These
#   files are Emerge's (kinds/spec there), received by Nexus and placed in Emergence by its core.
# SE20 ADDENDUM 2026-12-17 (a spec may use any word). James Brooks, 2026-12-17: "have it built without ai, or with the 3b". Found by making the field's own spec: a field named state (a word
#   of Emerge's) became a function's name and did not build. A function's name that is a word of Emerge's takes an _ after it; what is kept and what is asked keep the spec's own word.
# SE21 ADDENDUM 2026-12-17 (his lenses are a source a gap is asked of). James Brooks, 2026-12-17: "have the compiler use my frameworks, the raid ones, innovation, gaps, and lenses for filling
#   them in."  SE14's third source, by his end-state framework's own axioms for a model (raid/pipeline/frameworks/end-state.framework M1 to M5): never guess, a skip is fair, pick and
#   don't invent, hold nothing, and what a model says is the model's and unverified until checked.
#   build: raid/pipeline/lenses/fill.eg. A gap with choices is put to each of his lenses (the .lens files, read each time): the small model is handed the one gap, what the spec says of it,
#     and that lens's own question, and can only write one of the choices or "not sure" (a grammar). Kept only when more than half of all the lenses say the same one; else the gap stays open
#     and is asked of him. Kept, it is written in the spec under "## Answers" as "(his lenses, the 3b, 8 of 11)", so it is never taken for his word and he can change it.
#   The compiler still knows no source (reuse.eg): RAID hands this one in.
#   first measured, before it is joined to anything: gaps whose answer is known, and gaps that cannot be known, with his lenses and without them the same number of times.
# SE22 ADDENDUM 2026-12-17 (a spec can be changed after things were kept). James Brooks, 2026-12-17: "Build it"; he writes, builds, uses, changes a line, builds again. Found by doing it: a
#   field added to a spec is in nothing kept before it, and the rule on that field stopped the core from starting. A rule on a field says nothing of a thing that has no such value yet;
#   a new thing must still give one. raid/pipeline/from-spec.eg gives what the one in use keeps to the new one, and the new one takes its place only when it starts with it.

# SE23 ADDENDUM 2026-12-17 (a spec in fields). James Brooks, 2026-12-17: ".eg and it matches the spec compiler in emerge'"  "okay no md,". emerge/kinds/spec/fielded.eg: one field of kind spec, its
#   records, events, rules and answers fields inside it. It is read as the words written.eg reads, so all that comes after is one. What is nested needs no id or uuid: its place makes them. from-spec
#   new writes one; an answer is written into it. Tests: tests/fielded.eg, 4.
# SE24 ADDENDUM 2026-12-17 (no words left over). James Brooks, 2026-12-17: "no md files period". written.eg turned(text): a spec in words written again in fields, given only when it reads the same; one that
#   says more than fields hold is read from its own words, kept under it. from-spec turn <words> <fields>. Tried on 60 of the specs in the projects: 60 turned, each reading the same. Tests: tests/turned.eg, 3.
# SE21 MEASURED 2026-12-19 (fill.trial.eg, the 3b, one run, 100 s, 12 gaps of the coder's: 8 whose answer is known, 4 that cannot be known). Filled right, of 8: asked plainly 3, through his 11 lenses 2, his systems
#   thinking (related) 3. Filled wrong: 0 in all three. Left open when it cannot be known: 4 of 4 in all three. Plain and related fill different ones: together 5 of 8 (height, borrower, price, strength, tempo).
#   So the lenses are not joined to this kind of gap (which field an event changes); related beside plain is the better source. Small and one run: a reading, not a proof.

# SE25 ADDENDUM 2026-12-19 (the fourth shape: his YAML-block specs; the workshop and the spec graph). James Brooks, 2026-12-19: "can we use the
#   spec workshop for emerges? like also have a converter. like i have tons of specs in my projects folder. can you convert them in the spec
#   compiler or workshop should be connected to the spec graph".
# MEASURED (2026-12-19): D:/Emergence/Projects holds 2,919 spec files (2,608 .spec, 158 .md, 52 .eg, 54 .graph ...), 1,779 distinct by content
#   (557 are 5-Archive/_stale-copies). 693 distinct are the old YAML-block shape (spec:, then indented meta:, intent:, schemas:, modules:,
#   events:, invariants:, interfaces:, build_order:, tests:, phases: ...); meta in 674, phases in 267 (phase maps), modules 129, events 111,
#   tests 78, build_order 76, invariants 67, schemas 66, interfaces 62. from-spec read on forge-ide.spec: "it does not say yet what it keeps"
#   (records 0, the title the banner line); from-spec turn writes it, but as words, its blocks lost.
# HIS FRAMEWORK: end state: every spec he has reads into the compiler as what it says (name, purpose, records, events, rules, parts, ports,
#   steps), so the workshop opens it and from-spec builds from it. have: three shapes read (written.eg words, blocks.eg named blocks, fielded.eg
#   fields), each giving one result, so all after is one; the workshop; Idearium's spec graph per repo (repo/spec-graph.js). gap
#   (capability): no reader for the fourth shape, the one most of his specs are in. slope: one reader beside the three, giving the same
#   result, picked the same way (written.eg read); nothing after it changes. attack: phase maps are plans, not systems: their phases are
#   steps (flow), not records; a reader that forces them into records lies, so phases go to flow and say so.
# LENSES on the gap: negative-space: 693 specs the compiler cannot see; fractal: the same split as blocks.eg (a name, lines under it), one
#   level in; inverse: not converting 693 files by hand, teaching the compiler the shape once; tension: "no md, only .eg" against 2,600 .spec
#   files he wrote: read them where they are, write fields only where he says (the converted files' home is his call: beside each, or in
#   each project's Idearium repo, which is what the spec graph reads).
# SE25a: emerge/kinds/spec/nested.eg, the fourth shape: is(text) (the first line is spec:); read(text) gives what written.eg read gives.
#   meta.name, title, purpose, intent and tagline → name and purpose; schemas, schema, entities, data_model → records with their fields;
#   events, event_model → events; invariants, axioms, governing_axioms, constraints, rules → rules; modules, components, core → parts;
#   interfaces, api, routes, handshake → ports; build_order, phases, first_build → flow; tests → rules (acceptance, as blocks.eg reads it).
#   written.eg read picks it as it picks the other two. Proof: from-spec read on forge-ide.spec gives its name and records; a run over all 693
#   counts how many read a name, records, events, rules, parts.
# SE25b (open, his say): where converted specs live, and the workshop opening a spec from the spec graph.
# ── ADDENDUM 2026-12-11 (after 0.60.888) — cores with gaps that fill over time; the spec compiler as the map first for any project (his) ──
# James, 2026-12-11 (in the Emergence session, about bringing ERAVOS v1's tools into Emergence): "we could use cores as stubs also. like a slot
# waiting for its primitives" · "like make it a kind? with a gap id?" · "yes like imagine like a core with the kind defined and the primitives,
# but the field fills in overtime" · then: "we could always have that built in to the spec compiler. like each core defined per module, and each
# cores components. each components primitives, and functions bundles. that way we could use it as a map first. like to spec out a new project"
# Reading (the coder's, to confirm): it is the 2026-12-10 expansion of SE6 above (core → components → primitives → functions, each a bundle of
# the next), not yet built, now with what it is for: a new project specced map first as nested cores, each level's missing body a gap in
# pillar:gap's shape at its own level (gaps.eg already carries level), closed over time by reuse.eg (sources in order; a peer one day, below)
# and emitted with its holes by emit.eg. Nothing new is needed for the mechanism; what is new is the nesting written as data and read at every
# level. The same compiler is the one Emergence uses for ERAVOS's v1 tools (Looking-Glass apps/emergence/spec/emergence.map.spec EMG44-EMG47):
# a v1 tool re-encoded by from_js.eg is a core whose components and primitives are known, filled or gaps; one mechanism, not two.
# Also his, the same thread: "holy shit. what if we made this peer to peer than people could share, request, share, etc. like the crf-cie-eg?"
# · "just a thought": a request an open gap sent out, a share a peer's part closing it, every crossing CRF-CIE-EG's (Emergence EMG47).
# Measured for it (Emergence map EMG44): Emerge's js_survey over v1's 79 engines: 1 whole, 49 read with refusals, 29 not read.
# Mapped, nothing built. Open, his: whether SE6's nesting is its own phase now, and its order against the 2026-12-04 order (Emerge → the service
# manager → COS → the pipeline with Emerge → the spec compiler on the new primitives).
