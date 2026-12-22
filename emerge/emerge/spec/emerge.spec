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

# ── ADDENDUM 2026-12-13 (mapped, not built) — the compiler is an updater; CRF-CIE-EG converts code into Emerge and learns from it (his) ──
# James Brooks, 2026-12-13: "the compiler is meant to be an updater. for if the core changes or the encoder does crf-cie-eg also convert code
# into emerge. learn from it also". Written before any of it is built (his, the same day: "the spec should always be updated first").
#   U1 the core changed ......... when Emerge's core (kinds/core/emerge.eg) or a piece it carries changes, the compiler says what changed and
#                                  carries it: carried.eg regenerated from the core (carry.eg), a stale one refused at build, never used.
#   U2 the encoder changed ...... text written by an older CRF-CIE-EG is brought up to the encoder's version when it is read (encoder.upgrade,
#                                  built 0.60.8xx for the form), and the compiler does the same for code: an older Emerge program read, upgraded.
#   U3 code into Emerge ......... code in another language (JavaScript first: Nexus's own) converted into Emerge through CRF-CIE-EG, each piece
#                                  its own link from what it came from (WARP 2), what does not convert a gap, named, never guessed.
#   U4 learn from it ............ each conversion is a crossing the relational field records; sigma and delta (0.60.907) over what converted
#                                  and what did not, so the converter's next choice reads its own history, not a fixed table.
# Order: U1 → U2 → U3 → U4. Proof for each, before it is called built: the compiler a fixed point; the tests named in its own addendum.

# ── ADDENDUM 2026-12-13 (0.60.909) — the event gate replaced by the relational field; the registry is a relational field (his) ──
# James Brooks, 2026-12-13: "crf-cie-eg is massive. can we replace the event gate in the encoder," · "replace the event gate with the
# relational field" · "can we and should we" · "yes do it. also the relational field is what makes the registry work." · "this all needs to
# stay agnostic". Read against the code first: the event gate module went in 0.60.748 (AD20, his "what event gate? i didn't ask for an event
# gate."); what was left of it was world.eg's own judging loop (a handler's constraints checked one by one, beside the field), and the
# encoder's crossings written unjudged. Both now go through the one relational field (field/field.eg), which knows nothing of what its
# nodes are:
#   field/field.eg ....... a constraint not hard admits at its cost (verdict.soft, verdict.cost); a constraint that stops ends the judging
#     at its refusal or gap; verdict.first: the first refusal or gap in declared order; unrelate(f, r) and relations_from(f, node). Additive:
#     every verdict it gave before, it still gives (field 7/7, process 8/8).
#   lang/cie/world.eg .... every event a handler turns into a transition is proposed to a relational field over the compartment's state and
#     its constraints (the cause: the signal); the field's verdict decides gap, rejection or transition and its cost. The registry's wires
#     are relations in a relational field (nodes: hooks and signals; a wire: a relation of kind wire, made and taken away with its cause);
#     delivery, components() and despawn read it.
#   lang/cie/encoder.eg .. cross() is judged first as a WARP 2 link from its cause (body.cause, or body.root: true); a crossing with no cause
#     is refused and nothing written. convert.eg's crossing names its cause (who converted).
# Proof: the compiler a fixed point (bac387a4, n2 = n3); 125 lang/cie and field tests pass (the 121 before and 4 new); 27 programs with
# compartments, components, wires, spawns, gaps, rejections and soft costs give the same output and ledger on this compiler as on 0.60.908's
# (the 4 that failed there fail the same here); encode.exe to-crf writes the same bytes. self.test fails 1 of 3 on both compilers (its
# backends-agree check), not this change. Not yet: lang/runtime.js (the Node reference) judges in its own loop still (it gives the same
# results); kinds/core's own gates (crf.eg's cross over boxes) were already the field; world.eg carries field.eg, so every program with a
# world is larger by it.

# ── ADDENDUM 2026-12-13 (0.60.908) — Emerge's own core declares its bundle; the compiler is built from it (RB2 slice b; his) ──
# James Brooks, 2026-12-13: "so everything builds from the core right? including emerge itself? nothing is hardcoded." · then: "okay were
# working on emerge. getting all of this built into the core and encoder". Earlier the same day: "the core starts blank, crf-cie-eg the
# structure, then the field gets filled in from the bottom up. this is recursive all the way down. for each component. everything starts from
# the core, even the core of emerge". Read against the code first (the coder's answer to his question: no, not yet), then built:
#   kinds/core/emerge.eg (new, CRF-CIE-EG) ..... Emerge's own core: field emerge : core, its version, and every piece the compiler carries
#     as a field of its own (as: the name a program reaches it by; from: its file; kind: module, prelude, runtime or platform). 37 pieces.
#   lang/native/carry.eg (new; bin/carry.exe) ... reads the core and writes lang/native/carried.eg: each piece's text, its uses mapped by one
#     rule to the names the pieces are carried under (the hand mapping it replaces mapped some ./x.eg uses and not others); a use of a file
#     the core does not carry is refused by name. carry.exe reproduces carried.eg byte for byte.
#   lang/native/emerge.eg ....................... the table it held by hand is gone: 35 use lines, EMBEDDED, part_text, prelude_text and the
#     VERSION literal; all read from carried.eg. A platform bundle naming a part the core does not carry as runtime is refused by name.
#   lang/native/platforms.eg .................... the machine cores are platform pieces of the core, carried: the compiler finds them wherever
#     it runs. It had read emerge/kinds/core/platforms from the folder it was run in (Nexus's layout), so the Emerge repository could not
#     build itself from its own root. It now does, and builds the same bytes from either folder.
#   35 lang/native/*_text.eg removed (regenerated by hand before; check_env_text.eg stays, made from env.txt by embed.eg).
#   Found while doing it: the compiler carried an old regex.eg (a let the source had since made a var); it now carries the source.
#   The numbers moved to where they are declared: wave.eg's "three turning points before a tension point" is primitives.eg wave.held_after
#     (carried with it, its use mapped by carry); sigma_delta.eg's gap direction is the spec's way on a constraint ("spike", "dip", "both"),
#     and with none declared sigma is read and delta is not, the missing way said, never chosen (wave.eg deviation(): sigma alone).
# Proof: the compiler a fixed point (8e31bff2, three generations equal, the same from the repository's root or its parent); 121 lang/cie and
# field tests pass (sigma_delta 9/9 with the new one); 30 programs build byte-identical to 0.60.907's compiler; 6 differ because they reach
# wave.eg, which now carries primitives (their tests pass). Correction: 0.60.907's notes said 129 tests; the count was 120.
# Layer 5 above ("a core, defined by kind, declaring its bundle") is now built for Emerge's own core. Not yet: the core starting blank and
# filled from the bottom (the compiler is still written, then declared, not grown from the core); the change ledger recording carry's runs;
# a stale carried.eg (a piece edited, carry not run) is not refused by the compiler; emerge.units.eg and the Node stage-0 test still name
# the old *_text.eg files; check_env_text.eg is not yet a piece of the core.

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

# ── ADDENDUM 2026-12-13 (mapped, not built) — the recipe encoder: U3 for sound; where it goes (his question) ──
# James Brooks, 2026-12-13: "changes should always be the deepest as possible when there is a problem." · "sure. everything needs to stay
# true to its core. nothing hardcoded. i mean where should that go?"
# The general part is U3/U4 above (anything into Emerge, learning by sigma and delta), in the core, with nothing about sound in it. What a
# recipe for sound is made of is mapped in media/recipe.spec, beside EMG33, reading the audio engine's kernels (audio/) as data. If Pillar
# takes the audio engine (pillar.spec P1), the sound part follows it and the core keeps only U3/U4. Phases RE1-RE5 there. Nothing built.

