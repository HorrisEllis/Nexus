# emerge — the living spec. Built from the nexus-system skeleton (COS archetype nexus-system), whose architecture
# is genesis (idearium/spec-engine/templates/genesis.spec). The registry and the nodes are the system; this spec says
# what it is for and grows with it.
spec:
  identity:
    system: emerge
    name: emerge
    owns: [data/nodes, data/node-index, data/ledger, schemas, interaction-contract.json, emerge.config.json]
    heartbeat: "emerge.heartbeat — uptime, node counts, problems (lib/heartbeat.js)"
  context:
    purpose: >-
      Emerge: his language and its compiler, as a sovereign system
    axioms:
      - every component connects only to the registry
      - each component has at least one capability; each capability at least one command; each command its events — each a node
      - every node type has its own folder, its own schema and its own JAA index
      - the system owns its data, schemas, contract, config, heartbeat and pulse
      - hardcoded has to earn its place
  file_structure: >-
    server.js · cli.js · config.js · emerge.config.json · compartment.json · registry-components.js ·
    interaction-contract.json · event-taxonomy.js · jaa-store.js · contracts/ · schemas/ · data/ · lib/ · spec/ · tests/
  modules:
    - id: emerge.core
      file: lib/core.js
      capabilities:
        - id: emerge.core.observe
          commands: [emerge.status, emerge.nodes]
  components: []   # the idea's components, as they are added to registry-components.js
  generated: [interaction-contract (GET /contract), event-taxonomy, node-index, bundles]

# ── ADDENDUM 2026-12-12 — his architecture, in Emerge's own spec, with what is built and what is not (his) ──
# James Brooks, 2026-12-12: "im saying update the emerge spec. did my architerual direction get imp,eminet" · earlier the same day: "IM SAYING THE
# 12-10. DO THOSE." · "UPDATE THE SPEC SHOULD UPDATE THE RESR" · "LIKE THE EMERGE SPEC". This file is Emerge's system spec; it had none of his
# architecture of 2026-12-10 and 2026-12-11. It now names each part, where it is written in full, and its state, read 2026-12-12 from the code
# and the maps (the coder twice said otherwise earlier that day and corrected it; this is the corrected reading).
# The direction, his words (full: docs/architecture-spec/architecture-spec.spec ADDENDUM 2026-12-10 and 2026-12-11):
#   "nodes should be fields. edges defined by constraints. core would be defined by kind which could be anything. which replaces kernals engines
#   and runtimes" · "we stop using gates. we use relational fields" · "specs, schemas, templates, define the shape of the structure of the field.
#   the field is what makes everything dynamic." · "map and terrain bridged" · "A core defines the primitives bundle." · "imagine EG is one data
#   packet." · "All layers mutate. Egx. Emergence. Emerge."
# State, part by part:
#   1 the core the load-bearing field; specs, schemas and templates its shape ......... BUILT: the spec kind's shape is data (emerge/kinds/spec.eg),
#     templates and genesis the default schema (SE1, 0.60.877-0.60.880); the spec compiler compiles itself (SE11, 0.60.885). CRF-CIE-EG enforced
#     at Emerge's edge (AD15, crf.eg).
#   2 nodes are fields, edges constraints ...................... BUILT: emerge/emerge/field/process.eg (W6, 0.60.870-0.60.872), 55 of 55 field tests.
#     a core defined by kind, replacing kernels, engines, runtimes ..... PARTLY: the kinds exist (emerge/kinds/, one file each, AD14); kernels,
#     engines and runtimes are not yet kinds (RB2_the_runtime_in_pieces, MAPPED).
#   3 relational fields, not gates ............ BUILT in the core: the contract's gate {} is relationalfield {} (crf-cie-eg.spec ADDENDUM 2026-12-11,
#     0.60.876: "no gates left in the core"); every edge of a compiled spec a relational field (SE7). LEFT: the word in 53 files outside the core
#     (W8, MAPPED) and the laws that name gates (AXIOMS §5.18, his to rewrite).
#   4 <system>.eg is the core, replacing server.js; the nesting switch ......... NOT BUILT. Settled by him 2026-12-10; no phase yet (genesis.spec).
#   5 one workflow through WARP 2 ................................. PARTLY: raid/pipeline/run.eg (0.60.761). Open: native Emerge waiting on a person
#     and calling the host (RAID4, MAPPED).
#   6 map and terrain bridged ..... PARTLY, the spec leading (his 2026-12-12 "UPDATE THE SPEC SHOULD UPDATE THE RESR"): a spec compiled again writes
#     its parts and the .pipeline of what is open (SE9, SE10). Not built: the compiler reading whether a phase a spec holds is done, and a change in
#     the project read back into its spec.
#   7 each system's part on screen ......................................... NOT BUILT: RAID10, IH1, GH1, GH5 (MAPPED or OPEN).
#   2026-12-11 a core declares its bundle; the packet; all layers mutate .... NOT BUILT: RB2 (the bundle), PIL7 (Pillar as a declared bundle, not
#     a hardcoded table), W7 (a change propagates across the layers). The packet has no phase. Emerge's own layers cannot yet be changed by a zip.
# The whole, in his order: docs/2026-12-12-the-timeline.spec.eg (an Emerge spec, compiled by the spec compiler), stage "architecture".
