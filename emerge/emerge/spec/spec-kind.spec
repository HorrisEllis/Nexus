# emerge/emerge/spec/spec-kind.spec — the spec kind's modules, the spec compiler rebuilt in Emerge (docs/2026-12-04-spec-compiler-in-emerge-phasemap.spec).
# Author: James Brooks (the idea, the calls). The code is the coder's.
# James Brooks, 2026-12-06: "rebuild the spec compiler from emerge primitives. fields, kinds, like using the primitives create a field, like using
# the genasis spec as the structure and everything else filles in, builds on from that. like can you make the genesis spec into all the components
# without anything added. like a hollow shell awaiting a core kind? like everything waits for the idea and slots into the empty core."

spec:
  id: spec:emerge:spec-kind
  type: module
  system: emerge
  map: docs/2026-12-04-spec-compiler-in-emerge-phasemap.spec

modules:
  MOD-SPEC-GENESIS:
    id: module:emerge:spec-genesis
    path: emerge/kinds/spec/genesis.eg
    phase: SE1_a_spec_is_an_emerge_file, SE6_the_dag_and_prerequisites
    state: built 0.60.755 (0.60.754's template.eg renamed and corrected; its hollow copy of genesis removed)
    test: emerge/kinds/spec/tests/genesis.eg (3 passed)
    his: "we have a genesis template. i didnt ask for a new one." · "not every component gets copies only onces needed for the idea." · "dag from every layer from the relationship from each component"
    exports:
      - "read(text) → { version, spine, roots, binds, axioms: [{ name, says, domain }], domains: [{ name, terms }], files: [{ name, uuid, intent, summary, source, depends }], schemas }"
      - "needed(g, picks) → { components: [{ path, id, intent, summary, depends }], added, unknown } the picks and everything they depend on, in genesis's order"
      - "layers(components) → [[path]] layer 0 depends on nothing inside the idea; each next layer only on layers before it; a cycle is said"
      - "edges(components) → [{ from, to }]"
      - "map_idea(g, idea, picks) → { idea, from, components, layers, edges, added, unknown }"
    relationalfield_pipeline:
      - "genesis is read, never copied: the template stays raid/pipeline/idearium/spec-engine/templates/genesis.spec"
      - "only the picked components and their depends closure are taken; a pick genesis does not have is returned as unknown, never invented"
    behavioral_contracts:
      - "config.js alone takes 2 components in 2 layers (it and what it depends on)"
      - "server.js takes 20 of 71 components in 5 layers, 25 edges"
    error_paths:
      - "a pick not in genesis: listed in unknown; nothing taken for it"
    open:
      - "which components an idea needs is the idea's choice (the workshop, or a build agent behind its gate: SE4, SE10); never guessed here"
      - "his: the specs rebuilt as .eg (\"we need to rebuild the specs i feel like. each use a eg\"), a system kind with a core and a module core (\"maybe\"), the field workshop dynamic toward the compiler"
  MOD-SPEC-SHAPE:
    id: module:emerge:spec-shape
    path: emerge/kinds/spec/shape.eg
    kind: emerge/kinds/spec.eg (the spec kind and its shape, as data; shape.eg holds none of it; moved from emerge/kinds/spec/spec.kind.eg 0.60.885 so the kinds registry finds it)
    phase: SE1_a_spec_is_an_emerge_file (slice a, 0.60.877)
    state: built 0.60.877
    test: emerge/kinds/spec/tests/shape.eg (7 passed; one mutation caught: a missing field let through, two tests failed)
    his: "like specs should be fields i feel like." · "specs, schemas, templates, define the shape of the structure of the field." · "nothing in the core should be hardcoded" · "i just need the core finished"
    exports:
      - "shape_of(kind_text) → { ok, boxes, schemas: { <name>: { needs, at_least, each } }, why } read from the spec kind's shape box"
      - "check(spec_text, shape) → { ok, spec, refused: [{ box, line, why }], why } every box the shape names, each against its own schema; every refusal, not the first"
      - "check_file(path, kind_path)"
      - "schemas_from(box) → { ok, boxes, schemas, why } the one reader of a box of schemas (the kind's shape; a template) — 0.60.878"
      - "check_box(b, path, schema, schemas) → [{ box, line, why }] the one block checker (a filled block and a synthesized one) — 0.60.878"
      - "read(text) → { ok, spec, why }; block(spec, name); items(blk, kind) — the spec readers chain.eg uses, 0.60.879"
      - "each is checked by the inner fields' KIND (field <name> : <kind>), 0.60.879; it was by name"
    relationalfield_pipeline:
      - "the shape is the kind's data: a box added to emerge/kinds/spec.eg is checked with no change to shape.eg (tested)"
      - "a missing box is refused by name with the spec's line; a short box names what it lacks with its own line"
    open:
      - "slice b: built 0.60.878, MOD-SPEC-TEMPLATE and MOD-SPEC-BLOCK below"
      - "slice c: genesis.spec as an Emerge file of field boxes, the default schema (his 2026-12-10)"
  MOD-SPEC-TEMPLATE:
    id: module:emerge:spec-template
    path: emerge/kinds/spec/template.eg
    phase: SE1_a_spec_is_an_emerge_file (slice b, 0.60.878)
    state: built 0.60.878 (not 0.60.754's template.eg, which copied genesis hollow and became genesis.eg by his correction)
    test: emerge/kinds/spec/tests/template.eg (5 passed; one mutation caught: a template's needs dropped when it narrows, 4/5)
    his: "yes but uses templates and schemas to define boundaries for the spec. each as blocks to fill in or synthesize." · "the respective system." · "no emerge replaces yaml." · "nothing in the core should be hardcoded"
    exports:
      - "read(text) → { ok, name, id, of, boxes, schemas, why } the one field of kind template, read by shape.eg's schemas_from"
      - "bound(shape, template) → a shape (shape.eg's form, from: [kind, template id]) the kind's blocks, then the template's; or { ok: false, why }"
      - "bound_file(kind_path, template_path)"
      - "bound_default(kind_path) → the kind's shape with its default_schema laid over it (genesis.template.eg, SE1 c, 0.60.880); the kind's shape alone, said, when it names none"
    relationalfield_pipeline:
      - "the kind's shape is the floor: every block it asks for stays; a template adds blocks and narrows the kind's (needs joined, the higher at_least)"
      - "a template that changes what a block holds (each), bounds another kind, says no of, or names a block with no schema is refused, naming it"
    open:
      - "the first real template: emerge/kinds/spec/genesis.template.eg (0.60.880), Emerge's genesis, the default schema for a new system; tests/genesis_template.eg 7/7, one mutation caught"
      - "Idearium's blocks.yaml as a template .eg, kept by Idearium (his 'the respective system'), is his to place"
  MOD-SPEC-BLOCK:
    id: module:emerge:spec-block
    path: emerge/kinds/spec/block.eg
    phase: SE1_a_spec_is_an_emerge_file (slice b, 0.60.878)
    state: built 0.60.878
    test: emerge/kinds/spec/tests/block.eg (7 passed; one mutation caught: a synthesized block landing unchecked, 6/7)
    his: "each as blocks to fill in or synthesize." · "like each block can be gated, also."
    exports:
      - "blocks(spec_text, shape, synth) → { ok, spec, blocks: [{ name, state, line, box, why }], gaps: [{ box, line, why }], why } state filled, synthesized or gap"
      - "blocks_file(path, shape, synth)"
    relationalfield_pipeline:
      - "a block is filled when the spec states it whole, synthesized when its synthesizer gives it whole, else a gap named with its line"
      - "a synthesized block passes the same schema as a filled one (shape.eg check_box); a synthesizer that gives nothing, the wrong block, or a short one leaves a gap that says so"
      - "block.eg holds no synthesizer: they are the caller's, by block name; each sees the spec, the block as written, and the blocks settled before it"
    open:
      - "the synthesizers: SE2 (identity, context, intent), SE3 (contract, end state), SE10 (a build agent behind its relational field)"
  MOD-SPEC-IDENTITY:
    id: module:emerge:spec-identity
    path: emerge/kinds/spec/identity.eg
    phase: SE2_identity_context_intent (0.60.879)
    state: built 0.60.879 (written in the 2026-12-09–11 sessions, merged on his "Yes, merge it")
    test: emerge/kinds/spec/tests/identity.eg (3 passed)
    exports:
      - "canonical(spec) → the spec in box.eg's one canonical form"
      - "of(spec) → { id, uuid, hash } hash the SHA-256 of the canonical form, hex"
    relationalfield_pipeline:
      - "the same spec gives the same hash every time, however spaced; one changed value gives another"
    open:
      - "context.eg, intent.eg (SE2's other files)"
  MOD-SPEC-CHAIN:
    id: module:emerge:spec-chain
    path: emerge/kinds/spec/chain.eg
    phase: SE3_contract_and_end_state (0.60.879)
    state: built 0.60.879 (written in the 2026-12-09–11 sessions; merged on his "Yes, merge it", rewired to read through shape.eg)
    test: emerge/kinds/spec/tests/chain.eg (7 passed; one mutation caught: the backward pass removed, 3/7)
    his: "each contract should plan birectionally from the end state to the contract." · "Yes the same way I reason. Bidirectional causal changing."
    exports:
      - "plan(spec) → { edges: [{ from, to, carries }], layers: [[name]], gaps: [{ need, wanted_by }], side_effects: [{ give, by }], reachable, holds }"
    relationalfield_pipeline:
      - "backward from each expectation's needs, forward from each part's gives; a need with no giver is a gap, a give nothing needs a side effect: reported, never refused"
      - "the blocks are read through shape.eg (read, block, items); a takes, gives or needs written as one string counts as a list of one"
    open:
      - "lib/intent-flow.js archived when chain.eg passes the same tests (IF-05 among them), the map's SE3 expansion"
  MOD-SPEC-CONTEXT:
    id: module:emerge:spec-context
    path: emerge/kinds/spec/context.eg
    phase: SE2_identity_context_intent (0.60.881)
    state: built 0.60.881
    test: emerge/kinds/spec/tests/context_intent.eg (4 passed, with MOD-SPEC-INTENT)
    exports: ["of(spec) → { history, relationships, sources: [{ name, found }], gaps }"]
    relationalfield_pipeline: ["context names its sources: none named is a gap; each named source is opened, one that cannot be read is a gap naming it"]
  MOD-SPEC-INTENT:
    id: module:emerge:spec-intent
    path: emerge/kinds/spec/intent.eg
    phase: SE2_identity_context_intent (0.60.881)
    state: built 0.60.881
    exports: ["of(spec) → { functions, capabilities, purpose, gaps }"]
    relationalfield_pipeline: ["intent as the spec declares it, nothing inferred; no purpose is a gap"]
  MOD-SPEC-CONTRACT:
    id: module:emerge:spec-contract
    path: emerge/kinds/spec/contract.eg
    phase: SE3_contract_and_end_state (0.60.881)
    state: built 0.60.881
    test: emerge/kinds/spec/tests/contract_end_state.eg (4 passed, with MOD-SPEC-END-STATE)
    exports: ["of(spec) → { constraints: [{ says, line }], gaps }"]
    relationalfield_pipeline: ["each thing that must hold is a constraint in the spec's words; a contract stating none is a gap"]
  MOD-SPEC-END-STATE:
    id: module:emerge:spec-end-state
    path: emerge/kinds/spec/end_state.eg
    phase: SE3_contract_and_end_state (0.60.881)
    state: built 0.60.881
    exports: ["of(spec) → { expectations: [{ name, needs, line }], gaps }"]
    relationalfield_pipeline: ["every end-state item names at least one give, or it is a gap naming it"]
  MOD-SPEC-GAPS:
    id: module:emerge:spec-gaps
    path: emerge/kinds/spec/gaps.eg
    phase: SE4_the_gaps (0.60.881)
    state: built 0.60.881
    test: emerge/kinds/spec/tests/gaps.eg (4 passed)
    his: "all the gaps inbetween the contract and the end state" · "my brain hates gaps but tension is how i create."
    exports: ["of(spec_text, shape) → { ok, spec, gaps: [{ id, missingVariable, affectedConstraint, source, level, tension, line }], why }"]
    relationalfield_pipeline: ["every gap names missingVariable and affectedConstraint (pillar:gap)", "one gap per hole", "tension = what waits on it, transitively; most pressed first"]
    open: ["shadow space and Intelligence's gap tools (SE4's expansion), by their owners' routes"]
  MOD-SPEC-REUSE:
    id: module:emerge:spec-reuse
    path: emerge/kinds/spec/reuse.eg
    phase: SE5_reuse_from_pillar_first (0.60.882)
    state: built 0.60.882
    test: emerge/kinds/spec/tests/reuse.eg (4 passed)
    his: "Also need to add Reuses from pillar first" · "from nexus first, then only generate if needed."
    exports: ["close(gaps, sources) → { closed: [{ gap, by, entry, version }], open: [{ gap, asked }] }", "from_pillar(provides, name) → a source"]
    relationalfield_pipeline: ["a gap closed by reuse names the entry and its version", "a gap left open says every source asked", "no source is known here: each is handed in, answered by its owner"]
    open: ["schemas and drawbridges as sources", "passed parts added to Pillar (after SE10)"]
  MOD-SPEC-DAG:
    id: module:emerge:spec-dag
    path: emerge/kinds/spec/dag.eg
    phase: SE6_the_dag_and_prerequisites (0.60.882)
    state: built 0.60.882
    test: emerge/kinds/spec/tests/dag.eg (4 passed)
    exports: ["of(spec, phase_deps) → { ok, order, prereqs, cycle, disagree, why }"]
    relationalfield_pipeline: ["a topological order, or the cycle named exactly", "every phase's depends_on agrees with its nodes, else reported"]
  MOD-SPEC-RELATIONALFIELD:
    id: module:emerge:spec-relationalfield
    path: emerge/kinds/spec/relationalfield.eg
    phase: SE7_a_gate_on_every_edge (0.60.883; relational fields by his 2026-12-10 word)
    state: built 0.60.883
    test: emerge/kinds/spec/tests/relationalfield.eg (6 passed)
    his: "we stop using gates. we use relational fields" (2026-12-10) · "each gate builds upon the last" · "like each block can be gated, also." (2026-12-04)
    exports: ["of(spec) → { fields, why }", "blocks(spec, shape)", "missing(fields, dag)", "weaker(fields)", "judge(fields, order, broke)", "write(fields, name)"]
    relationalfield_pipeline: ["every edge has its field", "no field checks less than one it builds on", "a broken requirement stops at its edge, only what waits on it"]
  MOD-SPEC-AXIOMS:
    id: module:emerge:spec-axioms
    path: emerge/kinds/spec/axioms.eg
    phase: SE8_the_axioms_as_gates (0.60.883; spec-named axioms only, CRF1 HELD)
    state: built 0.60.883
    test: emerge/kinds/spec/tests/axioms.eg (4 passed)
    exports: ["of(spec, checks) → { axioms, gaps }", "judge(spec, checks, bodies) → { ok, refused }"]
    relationalfield_pipeline: ["every axiom a spec names has a check or is a named gap", "a check is data in the spec (refuses, requires, governs) or handed in by its owner"]
  MOD-SPEC-EMIT:
    id: module:emerge:spec-emit
    path: emerge/kinds/spec/emit.eg
    phase: SE9_emit_what_is_determined (0.60.884)
    state: built 0.60.884; expanded 0.60.886 (each part's body its own file, each hole's question <part>.ask.eg, S.check.eg the fields as one program the engine runs)
    test: emerge/kinds/spec/tests/emit.eg (6 passed, 0.60.886); the emitted S.test.eg built and run (holes fail, filled pass)
    exports: ["out(spec_text, shape) → { ok, spec, files: [{ path, text }], holes: [{ part, gap, tension }], why }", "out_in(spec_text, shape, dir, model) → the same, its questions writing into dir", "body_name(spec, part)", "examples_of(spec, p)", "write_out(r, dir) → [path]"]
    relationalfield_pipeline: ["each part its own file", "a hole is Emerge's gap statement naming its gap and its brief", "twice byte-equal", "each file's SHA-256 in the manifest"]
  MOD-SPEC-BRIEFS:
    id: module:emerge:spec-briefs
    path: emerge/kinds/spec/briefs.eg
    phase: SE10_the_gaps_to_the_agents (0.60.884)
    state: built 0.60.884; expanded 0.60.886 (his "expand each steps" · "the steps are agnostic": per hole <part>-fill, a script step running raid/pipeline/code-piece.eg on its question, gate emerge; <part>-check, a script step running S.check.eg, gate build-pieces; whole, gate check)
    test: emerge/kinds/spec/tests/briefs.eg (7 passed, 0.60.886); validated by raid/automation/pipeline.js validate(); its steps run by raid/automation/scripts.js
    exports: ["plan(r, dir, prereqs) → pipeline payload", "task_id(part, step)", "envelope(p, system)", "file_text(e)", "write_to(e, folder) → path"]
    relationalfield_pipeline: ["every hole is a step", "no step's input carries more than its part", "each step waits on the holes it takes from"]
    open: ["the runner per step (raid/pipeline/code-piece.eg): coder's reading, to confirm"]
  MOD-SPEC-COMPILE:
    id: module:emerge:spec-compile
    path: emerge/kinds/spec/compile.eg
    phase: SE11_it_compiles_itself (0.60.885)
    state: built 0.60.885
    test: emerge/kinds/spec/tests/self.eg (6 passed: emerge/kinds/spec/spec-compiler.spec.eg compiled by it)
    his: "just get the spec compiler completed. did you integrate the core logic into emerge?" (2026-12-11)
    exports: ["compile(spec_text, shape, sources, checks, dir) → { ok, spec, why, shape, gaps, reuse, dag, fields, missing, weaker, axioms, emitted, pipeline }", "report(c) → [line]", "write(c, dir, pipelines, system) → [path]"]
    relationalfield_pipeline: ["every phase in order", "only what no source fills goes on to be generated", "it compiles itself: its gaps are listed and nothing else differs"]
  MOD-SPEC-KIND-HANDLER:
    id: module:emerge:spec-kind-handler
    path: emerge/kinds/spec.eg (field handler : code)
    phase: SE11_it_compiles_itself (0.60.885)
    state: built 0.60.885 (the kind moved from emerge/kinds/spec/spec.kind.eg so the registry finds it; runs = true)
    does: "a spec opened is compiled: open <spec file> [--out <dir>] [--pipelines <folder>] [--system <name>]"
    open: ["open's child output does not reach the console (open.eg's own)"]