# ── ADDENDUM 2026-12-13 (mapped, not built) — each core is its project's API; the outputs are their own project (his) ──
# James Brooks, 2026-12-13: "like i want outputs to be their own thing. changes to emerge need to go to the spec first when needed then ripple
# to the core. then update emergent graphics. what about an api for both?" · (asked: the formats, EMG33 and the recipe, as their own project?)
# "yes, that way their is a clear line of seperation and uses for both. also one for pillar right?"
#   API1 the core is the API ...... a project's core declares what it offers (each piece named, with the shapes of its ins and outs, as a
#                                    component's are today) and what it uses from the project beneath it, pinned by hash. Nothing outside its
#                                    core is reachable from another project. Emerge, EmergentGraphics, Pillar and the outputs alike.
#   API2 the check ................ a change to an offered piece is judged against every core that uses it (the relational field): a mismatch
#                                    is a named gap before anything is rebuilt, never a break found later.
#   API3 the ripple (his order) .. Emerge's spec → Emerge's core (carried, a new release hash) → EmergentGraphics re-pinned, rebuilt, tested →
#                                    the apps (Emergence) re-pinned. Pillar and the outputs re-pin the same way.
#   API4 the outputs .............. the formats Emerge makes (media/: EMG33, the recipe encoder, flac, media.spec) leave Emerge for their own
#                                    project, standing only on Emerge's API (and the audio engine's, where it lives). The project's name is his
#                                    (§16.8): open. Until it exists, media/ stays here, unchanged.
# Order: API1 for Emerge's own core first (it already declares its pieces, 0.60.908; their shapes are what is new), then the others.
# Proof, before built: each project builds only through what its pinned cores offer; a change to an offered shape shows its gap first.
#   API5 the workflow (his, 2026-12-13: "that way we could have the workflow use them one by one .") ... the pipeline's steps call a project
#                                    only through its core's API: each offered piece a step it can use, one by one, its shapes the step's
#                                    contract, every call a WARP 2 link. Mapped, not built.

# ── ADDENDUM 2026-12-13 — specs through the spec compiler first (his); two gaps it showed in itself ──
# James Brooks, 2026-12-13: "like everything has to be specced first using the spec compiler". From now on a new map is a spec of the spec kind
# (kinds/spec.eg) and compiled before anything is built; the first is media/recipe.spec.eg ("spec recipe: compiled", 4 gaps: the bodies).
# Gaps found running it (open, mapped): (1) the spec kind's handler uses ../../pillar/contracts/contracts.eg, so it compiles only from Nexus,
# not from Emerge's own repository (API1: Pillar should be reached through its core); (2) open.exe on Windows builds and runs the handler
# but its output does not reach the caller (the handler run directly prints it).

# ── ADDENDUM 2026-12-13 — no FLAC in Emerge; EMG33 named Ripple (his) ──
# James Brooks, 2026-12-13: "emg33 call it ripple?" · "flac? i want nothing to do with flac. its ours for everything. emerge is first principles
# right? at every layer. think of ripple remaking applications. just that one project is proving itself. that was the first project"
#   - Ripple is EMG33's name (his). The file extension is still his to give. The id EMG33 stays in the maps as the history it was.
#   - media/flac.eg and media/tests/flac.eg removed: nothing used them (checked: no .eg in Emerge, EmergentGraphics or Emergence imports
#     flac.eg, and Ripple does not). They stay in git history at e887200. Other formats appear only as yardsticks in a benchmark, never as a part.
#   - First principles at every layer: what Emerge and its outputs are made of is ours; nothing is carried over from another format.

