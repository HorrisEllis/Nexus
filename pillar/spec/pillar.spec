spec:

  # ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════
  # pillar/spec/pillar.spec — Pillar: one kernel of primitives, merged from Emerge's core, the ERAVOS kernel and Nexus's
  # shared primitives, each concept once, each with its contract and its conformance tests. Format: emerge's module spec
  # (kg-builder, specDepth 1.0, no BLACK). Phases: pillar/spec/2026-11-06-pillar-phasemap.spec.
  # ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════

  meta:
    name:        pillar
    version:     0.2.0
    author:      james-brooks
    created_at:  2026-11-06T00:00:00Z
    status:      specced
    uuid:        nexus-pillar-spec-v1-0000-2026-1106-jamesbrooks-001
    origin: >-
      James, 2026-11-05: "Yes. This could be huge." (the primitives letting a small local model do what needs a big one) · asked which
      primitives: "One kernel, merged" · "After EAS4" (EAS_D8). His words a month before, scripts/bench-file-prompt.js, 2026-10-05: "combining
      primitives or invariants to build higher leverage code for less tokens." The name, 2026-11-06, after Bearing, Structural, Critical and
      Distribute were weighed: "Yes." to Pillar, from his own words of 2026-08-17: "Bottom up, architectural first. Pillars of the
      Foundation... core foundation of each system first." Its shape (a standalone system; Seed a versioned deterministic replay input; the
      duplicates retired after a verified migration; three identities kept apart; contracts first, then conformance, then consolidation) is
      an outside analysis he brought and took: "I guess" (PIL_D1, tentative, recorded as said). Its language, 2026-11-06: "Pillar isn’t meant
      to be JavaScript. Emerge is complete invented using cie-eg" (PIL_D3): Pillar is written in Emerge (.eg), run by eg and, when native,
      by emerge.exe; the coder had assumed JavaScript without asking (a guess, corrected).
    purpose: >-
      Today the same concepts exist several times: a constraint in all three sets, a hash-chained log three times (Emerge's History, WARP's
      Ledger, ERAVOS's causal ledger), Event and Gate twice inside Nexus's lib (siso/ and warp/core/). Copies drift, and most of the merge
      trouble of 2026-11-06 came from copies drifting. Pillar defines each concept once, as a contract (what goes in, what comes out, how it
      fails), and proves every implementation against it with conformance cases, so Emerge, ERAVOS and Nexus stand on one floor. It is the
      structure a small model composes from: the model picks primitives and fills their settings; Pillar's cases catch its mistakes.
    target_runtime: [emerge]
    language_stack: [emerge]
    paradigm: [written-in-emerge, contracts-first, conformance-before-consolidation, one-concept-once, three-identities, deterministic-replay, move-then-archive]
    axioms: ["§10.3 one truth, no competing layers", "§5.9–§5.16 sovereignty", "§0.3 nothing lost", "§1.2 nothing fails silently", "§8.6 reuse before build", "§3.1 bottom-up", "CIE-EG section 0: emerge.exe replaces node.exe; the Node runtime is scaffolding"]
    deps: []

    census: >-
      Read 2026-11-05/06. Emerge's core (emerge/emerge/core): leaves Constraint, Transition, Observation, Gap, Lens, Seed (+ Identity, Clock);
      compounds Budget (a counter + a Constraint), History (Identity + Clock), Level (Identity), Admit (Constraint, EAS4a); Field composes them.
      The ERAVOS kernel (ERAVOS.kernel.spec 1.0.0, outside this repo): Organism, Space, Hook, Wire, Projection, Constraint, Mutation, Event,
      Asset, Permission, + Port (amendment 3.1); its object model (proposed): one store, stable ids, typed associations. Nexus
      (lib/system-boundary.js PRIMITIVES): the bus, nexus-connect, the hooks registry, SISO (Event, Gate, Stream), WARP (Link, Expectation,
      Axiom, Ledger, Engine). Missing from Emerge, present elsewhere: Relation, Identity through change (ERAVOS), Expectation (WARP).

    constraints:
      - id: PIL-001
        description: "Each concept exists once in Pillar: one contract per primitive; a second contract for the same meaning is refused."
        type: hard
        enforced_by: [GATE-PIL-ONCE]
      - id: PIL-002
        description: "No implementation is consolidated, moved or retired before its conformance cases pass against the contract (contracts, then conformance, then consolidation)."
        type: hard
        enforced_by: [GATE-PIL-CONFORMS]
      - id: PIL-003
        description: "Semantic identity (what it means), implementation identity (which code, by hash) and version identity (which revision of its behaviour) are three fields, never one."
        type: hard
        enforced_by: [GATE-PIL-IDENTITY]
      - id: PIL-005
        description: "Pillar is Emerge source (.eg): its contracts, cases, checks and CLI. Nothing in it is JavaScript; an implementation in another language is checked against its cases from outside (his PIL_D3)."
        type: hard
        enforced_by: [GATE-PIL-EG]
      - id: PIL-004
        description: "Pillar depends on nothing above it: written in Emerge, it uses only the Emerge language (eg, emerge.exe) under it; it uses no Emerge core, ERAVOS or Nexus code; they consume Pillar, never the reverse."
        type: hard
        enforced_by: [GATE-PIL-FLOOR]

  schemas:

    - id: PrimitiveContract
      name: PrimitiveContract
      description: "One primitive, defined once: its meaning, what it takes, what it gives, how it fails."
      complete: true
      fields:
        id:        { type: string, rule: "pillar:<name>, unique across Pillar" }
        meaning:   { type: string, rule: "one sentence, the semantic identity" }
        takes:     { type: object, rule: "named inputs with their types" }
        gives:     { type: object, rule: "named outputs with their types" }
        fails:     { type: array,  rule: "each failure named; a failure is a value or a gap, never a silent pass" }
        from:      { type: array,  rule: "the sets it was merged from: emerge | eravos | nexus, with the name it had there" }
        version:   { type: string, rule: "semver of its behaviour" }
      behavioral_contracts: ["a contract changes only by a new version; the old version stays (§0.3)"]
      error_paths: ["a field missing → the contract is refused with the field named"]

    - id: ConformanceCase
      name: ConformanceCase
      description: "A known answer one implementation must give for one contract."
      complete: true
      fields:
        contract:   { type: string, rule: "a PrimitiveContract id" }
        input:      { type: object, rule: "what is given" }
        expect:     { type: object, rule: "what must come back, or the failure that must be named" }
        kind:       { type: string, rule: "ordinary | boundary | adversarial | regression" }
        provenance: { type: object, rule: "source, version, derivation, signed_off_by (not the author of the implementation)" }
      behavioral_contracts: ["every contract has at least one boundary and one adversarial case before an implementation is called conforming"]
      error_paths: ["a case without provenance → refused; independent authorship is recorded, not taken as proof of correctness"]

    - id: PrimitiveIdentity
      name: PrimitiveIdentity
      description: "The three identities of a primitive in use, kept apart."
      complete: true
      fields:
        semantic:       { type: string, rule: "the PrimitiveContract id (what it means)" }
        implementation: { type: string, rule: "the content hash of the code that implements it" }
        version:        { type: string, rule: "the contract version whose behaviour it gives" }
      behavioral_contracts: ["a code hash may change with the version fixed (a reimplementation); a version may change with the meaning fixed; neither hides the other"]
      error_paths: ["any one of the three missing → the identity is incomplete, said"]

    - id: SeedSpec
      name: SeedSpec
      description: "A seed: an explicit input to a versioned deterministic pseudorandom process, for replay."
      complete: true
      fields:
        value:     { type: integer, rule: "the seed itself" }
        algorithm: { type: string,  rule: "the generator's name and version" }
        scope:     { type: string,  rule: "the run, field or component it seeds" }
        replay:    { type: string,  rule: "what must match for the same sequence: algorithm version and inputs" }
      behavioral_contracts: ["same value + same algorithm version + same inputs → the same sequence", "never entropy, never an identity, never a secret"]
      error_paths: ["a non-integer value, or no algorithm → refused: a run without a recorded seed cannot be replayed"]

  interfaces:

    - id: IF-EG
      name: emerge-language
      path: emerge/emerge/lang/eg.js
      description: "The Emerge language Pillar is written in: eg check|run|test|build, use \"./file.eg\" as name, kinds, components, and (CIE-EG D7, D8, 2026-11-06) the contract block and schema; emerge.exe when native."
      exports: ["eg check <file.eg>", "eg run <file.eg> [args]", "eg test <file.eg>", "use \"./file.eg\" as name"]
      behavioral_contracts: ["deterministic: the same program and inputs give the same output and ledger"]
      error_paths: ["an error names its line and column; a test block that fails names the test"]

    - id: IF-EMERGE-CORE
      name: emerge-core
      path: emerge/emerge/core/index.js
      description: "Emerge's core primitives as code (Field, Constraint, Transition, Observation, Lens, Gap, History, Level, Budget, Seed, admitFrom)."
      exports: ["createField", "defineConstraint", "evaluate", "createTransition", "createObservation", "createLens", "createGap", "createHistory", "createLevels", "createBudget", "createSeed", "admitFrom"]
      behavioral_contracts: ["pure; depends on nothing above Emerge"]
      error_paths: ["a bad argument throws a TypeError naming the field"]

    - id: IF-WARP-CORE
      name: warp-core
      path: lib/warp/core/index.js
      description: "WARP 2: Link, Expectation, Ledger, Engine; and WARP 1's Event, Gate, Axiom, Stream."
      exports: ["createLink", "createExpectation", "Ledger", "Engine", "Event", "Gate", "Axiom", "Stream"]
      behavioral_contracts: ["warp/core imports nothing outside warp/"]
      error_paths: ["a link with no cause and no root mark is refused"]

    - id: IF-SISO
      name: siso
      path: lib/siso/index.js
      description: "SISO: Event, Gate, Stream (the shape WARP 1 forked from)."
      exports: ["Event", "Gate", "Stream", "StreamLog"]
      behavioral_contracts: ["a gate is a pure transform of one event type"]
      error_paths: ["two gates on one signature are refused"]

    - id: IF-ERAVOS-KERNEL
      name: eravos-kernel
      path: ERAVOS:specs/ERAVOS.kernel.spec
      description: "The ERAVOS kernel's primitive types (Organism, Space, Hook, Wire, Projection, Constraint, Mutation, Event, Asset, Permission, Port), outside this repo."
      exports: ["the primitive types as a spec (no code in Nexus)"]
      behavioral_contracts: ["read as a source of concepts, not a dependency: Pillar requires none of its code"]
      error_paths: ["the spec not at hand → its concepts are merged from the 2026-11-05 reading, said"]

  modules:

    - id: MOD-PIL-SYSTEM
      name: pillar-system
      uuid: nexus-pillar-system-v1-0000-2026-1106-001
      path: pillar/pillar.eg
      phase: PIL1_pillar_stands
      description: >-
        Pillar laid out as its own system, written in Emerge: its folder, its version, its own component registry (§5.16), its CLI
        (eg run pillar/cli.eg contracts | check <contract> <impl> | conform), declared in lib/nexus-self/systems.js. Whether it also runs as a
        process with a door is his to settle (PIL_D2): until he does, it is an Emerge module others use (use "pillar/pillar.eg" as pillar) with a
        CLI, the floor others stand on.
      deps: [{ name: pillar-contracts }, { name: emerge-language }]
      schema_refs: [PrimitiveContract]
      exports: ["use \"pillar/pillar.eg\" as pillar → contracts(), contract(id), check(id, impl), identity_of(id, file)", "eg run pillar/cli.eg contracts|check|conform"]
      gate_pipeline: ["GATE-PIL-FLOOR: pillar/ uses nothing outside pillar/ but the Emerge language", "GATE-PIL-EG: every source file is .eg and eg check passes", "GATE-PIL1-002: its registry lists each export"]
      behavioral_contracts: ["one system going down breaks no other: Emerge and Nexus keep their own code until conformance passes (PIL-002)"]
      error_paths: ["a use out of pillar/ → refused and named; a .js file in pillar/ → GATE-PIL-EG refuses the phase"]
      acceptance: ["eg run pillar/cli.eg contracts lists every contract; eg check passes on every pillar/*.eg; no use out of pillar/"]

    - id: MOD-PIL-CONTRACTS
      name: pillar-contracts
      uuid: nexus-pillar-contracts-v1-0000-2026-1106-001
      path: pillar/contracts/contracts.eg
      phase: PIL2_contracts
      description: >-
        One PrimitiveContract per primitive, written with Emerge's contract block and schema (CIE-EG D7, D8; pillar/contracts/<name>.eg), merged
        from the three sets: Constraint, Transition,
        Observation, Gap, Lens, Seed, History, Level, Budget, Field (Emerge); Relation, Identity (ERAVOS); Expectation, Link, Event, Gate
        (Nexus), each concept once, each naming where it came from and under which name.
      deps: [{ name: emerge-language }]
      schema_refs: [PrimitiveContract, SeedSpec]
      exports: ["contracts() → [PrimitiveContract]", "contract(id) → PrimitiveContract | null", "validate(c) → { ok, errors }"]
      gate_pipeline: ["GATE-PIL-ONCE: no two contracts with one meaning", "GATE-PIL2-002: every field of PrimitiveContract present"]
      behavioral_contracts: ["a contract changes only by a new version, the old one kept"]
      error_paths: ["a missing field → refused, named", "two contracts for one meaning → refused, both named"]
      acceptance: ["every primitive of the census has one contract; validate passes on all; a duplicate meaning is refused in a test"]

    - id: MOD-PIL-CONFORMANCE
      name: pillar-conformance
      uuid: nexus-pillar-conformance-v1-0000-2026-1106-001
      path: pillar/conformance/conform.eg
      phase: PIL3_conformance
      description: >-
        Conformance cases per contract as Emerge data (pillar/conformance/<name>.eg: ordinary, boundary, adversarial, regression, each with
        provenance), and a checker in .eg. An implementation in Emerge is run directly; one in another language (Emerge's JS core, WARP,
        SISO) is checked from outside: the cases are exported as data and that implementation's own harness runs them and returns the
        answers, which Pillar judges. Pillar never runs or loads foreign code.
      deps: [{ name: pillar-contracts }, { name: emerge-core }, { name: warp-core }, { name: siso }]
      schema_refs: [ConformanceCase, PrimitiveContract]
      exports: ["conform(contract_id, answers) → { contract, cases: [{ id, kind, ok, got, why }], conforming }", "cases_of(contract_id) → [ConformanceCase] (the data a foreign harness runs)", "eg run pillar/cli.eg conform [contract]"]
      gate_pipeline: ["GATE-PIL-CONFORMS: an implementation is conforming only when every case passes", "GATE-PIL3-002: each case carries provenance"]
      behavioral_contracts: ["an implementation is never edited to pass: a failing case is a finding, recorded", "a case is independent of the implementation it tests"]
      error_paths: ["an adapter that throws → that case fails with the error, the run goes on", "a case with no provenance → refused"]
      acceptance: ["Emerge's evaluate conforms to pillar:constraint; WARP's Ledger and Emerge's History both run against pillar:history and the differences are named"]

    - id: MOD-PIL-IDENTITY
      name: pillar-identity
      uuid: nexus-pillar-identity-v1-0000-2026-1106-001
      path: pillar/identity.eg
      phase: PIL4_three_identities
      description: "PrimitiveIdentity for a primitive in use: its contract id, the content hash of its code (CIE-EG D9: code by hash), its contract version."
      deps: [{ name: pillar-contracts }]
      schema_refs: [PrimitiveIdentity]
      exports: ["identity_of(contract_id, file) → PrimitiveIdentity", "compare(a, b) → { meaning, code, version } (each same | changed)"]
      gate_pipeline: ["GATE-PIL-IDENTITY: all three fields present and kept apart"]
      behavioral_contracts: ["a reimplementation changes the code hash only; a behaviour change bumps the version; a meaning change is a new contract"]
      error_paths: ["a file that cannot be read → the identity says so, never a made-up hash"]
      acceptance: ["two copies of one primitive with the same meaning and different code are told apart by compare"]

    - id: MOD-PIL-MIGRATION
      name: pillar-migration
      uuid: nexus-pillar-migration-v1-0000-2026-1106-001
      path: pillar/migration.eg
      phase: PIL5_the_duplicates_census
      description: >-
        The verified path to retiring duplicates: for lib/siso/ and lib/warp/core/ (Event, Gate, Stream twice), every consumer found, the
        two behaviours run against Pillar's cases and compared, the canonical one named. Removal itself is a later phase and only after this
        census and compatibility tests (no blind deletion, §0.3).
      deps: [{ name: pillar-conformance }, { name: siso }, { name: warp-core }]
      schema_refs: [ConformanceCase]
      exports: ["census(answers) → { duplicates: [{ concept, copies: [{ path, consumers, conforming }] }], canonical }", "eg run pillar/cli.eg duplicates"]
      gate_pipeline: ["GATE-PIL5-001: every consumer of each copy named", "GATE-PIL-CONFORMS: each copy run against the cases"]
      behavioral_contracts: ["nothing is deleted by this module; it reports"]
      error_paths: ["a copy with behaviour no case covers → a gap, named, before any retirement"]
      acceptance: ["the census lists siso/ and warp/core's Event, Gate and Stream with their consumers and their case results"]

    - id: MOD-PIL-BENCH
      name: pillar-small-model-bench
      uuid: nexus-pillar-bench-v1-0000-2026-1106-001
      path: pillar/bench/bench.eg
      phase: PIL6_the_small_model_bench
      description: >-
        His idea (EAS_D8): a small local model (3B–7B) given the same tasks with and without Pillar's contracts; measured: tests passed, tokens,
        attempts; the unfavourable case reported beside the favourable (§17.11). A world-simulation domain is a candidate (EAS_D8 addendum).
      deps: [{ name: pillar-contracts }, { name: pillar-conformance }]
      schema_refs: [PrimitiveContract, ConformanceCase]
      exports: ["bench(model, tasks, with_contracts) → { passed, tokens, attempts, per_task }", "eg run pillar/cli.eg bench"]
      gate_pipeline: ["GATE-PIL6-001: both arms on the same tasks and the same model", "GATE-PIL6-002: the losing cases reported"]
      behavioral_contracts: ["no claim without the numbers; a run that cannot reach a model says so"]
      error_paths: ["no model reachable → the bench refuses and names the model it looked for"]
      acceptance: ["one run on his machine: both arms, the numbers, the losing cases"]

  events:
    - { name: pillar.contract.refused,   payload: "{ id, errors }" }
    - { name: pillar.conformance.ran,    payload: "{ contract, implementation, conforming, failed }" }

  enforcement:
    gates: [GATE-PIL-ONCE, GATE-PIL-CONFORMS, GATE-PIL-IDENTITY, GATE-PIL-FLOOR, GATE-PIL-EG]

  tests:
    - "tests/modules/test-substrate-spec.test.js — this spec compiles at specDepth 1.0, no BLACK node, invariants valid"
    - "pillar/test/*.eg — each module's acceptance as Emerge test blocks (eg test), written with its phase; tests/modules/test-pillar.test.js runs eg test over them for the Nexus suite"

# ADDENDUM 2026-11-06 (0.60.422) — Pillar is a component in Emerge's component registry, reached by its hooks
# James, 2026-11-06, after the coder found an Emerge module cannot be listed and kept a hand-written pillar/registry.eg: "why not just use compartments for modules? That's fucking stupid. It's already a primitive." · "Yeah, the component can be." · "it's supposed to be the component registry. Look at CIE-EG."
# Context: the coder offered (A) Pillar written as an Emerge component, no language change, or (B) every module made a compartment (a language
# change); the coder recommended A. His answer chose the component, and named CIE-EG's component registry as the registry.
# What changed: pillar/pillar.eg is one `component Pillar` (id pillar.kernel, namespace pillar). Its record is in Emerge's component registry
# (components(), CIE-EG §5.1), and it is reached only through its in hooks, contracts / contract / check / identity_of, which answer on its one
# out hook, answer (§5.2). pillar/registry.eg, a second list of the same things, is removed: a duplicate, said here (§0.3).
# MOD-PIL-SYSTEM's exports read as hooks now: send Pillar.contracts {} | contract {id} | check {id, impl} | identity_of {id, file} → out answer.
# test-pillar PI-02 checks the record and that every in hook has a command and every command sends to a hook; a planted hook with no command fails it.
# Open, his (B): whether every Emerge module should become a compartment, so any file can be listed. Not done.

# ── ADDENDUM 2026-12-13 (mapped, not built) — Pillar holds the frameworks and libraries, all built from Emerge; Emerge kept free of noise (his) ──
# James Brooks, 2026-12-13: "should everything be building to pillar. that way we keep emerge free from noise?" · "i mean the full audio engine.
# for the canvas not per tool. yes like pillar would hold like frameworks/libraries like js does. like all things build from emerge."
# Written before it is built. Pillar is where shared frameworks and libraries live, as packages do for JavaScript; each is written in Emerge
# and built by Emerge's compiler; a system's core declares the Pillar pieces it stands on, by hash (as Emergence's core pins EGX, 2026-12-13);
# Emerge itself holds only the language and its core (the constraint field, CRF-CIE-EG, the compiler). PIL7's recast (a bundle a core declares,
# never a table in the compiler) is the same rule.
#   P1 the audio engine ......... the full engine for the canvas (one engine every tool plays through, his: "not per tool"), its kernels moved
#                                  from Emerge/audio (5 built, bit-exact to v1: filter-svf, delay-line, lfo, osc-va, env-adsr; 44 to go) into
#                                  Pillar, with the engine around them and the sound door; Emerge/audio kept as superseded, said.
#   P2 EGX ...................... whether EmergentGraphics is a Pillar framework or stays its own repository, declared by cores: his call, open.
#   P3 the rule ................. a piece several systems use is a Pillar piece; a piece one system uses stays in that system.
# Open, his: P2; and whether 12-11's "that would be emerge right?" (the kernels in Emerge) is superseded by this (the coder's reading: yes).

# ── ADDENDUM 2026-12-13 (mapped, not built) — Pillar's own API: its core (his) ──
# James Brooks, 2026-12-13: (an API for Emerge and EmergentGraphics) "also one for pillar right?"
#   PA1 Pillar's core ............. Pillar gets a core of its own (CRF-CIE-EG, as Emerge's and Emergence's): every framework and library it holds
#                                    named, with the shapes of what it offers, and the Emerge release it stands on, pinned by hash
#                                    (emerge.spec API1). A system uses a Pillar piece only through that core.
#   PA2 the ripple ................ a new Emerge release reaches Pillar after Emerge's core and before the systems that use it (API3); a changed
#                                    offered shape is a named gap first (API2).
# Open, his: as before, P2 (EGX a Pillar framework or its own repository).

# ── ADDENDUM 2026-12-13 (mapped, not built) — the media codecs are a Pillar piece, reached by the ripple (his) ──
# James Brooks, 2026-12-13 (on Emergence's benchmark of its own sound format): "ours uses ripple" · "emg33 is what it might be called. should
# be in pillar." Written before anything moves.
#   P4 media .................... EMG33 (our own lossless audio format, its name his to give: EMG33 "is what it might be called") and the FLAC
#                                  codec (Emerge's, kept for comparison only, never a format the systems use, his: "flac for comparison only")
#                                  move from Emerge/media into Pillar: several systems use them (Emergence's open zip reads .e33; Emergence's
#                                  benchmark writes it), so by P3 they are Pillar's. They reach a system by the ripple (PA2): Emerge's release,
#                                  then Pillar, then the system's core pins the Pillar piece by hash.
#   now, said ................... Pillar has no core yet (PA1, not built), so Emergence's core still pins media/emg33.eg from Emerge 3d8dc73
#                                  (0.60.909) directly, and its benchmark reaches media/flac.eg beside it. Each becomes a Pillar pin when PA1 and
#                                  P4 are built.
# Open, his: EMG33's name; whether P4 waits for PA1 or moves first.

# ── ADDENDUM 2026-12-13 (night, mapped, not built) — Pillar needs an SDK, as Emerge does (his) ──
# James Brooks, 2026-12-13: "emerge needs a sdk. same with pillar. finish the compiler". The SDK is PA1 (Pillar's core) made a stable,
# documented, versioned surface: every framework and library Pillar holds, the shapes it offers, pinned by the Emerge release it stands on
# (PA2 the ripple). A system reaches a Pillar piece only through the SDK, never its internals — as a system reaches Emerge only through
# Emerge's SDK (emerge.spec ADDENDUM "finish the compiler" FC6). Order: Emerge's SDK (FC6) is the shape; Pillar's follows it, over PA1.

# ── ADDENDUM 2026-12-16 (mapped) — Ripple's roadmap is Pillar's (his: "in pillar.") ──
#   P4 media, now ................ Ripple (the name EMG33 took) is P4's: its version 3 (the zoom, ZM1-ZM4) and its roadmap (RD1-RD10: self-tuning,
#                                  pattern memory, delay/build-up/waveform/frequency, the method per block, dropping what is understood, layers,
#                                  streaming, pictures and pixel reuse, agnostic; the gain found and divided out) are specified in Emerge
#                                  media/ripple.spec because the code is still there (Pillar has no core: PA1). When P4 moves it, the spec moves with
#                                  it whole, its history kept; until then Emerge's ripple.spec is the one place, and this line points to it.

# ── ADDENDUM 2026-12-16 (his decision, mapped, not built) ──
# James Brooks, 2026-12-16: "all projects should be groupped in pillar." Recorded as said. Open before any move: whether it means the folders
# themselves (Emerge, EmergentGraphics, Emergence, Nexus's systems under one Pillar root) or Pillar as the one place every project is declared and
# reached (a registry and SDK over them, the folders where they are). Nothing moves until he says which; Emerge → EGX → Emergence stays the order.

# ── ADDENDUM 2026-12-19 (requirements) ──
# James Brooks, 2026-12-19: "make one for each and add it to the systems root or readme. update the manifests. specs."
# What a computer needs (minimum, recommended, and what was measured) is in requirements.spec.eg, in the root of Pillar; pillar.core.eg names it.
