spec:

  # docs/2026-12-12-architecture-other-half-phasemap.spec — the other half of his 2026-12-10 architecture (architecture-spec ADDENDUM
  # 2026-12-10, consolidated), mapped before anything is built.
  # James Brooks, 2026-12-12: "finish the other half of the 12-10". His calls the same day, asked with the readings side by side:
  #   map and terrain: "Both ways" · the CRF-CIE-EG edge: "The drawbridge first" · the first kernel, engine or runtime as a kind: "The audio engine".
  # The architecture and the calls are his. The census, the readings, the order and the phase ids are the coder's, for him to correct (§16.8:
  # no primitive is named here; a kind's or a primitive's name is his).

  meta:
    name:        architecture-other-half
    version:     0.0.1
    author:      james-brooks
    created_at:  2026-12-12T00:00:00Z
    status:      mapped (nothing built)
    language_stack: [emerge]

  # ── The half already done, read 2026-12-12 (the coder's census) ──
  done:
    - "no gates in Emerge's core: constraint fields (crf-cie-eg.spec ADDENDUM 0.60.872); relationalfield { } in contracts (0.60.876)"
    - "the field graph: emerge/emerge/field/process.eg (W6): fields the nodes, constraints the edges, every crossing a WARP 2 link, each edge's
       relational field read from its crossings"
    - "every ledger read as WARP 2 links: lang/cie/ledger_warp.eg (0.60.872)"
    - "the spec compiler in Emerge, SE1-SE11 (docs/2026-12-04-spec-compiler-in-emerge-phasemap.spec, 0.60.878-0.60.886); SE9 emits the spec
       into the project (one way)"

  # ── Found while mapping (the coder's) ──
  findings:
    - "The drawbridge (lang/cie/crf.eg ask) reads an ask with read_file, which takes CRF-CIE-EG and UTF-8 alike. Its askers include Nexus's
       JavaScript: clear-glass/src/copilot/bridge.js, clear-glass/lite/infer/engine.js, lib/agent-build-loop.js, lib/versionium-record.js
       (whose ask failed 2026-12-12 with 'cannot read commit'). Refusing UTF-8 at the drawbridge breaks each until it writes CRF-CIE-EG, and a
       CRF-CIE-EG writer in JavaScript would be new JS (his 2026-11-07: no new JS unless it replaces JS). The way that needs none: a JS asker
       hands its ask to Emerge's own encoder program (lang/cie/encode_cli.eg, bin/encode.exe; built for Windows, Linux to build), which writes
       the CRF-CIE-EG file. So the askers move first and the refusal last."
    - "Nothing runs through the field graph yet: raid/pipeline/run.eg steps a request without process.eg, so 'one history of a request, kept in
       its compartment' is not yet true."
    - "Emerge's spec says 'Not yet: a core defined by its kind (world.eg)' (crf-cie-eg.spec ADDENDUM 0.60.872)."

  phases:

    OH1a_emerge_askers_write_crf:
      status: "BUILT 0.60.898: the one Emerge asker for another system (lang/cie/change.eg's Versionium ask) writes a CRF-CIE-EG box for the commit
        hook (was JSON, for a snapshot hook never offered); the others named in files: write no drawbridge ask (unwind_sequence speaks HTTP;
        service, hook, door, way-in only in tests). Proven end to end through Versionium's drawbridge"
      his_words: ["The drawbridge first", "emerge should be enforcing crf-cie-eg."]
      depends_on: []
      axioms: ["his 2026-12-09: CRF-CIE-EG is Emerge's own encoding, UTF-8 only an adapter at the edge", "§5.16 the drawbridge is the only way in", "§1.2 nothing silently fails"]
      files: [emerge/kinds/service.eg, emerge/kinds/hook.eg, emerge/kinds/unwind_sequence.eg, inference/_archive/door.eg, versionium/way-in.eg, emerge/kinds/tests/drawbridge.eg]
      does: "every Emerge program that writes an ask writes it in CRF-CIE-EG (<cie>/form_crf.eg through <cie>/encoder.eg write_text, its cause named)"
      relationalfield_out: "each Emerge asker's ask file begins C0 C1 and proves itself; every drawbridge suite passes unchanged"
    OH1b_js_askers_through_emerges_encoder:
      status: MAPPED
      his_words: ["The drawbridge first"]
      depends_on: [OH1a_emerge_askers_write_crf]
      axioms: ["his 2026-11-07: no new JS unless it replaces JS", "§8.6 reuse before build (encode_cli.eg exists)"]
      files: [emerge/emerge/lang/cie/encode_cli.eg, clear-glass/src/copilot/bridge.js, clear-glass/lite/infer/engine.js, lib/agent-build-loop.js, lib/versionium-record.js]
      does: "each JavaScript asker writes its ask as it does now, then hands it to Emerge's encoder program, which writes the CRF-CIE-EG file the
        drawbridge reads; the JS gains a call, never an encoder. The Linux encoder built beside encode.exe"
      relationalfield_out: "every asker's suite passes with the drawbridge still accepting both; then each ask on disk is CRF-CIE-EG"
    OH1c_the_drawbridge_refuses_what_is_not_crf:
      status: MAPPED
      his_words: ["The drawbridge first"]
      depends_on: [OH1b_js_askers_through_emerges_encoder]
      axioms: ["§1.2 a refusal kept with its cause", "§7.8 the verdict in the ledger first"]
      files: [emerge/emerge/lang/cie/crf.eg, emerge/kinds/tests/drawbridge.eg, emerge/kinds/tests/drawbridge_system.eg]
      does: "ask() reads the ask's bytes: not CRF-CIE-EG (or not proving itself) is refused before it crosses, the refusal in the ledger naming
        the form it came in and what to write instead; never converted. Source files stay UTF-8 (his: the drawbridge first)"
      relationalfield_out: "a UTF-8 ask is refused with its cause; a CRF-CIE-EG ask is answered as before; every asker's suite passes"

    OH2_the_audio_engine_a_kind:
      status: MAPPED
      his_words: ["core would be defined by kind which could be anything. which replaces kernals engines and runtimes", "The audio engine"]
      depends_on: [OH1c_the_drawbridge_refuses_what_is_not_crf, "Looking Glass emergence.map.spec EMG21_kernels", "Looking Glass emergence.map.spec EMG22_engine_process"]
      axioms: ["emerge.adaptive.spec AD9, AD14: a kind is one plain file", "§3.5 smallest unit first", "§16.8 the kind's name his"]
      files: ["emerge/kinds/<the engine's kind, its name his>.eg", emerge/emerge/lang/cie/world.eg, "Looking Glass apps/emergence/zips-src/engine/"]
      does: "the audio engine is declared as a kind: its core the load-bearing primitives (the kernels, the block, the graph schedule), the field
        filling it; Emergence's engine opened by that kind, not by an engine of its own; world.eg's core defined by the kind it declares"
      relationalfield_out: "Emergence plays the riff through the kind with the same fingerprint (8310d733…); the kind's file removed, nothing else breaks"
      note: "built with EMG21/EMG22 rather than after them, so the engine is a kind from its first line (his pick: it is being built now)"

    OH3_input_through_warp_2:
      status: MAPPED
      his_words: ["inpuit runs through warp 2", "saves progress and data to compartment, and loggs to warp chain", "modular by desine. would give warp 2 a cause."]
      depends_on: []
      axioms: ["his 2026-11-14 persistence is non-negotiable", "WARP 2: nothing exists without its cause", "§8.6 process.eg reused, not rewritten"]
      files: [raid/pipeline/run.eg, emerge/emerge/field/process.eg, "raid/pipeline/tests/"]
      does: "a request's input is the root link (process.eg begin); each pipeline step a crossing (step) along the edge between its fields, the
        edge's constraints the step's relational field; the chain written into the request's compartment as it goes, so a run resumes from disk
        and process_of shows its whole history"
      relationalfield_out: "the audio-engine pipeline runs with every step a link; a refused step stays where it was, named; process_of read back from the compartment equals the run"

    OH4_map_and_terrain_both_ways:
      status: MAPPED
      his_words: ["think we could potentially have it so you change the spec and it changes the project. map and terrain bridged", "Both ways"]
      depends_on: ["docs/2026-12-04-spec-compiler-in-emerge-phasemap.spec SE9_emit_what_is_determined", OH3_input_through_warp_2]
      axioms: ["genesis PROPOSED 1.7.0 ONE_FILE_MANY_FACES", "cos/spec/check-catalogue.spec CK-086 spec matches code"]
      files: [emerge/kinds/spec/emit.eg, emerge/emerge/lang/cie/js/chunks.eg, "emerge/kinds/spec/<the read-back, its file name the coder's until he names it>.eg"]
      does: "a change to a spec's field is emitted into the project fields it constrains (SE9, as now); a change in the project is read back
        (chunks.eg's parts and relationships) and written into its spec; each crossing a WARP 2 link with its cause, so neither drifts"
      relationalfield_out: "a spec edited: the project follows; a project file edited: the spec follows; both crossings in the chain; a conflict (both changed) said, never merged silently"
      expanded_2026_12_15: >-
        His, 2026-12-15, on the Studio editing a spec like the spec workshop (RAID12, expanded the same day): "yes and the spec updates the
        code, or the code updates the spec. crwf." So the edit made in the Studio is OH4's first direction, and a code change in the project
        read back is its second; both carried as CRWF (his Constraint, Relational, WARP, Field: emerge/spec/crwf.spec in the Emerge repo,
        emerge/lang/core/warp.eg, regression.eg). The code-to-spec reading already exists as FC3 (emerge/emerge/lang/cie/to_spec.eg); the
        read-back file named in files: is to_spec.eg's to confirm with him, not a new one (§8.6).

    OH4_expanded_2026_12_13: >-
      His, 2026-12-13: "The input decides the the structure of its core. Everthing builds from the core. Crf-cie-eg is everything" · "Okay
      then the spec should change the shape the core and vise versa through crf-cie-cg." Read (the coder's, to confirm): OH4's both ways
      reaches the core itself: a change to the spec that shapes a core rewrites the core, a change to the core is written back into its spec,
      and both crossings travel as CRF-CIE-EG, whose relations carry the link (the core names the spec that shapes it; the spec the core it
      shapes). Built first, 0.60.905: the machine cores (emerge/kinds/core/platforms) are CRF-CIE-EG, their relations naming their source and
      him; read_file reads them as before; every program byte-identical with the cores in either encoding. Next: the link relations, and
      the two crossings.
    OH4_status_cores: "BUILT 2026-12-13 (0.60.906), his: \"Yes. We need to get that build.\" emerge/kinds/core/shape.eg (sync, tests 5/5) and shape_cli.eg: the machine cores' spec (emerge/kinds/core/platforms/platforms.spec.eg) and each core change each other both ways, written as CRF-CIE-EG; the link and the last agreement carried in both files' relations (shaped_by, shapes, synced). Proven on the real files: a spec edit rewrote the Linux core; a core edit was written back into the spec; both changed with one side's record kept is a conflict (tests). Said: an edit that drops both files' relations (plain-text editors on both) leaves no record, and the spec leads. The file names are the coder's, his to rename."
    OH4a_the_spec_reads_its_held_phases:
      status: BUILT 2026-12-13 (slice a): emerge/kinds/spec/terrain.eg, tests/terrain.eg 7/7
      at: "2026-12-13"
      his_words: ["UPDATE THE SPEC SHOULD UPDATE THE RESR (2026-12-12)", "Both ways (2026-12-12)", "build the rest (2026-12-12)"]
      expands: OH4_map_and_terrain_both_ways
      depends_on: ["docs/2026-12-04-spec-compiler-in-emerge-phasemap.spec SE9_emit_what_is_determined"]
      axioms: ["§1.2 nothing fails silently: an unread phase is a gap, never done", "TRUTH_OVER_COHERENCE", "§5.9 a map reached by its text handed in, never by the reader opening another system's files"]
      files: [emerge/kinds/spec/terrain.eg, emerge/kinds/spec/tests/terrain.eg]
      does: "the terrain read back into the map for phases: a spec's part names the phases it holds (holds) and a state written by hand; terrain.eg reads each held phase's status from the maps that own it (handed in as text) and derives the part's state: built when every held phase is done or decided, open when any is open, a gap naming each phase no map holds or no word reads. Where the derived state differs from the written one, the part is named as disagreeing."
      first_run: "2026-12-13, on docs/2026-12-12-the-timeline.spec.eg against 19+ maps: 7 of 8 parts agree; 'built' disagreed: its EMG33_our_own_format read MAPPED in Looking-Glass's emergence.map.spec, where an addendum had built it (0.60.897) but the status line was never changed. The line corrected in Looking-Glass a474fc6. The first run also ran out of memory splitting every map whole for every id; the reader now splits only the stretch after the key."
      slice_b: "OPEN: compile.eg's report prints each part's derived state and the disagreements (the caller hands the maps in); then the written state is dropped where holds can say it"
      relationalfield_out: "a part's state follows its phases; a disagreement is named; unknown is a gap"

    OH5_the_axioms_say_relational_field:
      status: MAPPED
      his_words: ["we stop using gates. we use relational fields"]
      depends_on: []
      owner: "his: the laws that still say gate (AXIOMS §5.18 and below, CLAUDE.md) are his to rewrite; the coder lists each line, he writes it"
      files: [docs/AXIOMS-v3.1.md, docs/CLAUDE.md]
      does: "each law that names a gate listed with where it is read today as the relational field it stands for"

  order: "OH1a → OH1b → OH1c · OH3 → OH4 · OH2 with EMG21/EMG22 · OH5 his, any time"