# ── ADDENDUM 2026-12-13 (night, mapped, not built) — finish the compiler: an updater and converter, a learning loop that prevents regression,
#    and an SDK; the glue is CRF-CIE-EG (his) ──
# James Brooks, 2026-12-13: "is it litterally baked into the encoding langauge thats supposed to be the glue. like use emerge when coding so
# you improve it as you work" · "okay but thats huge leverage. can also be javascript. used to learn also." · "im saying the compiler updating
# old code. and like mapping js to emerge and refactoring. also maybe mapping it to a spec. emerge needs a sdk. same with pillar. finish the
# compiler" · "learning loop using the sigmas and deltas to prevent regression. and hook it into the autocorrect that the emergentgraphics
# studio will use in the ide for coding with emerge." Written before building. Sharpens U1-U4 (ADDENDUM "the compiler is an updater").
#   already built, demonstrated 2026-12-13: CRF-CIE-EG is baked in as the glue — every file write is CRF-CIE-EG (rt_b_write_file, eb973df),
#     every text carries its cause (WARP 2), the form self-upgrades (encoder.upgrade). JS -> Emerge runs today: lang/cie/from_js.eg translate()
#     turned a real two-function .js into Emerge (function->fn, const->var, "a"+b->js.add, comments kept, nothing refused). A folder into
#     CRF-CIE-EG, each file its cause, one ledger crossing: lang/cie/convert.eg. The compiler is self-hosted, so coding in Emerge hardens Emerge.
#   FC1 update old code .......... the compiler, on reading an older program, upgrades it: U2 for the form is built (encoder.upgrade); extend to
#                                  the language — a renamed builtin, a changed core shape (U1, kinds/core/emerge.eg's changelog), applied on read,
#                                  each change a WARP 2 link from what it was. A stale carried.eg already refused at build (carry.eg): U1's seed.
#   FC2 js -> emerge + refactor .. from_js.translate exists (transliteration); add refactoring: the converted Emerge made idiomatic (js.add ->
#                                  + where types allow, var -> let where never reassigned, dead code dropped), each refactor a crossing with its
#                                  cause, what it cannot prove safe left as it was and named. Nexus's JavaScript is the first body (its own, his).
#   FC3 code -> spec ............. a program mapped back to a spec (kinds/spec.eg's shape) through the spec compiler: its components, their
#                                  takes/gives/fails, its relations, as a field <name> : spec file. Reverse of the spec compiler; the gaps named.
#   FC4 learning loop, prevents regression .... each conversion, refactor and update is a crossing the relational field records; sigma and delta
#                                  (0.60.907, MOD-SIGMA-DELTA) over what converted and what was refused, so the next choice reads its own history.
#                                  Its first duty is to prevent regression: a change that would undo a conversion or refactor the loop already
#                                  proved good is refused by the delta against that history, named, not silently redone. (His: "to prevent
#                                  regression.")
#   FC5 the surface -> EGX Studio autocorrect .. the learning loop is offered through the SDK as a surface EmergentGraphics Studio's IDE calls
#                                  for autocorrect while coding in Emerge: as code is typed, the loop's history suggests the fix it has learned
#                                  (the idiomatic form, the safe refactor, the non-regressing change). The IDE and the autocorrect UI are EGX's
#                                  (EmergentGraphics egx.spec / studio); Emerge offers only the surface. One intelligence behind convert,
#                                  refactor, update and autocorrect.
#   FC6 the SDK ................. Emerge gets an SDK: its core's API (emerge.spec API1-API5) made a stable, documented, versioned surface a
#                                  project builds on — the shapes it offers, pinned by the release's hash, with examples and the gaps named.
#                                  Pillar gets its own (Nexus pillar.spec: an SDK over PA1 Pillar's core). A system reaches Emerge or Pillar only
#                                  through the SDK, never its internals.
#   order (his ripple, each spec-first then the core, proven to a compiler fixed point): FC1 -> FC2 -> FC3 -> FC4 -> FC6 (SDK) -> FC5 (EGX hook).
#                                  FC5 waits on the SDK (FC6) and on EmergentGraphics' Studio. Nothing built; the core builds it, the rest receive it.
#   done, FC2 first increment (2026-12-13, standalone front-end — from_js is not in the self-hosting compiler, so no fixed-point rebuild):
#     - await stripped: Emerge is synchronous, so `await x` becomes `x` (parse.eg unary). His: "no shim. and if it isn't needed strip."
#     - async stripped where it is a function modifier: a token pre-pass drops `async` before `function`, before `(` of an arrow, and before
#       `name =>`; `async` as a property (obj.async) or key (async:) is kept, so it never eats an identifier (parse.eg _strip_async).
#     - optional chaining converted, not shimmed: a?.b / a?.[i] parse with opt and emit get(o, k, null) (null when o is null or k missing).
#     - proof: clear-glass/lite/main.js went from hard-failing at line 102 (async) to converting 15,104 chars; the remaining items come back
#       as gaps (require/import, new Map/Promise, spreads) rather than stopping — the "log failures as gaps" behavior. js tests chunks,
#       destructure, node, spec_digest all pass; the basic two-function conversion unchanged.
#     - next (FC2 continued, the "no node, no js" layer): require/import mapped to Emerge modules or dropped; new Map/new Promise (Promise
#       stripped, synchronous); object/array spreads; then FC3 refactor-in-relation-to-the-spec and FC4 the sigma/delta non-regressing loop.
#   done, FC2 second increment (2026-12-13) — modules: import / require -> Emerge `use`:
#     - ES import parsed (parse.eg): import "m" | import X from "m" | import * as X from "m" | import { a, b as c } from "m" | import X, { a }.
#       export is a no-op (top-level defs are reachable); export default binds _default.
#     - import/require mapped (emit.eg _mod_target): a local path "./m" -> use "m.eg"; a Node builtin (fs, path, crypto, os, ...) dropped (the
#       core is always there); anything else (electron, npm) a gap, named. Default/namespace -> use as X; named -> use as _mN + let a = _mN.a.
#       const x = require("./m") and const { a } = require("./m") the same. The `use` lines are gathered and written at the top (program()).
#     - proof: clear-glass/lite/main.js local requires (providers, login-state, userscripts, config, guardian-lite, logger) now `use` lines at
#       the top; gaps 19 -> 12 (electron, new Map/BrowserWindow/Promise, spreads, path.join, inline require remain). idearium index.js got past
#       its line-21 import, now stops at a class (line 243). js tests (chunks, destructure, node, spec_digest) pass.
#     - next: new Map/Set -> Emerge map/list; new Promise stripped (synchronous); object/array spreads; then classes (a factory fn + method map).
#   done, FC2 third increment (2026-12-13) — spreads and Map/Set:
#     - array spread [a, ...b, c] -> [a] + b + [c] (list+list); object spread { ...a, b } -> a + \{ b \} (map+map, right wins). emit.eg arr/obj.
#     - new Map() -> \{\}; new Set() -> []; new Set(x) -> unique(x). new Promise stays a gap (no async to strip into). emit.eg new.
#     - proof: a spread/Map/Set sample converts whole (0 gaps); clear-glass main.js gaps 12 -> 9 (electron, new BrowserWindow, path.join,
#       inline require, new Promise remain, all legitimately). js tests pass.
#     - next: classes -> a factory fn returning a map of methods (this -> self; new X -> X()); unblocks idearium index.js and OO Nexus code.
#   done, FC2 fourth increment (2026-12-13) — classes -> a factory fn:
#     - a class with no extends becomes `fn X(ctor params) \{ var self = \{\}  <constructor, this->self>  self.method = fn(..) \{..\}  return self \}`;
#       methods close over self; class fields (name = value) set self.name; async methods stripped; new X(a) -> X(a). parse.eg _class, emit.eg new.
#     - Error subclass path kept as before (err:true, throw new X). static members, getters/setters, and `extends` (other than Error) are gaps.
#     - proof: a Counter class (constructor + inc/get + new Counter(10)) converts whole (0 gaps), `this`->self, methods close over self. idearium
#       index.js advanced from the line-243 class to line 672 (class extends Gate); js tests pass; clear-glass main.js unchanged (9 gaps).
#     - next: class inheritance (extends): var self = Base(args); super(args) -> that call; methods override; then new Promise, path/crypto homes.
#   done, FC2 fifth increment (2026-12-13) — class inheritance (extends):
#     - class X extends Y -> fn X(..) \{ var self = \{\}  super(args) becomes self = Y(args)  ...  return self \}; no constructor -> self = Y();
#       methods override; new X(a) -> X(a). super.<member> is gapped (not guessed). Error subclasses unchanged. parse.eg _class, _has_super_member.
#     - proof: Animal/Dog extends converts whole (super(name) -> self = Animal(name), speak overridden, new Dog -> Dog). MILESTONE: idearium
#       index.js now converts end to end (was a hard fail at line 21 import, then line 672 extends Gate) with 40 gaps (dynamic imports etc.),
#       no hard stop. js tests pass.
#     - next: the long tail of gaps (dynamic/computed require, new Promise, path/crypto Emerge homes); then FC3 refactor-by-spec and FC4 learning.
#   done, FC2 sixth increment (2026-12-13) — new X of any class:
#     - every converted class (here or imported) is a factory fn, so new X(a) -> X(a) for any name; only JS built-ins with no Emerge value
#       (Promise, Date, RegExp, Buffer, WeakMap/Set, Proxy, typed arrays) stay gaps (emit.eg NEW_GAP). Map/Set handled above.
#     - proof: idearium index.js gaps 40 -> 3 (new Event x34 etc. now Event(...)); remaining: an npm import, an assignment-in-expression, an
#       index-taking callback. clear-glass main.js 9 -> 8. js tests pass.
#   done, FC2 seventh increment (2026-12-13) — inline require + block-body test callbacks:
#     - inline require("./m") hoists `use "m.eg" as _rN` and uses the alias; Node builtins / dynamic paths stay gaps. emit.eg _call.
#     - a block-body callback v => \{ .. return cond \} for filter/some/every/find emits the fn itself (Emerge reads its answer as truthy). emit.eg _test_cb.
#     - proof: across a 40-file Nexus sample gaps fell ~134 -> 101; clear-glass main.js 8 -> 4; idearium index.js holds at 3. js tests pass.
#     - the long tail now is mostly HIS primitive-home decisions (path.join/resolve x30, crypto.randomUUID/createHash x12 -> Emerge has no path/
#       uuid/crypto primitive; "never name a primitive, his names only") and hard/rare transforms (new Promise, assignment-in-expression, split
#       by a regular expression, dynamic require). Those wait on his call or are deferred; not guessed.
#   done, FC2 eighth increment (2026-12-13) — path.join -> native join (his: b, add the primitive, check and test):
#     - path.join(a, b, ...) -> join([a, b, ...], "/") (Emerge's own join). The literal `path.join` form (const path = require("path") is a
#       dropped Node builtin, so the name "path" is special-cased). resolve/dirname/basename/extname differ and stay named gaps, not guessed.
#     - proof: path.join(dir,"sub",name) -> join([dir, "sub", name], "/"); 40-file Nexus sample gaps 101 -> 81; js tests pass. Limitation: an
#       aliased path (const p = require("path"); p.join) is not recognised (any .join maps to array join) - noted, not fixed.
#     - remaining long tail (each a harder sub-project or his decision): path.resolve/dirname/..., crypto.createHash chain + randomUUID (needs an
#       Emerge rand primitive, his), new Promise (strip), assignment-in-expression, split by a regular expression, dynamic require.
#   done, FC2 ninth increment (2026-12-13) — the mapping field (his: "a field to make it flexible, and adaptive so its not so brittle"):
#     - emerge/lang/cie/js/mappings.eg: the JS->Emerge method mappings as DATA, keyed "Namespace.method" -> a template ($0,$1,..,$args). emit.eg
#       _method reads the field first (_fill_tpl); a new mapping is a row there, added by him or a local model through the RAID pipeline, with
#       no change to the compiler. Seeded with Math.* and path.join (moved out of the if-chain). Handlers that need more than a template (fs
#       options, callbacks, the his-decision gaps) stay in code as the fall-through.
#     - this is the write-target for the self-improving loop (his): 3b/copilot/inference (via Clear Glass Lite) propose rows for gaps; the
#       pipeline iterates; sigma/delta keep only non-regressing rows; WARP 2 makes each reversible. Claude builds the field + harness; his local
#       models drive it, so Nexus converts itself without paid models. Improves Emerge as a whole: the same field pattern serves the spec
#       compiler, the refactor, and other languages.
#     - proof: Math.floor(x)->floor(x), Math.max(p,q,r)->max(p,q,r), path.join(dir,name)->join([dir,name],"/"), all from data; js tests pass.
#   done, FC2 tenth increment (2026-12-14, his: "convert eravos canvas to eg so we can use it in emergence. like the wobblebass or field. should be
#     able to compile a lot") — what Eravos Canvas's JavaScript needed to be read:
#     - convert_tree counted a file that did not parse as clean, with 0 gaps, and wrote it empty (Eravos's field/board.js); now it is UNPARSED
#       with its why, never clean, and nothing is written for it.
#     - switch -> one if … else if chain on the value worked out once (case a: case b: share a body; the closing break dropped); a case that
#       runs on into the next, or a break before a case's end, refused by name (19 Eravos files stopped at switch: filter-svf, lfo among them).
#     - { [k]: v } -> js.kv(k, v) laid over the map (Emerge map + map); a, b and (a, b) -> a statement each, or js.last([a, b]) as a value;
#       a first line #! dropped.
#     - a parameter whose contents the function changes (a.x = 1, a[i] = v, a++) comes in as a_in, the body working on var a = a_in: Emerge
#       changes contents only through a var ("a is a parameter — change contents through a var" stopped compiling converted code).
#     - proof: js test eravos (6) passes; a converted file with switch, a computed key and the comma compiled and ran, its output Node's
#       (low mid high · 1 7) but for the one named gap (an assignment inside an expression). The other js tests as on main (destructure,
#       node and chunks each carry failures from before: classes and path.join now convert, async is stripped).
#   done, FC2 eleventh increment (2026-12-14) — a function passed inside ( ), [ ] or { }:
#     - Emerge reads no statement's end inside brackets (a newline there is a space), so OrganismFactory.reg("x", function (view) { … }) stopped
#       compiling at its second line: 220 of the 282 compile failures over Eravos's converted files. Now such a function is written before its
#       statement as let _fN = fn(…) { … } and named where it was; one that is a statement's whole value (var g = function …, return …) stays
#       there, so it can call itself. An else if whose test hoisted one stays an else { if … }.
#     - proof: js test eravos 8 of 8.
#   done, FC2 twelfth increment (2026-12-14) — window, JavaScript's one global object:
#     - Eravos hangs what each file gives on window (window.ContentPacks 150 times, MusicTheory 73, MusicParts 46, Kernel 38 …): window and
#       globalThis are js.globals(), one map for the whole program; window.X = v is js.global_set("X", v); window.X.y = v works out window.X
#       into a var first and changes it there (the same map). 58 converted Eravos files stopped compiling at "window" is not defined.
#     - proof: js test eravos 9 of 9; window.Parts hung at the top, an (function (global) { … })(window) reading and adding to it: compiled,
#       ran, printed 3 4 as a browser does.
#   done, FC2 thirteenth increment (2026-12-14) — Math, a key written twice, Emerge's own words:
#     - Math.sin cos tan exp log log2 log10 pow tanh atan atan2 asin hypot sign imul random: rows in mappings.eg (the field), each through js.eg to
#       lang/core/math.eg (fdlibm: V8's answers bit for bit); a row naming js. brings js.eg's use line. Math.PI E SQRT2 SQRT1_2 LN2 LN10 LOG2E
#       LOG10E as V8 has them. 54 converted Eravos files stopped at "Math" is not defined.
#     - { a: 1, a: 2 }: the last kept, as JavaScript does (Emerge refuses a map with a key twice; 30 files).
#     - state gap send emit wire spawn component door record promote renamed with _ when used as names (26 files).
#     - proof: js test eravos 12 of 12; a converted function of sin, PI, pow, log, tanh, hypot and a doubled key printed what Node printed,
#       every digit.
#   done, FC3 (2026-12-14, his: "no shims. no js. nothing but emerge", no noise) — math rehomed to real Emerge (no risky runtime rebuild):
#     - the math mappings (Math.sin/cos/tan/exp/log/log2/log10/pow/tanh/atan/atan2/asin/hypot/sign/imul) point at <emerge>/math.eg (Emerge's own
#       math, which js.sin only forwarded to), not the js shim. The output imports use "<emerge>/math.eg" as math (emit.eg _uses_math; from_js).
#     - Math.sin(x)+Math.cos(y) -> js.add(math.sin(..), math.cos(..)); the math is Emerge, no js.sin. js tests pass (chunks, destructure, node,
#       spec_digest, eravos). The math shim is gone with no native-runtime change and no fixed-point rebuild (safe).
#     - still js (the irreducible JS-compat layer, honest): js.add (ambiguous +), js.host (undeclared globals), js.typeof, js.s (JS stringify),
#       js.finite/is_int. Removing those means NATIVE Emerge primitives (a runtime change + self-hosting fixed-point rebuild) - the deepest
#       layer, not done here (too risky at depleted context); the next real compiler step toward zero js.
#   FC3 (2026-12-14) — concat / includes native where the receiver type proves it:
#     - the method emitter now keeps the receiver's type (rx = ex(f.o)): Array.concat on a known list -> (r + arg); includes on a known list ->
#       has(r, x); includes on a known string -> (find_text(r, x) >= 0). An untyped receiver keeps js.concat/js.includes (not guessed). emit.eg.
#     - "hello".includes("ell") -> (find_text("hello", "ell") >= 0), native. js tests pass. Another shim stripped where the type is proven.
#   FC3 (2026-12-14) — const type tracking so the native strips fire on real code, not just literals:
#     - the emitter remembers a const's type from its literal init (array->list, object->map, string/template->str, number->num) in _types;
#       a name's type is read from there (emit.eg name case, var-decl). So x.includes/x.concat/x+y go native when x is a known-typed const.
#     - const a=[1,2]; a.includes(2) -> has(a, 2); a.concat([4]) -> (a + [4]); const s="h"; s.includes("e") -> (find_text(s,"e")>=0); "x"+s ->
#       ("x" + s). All native, the js shim gone on named vars. js tests pass (incl. eravos). Limitation (said, not guessed): flat scope, const
#       literals only; an untyped or reassigned name stays "any" and keeps the shim. The before/after diff is the check (his).
#   FC3 (2026-12-14) — js.s removed entirely: it is exactly Emerge's str (verified: str(null)="null", str("x")="x", str(5)="5", str([1,2])=
#     "[1, 2]" = js.s's own behaviour, string passthrough and null guard included). All 7 uses (String(), toString(), template interpolation,
#     throw) now emit native str(). js tests pass. One whole shim gone, provably equivalent.
#   FC3 (2026-12-14) — Object.entries -> native map(keys(m), fn(k) = [k, m[k]]); js.entries gone. js tests pass.
#   FC3 floor reached (his: do the shims). Stripped, all provably equivalent: +, Object.assign, Math (-> real math.eg), concat/includes (by
#     receiver type), const type tracking (so strips fire on named vars), js.s (-> str), Object.entries. The js.* that REMAIN are the irreducible
#     JS-compat boundary - they encode JS semantics that differ from Emerge or need a language feature Emerge lacks, so they cannot be "native"
#     without changing Emerge itself: js.t (JS truthiness: 0/""/NaN falsy), js.typeof (JS type strings), js.host/globals (JS global object),
#     js.either/both/nn/pick (|| && ?? ?: as VALUES - Emerge has no ternary), js.slice_ (negative indices), js.sort_ (JS default compare),
#     the indexed callbacks (map/filter with the index - Emerge's take only the value), regex (real ../regex.eg, but js wraps its string-vs-regex
#     dispatch). Each is honest Emerge code; "js" is only its alias. True zero-js here needs Emerge to grow those as native primitives/features
#     (a runtime + language change), the deepest layer - the real next step, not faked.
#   FC3 (2026-12-14) — js.t (JS truthiness) stripped where the type proves the Emerge form: a num operand -> (x != 0), a string -> (x != ""),
#     native, no shim; an unknown type keeps js.t (JS truthiness is a JS concept, not Emerge's). if(n)->if(n != 0), while(s)->while(s != "").
#     list/map NOT done: JS treats an empty array/object as truthy, so (len>0) would be a guess - left as js.t, not guessed. js tests pass.
#     So: each shim now falls as the type becomes known. The floor moves down as type inference improves; the irreducible core (unknown-type
#     truthiness, typeof comparisons, globals, ternary-as-value, regex dispatch, indexed callbacks) needs richer inference or Emerge language
#     features - his call on JS-vs-Emerge semantics where they differ.
#   FC3 (2026-12-14, his: "I want it mine. Zero js") — JS truthiness replaced by Emerge's own truth, in pure Emerge:
#     - new module emerge/lang/core/truth.eg: fn t(x) = x != null and x != false. HIS rule, not JavaScript's: only null and false are false;
#       0, "", [], {} are TRUE (JS makes 0/"" false). x read once, so a condition that calls a function calls it once. Name his to set (§16.8).
#     - every condition now emits truth.t(...) (emit.eg cond_, _truth; the old js.t and the earlier JS num/str != cases removed). The output
#       imports use "<emerge>/truth.eg" as truth (like <emerge>/math.eg), real Emerge, no js. if(x)->if truth.t(x); while(f())->truth.t((f)())
#       single eval; !flag->not truth.t(..); if(0)->truth.t(0) is TRUE (his rule). js tests pass (incl eravos). js.t is gone - the most
#       pervasive shim, now his Emerge semantics. Converted code now follows Emerge's truth, not JS's (his explicit choice).
#   FC3 (2026-12-14) — js.add gone: the ambiguous + emits raw Emerge (a + b) - his + (string+any, num+num, list+list), not JS's coercing +.
#     Emerge's + errors loudly on a real type mismatch (never silent), so WARP 2 catches any break. js tests pass. js.typeof left on purpose:
#     type_of returns "num"/"map" not "number"/"object", so mapping it would silently break typeof-string comparisons - needs the compared
#     strings mapped too (a follow-up), not a silent strip.
#   FC3 (2026-12-14, his: "Ternary feature", "I want it mine. Zero js") — ||, &&, ??, ?: as values -> Emerge logic.eg, no js, no language change:
#     - new emerge/lang/core/logic.eg: either/both/nn/pick, using truth.eg (his truth) and a thunk for the second operand so short-circuit is
#       kept (b evaluated only when needed) - exactly the operators' semantics. The converter emits logic.either/both/nn/pick (emit.eg _logic,
#       lines ~650/652), importing <emerge>/logic.eg. x||y -> logic.either(x, fn()=y); f()&&g() -> logic.both((f)(), fn()=(g)()) (f once, g lazy).
#     - this is the "ternary feature" delivered by desugaring to a pure-Emerge helper, NOT a compiler-core language change - same zero-js result,
#       no parser/codegen change, no fixed-point rebuild, no risk. js.either/both/nn/pick gone from the output. js tests pass (incl eravos).
#   FC3 (2026-12-14, his: "Tackle js.host (globals)", "I want it mine. Zero js") — undeclared globals -> Emerge globals.eg, no js:
#     - new emerge/lang/core/globals.eg: one shared map (_g), all()/set/host - JS's global object (window/globalThis) in pure Emerge, a singleton
#       shared across importers as the global object is. Converter: js.host/globals/global_set -> globals.host/all/set (emit.eg _globals), importing
#       <emerge>/globals.eg. SomeGlobal.x -> globals.host("SomeGlobal").x; window.foo=1 -> globals.set("foo",1); window -> globals.all().
#     - js.typeof_host (typeof X for an undeclared name) still routes through js - part of the typeof follow-up (needs the type-string map). js tests pass.
#   FC3 (2026-12-14, his: "I want it mine. Zero js", "finish the compiler") — typeof as a value -> Emerge types.eg, no js:
#     - new emerge/lang/core/types.eg: of(x)/host(k), built on native type_of, giving back the word converted code tests for ("number","object",
#       "function",...). Converter emits types.of/host (emit.eg _typ, helper renamed from _types to avoid the const-type map), importing <emerge>/types.eg.
#       typeof foo == "function" -> types.host("foo") == "function". typeof/typeof_host js shims gone.
#     - NOTE the words are still JS's vocabulary ("number"/"object"); to make the tests fully his, rewrite types.of(x)=="number" to type_of(x)=="num" - a follow-up.
#   FC3 state: the pervasive js shims are now his Emerge - truth.eg, logic.eg, globals.eg, types.eg, math (math.eg), str. What remains in js.eg is the
#   narrow tail: slice_ negatives, sort_, a few indexed callbacks, path/regex adapters. js tests pass (chunks, destructure, node, spec_digest, eravos).
# ── CORRECTION 2026-12-14 (his: "do fc3, you said you did it earlier") — the 2026-12-14 strips were FC2, not FC3 ──
# The 2026-12-14 work logged above as "FC3" (truth.eg, logic.eg, globals.eg, types.eg; the + / math / str strips) is FC2's refactor layer
# (js -> emerge made idiomatic and HIS, zero pervasive js), not FC3. Per this spec's own order (line ~251): FC2 = js->emerge + refactor;
# FC3 = code->spec (a program mapped back to a spec through the spec compiler). FC3 is NOT built and does not run from this language repo:
# the spec kind, the spec compiler (SE11) and the relational field (field/field.eg) are built in Nexus. Quickest path (his framework, least
# tokens): the mechanical js tail goes to the 3bs (run the JS through them); FC3/FC4 run on Nexus's existing spec compiler + relational field +
# the 3b loop, not rebuilt here. FC2 refactor-to-his-Emerge is the done increment.
# ── FC3 BUILT 2026-12-14 (his: "Fc3 ... build it. Build it") — code -> spec, the backward leg of bidirectional causal chaining ──
# emerge/lang/cie/to_spec.eg: reads a file's AST (the converter's own parser, P.program) and names its components (each top-level function or
# const-function: its takes = parameters, its gives = value|nothing), its plain fields, what it uses (imports), and the gaps the converter could
# not read. spec_text() writes it as `field <name> : spec { box <c> : component { takes gives } ... }`. This is the REVERSE of the spec compiler
# (FC2/from_js is the forward leg: spec/js -> code). Proven on the real idearium/index.js: 26 components extracted (every gate + IdeaOS + storage),
# 10 uses. NOT yet: running the extracted spec back through Nexus's spec compiler (the proof loop), inner gaps surfaced at the spec level, and
# relations (what each component calls, the interstitial field). FC3 composes what exists (the AST; Nexus's code-intel/decls + decompose would
# deepen it) rather than a new engine. Both legs of the chain now exist in the compiler: from_js (forward) and to_spec (backward).
# ── FC2 mapping decisions (his, 2026-12-14: "yes do them and get to work") — path + fs closed deterministically in the field ──
#   path.* -> new emerge/lang/core/path.eg (dirname, basename, extname, resolve) — his path capability, mapped in mappings.eg (path.dirname etc.),
#     brought in with use <emerge>/path.eg (emit _uses_path, like _uses_math). fs.* -> native primitives, pure templates, no module: readFileSync
#     -> read_file, writeFileSync -> write_file, existsSync -> path_exists, mkdirSync -> make_dir, readdirSync -> list_dir, renameSync -> move_path.
#   proof: a path/fs sample -> 0 gaps; crash-prompt.js 14 -> 10 gaps. js tests pass. STILL open (next): new Date (constructor), new Promise (strip,
#   async), inline require/createRequire, regex (RegExp/split/replace), block-body array callbacks, crypto.createHash chains.
# ── DONE 2026-12-14 (his: "get them done") — the two portfolio pieces finished ──
#   Debugger complete: lexer recovery extended to unterminated template and unterminated regex (lex.eg: gaptok + resync, no return ok:false left in
#     the token loop). With parser + lexer recovery, NOTHING common hard-fails: every error (unknown char, unterminated string/template/regex,
#     unparseable statement) becomes an in-place gap and the rest converts. Proven on bad-template/bad-regex files; js tests pass.
#   FC3 relations: to_spec.eg now extracts each component's calls (the interstitial field, filtered to other components in the same program).
#     Proven: low<-mid<-high resolves exactly; real idearium/index.js: IdeaOS -> [loadDB, saveDB, _getLattice], loadDB -> [ensureDataDir, freshDB,
#     readLegacyFlatFile]. A spec now carries components (takes/gives/calls), fields, uses, gaps. Both legs of bidirectional causal chaining, solid.
# ── ADDENDUM 2026-12-14 (MAPPED, not built) — delta-replay sync replaces rsync (his, first-principles) ──
# James Brooks, 2026-12-14: "what if we used the sigmas and deltas to only send the deviations between each file ... instead of using fucking
# rsync" · "Iderium ran like shit with that rsync" · "add that to the list". rsync is blind: with two blobs and no history it must REDISCOVER the
# diff by rolling-checksum scanning - expensive, and why Idearium's sync dragged. Emerge never loses the diff: every write is a WARP 2 crossing,
# the delta captured at write time (sigma = deviation, delta = gap), each piece hash-pinned (CRF-CIE-EG). So sync = replay the crossing chain B is
# missing (from B's hash -> A's hash), apply in order, verify the landing hash. Event-sourced sync: ship the recorded deltas, never scan. This is
# W7 propagation (a change ripples across the layers: Emerge core -> EGX -> Emergence, each applying its crossing, not re-diffing). Boundary (first
# principles too): it needs the write path owned (every change through CRF-CIE-EG so the delta is captured); a foreign blob with no ledger still
# needs rsync-style scanning. For Emerge's own layers (Emerge, EGX, Pillar, outputs) the ledger always exists, so they never need rsync.
# Where it fixes a real cost: checked 2026-12-14 — Idearium has NO literal rsync (the grep hits were readdirSync/readFileSync). The cost is the
# same pattern in spirit: Idearium re-reads directories and files in full, synchronously, over and over (readdirSync/readFileSync in its api paths),
# rediscovering state instead of replaying recorded deltas. Replace those re-scans with delta-replay over its node ledger.

