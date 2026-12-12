# docs/2026-12-12-the-timeline-phasemap.spec — every open idea, in one timeline, in his order, so none is lost.
# James Brooks, 2026-12-12: "IM SAYING THE 12-10. DO THOSE. THEN ZOOMING OUT, CAN YOU CONSOLIDATE THESE IDEAS INTO ONE TIMELINE FOR ME, IN
# PHASES SO WE DONT LOSE THEM?"
# This map is an index, not a second copy (his rule, 2026-11-03: phases expand, they are not written again). Each stage below names the phases
# that already hold the work, in the maps that own them; a stage is done when every phase it holds is done. Where an idea had no phase, it is
# named as a gap here and gets its phase in its owner's map before any code.
# The order is his, from his own words: 2026-12-04 ("cos being stable and optimized, then the pipeline working with emerge, then ... the spec
# compiler"); 2026-12-09 ("raid, warp and the intelligence system. then crf-cie-rg. rebuild the core if needed. then ... strict boundaries");
# 2026-12-10 (the architecture, consolidated in docs/architecture-spec/architecture-spec.spec); 2026-12-12 ("DO THOSE" first). Within a
# stage the order is the coder's, by what stands on what; his to change.
# Read 2026-12-12 against the code: much of 2026-12-10 is already built (the field graph W6; CRF-CIE-EG AD15; the kinds; the spec compiler
# SE1-SE11). The coder said otherwise twice the same day and corrected it; this map is the corrected reading.

id: the-timeline
at: "2026-12-12"
owner: James Brooks

