# pillar/spec/2026-11-06-pillar-phasemap.spec — Pillar: one kernel of primitives (his EAS_D8, "One kernel, merged"), its own system.
# Spec: pillar/spec/pillar.spec. The direction and the name are James's (quoted); the shape is an outside analysis he took ("I guess",
# tentative); the cut into phases and the order are the coder's. Mapped before any code (§3.3); every phase has its DAG.

origin: >-
  James, 2026-11-05: "Yes. This could be huge." · "One kernel, merged" · "After EAS4" (docs/2026-10-31-emerge-as-a-system-phasemap.spec
  EAS_D8). 2026-11-06, the name: "Yes." to Pillar, his own word of 2026-08-17: "Bottom up, architectural first. Pillars of the Foundation...
  core foundation of each system first." The focus (CLAUDE.md, 2026-11-06): "Emerge first then fiverr maybe? I’m struggling. Emerge is the
  highest leverage."

status: "MAPPED 2026-11-06. Nothing built by this map yet."

decisions:
  PIL_D0_the_name_is_pillar:
    status: "DECIDED 2026-11-06 (his)"
    james: '"Yes." (asked: "Is it Pillar?", after Bearing, Structural, Critical and Distribute were weighed against the code)'
    context: >-
      Asked to name the merged kernel once it was to be its own system. His first answer, "James de Vinci", was asked back (a system's name
      lands in its folder, spec and every changelog). The coder checked each name he then offered against the tree: Critical (COS's
      critical flag, 233 files), Structural (Emerge's structural gap type), Distribute (a verb, the opposite of gathering), Bearing (no
      clash; the coder's recommendation). Pillar had no clash in code and comes from his 2026-08-17 words.
    chosen: "Pillar; its folder pillar/, its spec pillar/spec/pillar.spec"
  PIL_D1_the_shape_he_brought:
    status: "DECIDED 2026-11-06 (his, tentative: recorded as said)"
    james: '"I guess" (asked whether he adopts the outside analysis''s picks)'
    context: >-
      An outside analysis (ChatGPT) he pasted, picking "by leverage" under one principle ("minimize irreversible commitments, preserve
      determinism, and avoid creating unnecessary architectural dependencies"), recorded first as recommendations (PR #256).
    chosen: >-
      Pillar is a standalone system (one canonical source, a stable interface, no circular dependencies, its own conformance tests); Seed is a
      versioned deterministic replay input; siso/ and warp/core's duplicates are retired only after a verified migration; semantic,
      implementation and version identity are kept apart; contracts first, then conformance, then consolidation. CIE-EG CH-Q2 and CH-Q4 as
      recorded in emerge/emerge/spec/crf-cie-eg.spec.
  PIL_D2_a_process_or_a_library:
    status: "DECIDED 2026-11-06 (his): (b) a library"
    james: '"library"'
    decided_context: >-
      Asked with the readings side by side and the coder's recommendation, (b): a constraint is checked on every WARP link (on 2026-11-05 a
      check sent through a door was "far too slow per link"); a library cannot go down under the systems that use it (his rule: one system
      down breaks no other); and his 2026-11-05 call already used Emerge's evaluate "directly", as a shared primitive. His answer: "library".
      Pillar is code each Emerge system loads, with its CLI for him and the agents (its tests, its contracts); no server.js, no door. A door
      can still be added on top later without rework if another language needs to ask it.
    status_before: "OPEN — his to settle (do not guess)"
    question: >-
      His rule (2026-11-03): "the server.js is the process for each system. It’s what cos manages." Pillar, as he heard it described
      (2026-11-06), is "a small library with its own tests, version and contract", the floor others stand on, not a room you walk into.
      Two readings: (a) Pillar has a server.js like every system, COS runs it, and others ask it by route; (b) Pillar is a library with a CLI
      that others depend on as code, the one kind of system that is not a process (as lib/warp is today).
    until_settled: "PIL1 lays it out as an Emerge module with a CLI; a door is added only if he chooses (a)"
    # 2026-11-06, his follow-up: "Yeah but what if we want to use it for another system?" — answered: an Emerge system uses the module; a
    # system in another language implements the contracts and passes the cases (the meaning travels, not the code); a door can be added
    # later on top without rework. Still his to settle.
  PIL_D3_written_in_emerge:
    status: "DECIDED 2026-11-06 (his)"
    james: '"Pillar isn’t meant to be JavaScript. Emerge is complete invented using cie-eg"'
    context: >-
      The coder had written Pillar's spec with JavaScript paths and a node CLI, without asking: a guess, against CIE-EG section 0 ("emerge.exe
      replaces node.exe"; the Node runtime is scaffolding; what is added to it is worth adding only if it can be written again in .eg).
    chosen: >-
      Pillar is Emerge source (.eg): its contracts (with the contract block and schema, CIE-EG D7 and D8), its cases, its checks and its CLI,
      run by eg and, when native, by emerge.exe. Implementations in another language (Emerge's JS core, WARP, SISO) are checked from outside:
      Pillar exports the cases as data, their own harness answers, Pillar judges. pillar.spec 0.2.0, PIL-005, GATE-PIL-EG.

phases:

  PIL1_pillar_stands:
    status: BUILT
    depends_on: [PIL_D0_the_name_is_pillar, PIL_D1_the_shape_he_brought, PIL_D2_a_process_or_a_library, PIL_D3_written_in_emerge]
    spec: pillar/spec/pillar.spec
    blocks: [MOD-PIL-SYSTEM]
    files: [pillar/pillar.eg, pillar/cli.eg, pillar/test/pillar.test.eg, lib/nexus-self/systems.js, tests/modules/test-pillar.test.js, tests/modules/run-all.js]
    requires: [node]
    prerequisites: ["the spec compiles at specDepth 1.0 (test-substrate-spec)"]
    does: "Pillar's folder as its own system, in Emerge: its version, its own registry, its CLI (eg run pillar/cli.eg); declared in nexus-self's systems; uses nothing outside pillar/ but the Emerge language"
    proof: "eg run pillar/cli.eg contracts answers; eg check and eg test pass on every pillar/*.eg; no .js in pillar/; test-pillar PI-01 runs them for the Nexus suite"

  PIL2_contracts:
    status: BUILT   # 0.60.453, 2026-11-08: 15 contracts; Relation open (its source is ERAVOS's spec, not in this repository)
    depends_on: [PIL1_pillar_stands, CIE1_the_contract_block]
    spec: pillar/spec/pillar.spec
    blocks: [MOD-PIL-CONTRACTS]
    files: [pillar/contracts/contracts.eg, pillar/contracts/*.eg, pillar/test/contracts.test.eg]
    requires: [node]
    prerequisites: ["the census of the three sets (pillar.spec meta.census)", "Emerge's contract block (CIE-EG MOD-CONTRACT, unblocked by D7 on 2026-11-06) and schema (MOD-STORE, D8) built in the language first: bottom-up (§3.1), the constructs before what is written in them"]
    does: >-
      One contract per primitive, each concept once, each naming where it came from: Constraint, Transition, Observation, Gap, Lens, Seed,
      History, Level, Budget, Field (Emerge); Relation, Identity (ERAVOS); Expectation, Link, Event, Gate (Nexus)
    proof: "validate passes on every contract; a second contract for one meaning is refused (test-pillar)"
    # ── EXPANDED 2026-11-06 — the contract block it is written in is CIE1 (docs/2026-11-06-cie-eg-build-phasemap.spec) ──
    # James, 2026-11-06: "Next". PIL2's prerequisite "Emerge's contract block ... built in the language first" is now a phase, so it is a dependency.
    # ── EXPANDED 2026-11-10 — James, 2026-11-10: "also each primitive in emerge should be it's own file."
    # Reading to confirm: each of Pillar's primitives a file of its own (pillar/contracts/<primitive>.eg, as PIL2's files already plan), and
    # Emerge's lang/core/primitives.eg split the same way. The second reading changes Emerge's bootstrap, so it is asked first.

  PIL3_conformance:
    status: OPEN
    depends_on: [PIL2_contracts]
    spec: pillar/spec/pillar.spec
    blocks: [MOD-PIL-CONFORMANCE]
    files: [pillar/conformance/conform.eg, pillar/conformance/*.eg, pillar/test/conform.test.eg, tests/modules/test-pillar-conform.test.js]
    requires: [node]
    prerequisites: ["Emerge's core, WARP and SISO readable as they are (no change to them in this phase)"]
    does: "the cases per contract as Emerge data (ordinary, boundary, adversarial, regression, each with provenance) and the judge in .eg; foreign implementations (Emerge's JS core, WARP, SISO) answer the exported cases with their own harness (test-pillar-conform), Pillar judges"
    proof: "Emerge's evaluate conforms to pillar:constraint; History and WARP's Ledger both run against pillar:history, the differences named"

  PIL4_three_identities:
    status: OPEN
    depends_on: [PIL2_contracts]
    spec: pillar/spec/pillar.spec
    blocks: [MOD-PIL-IDENTITY]
    files: [pillar/identity.eg, pillar/test/identity.test.eg]
    requires: [node]
    prerequisites: []
    does: "a primitive in use as three identities: its contract (meaning), its code's hash (implementation, CIE-EG D9), its contract version"
    proof: "two copies with one meaning and different code are told apart; a version bump with the code unchanged is seen"

  PIL5_the_duplicates_census:
    status: OPEN
    pinned_2026_12_10: >-
      His, 2026-12-10: "wait should i propose warp 2 to my mentor to merge with siso?" · "i own the process, he owns the even" · "not replace,
      colloborate?" · "pin it." SISO's removal (and this census) waits until he has talked with his mentor about collaborating: SISO the
      event, WARP 2 the process (W6 reads any event by its id and values, SISO's included). Nothing here starts before his word.
    expanded_2026_11_29_genesis_components_in_pillar: >-
      His words, 2026-11-29 (ideas, mapped, not built): "what if we have it so changes to genesis, propogate to each system, like only the
      deterministic aspects of each system/ like at some point i want genesis components built in pillar for reuse. i also want the highest
      leverage components building in the pipeline. the most common components from as much code bases as we can find. i feel thats what
      genesis is. each component opr primitive is its own file with its own ui elements, configuration options for the server.js using
      .option nodes? that way we could synthesize the ui and even reuse the ui elements??"
      Read against what exists: (1) a genesis change propagates to each system, its deterministic parts only: RF0c reads each system against
      genesis (idearium/refactor/shape.eg), RF1 proposes, RF2 applies; the sealed archetype (DB19, DB20) is genesis's own copy. (2) genesis
      components built in Pillar for reuse: this census finds the duplicates; the commonest components across as many codebases as can be
      found (imported projects, PL4) are what genesis holds, built by the pipeline highest leverage first. (3) each component or primitive its
      own file with its own UI elements (genesis's 2026-11-22 rule) and its server.js configuration as .option nodes (a node type, so in the
      system's taxonomy with a schema, genesis NODE_TYPE_IN_TAXONOMY). (4) the UI synthesized from those elements and reused (Looking Glass
      screens as data).
    depends_on: [PIL3_conformance, PIL4_three_identities]
    spec: pillar/spec/pillar.spec
    blocks: [MOD-PIL-MIGRATION]
    files: [pillar/migration.eg, pillar/test/migration.test.eg]
    requires: [node]
    prerequisites: ["no removal in this phase (§0.3): it reports"]
    does: "siso/ and warp/core's Event, Gate and Stream: every consumer, each copy against the cases, the canonical one named; removal is a later phase"
    proof: "the census names every consumer and each copy's case results"

  PIL6_the_small_model_bench:
    status: OPEN
    depends_on: [PIL3_conformance]
    spec: pillar/spec/pillar.spec
    blocks: [MOD-PIL-BENCH]
    files: [pillar/bench/bench.eg, pillar/bench/tasks/*, pillar/test/bench.test.eg]
    requires: [node, "a local model (Ollama, 3B–7B) on his machine for the real run"]
    prerequisites: ["the contracts and their cases (PIL2, PIL3)"]
    does: "his EAS_D8 bench: the same tasks with and without Pillar's contracts; tests passed, tokens, attempts; the losing cases reported"
    proof: "the runner's own test with a stand-in model; the real numbers from one run on his machine"
    expanded_2026_11_07_blind: >-
      James, 2026-11-07, on the 2026-10-31 run offered as proof: "yeah but that's bias information. you would have to use it to predict and i
      would have to run it in isolation from you." Expanded (phases expand): the bench is preregistered and blind (thread T7). Before any run, in
      this order, each committed with its SHA-256 in docs/FRAMEWORK-THREADS.md T7: the task set and contract tests, the coder's per-unit PASS/FAIL
      predictions made from invariants alone, the scorer, the runner. He runs it in isolation on his machine; no fixes between trials, no re-runs;
      the results file is his commit; the scorer's output is the result. Predictions T7-P1..P3, failure recorded as failure. The runner talks to
      Ollama over HTTP, which native Emerge cannot yet do (CIE10 sockets): a JS harness is unavoidable until CIE10, said here, removed there.

  PIL7_pillar_in_emerge:
    status: OPEN
    at: "2026-12-12"
    james: '"also pillar should be hooked into nexus" · "i mean emergfe" · (asked which of four to build first) all four: "Pillar hooked into Emerge, Propagation, Leftover gates to fields, Map and terrain bridged" (2026-12-12)'
    depends_on: [PIL2_contracts, W6_warp_2_maps_the_process_of_each_event, RB2_the_runtime_in_pieces]
    axioms: ["EAS_D8 his 'One kernel, merged'", "§5.9 sovereignty: Pillar owns its files; Emerge carries a copy, regenerated, never edited", "§8.6 reuse before build", "§3.5 one file per addition"]
    files: [pillar/contracts/contracts.eg, emerge/emerge/lang/native/emerge.eg, emerge/emerge/lang/native/pillar_contracts_text.eg, emerge/emerge/lang/native/embed.eg, emerge/kinds/spec/reuse.eg, emerge/kinds/spec/tests/reuse.eg]
    does: >-
      Emerge carries Pillar's contracts as <pillar>/contracts.eg, as it carries <cie>/ and <field>/: every Emerge program anywhere reaches
      Pillar by that one name, never by a path into pillar/. The spec compiler's reuse (SE5) closes a gap from Pillar first by default, and
      its test stops reaching into pillar/ by a relative path (today's crossing, kinds/spec/tests/reuse.eg). The carried copy is regenerated
      by embed.eg from Pillar's own file; a check fails when it drifts. The compiler rebuilt to its fixed point.
    relationalfield_out: "a program using <pillar>/contracts.eg compiles from any folder; reuse closes a gap from Pillar with no path into pillar/; the carried copy equals Pillar's file; the compiler reproduces itself; every suite unchanged"
    open: "whether Pillar's other parts (map, cli) are carried too, or only its contracts (the coder's reading: contracts only, what other programs use)"
    recast_2026_12_12: >-
      His, the same day, when the coder proposed adding <pillar>/ to the compiler's fixed table of carried libraries: "THE ARCHITECTURRE" ·
      "IM SAYING THE 12-10. DO THOSE." Recast by his architecture (2026-12-10 part 2, 2026-12-11 "A core defines the primitives bundle"):
      Pillar is not added to a hardcoded table. Emerge's core declares the bundles it stands on (<cie>, <field>, <pillar>) as data, and the
      compiler reads that declaration (RB2). This phase waits on RB2_the_runtime_in_pieces and is done through it.
order: "PIL1 → PIL2 → (PIL3, PIL4) → PIL5; PIL6 after PIL3. PIL_D2 settled before a server.js is added."
# ── ADDENDUM 2026-11-06 — the field generates code (his) ──
# James, 2026-11-06: "im saying to generate code. using primitives or invariants to define the shape of the field, which would define the possibility
# space, using the dag as the map of primitives, creating the constraint field..." · "Yes, that's why, like, look at the axioms in the docs folder, the 3.1."
# Pillar's contracts are written field-first (Field, Constraint, Transition, History, Observation at the core; Event, Gate, Stream as compounds of them).
# After PIL2 and PIL3: CB1_cfr_build_logic (docs/2026-10-02-emerge-field-memory-build-phasemap.spec, expanded the same day): the field generates the
# code. After Pillar: EM2 (WARP as the field), CF1 (CFR with RFR2), RF1 (the relational field), and SISO's retirement after PIL5's census.

# ADDENDUM 2026-11-06 (0.60.422) — PIL1_pillar_stands BUILT
# James, 2026-11-06: "Emerge first then fiverr maybe? I'm struggling. Emerge is the highest leverage." · "okay lets get this done. no more distractions"
# Built in Emerge: pillar/pillar.eg (version, contracts(), contract(id); check and identity_of answer with the phase that builds them, PIL3, PIL4),
# pillar/registry.eg (Pillar's own registry, §5.16), pillar/cli.eg (version|contracts|contract|check|conform|registry), pillar/test/pillar.test.eg
# (3 tests); declared in lib/nexus-self/systems.js (entry null, per PIL_D2); tests/modules/test-pillar.test.js PI-01..05, 5/5.
# Found and said: an Emerge module is not a map (has/keys refuse it), so GATE-PIL1-002's two-way check runs in PI-02 with Emerge's own parser;
# a public top-level name with no registry entry fails PI-02 (checked by planting one). Names starting with _ are internal.
# Drift, said: the phase graphs (pillar/phases/2026-11-06-pillar/) were written after PIL1's code, not before. PIL2 onward have theirs first.
# ADDENDUM 2026-11-06 (0.60.422, later the same day) — PIL1 expanded: a component, not a module with a second registry
# James, 2026-11-06, after the coder found an Emerge module cannot be listed and kept a hand-written pillar/registry.eg: "why not just use compartments for modules? That's fucking stupid. It's already a primitive." · "Yeah, the component can be." · "it's supposed to be the component registry. Look at CIE-EG."
# Context: the coder offered (A) Pillar written as an Emerge component, no language change, or (B) every module made a compartment (a language
# change); the coder recommended A. His answer chose the component, and named CIE-EG's component registry as the registry.
# What changed: pillar/pillar.eg is one `component Pillar` (id pillar.kernel, namespace pillar). Its record is in Emerge's component registry
# (components(), CIE-EG §5.1), and it is reached only through its in hooks, contracts / contract / check / identity_of, which answer on its one
# out hook, answer (§5.2). pillar/registry.eg, a second list of the same things, is removed: a duplicate, said here (§0.3).
# MOD-PIL-SYSTEM's exports read as hooks now: send Pillar.contracts {} | contract {id} | check {id, impl} | identity_of {id, file} → out answer.
# test-pillar PI-02 checks the record and that every in hook has a command and every command sends to a hook; a planted hook with no command fails it.
# Open, his (B): whether every Emerge module should become a compartment, so any file can be listed. Not done.

# ADDENDUM 2026-11-06 — PIL2 expanded: the system primitives, so JavaScript can be replaced (his)
# James, 2026-11-06, after the coder said COS's manager must stay JavaScript for HTTP, processes and timers until Emerge has them: "okay but no js then right?" · "im saying to code primitives to replace javascript. using pillar"
# The coder's reading: what COS and every door need from JavaScript today (sockets, processes, wall time and timers, files) becomes Pillar
# primitives, each defined once by its contract, and Emerge implements them natively (CIE10, CIE13); nothing reaches for Node. Port is
# ERAVOS's (kernel amendment 3.1), Clock is Emerge's core leaf (now with wall time and timers), so two are merges, not new.
# PIL2's list grows by: Port (listen, accept, read, write, close: the door's socket), Process (spawn, wait, signal, exit code: what COS
# supervises), Clock (now, monotonic, sleep, timer, every: what the scheduler and the gate's timing stand on), File (read, write, list,
# stat, watch). PIL2's proof grows by: each has its contract with its failures named (a refused port, a process that will not die, a
# clock that goes back).

# ADDENDUM 2026-11-08 (0.60.453) — PIL2_contracts BUILT
# James, 2026-11-08: "Focus on primitives. Build using emerge right? And any tools or my framework to reduce tokens. Own."
# - pillar/contracts/contracts.eg: one PrimitiveContract per primitive. Each was read from the code that implements it, never from memory: its
#   meaning is that code's header line, takes and gives are its signature, and fails are the refusals it already makes. `from` names where each
#   came from. 15 are grounded: Constraint, Transition, Observation, Gap, Lens, Seed, History, Level, Budget, Field and Identity (emerge/emerge/core),
#   Link and Expectation (lib/warp/core), Event and Gate (lib/siso).
# - Relation is an open gap: ERAVOS.kernel.spec is not in this repository, so its meaning is not invented (his "do not guess if you do not know").
#   Pillar's contracts hook names it. To close: attach the ERAVOS repository or its spec.
# - Written as Emerge data with validate() enforcing every field of PrimitiveContract, until the schema construct (MOD-STORE) exists to carry it;
#   PIL-001 enforced by check_all (no two contracts with one id or one meaning).
# - Proof:
#     eg test pillar/test/contracts.test.eg 5/5 (every contract valid; the census covered; a duplicate meaning refused with both named; a missing
#     field refused; an unknown set refused);
#     pillar.test.eg 4/4 ("no contracts yet" became "the contracts are served, and an open primitive is said");
#     test-pillar 5/5.
# - Found and said: the ledger's text subset refused "≥" in a contract (CIE-EG D5), so it is written ">=".
# - PI-02 narrowed: a `use` line in pillar.eg is not counted, because it defines nothing.

# ADDENDUM 2026-11-08 (0.60.454) — PIL3 slice a: conformance, and its first finding
# James, 2026-11-08: "Continue." · "Focus on primitives. Build using emerge right?"
# - pillar/conformance/conform.eg: cases_of(id) and conform(id, answers). A case without provenance is refused (GATE-PIL3-002). Nothing conforms
#   until every case passes and the contract has a boundary and an adversarial case (GATE-PIL-CONFORMS). A failing case is a finding.
# - pillar/conformance/constraint.eg: 7 cases for pillar:constraint (ordinary 2, boundary 1, adversarial 3, regression 1), derived from the contract,
#   never from the implementation. Each case's provenance names its source and derivation; signed_off_by is "awaiting James", said.
# - The foreign harness, tests/modules/test-pillar-conform.test.js: Emerge's JS core answers through its own harness. It is JavaScript only because
#   it calls the JS core, and it is the implementation's harness, not Pillar's. Pillar judges.
# - FINDING: 6 of 7 cases pass. constraint.null_field_is_a_gap fails: evaluate() in emerge/emerge/core/constraint.js treats a needed field holding
#   null as present and runs the check, while the contract ("missing information required to evaluate a constraint") and Emerge's language
#   (lang/cie/world.eg opens a gap on a null field) say it is a gap. Recorded and not fixed here (the spec: "an implementation is never edited to
#   pass"). Which one is right is his call, or the fix goes to the JS core in its own phase.
# - Proof: eg test pillar/test/conform.test.eg 5/5; test-pillar-conform 3/3 (PC-03 asserts the finding); registered in run-all.js.
# Slice b: pillar:history, run against Emerge's History and WARP's Ledger, the differences named (the phase's second acceptance).

# ── ADDENDUM 2026-12-09 (after 0.60.813) — PIL5 expanded: sigmas compare Pillar's components to a new request (his) ──
# James, 2026-12-09 (while 0.60.813 was being built): "crf-cie-eg is what the drawbridge was. i want raid to be able to run different frameworks for its reasoning. the relational field is what exists between nodes. the constraint field is what defines the boundary. optional flags or features per project. imagine how valuable that is. it fixes major problems with coding today and slm would have way less complexity to manage. sigmas to compare pillar components to a new request." · "hardcoding has to each its place. emerge is modular and fluid by nature. adaptive."
# Before anything is built for a request, its shape is measured against each Pillar component's by their deviation (the instrument,
# emerge/emerge/field/wave.eg, sigma against each one's own baseline, AXIOMS §11.5): the nearest within its band is reused, a near one is
# extended as a module, none near means a new component. Reuse before build (§8.6) measured, not guessed. Files to add when built:
# pillar/, emerge/emerge/field/wave.eg.