## ADDENDUM 2026-12-15 — what expands Emerge is added to Emerge (his law)
# James Brooks, 2026-12-15: "like anything additive or expands emerge i want added to emerge." · "like i added the sigmas and deltas for
# ripples predictive algorithm"
# The law: an addition made for one build (Ripple, the Studio, EGX, anything) that expands what Emerge can do is lifted into Emerge, so every
# later build gets it from the core instead of rewriting it. The build keeps using it, now from Emerge. Applied the same day: effects, the
# regression gate inside the crossing, and sigma/delta measured by default (crwf.spec ADDENDUM 2026-12-15).
# His example, context only (his, 2026-12-15: "it was just context"): Ripple's sigmas and deltas (media/emg33.eg, EMG33c) are the kind of
#   addition this law means; lifting them is not asked.

# ── ADDENDUM 2026-12-16 (MAPPED, not built) — one shape of core at every level: foundation, address, nest, database, events, archive (his) ──
# James Brooks, 2026-12-16: "i was thinking of each systemis its core which would be a world file in emerge." · "like the core is the
#   compartment/ world in emerge. and a compressed archive of nested files" · "each module connects to its core file using its adaptive and
#   nested database. identicle to the system core, but will connect to the main system when connected." · "no more having to rewire if something
#   needs to move. components become dumb, and bundles of its primitives to define the shape of the field. crwf each component. each component
#   understands when its been acceessed. events for each capability." · "bascially the core holds the complexity. everything builds from the
#   core, the core is the foundation, the smallest amound of code that can't change, without changing the whole sytem. the system adapts from
#   the core"
# First use, and the whole order with its proofs: Nexus docs/2026-12-16-raid-one-core.spec.eg (compiled). Emerge's part of it, the general part,
# with nothing about RAID in it (it expands RB2 and "every level built the same", 2026-12-13, above):
#   K1 foundation ... a core's fingerprint covers only its kind, primitives, constraints and way in; what grows (database, ledger, nested
#                     files) is outside it, so a system adapts and its foundation stays the same.
#   K2 address ...... a thing is reached by its core id; the core alone knows where it is. Run 2026-12-16 against Nexus raid/core/field.eg: a
#                     module moved and hooked in again answers ok and its word keeps the old place (hook_in returns early on an equal hash).
#   K3 nest ......... a module's core joins the core above it and runs alone without it. Same run: discover joins every core flat to the root.
#   K4 database ..... Studio/database.eg made general and part of a core: its indexes and tables from the spec, rows by crossings.
#   K5 events ....... every use of a component's capability one crossing, read by WARP and the relational field alike. Same run: reading a
#                     module's word wrote 0 entries. The cost of an entry is to be measured before it is on for every function.
#   K6 archive ...... a core closed into one compressed file, opened only where asked. carry.eg nests and does not compress; no general
#                     compressor in Emerge was found. The last step: nothing before it waits on it.
# The coder's readings, his to correct: "can't change" is the foundation's fingerprint, not the whole file (the same core also holds a database
#   that grows); a core is worked on unfolded, as files on disk, and closed into the archive to ship or keep.
# Order: K2 and K3 first (raid/core/field.eg's general part comes down into kinds/core and is corrected there), then K1, K4, K5, K6.

