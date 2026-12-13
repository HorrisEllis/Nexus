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

# ── ADDENDUM 2026-12-13 (night) — the input decides its core; CRF-CIE-EG is everything (his) ──
# James Brooks, 2026-12-13: "The input decides the the structure of its core. Everthing builds from the core. Crf-cie-eg is everything" ·
# just before: "I'm saying why would that choose. It's agnostic" (0.60.904: the compiler reads where it stands; nothing chooses the target).
# Read against what Emerge has (the coder's reading, to confirm): a core is not declared ahead of its input; it is the shape the input gives
# it. Two inputs decide a program's cores today: the machine it is built on (0.60.904, the core whose system matches) and the program itself
# (RB1: a program carries only the parts of the runtime it reaches). RB2 slice b, read by these words: the program's own core is written from
# what the input reached (its modules, the runtime parts and the doors it calls), not declared by hand; and every core, a machine's and a
# program's, is CRF-CIE-EG (lang/cie/crf.eg, form_crf.eg): the one encoding that carries each part with its relations, so the core is read,
# built from and changed through the same thing everything else is.

# ── ADDENDUM 2026-12-13 (evening) — Emerge is its own system; its repository is where Emerge lives (his) ──
# James Brooks, 2026-12-13, after EMG33 version 2 was merged into Nexus: "it needs to be on the, it's not Nexus, is it? So put it on the
# actual projects branch, you know, emerge, you know, EGX looking glass. This is what I was talking about earlier about compartment OS using
# the core for an event bus to provide a clear line of separation, because these cannot get coupled." · on the core building itself: "That's
# why it propagates. Each system needs to be its own."
# Decided by his words: HorrisEllis/Emerge is Emerge's source. Emerge work is made there first; Nexus receives Emerge by its release (its
# compiler and kinds), as any project COS runs (CS_D15), and reaches it through Emerge's core, never by holding its files as the source.
# Until Nexus's own emerge/ folder is retired (a move his machine's builds depend on, so done with him), the two are kept equal and the
# direction of every sync is Emerge -> Nexus. Before this, every Emerge commit was "Emerge as of Nexus"; from here it is the other way.

# ── ADDENDUM 2026-12-13 (later) — every level built the same: a field structured by the bundle beneath it, not limited by it (his) ──
# James Brooks, 2026-12-13: "Everything I said today is for emerge. Each layer as a constrain field, each relational field is the interaction
# point between points. Each component is a bundle of its previous layer. Each component is a field, structured by the bundle of then
# previous but not strictly limited by it that's why it's a field. This means noise gets filtered automatically, while remaining adaptive.
# That's each component, each layer, each core, each project. Is all built the same but in js. This is ours. Emerge is 100% mine."
# Read against what Emerge has (the coder's reading, 2026-12-13):
#   a layer is a constraint field ........... field/synth.eg layer(): a layer holds fields, each made of its variables (W2, built)
#   a relational field is the interaction point between points ..... field/field.eg relate(); field/process.eg: every edge a relational field (W6)
#   a component is a bundle of the layer beneath ...... field/synth.eg nest(): a position given up as a point for the parent layer (built, one step)
#   structured by that bundle, not strictly limited by it ...... field.eg's soft constraints (hard: false judges without refusing) and synth's
#                                                                bands (sigma inside a band, delta outside it): structure that bends (built)
#   noise filtered automatically, still adaptive ...... synth: keys a field never asked about are unrequested (noise); bands learned, not fixed
#   the same build at every level: component, layer, core, project ...... NOT BUILT as one thing: each level has its own code today
#     (synth for layers, raid/core/field.eg for the core, make_cores for projects). The open piece is one recursive build that makes a
#     component, a layer, a core or a project the same way, each from the bundle of the level beneath: RB2 (his 2026-12-12: "Both, nested",
#     "bundles are every level to optimize"), docs/2026-11-06-cie-eg-build-phasemap.spec in Nexus.
# Authorship (his rule of 2026-11-19): the architecture and every idea above are James Brooks's; the code is written by the coder under his
# direction; Emerge is his.

# ── ADDENDUM 2026-12-13 — the layers, and what builds them: emergence, not a model (his) ──
# James Brooks, 2026-12-13, asked whether Nexus should code Emerge with the 3B models, layer by layer: "Okay we need to separate the layers I
# feel like I'm getting them confused. With emerges core. I'm thinking of: Each layer is a bundle of its next layer beneath it. Or each layer,
# builds each piece of the next, relational field to relational field. Builds from the bottom up, constraints for the field would be defined by
# the schema or spec right? From the spec compiler, using the smallest representable unit for each piece." Then, on the coder's reading below:
# "Yes this is emergence. It's not reliant on 3bs. Builds in structure using the meaning not the words".
# Three relations between layers, kept apart (the coder's separation of his words, confirmed by his "Yes"):
#   bundle      what a layer IS: a bundle of pieces of the layer beneath (RB2, his 2026-12-12: "Both, nested"; "bundles are every level").
#   build       how a layer COMES TO BE: each piece built from the pieces beneath, relational field to relational field, bottom up.
#   constraint  what keeps a piece RIGHT: the spec (what the whole must do, its contract), the schema (the shape each piece must have), the
#               template (a default fill); his 2026-12-10: "specs, schemas, templates, define the shape of the structure of the field."
# The spec compiler goes top down (the spec decomposed to the smallest representable unit for each piece); the building goes bottom up from
# those units. A piece is built from meaning, not words: the field narrows each node by its constraints until it is one
# (emerge/emerge/field/narrow.eg, WARP 2, built 2026-12-09: "it calls no model"). A model is never the builder: where the constraints leave a
# few, a small model or a template may pick among them (narrow's o.pick); where they leave none, the gap is named and asked. A layer above is
# bundled from checked pieces, never generated.
# Emerge's layers, bottom to top (the coder's reading from the code, put to him 2026-12-13; his "Yes"):
#   1 bytes ........ CRF-CIE-EG, Emerge's own encoding (crf.eg, AD15) ............................................. BUILT
#   2 language ..... .eg and the native compiler (emerge/emerge/lang/native) ......................................... BUILT
#   3 kinds ........ emerge/kinds, one file each (AD14) .................................................................. BUILT
#   4 fields ....... nodes are fields, edges constraints (field/process.eg, W6); narrowing (field/narrow.eg) ......... BUILT
#   5 a core ....... defined by kind, declaring its bundle ................................................... NOT BUILT (RB2)
#   6 a system ..... <system>.eg, the core replacing server.js ........................................ NOT BUILT (no phase yet)
#   7 Nexus ........ the systems together
# Open, to his reading: whether "meaning" is held only by the constraints a node carries, or also by what a piece is FOR (its place in the
# contract); narrow.eg reads both (constraints, and the contract's pulls), and this addendum assumes both.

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
