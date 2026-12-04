# docs/2026-10-31-causal-interconnect-phasemap.spec — Intelligence, RFR2 and CFR as one causal system
# His direction; the census, the reading and the cut are the coder's. Spec: intelligence/spec/causal-interconnect.spec.

origin: >-
  James, 2026-10-31: "also the intelligence system, rfr2 and cfr need to be interconnected."

status: "MAPPED 2026-10-31. Nothing built."

census: >-
  All three live in intelligence/. Require edges: Intelligence → CFR 7, CFR → Intelligence 1, Intelligence → RFR2 4, RFR2 ↔ CFR 0. Three causal
  graphs (CFR's CausalGraph, RFR2's lazily fed kernel, relational-field), none linked; three sigmas, each a different measure.

decisions:
  CI_D0_interconnected:
    chosen: "Intelligence, RFR2 and CFR are one causal system"
    by: "his, 2026-10-31 (origin)"
  CI_D1_one_graph_cfr_builds_rfr2_reads:
    chosen: >-
      TO CONFIRM (the coder's reading of "interconnected"): CFR builds the causal graph from the ledger; RFR2 reads and measures that graph
      (its kernel fed by CFR's edges, started with Intelligence); relational-field's chains walk it; the sigmas are chained but kept as
      their own measures; Intelligence's batched learning loop learns from RFR2's bottlenecks and CFR's chains.
    by: "the coder, by §10.3 (one causal graph, not three), §8.6 (every piece exists: the bridge is the only new file), and ML_D1 (cheap per edge, batched learning)"

phases:
  CI1_one_feed:
    status: OPEN
    depends_on: [CI_D0_interconnected, CI_D1_one_graph_cfr_builds_rfr2_reads]
    files: [intelligence/causal-bridge.js, intelligence/cfr/ledger.js, intelligence/routes.js, intelligence/server.js, tests/modules/test-causal-bridge.test.js, tests/modules/run-all.js]
    spec: intelligence/spec/causal-interconnect.spec
    blocks: [MOD-CI-FEED]
    does: "CFR's ledger entries, with their derived edges, into RFR2's kernel; the kernel started with Intelligence; the routes read the one kernel"
    proof: "RFR2's trace reaches CFR's root over causal/cfr edges; a throwing kernel never fails a ledger write"
  CI2_one_graph_for_queries_and_chains:
    status: OPEN
    depends_on: [CI1_one_feed]
    files: [intelligence/routes.js, intelligence/relational-field.js, cortex/self-heal/failure-mode-forensics.js, tests/modules/test-causal-bridge.test.js]
    spec: intelligence/spec/causal-interconnect.spec
    blocks: [MOD-CI-QUERY]
    does: "CQL and traces over the bridged kernel; relational-field's chains on the same graph"
    proof: "forensics' chain and a CQL chain agree on a fixture"
  CI3_the_measures_chained:
    status: OPEN
    depends_on: [CI1_one_feed]
    files: [intelligence/causal-measures.js, intelligence/baseline.js, intelligence/cfr/field.js, tests/modules/test-causal-measures.test.js]
    spec: intelligence/spec/causal-interconnect.spec
    blocks: [MOD-CI-MEASURES]
    does: "CFR sigma → RFR2 delta stream → regime and bottlenecks → CFR field and baseline; a .benchmark candidate past sigma"
    proof: "a slow burst gives a bottleneck and a regime, one intelligence.regime event"
  CI4_learning_from_both:
    status: OPEN
    depends_on: [CI3_the_measures_chained, CI2_one_graph_for_queries_and_chains, ML_D1_per_edge_metric_batched_learning, ML3_learning_loop]
    files: [intelligence/mastermind.js, tests/modules/test-causal-learning.test.js]
    spec: intelligence/spec/causal-interconnect.spec
    blocks: [MOD-CI-LEARN]
    does: "a recurring bottleneck or anomaly with one causal root becomes a pattern proposal through the gate, its chain as evidence"
    proof: "three bottlenecks with one root yield one proposal citing the chain"
  CI5_seen_and_asked:
    status: OPEN
    depends_on: [CI1_one_feed, CI3_the_measures_chained]
    files: [intelligence/registry-components.js, intelligence/routes.js, idearium/cli/route-commands.js, intelligence/ui]
    spec: intelligence/spec/causal-interconnect.spec
    blocks: [MOD-CI-SURFACE]
    does: "status and regime routes, two command rows, the view"
    proof: "`intelligence causal` shows shared events after a fixture run"

  CI6_friction_and_tension_home:
    status: "DONE 0.60.346"
    depends_on: [CI_D0_interconnected]
    files: [intelligence/routes.js, intelligence/registry-components.js, loom/server.js, loom/registry-components.js, loom/test/friction-proxy.test.js, tests/modules/test-friction-home.test.js]
    spec: intelligence/spec/causal-interconnect.spec
    blocks: [MOD-CI-FRICTION]
    does: "James, 2026-11-01: \"move that to the intelligence system\". Friction and tension owned by Intelligence (Diagnostic measures, Intelligence means); Loom's routes ask Intelligence"
    proof: "MOD-CI-FRICTION's acceptance"

  CI7_the_tension_formula_home:
    status: "DONE 0.60.350"
    depends_on: [CI6_friction_and_tension_home]
    files: [intelligence/friction.js, intelligence/routes.js, cortex/boot.js, cortex/self-heal/fault-taxonomy.js, diagnostic/nexus-diagnostic.js, loom/spec/loom.spec, tests/modules/test-friction-home.test.js]
    spec: intelligence/spec/causal-interconnect.spec
    blocks: [MOD-CI-TENSION]
    does: "James, 2026-11-01: \"migrating looms friction and tension system to the intelligence system\". The tension formula in Intelligence; Cortex scores its open gaps behind a route; Diagnostic only measures; Loom forwards"
    proof: "MOD-CI-TENSION's acceptance"

  CI8_tension_on_the_tv:
    status: "DONE 0.60.351"
    depends_on: [CI7_the_tension_formula_home]
    files: [orchestrator/orchestrator.js, lib/ui/tv-shell/channels/tension/tension.html, lib/ui/tv-shell/channels/tension/tension.js, lib/ui/tv-shell/channels/tension/tension.css, lib/ui/tv-shell/index.html, idearium/cli/route-commands.js, tests/modules/test-tension-channel.test.js]
    spec: intelligence/spec/causal-interconnect.spec
    blocks: [MOD-CI-TENSION-TV]
    does: "James, 2026-11-01, after CI7: \"72% so make sure it is tv ui and i can access it,\". A TENSION channel on the TV rail: every system's tension, its regime, what it is made of (monitor and open loops), the worst open loops, and each source said. Reads the orchestrator (:9000, TV_D1), which asks Intelligence"
    proof: "MOD-CI-TENSION-TV's acceptance"
    superseded: "0.60.352 — James, 2026-11-01: \"not tension, thats noise. cos ui needs a channel.\" The TENSION channel is hidden from the rail (kept: the channel editor shows it, the route and the `tension` command stay). What he meant by 72% was the COS UI (MG34)."

order: "CI6 depends on the decision only and goes first, by his word. CI1 → (CI2, CI3) → CI5; CI4 after ML3 (the batched learning loop) is built."

# ── ADDENDUM 2026-12-04 — CI7 expanded: Intelligence and Diagnostic stay two systems; the shared math moves down into Emerge's primitives (his "b") ──
# Asked whether to consolidate the intelligence and the diagnostic system, James, 2026-12-04: "also what about consolidating the intelligence and the
# diagnostic system?" · offered (a) merge into one, (b) keep two, the shared math moved down into Emerge's primitives, (c) both become primitives in
# the service — the coder recommending b now, growing into c: "b." Said the same day: "i don;t want coupling. espcially since this isn;t going to
# stay windows". Measured against CI7 (2026-11-01, his "migrating looms friction and tension system to the intelligence system": the formula's home
# in Intelligence, Diagnostic only measures): the newer wins (§8.8) — the formula's home becomes Emerge, used by both; CI7 kept (§0.3).
# Found 2026-12-04, Diagnostic reaching into another system's files (§5.9; the census of 2026-09-28 counted 8):
#   diagnostic/nexus-diagnostic.js → intelligence/cfr/contract-verifier (createContractVerifier, loadContracts) · intelligence/cfr/field
#   (createCFRField, computeRegime) · intelligence/telemetry-codec · intelligence/gap/predicate (three places) · lib/baseline (createBaseline,
#   sigma, mean); diagnostic/healer/api/index.js → lib/system-registry.js.
# Emerge's primitives that already hold this math: field/field.eg (field, judge, propose), field/wave.eg (mid, swing, sigma, delta),
# lang/cie/contract.eg (contracts), lang/cie/world.eg (gaps). Not yet found in Emerge: the regime (computeRegime) and the telemetry codec.
# The coder's reading, his to confirm where it is open: Diagnostic and Intelligence each reach the math through Emerge's door (its route or CLI),
# never each other's files; each can be deleted without the other. The Diagnostic side is JavaScript: replacing its reach-ins is a JS edit, his word
# first (his no-JS rule).