# ── ADDENDUM 2026-12-16 (b) (MAPPED, not built) — recursive modularity: every core sovereign, connected by its pulse, measuring itself (his) ──
# James Brooks, 2026-12-16: "im needing recursive modularity. the core is build for each module with the ability to be soveegn of its core
#   system. everything nests when connected to the main core." · "runtime behavior, benchmark, self-optimizing, self-diagnosing possibly,
#   self-improving, tracks change, regression gate, friction detection for integration, branching with the what ifs, if thens for a certain
#   devaition. etc so agnostic." · "each core can interconnected automatically, using a heartbeat and pulse to emit a packet of data, a micro eg
#   file that can be detected be other cores to interconnect automatically? just an idea."
# Expands K1-K6 above; the whole order and each proof: Nexus docs/2026-12-16-raid-one-core.spec.eg (parts pulse, measure, branch, improve).
#   K7 pulse ........ kinds/pulse.eg's packet becomes a micro .eg box: core id, place, fingerprint, takes, gives. Heard, proven, judged by the
#                     hearing core's constraints, then joined. Tried 2026-12-16 on three throwaway programs (Windows): 323 bytes a packet, two
#                     joined and matched by takes and gives, a false fingerprint refused. A fingerprint proves the file is what the packet
#                     says, not that the sender is trusted: the constraints decide that. This machine only; one hearer per port.
#   K8 measure ...... sigma_delta.eg, relationship.eg and regression.eg reached by every core through its spec's settings, one instrument for
#                     everything; nothing in them names what is measured. Idearium's are read for their ideas, not copied.
#   K9 branch ....... a deviation past its band opens a branch: if-then where the spec answers it, what-if where it does not; a forked core,
#                     the original untouched, and a way back.
#   K10 improve ..... kept only when no worse anywhere and better somewhere; a link in the lineage that can be undone.
# The coder's line, his to confirm: a core may change what grows by itself; never its foundation or the gate that judges its changes.
# Order: K2, K3, then K7 (what moves and nests can then announce itself), K1, K4, K5, K8, K9, K10, K6.