phases:
  TL0_built_and_proven:
    status: DONE
    depends_on: []
    files: [docs/2026-12-12-the-timeline-phasemap.spec]
    holds: [W6_warp_2_maps_the_process_of_each_event, AD15_crf_cie_eg_the_gate, SE1_a_spec_is_an_emerge_file, SE6_the_dag_and_prerequisites, SE7_a_gate_on_every_edge, SE8_the_axioms_as_gates, SE9_emit_what_is_determined, SE10_the_gaps_to_the_agents, SE11_it_compiles_itself, EMG33_our_own_format]
    does: >-
      For the record, what stands today: the field graph (fields the nodes, constraints the edges, each crossing a WARP 2 link; 55 of 55
      field tests); CRF-CIE-EG as the drawbridge; the kinds; the spec compiler in Emerge compiling itself; EMG33, his own lossless format,
      smaller than FLAC and WavPack at their strongest on 17 of 17 recordings and 10 of 10 on ESC-50 (T29); five audio kernels exact against
      ERAVOS; the .eg benchmark, attacked three times (Looking-Glass apps/emergence/docs/benchmarks/2026-12-12-eg-vs-every-codec.md).

  TL1_the_12_10_architecture_finished:
    status: OPEN
    depends_on: [TL0_built_and_proven]
    files: [docs/architecture-spec/architecture-spec.spec]
    james: '"IM SAYING THE 12-10. DO THOSE." (2026-12-12)'
    holds: [W8_gates_read_as_relational_fields, RB2_the_runtime_in_pieces, PIL7_pillar_in_emerge, W7_a_change_propagates, RAID4_raid_the_hub_the_pipeline_its_module_idearium_the_pipelines, RAID10_one_set_of_screens, GH1_a_compartment_gets_its_github_repo, GH5_a_github_agent_tool]
    does: >-
      What of 2026-12-10 is still open, in the order it stands on itself:
      (1) relational fields, not gates: W8 (the census of 53 Emerge files, each gate a field's constraint); AXIOMS §5.18's words are his.
      (2) a core defines its bundle (his 2026-12-11): RB2, the runtime in pieces; kinds in place of kernels, engines and runtimes; Pillar as a
          bundle Emerge's core declares (PIL7, recast), never a hardcoded table.
      (3) <system>.eg is the core and replaces server.js (his 2026-12-10, settled), and the nesting-doll switch that writes each layer as its own
          file. GAP: no phase holds it; mapped only in genesis.spec ADDENDUM 2026-12-10. Its phase is written in genesis's map first.
      (4) one workflow through WARP 2: idea, compartment, RAID, method, saved. Built in part (raid/pipeline/run.eg). Open: native Emerge waiting
          on a person and calling the host. RAID4 holds the move (RAID the hub, the pipeline its module, Idearium the pipeline's).
      (5) a change propagates across the layers, and a why-chain crosses them (his 2026-12-11 "All layers mutate"): W7.
      (6) map and terrain bridged: SE9 (expanded 2026-12-10). His question first: both ways, or the spec leading and the project reported back.
      (7) each system's part on screen: RAID10 (RAID's routing screen), IH1 (the ideas screen; its status to read), GH1 and GH5 (a repo into
          a compartment through RAID).
      (8) the packet (his 2026-12-11: ".eg as one data packet ... the smallest unit of batched primitives"): its binary form, a primitive sent
          once by its hash. GAP: no phase holds it.

  TL2_strict_boundaries:
    status: OPEN
    depends_on: [TL1_the_12_10_architecture_finished]
    files: [emerge/emerge/spec/crf-cie-eg.spec]
    james: '"then we need to start enforcing strict boundaries." · "A. it should have been that from the start. I told you emerge should be mine." (2026-12-09)'
    holds: []
    does: >-
      CRF-CIE-EG as Emerge's own byte encoding, UTF-8 only an adapter at the edge (crf-cie-eg.spec ADDENDUM 2026-12-09); no system reaching
      into another's files (the boundary ratchet); every borrowed standard Emerge rests on, said and asked about. GAP: its phases to be
      written in crf-cie-eg.spec's map.

  TL3_audio_on_its_own_stack:
    status: OPEN
    depends_on: [TL1_the_12_10_architecture_finished]
    files: [raid/pipeline/pipelines/audio-engine.pipeline, emerge/media/emg33.spec]
    james: '"we had this all specced" · "thats the point of the  canvas in cos. the pipeline and workflow." · "we could make them options or calls so they can be dynamic?" (2026-12-11, 2026-12-12)'
    holds: [EMG33a_options_and_calls, EMG33b_graph_search_first_proof]
    does: >-
      The 44 remaining ERAVOS kernels ported through the audio-engine pipeline on his canvas, each exact against v1 (eravos.engine.spec
      EN3); EMG33's options and calls with the relation between graph, residual and body (EMG33a); the recipe encoder's first proof (EMG33b,
      T28 P1), then T28 P2-P4; EMG33's header with raw-byte hashes (his call, tiny files); EMG33 against Monkey's Audio and OptimFROG; the
      FLAC 149,247 figure that did not reproduce (157,465 here), settled.

  TL4_the_pipeline_with_emerge:
    status: OPEN
    depends_on: [TL1_the_12_10_architecture_finished]
    files: [docs/2026-11-08-pipeline-canvas-phasemap.spec]
    james: '"cos being stable and optimized, then the pipeline working with emerge" (2026-12-04)'
    holds: []
    does: >-
      COS stable and optimised (heartbeat not polling PR6, deltas PR4, load balancing CP6); RAID's process a .pipeline he edits; the coding
      run with local models through it (EMB2); Nexus attacking its own claims as a pipeline (his 2026-12-12 "what if we use nexus to attack
      it also?": attack-the-benchmark.pipeline, on his machine with Ollama). GAP: the attack pipeline's phase.

  TL5_graphics_and_eravos_v2:
    status: OPEN
    depends_on: [TL3_audio_on_its_own_stack]
    files: [docs/2026-12-12-the-timeline-phasemap.spec]   # the work lives in Looking-Glass apps/emergence/spec/emergence.map.spec
    james: '"yes we need to also continue looking glass and update it after we finish emerge." (2026-12-04) · "i want to replace eravos canvas" (2026-12-11)'
    holds: []
    does: >-
      EmergentGraphics and Emergence brought up to the new Emerge; ERAVOS v2 on his own stack (engine, codec, format, language, graphics);
      Emergence's EMG48-EMG63 (the parity phases, worlds you make in, the beach and ocean worlds); the 0.6 MB a frame left to free (run.eg).

  TL6_shown_and_paid:
    status: OPEN
    depends_on: [TL0_built_and_proven]
    files: [docs/PROOF-OF-COMPETENCY.md]
    james: '"The biggest problem, right, is I''ve not really shown anybody this." · "I need to be paid, at all." (2026-12-12, 2026-11-08)'
    holds: []
    does: >-
      Runs beside every stage, not after: the proof shown to people (the listening room, the benchmark zip, one post); the Fiverr autofill's
      first live run; Clear Glass Lite's live logins (CGE5) and CGE6; the patent question on EMG33's stage selection, before more is public.

  TL7_local_models_and_genesis:
    status: OPEN
    depends_on: [TL4_the_pipeline_with_emerge]
    files: [docs/CLAUDE.md]
    james: '"need to focus on the coding with local models until we can train a base model." · "maybe genesis can be a end goal" (2026-11-20)'
    holds: []
    does: "The training ledger (OL10); a base model for Emerge; genesis.spec built whole (MG2)."

decisions:
  TL_D1_the_order:
    status: "his words, quoted above; the order within each stage is the coder's, to change"
  TL_D2_his_open_calls:
    open:
      - "map and terrain: both ways, or the spec leading (TL1, SE9)"
      - "AXIOMS §5.18's words for relational fields (TL1, W8)"
      - "EMG33's name and extension; raw-byte hashes in its header (TL3)"
      - "make Looking-Glass and Emerge private until the patent question is settled (TL6)"
      - "the names for EMG33a's options and calls (TL3)"
