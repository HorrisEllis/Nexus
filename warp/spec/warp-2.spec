spec:

  # ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════
  # emerge/emerge/spec/field.spec — the constrained relational field: Emerge's layer that compounds Pillar's primitives into a
  # field of state, typed relations and constraints. It replaces WARP (and SISO, by his Group 14 amendment): a feature is a
  # transition the field admits; code is a point the field narrows to. Written in Emerge (.eg). Format: emerge's module spec
  # (kg-builder, specDepth 1.0, no BLACK). Phases (expanded, not written again): docs/2026-10-02-emerge-field-memory-build-
  # phasemap.spec EM2, CF1, RF1, CB1, MR11, FM1, and CRF1 (new: nothing covered the axioms as constraints).
  # ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════

  meta:
    name:        warp-2   # was "field" (the coder's name, never confirmed); his: "identity is important" (2026-12-02)
    version:     0.1.0
    author:      james-brooks
    created_at:  2026-11-06T00:00:00Z
    status:      specced
    uuid:        nexus-emerge-field-spec-v1-0000-2026-1106-jamesbrooks-001
    origin: >-
      James, 2026-11-06: "Let’s spec out the constrain field … Let’s call it the relational constraint field? Constrained relational field. Or
      emergence also. Replacing warp. Let’s get it all specced." · on where: "My intuition is telling me to build it as a layer of emerge like
      compounding. Or integrated?" · earlier the same day: "Like the shape of the field is the boundary of invariants or primitives. It’s not new
      either. It’s emergence. Its first principles. It’s cfr. Its emergence" · "im saying to generate code. using primitives or invariants to
      define the shape of the field, which would define the possibility space, using the dag as the map of primitives, creating the constraint
      field, the dag mapping the conditions for the end state (contract), or the emergent property/outcome." · "zoom out and look at the
      entirety of the axioms." From his Innovation Toolkit (docs/innovation-toolkit.framework): "Probabilistic probability, built on top of
      deterministic probability. I call it a constraint field." · "Map the invariance, primitives, principles, in the overlap. Now you have the
      boundary for the constraint field. The signal." · "One gap = anomaly. Two = coincidence. Three = an invariant (not a fact)." Earlier, the
      same idea in his words, 2026-10-02: "what about with the constraint field. wouldnt it be: deterministic variables as the immutable core
      then every probabalisitc builds from there. everything should be this." · "this is litterally first principles. relational field" ·
      "what if we replace warps events with cfr". The name is to confirm (he named three; the coder uses "the constrained relational field");
      the layer, not integrated, is the coder's reading of his own EAS_D5 ("One primitive per gate. Compounds, each layer."), to confirm.
    purpose: >-
      One field instead of a stream of events and seven graphs. Its shape is the constraints: Pillar's primitive contracts, a chunk's
      invariants, and at the top his seventeen groups of axioms. Inside the shape is the possibility space. Everything that happens is a
      transition the field admits or refuses, with its cause; everything known is state (deterministic) or observation (probabilistic, never
      state). From that one model come the things WARP, SISO, CFR and the replay engine each did in part: causality without guesses, rewind on
      failure, failure modes as a region you can ask about, and code generated as the point the field narrows to.
    target_runtime: [emerge]
    language_stack: [emerge]
    paradigm: [written-in-emerge, a-layer-over-pillar, deterministic-core-probabilistic-above, typed-relations, causes-declared-never-guessed, transitions-not-messages, rewind-by-refold, narrowing-from-both-ends]
    axioms: ["the preamble: invariants are the constraints that define what a valid build is", "§5.10, §5.14 the contract is the global invariant", "§11.1–§11.4 causal physics", "§12.4 invariants crystallise from tests", "§14 addendum 2026-11-06", "§0.3 nothing lost", "§0.4 optionality", "§5.6 structural self-similarity"]
    deps: []

    census: >-
      Read 2026-11-06. Emerge's core Field (emerge/emerge/core/field.js): propose() judges the next state by every constraint, refuses, opens a
      gap or charges violations, records history; observations never change state. WARP 2 (lib/warp/core): Link (cause → effect), Expectation
      (held open), Ledger (hash-chained, causal by construction), Engine (admit handed in; Emerge's admit since EAS4a). SISO (lib/siso): Event →
      Gate → Event. CFR (intelligence/cfr): field, graph, ledger, sigma, delta, contract-verifier; its known flaw (CF1): a 2-second temporal guess
      counted as a cause. RFR2 (intelligence/rfr2): typed causality, clip, compress, context, enforcement. CIE-EG (emerge/emerge/spec/crf-cie-eg.spec):
      the event ledger (linear seq, causal parents above), MOD-REPLAY (not built), the loop adopted (D10).

    constraints:
      - id: CRF-001
        description: "State is deterministic and changes only by an admitted transition; an observation is evidence and never changes state."
        type: hard
        enforced_by: [GATE-CRF-ADMIT]
      - id: CRF-002
        description: "A causal relation is declared (explicit, by rule, or by an adapter's lifecycle) or it is not causal: time order alone is observational, never causal."
        type: hard
        enforced_by: [GATE-CRF-CAUSE]
      - id: CRF-003
        description: "The field's shape is constraints from Pillar's contracts and declared invariants; nothing in the field is admitted that no constraint can judge (unknown is a gap, not a pass)."
        type: hard
        enforced_by: [GATE-CRF-ADMIT]
      - id: CRF-004
        description: "History is written before a transition applies; rewind refolds history to a point and never rewrites it (§0.3)."
        type: hard
        enforced_by: [GATE-CRF-HISTORY]
      - id: CRF-005
        description: "Written in Emerge: every source file of the field is .eg; WARP and SISO pipelines that still exist are recorded through an adapter until moved, never removed blind."
        type: hard
        enforced_by: [GATE-CRF-EG]
      - id: CRF-006
        description: "Agnostic: the engine knows no domain. Code, plans, documents, requests, RAID's decisions and his framework are each a set of variables and constraints handed to the same engine (W_D1, his 2026-12-02: 'its not only for emerge. its agnostic')."
        type: hard
        enforced_by: [GATE-CRF-LAYER]
      - id: CRF-007
        description: "One engine, a field per layer: each layer (a piece, a gate, a run, a system, the hub) synthesises its own variables into its own field; a fix to the engine reaches every layer, and no layer keeps a copy of the engine."
        type: hard
        enforced_by: [GATE-CRF-LAYER]
      - id: CRF-008
        description: "Each system's config (its variables, filters, weights, thresholds) lives in that system's own data folder and is read only through its drawbridge (§5.9-§5.16); every weight is a row he can edit (RQ7)."
        type: hard
        enforced_by: [GATE-CRF-SOVEREIGN]
      - id: CRF-009
        description: "Inside the field is what is requested and known (signal); outside is what is not requested (noise, set aside with the constraint that excluded it, never deleted) and what is uncertain (a gap, put as a question, never guessed)."
        type: hard
        enforced_by: [GATE-CRF-ADMIT]

  schemas:

    - id: FieldNode
      name: FieldNode
      description: "A thing in the field: an id that stays the same through change, a level, and its state."
      complete: true
      fields:
        id:     { type: string,  rule: "stable through every transition (Pillar's Identity)" }
        level:  { type: integer, rule: "0 and up; a child is one level below its parent (Emerge's Level)" }
        state:  { type: object,  rule: "deterministic values only; changed only by an admitted transition" }
        kind:   { type: string,  rule: "a declared kind" }
      behavioral_contracts: ["a node removed leaves its history; its relations end with it, each ending recorded"]
      error_paths: ["two nodes with one id → refused"]

    - id: Relation
      name: Relation
      description: "A typed edge between two nodes."
      complete: true
      fields:
        from:   { type: string, rule: "a FieldNode id" }
        to:     { type: string, rule: "a FieldNode id" }
        family: { type: string, rule: "structural | causal | provenance | semantic | contradiction (RF1)" }
        type:   { type: string, rule: "a core type (road, ref, depends_on, part_of) or a declared, namespaced custom type (CH-Q2)" }
        basis:  { type: string, rule: "explicit | rule | adapter | observational (only the first three may be causal, CRF-002)" }
        confidence: { type: number, rule: "1 for declared; below 1 for semantic, which is an observation until confirmed" }
      behavioral_contracts: ["causal relations form a DAG: a relation that would close a cycle, or a diamond RFR2 rejects, is refused"]
      error_paths: ["an unknown type → a diagnostic, never silently given meaning", "a causal relation with an observational basis → refused"]

    - id: Transition
      name: Transition
      description: "A proposed change to the field, with its cause."
      complete: true
      fields:
        id:       { type: string, rule: "drawn from the seed (replays)" }
        changes:  { type: object, rule: "node id → new state values" }
        source:   { type: string, rule: "who proposed it: a person, a rule, a model, an adapter" }
        caused_by: { type: string, rule: "a transition id, or root (said)" }
        cost:     { type: number, rule: "0 and up, charged to the budget" }
      behavioral_contracts: ["admitted only if every constraint over the next state holds, or a soft one's cost is paid"]
      error_paths: ["no source → refused", "a missing variable a constraint needs → a gap naming both"]

    - id: FailureMode
      name: FailureMode
      description: "A region of the field where transitions were refused or gaps opened, with their causes: his D4 failure-mode report."
      complete: true
      fields:
        constraint: { type: string, rule: "the constraint that refused, or the gap's constraint" }
        cause:      { type: string, rule: "the transition chain that led there" }
        count:      { type: integer, rule: "how many times; every occurrence stays in history (no lossy dedup)" }
        sigma:      { type: number,  rule: "deviation from baseline (CFR sigma)" }
        delta:      { type: number,  rule: "the gap's measured distance (CFR delta)" }
        status:     { type: string,  rule: "anomaly (1) | coincidence (2) | invariant candidate (3+), his rule; never a fact until tested" }
      behavioral_contracts: ["three occurrences make a candidate invariant, promoted only by a passing test (§12.4)"]
      error_paths: ["a failure with no cause chain → a gap of its own, said"]

  interfaces:

    - id: IF-PILLAR
      name: pillar
      path: pillar/pillar.eg
      description: "Pillar's primitive contracts and their conformance cases: the field's shape at the bottom."
      exports: ["contracts()", "contract(id)", "cases_of(id)", "identity_of(id, file)"]
      behavioral_contracts: ["a contract changes only by a new version"]
      error_paths: ["a contract the field names but Pillar lacks → refused, named"]

    - id: IF-EMERGE-LANG
      name: emerge-language
      path: emerge/emerge/lang/eg.js
      description: "The Emerge language the field is written in (eg; emerge.exe when native), with the contract block and schema (CIE-EG D7, D8)."
      exports: ["eg check|run|test <file.eg>", "use \"./file.eg\" as name", "contract { … }", "schema Name { … }"]
      behavioral_contracts: ["deterministic"]
      error_paths: ["line, column and why"]

    - id: IF-CIE-LEDGER
      name: cie-ledger
      path: emerge/emerge/lang/ledger.js
      description: "CIE-EG's event ledger: linear seq, hash-chained, causal parents above the chain; and MOD-REPLAY over it (emerge/lang/cie/replay.eg, to build)."
      exports: ["append(entry)", "entries()", "verify()", "replay(from, to) (MOD-REPLAY)"]
      behavioral_contracts: ["the seq order stays linear; meaning sits on top of the chain"]
      error_paths: ["a broken link → verify names the entry"]

    - id: IF-SYNTH
      name: emerge-synth
      path: emerge/emerge/lang/cie/synth.eg
      description: "Emerge's chunk synthesizer: derive (zero tokens), template, model — by the lowest rung that can (MOD-SYNTH)."
      exports: ["synth(units) → code per unit"]
      behavioral_contracts: ["rung 1 uses no model"]
      error_paths: ["a unit no rung can make → a gap"]

    - id: IF-CFR
      name: cfr
      path: intelligence/cfr/index.js
      description: "Intelligence's constraint field runtime: field, graph, ledger, sigma, delta, contract verifier. A source of discipline to port to .eg, not a dependency (§5.15)."
      exports: ["field", "graph", "ledger", "sigma", "delta", "contract-verifier"]
      behavioral_contracts: ["read through Intelligence's routes when live data is needed, never its files"]
      error_paths: ["Intelligence down → the field works on its own; live CFR data is said missing"]

    - id: IF-RFR2
      name: rfr2
      path: intelligence/rfr2/causality
      description: "RFR2's causal discipline: typed edges at ingestion, diamond rejection, clip, compress, context. A source to port, not a dependency."
      exports: ["typed causal edges", "diamond rejection", "clip", "compress"]
      behavioral_contracts: ["a time-order guess never becomes a causal edge"]
      error_paths: ["an edge with no basis → refused"]

    - id: IF-WARP
      name: warp
      path: lib/warp/index.js
      description: "WARP 1 and 2 as they are: what the field replaces; its pipelines recorded through an adapter until each is moved."
      exports: ["Event", "Gate", "Stream", "createLink", "createExpectation", "Ledger", "Engine"]
      behavioral_contracts: ["unchanged until moved (no blind removal)"]
      error_paths: ["a pipeline no adapter covers → listed by the census"]

    - id: IF-RAID
      name: raid
      path: cortex/core/raid
      description: "RAID, the hub every interaction routes through (PC_D15). It hosts the field's channel (W_D2); moving into COS's supervisor (CS_D8, CS11)."
      exports: ["/api/raid/* routes"]
      behavioral_contracts: ["reached by its routes only, wherever it lives (§5.15)"]
      error_paths: ["RAID down → no request crosses; in-process fields keep working"]

  modules:

    - id: MOD-CRF-FIELD
      name: field-core
      uuid: nexus-emerge-field-core-v1-0000-2026-1106-001
      path: emerge/emerge/field/field.eg
      phase: RF1_relational_field
      description: >-
        The field itself: FieldNodes at levels, typed Relations in five families, constraints over them taken from Pillar's contracts and
        declared invariants. propose(transition) admits or refuses by every constraint over the next state; observe(evidence) records an
        observation that never changes state; look(lens) projects a frozen view. A layer over Pillar: it compounds the primitives, it does not
        redefine them.
      deps: [{ name: pillar }, { name: emerge-language }]
      schema_refs: [FieldNode, Relation, Transition]
      exports: ["field(seed, shape) → { propose(t), observe(o), relate(r), look(lens), state(), history() }"]
      gate_pipeline: ["GATE-CRF-ADMIT: every constraint over the next state judged; unknown is a gap", "GATE-CRF-HISTORY: written before applied"]
      behavioral_contracts: ["the same seed and the same transitions give the same field", "a refused transition leaves the field unchanged, its refusal recorded"]
      error_paths: ["a relation to a missing node → refused", "a constraint that throws → the transition is refused with the error, never admitted"]
      acceptance: ["Emerge's core Field's tests pass on the new field through Pillar's cases; one refused and one gapped transition recorded with causes"]

    - id: MOD-CRF-CAUSAL
      name: field-causal
      uuid: nexus-emerge-field-causal-v1-0000-2026-1106-001
      path: emerge/emerge/field/causal.eg
      phase: CF1_cfr_improved_with_rfr2
      description: >-
        CFR on RFR2's discipline, in .eg: causal relations typed at ingestion (explicit causedBy, a rule, an adapter's lifecycle pair); time
        order kept as observational, never causal; diamonds and cycles refused; sigma (deviation from a baseline) and delta (a gap's distance)
        measured per node, as CFR measures them.
      deps: [{ name: field-core }, { name: cfr }, { name: rfr2 }]
      schema_refs: [Relation, Transition]
      exports: ["cause(a, b, basis)", "chain(transition_id) → the causes back to root", "sigma(node, measure)", "delta(gap)"]
      gate_pipeline: ["GATE-CRF-CAUSE: only explicit, rule or adapter bases are causal"]
      behavioral_contracts: ["CF1's known flaw cannot recur: a 2-second temporal guess is observational"]
      error_paths: ["a causal relation that closes a cycle → refused, the cycle named"]
      acceptance: ["a fixture where events are 1 s apart but unrelated: no causal edge; a declared cause: one; a diamond: refused"]

    - id: MOD-CRF-REWIND
      name: field-rewind
      uuid: nexus-emerge-field-rewind-v1-0000-2026-1106-001
      path: emerge/emerge/field/rewind.eg
      phase: MR11_rewind_the_mind
      description: >-
        2026-11-06, his: "Rewind would live in the gates. Like ideariums. Flight recorder eventually." The rewind itself is the gates'
        (GW11 a snapshot per gate, GW7 the failure macro and rewind) and in time the flight recorder (FR4, FR6); this module reads it.
        Rewind on failure: the field refolded from its seed to the last good point of the CIE-EG ledger (through MOD-REPLAY), a branch from
        there, and the retry engine's next attempt (EW1) made from that state instead of from scratch. History is never rewritten; a branch is
        new history that names its fork point.
      deps: [{ name: field-core }, { name: cie-ledger }]
      schema_refs: [Transition, FailureMode]
      exports: ["rewind(to_seq) → field at that point", "branch(from_seq) → a new line of history", "last_good(failure) → seq"]
      gate_pipeline: ["GATE-CRF-HISTORY: refold, never rewrite", "GATE-CRF-REPLAY: the refolded state equals the state recorded at that seq"]
      behavioral_contracts: ["rewind then the same transitions again gives the same field (determinism)"]
      error_paths: ["a seq the ledger does not hold → refused, said", "a refold that disagrees with the recorded state → a ledger_divergence gap"]
      acceptance: ["a fixture run that fails at step 7 rewinds to step 6, branches, and a different transition passes; the original line stays"]

    - id: MOD-CRF-FAILURE
      name: field-failure-modes
      uuid: nexus-emerge-field-failure-v1-0000-2026-1106-001
      path: emerge/emerge/field/failure.eg
      phase: FM1_mining_failure_modes
      description: >-
        His D4 failure-mode report as a region of the field: every refusal and gap with its constraint and its cause chain, counted without
        dedup; his rule for promotion (one = anomaly, two = coincidence, three = a candidate invariant, promoted only by a passing test).
      deps: [{ name: field-core }, { name: field-causal }]
      schema_refs: [FailureMode]
      exports: ["failure_modes(filter) → [FailureMode]", "promote(mode, test) → invariant | refused"]
      gate_pipeline: ["GATE-CRF-FAIL-001: every occurrence kept", "GATE-CRF-FAIL-002: no promotion without a passing test (§12.4)"]
      behavioral_contracts: ["a failure mode is a hypothesis until tested (his: \"not a fact\")"]
      error_paths: ["a promotion without a test → refused"]
      acceptance: ["three identical refusals become one candidate with count 3; promoted only after its test passes"]

    - id: MOD-CRF-NARROW
      name: field-narrowing
      uuid: nexus-emerge-field-narrow-v1-0000-2026-1106-001
      path: emerge/emerge/field/narrow.eg
      phase: CB1_cfr_build_logic
      description: >-
        The field generates code: each node of the chunk DAG has a possibility space set by its boundary; it is narrowed by its neighbours'
        boundaries and by the end-state contract pulled back from the end (his bidirectional chaining). Narrowed to one → derived by synth's
        first rung; to a few → ranked by his weighting (Urgency × Importance × Fidelity × Slope) and leverage (Tension × Weight × f(Slope)) and
        chosen by a template or a small model inside the space; anything outside is refused by the field. The build logic's regimes stay
        (stable, resonant, turbulent, chaotic).
      deps: [{ name: field-core }, { name: emerge-synth }, { name: pillar }]
      schema_refs: [FieldNode, Relation]
      exports: ["space(node) → candidates", "narrow(dag, contract) → per node: one | few | gap", "weighting(u, i, f, s)", "leverage(tension, weight, slope)"]
      gate_pipeline: ["GATE-CRF-NARROW-001: a candidate outside the space is refused", "GATE-CRF-NARROW-002: the end state checked at the system gate (outcomes that are not local)"]
      behavioral_contracts: ["narrowing never invents a constraint", "a wide space after narrowing is said, not guessed into one"]
      error_paths: ["an empty space → a gap naming the conflicting constraints"]
      acceptance: ["a fixture DAG whose nodes narrow to one is derived with zero model calls; one left at three candidates is ranked by the weighting"]

    - id: MOD-CRF-AXIOMS
      name: field-axioms
      uuid: nexus-emerge-field-axioms-v1-0000-2026-1106-001
      path: emerge/emerge/field/axioms.eg
      phase: CRF1_the_axioms_as_constraints
      status: held   # 2026-11-06, his: "I’m not confident about the axioms. They were an example." Not built until he says otherwise.
      description: >-
        His seventeen groups of axioms as the field's top layer: each law a constraint with what it needs, what it checks and whether it is hard
        or soft (as WARP's Axiom weighs them), the checks that already exist named (the boundary and registry ratchets, the DAG, the Versionium
        recorder, the tests) and the rest listed as gaps. A change (a phase, a file, an agent's proposal) is proposed into this layer and judged
        by all of them at once.
      deps: [{ name: field-core }]
      schema_refs: [Transition, FailureMode]
      exports: ["axioms() → constraints by group", "judge(change) → { admitted, refused_by, gaps }", "coverage() → laws with a check vs laws without"]
      gate_pipeline: ["GATE-CRF-AX-001: every law of docs/AXIOMS-v3.1.md has a constraint or a named gap", "GATE-CRF-ADMIT"]
      behavioral_contracts: ["a law without a check is a gap, never a pass"]
      error_paths: ["the axioms file changed and a law is unmapped → listed"]
      acceptance: ["coverage() lists all 103 laws; a fixture change that crosses a boundary is refused by §5.15's constraint"]

    - id: MOD-CRF-WARP
      name: field-replaces-warp
      uuid: nexus-emerge-field-warp-v1-0000-2026-1106-001
      path: emerge/emerge/field/warp.eg
      phase: EM2_warp_his_own
      description: >-
        WARP and SISO as compounds of the field (his Group 14 addendum): a Link is a causal transition, an Expectation an open constraint over
        a future transition (broken → a gap naming both ends), a Gate a pure constraint on a transition, a Stream the history. Existing
        pipelines (COS's gates, Loom's driver) are recorded as transitions through an adapter until each is moved; the census of who still
        uses WARP or SISO comes from Pillar's PIL5.
      deps: [{ name: field-core }, { name: field-causal }, { name: warp }]
      schema_refs: [Transition, Relation]
      exports: ["link(cause, effect)", "expect(cause, effect_type, within)", "as_gate(constraint)", "adapt(pipeline) → transitions"]
      gate_pipeline: ["GATE-CRF-WARP-001: a moved pipeline gives the same outcomes as before (its own tests)", "GATE-CRF-EG"]
      behavioral_contracts: ["nothing removed until moved and proven (§0.3)"]
      error_paths: ["a pipeline whose behaviour the field cannot reproduce → kept on WARP, the difference named"]
      acceptance: ["test-warp2's cases pass on the field's link and expect; one SISO pipeline recorded through the adapter"]

    # ── 2026-12-02, WARP 2's scope (his; W_D1, W_D2 in docs/2026-11-29-warp-2-constraint-relational-field-phasemap.spec) ──
    - id: MOD-CRF-SYNTH
      name: field-synthesis
      uuid: nexus-emerge-field-synth-v1-0000-2026-1202-001
      path: emerge/emerge/field/synth.eg
      phase: W2_a_field_per_layer_by_synthesis
      description: >-
        His 2026-12-02: "its also synthesis. like combines variables make up a field. like the gap field." A layer's variables (each with its
        measure, its expected value and its weight) are combined into one field over that layer; each point's position is its sigma (deviation
        from normal) and delta (gap from declared) on every variable at once. The gap field (lib/gap-field.js, idearium/lib/gaps.eg) is the
        first field to be expressed this way: its variables combined, what falls outside is a gap. Layers nest: a piece's field is a point in
        its gate's field, a gate's in its run's, a run's in its system's, a system's in the hub's.
      deps: [{ name: field-core }, { name: field-causal }]
      schema_refs: [FieldNode, Relation]
      exports: ["variable(name, expected, band, weight) → a variable", "field(name, variables) → a field", "layer(name) → a layer of fields", "add_field(layer, field), remove_field(layer, name), set_weight(layer, field, variable, w): fields added, removed and managed per layer", "position(field, point) → { inside, sigma, delta, by_variable, gaps, cause }", "place(layer, point) → each field's position", "nest(child_position) → a point in the parent layer", "as_gap(field, gap) → the gap field's report shape"]
      gate_pipeline: ["GATE-CRF-LAYER: the same engine for every layer; a layer gives only variables and config", "GATE-CRF-EG"]
      behavioral_contracts: ["the same variables and config give the same field", "a variable with no measure is a gap, not zero"]
      error_paths: ["a variable whose measure fails → that point is a gap naming the variable, never a pass"]
      acceptance: ["the gap field's cases (idearium/lib/gaps.eg tests) give the same gaps through synthesise; two layers nested: the child's position read from the parent"]

    - id: MOD-CRF-REGIME
      name: field-regime-learned
      uuid: nexus-emerge-field-regime-v1-0000-2026-1209-001
      path: raid/reasoning/regime.eg   # moved from emerge/emerge/field/ 2026-12-09 (0.60.790): RAID is the reasoning (his)
      phase: CF1_cfr_improved_with_rfr2
      description: >-
        James, 2026-12-08: "none of them should be hardcoded" · "c but what about raid since it's the reasoning system?" · 2026-12-09: "this is
        an autonomous system." RFR2's regimes (stable, degraded, oscillatory, collapsing, insufficient_data) learned from the signal's own
        rhythm on the one instrument (wave.eg), with no fixed threshold: the window is the signal's own period (crest to crest); degraded is a
        value past its own band; collapsing is the baseline of the latest period moving more than one of its own swings from the history
        before it; oscillatory is its swing growing three periods running (his three-gap rule). Each setting is read in layers: his edit,
        then the system's setting (which RAID moves, RQ7), then the learned value; the result says which layer it came from.
      deps: [{ name: field-wave }]
    - id: MOD-CRF-RELATIONSHIP
      name: field-relationship
      uuid: nexus-emerge-field-relationship-v1-0000-2026-1209-001
      path: emerge/emerge/field/relationship.eg
      phase: CF1_cfr_improved_with_rfr2
      description: >-
        James, 2026-12-09: "not just its own baseline. tracking growth or learning." · "its rupture tracking" · "everything exists in
        relationship." The one instrument read in relationship. against(values, target): its distance from a target in its own swings, and
        whether its later half sits nearer than its earlier (converging: the reverse sigmas). between(a, b): each signal in its own swings,
        their distance apart step by step is the relationship, read against its own baseline (a gap in it is a break in continuity, even when
        each signal alone is inside its band); coupling (share of steps moved the same way) over all, then and now; drift of its baseline.
        history(sessions): baselines session by session, how far it moved, how many sessions running its swing shrank (learning). Measures
        only; RAID names them (MOD-CRF-RELATIONSHIP-READING).
      deps: [{ name: field-wave }]
    - id: MOD-CRF-RELATIONSHIP-READING
      name: relationship-reading
      uuid: nexus-raid-relationship-reading-v1-0000-2026-1209-001
      path: raid/reasoning/relationship.eg
      phase: CF1_cfr_improved_with_rfr2
      description: >-
        RAID names what a relationship is doing, in his rupture tracking's words (vendor/rfr2/field/relational.js): rupturing (its latest
        step broke continuity), recovering and repairing (after a break in its later half, every step since back inside the shared baseline it
        had before; recovering when moving together as much as before, repairing until then: "the attempt, not the resolution"; back inside a
        band that learned the break is not repair), decaying (its baseline moved more than decay_swings, learned 1, layered his > system >
        learned), deepening and flattening (moving together more or less now than then), stable.
      deps: [{ name: field-relationship }, { name: field-regime-learned }]
      schema_refs: []
      exports: ["period(values) → its period in steps, or null", "spans(values, p) → its whole periods, oldest first", "setting(name, learned, layers) → { value, from }", "regime(values, way, layers) → { regime, cause, period, from, measures, why }"]
      gate_pipeline: ["GATE-CRF-EG"]
      behavioral_contracts: ["the same values and layers give the same regime", "the same rhythm at any scale gives the same regime", "no fixed threshold: the only numbers are the signal's own unit (one swing) and his three"]
      error_paths: ["fewer than two crests → insufficient_data, saying it has no rhythm yet", "one period seen → insufficient_data, saying a change needs two"]
      acceptance: ["a steady rhythm is stable; a spike past its own band is degraded; a baseline that moved more than a swing is collapsing; three growing swings are oscillatory; his edit outranks the system's, the system's the learned"]

    - id: MOD-CRF-CONFIG
      name: field-config-per-system
      uuid: nexus-emerge-field-config-v1-0000-2026-1202-001
      path: emerge/emerge/field/config.eg
      phase: W3_each_system_its_own_config
      description: >-
        His 2026-12-02: "one engine which would have an api channel, then each system can have their own config." Each system declares its
        field config in its own data folder (<system>/data/field.json: variables, filters, weights, thresholds, the layer it applies to), served
        by its drawbridge. The pattern exists in CFR (intelligence/cfr/index.js: one engine, an instance per system by systemId and ledgerDir).
        RAID's signal-to-noise filter (RQ3-RQ5), Intelligence's health and causality (CFR's coherence, friction, resonance, entropy) and the
        build's checks are three configs of one engine.
      deps: [{ name: field-synthesis }]
      schema_refs: [FieldNode]
      exports: ["load(system) → config (through the system's drawbridge)", "validate(config) → gaps", "row(config, weight) → an editable row (RQ7)"]
      gate_pipeline: ["GATE-CRF-SOVEREIGN: a config is read only from its owner, through its route", "GATE-CRF-EG"]
      behavioral_contracts: ["no system reads another's config directly", "a missing config is the engine's defaults, said, never invented per system"]
      error_paths: ["an unreachable owner → the field runs on its last known config, marked stale"]
      acceptance: ["two systems with different configs give two fields from the same input; changing one weight changes only that system's field"]

    - id: MOD-CRF-TRANSLATE
      name: field-request-translation
      uuid: nexus-emerge-field-translate-v1-0000-2026-1202-001
      path: emerge/emerge/field/translate.eg
      phase: W4_a_request_translated_into_the_field
      description: >-
        His 2026-12-02: "its a translation layer for requests" · "uncertainty is outside the field, whats known is inside. what is requested is
        on the inside what isnt the outside. signal to noise" · "warp 2 makes deterministic more dynamic". A request (his words, a contract, an
        agent's call) is placed in the receiving layer's field: what is requested and known is inside (the signal, handed to the builder as its
        whole context); what is not requested is noise (set aside with the constraint that excluded it, RQ5); what is uncertain is a gap (a row in
        UD4's question table, asked one at a time). The deterministic checks stay exact; the field chooses which matter for this request and why.
        The agents build with it: each piece's ask is narrowed to the inside (UD21, EMB8).
      deps: [{ name: field-synthesis }, { name: field-config-per-system }]
      schema_refs: [Transition]
      exports: ["translate(request, field) → { signal, noise: [{ item, excluded_by }], gaps: [{ variable, question }] }"]
      gate_pipeline: ["GATE-CRF-ADMIT: nothing uncertain passes as known", "GATE-CRF-EG"]
      behavioral_contracts: ["every item of the request lands in exactly one of signal, noise, gaps", "noise is kept with its reason, never deleted"]
      error_paths: ["a request no variable can judge → one gap: the whole request, put to him"]
      acceptance: ["a fixture request with one known, one unrequested and one ambiguous part gives one signal item, one noise item with its reason, one gap with its question"]

    - id: MOD-CRF-CHANNEL
      name: field-hub-channel
      uuid: nexus-emerge-field-channel-v1-0000-2026-1202-001
      path: emerge/emerge/field/channel.eg
      phase: W5_the_channel_at_the_hub
      description: >-
        His 2026-12-02: "why not raid? raid is the hub for inbound and outbound data", after PC_D15 (2026-11-13: "Everything routes through
        RAID"). The engine's API channel is served by RAID's routes: every request entering and every result leaving is translated
        (MOD-CRF-TRANSLATE) against the receiving system's config. RAID hosts the channel, it does not own the engine's code. RAID moves into
        COS's supervisor (CS_D8, CS11), so the hub's field runs in COS; inside each system the same engine runs in process, where SISO runs today
        (MOD-CRF-WARP; his "it was desined to replace siso").
      deps: [{ name: field-request-translation }, { name: raid }]
      schema_refs: [Transition]
      exports: ["POST /api/raid/field/translate { system, request } → translation", "GET /api/raid/field/:system → that system's field, read through its drawbridge"]
      gate_pipeline: ["GATE-CRF-SOVEREIGN", "GATE-CRF-EG"]
      behavioral_contracts: ["RAID being down stops requests anyway: the channel adds no new dependency", "in-process use never calls the channel"]
      error_paths: ["the receiving system's config unreachable → stale config, said on the translation"]
      acceptance: ["one request through RAID's route gives the same translation as translate() in process"]

  events:
    - { name: field.transition.admitted, payload: "{ id, changes, caused_by }" }
    - { name: field.transition.refused,  payload: "{ id, constraint, reason }" }
    - { name: field.gap.opened,          payload: "{ variable, constraint, caused_by }" }

  enforcement:
    gates: [GATE-CRF-ADMIT, GATE-CRF-CAUSE, GATE-CRF-HISTORY, GATE-CRF-EG, GATE-CRF-LAYER, GATE-CRF-SOVEREIGN]

  tests:
    - "tests/modules/test-substrate-spec.test.js — this spec compiles at specDepth 1.0, no BLACK node, invariants valid"
    - "emerge/emerge/field/test/*.eg — each module's acceptance as Emerge test blocks, written with its phase"

  # ADDENDUM 2026-11-19 (0.60.601) — MOD-CRF-FIELD built, its core: James, 2026-11-19: "This just can't turn static. Constraint relational field." field.eg (field, propose, relate, observe, state_of, history_of), field.test.eg 4/4. state and history are reserved words in Emerge: state_of, history_of.

  # ADDENDUM 2026-12-02 — WARP 2's scope specced (his): James, 2026-12-02, in order: "warp 2 makes deterministic more dynamic." · "what about the
  # constraint relation field? warp 2. like whats it scope? like should it be in raid? ... it can be a universal translation layer for each
  # system. a signal to noise filter or rfr2, look at cfr in the intelligence system, rfr2 also. signal to noise in raid. it would have different
  # filters, anything. per system would make it customizable, or we use an api and each system its own config or something." · "yes but its a
  # translation layer for requests right? maybe one engine which would have an api channel, then each system can have their own config. like i
  # want the agents using it to build with. its not only for emerge. its agnostic. could use it like uncertainty is outside the field, whats known
  # is inside. what is requested is on the inside what isnt the outside. signal to noise" · "why not raid? raid is the hub for inbound and
  # outbound data." · "good idea? but it was desined to replace siso." · "like it can be used for each layer. its also synthesis. like combines
  # variables make up a field. like the gap field." · "this is a huge bunch of theories. should we be tracking this. also i feel it needs to be
  # specced out thats a axioms. like update the specs. and spec warp 2"
  # Added: CRF-006..CRF-009 (agnostic; one engine, a field per layer; config per system; inside/outside), MOD-CRF-SYNTH, MOD-CRF-CONFIG,
  # MOD-CRF-TRANSLATE, MOD-CRF-CHANNEL, gates GATE-CRF-LAYER and GATE-CRF-SOVEREIGN. Phases W2-W5 in the WARP 2 map; decisions W_D1, W_D2 there.
  # Tracked as thread T20 in docs/FRAMEWORK-THREADS.md, predictions registered before anything is built. Nothing built; status stays specced.

  # ADDENDUM 2026-12-02 (later) — named WARP 2, moved to warp/spec/ (his): "okay so warp 2.spec. identity is important. not field? why field? like
  # nexus is agnostic. its going to be a lab for hypothesis" · "yes i like that also fields can be added, removed and managed per layer." · "yes
  # the spec should be in the relevant systems folder. i also want warp to be able to be packaged and shipped. like any of this that could be
  # packaged and shipped eventually." · "need to be building this already. the intelligence tool has so much of this capability is almost never
  # used." WARP 2 is the engine; a field is what it builds. A layer holds many fields, each added, removed and weighted on its own
  # (MOD-CRF-SYNTH's exports). Shippable: WARP 2 is to be packaged on its own, so its code depends on nothing outside Emerge and Pillar;
  # Intelligence's CFR and RFR2 are sources whose meanings move in (CF1), never runtime dependencies.

  # ADDENDUM 2026-12-08 (0.60.788) — none hardcoded, slice 1 (his): James, 2026-12-08, shown every sigma and delta side by side: "none of them
  # should be hardcoded". MOD-CRF-CAUSAL: sigma(values, x) is now the one instrument's (wave.eg measure), kept as its alias; delta unchanged.
  # MOD-CRF-SYNTH: EDGE 1000000 removed; a missed exact value (no band, or a band of 0) is unbounded: outside, counted in delta, named the cause
  # before any banded miss, never a number in sigma. Census and the rest: CF1 expanded_2026_12_08_none_hardcoded.

  # ADDENDUM 2026-12-09 (0.60.789) — MOD-CRF-REGIME specced and built (his): James, 2026-12-08: "c but what about raid since it's the reasoning
  # system? just an idea, what do you thin?" · 2026-12-09: "this is an autonomous system." RFR2's regimes learned from the signal (own period,
  # own band, own swing, his three); each setting layered his > system (RAID moves it, RQ7) > learned. Written into the modules list above in
  # place (this addendum is its ledger line; the in-place entry is the spec to rebuild, his 2026-12-09 rule below).

  # ADDENDUM 2026-12-09 (0.60.790) — interpretation is RAID's; Emerge keeps the measures (his): "emerge is just the coding language and
  # compiler? anything that emerge owns is emerge but raid is the reasoning, so yes 1." · "its in emerge. every spec should be getting addendums
  # when a system is updated as an append ledger and a spec to rebuild." · "remember no coupling and enforce sovereignty"
  # MOD-CRF-REGIME moved to raid/reasoning/regime.eg (its test raid/reasoning/test/regime.test.eg, 7/7). The measures (wave, synth, causal,
  # field) stay Emerge's: pure, no state, the language (EW_D2 in docs/2026-10-24-emerge-warp-system-phasemap.spec). RAID uses wave.eg by its
  # relative path, which the axioms count as the language, not a crossing. Found the same day, said: (1) lib/system-boundary.js reads only
  # JavaScript requires, so no .eg use line is checked for sovereignty at all (cos/build/backplan.eg uses raid/pipeline/backward.eg, a real
  # crossing, unseen); (2) eg build refuses a module outside the main file's folder, so regime.eg does not build native from RAID's folder.
  # Both open, his to order. Also open: translate.eg reads a request's meaning, which by his rule is RAID's reasoning (to confirm).

  # ADDENDUM 2026-12-09 (0.60.791) — the instrument in use by Intelligence's CFR; an open question on the band's edge
  # intelligence/cfr/measure.eg builds on wave.eg (Intelligence's spec, ADDENDUM 0.60.791). Its first run on a rhythm with uneven peaks found
  # that wave.eg's band edge (the MEAN of its crests and of its troughs) makes ordinary peaks above the average count as gaps (one 0.05 swings
  # over). His to decide: the edge at the mean (now), at the outermost crest and trough seen, or at the mean plus the peaks' own spread.

# ── ADDENDUM 2026-12-09 (0.60.800) — the band's edge is the average from invariants; tension points inform (his) ──
# James, 2026-12-09, asked where a band's edge sits (0.60.791's question): "either the sum of its peaks. the interaction points between
# oscillating points of polarity. or the calculated average from invariants." · "test them with an actual use case" · "okay so verdict? also
# using the tension points from anomolies or contradiction, to inform. this is anonmomly detection. its agnostic. can be used for an
# unbelievable amount". Tested on COS's own ledger (cos/data/manager/ledger.jsonl, 29,565 events), each reading against the ones before it:
# event-loop stalls (1,960): sum of peaks 17.4% flagged, polarity points 9.2%, invariants 2.4%; slow sync calls (284): 19.3 / 10.6 / 1.6%;
# memory (240): 42.7 / 20.0 / 13.6%. Invariants' top gaps were real incidents (COS frozen 248 s and 239 s, 2026-12-03). Built in
# emerge/emerge/field/wave.eg: the band is the held crests' mean plus their own widest spread (edge_hi), troughs likewise (edge_lo); a turning
# point past what the ones before it held is a tension point, given back (baseline.tension_points, measure.tension_points) for RAID to read.
# A first build kept tension points out of the band: it shrank onto its first three crests and flagged 9.9% of the stalls; taken back, every
# point teaches the band. Learned, said: each signal must declare its way (minutes between restarts read as spike flagged nights off; as dip
# it flags none, since bursts are this machine's norm); a level shift keeps flagging until the window catches up, which is RAID's to name
# (regime "collapsing"). Found: COS runs git fetch/status on D:\Backups\Downloads\nexus-0.60.356\nexus for up to 22 s, blocking it.
# MOD-CRF-WAVE's entry stands; its baseline now also returns edge_hi, edge_lo, tension_points.

# ── ADDENDUM 2026-12-09 (0.60.802) — everything exists in relationship: the instrument reads between, not only within (his; mapped) ──
# James, 2026-12-09, after the coder read only a signal against its own baseline: "not just its own baseline. tracking growth or learning. look
# at these" (resonance-engine-v5.1.0 components; eravos-0_30.0 emergence) · "no look at eravos and emergence. its rupture tracking" ·
# "everything exists in relationship." Continues his 2026-12-04: "the relationship between everything is the relational field. where the gates
# would be between all nodes." What his rupture tracking does (vendor/rfr2/field/relational.js; a JS copy sits in lib/emergence/vendor/rfr2):
# "It does not model individuals. It models the space between them." Decay (slow, invisible event by event), rupture (disconnection, not
# conflict; six kinds), repair (the attempt, its timing, reception, depth, reciprocity), trajectory (deepening, stable, flattening, retreating,
# rupturing, repairing, recovering), shared meaning created (growth).
# Mapped (the coder's reading, to confirm): the instrument's one primitive is relational. measure(a, against) reads a signal against a
# reference, and a signal's own past is only one reference: against its own past (deviation, built), against a target (convergence: the
# reverse sigmas converging; Eravos's cfr-creator target), against another signal (their shared baseline: decay is it moving, rupture a gap in
# its continuity, repair the sigmas converging back, growth the shared baseline rising and new invariants forming between them), against its
# own history across sessions (learning; ALK's attractor landscape: basins deepening, dissolving, merging). Emerge measures (wave.eg);
# RAID names what a relationship is doing (regime.eg's place: rupturing, repairing, deepening). Not built; the order stands: WARP 2's step 1.

# ── ADDENDUM 2026-12-09 (0.60.803) — the relationship reading built (his: "Yes, build it") ──
# MOD-CRF-RELATIONSHIP (emerge/emerge/field/relationship.eg) and MOD-CRF-RELATIONSHIP-READING (raid/reasoning/relationship.eg) written into
# the modules list in place (this addendum is their ledger line). Tests: relationship 5/5 (Emerge), relationship 5/5 (RAID), wave 7, regime 7.
# Two failed designs, kept: (1) "repairing" was read when the latest step was back inside the relationship's band; a pair that flipped to
# moving opposite read as repairing, because the band had learned the break. Repair now means every step since the last break is back inside
# the shared baseline from before the first break. (2) Checking only the latest step was fooled by a midline crossing (both signals equal).
# Real test, COS's ledger hour by hour (741 hours, 24-hour window): pulse-missed vs pulse-recovered stable 566 hours, rupturing 20 (2026-12-02
# 22–23h: 94 misses, 81 recoveries: systems not coming back); restart vs spawn rupturing 39 (2026-12-06 20h: 19 restarts, 4 spawns); stall vs
# slow-sync rupturing 39 (2026-12-07 04h: 18 stalls, no slow call: the freezes had another cause). "state" is a word Emerge keeps; RAID's
# reading returns doing.

# ── ADDENDUM 2026-12-09 — MOD-CRF-NARROW built (the autocomplete) (his; nothing above is changed) ──
# James, 2026-12-09: "i am trying to make coding it as simple as possible. thats what the encoder is for, compiler and the autocomplete. warp 2."
#   · "yes and warp 2 with autocomplete. look at raid and idearium" · (to building narrow.eg against its acceptance) "yes."
# Built: emerge/emerge/field/narrow.eg, at the path the module names. Pure, no model, no I/O, nothing above emerge/ (CIE-005).
#   node(id, space, constraints) · edge(id, from, to, check) · contract(pulls, whole) · dag(nodes, edges)
#   space(n) → the candidates its own boundaries admit, each refusal named
#   narrow(d, c, o) → per node one | few | gap; values; derived; gate; rounds. Bidirectional: the contract's pulls are pulled back onto the nodes
#     they name, then every edge is revised from both ends until nothing changes. o.pick(id, ranked) (a template or a small model) is called
#     only for a node left at a few.
#   admit(r, id, v) → GATE-CRF-NARROW-001: a value outside the narrowed space is refused.
#   The system gate (GATE-CRF-NARROW-002): contract.whole(values) checked only once every node is one.
#   weighting(u, i, f, s) = U × I × F × S (innovation toolkit) · leverage(tension, weight, f) = T × W × f, the same signature as
#     intelligence/equations.eg; f(Slope) is handed in, so his curve keeps its one copy there.
#   A check answers null | a reason | "?reason". Unknown is never a pass: a node left at one candidate with an unknown is a gap, not derived.
# Proof: eg test emerge/emerge/field/test/narrow.test.eg → 9 passed, 0 failed. Acceptance met: the fixture DAG (store → format → reader, the
#   end state "Emerge reads its own text" pulled back) derives with 0 calls to the chooser; a node left at three is ranked glass 6, ink 2, plain 1.
# Open, his: (a) the build logic's regimes (stable, resonant, turbulent, chaotic) are not yet read from the narrowing; (b) wiring it to the
#   canvas blocks (a socket's candidates = narrow's space for that node) and to RAID's kind_pick (one → no 3b call; few → the grammar from the
#   ranked candidates only); (c) Emerge's parser takes a multi-statement anonymous fn only at statement level, not inside a call or a map:
#   found while writing the test, said here, not changed.
# Native proof (0.60.829): emerge.exe (0.60.819, stage 3 86e82e40…) builds narrow.test.eg for Windows → 9 passed, 0 failed.

# ── ADDENDUM 2026-12-10 — the field graph: nodes are fields, edges are constraints, the relational field between them; WARP 2 given a cause ──
# James, 2026-12-10, verbatim: "that is how emerge works. should be atleast. the relationfield is for the relationships between contraint
# fields. contraint fields are structured fields defined by their edges. like nodes" · "nodes should be fields. edges defined by constraints.
# core would be defined by kind which could be anything. which replaces kernals engines and runtimes" · "we stop using gates. we use relational
# fields" · "modular by desine. would give warp 2 a cause." · "inpuit runs through warp 2 ... loggs to warp chain". The whole day, consolidated:
# docs/architecture-spec/architecture-spec.spec ADDENDUM 2026-12-10 (consolidated), parts 2, 3 and 5.
# What it asks of WARP 2 (the coder's reading, to confirm; not built; nothing named, §16.8):
#   - The graph: each node a field (synth.eg's field, a core or a component's .eg), defined by its edges; each edge defined by constraints
#     (field.eg's constraint: what must hold between the two fields it joins); the relational field the relationships between them, each read
#     against both sides' baselines (relationship.eg between, wave.eg), its cause typed (causal.eg), written as a link (warp.eg). What is today
#     inside one field (field.eg's relations) or inside one program (narrow.eg's edges) is the same shape one level down.
#   - No gate: a boundary is the field's own; what crosses between fields is related by the relational field, never stopped by a box.
#   - A cause for everything: a request's input is the root link; every step after it (Idearium, RAID, the method it runs, the save) a link
#     with its values; an expectation per step ("this must cause that within n") open until met, broken ones the gaps. The warp chain is the
#     one history of a request, kept in its compartment.
#   - The spec and the project as one graph read two ways (part 6, map and terrain bridged): a change to either is a link the other relates.
#   - Its requirement (his, 2026-12-10, of the field graph and its build): "completely adaptive. future proof." Reading, to confirm: nothing in
#     it fixed in code. Kinds, constraints, fields and edges are data in .eg files, added, changed or removed while it runs; every band and
#     threshold learned from its own baseline (wave.eg), none hardcoded (his 2026-12-08); every change a WARP 2 link, so any earlier state can
#     be replayed or reverted; a kind it has never seen is opened by its declaration, not by new code; the graph's own shape is a field too, so
#     the graph can change how it relates without the compiler changing.
# Its name, his (2026-12-10, asked what the field graph is called): "warp 2 to map the process of each event". The graph is WARP 2, not a
# new thing beside it: WARP 2 maps the process of each event, its fields the nodes, constraints the edges, each step a link. Item 3 of his
# order (WARP 2 and the constraint relational field: EM2, RF1, CF1).

# ── ADDENDUM 2026-12-10 — ownership: the event is his mentor's, the process is his (his words) ──
# James, 2026-12-10, asked whether to propose merging WARP 2 with SISO: "i own the process, he owns the even" (the event). So: SISO's Event
# (lib/siso, Event -> Gate -> Stream) is his mentor's; WARP 2, which maps the process of each event (its fields, the constraints between
# them, each step a cause-and-effect link), is James Brooks's. The coder's note: the line holds in code only while WARP 2 does not import
# SISO's Event; today it does not (emerge/emerge/field/warp.eg was written fresh on the field's primitives). The general idea of an event is
# no one's; what each owns is their own design and code. How the two meet, if they are ever joined, is for him and his mentor to agree.

# ── ADDENDUM 2026-12-20 — WARP 2 its own project; merged with Cobalt; room to guess; use cases (his) ──
# James Brooks, 2026-12-20, in order: "look at the cos canvas. each cause and the effect, events and relation to its end state/intent." ·
# "yes but this means it can guess. like it leaves room for uncertainty, ambiguity, can hook into warp 2." · "warp 2 should be its own project.
# can you update the spec to reflect the merge with cobalt, and add a use cases section." Earlier, 2026-12-20: "warp 2 folder is empty. thats the
# point. it should be its own project". The merge itself, 2026-12-19: "merge cobalt with warp 2?" · "use the warp 2 ledger also. like the
# history, has to match the cause and effect."
#
# 1. ITS OWN PROJECT. Projects/1-Active/warp-2 is WARP 2's home: its core (warp-2.eg, warp-2.database), its field (field/: causal, field,
#    narrow, process, relationship, synth, translate, warp, wave), its chain (lang/core/warp.eg) and its seal (lang/cie/seal). Emerge uses it;
#    it is not Emerge's. Measured 2026-12-20: its seal/ledger.eg is the same bytes as Emerge's lang/cie/seal/ledger.eg; its tests do not build
#    from its own folder ("cannot read lang/native/json.eg": it reaches Emerge's runtime by place). Open: it reaches Emerge by a path, not as a
#    project that names what it uses; the copies in Emerge (lang/core/warp.eg, lang/cie/seal/ledger.eg) and here are two places for one thing,
#    and which is the source is his to say (the coder's reading: here, and Emerge receives it, as Nexus receives Emerge's core, CM1).
#
# 2. MERGED WITH COBALT. Cobalt (Bridge OS's boot ledger, his) and WARP 2 are one ledger, not two (seal spec s4, built 2026-12-19):
#      from WARP 2: the chain; each entry bound to the one before, its cause and its content; no entry without its cause (an earlier entry,
#        or a root that says why it has none). So the history must match cause and effect.
#      from Cobalt: the exact files (files.eg: every file's hash, one hash for all); a seal on every entry under the owner's key (HMAC), so the
#        chain cannot be made again by someone without the key; the tip (count and seal) kept apart, so a ledger cut short is seen; a boot that
#        refuses to run when the files are not the ones sealed.
#      lang/cie/seal/ledger.eg: add, boot, tip, check, opens. Proof, run 2026-12-20: ledger.test 9 of 9 (an entry rewritten with every public
#        hash made again passes WARP 2 alone and fails the seal; cut, emptied, reordered, another key; nothing without its cause; on disk, one
#        byte changed never opens; real files one byte later do not open).
#    Before the merge WARP 2 was tamper-EVIDENT (a public chain anyone can recompute); after it, tamper-PROOF without the key.
#    Not done: nothing calls it yet (the compiler, the cores' ledgers, the day ledgers each keep their own chain); file hashes are also kept by
#    change.eg in each core's lineage (two places, the cores note section 10); the signature another machine can check without the key (Ed25519,
#    seal s8) is not built, so the seal proves to its owner, not yet to a peer.
#
# 3. ROOM TO GUESS (his: "it leaves room for uncertainty, ambiguity"). His toolkit already says how: "Probabilistic probability, built on top
#    of deterministic probability. I call it a constraint field." The coder's reading, his to correct:
#      the deterministic part is the field's shape: the constraints, what is known and proven, each with its cause;
#      a guess is a point inside the shape, not on it: allowed only where the shape leaves room (the possibility space), never across an edge;
#      a guess is a link like any other, marked as a guess: what it rests on (its cause), how sure (its confidence), what would settle it;
#      ambiguity is kept, not chosen away: two readings that both fit are two links from one cause, both held, until a measure or his word
#        settles one (the other kept as a branch, CH4);
#      a guess that is settled becomes known (its link says by what); one that is refused is given back by the ledger, with why;
#      who guesses: a model fills only the gaps (his law), and its guess enters WARP 2 as a guess; the field, not the model, decides if it fits.
#    Have: narrow.eg (the autocomplete: what the field still allows), wave.eg (bands learned, so "unusual" is measured), the whatif table and
#    core.eg _whatif (a try on a copy, weighed, promoted only if no worse). Gap: no link says "guess" or carries a confidence; nothing keeps two
#    readings of one cause side by side.
#
# 4. THE CANVAS READS IT (his: "each cause and the effect, events and relation to its end state/intent"). The coder's reading: what the canvas
#    draws is WARP 2: every event a node, every cause to effect a wire, and each chain followed up to the end state or intent it serves (the
#    core's spec slot). A guess drawn apart from what is known; ambiguity drawn as the branches it is. Measured 2026-12-20, COS's canvas today
#    (Nexus cos/ui/canvas, the Eravos canvas, JavaScript): windows, wires between hooks (WireSystem), what is on and why (DepGraph), undo of
#    what a hand did (History), a flat workshop. It draws no cause, no effect, no end state: those live in each core's causes, effects and
#    processes tables, and nothing draws them. RAID's canvas core (Nexus raid/canvas, kind runtime: view over automation over pipeline) is where
#    it goes (his 2026-12-12: "cos canvas, pipeline and workflow engine need to be in raid").
#
# 5. USE CASES. Each: what WARP 2 does there, and how far it is today.
#   UC1  Undo, redo, replay anything. Every change a link with its cause; going back is following the chain. EGX's REC, undo and relations are
#        to move onto it (EGX L34 CORRECTED, 2026-12-20). State: chain built; EGX still keeps its own.
#   UC2  The regression gate. A new version kept only if no worse than the one before; worse given back, with why (V4, the cores note 14;
#        regression.eg). State: built for tries; not yet for versions of a unit.
#   UC3  The sealed boot. A program that will not run if one byte of it changed (Cobalt in WARP 2, part 2). State: built and proven; not used.
#   UC4  Delta sync. Two machines trade the links the other lacks, not the files (NORTH-STAR: delta-replay replaces rsync's blind re-scan).
#        State: the chain is the delta; nothing sends it yet (FieldPacket every_layer).
#   UC5  Debugging by cause. A bug is a walk back the chain from the effect to its cause, not a search (the cores note 11). State: the causes
#        table exists; only inference writes it.
#   UC6  Map and terrain. Forward from the code, back from the spec; where they meet the work agrees, the gap between is tension (his bidirectional
#        causal chaining). State: terrain.eg reads phases back; the chain does not join them yet.
#   UC7  The relational field between cores. One entry for an interaction, both cores' chains pointing to it (the cores note 12). State: the
#        interactions table; not a sealed chain.
#   UC8  Become and come back. A file, a core or a text becomes another form and returns, its relations given back by the chain (FieldPacket
#        become and revert, built; the encoder's become, specced).
#   UC9  Guesses held honestly. A model's answer enters as a guess with its cause and confidence, kept or given back by the field (part 3).
#        State: not built.
#   UC10 em's every pick. Each token a link with its logit, p, seed and step: an answer that can be replayed and proven (inference/models/em).
#        State: built in em's own ledger.
#   UC11 The canvas of causes. Every core's events, causes, effects and processes drawn live, each followed to its end state (part 4).
#        State: the tables exist; nothing draws them.
#   UC12 The day ledgers. How the work was done, each entry its words, what was done and what broke (Nexus docs/ledger). State: written by hand
#        in .eg; not a WARP 2 chain.
#   UC13 Referential memory (his, 2026-12-20: "and the warp 2 ledger as memory also. referential"). Cortex's referential memory ("what refers to
#        what, by id: every entry's provenance ... so any id gives back its lineage") is this chain: each entry's id, cause, the one before, file
#        hashes and seal; followed back from any id, its lineage, proven untampered. The brain reads it as its memory of what came from what.
#        State: the chain built and proven (9 of 9); nothing writes Cortex's references into it yet.
#
# ── ADDENDUM 2026-12-22 — WARP 2 SDK: Versionium and the keystone merge into WARP 2 (his; NOT BUILT; nothing above is changed) ──
# His words, 2026-12-22: "versionium converts and merges with keystone and merges and renames to Warp 2 SDK?. which would also replace Qumu
#   and cos?" · "WARP 2 sdk". Before them, the same day: "seperate the layers for me." · "we hook keystone into it so it can utilize the system
#   it is virtualizings, ledgers." · "keystone and warp 2 and versioum and cos virtual disks?" (Nexus ledger 2026-12-22 e902, e908).
#
# WHY (measured 2026-12-22, the coder): history is kept four ways, the same idea (an entry, its cause, the hash of the one before) four times:
#   H1 Emerge's ledger file: Emerge/emerge/lang/cie/ledger.eg (260 lines) and ledger_eg.eg (177), in his box format. Used by Emerge's disk
#      (lang/native/disk.eg:14) and Versionium's door (Nexus/versionium/way-in.eg:14).
#   H2 WARP 2's chain: Emerge/emerge/lang/core/warp.eg (65 lines, its own hash, warp.eg:10-11). Used by the firmware's CRWF field
#      (lang/native/firmware/crwf.eg:6) and the seal ledger (lang/cie/seal/ledger.eg).
#   H3 the keystone's run ledger: Nexus/build/keystone/run.json, JSON, written by the JavaScript interpreter (emerge/emerge/lang/eg.js run
#      --ledger; Nexus ledger 2026-12-22 e34-e35: the state at entry 8 made again from it equals the live run).
#   H4 COS's virtual disks: qcow2 snapshots (Nexus/cos/disk/vdisk.js:3-20, 170 lines; disk.js 165), through QEMU's qemu-img and e2fsprogs'
#      mke2fs and debugfs (vdisk.js:15-17).
#
# WHAT THE WARP 2 SDK HOLDS (the coder's reading, his to change): one kit any program builds with, to keep anything as its history:
#   SDK1 the chain: one ledger, one entry, one hash (H1 and H2 joined; which code stays is O1).
#   SDK2 the link and the expectation: Emerge/emerge/field/warp.eg as it stands (a cause and its effect; an expectation broken names both ends).
#   SDK3 versions: Versionium's commit and history (its door's two hooks, way-in.eg) and what its JavaScript does (Nexus/versionium: 3,214
#        lines with server and routes; lib 2,470: snapshot 514, files 378, engine 268, text-diff 192, nexus-releases 179, merge3, releases,
#        changelogs, causality, store), converted through the compiler, one file a step.
#   SDK4 the keystone: the state at any entry made again from the chain alone, and revert (Nexus/build/keystone/keystone.eg; today on eg.js).
#   SDK5 the disk: Emerge's disk as a field (lang/native/disk.eg; emerge --disk <disk> --keep / --give; EmergeOS/emerge/spec/os/kernel/
#        kernel.spec.eg:449-456): each unit's bytes kept once, any program and any version given back from the disk alone.
#
# WOULD IT REPLACE QEMU AND COS? (his question; the coder's answer from the measure):
#   QEMU: not alone. QEMU runs instructions; that is Emerge's machine (Emerge/emerge/lang/native/whole-machines, virtual-cpus, virtual-devices;
#     on the rose 0 of 786,432 pixels differ from QEMU's last screen, Nexus ledger 2026-12-22 e46). The machine runs; the SDK keeps its disk,
#     versions, snapshots and revert. Together, for what H0 does today: yes. Not yet: the machine has no disk device (virtual-devices holds
#     a20, serial, pci, dispi, attribute and the bus).
#   COS: its disks, versions and QEMU boot, yes: cos/disk/vdisk.js, disk.js, cos/app/versionium.js (409 lines) by the SDK;
#     cos/compartment/qemu-runtime.js (688), cos/cli/commands/vm.js (397), cos/compartment/guest-agent.js (116) by the machine. Not the rest:
#     COS's JavaScript is 499 files, 80,191 lines (not counting data, _archive, node_modules): compartments, manager, security, remote
#     desktop, census and more. O3.
#
# STAGES (each the smallest piece, proven before the next):
#   S1 one chain: H1 and H2 read side by side and their hashes compared; one kept, the other's users moved onto it; their tests pass.
#   S2 the keystone native: the state at entry N made from SDK1's chain by a program emerge.exe builds, not eg.js; keystone.eg's measure
#      (final acc 50, entry 4 acc 8) the same there.
#   S3 the machine writes its chain: each port write, mode switch and the hand an entry with its cause; S2 gives the machine's state at any
#      entry, and revert.
#   S4 versions: Versionium's commit and history on SDK1 (its door already is, way-in.eg:14); its JavaScript converted one file a step.
#   S5 the disk: SDK5 as the machine's disk device; COS's vdisk jobs (make, snapshot, revert, verify, extract) each done by SDK pieces and
#      proven, then vdisk.js retired.
#   S6 the name: the warp-2 core (Projects/1-Active/warp-2, warp-2.eg, uuid 9b5c48ce-d461-48e0-8e83-4f5e2670dab6) holds the SDK; Versionium's
#      core (Nexus/versionium/versionium.eg) and the keystone folded into it.
#
# OPEN (his): O1 which chain stays: H1 has more users and is in his box format; H2 carries the name and the cause. Their hashes are not
#   compared yet (H2's rule read, warp.eg:10-11; H1's not). · O2 whether the word "Versionium" goes. · O3 all of COS, or its disks, versions
#   and QEMU boot only. · O4 where the SDK's code lives: Emerge, where WARP 2's files are today, or the warp-2 project.
# STATE: NOT BUILT.
#
# ── ADDENDUM 2026-12-22 (b) — his next words on the SDK (comments only; nothing above is changed). Nexus ledger 2026-12-22 e912. ──
# His words: "use the compiler to convert all the js." · "warp 2 would be the virtualation engien." · "kernal is mapped out find it for the os"
#   CONVERT: the newer word over S4's "one file a step": all of SDK3's JavaScript at once, through the compiler (Emerge emerge/lang/cie/convert_js.eg
#     over from_js.eg), each .js.eg written beside its .js: Nexus versionium (25 files) and what it requires from outside it (raid/intelligence/
#     rfr2 kernel, compress, context; lib/cfr/graph.js, lib/release-version.js, lib/node-export.js). Not converted: Jaa (cortex/memory/jaa-db,
#     lib/jaa-store.js), his mentor's: the SDK's chain (SDK1) takes its place. Found: versionium/lib/engine.js:20-22 asks ../../intelligence/rfr2,
#     not there (Nexus/intelligence holds only data/; RFR2 is at raid/intelligence/rfr2).
#   THE VIRTUALIZATION ENGINE: his word, over "QEMU: not alone" above. The coder's reading, his to correct: WARP 2 is the engine of the world the
#     warp field runtime virtualizes (Projects/1-Active/warp field runtime/warp-field-runtime.eg:11: programs kept, run and carried as fields);
#     Emerge's machine (whole-machines, virtual-cpus) is its CPU piece, run inside it, every step a link (S3).
#   THE KERNEL: his own maps, found (Projects/4-Specs-Ideas/Specs): RHEON-KERNEL-SPEC-v2.1.0.md, snr-kernel.emerge, snr-field-kernel.spec.md;
#     named in EmergeOS/emerge/spec/os/kernel/kernel.spec.eg, ADDENDUM 2026-12-22.
#
# ── ADDENDUM 2026-12-22 (later) — WARP 2 SDK: no JSON (his law; NOT BUILT; nothing above is changed) ──
# His words, 2026-12-22, on hearing the keystone's ledger is run.json: "No json". (His before, 2026-12-09, Emerge/emerge/lang/cie/ledger_eg.eg:3:
#   "no json files." · "uses .eg file a ledger.") So nothing in the SDK is kept, read or written as JSON: every chain, version, disk and its
#   metadata is .eg, in his box format.
# THE JSON IN ITS PIECES TODAY (measured 2026-12-22, the coder), and where each goes:
#   SDK4 the keystone: run.json, written by the JavaScript interpreter's "run --ledger out.json" and read by its "debug <ledger.json>"
#     (Nexus/emerge/emerge/lang/eg.js:15, 37). Goes at S2: the keystone's chain written as .eg by Emerge/emerge/lang/cie/ledger_eg.eg (each
#     entry a field in his format, ledger_eg.eg:1-6). Its hashes stay the same: run.json's first entry hashed by ledger.eg's hash_entry gives
#     the hash run.json holds, 8570b6b3... (one entry of 8 checked; Nexus ledger 2026-12-22 e911-e913).
#   SDK3 Versionium: 22 .json files in Nexus/versionium/data (the old server's: data 10, node-index 7, ledger 2, ledger/cfr 2, invariant 1).
#     Its Emerge door has none (way-in.eg). Goes at S4: each carried into .eg, or left with the server when it is retired.
#   S5 COS's disks: /.cos/disk.json, the disk's metadata (Nexus/cos/disk/vdisk.js:10, 66, 122), and qemu-img's JSON (vdisk.js:108). Go at S5:
#     the disk's metadata is Emerge's disk as a field, already .eg (lang/native/disk.eg; no JSON in it).
#   None in Emerge's disk.eg, ledger_warp.eg or field/warp.eg.
# O1 (which chain stays), answered by the measure, his yes not given: Emerge's ledger file (lang/cie/ledger.eg, written as .eg by ledger_eg.eg).
#   The keystone already writes its hash; ledger_warp.eg already reads it as WARP 2 links (ledger_warp.eg:5); 22 files under lang, kinds and
#   field use it, against 2 (seal/ledger.eg, firmware/crwf.eg) for lang/core/warp.eg. core/warp.eg's since and apply (sync) would move onto it.