# ── ADDENDUM 2026-12-16 (c) (MAPPED, not built) — the core alone has its own spec: emerge/spec/core.spec.eg (his) ──
# James Brooks, 2026-12-16: "i am only talking about the core. not the pipeline. nothing else. the fucking core that each system will have, and
#   each module" · "just the fingerprint in the packet." · "like i want to be able to drag a folder with the module to anew system and have it do
#   the same."
# Newer than (a) and (b) where they differ: the packet is the fingerprint and nothing else (K7 had place, takes and gives in it); a core's data
#   is its own and is asked for, never opened by another (K4); a core is one folder that can be dragged. The RAID spec waits on this one.

# ── ADDENDUM 2026-12-16 (d) (MAPPED, not built) — the core's database, corrected in emerge/spec/core.spec.eg (his) ──
# James Brooks, 2026-12-16: "they integrate. the database has a table for events. component registry, relationships between the entire module,
#   and the larger system (if connected). i already said all of this today. look back"
# Every core has its own database with the same tables (registry, relationships, events, history, its data). Connected, they integrate and are
#   read as one; each row stays in the core it belongs to. Corrects (c), which said only that a core's data is asked for.

# ── ADDENDUM 2026-12-16 (e) (BUILT) — the default core (his) ──
# James Brooks, 2026-12-16: "the core is built, as a bundle of its primitives, and their primitives, one by one from the bottom up. yes update the
#   emerge core" · "just make the emerge core the default. or just build a default generic core." · "include all the files the encoder needs"
# Spec, part by part with what is built: emerge/spec/core.spec.eg (replaces (a) to (d) where they differ). Code: lang/cie/core/, carried by the
#   compiler as <core>/; lang/cie/world.eg (causes, one beginning); lang/native/lower.eg and emerge.eg (a core builds with its own crf-cie-eg/).
#   The empty core: core/. Genesis asks every new system for this shape. Tests: lang/cie/test/core.test.eg. A program with no core is unchanged.

# ── ADDENDUM 2026-12-16 (f) (BUILT) — what the core asked of the compiler, and the core as it is now (his) ──
# James Brooks, 2026-12-16: "remember nothing hardcoded" · "only the core needs the encore. the encoder is the binds it all together. my replacement
#   to utf-8" · "i don't want ports. the core is the executable." · "only whats needed should be runnning. relational fields generate as
#   interactions happen" · "each database is broken down by each table, then each table is a bundle of each entry/line." · "file hash linked to warp 2"
# emerge/spec/core.spec.eg has each part, what is open, and what each lens of his framework read and what it measured.
# rt.eg: a slice of plain text no longer counts its letters; region_end lets go of the number buffer and the last error when they were made in
#   the region (a program that ran long ended at about 400 asks). box.eg, ledger.eg, ledger_v2.eg, ledger_eg.eg: lists grown in place; every hash
#   is what it was. Tests: every suite as before, core.test.eg 8 of 8.
# append_file onto a CRF-CIE-EG file (crf-cie-eg.spec's open box, closed 2026-12-16): the text joins the file, its relations kept, one proof of the
#   whole; what was there is proven first. Until now the file could not be read again (found building EGX). write_file.test.eg 6 of 6.
# program_path() (2026-12-16): where the program that runs is. A core asked from another folder looked through that whole folder for its parts; now it
#   looks where it lives. A file that cannot be read says which file; core.exe says what the compiler said. Found building the Studio in Emergence.

# ── ADDENDUM 2026-12-16 (g) — the folder a core is in, as a field: what is moved into it is an event (his) ──
# James Brooks, 2026-12-16: "what if we used the folder the core is in as a field and any files moved inside isan event so it can detect new files
#   automatically added to the folder and added to the database automatically and integrated. what if we use the data modified folder metadata as a
#   event to detect new files dropped in the folder." · "if the database tracks the relationships between everything the facet that theyre nested,
#   would mean they probably dont need uuids in the actual file." · "like it want it as simple as possible and automatic"
#   FF1 modified_ms(path) .. when a file or a folder was last changed, whole milliseconds as now_ms; 0 where nothing is. A folder's changes when
#                  something is put in it, taken out or renamed (the system's own number), so one number says whether to look inside.
#   FF2 the watch ..... lang/cie/core/tree/watch.eg. Each beat a running core reads that number of each of its folders, and of each of its files; only a
#                  folder whose number changed is listed. The encoder, the databases and what is built are not watched.
#   FF3 the events .... came, left, changed: each in the ledger with the file and its hash, its cause "the folder"; WARP 2 goes on from them. A core
#                  that was not running finds the same when it opens, by the hashes it holds.
#   FF4 integrated .... core live <emerge.exe> <dir>: the core kept running. At came, left or changed of a .eg file it writes what it holds and ends; it
#                  is built again from what is there and goes on from what it held. One that does not build: the program before it goes on, and why is a gap.
#                  A component or a function dropped in loose gets the folder of its name.
#   FF5 a place is an identity .. a table's entry has an id and no uuid: the uuid is its place (database, table, id), hashed, and is worked out when
#                  wanted. A core keeps its uuid, made for it: it is the one thing that is carried away from its place. box.eg reads an entry or an
#                  ask with no uuid; every other field without one is refused as before.
#   Built 2026-12-16: modified_ms, the watch, live, entries with no uuid. Found on the way and mended: a component's file written plain was made CRF-CIE-EG
#                  by the bundler, so the next change by an ordinary editor broke its proof; it stays in the form it was in. One file that does not
#                  read no longer ends the core. Trial: a component dropped in, changed, broken and put right while its core ran, 5, 55, 105, 155 held.
#                  core.test.eg 9 of 9; every other suite as before.
#   Not yet ....... a module copied by hand beside itself (one uuid twice) is refused, not given a new one; the ledger's own entries still carry theirs.

# ── ADDENDUM 2026-12-16 (h) (UP1 to UP5 BUILT; UP6, UP7 in the canvas) — the update server, its data packet the one way a change travels (his) ──
# James Brooks, 2026-12-16: "you can hook more into the update server. maybe that data packet." · "every and all causes to each and all effects." ·
#   "the propograting for the core and sdk updates in the about section in the settings. like hooks into the core and the versioning automatically." ·
#   "like each sdk hooks into each end point. which would be the canvas core."
# From: his Update Server (Projects/3-Library/Update Server/update-system.zip): update-service.js, update-client.js, event-contract.js,
#   handshake-registry.js, update-protocol.schema.json. Its rules and its names are kept; WebRTC is not (no ports: "the core is the executable").
#   Code: lang/cie/update/ (the folder's name and its file names are the coder's, to confirm).
#   UP1 the packet .... an envelope: location hs://<project>/<connection>/<uuid>, request_id, hash (of the payload), event, payload, correlation_id,
#                  at. Refused: a hash that is not its payload's, a place that did not shake hands. One request_id is acted on once.
#   UP2 the manifest .. project, version, revision (goes up by one at each publish, whatever the version), parent, channel (stable, beta, canary, dev), kind
#                  (full, diff), summary, cause, files: each its path, its hash and its size, rollback_of. The hash is checked before anything is put in.
#   UP3 the server .... the only source; a client never publishes to it. A folder: each revision a packet, each file's content once, by its hash. publish
#                  takes what the folder of an SDK holds now and finds by hash what changed; nothing changed is no revision.
#   UP4 the client .... asks what is after its own revision and takes every one in order (his server sent the latest only: a diff after a diff missed was
#                  lost). Each is checked whole, kept aside, then put in; one that fails leaves everything as it was. Answers: applied, failed,
#                  rejected-checksum, rejected-stale.
#   UP5 going back .... a new revision that is the old one again, rollback_of saying which. The number never goes down.
#   UP6 the hooks ..... the canvas core is the end point: it has one hook for each SDK (Emerge, EGX, Pillar), and each SDK is a project of the server. What is
#                  applied is an event of the core, its cause the manifest's id, so WARP 2 goes from the change in an SDK to all it did in the canvas.
#   UP7 staged ........ nothing leaves until it is pushed: a change held is shown, and is sent by the one act that sends it.
# Proof before it is called built: lang/cie/test/update.test.eg: a publish, a diff, a client three behind, a file altered on the way, a duplicate, a
#   failure half way put back, a rollback, and the same on a second channel apart.
#   Built 2026-12-16: UP1 to UP5, update.test.eg 9 of 9. A file the hand changed is kept aside before it is replaced, and said. Not yet: a server that is
#                  not a folder this computer can reach (another computer needs it served or copied); packets carry no signature, only their hash.
#   Found 2026-12-16: uid() and random() give every run of a program, and every test block, the same row of values; two packets of one moment had one id
#                  (6 runs of 25 failed). An id is now made from what it names. 11 of 11, 100 runs of 100.

# ── ADDENDUM 2026-12-16 (i) — what if, kept (BR1 to BR5), and one core (OC1 to OC3) (his) ──
# James Brooks, 2026-12-16: "Branch: what-if works, but nothing yet compares the result and keeps the better one. finish that real quick." ·
#   "consolidate one core."
#   BR1 the word ...... <name>.exe whatif <Component.takes> [<ask.eg>] [<Component.takes> [<ask.eg>] ...]: one answer, or several to choose from. Asked of a
#                  running core it goes as one packet, as an ask does.
#   BR2 tried ......... each in the world as it is now, then put back whole: state, tables, what was learned, the chain. The next begins from the same place.
#   BR3 compared ...... by instruments there already, none new: refused, gaps and errors counted; the cost of soft constraints that gave way; for each component
#                  with a band, delta, then sigma where delta is the same (lang/cie/sigma_delta.eg). Nothing is weighed that the core did not declare.
#   BR4 kept .......... only if nothing is worse than leaving it as it is, and something is better. Of those, the one left with the least delta, then the least
#                  sigma, then the first said. It is then asked for real, so it crosses to other cores and is written as any ask is. Nothing better, or nothing
#                  declared to tell by: none is kept, and the answer says why (an unknown is not a pass).
#   BR5 remembered .... one event for each tried (whatif), with what it measured; then promote or promotion_refused. The promote names the try that it
#                  chose as its cause, and all the kept one did names the promote: traced back, an effect says why it was chosen.
#   Not in it ......... a handler that writes a file, or prints, does so while it is tried too: the world is put back, the disk is not. What another running core
#                  would do with it is not tried: it is not asked until one is kept.
#   OC1 one core ...... lang/cie/core/ is Emerge's core. emerge/core/*.js (2026-10-05) was the first one; its field,
#                  constraints, transitions, gaps and chained history are field/field.eg, world.eg and the ledger now. Nothing in Emerge reads the rest of it
#                  (observation, lens, level, budget, seed, admit) but each other and its own test.
#   OC2 kept .......... constraint.js, which the JS interpreter (stage 0) reads, goes beside it: lang/constraint.js. The rest, its test and its spec go to
#                  emerge/_archive/superseded-2026-12-16/core-js/, whole. Nothing is deleted.
#   OC3 not touched ... the default core (core/) and a core's own crf-cie-eg/ are made from this one, not a second one. Programs Nexus carries hold their own copies.
# Proof before it is called built: core.test.eg (compared: better, worse, the same, nothing declared) and a core that runs: two tried, the better kept, the
#   one dropped left no trace in its state, its causes traced back; the compiler at its fixed point; every suite as it was.
# ## ADDENDUM 2026-12-16 (j) — a held file is waited for (HF1)
# Found by a trial that asked one running core some hundred times (Nexus raid/pipeline/small.trial.eg): "cannot append to ... ledger.now.eg", and the core ended.
#   Windows lets another program (a virus check, a backup, a reader) hold a file for a moment; the core took the first no as the last.
#   HF1 waited for .... what is to be put on disk is tried again until it is, or until the core's own held_ms has passed (2000 when it says none). Only then is it
#                  an error, the same one as before. Nothing is lost while it waits: the entries are still the core's. lang/cie/core/database/held.eg.
# Proof before it is called built: a core whose ledger is held for half a second goes on, and one whose ledger is held for good still says so.
# ADDENDUM 2026-12-16 (RT1) — a text with one letter that is not ASCII is read as fast as any other.
# James Brooks, with COS frozen: "Okay. I need this fixed right now." Measured: reading 40,000 letters one at a time took 4 ms, and 4,785 ms with one
# dash anywhere in them: rt_cp_off counted from the start of the text for every slice (the ASCII case was fixed this morning; every file of his has
# a dash or a dot in it). In Nexus a 43 KB record took 13.7 s to read and 65 s to be written by Versionium, past its 30 s limit, with COS frozen.
# Now the runtime keeps the place it last found (the text, the letter, the byte) and goes on from there, forward or back, whichever way is nearer.
# The place is forgotten at region_end, the only time a text moves or its memory is used again. Same answers, for every place in every text.
# Proof: the walk timed again; every slice of a mixed text compared with its letters taken by split, forward, backward and out of order, and after a
#   region ended; the compiler rebuilt by itself three times the same.
# RT1 BUILT 2026-12-16: 4,785 ms -> 1 ms; letters.test.eg 5/5; the compiler rebuilt by itself the same from the second on (the first was made with the old runtime).

# ── ADDENDUM 2026-12-20 (SK1 to SK6) — the SDKs and their versions: Emerge, Pillar, EGX, each a release every project names by version (his) ──
# James Brooks, 2026-12-20: "emerge has things in it that need to go to go to pillar, emergent graphics and emergence need to use emerge sdk. they all need to be using emerge sdk
#   with ther version. they update from the compiler or from github. then emergence has pillar and emerge and emergent graphics sdk" · the same message: "okay emergence needs to
#   have an sdk i feel like. look at eravos canvas." Makes FC6 (the SDK) concrete and gives UP3 its second source. Emergence's part: Emergence spec/emergence.map.spec EMG105.
# FOUND (measured 2026-12-20 18:50):
#   Emergence names Emerge by the compiler's hash and a path to a sibling folder (../Emerge/emerge/lang/native/bin, f8d9edff, behind the release d08b446c of 12-19 20:27) and 80 EGX
#     files the same way (21 behind or gone). EGX names no Emerge at all: README.eg builds with "emerge apps/play.eg --target windows -o build/egx.exe", whichever emerge is found.
#   Pillar is HorrisEllis/Pillar (its clone is Nexus/pillar, pillar.core.eg); no project takes it: Emergence's contract.eg names core/pillar and the folder does not exist.
#   GitHub: HorrisEllis/Emerge, EmergentGraphics, Pillar, Emergence exist; none has a release. UP1 to UP5 are built and a server is a folder this computer reaches (UP "Not yet").
#   In Emerge and not the language: audio/ (delay-line, ensemble-core, env-adsr, filter-svf, lfo and the rest: sound parts), media/ (Ripple, any.eg, recipe), emerge/field (12:
#     causal, gates.census, narrow, process ...), and JavaScript from before the language: emerge/siso, llm (ollama.js), observe, lib, schemas, template, node_modules, bench.
#   SK1 an SDK is a release ..... Emerge, Pillar and EGX each publish a version: a UP2 manifest (project, version, revision, channel, each file by its hash). Emerge's SDK is the
#                                  compiler, the runtime (lang/cie), the core maker and the cores it lays (core/default, model, audio) and kinds; nothing else. Pillar's is its
#                                  components (Nexus pillar.spec FC6). EGX's is egx/.
#   SK2 named by version ......... each project's core names the SDKs it is built with, each by version and its files' hashes, never by a path to another project's folder:
#                                  EGX names Emerge (and Pillar when it uses a part); Pillar names Emerge; Emergence names Emerge, EGX and Pillar. A build refuses an SDK whose
#                                  files are not the hashes its version says.
#   SK3 two sources .............. a version is taken from the compiler (Emerge's own build publishes it to the update server on this machine, UP3) or from GitHub (the release of
#                                  HorrisEllis/<project> at the version's tag, its files the same hashes). Either way the same version is the same bytes; where it came from is
#                                  said in the core's ledger.
#   SK4 taking a version ......... UP4: what is after the project's version is taken in order, checked whole, put in or nothing; the project's core says what changed (WARP 2:
#                                  the change in an SDK to all it did in the project).
#   SK5 what leaves Emerge ....... for Pillar: audio/ and media/ (components built with the language, not the language), each to Pillar's components with its tests, Emerge's
#                                  builds and Emergence's pins pointed at Pillar's version. emerge/field is read first (whether it is the language's or a component). The
#                                  JavaScript is not Pillar's (no JavaScript): named for his yes to archive, never deleted.
#   SK6 one at a time ............ the move is one folder at a time, each proved by the compiler rebuilding itself the same and every test that used it passing, Emerge first and
#                                  then Nexus the same day.
# PROOF ASKED: EGX built by the Emerge version its core names (a different compiler refused by name); Emergence taking a new Emerge from the compiler and the same version from
#   GitHub, the same hashes; audio/ in Pillar and the sound tests passing from there.
# ── ADDENDUM 2026-12-21 (SK1 a) — Emerge's SDK a release: declared once, its version its core's, published by one unit (his: "emerge sdk" · "Start SK1") ──
#   Ledger: Nexus docs/ledger/2026-12-21.ledger.eg e187. Emerge first (SK6); EGX's (egx/) and Pillar's (after SK5) use the same unit with an sdk.eg of their own.
#   (a1) WHAT IT HOLDS: <project>/sdk.eg, one field: project, core and core_id (the file and the field the version is read from), files (named one by one), folders
#        (every file under them), skip (a folder by that name, or a file whose name ends so, inside the folders). Emerge's: the compiler and the core maker
#        (lang/native/bin/emerge.exe, core.exe), the runtime (emerge/lang/cie), the cores it lays (emerge/core/default, model, audio) and kinds; skip _archive,
#        .exe, .made_of (the built programs inside the cores are not the SDK); folders named data and names starting with a dot are left out always, as the gate
#        leaves them (change.eg:35). Not an sdk field inside core.emerge: carry.eg:39-46 takes every field there for a piece.
#   (a2) ITS VERSION: the version its own core declares (Emerge: kinds/core/emerge.eg, core.emerge, version; the one the compiler carries). Never a second number.
#   (a3) THE SAME VERSION IS THE SAME BYTES: a release whose version is already on the channel with other files is refused, naming the version; nothing changed is
#        no revision (UP3). Held by the server (update/server.eg), so every project's publish holds it, not the release alone (ledger e188). So each later
#        release raises the core's version first (for Emerge that rebuilds the compiler: the cost, named).
#   (a4) THE UNIT: lang/cie/update/release.eg: files(dir, sdk), version(dir, sdk), release(root, dir, channel, why) → the UP2 manifest, or null. Run alone
#        by lang/cie/update/release_cli.eg (as change.eg and change_cli.eg): release <project folder> <server> <channel> <why>.
#   (a5) WHERE IT GOES FIRST: channel dev. Emergence takes emerge on stable into its own root (contract.eg:17, sdks.eg:51-52, client.eg:67-85), so a release with
#        Emerge's paths on stable would remove its core/emerge when taken; stable once SK2 has it take into core/. The Linux compiler (bin/emerge, 12-18) is
#        behind the Windows one and is not in it until rebuilt.
#   Proof: lang/cie/test/release.test.eg (the declared files only; the version the core's; unchanged is no revision; other bytes under one version refused; a
#     raised version a diff; taken into an empty folder, the same bytes) and update.test.eg again; the real release on dev taken back into an empty folder and
#     compared file by file with Emerge's.
#   BUILT 2026-12-21 (a): emerge 1.13.0 on dev, revision 1, 650 files, whole e6a95a3b; taken back, every file the same; Emerge gate 18, Nexus/emerge gate 15.
# ── ADDENDUM 2026-12-21 (SK1 b) — the release agnostic, one unit a file (his: "agnostic and nothing hard coded. one file is one unit") ──
#   Ledger: Nexus docs/ledger/2026-12-21.ledger.eg esk1b. Changes (a1) and (a4); the rest of (SK1 a) holds.
#   READ: the compiler's rule (core.spec.eg OU1) counted update/release.eg one unit, its functions naming each other; by what each does it was four (a field read, a
#     name matched, files listed, a publish), and it knew three things of one project: the name sdk.eg, folders named data, names starting with a dot.
#   (b1) THE CODE KNOWS NO PROJECT: the release is given the declaration's path (its folder is the project's); every name it leaves out is in the declaration's skip.
#   (b2) SKIP: each entry is a name, *ending or starting*, matched against a folder's or a file's own name. Emerge's: _archive, data, .*, *.exe, *.made_of.
#   (b3) ONE UNIT A FILE, lang/cie/update/release/: field.eg (one field of a box file, by its id, or the only one), skipped.eg (a name against the patterns),
#        files.eg (the files a declaration holds: named ones, then each folder's), release.eg (the door: the declaration, its core's version, its files, server.publish),
#        cli.eg (run alone: release <declaration> <server> <channel> <why>). update/release.eg and update/release_cli.eg are taken away.
#   Proof: lang/cie/test/release/ (release.test.eg on a project made there; skipped.test.eg; own.test.eg, the system's own declaration, no path of Emerge's in it),
#     each file one unit by the compiler's own rule (OU: it refused them as one file of 3 units); no project's name in update/release/ (grep).
#   BUILT 2026-12-21 (b): 8 + 1 + 1 tests pass. The dev release run again was refused, "emerge 1.13.0 is on dev already, revision 1, with other files": the SDK
#     holds lang/cie, which (b) changed (of release 1's 650 paths 647 the same bytes, the rest (b)'s own). Released again when the core's version is raised.
